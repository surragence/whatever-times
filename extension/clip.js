// Runs only when the toolbar action grants activeTab. Never change the live DOM.
(()=>{
  const selected=window.getSelection()?.toString().trim()
  const copy=document.cloneNode(true)
  const title=copy.querySelector('h1')?.textContent?.trim()||document.title
  const author=copy.querySelector('meta[name="author"]')?.content||''
  const canonical=copy.querySelector('link[rel="canonical"]')?.href
  let url=new URL(location.href)
  if(canonical && URL.canParse(canonical) && new URL(canonical).origin===url.origin)url=new URL(canonical)
  url.hash=''
  for(const key of [...url.searchParams.keys()])if(/^(utm_|fbclid$|gclid$)/i.test(key))url.searchParams.delete(key)
  copy.querySelectorAll('script,style,noscript,iframe,form,nav,aside,footer,dialog,button,[hidden],[aria-hidden="true"],[role="navigation"],[role="complementary"],[role="banner"],[role="contentinfo"],[data-ad-slot],[data-ad-unit],ins.adsbygoogle').forEach(n=>n.remove())
  const clutter=/(?:^|[-_\s])(?:ad|ads|advert|advertisement|advertising|adslot|adcontainer|comments?|commentary-section|disqus|replies|discussion|newsletter|signup|subscribe|social-share|share-buttons|related-posts|related-articles|recommended|read-next|cookie-banner|outbrain|taboola|promo|sponsored-links)(?:$|[-_\s])/i
  for(const n of copy.querySelectorAll('[class],[id],[aria-label],[data-testid]')){
    if(!n.matches('html,body,main,article')&&clutter.test(['id','class','aria-label','data-testid'].map(k=>n.getAttribute(k)).join(' ')))n.remove()
  }
  const fallback=(copy.querySelector('[itemprop="articleBody"],article,main,[role="main"]')||copy.body)?.cloneNode(true)
  let article
  try{article=new Readability(copy,{maxElemsToParse:80000,serializer:node=>node}).parse()}catch{}
  const root=article?.content||fallback
  root?.querySelectorAll('h1').forEach(n=>n.remove())
  root?.querySelectorAll('p,h2,h3,h4,h5,h6,li,br,blockquote,pre,tr,div,figcaption').forEach(n=>{n.before('\u2029');n.after('\u2029')})
  const text=(root?.textContent||'').split(/\u2029/).map(line=>line.trim().replace(/\s+/g,' '))
    .filter(line=>line&&!/^(advertisement|sponsored links|continue reading|share this article|show comments|sign up for our newsletter)$/i.test(line)).join('\n\n')
  return {title:(article?.title||title).slice(0,220),author:(article?.byline||author).slice(0,150),
    source:location.hostname,url:url.href,text,selected,review:!article||text.length<180}
})()
