import assert from 'node:assert/strict'
import puppeteer from 'puppeteer'

const home=process.argv[2]||'http://localhost:3210/'
const browser=await puppeteer.launch()
try{
  const page=await browser.newPage()
  await page.goto(home)
  await page.waitForSelector('.sheet.current')
  assert.equal(await page.$$eval('#styles button',els=>els.length),4)
  for(const [i,name] of ['classic','daily','sunday','night'].entries()){
    await page.click(`#styles button:nth-child(${i+1})`)
    await page.waitForSelector(`.current.${name}`)
    const data=await page.evaluate(async()=>{
      const text=Array.from({length:130},(_,i)=>`Paragraph ${i}: I thought I would read this yesterday. Today seemed much more convenient.`).join('\n')
      const edition={...state,stories:[{title:'A particularly long newspaper headline about the promise of reading all those open tabs',author:'Pat Pending',text}]}
      for(const columns of [2,3,4]){
        draw({...edition,columns})
        const article=[...document.querySelectorAll('.intro div:not(.by),.copy')].map(el=>el.textContent).join('')
        if(article.replace(/\s/g,'')!==text.replace(/\s/g,''))throw Error('Missing text')
        const sheets=[...document.querySelectorAll('.sheet')]
        if(sheets.length<2)throw Error('Missing pages')
        for(const sheet of sheets){
          sheet.classList.add('current')
          const grid=sheet.querySelector('.columns')
          if(grid.style.gridTemplateColumns!==`repeat(${columns}, 1fr)`)throw Error('Wrong column count')
          if(grid.scrollHeight>grid.clientHeight+4)throw Error(`Column overflow ${grid.scrollHeight-grid.clientHeight}`)
        }
      }
      draw(state)
      return edition
    })
    const r=await fetch(new URL('/pdf',home),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    assert.equal(r.status,200)
    const pdf=Buffer.from(await r.arrayBuffer())
    assert.equal(pdf.toString('ascii',0,5),'%PDF-')
    console.log(name,'passed, PDF bytes:',pdf.length)
  }
}finally{await browser.close()}
