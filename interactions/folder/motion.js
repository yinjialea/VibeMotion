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

function folder({$,unit,button,anim,later,lock,drag,lite}){
 const sheet=$('.sheet'),lid=$('.lid'),cap=$('.caption')
 function play(){
   lock(2100,()=>{
     const start=sheet.style.transform||'rotate(-11deg)'
     sheet.style.transform='';unit.classList.remove('ready')
     anim(sheet,[{transform:start,easing:'ease-in'},{transform:'translateY(94em) rotate(0deg) scale(.56)',opacity:1,offset:.34},{opacity:0,transform:'translateY(94em) scale(.56)',offset:.45},{opacity:0,transform:'translateY(30em) scale(.7)',offset:.79},{opacity:1,transform:'rotate(-11deg)'}],1980,0,'linear')
     anim(lid,[-17,-46,0,-12,0,0,-17].map((a,i)=>({transform:'perspective(350em) rotateX('+a+'deg)',offset:[0,.2,.36,.44,.53,.75,1][i]})),1980,0,'linear')
     later(lite?0:700,()=>{cap.textContent='已收纳';$('.lid path').setAttribute('d','M4 12l5 5 11-11')})
     later(1590,()=>{cap.textContent='点击收纳';$('.lid path').setAttribute('d','M12 4v15m-6-6 6 6 6-6')})
   })
 }
 drag(sheet,'y',dy=>{
   sheet.style.transform='translateY('+Math.max(-30,Math.min(75,dy))+'em) rotate(-4deg)'
   unit.classList.toggle('ready',dy>22)
 },(dy,cancel)=>{if(!cancel&&dy>22)play();else{sheet.style.transform='';unit.classList.remove('ready')}})
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,folder,plain)}
