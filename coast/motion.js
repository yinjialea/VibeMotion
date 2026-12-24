// Texture a deformable mesh with the selected canvas. The same timeline runs backwards for undo.
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
function mesh(ctx,source,w,h){
 const N=13,pts=[],faces=[]
 let seed=822
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647-.5}
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let u=(i+(i&&i<N?rnd()*.78:0))/N,v=(j+(j&&j<N?rnd()*.78:0))/N
  let x=u*2-1,y=v*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),size=Math.min(w,h)
  const f=.205*size*Math.min(1,r*(1+.26*rnd()))
  pts.push({u,v,X:u*source.width,Y:v*source.height,
   tx:f*Math.cos(a),ty:f*Math.sin(a),z:size*(.18*Math.sqrt(Math.max(0,1-r*r))+.082*rnd()),noise:rnd(),k:rnd()})
  if(i&&j){
   let d=pts.length-1,b=d-N-1,c=d-1,a=b-1
   faces.push(...(rnd()<0?[[a,b,c],[b,d,c]]:[[a,b,d],[a,d,c]]).map(ids=>ids.map(id=>pts[id])))
  }
 }
 return t=>{
  for(const p of pts){
   const s=ease((t-.46*(1-p.v))/.54),fold=Math.sin(s*Math.PI),amp=Math.min(w,h)
   p.x=(p.u-.5)*w*(1-s)+p.tx*s+p.noise*amp*(.038*fold+.032*s)
   p.y=(p.v-.5)*h*(1-s)+p.ty*s+p.k*amp*(.047*fold+.032*s)
   p.depth=p.z*s+amp*.084*p.noise*fold
  }
  const depth=f=>f[0].depth+f[1].depth+f[2].depth
  faces.sort((a,b)=>depth(a)-depth(b))
  for(let [a,b,c] of faces){
   let x=b.x-a.x,y=b.y-a.y,l=c.x-a.x,m=c.y-a.y
   let u=b.X-a.X,v=b.Y-a.Y,q=c.X-a.X,r=c.Y-a.Y,det=u*r-v*q
   let A=(x*r-l*v)/det,B=(y*r-m*v)/det,C=(l*u-x*q)/det,D=(m*u-y*q)/det
   let z=b.depth-a.depth,k=c.depth-a.depth
   let nx=y*k-z*m,ny=z*l-x*k,nz=x*m-y*l
   let light=(-.46*nx-.55*ny+.7*nz)/(Math.hypot(nx,ny,nz)||1)-.7
   ctx.save()
   ctx.beginPath()
   let cx=(a.x+b.x+c.x)/3,cy=(a.y+b.y+c.y)/3
   for(let p of [a,b,c]){
    let s=1.2/(Math.hypot(p.x-cx,p.y-cy)||1)
    ctx.lineTo(p.x+(p.x-cx)*s,p.y+(p.y-cy)*s)
   }
   ctx.closePath();ctx.clip()
   ctx.save();ctx.transform(A,B,C,D,a.x-A*a.X-C*a.Y,a.y-B*a.X-D*a.Y)
   ctx.drawImage(source,0,0);ctx.restore()
   const shade=ctx.createLinearGradient(a.x,a.y,c.x,c.y)
   const ink=light>0?'#ffffff':'#382717'
   shade.addColorStop(0,ink+'88');shade.addColorStop(1,ink)
   ctx.fillStyle=shade
   ctx.globalAlpha=Math.min(.44,Math.abs(light)*.48)
   ctx.fillRect(-w,-h,2*w,2*h);ctx.restore()
  }
 }
}
async function paper(it,reverse){
 const el=it.el,c=it.c,w=c.offsetWidth,h=c.offsetHeight,r=c.getBoundingClientRect()
 const layer=document.createElement('canvas'),size=Math.ceil(Math.max(w,h)*1.55),ctx=layer.getContext('2d')
 layer.width=layer.height=size*1.35
 Object.assign(layer.style,{position:'fixed',width:size+'px',height:size+'px',left:(r.left+r.width/2-size/2)+'px',top:(r.top+r.height/2-size/2)+'px',pointerEvents:'none',zIndex:500,filter:'drop-shadow(7px 18px 10px #37210e47)'})
 document.body.append(layer);el.style.visibility='hidden'
 const draw=mesh(ctx,c,w,h)
 const bin=$('#bin').getBoundingClientRect()
 try{
 await new Promise(resolve=>{
  const start=performance.now()
  function frame(now){
   let p=clamp((now-start)/1330),t=reverse?1-p:p
   let s=ease((t-.72)/.28),f=clamp(t/.68)
   let dx=(bin.left+bin.width/2-r.left-r.width/2)*s,dy=(bin.top-r.top-r.height/2)*s-74*Math.sin(s*Math.PI)
   layer.style.transform='translate('+dx+'px,'+dy+'px) rotate('+(it.a+f*17+s*138)+'deg) scale('+(1+.06*Math.sin(f*Math.PI)-s*.95)+')'
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,layer.width,layer.height)
   ctx.setTransform(1.35,0,0,1.35,layer.width/2,layer.height/2)
   draw(f)
   if(p<1)requestAnimationFrame(frame);else resolve()
  }
  requestAnimationFrame(frame)
 })
 }finally{layer.remove();el.style.visibility=''}
}
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
window.onTransfer=async(it,target,reverse)=>{
 if(reduced()||target==='all')return
 if(target==='bin')return paper(it,reverse)
 let r=it.el.getBoundingClientRect(),dest=folder.getBoundingClientRect()
 let dx=dest.left+dest.width/2-r.left-r.width/2,dy=dest.top+dest.height/2-r.top-r.height/2
 folder.classList.add('hot')
 try{
 await it.el.animate([{translate:'0px',scale:1},{translate:dx*.6+'px '+(dy*.55-90)+'px',rotate:'-14deg',scale:.75},{translate:dx+'px '+dy+'px',scale:.08,rotate:'16deg',opacity:0}],{duration:620,easing:'ease-in-out',direction:reverse?'reverse':'normal'}).finished
 }finally{folder.classList.remove('hot')}
}
window.onTidy=(it,b,i)=>{
 if(reduced())return
 const a=it.el.getBoundingClientRect()
 it.el.animate([{translate:(b.left-a.left)+'px '+(b.top-a.top)+'px',rotate:(i%2?-7:7)+'deg'},{translate:'0px',rotate:'0deg'}],{delay:55*i,duration:580,fill:'backwards',easing:'cubic-bezier(.2,.85,.22,1.14)'})
}
document.addEventListener('pointerup',()=>{
 if(!drag?.moved||reduced())return
 drag.it.el.animate([{scale:1.06,rotate:'4deg'},{scale:.98,rotate:'-1deg'},{scale:1,rotate:'0deg'}],{duration:340})
})
document.head.insertAdjacentHTML('beforeend','<style>@media(prefers-reduced-motion:no-preference){#folder span{transition:transform .28s}.item.drag{scale:1.06;rotate:4deg}dialog[open] canvas{animation:focusIn .28s ease-out}@keyframes focusIn{from{opacity:.2;scale:.85}}}</style>')
