// Old local clips stay in the local queue, even after updating the extension.
if(['http://localhost:3210','https://whatever-times.vercel.app'].includes(location.origin) && location.pathname==='/' && !location.search && !globalThis.whateverBridge){
  globalThis.whateverBridge=true
  const queue=location.origin==='http://localhost:3210'?'clip:':'web:'
  let ready=document.readyState==='complete'
  async function deliver(){
    if(!ready||!chrome.runtime.id)return
    const items=Object.entries(await chrome.storage.local.get(null))
      .filter(([key])=>key.startsWith(queue)).sort((a,b)=>a[1].added-b[1].added)
    if(!items.length)return
    const event=new CustomEvent('whatever:clips',{detail:JSON.stringify(items.map(([,a])=>a)),cancelable:true})
    if(!document.dispatchEvent(event))await chrome.storage.local.remove(items.map(([key])=>key))
  }
  document.addEventListener('whatever:ready',()=>{ready=true;deliver()})
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    if(message.type==='deliver-clips'){
      respond(true)
      deliver()
    }
  })
  chrome.storage.onChanged.addListener(changes=>{
    if(Object.entries(changes).some(([key,value])=>key.startsWith(queue)&&value.newValue))deliver()
  })
  window.addEventListener('focus',deliver)
  if(ready)deliver()
}
