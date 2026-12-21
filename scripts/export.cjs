// Single source of truth: index.html. Run node scripts/export.cjs after changing a scene.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const page=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r/g,'')
function part(a,b){
 const i=page.indexOf(a),j=page.indexOf(b,i+a.length)
 if(i<0||j<0)throw Error('Missing block: '+a)
 return page.slice(i+a.length,j).trim()
}
const css=part('<style id="sceneCss">','</style>')
const mount='function mount('+part('function mount(','const builders=')
const builders=part('const builders={','\n}\nconst $=').split(/,\n(?=\w+\(\{)/)
const catalog=require('../catalog.json')
if(new Set(catalog.map(x=>x.id)).size!==builders.length)throw Error('Catalog mismatch')
for(const {id,name,requires,avoidWhen,adapt,source} of catalog){
 if(!/^[a-z]+$/.test(id)||source!=='interactions/'+id+'/demo.html')throw Error(id)
 const code=builders.find(x=>x.startsWith(id+'('))
 if(!code)throw Error(id)
 const template=part('<template id="'+id+'">','</template>').replaceAll('UID','demo')
 let keep=true
 const styles=css.split('\n').filter(line=>{
  const tag=line.match(/^\/\* scene: (.+) \*\/$/)
  if(!tag)return keep
  keep=tag[1]==='all'||tag[1].split(' ').includes(id)
  return false
 }).join('\n')
 const out=path.join(root,'interactions',id)
 fs.mkdirSync(out,{recursive:true})
 const write=(name,body)=>fs.writeFileSync(path.join(out,name),body+'\n')
 const js=mount+'\n\nfunction '+code+'\n'
 write('motion.js',js+'\nexport function attach(root,plain=false){return mount(root,'+id+',plain)}')
 write('motion.css',styles)
 write('demo.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'</title><style>\n'+styles+'\n</style><div class="vm">'+template+'</div><script>\n'+js+'\nmount(document.querySelector(".vm"),'+id+')\n</script></html>')
 write('README.md','# '+name+'\n\n适用：'+requires+'。避免：'+avoidWhen+'。\n\n'+adapt+'\n\n[独立示例](demo.html) · [逻辑](motion.js) · [样式](motion.css) · [接入约定](../../docs/integration.md)')
}
console.log('Exported',catalog.length,'scenes')
