import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contain,readVariants,verifyVariants,pngDimensions,WIDTH,HEIGHT,FPS,FRAMES} from './spec.mjs';
test('three captions and fixed vertical runtime',()=>{assert.equal(readVariants('variants.json').length,3);assert.deepEqual([WIDTH,HEIGHT,FPS,FRAMES],[720,1280,30,60]);});
test('wide game strip cannot be stretched',()=>{let r=contain(738,182);assert.ok(Math.abs(r.width/r.height-738/182)<1e-8);assert.equal(r.width,612);assert.ok(r.height<200);});
test('tall/invalid geometry and long copy stay bounded',()=>{let r=contain(100,1000);assert.equal(r.height,200);assert.equal(r.width,20);assert.throws(()=>contain(500,0));const rows=readVariants('variants.json');rows[0].headline='と'.repeat(45);assert.throws(()=>verifyVariants(rows));});
test('duplicate IDs and non-PNG are rejected',()=>{const a=readVariants('variants.json');a[1].id=a[0].id;assert.throws(()=>verifyVariants(a));assert.throws(()=>pngDimensions(Buffer.from('not png')));});
