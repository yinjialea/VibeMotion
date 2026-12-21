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

function scan({$,button,anim,lock,later,lite}){
 function play(){lock(2490,()=>{
   const status=$('.result')
   status.textContent='扫描中…'
   anim($('.reader i'),[{translate:'0 0',opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.88},{translate:'0 111em',opacity:0}],820,0,'linear')
   anim($('.reader b'),[{transform:'none'},{transform:'perspective(250em) rotateX(178deg)',background:'#d3e4f0'}],540,810,'ease-in-out')
   anim($('.reader'),[{transform:'none'},{transform:'perspective(280em) rotateX(-64deg) scaleX(.84)',offset:.3},{transform:'translateY(102em) scale(.45,.18)',opacity:1,offset:.56},{opacity:0,offset:.59},{opacity:0,offset:.88,transform:'translateY(-12em)'},{opacity:1,transform:'none'}],1620,810,'ease-in-out')
   later(1650,()=>{status.textContent='✓ 已归档';anim($('.dock'),[{scale:1},{scale:1.13},{scale:1}],330)})
   later(2450,()=>status.textContent='扫描归档')
 })}
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,scan,plain)}
