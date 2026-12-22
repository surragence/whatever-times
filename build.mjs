import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises'
import {zipSync} from 'fflate'
const css=await readFile('public/style.css','utf8')
for(const [,family,file] of css.matchAll(/\/fonts\/([^/]+)\/(latin-[\w-]+\.css)/g)){
  const dir=`public/fonts/${family}`
  const src=`node_modules/@fontsource/${family}`
  await mkdir(`${dir}/files`,{recursive:true})
  await copyFile(`${src}/${file}`,`${dir}/${file}`)
  for(const type of ['woff','woff2']){
    const path=`files/${family}-${file.replace('.css','')}-normal.${type}`
    await copyFile(`${src}/${path}`,`${dir}/${path}`)
  }
}
await mkdir('public/icons',{recursive:true})
await copyFile('node_modules/lucide/dist/umd/lucide.min.js','public/icons/lucide.min.js')
const manifest=JSON.parse(await readFile('extension/manifest.json','utf8'))
const files=['manifest.json','README.md','LICENSE','LICENSE.md','Readability.js','bridge.js','clip.js',
  'popup.html','popup.js','popup.css','unifrakturmaguntia-latin-400-normal.woff2',...Object.values(manifest.icons)]
const entries=await Promise.all(files.map(async name=>[name,await readFile(`extension/${name}`)]))
await writeFile('public/whatever-times-extension.zip',zipSync(Object.fromEntries(entries)))
