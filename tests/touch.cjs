const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('path'),url=require('url');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e));
await page.goto(url.pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
const tap=sel=>page.tap(sel),card=id=>'.gift[data-id="'+id+'"]';
await tap('#gifts');await page.waitForTimeout(300);
assert(await page.locator('.gift').count()<40);
assert(await page.evaluate(()=>[...document.images].every(x=>x.naturalWidth>0)));
const box=await page.locator(card(0)).boundingBox();
const cdp=await page.context().newCDPSession(page);
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+50,y:box.y+55}]});
await page.waitForTimeout(690);
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await page.waitForTimeout(120);
assert.equal(await page.innerText('#apply'),'Hide 1 Gift');
await tap(card(2));await tap(card(4));
assert.equal(await page.innerText('#apply'),'Hide 3 Gifts');
await tap('#apply');await page.reload();await tap('#gifts');await page.waitForTimeout(150);
assert.equal(await page.locator('.private').count(),3);
await tap('#visitor');await page.waitForTimeout(150);
assert.match(await page.innerText('#title'),/5,562 Gifts/);
assert.equal(await page.locator(card(0)).count(),0);
assert.equal(await page.locator(card(1)).count(),1);
await tap('#visitor');await tap('#edit');await tap('#all');await tap('#apply');
await tap('#visitor');assert(await page.isVisible('#empty'));await tap('#visitor');
await tap('#edit');await tap('#all');assert.equal(await page.innerText('#apply'),'Show 5,565 Gifts');
await tap('#apply');await page.waitForTimeout(120);assert.equal(await page.locator('.private').count(),0);
assert.deepEqual(errors,[]);console.log('Touch selection, reload, guest filtering, hide all and restore passed');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
