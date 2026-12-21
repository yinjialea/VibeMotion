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

function swipe({$,drag,anim,lite,later}){
 const row=$('.line'),slide=$('.slide'),undo=$('.undo')
 let expanded=false
 function position(on){expanded=on;slide.style.transform=on?'translateX(-5em)':'none'}
 function play(){
   if(!undo.hidden){undo.click();return}
   row.hidden=true;undo.hidden=false
   anim($('.second'),[{translate:'0 62em'},{translate:'0 0'}],380)
   anim(undo,[{opacity:0},{opacity:1}],250)
 }
 undo.onclick=()=>{undo.hidden=true;row.hidden=false;position(false);anim(row,[{opacity:0,translate:'-12% 0'},{opacity:1,translate:'0 0'}],360)}
 drag(slide,'x',dx=>{slide.style.transition='none';slide.style.transform='translateX('+(Math.max(-120,Math.min(0,(expanded?-80:0)+dx))/16)+'em)'},(dx,c)=>{
   slide.style.transition=''
   if(!c&&dx< -100)play();else position(c?expanded:dx< -24||expanded&&dx<20)
 })
 slide.onclick=()=>position(!expanded)
 $('.remove').onclick=play
 return ()=>{position(true);later(600,()=>{if(expanded&&undo.hidden)play()})}
}

export function attach(root,plain=false){return mount(root,swipe,plain)}
