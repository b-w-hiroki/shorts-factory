export const WIDTH=720, HEIGHT=1280, FPS=30, FRAMES=60;
export const ROW_BOX=Object.freeze({left:54,top:555,width:612,height:200});
export const SAFE=Object.freeze({left:54,right:666,top:112,bottom:1030});
export function contain(w,h,box=ROW_BOX){
 if(![w,h,box.left,box.top,box.width,box.height].every(Number.isFinite)||Math.min(w,h,box.width,box.height)<=0) throw new Error('Invalid geometry');
 const scale=Math.min(box.width/w,box.height/h);
 return {left:box.left+(box.width-w*scale)/2, top:box.top+(box.height-h*scale)/2,width:w*scale,height:h*scale};
}

// Pixel rectangles are measured in the source crop, before any display scaling.
export const FIXTURE_TARGET=Object.freeze({x:300,y:9,w:136,h:164});
export function targetBox(w,h,target){
 const {x,y,w:tw,h:th}=target??{};
 if(![w,h,x,y,tw,th].every(Number.isSafeInteger)||w<=0||h<=0||
   x<0||y<0||tw<=0||th<=0||x>w-tw||y>h-th) throw new Error('Target must be inside the board PNG');
 const row=contain(w,h);
 const scale=row.width/w;
 return {left:row.left+x*scale,top:row.top+y*scale,width:tw*scale,height:th*scale};
}
