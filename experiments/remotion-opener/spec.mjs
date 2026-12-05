import {readFileSync} from 'node:fs';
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
