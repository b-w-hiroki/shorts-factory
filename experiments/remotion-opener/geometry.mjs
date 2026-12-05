export const WIDTH=720, HEIGHT=1280, FPS=30, FRAMES=60;
export const ROW_BOX=Object.freeze({left:54,top:555,width:612,height:200});
export const SAFE=Object.freeze({left:54,right:666,top:112,bottom:1030});
export function contain(w,h,box=ROW_BOX){
 if(![w,h,box.left,box.top,box.width,box.height].every(Number.isFinite)||Math.min(w,h,box.width,box.height)<=0) throw new Error('Invalid geometry');
 const scale=Math.min(box.width/w,box.height/h);
 return {left:box.left+(box.width-w*scale)/2, top:box.top+(box.height-h*scale)/2,width:w*scale,height:h*scale};
}
