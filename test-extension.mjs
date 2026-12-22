import puppeteer from 'puppeteer'
import assert from 'node:assert/strict'
const browser=await puppeteer.launch({enableExtensions:[process.cwd()+'/extension']})
const home=process.argv[2]||'http://localhost:3210/'
try{
  const [extension]=(await browser.extensions()).values()
  const page=await browser.newPage()
  await page.setRequestInterception(true)
  page.on('request',req=>req.respond({contentType:'text/html',body:`<html><head><title>Dispatch ${req.url().slice(-1)}</title></head>
    <body><main><article><h1>Dispatch ${req.url().slice(-1)}</h1>
    <p>${'This is an original report, typed on our favorite typewriter. '.repeat(8)}</p>
    <div class="ad-slot">REMOVE_A</div><p>A final thought about the typewriter.</p>
    <section id="comments"><p>REMOVE_B</p></section></article></main>
    <aside>REMOVE_C</aside></body></html>`}))
  async function popupFor(i){
    await page.bringToFront()
    await page.goto('https://news.example/article/'+i)
    await extension.triggerAction(page)
    const t=await browser.waitForTarget(t=>t.url().endsWith('/popup.html'),{timeout:5000})
    const popup=await t.asPage()
    popup.setDefaultTimeout(5000)
    return popup
  }
  async function clip(i){
    const popup=await popupFor(i)
    if(i===1){
      await popup.waitForSelector('#clip:not([hidden])')
      const text=await popup.$eval('#text',el=>el.value)
      assert.doesNotMatch(text,/REMOVE_/)
      assert.match(text,/final thought/)
      if(home.startsWith('http://localhost'))await popup.select('#destination','clip')
      await popup.$eval('#text',el=>el.value+=' EDITED')
      await popup.click('#auto')
      await popup.click('#save')
    }
    await popup.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Saved'))
    await popup.close()
  }
  for(let i=1;i<=4;i++)await clip(i)
  const editor=await browser.newPage()
  editor.setDefaultTimeout(6000)
  await editor.goto(home)
  await editor.waitForSelector('#list .row:nth-child(4)')
  await clip(5)
  await editor.waitForSelector('#list .row:nth-child(5)')
  await clip(5)
  await editor.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Already'))
  await editor.reload()
  await editor.waitForSelector('#list .row:nth-child(5)')
  const stories=await editor.evaluate(()=>JSON.parse(localStorage.edition).stories)
  assert.equal(stories.length,5)
  assert.match(stories[0].text,/EDITED/)
  assert.doesNotMatch(JSON.stringify(stories),/REMOVE_/)
  console.log('Passed: cleanup, edits, one-click save, four queued clips, live fifth clip, duplicate prevention and reload.')
  await editor.close()
  const settings=await popupFor(5)
  await settings.waitForFunction(()=>!document.querySelector('#open').disabled)
  await settings.click('#auto')
  await settings.close()
  for(const i of [6,7]){
    const review=await popupFor(i)
    await review.waitForSelector('#clip:not([hidden])')
    await review.$eval('#text',el=>el.value+=' OPEN EDIT')
    await review.click('#open')
    const target=await browser.waitForTarget(t=>t.type()==='page'&&t.url()===home,{timeout:10000})
    const paper=await target.page()
    await paper.waitForFunction(n=>document.visibilityState==='visible'&&document.querySelectorAll('#list .row').length===n,{timeout:7000},i)
    assert.match(await paper.evaluate(()=>JSON.parse(localStorage.edition).stories.at(-1).text),/OPEN EDIT/)
    assert.equal((await browser.pages()).filter(p=>p.url()===home).length,1)
  }
  console.log('Passed: Add & open saves edits before switching to a new or existing newspaper tab.')
}finally{await browser.close()}
