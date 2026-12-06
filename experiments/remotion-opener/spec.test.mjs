import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contain,targetBox,readRenderOptions,selectTarget,readVariants,verifyVariants,pngDimensions,WIDTH,HEIGHT,FPS,FRAMES} from './spec.mjs';
test('three captions and fixed vertical runtime',()=>{assert.equal(readVariants('variants.json').length,3);assert.deepEqual([WIDTH,HEIGHT,FPS,FRAMES],[720,1280,30,60]);});
test('wide game strip cannot be stretched',()=>{let r=contain(738,182);assert.ok(Math.abs(r.width/r.height-738/182)<1e-8);assert.equal(r.width,612);assert.ok(r.height<200);});
test('tall/invalid geometry and long copy stay bounded',()=>{let r=contain(100,1000);assert.equal(r.height,200);assert.equal(r.width,20);assert.throws(()=>contain(500,0));const rows=readVariants('variants.json');rows[0].headline='と'.repeat(45);assert.throws(()=>verifyVariants(rows));});
test('duplicate IDs and non-PNG are rejected',()=>{const a=readVariants('variants.json');a[1].id=a[0].id;assert.throws(()=>verifyVariants(a));assert.throws(()=>pngDimensions(Buffer.from('not png')));});
const fixture={w:738,h:182};
test('sharpest regression: a correctly scaled row can still highlight the wrong cell',()=>{
 const row=contain(fixture.w,fixture.h);
 const oldCenter={lo:row.left+.403*row.width,hi:row.left+.597*row.width};
 for(const [raw,sourceCenter] of [['8,9,136,164',76],['300,9,136,164',368],['592,9,136,164',660]]){
  const target=selectTarget(fixture,raw);
  const box=targetBox(fixture.w,fixture.h,target);
  const center=row.left+sourceCenter*row.width/fixture.w;
  assert.ok(Math.abs((box.left+box.width/2)-center)<1e-8);
  assert.ok(Math.abs(box.width/box.height-136/164)<1e-8);
  assert.equal(center>oldCenter.lo&&center<oldCenter.hi,sourceCenter===368);
 }
});
test('custom PNG requires explicit target, bundled fixture stays centered',()=>{
 assert.equal(readRenderOptions(['--browser','chrome']).target,undefined);
 assert.deepEqual(selectTarget(fixture),{x:300,y:9,w:136,h:164});
 assert.equal(readRenderOptions(['--browser','chrome','--board','row.png','--target','8,9,136,164']).target,'8,9,136,164');
 assert.throws(()=>readRenderOptions(['--browser','chrome','--board','row.png']),/together/);
 assert.throws(()=>readRenderOptions(['--browser','chrome','--target','8,9,136,164']),/together/);
 assert.throws(()=>readRenderOptions(['--browser','chrome','--browser','other']),/Use --browser/);
});
test('reject malformed, zero-sized and out-of-crop rectangles',()=>{
 for(const invalid of ['-1,9,136,164','8,9,0,164','700,9,136,164','8,30,136,164','8,9,136.5,164','8,9,136,164,2']){
  assert.throws(()=>selectTarget(fixture,invalid),/target/i);
 }
 assert.doesNotThrow(()=>selectTarget(fixture,'592,9,146,173'));
});
