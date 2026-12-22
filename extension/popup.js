const $=id=>document.getElementById(id)
const editors={web:'https://whatever-times.vercel.app/',clip:'http://localhost:3210/'}
const destination=()=>$('destination').value
let story,usingSelection=false
const message=text=>$('status').textContent=text
function count(){
  const text=$('text').value.trim()
  $('count').textContent=`${text?text.split(/\s+/).length:0} words`
}
async function pending(){
  const items=Object.entries(await chrome.storage.local.get(null)).filter(([k])=>k.startsWith(destination()+':'))
  $('waiting').textContent=items.length?`${items.length} waiting for this editor`:''
  for(const [key,item] of items){
    const row=document.createElement('div'),title=document.createElement('span'),remove=document.createElement('button')
    title.textContent=item.title
    remove.textContent='Remove'
    remove.onclick=()=>chrome.storage.local.remove(key)
    row.append(title,remove)
    $('waiting').append(row)
  }
}
async function save(){
  const text=$('text').value.trim(),title=$('headline').value.trim()
  if(!title||!text)return message('A headline and article text are required.')
  if(text.length>150000)return message('This exceeds 150,000 characters. Trim it or use a selection.')
  $('save').disabled=true
  $('open').disabled=true
  $('destination').disabled=true
  try{
    const {source,url}=story
    const key=destination()+':'+url
    const existing=(await chrome.storage.local.get(key))[key]
    await chrome.storage.local.set({[key]:{source,url,text,title,author:$('author').value.trim(),added:existing?.added||Date.now()}})
    $('clip').hidden=true
    $('open').textContent='Open newspaper ↗'
    message('Saved. Open the editor to see your edition. Repeat links are skipped.')
    return true
  }catch{message('Storage is full. Open the editor or remove a waiting article.')}
  finally{$('save').disabled=$('open').disabled=$('destination').disabled=false}
}
async function init(){
  const settings=await chrome.storage.local.get(['destination','auto'])
  $('destination').value=settings.destination||'web'
  $('auto').checked=Boolean(settings.destination&&settings.auto)
  pending()
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
  if(Object.values(editors).some(home=>tab.url?.startsWith(home)))return message('Visit an article and click the newspaper icon to clip it.')
  if(!/^https?:/.test(tab.url))return message('Open a regular web article to start clipping.')
  const results=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['Readability.js','clip.js']})
  story=results[0]?.result
  if(!story)throw Error()
  $('meta').textContent=story.source
  $('headline').value=story.title
  $('author').value=story.author
  $('text').value=story.text
  $('selection').hidden=!story.selected
  $('clip').hidden=false
  $('open').textContent='Add & open newspaper ↗'
  count()
  if($('auto').checked&&!story.review&&!story.selected)return save()
  message(story.review?'Check this extraction before saving. You can paste missing text.':'Ads and comments filtered. Edit anything that slipped through.')
}
$('clip').onsubmit=e=>{e.preventDefault();save()}
$('text').oninput=count
$('selection').onclick=()=>{
  usingSelection=!usingSelection
  $('text').value=usingSelection?story.selected:story.text
  $('selection').textContent=usingSelection?'Use full article':'Use selection'
  count()
}
$('reset').onclick=()=>{$('text').value=usingSelection?story.selected:story.text;count()}
$('destination').onchange=()=>{
  $('auto').checked=false
  chrome.storage.local.set({destination:destination(),auto:false})
  pending()
}
$('auto').onchange=()=>chrome.storage.local.set({auto:$('auto').checked,destination:destination()})
$('open').onclick=async()=>{
  const home=editors[destination()]
  // Switching tabs closes this popup, so finish writing the clip first.
  if(!$('clip').hidden && !await save())return
  $('open').disabled=true
  try{
    const tabs=await chrome.tabs.query({url:new URL(home).protocol+'//'+new URL(home).hostname+'/*'})
    const tab=tabs.find(t=>t.url===home)
    if(!tab)return await chrome.tabs.create({url:home})
    // A tab opened before the extension was installed or reloaded has no bridge.
    try{
      await chrome.tabs.sendMessage(tab.id,{type:'deliver-clips'})
    }catch{
      await chrome.scripting.executeScript({target:{tabId:tab.id},files:['bridge.js']})
    }
    await chrome.windows.update(tab.windowId,{focused:true})
    await chrome.tabs.update(tab.id,{active:true})
  }catch{
    message('Couldn’t reach the editor. Refresh the newspaper tab and check the extension’s site access.')
  }finally{$('open').disabled=false}
}
chrome.storage.onChanged.addListener(pending)
$('open').disabled=true
init().catch(()=>message('Chrome couldn’t read this page. Try a regular article or paste its text in the editor.'))
  .finally(()=>{$('open').disabled=false})
