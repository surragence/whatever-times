const $=id=>document.getElementById(id)
const icon=name=>`<i data-lucide="${name}"></i>`
const el=(tag,parent,text,cls)=>{
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text!=null)node.textContent=text
  parent.append(node)
  return node
}
const today=new Date()
const state={title:'The Whatever Times',date:new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10),stories:[],style:1,level:2,seed:0}
const captions=['“Mum, I’m reading. My phone is under the paper.”','“Chai first. World affairs can wait.”','“Dad’s still looking for the sports page.”','“I printed the family chat. This is page one.”','“No, I haven’t reached. I’ve just left.”']
const names=['Distinguished','The Daily','Sunday Review','After Dark']
const editions=['classic','daily','sunday','night']
const columnCount=s=>[2,3,4].includes(s.columns)?s.columns:[4,3,2,3][s.style]
const columnButtons=document.querySelectorAll('.column-picker button')
const levels=['Strictly Business','Mildly Amusing','Perfectly Ridiculous','Editors Gone Rogue']
const samples=[
  {title:'Local Man Opens 47th Browser Tab',author:'Pat Pending',text:`A local man has opened yet another browser tab, promising concerned family members that he will “definitely read this one.”\nThe tab joins a growing collection of recipes, articles about focus and a mysterious page playing jazz.\nAsked about his long-term plans, he opened a new window. “I wanted a fresh start,” he said.`},
  {title:'In Defence of Doing Absolutely Nothing',author:'Ida Rest',text:`At half past three yesterday afternoon, I sat by the window and did absolutely nothing. A pigeon walked along the sill. A bus sighed to a stop. The kettle clicked off in the kitchen.\nIt was, I regret to report, magnificent.\nFor years I had been filling each spare minute with small, urgent errands. Even waiting for toast had become an opportunity to answer mail. Yesterday, I simply watched the bread turn brown.`},
  {title:'Coffee Declared a Personality Trait',author:'Joe Bean',text:`After years of intense debate, the Institute of Extremely Important Things has finally issued its ruling. Coffee is officially a personality trait.\nThe announcement came at nine this morning, shortly after the committee’s second cup. A vote on tea was postponed until four.\nOutside the building, a small crowd gathered to celebrate. Most of them had been waiting in line for a flat white.`}
]
let current=0,scale=1
const loaded=Promise.all(['72px UnifrakturMaguntia','700 50px "EB Garamond"','700 24px Caveat','700 44px "Libre Baskerville"','50px Anton'].map(f=>document.fonts.load(f)))
function fitTitle(node,maxHeight){
  let size=parseFloat(getComputedStyle(node).fontSize)
  while((node.offsetHeight>maxHeight||node.scrollWidth>node.clientWidth+1)&&size>12){
    size-=2
    node.style.fontSize=size+'px'
  }
}
// The front page works on a copy so moving the opening paragraphs into the
// feature never changes a saved story or the text used by another style.
function feature(page,s,story,demo){
  const daily=s.style===1,sunday=s.style===2
  const photo=/^data:image\/jpeg;base64,/.test(story.image)
  const illustrated=photo||s.level>0
  const title=demo?['','Local man opens','The man with','47 tabs'][s.style]:story.title
  const cover=el('div',page,null,'cover'+(illustrated?' illustrated':''))
  if(sunday){
    const label=el('div',cover,'Sunday ','review')
    el('span',label,'Review')
  }
  const scene=el('div',cover,null,'scene')
  const words=el('div',scene,null,'words')
  if(sunday)el('div',words,'✳  The curious life','kicker')
  if(s.style===3){
    el('div',scene,'After Dark','script')
    el('div',scene,'✷  NIGHT EDITION  ✷','badge')
    el('div',scene,null,'horizon')
  }
  const headline=el('div',words,title,'headline')
  if(demo)el('span',headline,['','47th tab!','47 open tabs','Open.'][s.style])
  if(demo&&daily)el('div',words,'“I’ll read them all,” he vows. Family remains unconvinced.','deck')
  if(demo&&sunday)el('div',words,'On good intentions, a very long reading list and the sweet promise of later.','deck')
  if(demo&&s.style===3)el('div',words,'Zero regrets.','tag')
  if(illustrated){
    const art=el('div',scene,null,'art'+(photo?' photo':''))
    const img=el('img',art)
    img.src=photo?story.image:['','globe.svg','sunday.svg','night.svg'][s.style]
    delete story.image
    if(daily&&s.level)el('div',art,'EXTRA!\nEXTRA!','burst')
    if(sunday&&s.level&&!photo)el('div',art,captions[s.seed%captions.length],'caption')
  }
  if(daily&&illustrated){
    const intro=el('div',scene,null,'intro')
    const credit=[story.author,story.source].filter(Boolean).join(' • ')
    if(credit&&credit.length<75){
      el('div',intro,credit,'by')
      story.author=story.source=''
    }
    const opening=el('div',intro)
    let lo=0,hi=Math.min(1000,story.text.length)
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2)
      opening.textContent=story.text.slice(0,mid)
      if(intro.scrollHeight<=intro.clientHeight)lo=mid
      else hi=mid-1
    }
    if(lo<story.text.length){
      const space=story.text.lastIndexOf(' ',lo)
      if(space>lo/2)lo=space
      if(/[\uD800-\uDBFF]/.test(story.text.charAt(lo-1)))lo--
    }
    opening.textContent=story.text.slice(0,lo)
    story.text=story.text.slice(lo).trimStart()
  }
  if(s.style===3)el('div',cover,demo?'★   Breaking at 2:13 AM   ★   Local man still plans to read them all   ★':'★   The Whatever Times   ★   After Dark   ★','ticker')
  fitTitle(headline,daily?208:sunday?203:248)
}
// Measure cards at the real column width before deciding how many will fit.
// Space them along the entire paper, including the space the cards themselves add.
function planExtras(s,baseline,col,deck,coverCost){
  const n=columnCount(s)
  const target=Math.max(1,Math.round(baseline.pages*[0,.5,1,1.65][s.level]))
  const max=Math.min(target,baseline.columns,deck.length)
  const cards=deck.slice(0,max).map(item=>newspaperExtras.render(col,item))
  const heights=cards.map(node=>node.offsetHeight+32)
  cards.forEach(node=>node.remove())
  const plan=[]
  let total=0
  for(const [i,height] of heights.entries()){
    if((total+height)/n+coverCost>1900)break
    total+=height
    plan.push({item:deck[i],height})
  }
  const extraColumns=Math.floor(Math.max(0,total-baseline.free)/baseline.height)
  const end=baseline.columns-1+extraColumns
  for(const [i,card] of plan.entries()){
    const start=Math.min(end,n-1)
    card.at=plan.length===1?Math.round(end/2):Math.round(start+(end-start)*i/(plan.length-1))
    card.depth=[0,.42,.7,.24][i%4]
  }
  return plan
}
function draw(s,baseline=null){
  const paper=$('paper')
  paper.replaceChildren()
  const demo=!s.stories.length, articles=(demo?samples:s.stories).map(story=>({...story}))
  const n=columnCount(s), date=new Date(s.date+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
  let page,col,grid,num=0,index=0,limit=0
  const deck=newspaperExtras.deck(s.seed)
  let plan=[]
  function newPage(){
    page=el('article',paper,null,'sheet current '+editions[s.style]+(num?' inside':' front'))
    const mast=el('div',page,s.title,'mast')
    if(num++)mast.style.fontSize='34px'
    if(mast.scrollWidth>mast.clientWidth)mast.style.fontSize=(parseFloat(getComputedStyle(mast).fontSize)*(mast.clientWidth-8)/mast.scrollWidth)+'px'
    if(num===1)el('div',page,'Published whenever. About whatever.','motto')
    const info=el('div',page,null,'folio')
    for(const t of ['Vol. I  •  No. 01',date,'Price: Your attention'])el('span',info,t)
    if(s.style){
      page.prepend(info)
      if(num===1){
        if(s.style===1)page.querySelector('.motto').textContent='★   Late city edition   •   All the news that fits, just about   ★'
        feature(page,s,articles[0],demo)
      }
    }else if(num===1){
      const headline=el('div',page,demo?'The Internet, Now on Paper!':articles[0].title,'headline')
      while(headline.offsetHeight>310 && parseFloat(getComputedStyle(headline).fontSize)>14)
        headline.style.fontSize=parseFloat(getComputedStyle(headline).fontSize)-2+'px'
      if(demo && s.level){
        const lead=el('div',page,null,'lead')
        el('img',lead).src='globe.svg'
        const intro=el('div',lead)
        el('h3',intro,'A word from the editor')
        intro.append('Dear reader, you’re holding the internet in your hands. No pop-ups, no autoplay, no cookies to accept. Just the good stuff, neatly folded. This sample edition is yours to replace. Paste a few links and we’ll put your reading list on the front page.')
        el('p',intro,'Yours in print, The Editor').style.font='700 22px Caveat'
      }
    }
    el('footer',page,`${s.title}   •   ${s.style?names[s.style]+'   •   ':''}${num}`.slice(0,100))
    grid=el('div',page,null,'columns')
    limit=1066-grid.offsetTop
    grid.style.height=limit+'px'
    grid.style.gridTemplateColumns=`repeat(${n},1fr)`
    index=0
    col=el('div',grid,null,'column')
  }
  const space=()=>limit-(col.lastChild?col.lastChild.offsetTop+col.lastChild.offsetHeight:0)
  const position=()=> (num-1)*n+index
  function placeExtra(){
    if(!plan.length||position()<plan[0].at||space()<plan[0].height+64)return
    const card=plan.shift()
    const box=newspaperExtras.render(col,card.item)
    // Reserve space at the top first. Move only between complete paragraphs
    // once the column is full, never between a headline and its first line.
    if(card.depth)box.dataset.depth=card.depth
  }
  function positionExtra(){
    const box=col.firstElementChild
    if(!box?.dataset.depth)return
    const goal=Number(box.dataset.depth)*(limit-space()-box.offsetHeight)
    const next=[...col.querySelectorAll('.copy + .copy')].find(node=>node.offsetTop-box.offsetHeight>=goal)
    if(!next)return
    col.insertBefore(box,next)
    if(space()<1)col.prepend(box)
  }
  function advance(){
    positionExtra()
    if(++index===n)newPage()
    else col=el('div',grid,null,'column')
    placeExtra()
  }
  newPage()
  if(baseline){
    const cover=page.querySelector('.art:not(.photo),.lead,.burst')
    const coverCost=cover?Math.ceil(cover.offsetHeight*cover.offsetWidth/grid.clientWidth)+32:0
    plan=planExtras(s,baseline,col,deck,coverCost)
  }
  for(const [i,a] of articles.entries()){
    const showTitle=i>0||(demo&&!s.style)
    if(showTitle && space()<230)advance()
    const heading=el('div',col)
    if(showTitle)el('h3',heading,a.title)
    const credit=[a.author,a.source].filter(Boolean).join(' • ')
    if(credit)el('div',heading,credit,'by')
    if(heading.offsetHeight>410 && heading.querySelector('h3'))heading.querySelector('h3').style.fontSize='19px'
    if(space()<78){heading.remove();advance();col.append(heading)}
    if(/^data:image\/jpeg;base64,/.test(a.image)){
      if(space()<240)advance()
      const img=el('img',col)
      img.src=a.image
      img.style.height='190px'
    }
    let written=0
    for(let rest of a.text.split(/\n+/).filter(Boolean)){
      while(rest){
        if(space()<28)advance()
        const block=el('div',col,null,!i&&!written?'copy front-copy':'copy')
        let lo=0,hi=Math.min(rest.length,8000)
        block.textContent=rest.slice(0,hi)
        if(space()>=1)lo=hi
        while(lo<hi){
          const mid=Math.ceil((lo+hi)/2)
          block.textContent=rest.slice(0,mid)
          if(space()>=1)lo=mid
          else hi=mid-1
        }
        if(lo<rest.length){
          const cut=rest.lastIndexOf(' ',lo)
          if(cut>lo/2)lo=cut
          if(/[\uD800-\uDBFF]/.test(rest.charAt(lo-1)))lo--
        }
        if(!lo){block.remove();advance();continue}
        block.textContent=rest.slice(0,lo)
        rest=rest.slice(lo).trimStart()
        written+=lo
        if(rest)advance()
      }
    }
  }
  if(s.level&&!baseline){
    return draw(s,{pages:num,columns:position()+1,free:space(),height:limit})
  }
  // A short story may leave a whole neighbouring column free. Never start a
  // new sheet just to print an extra.
  if(plan.length){
    if(!col.querySelector('.extra'))placeExtra()
    if(plan.length&&index<n-1)advance()
  }
  positionExtra()
  display()
}
function display(){
  const pages=$('paper').children
  if(!pages.length)return
  current=Math.max(0,Math.min(current,pages.length-1))
  Array.from(pages).forEach((p,i)=>p.classList.toggle('current',current===i))
  $('counter').textContent=`${current+1} / ${pages.length}`
  $('prev').disabled=!current
  $('next').disabled=current===pages.length-1
  const desk=$('desk'), fit=(desk.clientWidth-2*parseFloat(getComputedStyle(desk).paddingLeft))/794
  const z=fit*scale
  $('frame').style.width=794*z+'px'
  $('frame').style.height=1123*z+'px'
  $('paper').style.transform=`scale(${z})`
  $('zoom').textContent=Math.round(scale*100)+'%'
}
window.printEdition=async s=>{
  await loaded
  draw(s)
  await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})))
}
function refresh(){
  const list=$('list')
  list.replaceChildren()
  state.stories.forEach((a,i)=>{
    const row=el('div',list,null,'row')
    const edit=el('button',row,`${i+1}. ${a.title}`,'plain')
    edit.onclick=()=>openEditor(i)
    edit.title='Edit article'
    for(const [name,title,dir] of [['arrow-up','Move up',-1],['arrow-down','Move down',1],['x','Remove',0]]){
      const btn=el('button',row,null,'plain')
      btn.innerHTML=icon(name)
      btn.title=title
      btn.disabled=!state.stories[i+dir]
      btn.onclick=()=>{
        state.stories.splice(i,1)
        if(dir)state.stories.splice(i+dir,0,a)
        refresh()
      }
    }
  })
  $('level').value=state.level
  $('label').textContent=levels[state.level]
  $('shuffle').disabled=!state.level
  Array.from($('styles').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',state.style===i))
  columnButtons.forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.count)===columnCount(state)))
  lucide.createIcons()
  current=0
  draw(state)
  try{localStorage.setItem('edition',JSON.stringify(state));return true}catch{$('status').textContent='Edition too large for local autosave. Download your PDF before leaving.';return false}
}
function openEditor(i){
  const setting=i===-1,a=state.stories[i]||{}
  $('heading').textContent=setting?'Edition settings':a.title?'Edit article':'Paste article text'
  $('title').value=setting?state.title:a.title||''
  $('title').maxLength=setting?45:220
  $('author').value=a.author||''
  $('body').value=a.text||''
  $('date').value=state.date
  $('dating').hidden=$('body').required=!setting
  $('story').hidden=$('date').required=setting
  $('editor').onsubmit=e=>{
    e.preventDefault()
    const title=$('title').value.trim()
    if(!title || (!setting && !$('body').value.trim()))return
    if(setting)Object.assign(state,{title,date:$('date').value})
    else {
      if(!state.stories.length)state.seed=Math.floor(Math.random()*newspaperExtras.count)
      state.stories[i]={...a,title,author:$('author').value.trim(),text:$('body').value.trim()}
    }
    $('modal').close()
    refresh()
  }
  $('modal').showModal()
}
async function start(){
  try{Object.assign(state,JSON.parse(localStorage.getItem('edition')))}catch{}
  names.forEach((name,i)=>{
    const btn=el('button',$('styles'))
    btn.innerHTML=`<span class="thumb"><img alt="" src="/${editions[i]}-preview.png"></span>${name}`
    btn.onclick=()=>{state.style=i;refresh()}
  })
  $('manual').onclick=()=>openEditor(state.stories.length)
  columnButtons.forEach(btn=>btn.onclick=()=>{state.columns=Number(btn.dataset.count);refresh()})
  $('settings').onclick=()=>openEditor(-1)
  $('cancel').onclick=()=>$('modal').close()
  $('links').onsubmit=async e=>{
    e.preventDefault()
    const links=[...new Set($('urls').value.trim().split(/\s+/).filter(Boolean))]
    if(!links.length){$('status').textContent='Paste a link first. Even one will do.';return}
    $('add').disabled=$('urls').disabled=true
    const failures=[]
    for(const [i,url] of links.entries()){
      $('status').textContent=`Reading ${i+1} of ${links.length}…`
      try{
        const article=await post('/article',{url:url.includes('://')?url:'https://'+url})
        const story=await article.json()
        story.author=story.author.slice(0,150)
        story.title=story.title.slice(0,220)
        if(!state.stories.length)state.seed=Math.floor(Math.random()*newspaperExtras.count)
        state.stories.push(story)
      }catch{failures.push(url)}
    }
    $('urls').value=failures.join('\n')
    $('status').textContent=failures.length?'Couldn’t read the remaining links. Try “Paste text”.':''
    $('add').disabled=$('urls').disabled=false
    refresh()
  }
  $('level').oninput=e=>{state.level=Number(e.target.value);refresh()}
  $('shuffle').onclick=()=>{state.seed=(state.seed+1)%newspaperExtras.count;refresh()}
  $('info').onclick=()=>$('help').hidden=!$('help').hidden
  $('prev').onclick=()=>{current--;display();$('desk').scrollTop=0}
  $('next').onclick=()=>{current++;display();$('desk').scrollTop=0}
  $('plus').onclick=()=>{scale=Math.min(3,scale+.25);display()}
  $('minus').onclick=()=>{scale=Math.max(.5,scale-.25);display()}
  $('zoom').onclick=()=>{scale=1;display()}
  $('full').onclick=()=>{$('viewer').classList.toggle('expanded');display()}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('viewer').classList.remove('expanded');display()}})
  $('download').onclick=async()=>{
    const btn=$('download')
    btn.disabled=true
    btn.textContent='Waking up the presses…'
    try{
      const result=await post('/pdf',state)
      const a=document.createElement('a')
      a.href=URL.createObjectURL(await result.blob())
      a.download=state.title+'.pdf'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }catch{window.print()}
    finally{btn.disabled=false;btn.innerHTML=icon('download')+'Download PDF';lucide.createIcons()}
  }
  await loaded
  refresh()
  $('extension').onclick=()=>$('instructions').showModal()
  if(['http://localhost:3210','https://whatever-times.vercel.app'].includes(location.origin)){
    document.addEventListener('whatever:clips',event=>{
      if($('modal').open)return
      const clips=JSON.parse(event.detail)
      let added=0
      for(const story of clips){
        if(state.stories.some(a=>a.url?a.url===story.url:(a.title===story.title&&a.source===story.source)))continue
        if(!state.stories.length)state.seed=Math.floor(Math.random()*newspaperExtras.count)
        state.stories.push(story)
        added++
      }
      if(refresh()){
        event.preventDefault()
        $('status').textContent=added?`Fresh off the web: ${added} ${added===1?'article':'articles'} added.`:'Already in your edition.'
      }
    })
    const ready=()=>document.dispatchEvent(new Event('whatever:ready'))
    $('modal').addEventListener('close',ready)
    ready()
  }
  new ResizeObserver(display).observe($('desk'))
}
async function post(url,data){
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!response.ok)throw Error()
  return response
}
if(!location.search.includes('print'))start()
