import {mkdir,copyFile,readFile} from 'node:fs/promises'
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
