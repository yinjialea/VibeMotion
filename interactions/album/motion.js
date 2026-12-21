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

function album({$,button,unit,lite,anim,drag,cleanup}){
 let urls=[],cards=[]
 function card(src){
   const el=document.createElement('span');el.className='photo'
   if(src){const img=new Image();img.draggable=false;img.src=src;el.append(img)}
   button.append(el);cards.push(el)
 }
 for(let i=0;i<3;i++){card();cards[i].classList.add('pic'+i)}
 function place(){
   cards.forEach((el,i)=>{el.style.zIndex=i;el.style.transform=['translate(-34em,28em) rotate(-15deg)','translate(33em,24em) rotate(13deg)','translate(0,-13em) rotate(-5deg)'][i]})
 }
 place()
 function play(){
   const el=cards.pop();cards.unshift(el)
   const before=el.style.transform
   place()
   anim(el,[{transform:before,zIndex:4},{transform:'translate(107em,28em) rotate(21deg) scale(.89)',offset:.46,zIndex:4},{transform:'translate(101em,30em) rotate(18deg) scale(.9)',offset:.52,zIndex:0},{transform:el.style.transform,zIndex:0}],680,0,'ease-in-out')
 }
 drag(button,'y',dy=>{cards[2].style.transform='translateY('+Math.max(-36,Math.min(75,dy))+'em) rotate(3deg)'},(d,c)=>!c&&d>12?play():place())
 function accept(file){
   if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type))return
   const url=URL.createObjectURL(file);urls.push(url)
   const removed=cards.shift(),old=removed.querySelector('img')?.src
   if(old){URL.revokeObjectURL(old);urls=urls.filter(u=>u!==old)}
   removed.remove();card(url);place()
   anim(cards[2],[{translate:'0 -60%',opacity:0},{translate:'0 0',opacity:1}],450)
 }
 unit.ondragover=e=>e.preventDefault()
 unit.ondrop=e=>{e.preventDefault();accept(e.dataTransfer.files[0])}
 $('input').onchange=e=>{accept(e.target.files[0]);e.target.value=''}
 cleanup.push(()=>urls.forEach(u=>URL.revokeObjectURL(u)))
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,album,plain)}
