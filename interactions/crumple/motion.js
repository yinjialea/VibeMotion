function mount(root,build,plain=false){
 const $=s=>root.querySelector(s), unit=$('.unit'), button=$('button')
 const lite=plain||matchMedia('(prefers-reduced-motion: reduce)').matches
 unit.classList.toggle('plain',plain)
 const timers=new Set(),animations=new Set(),cleanup=[]
 function later(ms,fn){
   const t=setTimeout(()=>{timers.delete(t);fn()},ms)
   timers.add(t);return t
 }
 function anim(el,frames,duration,delay=0,easing='cubic-bezier(.2,.75,.25,1)'){
   if(lite)return
   const a=el.animate(frames,{duration,delay,easing,fill:'both'})
   animations.add(a)
   a.onfinish=()=>{a.cancel();animations.delete(a)}
 }
 function lock(ms,fn){
   if(button.hasAttribute('aria-busy'))return
   button.setAttribute('aria-busy','true')
   later(ms,()=>button.removeAttribute('aria-busy'))
   fn()
 }
 function drag(el,axis,move,end){
   let start=null,delta
   el.style.touchAction=axis==='y'?'pan-x':'pan-y'
   el.onpointerdown=e=>{
     if(e.button!==0||start||button.hasAttribute('aria-busy'))return
     start=e;delta=0;el.setPointerCapture(e.pointerId)
   }
   el.onpointermove=e=>{
     if(!start||start.pointerId!==e.pointerId)return
     delta=(axis==='y'?e.clientY-start.clientY:e.clientX-start.clientX)*400/unit.offsetWidth
     move(delta)
   }
   el.onlostpointercapture=e=>{
     if(!start||start.pointerId!==e.pointerId)return
     start=null;end(0,true)
   }
   el.onpointerup=el.onpointercancel=e=>{
     if(!start||start.pointerId!==e.pointerId)return
     start=null
     if(Math.abs(delta)>5){el.onclickCapture=true;later(300,()=>el.onclickCapture=false)}
     end(delta,e.type==='pointercancel')
   }
   el.addEventListener('click',e=>{if(el.onclickCapture&&e.detail){e.stopImmediatePropagation();e.preventDefault();el.onclickCapture=false}},true)
 }
 const play=build({root,$,unit,button,lite,plain,anim,lock,later,drag,cleanup})
 return {play,dispose(){timers.forEach(clearTimeout);animations.forEach(a=>a.cancel());cleanup.forEach(fn=>fn())}}
}

function crumple({$,button,lock,lite,cleanup}){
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

 const canvas=$('canvas'),ctx=canvas.getContext('2d')
 const page=document.createElement('canvas');page.width=360;page.height=352
 const pen=page.getContext('2d')
 pen.fillStyle='#fffdf6';pen.fillRect(0,0,360,352)
 pen.fillStyle='#30291e';pen.font='46px KaiTi,serif';pen.fillText('海 边 手 记',36,91)
 pen.fillStyle='#d25336';pen.fillRect(287,46,39,45)
 for(let i=0;i<6;i++){pen.fillStyle='#a7b6bb';pen.fillRect(39,130+i*32,i===5?110:276,3)}
 const draw=mesh(ctx,page,360,352)
 let gone=false,frame
 function paint(t){
  ctx.clearRect(0,0,600,460);ctx.save();ctx.translate(300,225+65*t);ctx.rotate(t*1.3-.08)
  if(!t)ctx.drawImage(page,-180,-176);else draw(t)
  ctx.restore()
 }
 paint(0)
 button.onclick=()=>lock(lite?0:880,()=>{
  gone=!gone;button.textContent=gone?'撤销删除':'删除手稿'
  const start=performance.now()
  cancelAnimationFrame(frame)
  function step(now){
   const t=lite?1:clamp((now-start)/840)
   paint(gone?t:1-t)
   if(t<1)frame=requestAnimationFrame(step)
  }
  step(start)
 })
 cleanup.push(()=>cancelAnimationFrame(frame))
 return ()=>button.click()
}

export function attach(root,plain=false){return mount(root,crumple,plain)}
