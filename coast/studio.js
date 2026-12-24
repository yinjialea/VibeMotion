// Local-only tactile interactions. Never operate on files outside the canvas.
let audio
$('#sound').onclick=()=>{
 if(!audio)audio=new AudioContext()
 audio.resume()
 const on=$('#sound').getAttribute('aria-pressed')!=='true'
 $('#sound').setAttribute('aria-pressed',on)
 $('#sound').textContent=on?'音效开':'音效关'
 fx('drop')
}
function fx(type){
 if(!audio||$('#sound').getAttribute('aria-pressed')!=='true')return
 const [freq,length,count]=({paper:[2600,.085,9],peel:[4400,.045,7],slide:[800,.19,1],drop:[310,.11,1],print:[1100,.08,12],stamp:[180,.18,1]})[type]
 const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*length),audio.sampleRate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
 for(let i=0;i<count;i++){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  src.buffer=buffer;filter.type='bandpass';filter.frequency.value=freq*(.7+Math.random()*.6)
  src.connect(filter).connect(gain).connect(audio.destination)
  const t=audio.currentTime+i*length*.94
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(freq<500?.68:.078,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.start(t)
 }
}
const play=(el,frames,duration,options={})=>reduced()?Promise.resolve():el.animate(frames,{duration,easing:'ease-in-out',...options}).finished
async function peel(it,reverse=false){
 const strip=it.el.querySelector('.strip')
 it.el.classList.add('pinned')
 fx('peel')
 await play(strip,[{scale:'1 1',translate:'0 0'},{scale:'.76 1',translate:'0 -16%',rotate:'-9deg',filter:'drop-shadow(1px 5px 2px #34211344)'},{scale:'.31 1',translate:'0 -30%',rotate:'-42deg',offset:.65},{scale:'.14 1',translate:'-40% -160%',rotate:'-85deg',opacity:0}],390,{direction:reverse?'reverse':'normal'})
 it.pinned=reverse;it.el.classList.toggle('pinned',reverse)
}
async function toggleTape(it){
 if(!it||busy||drag||tab!=='all')return
 busy=true;pick(null)
 try{await peel(it,!it.pinned)}finally{busy=false;pick(it)}
}
$('#tape').onclick=()=>toggleTape(selected)
async function printPhoto(it){
 busy=true
 const card=document.createElement('div'),camera=document.createElement('div')
 const c=it.c.cloneNode();c.getContext('2d').drawImage(it.c,0,0)
 camera.className='printer';camera.innerHTML='<i></i><b></b>'
 card.className='print';card.append(c)
 document.body.append(camera,card)
 const r=camera.getBoundingClientRect(),end=it.el.getBoundingClientRect()
 it.el.style.visibility='hidden'
 const w=r.width*.81,h=Math.min(innerHeight*.46,w*c.height/c.width+innerWidth*.03)
 Object.assign(card.style,{width:w+'px',height:h+'px',left:(innerWidth-w)/2+'px',top:r.bottom-r.height*.13+'px'})
 const a=card.getBoundingClientRect()
 try{
  card.style.visibility='hidden'
  await play(camera,[{translate:'-50% -150%'},{translate:'-50% 0'}],280)
  card.style.visibility='visible';fx('print')
  await Promise.all([
   play(card,[{clipPath:'inset(100% 0 0)',translate:'0 -100%'},{clipPath:'inset(0)',translate:'0 0'}],860),
   play(c,[{filter:'brightness(2) contrast(0) grayscale(1)'},{filter:'brightness(1.5) contrast(.45) grayscale(.8)',offset:.55},{filter:'none'}],1380)
  ])
  await Promise.all([play(camera,[{translate:'-50% 0'},{translate:'-50% -180%'}],320,{fill:'forwards'}),
   play(card,[{}, {translate:(end.left+end.width/2-innerWidth/2)+'px '+(end.top+end.height/2-a.top-h/2)+'px',rotate:it.a+'deg',scale:(it.el.offsetWidth/w)+' '+(it.el.offsetHeight/h)}],490)])
  fx('drop')
 }finally{it.el.style.visibility='';card.remove();camera.remove();busy=false;pick(it)}
}
async function organize(){
 if(busy||drag||tab!=='all'||!visible().length)return
 const snapshot=visible().map(it=>({it,home:it.home,pinned:it.pinned}))
 busy=true;pick(null);$('#toast').hidden=true
 try{
  const photos=visible().filter(it=>it.photo)
  const pages=visible().filter(it=>!it.photo)
  const pinned=photos.filter(it=>it.pinned)
  await Promise.all(pinned.map(it=>peel(it)))
  for(const it of photos)it.el.style.zIndex=++layer
  folder.classList.add('hot');fx('slide')
  const target=folder.getBoundingClientRect()
  await Promise.all(photos.map(async(it,i)=>{
   const r=it.el.getBoundingClientRect()
   const tx=target.left+target.width/2-r.left-r.width/2,ty=target.top+target.height/2-r.top-r.height/2
   const sx=innerWidth*.59-r.left-r.width/2,sy=innerHeight*.44-r.top-r.height/2
   await play(it.el,[{translate:'0px',scale:1},{translate:sx+'px '+sy+'px',scale:.82,rotate:(i*7-10)+'deg',offset:.45},{translate:tx+'px '+(ty-target.height*.65)+'px',scale:.55,offset:.8},{translate:tx+'px '+ty+'px',scale:.14,opacity:0}],870,{delay:i*115})
   it.zone='album';it.el.hidden=true
  }))
  folder.classList.remove('hot')
  pages.forEach((it,i)=>{
   let r=it.el.getBoundingClientRect()
   it.home=narrow()?[50,26+i*34,0]:[30+i*27,48,0]
   place(it,it.home);window.onTidy(it,r,i)
  })
  fx('drop')
  if(pages.length&&!reduced())await new Promise(r=>setTimeout(r,650))
  last={snapshot}
  $('#toast span').textContent=photos.length?photos.length+' 张照片已归入相册':'手稿已排齐'
  $('#toast').hidden=false
 }finally{folder.classList.remove('hot');busy=false;show('all')}
}
function restoreSort(snapshot){
 show('all')
 for(let {it,home,pinned} of snapshot){
  it.zone='all';it.home=home;it.pinned=pinned;it.el.classList.toggle('pinned',pinned)
 }
 show('all');last=null;$('#toast').hidden=true
 const r=folder.getBoundingClientRect()
 for(const {it} of snapshot)if(it.photo)window.onTidy(it,r,0)
 fx('slide')
}
$('#seal').onclick=async()=>{
 if(busy||drag||tab!=='all')return
 const it=selected||visible().find(it=>it.el.id==='i3')||visible()[0]
 if(!it)return
 busy=true;pick(null);it.el.style.zIndex=++layer
 $('#toast').hidden=true
 const ctx=it.c.getContext('2d'),w=it.c.width,h=it.c.height
 try{
  if(it.clean){ctx.drawImage(it.clean,0,0);it.clean=null;return}
  it.clean=it.c.cloneNode();it.clean.getContext('2d').drawImage(it.c,0,0)
  const mark=document.createElement('canvas');mark.width=mark.height=320
  const m=mark.getContext('2d');m.translate(160,160);m.rotate(-.3)
  m.fillStyle=m.strokeStyle='#bb301ee6';m.textAlign='center'
  for(const r of [146,132]){m.lineWidth=r===146?8:3;m.beginPath();m.arc(0,0,r,0,Math.PI*2);m.stroke()}
  m.font='bold 38px KaiTi,serif';m.fillText('海 岸',0,-62);m.fillText('留 念',0,91)
  m.fillRect(-134,-34,268,4);m.fillRect(-134,33,268,4)
  m.font='bold 35px Georgia';m.fillText(new Date().toLocaleDateString('sv-SE').replaceAll('-','.'),0,13)
  m.globalCompositeOperation='destination-out'
  for(let i=0;i<2500;i++)m.fillRect(Math.random()*300-150,Math.random()*300-150,2,2)
  Object.assign(mark.style,{position:'absolute',width:it.c.offsetWidth*320/w+'px',right:'5%',bottom:'9%',pointerEvents:'none'})
  it.el.append(mark)
  await play(mark,[{scale:2.4,opacity:0,rotate:'16deg'},{opacity:1,offset:.65},{scale:1}],260,{easing:'ease-in'})
  mark.remove();ctx.drawImage(mark,w*.95-320,h*.91-320)
  fx('stamp')
  await play(it.el,[{scale:1},{scale:.965},{scale:1.01},{scale:1}],220)
 }finally{busy=false;pick(it)}
}
