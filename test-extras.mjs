import assert from 'node:assert/strict'
import puppeteer from 'puppeteer'
import {writeFile} from 'node:fs/promises'

const home=process.argv[2]||'http://localhost:3210/'
const browser=await puppeteer.launch()
try{
  const page=await browser.newPage()
  await page.goto(home)
  await page.waitForSelector('.sheet.current')
  const cards=await page.evaluate(()=>newspaperExtras.deck(0))
  assert.ok(cards.length>=100)
  assert.equal(new Set(cards.map(c=>c.parts[1])).size,cards.length)
  for(const {kind,parts} of cards){
    if(kind==='tiles')assert.deepEqual([...parts[0]].sort(),[...parts[2]].sort())
  }
  const text=Array.from({length:570},(_,i)=>`Report ${i}. My train was on time. I was early. Naturally, I checked the platform number three more times.`).join('\n')
  const edition={style:1,columns:3,stories:[{title:'The morning train',text}],level:2,seed:0,title:'The Whatever Times',date:'2026-12-23'}
  const results=await page.evaluate(data=>{
    function inspect(s){
      draw(s)
      const pages=Array.from(document.querySelectorAll('.sheet'))
      for(const p of pages)p.classList.add('current')
      const positions=pages.flatMap((p,i)=>p.querySelector('.extra')?[i+1]:[])
      const boxes=Array.from(document.querySelectorAll('.extra'))
      const cover=document.querySelector('.art:not(.photo),.lead,.burst')
      const area=boxes.reduce((a,b)=>a+(b.offsetHeight+32)/s.columns,0)+(cover?cover.offsetHeight*cover.offsetWidth/718+32:0)
      const original=[...document.querySelectorAll('.intro div:not(.by),.copy')].map(el=>el.textContent).join('')
      if(original.replace(/\s/g,'')!==s.stories[0].text.replace(/\s/g,''))throw Error('Article changed')
      if(pages.some(p=>{const grid=p.querySelector('.columns');return grid.scrollHeight>grid.clientHeight+4||grid.scrollWidth>grid.clientWidth+4}))throw Error('Overflow')
      return {positions,count:pages.length,area,boxes:boxes.length,unique:new Set(boxes.map(b=>b.textContent)).size}
    }
    return [inspect({...data,level:0}),...[0,1,2,3].map((style,i)=>inspect({...data,style,columns:[4,3,2,3][i],level:[1,2,3,2][i],seed:i*13}))]
  },edition)
  assert.equal(results.shift().boxes,0)
  for(const {positions,count,area,boxes,unique} of results){
    assert.equal(unique,boxes)
    assert.ok(area<=1900)
    assert.ok(positions[0]<=2&&positions.at(-1)>=count-1)
    assert.ok(positions.every((p,i)=>i===0||p-positions[i-1]<=Math.ceil(count/positions.length)+1))
    console.log(`${boxes} boxes / ${count} pages on pages ${positions.join(', ')}. Budget: ${Math.ceil(area)}/1900.`)
  }
  if(process.argv[3]){
    const response=await fetch(new URL('/pdf',home),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(edition)})
    assert.equal(response.status,200)
    const bytes=Buffer.from(await response.arrayBuffer())
    assert.equal(bytes.toString('ascii',0,5),'%PDF-')
    await writeFile(process.argv[3],bytes)
  }
}finally{await browser.close()}
