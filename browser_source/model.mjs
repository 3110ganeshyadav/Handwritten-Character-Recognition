// Unmodified Keras kernels, in channels-last order. Skip dropout at inference.
const F=Float32Array;
let pending;
export async function loadWeights(){
  if(!pending)pending=fetch('./weights.bin').then(async r=>{
    if(!r.ok)throw Error('Please refresh to load the model.');
    const bytes=await r.arrayBuffer();
    return new F(bytes);
  }).catch(err=>{pending=null;throw err});
  return pending;
}
function reader(w){
  let p=0;
  return n=>{if(p+n>w.length)throw Error('Incomplete model. Refresh and try again.');return w.subarray(p,p+=n)};
}
function addProduct(z,input,offset,size,W,cols,base=0){
  for(let i=0;i<size;i++){
    const x=input[offset+i]; if(x===0)continue;
    const ix=base+i*cols;
    for(let j=0;j<cols;j++)z[j]+=x*W[ix+j];
  }
}
function dense(x,read,out,softmax=false){
  const W=read(x.length*out), y=read(out).slice();
  addProduct(y,x,0,x.length,W,out);
  if(!softmax)return y.map(v=>Math.max(0,v));
  let m=Math.max(...y),t=0;
  for(let j=0;j<out;j++)t+=(y[j]=Math.exp(y[j]-m));
  return Array.from(y,v=>v/t);
}
function block(x,n,channels,out,read){
  const w=read(9*channels*out),b=read(out),m=Math.floor((n-2)/2);
  const y=new F(m*m*out), acc=new F(out);
  for(let r=0;r<2*m;r++)for(let c=0;c<2*m;c++){
    acc.set(b);
    for(let k=0;k<3;k++)addProduct(acc,x,((r+k)*n+c)*channels,3*channels,w,out,k*3*channels*out);
    const start=((r>>1)*m+(c>>1))*out;
    for(let j=0;j<out;j++)if(acc[j]>y[start+j])y[start+j]=acc[j];
  }
  return y;
}
export function recognize(pixels,w){
  if(w.length!==225034||pixels.length!==784)throw Error('Unexpected digit model format.');
  const read=reader(w);
  let x=block(pixels,28,1,32,read);
  x=block(x,13,32,64,read);
  return dense(dense(x,read,128),read,10,true);
}
