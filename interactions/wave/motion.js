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

function wave({$,lite,cleanup}){
 const input=$('input'),paths=$('svg').querySelectorAll('path')
 let value=62,speed=0,tilt=0,frame=0,auto=0
 function draw(){
   paths.forEach((el,k)=>{
     const x=value*3,y=tilt*(k?1:-.78)
     el.setAttribute('d','M0 0 H'+(x+y)+' Q'+(x-y*2)+' 23 '+x+' 45 T'+(x-y)+' 90 H0Z')
   })
   $('output').textContent=value+'%'
   $('i').style.left=value+'%'
 }
 function settle(){
   speed=(speed-tilt*.16)*.86;tilt+=speed;draw()
   if(Math.abs(tilt)+Math.abs(speed)>.12)frame=requestAnimationFrame(settle)
   else{tilt=speed=0;draw();frame=0}
 }
 function set(v){
   speed=Math.max(-14,Math.min(14,speed+(v-value)*.8))
   value=v;input.value=v;draw()
   if(!lite&&!frame)frame=requestAnimationFrame(settle)
 }
 input.oninput=()=>{cancelAnimationFrame(auto);set(+input.value)}
 draw()
 cleanup.push(()=>{cancelAnimationFrame(frame);cancelAnimationFrame(auto)})
 return ()=>{
   if(lite)return set(83)
   const start=performance.now()
   function slide(t){const p=Math.min(1,(t-start)/1400);set(Math.round(62+30*Math.sin(p*Math.PI*2)));if(p<1)auto=requestAnimationFrame(slide)}
   auto=requestAnimationFrame(slide)
 }
}

export function attach(root,plain=false){return mount(root,wave,plain)}
