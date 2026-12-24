const $=s=>document.querySelector(s),board=$('main'),tools=$('#tools'),folder=$('#folder'),modal=$('dialog')
const positions=[[80,29,8],[21,30,-10],[20,69,6],[49,41,-5],[60,80,-9],[39,65,7]]
const names=['灯塔','海风','浪花','海边手记','周六出发']
const art=new Image()
let items=[],selected,tab='all',last,drag,busy=false,layer=10,current
const narrow=()=>matchMedia('(max-aspect-ratio:1/1)').matches
function draw(i,img){
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=900;c.height=i===3?886:i===4?550:600
 if(img){
  c.height=Math.max(350,Math.min(880,900*img.height/img.width))
  let f=Math.max(c.width/img.width,c.height/img.height)
  ctx.drawImage(img,(900-img.width*f)/2,(c.height-img.height*f)/2,img.width*f,img.height*f)
 }else if(i===4){
  let g=ctx.createLinearGradient(0,0,800,550)
  g.addColorStop(0,'#fff3b6');g.addColorStop(1,'#ffdf82');ctx.fillStyle=g;ctx.fillRect(0,0,900,550)
  ctx.fillStyle='#392c21';ctx.font='142px KaiTi,serif';ctx.fillText('周六出发',142,324)
  ctx.beginPath();ctx.moveTo(152,390);ctx.quadraticCurveTo(370,350,740,376);ctx.lineWidth=6;ctx.stroke()
 }else{
  ctx.fillStyle='#fcf6eb';ctx.fillRect(0,0,900,c.height)
  ctx.drawImage(art,(i%2)*768+3,Math.floor(i/2)*512+3,762,506,0,i===3?220:0,900,600)
  if(i===3){
   ctx.fillStyle='#292422';ctx.font='116px KaiTi,serif';ctx.fillText('海 边 手 记',94,184,580)
   ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(112,225);ctx.quadraticCurveTo(352,200,603,214);ctx.stroke()
   ctx.fillStyle='#cc462d';ctx.fillRect(714,119,56,56);ctx.font='42px KaiTi,serif';ctx.fillStyle='white';ctx.fillText('海',720,161)
  }
 }
 return c
}
function place(it,[x,y,a]){
 it.x=x;it.y=y;it.a=a
 it.el.style.cssText='--x:'+x+'%;--y:'+y+'%;--a:'+a+'deg;z-index:'+it.z
}
function pick(it){
 selected=it;tools.hidden=!it
 if(!it){document.body.append(tools);return}
 it.z=++layer;it.el.style.zIndex=layer
 if(narrow())document.body.append(tools)
 else it.el.append(tools)
 tools.classList.toggle('inside',it.y>58)
 $('#tape').hidden=tab!=='all'
 $('#tape').textContent=it.pinned?'撕胶带':'贴胶带'
 $('#seal').textContent=it.clean?'去邮戳':'盖邮戳'
 $('#move').textContent=tab==='all'?'收纳':'还原'
 $('#del').hidden=tab==='bin'
}
function grid(i){
 if(tab==='all'&&visible().length===6&&i>=3)return narrow()?[17+30*(i-3),60,0]:[15+24*(i-3),72,0]
 return narrow()?[24+52*(i%2),18+31*Math.floor(i/2),0]:[19+31*(i%3),26+48*Math.floor(i/3),0]
}
function visible(){return items.filter(t=>t.zone===tab)}
function show(t){
 if(busy||drag)return
 pick(null);tab=t;folder.hidden=t!=='all'
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.id===t))
 items.forEach(it=>it.el.hidden=it.zone!==t)
 visible().forEach((it,i)=>place(it,t==='all'?it.home:grid(i)))
 let count=items.filter(it=>it.zone==='album').length
 folder.lastChild.textContent=count?'相册 · '+count:'相册'
 $('#sort').disabled=t!=='all'
 $('#add').disabled=t!=='all'
 $('#seal').disabled=t!=='all'||!visible().length
 $('#seal').textContent='盖邮戳'
 $('#helper').textContent=visible().length?'点照片贴胶带 · 双击预览':t==='bin'?'回收站为空':'这里还没有内容'
}
function create(i,img){
 const el=document.createElement('div'),c=draw(i,img)
 el.id='i'+i;el.className='item '+(i===3?'paper':i===4?'note':'')
 el.append(c);board.append(el)
 let home=positions[i]||[45,45,4]
 if(narrow())home=[[78,19,6],[23,20,-9],[21,73,6],[50,45,-4],[51,87,-6]][i]||home
 let it={el,c,home,zone:'all',name:names[i]||'新照片',z:++layer,photo:i!==3&&i!==4,pinned:i===1}
 const strip=document.createElement('button')
 strip.className='strip';strip.title='撕下胶带';el.append(strip)
 el.classList.toggle('pinned',it.pinned)
 strip.onpointerdown=e=>e.stopPropagation()
 strip.onclick=()=>toggleTape(it)
 items.push(it)
 el.onpointerdown=e=>{
  if(busy||drag||tools.contains(e.target)||e.button!==0)return
  pick(it);if(it.pinned)return
  el.setPointerCapture(e.pointerId)
  drag={it,x:e.clientX,y:e.clientY,id:e.pointerId,orig:[it.x,it.y,it.a]}
 }
 el.ondblclick=e=>{if(!tools.contains(e.target))preview(it)}
}
function reset(){
 if(busy||drag)return
 pick(null);items.forEach(it=>it.el.remove());items=[];last=null;$('#toast').hidden=true
 names.forEach((_,i)=>create(i));show('all');pick(items[3])
}
function hit(e){
 const r=folder.getBoundingClientRect()
 return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
}
window.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||tab!=='all')return
 let {it,x,y,orig}=drag,dx=e.clientX-x,dy=e.clientY-y
 if(Math.hypot(dx,dy)<5&&!drag.moved)return
 drag.moved=true;tools.hidden=true;it.el.classList.add('drag')
 let r=board.getBoundingClientRect()
 place(it,[Math.min(85,Math.max(15,orig[0]+100*dx/r.width)),Math.min(82,Math.max(16,orig[1]+100*dy/r.height)),orig[2]])
 folder.classList.toggle('hot',hit(e))
}
window.onpointerup=window.onpointercancel=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let {it,moved,orig}=drag;drag=null
 it.el.classList.remove('drag');folder.classList.remove('hot')
 if(!moved)return
 if(e.type==='pointercancel'){place(it,orig);pick(it);return}
 if(hit(e))change(it,'album')
 else{it.home=[it.x,it.y,it.a];fx('drop');pick(it)}
}
board.onpointerdown=e=>{if(e.target===board)pick(null)}
async function change(it,to,reverse=false){
 if(!it||busy||drag)return
 let from=it.zone,wasPinned=it.pinned
 busy=true;pick(null);$('#toast').hidden=true
 if(reverse){it.zone=to;it.el.hidden=false;place(it,to==='all'?it.home:grid(visible().indexOf(it)))}
 try{
  if(!reverse&&it.pinned&&from==='all')await peel(it)
  fx((reverse?from:to)==='bin'?'paper':'slide')
  await window.onTransfer?.(it,reverse?from:to,reverse)
 }
 finally{
  busy=false;it.zone=to;show(tab)
  if(!reverse){
   last={it,from,wasPinned};$('#toast span').textContent={bin:'已移入回收站',album:'已收纳到相册',all:'已还原至工作台'}[to]
   $('#toast').hidden=false
  }else{it.pinned=last.wasPinned;it.el.classList.toggle('pinned',it.pinned);last=null;pick(it)}
 }
}
$('#undo').onclick=()=>{if(last&&!busy&&!drag){
 if(last.snapshot)return restoreSort(last.snapshot)
 show(last.from);change(last.it,last.from,true)
}}
$('#move').onclick=()=>change(selected,tab==='all'?'album':'all')
$('#del').onclick=()=>change(selected,'bin')
$('#reset').onclick=reset
$('#sort').onclick=()=>organize()
for(let b of document.querySelectorAll('nav button'))b.onclick=()=>show(b.id)
folder.onclick=()=>show('album')
$('#add').onclick=()=>{if(!busy)$('#file').click()}
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 if(items.length>=6)return alert('本轮已添加过照片，点重置后可重新演示。')
 let img=new Image();img.src=URL.createObjectURL(f)
 try{await img.decode();if(!busy&&!drag&&tab==='all'){create(items.length,img);show('all');await printPhoto(items.at(-1))}}
 catch{alert('这张照片无法读取')}finally{URL.revokeObjectURL(img.src)}
}
function preview(it){
 if(!it||busy||drag)return
 current=it
 const c=$('dialog canvas');c.width=it.c.width;c.height=it.c.height;c.getContext('2d').drawImage(it.c,0,0)
 $('#caption').textContent=it.name+'　'+(visible().indexOf(it)+1)+' / '+visible().length
 if(!modal.open)modal.showModal()
}
function step(d){let v=visible();preview(v[(v.indexOf(current)+v.length+d)%v.length])}
$('#view').onclick=()=>preview(selected)
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
window.onkeydown=e=>{
 if(modal.open){if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);return}
 if(e.key==='Delete'&&tab!=='bin')change(selected,'bin')
 if(e.key==='Escape')pick(null)
 if(e.ctrlKey&&e.key==='z'){e.preventDefault();$('#undo').click()}
}
art.onload=reset;art.src='coast.png'
