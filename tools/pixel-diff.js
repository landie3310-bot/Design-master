// Shared by the offline viewer and Node regression fixtures.
function pixelDiff(a,b,out,width,tolerance) {
  let count=0,left=width,top=Infinity,right=-1,bottom=-1;
  for(let i=0;i<a.length;i+=4) {
    const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),
      Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
    const changed=delta>tolerance;
    if(changed) {
      count++;
      const x=(i/4)%width,y=Math.floor(i/4/width);
      left=Math.min(x,left);top=Math.min(y,top);
      right=Math.max(x,right);bottom=Math.max(y,bottom);
    }
    const gray=Math.round((a[i]+a[i+1]+a[i+2])/10);
    out[i]=changed?255:gray;
    out[i+1]=changed?43:gray;
    out[i+2]=changed?139:gray;
    out[i+3]=255;
  }
  return {count,bounds:count?[left,top,right,bottom]:null};
}
if(typeof module!=='undefined') module.exports=pixelDiff;
