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

function star({$,button,anim,lock,lite,later}){
 const star=$('i')
 function play(){lock(lite?50:860,()=>{
   const on=button.getAttribute('aria-pressed')==='false'
   button.setAttribute('aria-pressed',on)
   const frames=Array.from({length:51},(_,i)=>{
     const t=on?i/50:1-i/50
     return {transform:'translate('+(160*t)+'em,'+(18*t-270*t*(1-t))+'em) rotate('+(360*t)+'deg) scale('+(1-.62*t)+')',opacity:Math.min(1,(1-t)*8)}
   })
   anim(star,frames,710,0,'ease-in-out')
   later(lite?0:on?610:80,()=>{$('b').textContent=on?'1':'0';anim($('.pouch'),[{scale:1},{scale:1.18},{scale:1}],250)})
 })}
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,star,plain)}
