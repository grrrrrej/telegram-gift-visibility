const test=require('node:test'),assert=require('node:assert/strict'),Model=require('../model');
const ids=Array.from({length:5565},(_,i)=>i);
function storage(){let data;return {getItem:()=>data,setItem:(_,s)=>data=s}}
test('three independent gifts, persistence and guest filtering',()=>{
 const db=storage(),m=new Model(ids,db);
 for(const id of [0,2,4])m.toggle(id);
 assert.deepEqual([...m.apply().changed],[0,2,4]);
 const next=new Model(ids,db);next.preview(true);
 assert.equal(next.visible().length,5562);
 assert.deepEqual(next.visible().slice(0,3),[1,3,5]);
 next.toggle(0);next.selectAll();assert.equal(next.apply(),null);
});
test('all pages, mixed selection and restore',()=>{
 const m=new Model(ids,storage());
 m.toggle(0);m.apply();m.selectAll();assert.equal(m.apply().changed.size,5564);
 assert(m.hidden.has(5564));m.selectAll();assert.equal(m.action(),'Show');
 assert.equal(m.apply().changed.size,5565);assert.equal(m.hidden.size,0);
});
test('deselect, unknown ids and cancellation',()=>{
 const m=new Model(ids,storage());
 m.toggle(-1);m.toggle(2);m.toggle(2);assert.equal(m.apply(),null);
 m.selectAll();m.finish();assert.equal(m.apply(),null);
});
test('unavailable storage still supports session changes',()=>{
 const m=new Model(ids);m.toggle(3);m.apply();assert(m.hidden.has(3));assert(m.storageError);
});
