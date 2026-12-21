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

function orbit({$,button,lock,lite,later,cleanup}){
 const canvas=$('canvas'),c=canvas.getContext('2d')
 c.scale(2,2)
 let frame
 cleanup.push(()=>cancelAnimationFrame(frame))
 const rand=i=>Math.abs(Math.sin(i*1234)*174.83)%1
 function draw(t){
   c.clearRect(0,0,400,300)
   c.save();c.translate(215,165);c.rotate(-.23)
   for(let i=0;i<240;i++){
     c.fillStyle='rgba(170,190,255,'+(.22+.6*rand(i))+')'
     c.fillRect(rand(i+6)*420-210,rand(i+9)*320-160,1,1)
   }
   const glow=c.createRadialGradient(0,0,43,0,0,120)
   glow.addColorStop(0,'#fff3d4');glow.addColorStop(.04,'#ff9658')
   glow.addColorStop(.22,'#c53d2355');glow.addColorStop(.6,'#7a62ff25');glow.addColorStop(1,'#32235500')
   c.fillStyle=glow;c.fillRect(-120,-120,240,240)
   c.fillStyle='#040409';c.beginPath();c.arc(0,0,43,0,7);c.fill()
   for(let i=0;i<450;i++){
     let r=52+rand(i)*95,a=rand(i+1)*6.28+t*550/r
     c.strokeStyle=['#fffbc9','#ff7631','#ac91ff','#ffb082'][i%4]
     c.globalAlpha=rand(i+2)*.84
     c.beginPath();c.ellipse(0,0,r,r*.225,0,a,a+rand(i)*.48);c.stroke()
   }
   c.restore()
   const a=-2.37+6.5*t*t,r=151*(1-t*t),s=1-t**3
   c.save();c.translate(215+r*Math.cos(a),165+.78*r*Math.sin(a));c.rotate(-.23+t*t*8);c.scale(s,s)
   c.fillStyle='#f8f9ff';c.beginPath();c.roundRect(-30,-38,60,76,6);c.fill()
   c.fillStyle='#ef603f';c.font='bold 12px Arial';c.fillText('PDF',-21,-14)
   c.fillStyle='#bbc3d1';for(let i=0;i<4;i++)c.fillRect(-20,i*8-3,40-i*3,3)
   c.restore()
   if(t>.55)for(let i=0;i<100;i++){
     const p=(t-.55)/.45,angle=a-rand(i)*3,R=(155*rand(i)+35)*(1-p)
     c.fillStyle='#fff1bc';c.fillRect(215+R*Math.cos(angle),165+R*.6*Math.sin(angle),2,2)
   }
 }
 draw(0)
 function play(){lock(2020,()=>{
   let start=performance.now()
   function tick(now){const t=Math.min(1,(now-start)/1480);draw(t);if(t<1)frame=requestAnimationFrame(tick)}
   if(lite)draw(1);else frame=requestAnimationFrame(tick)
   later(1960,()=>{cancelAnimationFrame(frame);draw(0)})
 })}
 button.onclick=play;return play
}

export function attach(root,plain=false){return mount(root,orbit,plain)}
