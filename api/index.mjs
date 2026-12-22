import app from '../server.mjs'
export default function handler(req,res){
  const url=new URL(req.url,'https://app.invalid')
  const route=url.searchParams.get('route')
  if(route==='article'||route==='pdf')req.url='/'+route
  return app(req,res)
}
