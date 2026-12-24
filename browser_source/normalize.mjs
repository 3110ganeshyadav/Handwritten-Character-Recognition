// Resample the detected ink bounds with a separable Lanczos kernel.
function coeffs(source,target){
  const factor=source/target,scale=Math.max(factor,1),sinc=x=>x===0?1:Math.sin(Math.PI*x)/(Math.PI*x);
  return Array.from({length:target},(_,i)=>{
    const center=(i+.5)*factor-.5, taps=[];let weight=0;
    for(let j=Math.max(0,Math.ceil(center-3*scale));j<=Math.min(Math.ceil(source)-1,Math.floor(center+3*scale));j++){
      const q=(j-center)/scale, v=sinc(q)*sinc(q/3);
      taps.push([j,v]);weight+=v;
    }
    return taps.map(([j,v])=>[j,v/weight]);
  });
}
const byte=x=>Math.min(255,Math.max(0,Math.round(x)));
export function normalize(gray,W,H){
  let bright=0;
  for(let i=0;i<W;i++)bright+=(gray[i]>127)+(gray[(H-1)*W+i]>127);
  for(let i=0;i<H;i++)bright+=(gray[i*W]>127)+(gray[(i+1)*W-1]>127);
  const invert=bright>W+H;
  let x0=W,y0=H,x1=-1,y1=-1,count=0;
  const sample=(x,y)=>invert?255-gray[y*W+x]:gray[y*W+x];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(sample(x,y)>35){
     x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;
  }
  if(count<Math.max(8,W*H*.0005)||count>W*H*.9)throw Error('Draw one digit with clear contrast on a plain background.');
  const w=x1-x0+1,h=y1-y0+1,f=20/Math.max(w,h),ow=Math.max(1,Math.round(w*f)),oh=Math.max(1,Math.round(h*f));
  // Match the thumbnail operation's integer area reduction before Lanczos.
  const ax=Math.max(1,Math.floor(w/ow/2)),ay=Math.max(1,Math.floor(h/oh/2));
  const W2=Math.ceil(w/ax),H2=Math.ceil(h/ay),cells=new Uint8Array(W2*H2);
  for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){
    let sum=0,n=0;
    for(let y=j*ay;y<Math.min(h,(j+1)*ay);y++)for(let x=i*ax;x<Math.min(w,(i+1)*ax);x++){
      sum+=sample(x0+x,y0+y);n++;
    }
    cells[j*W2+i]=byte(sum/n);
  }
  const cx=coeffs(w/ax,ow),cy=coeffs(h/ay,oh),mid=new Uint8Array(ow*H2);
  for(let y=0;y<H2;y++)for(let x=0;x<ow;x++){
    let v=0;for(const [j,c] of cx[x])v+=c*cells[y*W2+j];
    mid[y*ow+x]=byte(v);
  }
  const arr=new Float32Array(784);
  for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){
    let v=0;for(const [j,c] of cy[y])v+=c*mid[j*ow+x];
    arr[(y+((28-oh)>>1))*28+x+((28-ow)>>1)]=byte(v)/255;
  }
  return arr;
}
