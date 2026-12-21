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

function plane({$,unit,button,anim,lock,later,lite}){
 const input=$('input')
 function play(){
   if(!input.value.trim()){input.focus();return}
   lock(lite?930:2100,()=>{
     if(lite){
       const v=input.value;input.readOnly=true;input.value='已发送'
       later(900,()=>{input.value=v;input.readOnly=false});return
     }
     const plane=$('.paper'),path=$('.trail'),len=path.getTotalLength()
     let prev=0
     const frames=Array.from({length:151},(_,i)=>{
       const t=i/150,p=path.getPointAtLength(t*len),q=path.getPointAtLength(t*len+1)
       let a=i===150?0:Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+25
       a+=360*Math.round((prev-a)/360);prev=a
       return {transform:'translate('+p.x+'px,'+p.y+'px) rotate('+a+'deg) skewY('+(Math.sin(t*12)*9*(1-t))+'deg) scale('+(.1+.9*t)+')',opacity:Math.min(t*14,1)}
     })
     const timing='cubic-bezier(.29,.29,.22,1)'
     anim(plane,frames,1540,120,timing)
     const trail=$('.ink')
     anim(trail,[{strokeDashoffset:1},{strokeDashoffset:0}],1540,120,timing)
     anim(path,[{opacity:1},{opacity:1,offset:.65},{opacity:0}],1950,0,'linear')
     path.style.opacity=0
     anim(button,[{scale:1},{scale:.72},{scale:1.08},{scale:1}],440)
     anim(input,[{opacity:1,scale:1},{opacity:0,scale:.15,offset:.15},{opacity:0,offset:.8},{opacity:1,scale:1}],1800,0,'linear')
   })
 }
 $('form').onsubmit=e=>{e.preventDefault();play()};return play
}

export function attach(root,plain=false){return mount(root,plane,plain)}
