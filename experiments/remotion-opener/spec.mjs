import {readFileSync} from 'node:fs';
import {FIXTURE_TARGET,targetBox} from './geometry.mjs';
export * from './geometry.mjs';
const units=(s)=>[...s].reduce((count,c)=>count+(c.charCodeAt(0)<128?.55:1),0);
export function verifyVariants(rows){
 if(!Array.isArray(rows)||rows.length!==3) throw new Error('Exactly three variants required');
 const ids=new Set();
 for(const v of rows){
  if(!v||Object.keys(v).sort().join(',')!=='headline,id,subline'||typeof v.id!=='string'||!/^[a-z][a-z-]{0,30}$/.test(v.id)||ids.has(v.id)) throw new Error('Invalid variant id');
  ids.add(v.id);
  for(const [field,size] of [['headline',64],['subline',37]]){
   const value=v[field];
   if(typeof value!=='string'||value.trim()!==value||!value||/[\r\n\t\p{C}]/u.test(value)||units(value)*size>585) throw new Error('Headline or subline out of safe area');
  }
 }
 return rows;
}
export const readVariants=(file)=>verifyVariants(JSON.parse(readFileSync(file,'utf8')));
export function pngDimensions(bytes){
 const signature=Buffer.from([137,80,78,71,13,10,26,10]);
 if(bytes.length<33||!bytes.subarray(0,8).equals(signature)||bytes.toString('ascii',12,16)!=='IHDR') throw new Error('Board must be a PNG');
 const w=bytes.readUInt32BE(16), h=bytes.readUInt32BE(20);
 if(!w||!h||w>3840||h>3840||w<=h)throw new Error('Board must be a landscape crop');
 return {w,h};
}

export function readRenderOptions(args){
 const values={};
 const accepted=new Set(['--board','--target','--browser']);
 for(let i=0;i<args.length;i+=2){
  const [key,value]=args.slice(i,i+2);
  if(!accepted.has(key)||Object.hasOwn(values,key)||!value?.trim()||value.startsWith('--')){
   throw new Error('Use --browser PATH and optionally --board PNG --target X,Y,W,H');
  }
  values[key]=value;
 }
 if(!values['--browser']) throw new Error('Supply an existing local Chrome executable with --browser');
 if(Boolean(values['--board'])!==Boolean(values['--target'])){
  throw new Error('A custom PNG requires --board PATH and --target X,Y,W,H together');
 }
 return {browser:values['--browser'],board:values['--board'],target:values['--target']};
}
export function selectTarget(dimensions,raw){
 let target=FIXTURE_TARGET;
 if(raw!==undefined){
  if(typeof raw!=='string'||!/^\d{1,4}(?:,\d{1,4}){3}$/u.test(raw)) throw new Error('Use --target X,Y,W,H in source pixels');
  const [x,y,w,h]=raw.split(',').map(Number);
  target={x,y,w,h};
 }
 targetBox(dimensions.w,dimensions.h,target);
 return target;
}
