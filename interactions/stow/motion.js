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

function stow({$,button,anim,lock,lite,unit}){
 const photo=$('.mini'),pocket=$('.pocket')
 let inside=false,start=null
 function move(to){
  lock(lite?0:520,()=>{
   inside=to;button.textContent=inside?'取回':'收纳'
   const from={translate:photo.style.translate||'0px',scale:inside?1:.25,opacity:inside?1:0}
   photo.style.translate=inside?'186em 8em':'0px'
   photo.style.opacity=inside?0:1;photo.style.pointerEvents=inside?'none':''
   anim(photo,[from,{translate:'156em -48em',scale:.72,opacity:1},{translate:photo.style.translate,scale:inside ? .25 : 1,opacity:inside?0:1}],520)
   anim(pocket,[{scale:1},{scale:1.1},{scale:1}],350,180)
  })
 }
 photo.onpointerdown=e=>{
  if(start||e.button||button.hasAttribute('aria-busy'))return
  start=e;photo.setPointerCapture(e.pointerId)
 }
 photo.onpointermove=e=>{
  if(e.pointerId!==start?.pointerId)return
  const k=400/unit.offsetWidth
  photo.style.translate=(e.clientX-start.clientX)*k+'em '+(e.clientY-start.clientY)*k+'em'
 }
 photo.onpointerup=photo.onpointercancel=photo.onlostpointercapture=e=>{
  if(e.pointerId!==start?.pointerId)return
  start=null
  const r=pocket.getBoundingClientRect()
  if(e.type==='pointerup'&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)move(true)
  else photo.style.translate='0px'
 }
 button.onclick=()=>{if(!start)move(!inside)}
 return ()=>button.click()
}

export function attach(root,plain=false){return mount(root,stow,plain)}
