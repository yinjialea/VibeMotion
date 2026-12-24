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

function tape({$,button,drag,anim,lock,lite}){
 const photo=$('.pic'),strip=$('.strip')
 let pinned=false,x=0,next=0
 drag(photo,'x',dx=>{
  if(pinned)return
  next=Math.max(-92,Math.min(92,x+dx))
  photo.style.translate=next+'em'
 },(dx,cancel)=>{if(pinned)return;if(!cancel&&dx)x=next;photo.style.translate=x+'em'})
 button.onclick=()=>lock(lite?0:390,()=>{
  pinned=!pinned
  photo.classList.toggle('fixed',pinned)
  button.textContent=pinned?'撕胶带':'贴胶带'
  button.setAttribute('aria-pressed',pinned)
  strip.hidden=false
  const frames=[{scale:'1 1',opacity:1},{scale:'.56 1',translate:'0 -35%',rotate:'-22deg',opacity:1},{scale:'.12 1',translate:'-40% -140%',rotate:'-80deg',opacity:0}]
  strip.style.opacity=pinned?1:0
  anim(strip,pinned?frames.reverse():frames,390)
 })
 return ()=>button.click()
}

export function attach(root,plain=false){return mount(root,tape,plain)}
