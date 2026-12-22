import express from 'express'
import {Readability} from '@mozilla/readability'
import {parseHTML} from 'linkedom'
import ip from 'ipaddr.js'
import dns from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const hosted=Boolean(process.env.VERCEL)
const app=express(), port=Number(process.env.PORT || 3210)
export default app
app.use((req,res,next)=>{
  if(!hosted && !['127.0.0.1','localhost'].includes(req.hostname)) return res.sendStatus(403)
  if(req.method==='POST' && !req.is('application/json')) return res.sendStatus(415)
  res.set('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'")
  next()
})
app.use(express.json({limit:hosted?'4mb':'16mb'}))
if(!hosted){
app.use(express.static('public'))
app.use('/fonts',express.static('node_modules/@fontsource'))
app.use('/icons',express.static('node_modules/lucide/dist/umd'))
}

// Resolve once per hop and pin the public address for the connection.
async function get(raw,photo=false,hops=0){
  const url=new URL(raw)
  if(hops>5 || !['http:','https:'].includes(url.protocol) || url.port || url.username || url.password) throw Error()
  const {address,family}=await dns.lookup(url.hostname.replace(/^\[|\]$/g,''))
  if(ip.process(address).range()!=='unicast') throw Error()
  const res=await new Promise((resolve,reject)=>{
    const client=url.protocol==='https:'?https:http
    client.get(url,{family,lookup:(_,opts,cb)=>cb(null,address,family),headers:{'User-Agent':'Mozilla/5.0 (compatible; WhateverTimes/1.0)','Accept':photo?'image/*':'text/html'},signal:AbortSignal.timeout(10000)},resolve).on('error',reject)
  })
  if(res.statusCode>=300 && res.statusCode<400 && res.headers.location){
    res.destroy()
    return get(new URL(res.headers.location,url),photo,hops+1)
  }
  if(res.statusCode!==200 || !(photo?/^image\/(png|jpeg|webp|avif|gif)/i:/html/i).test(res.headers['content-type'])){res.destroy();throw Error()}
  let size=0,parts=[]
  for await(const part of res){
    if((size+=part.length)>6000000) throw Error()
    parts.push(part)
  }
  return {url,data:Buffer.concat(parts)}
}
app.post(['/article','/api/article'],async(req,res)=>{
  try{
    if(typeof req.body?.url!=='string'||req.body.url.length>4096)throw Error()
    const {url,data}=await get(req.body.url)
    const {document:doc}=parseHTML(data.toString('utf8'))
    Object.defineProperties(doc,{baseURI:{value:url.href},documentURI:{value:url.href}})
    const og=doc.querySelector('meta[property="og:image"]')?.content
    const article=new Readability(doc,{maxElemsToParse:60000,serializer:el=>el}).parse()
    const body=article.content
    const photo=body.querySelector('img')?.src || og
    body.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,br,blockquote,pre,tr,div').forEach(e=>e.after('\n'))
    const text=body.textContent.split(/\n/).map(s=>s.trim()).filter(Boolean).join('\n')
    if(!text || text.length>150000) throw Error()
    let image=''
    if(photo) try{
      const raw=await get(new URL(photo,url),true)
      const jpg=await sharp(raw.data,{limitInputPixels:24000000}).resize(850,600,{fit:'inside'}).greyscale().jpeg({quality:80}).toBuffer()
      image='data:image/jpeg;base64,'+jpg.toString('base64')
    }catch{}
    res.json({title:article.title||url.hostname,author:article.byline||'',source:url.hostname,text,image})
  }catch{res.status(422).json({error:'Couldn’t read this page. Paste the article text instead.'})}
})
async function launch(){
  if(!hosted)return (await import('puppeteer')).default.launch({headless:true})
  const chromium=(await import('@sparticuz/chromium')).default
  const puppeteer=(await import('puppeteer-core')).default
  return puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'})
}
// Serve only bundled print assets to the renderer; no external requests.
async function loadPrintPage(page){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff'}
  await page.setRequestInterception(true)
  page.on('request',async req=>{
    const url=new URL(req.url())
    if(url.protocol==='data:')return req.continue()
    const path=url.pathname==='/'?'/index.html':url.pathname
    const contentType=types[extname(path)]
    if(url.origin!=='https://print.invalid'||!contentType||!/^[\w./-]+$/.test(path)||path.includes('..'))return req.abort()
    try{
      const body=await readFile(`public${path}`)
      await req.respond({contentType,body})
    }catch{await req.abort()}
  })
  await page.goto('https://print.invalid/?print')
}
let printing=false
app.post(['/pdf','/api/pdf'],async(req,res)=>{
  const s=req.body
  if(!s||![0,1,2,3].includes(s.style)||![0,1,2,3].includes(s.level)||!Number.isInteger(s.seed)||
    typeof s.title!=='string'||s.title.length>100||!Array.isArray(s.stories)||s.stories.length>60||
    s.stories.some(a=>typeof a?.text!=='string'||typeof a.title!=='string'||a.title.length>250||
      (a.author?.length||0)>200||(a.source?.length||0)>255)||
    s.stories.reduce((sum,a)=>sum+a.text.length,0)>250000)return res.sendStatus(400)
  if(printing) return res.sendStatus(429)
  printing=true
  let browser
  try{
    browser=await launch()
    const page=await browser.newPage()
    if(hosted)await loadPrintPage(page)
    else await page.goto(`http://127.0.0.1:${port}/?print`)
    await page.evaluate(data=>window.printEdition(data),req.body)
    const pdf=await page.pdf({format:'A4',printBackground:true,preferCSSPageSize:true})
    res.type('pdf').send(Buffer.from(pdf))
  }catch(e){console.error(e);res.sendStatus(500)}
  finally{printing=false;await browser?.close()}
})
if(!hosted)app.listen(port,'127.0.0.1',()=>console.log(`http://localhost:${port}`))
