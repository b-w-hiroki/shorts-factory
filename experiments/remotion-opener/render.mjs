import path from 'node:path';
import os from 'node:os';
import {mkdtemp,copyFile,rm,mkdir,readFile,writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {bundle} from '@remotion/bundler';
import {renderMedia,selectComposition} from '@remotion/renderer';
import {readVariants,pngDimensions,contain} from './spec.mjs';
const arg=process.argv.slice(2);
if(arg.some((x,i)=>i%2===0&&!['--board','--browser'].includes(x))||arg.length%2) throw new Error('Only --board PATH and --browser PATH are supported');
const opts=Object.fromEntries(arg.filter((_,i)=>i%2===0).map((x,i)=>[x,arg[i*2+1]]));
if(!opts['--browser'])throw new Error('Supply an existing local Chrome executable with --browser');
process.env.REMOTION_DISABLE_TELEMETRY='1';
const browserExecutable=path.resolve(opts['--browser']);
const rows=readVariants('variants.json');
const publicDir=await mkdtemp(path.join(os.tmpdir(),'short-opener-assets-'));
const started=performance.now();
try {
 let dims={w:738,h:182},filename='board.svg';
 if(opts['--board']){
  const src=await readFile(path.resolve(opts['--board']));
  if(src.byteLength>12*1024*1024)throw new Error('Board larger than 12 MiB');
  dims=pngDimensions(src);filename='board.png';
  await writeFile(path.join(publicDir,filename),src);
 }else await copyFile('fixtures/board.svg',path.join(publicDir,filename));
 await mkdir('out',{recursive:true});
 const serveUrl=await bundle({entryPoint:path.resolve('entry.jsx'),publicDir});
 const bundled=performance.now();
 const timings=[];
 for (const v of rows){
   const begin=performance.now(), inputProps={headline:v.headline,subline:v.subline,filename,assetWidth:dims.w,assetHeight:dims.h};
   const composition=await selectComposition({serveUrl,id:'ShortOpener',inputProps,browserExecutable});
   await renderMedia({serveUrl,composition,inputProps,browserExecutable,codec:'h264',muted:true,outputLocation:path.resolve('out',v.id+'.mp4'),concurrency:2});
   timings.push({id:v.id,seconds:+((performance.now()-begin)/1000).toFixed(2)});
 }
 const results={bundlingSeconds:+((bundled-started)/1000).toFixed(2),timings,row:contain(dims.w,dims.h)};
 await writeFile('out/report.json',JSON.stringify(results,null,2)+'\n');
 console.log(JSON.stringify(results));
}finally{await rm(publicDir,{recursive:true,force:true});}
