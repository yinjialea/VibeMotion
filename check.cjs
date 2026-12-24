const {chromium}=require(process.argv[2]||'playwright-core')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
const p=await b.newPage({viewport:{width:1280,height:800},permissions:['clipboard-read','clipboard-write']})
p.setDefaultTimeout(4000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(require('url').pathToFileURL(path.join(__dirname,'index.html')).href)
const click=s=>p.locator(s).first().click(),go=n=>click('[data-go="'+n+'"]')
const snap=name=>p.screenshot({fullPage:name==='gallery',path:path.join(__dirname,name+'.png')})
await snap('gallery')
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.testCopy=t}}))
await go('suggest')
assert.match(await p.evaluate(()=>window.testCopy),/github.com\/yinjialea\/VibeMotion.*catalog.json/)
for(const s of ['.message button','.save','.folder'])await click(s)
await p.waitForTimeout(1090)
await snap('active')
assert.equal(await p.locator('[aria-busy]').count(),3)
await p.waitForTimeout(1250)
assert.equal(await p.locator('[aria-busy]').count(),0)
await click('.fail');await click('.save');await p.waitForTimeout(2200)
assert.equal(await p.innerText('.save'),'重新保存')
await click('.save');await p.waitForTimeout(2150)
assert.equal(await p.innerText('.save'),'保存更改')
await go('open:0');await snap('lab')
await go('plain');await click('.message button')
assert.equal(await p.inputValue('.message input'),'已发送')
await go('motion');await go('replay')
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.testCopy=t}}))
await go('ai:0')
assert.ok((await p.evaluate(()=>window.testCopy)).includes('纸飞机发送'))
for(const n of require('./catalog.json').keys()){
await go('open:'+n);await go('ai:'+n)
assert.ok((await p.evaluate(()=>window.testCopy)).includes(require('./catalog.json')[n].source))
await go('source')
const txt=await p.inputValue('textarea')
const q=await b.newPage();q.setDefaultTimeout(3300);q.on('pageerror',e=>errors.push(e.message))
assert.ok(txt.includes('<script>'))
const item=require('./catalog.json')[n]

await q.goto(require('url').pathToFileURL(path.join(__dirname,item.source)).href);console.log(n);if(n===5)await q.locator('input').fill('80');else if(n===10){
 await q.click('.slide');await q.waitForTimeout(380);await q.click('.remove');await q.click('.undo');assert.ok(await q.isVisible('.slide'))
}else await q.locator('button').first().click({timeout:2500})
if([0,1,2,3,8,9].includes(n))
assert.equal(await q.locator('[aria-busy]').count(),1)
if(n===5)assert.equal(await q.innerText('output'),'80%')
if(n===7)assert.ok(await q.locator('body.vm-dark').count())
if(n===11)assert.equal(await q.innerText('.meter b'),'0 / 3')
async function drag(sel,x,y,fy=.5){
 const rect=await q.locator(sel).boundingBox(),cx=rect.x+rect.width/2,cy=rect.y+rect.height*fy
 await q.mouse.move(cx,cy);await q.mouse.down();await q.mouse.move(cx+x,cy+y,{steps:8});await q.mouse.up()
}
if(n===2){await q.waitForTimeout(2150);await drag('.sheet',0,80,.2);assert.ok(await q.isVisible('.folder[aria-busy]'))}
if(n===4){await q.setInputFiles('input',path.join(__dirname,'active.png'));await q.waitForFunction(()=>document.querySelector('.photo img')?.naturalWidth>0)}
if(n===5){await drag('input',145,0);assert.notEqual(await q.innerText('output'),'80%')}
if(n===7){await q.waitForTimeout(500);await drag('.lamp',0,80);assert.equal(await q.locator('body.vm-dark').count(),0)}
if(n===10){await q.waitForTimeout(420);await drag('.slide',-230,0);assert.ok(await q.isVisible('.undo'))}
if(n>=12){
 const label=['撕胶带','撤销删除','再拍一张','取回','撤销整理','去邮戳'][n-12]
 assert.equal(await q.innerText('button'),label)
 await q.waitForSelector('[aria-busy]',{state:'detached'})
 if(n===12){
  await drag('.loose',65,0)
  assert.equal(await q.locator('.loose').evaluate(e=>e.style.translate),'')
 }
 await q.click('button')
 await q.waitForSelector('[aria-busy]',{state:'detached'})
 if(n===12){
  await drag('.loose',65,0)
  assert.ok(await q.locator('.loose').evaluate(e=>parseFloat(e.style.translate)>0))
 }
 if(n===15){
  await q.dragAndDrop('.mini','.pocket',{steps:8})
  assert.equal(await q.innerText('button'),'取回')
 }
}
await q.close();await go('close')
}
await go('show');await p.waitForTimeout(3450)
assert.ok((await p.innerText('.label')).includes(require('./catalog.json')[0].name))
await go('pause');await go('next');await go('exit')
await p.setViewportSize({width:375,height:770})
await go('home');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await go('open:0');await p.waitForTimeout(480);await snap('mobile')
for(const n of require('./catalog.json').keys()){
await go('open:'+n)
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await go('home');await go('filter:文件')
assert.equal(await p.locator('article').count(),4)
await go('filter:手账')
assert.equal(await p.locator('article').count(),6)
await click('.feature a')
await p.waitForSelector('#i0')
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await click('#i0');await click('#tape');await p.waitForSelector('#i0.pinned')
await p.waitForFunction(()=>!busy)
await click('#tape');await p.waitForFunction(()=>!busy)
assert.equal(await p.locator('#i0.pinned').count(),0)
await click('#i3');await click('#del');await click('#undo');await p.waitForFunction(()=>!busy)
await p.setInputFiles('#file',path.join(__dirname,'active.png'));await p.waitForSelector('#i5');await p.waitForFunction(()=>!busy)
await click('#sort');await p.waitForFunction(()=>!busy)
assert.equal(await p.locator('.item:visible').count(),2)
await click('#seal');await p.waitForFunction(()=>!busy)
await click('#reset')
assert.equal(await p.locator('.item:visible').count(),5)
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await b.close()}
})()
