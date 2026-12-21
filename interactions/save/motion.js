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

function save({$,unit,button,anim,later,lock,lite}){
 const label=$('.save span'), fail=$('.fail'), original=label.innerHTML
 function play(){
   const bad=fail.getAttribute('aria-pressed')==='true'
   lock(2100,()=>{
     fail.disabled=true
     later(2100,()=>fail.disabled=false)
     if(bad){fail.setAttribute('aria-pressed','false');fail.textContent='模拟失败'}
     if(lite){label.textContent=bad?'失败，点击重试':'已保存';if(!bad)later(1750,()=>label.innerHTML=original);return}
     const color=bad?'#e64d3e':'#15a576'
     $('.tick path').setAttribute('d',bad?'M7 7L21 21M21 7L7 21':'M4 14l7 7L24 7')
     later(1050,()=>{if(bad)label.textContent='重新保存';else label.innerHTML=original})
   anim(label,[{opacity:1},{opacity:0,offset:.08},{opacity:0,offset:.91},{opacity:1}],1950,0,'linear')
   anim(button,[{width:'165em',easing:'ease-in-out'},{width:'58em',offset:.2},{width:'58em',background:'#24262b',offset:.45,scale:1},{width:'58em',background:color,offset:.55,scale:1.14},{width:'58em',scale:1,background:color,offset:.63},{width:'58em',scale:1,background:color,offset:.82,easing:'ease-in-out'},{width:'165em',scale:1}],1950,0,'linear')
   anim($('.spin'),[{opacity:0,rotate:'0deg'},{opacity:1,offset:.1},{opacity:1,offset:.84},{opacity:0,rotate:'540deg'}],680,275,'linear')
   anim($('.tick'),[{opacity:0,strokeDashoffset:1},{opacity:1,strokeDashoffset:0,offset:.35},{opacity:1,offset:.8},{opacity:0}],670,931)
   if(bad)anim(button,[0,-7,7,-5,5,0].map(x=>({transform:'translateX('+x+'em)'})),400,1020,'linear')
   else for(let i=0;i<10;i++){
     const ray=document.createElement('i');ray.className='ray';unit.append(ray)
     const tr='rotate('+i*36+'deg) translateY('
     anim(ray,[{opacity:0,transform:tr+'-31em)'},{opacity:1,offset:.18},{opacity:0,transform:tr+'-65em)'}],480,960)
     later(1500,()=>ray.remove())
   }

   })
 }
 fail.onclick=()=>{const on=fail.getAttribute('aria-pressed')!=='true';fail.setAttribute('aria-pressed',on);fail.textContent=on?'下次失败 · 取消':'模拟失败'}
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,save,plain)}
