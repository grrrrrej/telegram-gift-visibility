'use strict';
const byId = id => document.getElementById(id);
const [phone,viewport,head,tabs,grid,panel,edit,all,apply,visitor] =
  'phone viewport head tabs grid panel edit all apply visitor'.split(' ').map(byId);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = n => n.toLocaleString('en-US');
const types = [2,2,1,2,7,1,7,1,2,6,8,10,9,0,2,2,2,1];
const other = [2,1,2,7,2,8,2,6,1,0,9,2,7,1,2,2,1];
const kind = id => types[id] ?? other[(id*31 + Math.floor(id/3)*7) % other.length];
const names = {0:'Present',1:'Heart',2:'Teddy bear',6:'Trophy',7:'Diamond',8:'Tree',9:'Cake',10:'Collectible'};
const icons = {
  eye:'<path d="M1 12Q12 -3 23 12Q12 27 1 12Z"/><circle cx="12" cy="12" r="3.5"/>',
  hide:'<path d="M7 5Q17 1 23 12L19 17M4 7L1 12Q7 22 17 19M11 8Q16 8 16 13M8 11Q8 16 13 16M2 2L22 22"/>',
  tick:'<path d="M5 12l5 5L20 7"/>'
};
function icon(name, size=21) {
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
let storage;
try { storage = window.localStorage; } catch {}
const model = new GiftVisibility(Array.from({length:5565}, (_,i)=>i), storage);
let ids = model.visible(), inGifts = false, notifyTimer, press, blocked = -1;
const rendered = new Map(), animations = new Map(), timers = new Map();
const stride = 380/3, base = 815;
function resize() {
  const edge = innerWidth<=540 ? 0 : 85;
  const scale = Math.min((innerWidth-edge)/402, (innerHeight-edge)/874);
  phone.style.setProperty('--scale', scale);
}
resize(); addEventListener('resize',resize);
function notify(message) {
  clearTimeout(notifyTimer);
  const el=byId('toast'); el.textContent=message; el.hidden=false;
  notifyTimer=setTimeout(()=>el.hidden=true,1800);
}
function cancelAnimation(id) {
  clearTimeout(timers.get(id)); timers.delete(id);
  const ani=animations.get(id);
  if (ani) { animations.delete(id); ani.destroy(); }
  rendered.get(id)?.classList.remove('playing');
}
function play(id) {
  const el=rendered.get(id);
  if (!el || reduced.matches || !window.lottie) return;
  cancelAnimation(id);
  const data = JSON.parse(JSON.stringify(window.stickers[kind(id)]));
  const anim = window.lottie.loadAnimation({container:el.querySelector('.motion'),renderer:'canvas',
    rendererSettings:{dpr:Math.min(2,devicePixelRatio)},loop:false,autoplay:false,animationData:data});
  animations.set(id,anim);
  anim.addEventListener('complete',()=>{ if (animations.get(id)===anim) cancelAnimation(id); });
  el.classList.add('playing'); anim.goToAndPlay(0,true);
}
function state(id, el) {
  const hidden = model.hidden.has(id);
  el.classList.toggle('private',hidden);
  el.setAttribute('aria-label',names[kind(id)]+' '+(id+1)+(hidden?', hidden':''));
  if(model.editing) el.setAttribute('aria-pressed',String(model.selected.has(id)));
  else el.removeAttribute('aria-pressed');
}
function make(id) {
  const el=document.createElement('button');
  el.className='gift';el.dataset.id=String(id);
  el.style.setProperty('--period',(98+id*13%25)+'ms');
  el.style.setProperty('--delay',(-id*67%240)+'ms');
  el.innerHTML='<img class="art" alt="" src="assets/g'+kind(id)+'.webp"><div class="motion"></div>'+
    (id===0?'<span class="ava">EL</span>':'<img class="ava" alt="" src="assets/a'+(id%14)+'.png">')+
    (id===11?'<span class="ribbon">1 of 250K</span>':'')+
    '<span class="eye">'+icon('hide',23)+'</span><span class="tick">'+icon('tick',16)+'</span>';
  if(window.inlineAssets) for(const img of el.querySelectorAll('img'))img.src=window.inlineAssets[img.getAttribute('src')];
  state(id,el);grid.append(el);rendered.set(id,el);return el;
}
// A bounded number of DOM nodes, independent of collection size.
function draw() {
  const row=Math.floor((viewport.scrollTop-base)/stride);
  const start=Math.max(0,row-1)*3, end=inGifts?Math.min(ids.length,(row+10)*3):0;
  const visible=new Set(ids.slice(start,end));
  for (const [id,el] of rendered) if(!visible.has(id)){
    cancelAnimation(id);el.remove();rendered.delete(id);
  }
  for(let i=start;i<end;i++){
    const id=ids[i],el=rendered.get(id)||make(id);
    el.style.left=i%3*stride+'px';el.style.top=Math.floor(i/3)*stride+'px';
  }
}
function header() {
  head.hidden=viewport.scrollTop<205;
  phone.classList.toggle('scrolled',viewport.scrollTop>400);
  const subtitle=viewport.scrollTop>610?fmt(ids.length)+' Gifts':'last seen just now';
  const markup=model.editing?fmt(model.selected.size)+' Selected':'<span class="level">5</span> bogdation<small>'+subtitle+'</small>';
  if(byId('title').innerHTML!==markup)byId('title').innerHTML=markup;
}
function update() {
  head.hidden=false;header();
  grid.classList.toggle('editing',model.editing);
  edit.hidden=model.guest||!inGifts;edit.textContent=model.editing?'Done':'Edit';
  visitor.title=model.guest?'Owner View':'Guest View';
  visitor.setAttribute('aria-label',visitor.title);
  visitor.setAttribute('aria-pressed',String(model.guest));
  visitor.disabled=model.editing;
  panel.hidden=!inGifts||model.guest;
  byId('send').hidden=model.editing;
  phone.classList.toggle('selecting',model.editing);
  const n=model.selected.size,verb=model.action();
  all.hidden=!model.editing||n===ids.length;
  all.classList.toggle('secondary',n>1);
  apply.classList.toggle('single',n===1);
  apply.hidden=!verb;
  if(verb){
    let target=0;
    for(const id of model.selected)if(model.hidden.has(id)===(verb==='Show'))target++;
    apply.innerHTML=icon(verb==='Hide'?'hide':'eye')+verb+' '+fmt(target)+(target===1?' Gift':' Gifts');
  }
  for(const [id,el] of rendered)state(id,el);
}
function collection() {
  ids=model.visible();
  grid.style.height=Math.ceil(ids.length/3)*stride+'px';
  byId('empty').hidden=ids.length!==0;
  byId('category').textContent=model.guest?'Visible Gifts':'All Gifts';
  draw();update();
}
function tab(value) {
  model.finish();inGifts=value;
  phone.classList.toggle('gifts',value);
  byId('posts').setAttribute('aria-pressed',String(!value));
  byId('gifts').setAttribute('aria-pressed',String(value));
  byId('collection').hidden=!value;byId('photos').hidden=value;
  collection();
  viewport.scrollTo({top:value?637:0,behavior:reduced.matches?'instant':'smooth'});
  if(value&&!reduced.matches)setTimeout(()=>{if(!model.editing&&inGifts)for(const id of ids.slice(0,8))play(id)},590);
}
byId('posts').onclick=()=>tab(false);
byId('gifts').onclick=()=>tab(true);
visitor.onclick=()=>{model.preview(!model.guest);tab(true)};
edit.onclick=()=>{if(model.editing)model.finish();else model.editing=true;update()};
all.onclick=()=>{
  model.selectAll();
  const top=Math.max(0,Math.floor((viewport.scrollTop-base+150)/stride));
  for (const [id,el] of rendered) {
    const ms=Math.max(0,Math.floor(id/3)-top)*55+(id%3)*12;
    el.style.setProperty('--wave',ms+'ms');
  }
  grid.classList.add('sweep');update();
  setTimeout(()=>grid.classList.remove('sweep'),800);
};
apply.onclick=()=>{
  const result=model.apply(); if(!result)return;
  // Commit once, before the stagger. Leaving the view cannot cancel the change.
  const entries=[...rendered].filter(([id])=>result.changed.has(id));
  update();
  const first=Math.max(0,Math.floor((viewport.scrollTop-base+150)/stride));
  for (const [id,el] of entries) {
    cancelAnimation(id);
    const delay=reduced.matches?0:Math.max(0,Math.floor(id/3)-first)*170+(id%3)*25;
    el.classList.toggle('private',result.action==='Show');
    timers.set(id,setTimeout(()=>{
      timers.delete(id);state(id,el);
      if(!model.editing)play(id);
    },delay));
  }
  if(model.storageError)notify('Changes saved for this session only');
};
function release(){
  if(press){clearTimeout(press.timer);press.el.classList.remove('held');press=null;}
}
grid.addEventListener('contextmenu',e=>e.preventDefault());
grid.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.gift');
  if(!el||model.guest||!e.isPrimary||e.button!==0)return;
  release();blocked=-1;
  if(model.editing)return;
  const id=Number(el.dataset.id);
  press={el,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
    blocked=id;release();model.toggle(id);update();
  },515)};
  el.classList.add('held');
});
window.addEventListener('pointermove',e=>{
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){blocked=Number(press.el.dataset.id);release()}
});
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,release);
grid.onclick=e=>{
  const el=e.target.closest('.gift');if(!el)return;
  const id=Number(el.dataset.id);
  if(e.detail&&id===blocked){blocked=-1;return;}
  if(model.editing){model.toggle(id);update()}else play(id);
};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){release();model.finish();update()}});
viewport.addEventListener('scroll',()=>{release();header();draw()},{passive:true});
tab(initialView==='#gifts');
if(initialView==='#guest')visitor.click();
addEventListener('hashchange',()=>{if(location.hash==='#gifts')tab(true)});
