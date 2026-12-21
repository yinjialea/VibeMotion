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

function shred({$,button,anim,lock,later,lite}){
 function play(){lock(2340,()=>{
   const bill=$('.bill')
   if(lite){bill.hidden=true;later(1800,()=>bill.hidden=false);return}
   anim(bill,[{clipPath:'inset(0 0 0 0)',transform:'translateY(0)'},{clipPath:'inset(0 0 100% 0)',transform:'translateY(119em)',offset:.6,opacity:1},{opacity:0,clipPath:'inset(0 0 100% 0)',offset:.61},{opacity:0,offset:.88,transform:'translateY(-18em)'},{opacity:1,transform:'none'}],2300,0,'linear')
   anim($('.machine'),Array.from({length:30},(_,i)=>({translate:i%2?'1px 0':'-1px 0'})),1080,210,'linear')
   for(let i=0;i<12;i++){
     const strip=document.createElement('i');strip.style.left=147+i*9+'em';button.append(strip)
     anim(strip,[{transform:'scaleY(0)'},{transform:'scaleY(1) rotate('+(6-i)+'deg)',offset:.65,opacity:1},{transform:'translateY(40em) rotate('+(i-6)*5+'deg)',opacity:0}],1470,200+i%3*75,'linear')
     later(2000,()=>strip.remove())
   }
 })}
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,shred,plain)}
