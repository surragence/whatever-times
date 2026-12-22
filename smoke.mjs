import assert from 'node:assert/strict'

const base=new URL(process.argv[2]||'http://localhost:3210')
async function post(path,data){
  return fetch(new URL(path,base),{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  })
}
for(const path of ['/','/app.js','/style.css','/globe.svg','/icons/lucide.min.js','/fonts/unifrakturmaguntia/latin-400.css']){
  const r=await fetch(new URL(path,base))
  assert.equal(r.status,200,path)
  await r.arrayBuffer()
}
console.log('Static resources OK')
const blocked=await post('/article',{url:'http://127.0.0.1/'})
assert.equal(blocked.status,422,`Private address rejection: ${blocked.status}`)
const r=await post('/pdf',{title:'The Whatever Times',date:'2026-12-22',style:1,columns:2,stories:[],seed:0,level:2})
const pdf=Buffer.from(await r.arrayBuffer())
assert.equal(r.status,200,`PDF status ${r.status}: ${pdf.toString('utf8',0,120)}`)
assert.equal(pdf.toString('ascii',0,5),'%PDF-')
assert.ok(pdf.length>20000)
console.log(`PDF OK (${pdf.length} bytes)`)
if(process.argv[3]){
  const article=await post('/article',{url:process.argv[3]})
  assert.equal(article.status,200,`Article import: ${article.status}`)
  const {text,title}=await article.json()
  assert.ok(title && text.length)
  console.log(`Imported ${text.length} characters`)
}
