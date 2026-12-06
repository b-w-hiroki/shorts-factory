import React from 'react';
import {AbsoluteFill,Composition,Img,interpolate,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import {contain,targetBox,FIXTURE_TARGET,WIDTH,HEIGHT,FPS,FRAMES} from './geometry.mjs';
function Open({headline,subline,filename,assetWidth,assetHeight,target}){
 const f=useCurrentFrame();
 const pulse=interpolate(f,[0,12,24,36,59],[.4,1,.4,1,.4]);
 const slot=contain(assetWidth,assetHeight);
 const highlight=targetBox(assetWidth,assetHeight,target);
 return <AbsoluteFill style={{backgroundColor:'#182b30',color:'#faf4e0',fontFamily:'"Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif',fontWeight:800}}>
 <div style={{position:'absolute',left:54,top:118,borderRadius:24,padding:'9px 23px',backgroundColor:'#ffc964',color:'#182b30',fontSize:23,whiteSpace:'nowrap'}}>おさんぽビンゴバトル</div>
 <div style={{position:'absolute',left:54,top:246,fontSize:64,whiteSpace:'nowrap',fontFeatureSettings:'"palt"'}}>{headline}</div>
 <div style={{position:'absolute',left:54,top:379,fontSize:37,whiteSpace:'nowrap',color:'#ffc964'}}>{subline}</div>
 <Img src={staticFile(filename)} style={{position:'absolute',...slot,borderRadius:15,objectFit:'contain'}}/>
 <div style={{position:'absolute',...highlight,border:'4px solid #ffc964',borderRadius:12,boxSizing:'border-box',opacity:pulse}}/>
 </AbsoluteFill>;
}
registerRoot(()=> <Composition id="ShortOpener" component={Open} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{headline:'あと1マス。',subline:'赤いポストはどこ？',filename:'board.svg',assetWidth:738,assetHeight:182,target:FIXTURE_TARGET}}/>);
