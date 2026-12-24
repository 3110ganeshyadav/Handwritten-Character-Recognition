import {normalize} from './normalize.mjs';
import {loadWeights,recognize} from './model.mjs';
"use strict";
const canvas=document.querySelector("#drawing"),ctx=canvas.getContext("2d"),result=document.querySelector("#result"),err=document.querySelector("#error"),upload=document.querySelector("#image");let drawing=false,ink=false;
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function bar(score){const row=node("div",undefined,"bar-row"),track=node("div",undefined,"bar-track"),fill=node("div",undefined,"bar-fill");fill.style.width=(score.value*100)+"%";track.append(fill);row.append(node("span","Digit "+score.label),track,node("strong",(score.value*100).toFixed(1)+"%"));return row;}

const empty=result.innerHTML, resultPanel=document.querySelector('.result-panel');
function resetResult(){
 result.className='empty-state';result.innerHTML=empty;err.hidden=true;err.textContent='';
}
function reveal(){
 if(matchMedia('(max-width:850px)').matches)resultPanel.scrollIntoView({block:'start'});
}
function fail(message){resetResult();err.hidden=false;err.textContent=message;reveal();}
const get=id=>document.getElementById(id);
let revision=0;
function reset(){revision++;resetResult();}
function clear(){
  ctx.clearRect(0,0,320,320);ink=false;drawing=false;get('prompt').hidden=false;reset();
}
ctx.lineWidth=20;ctx.strokeStyle='#201a37';ctx.lineCap='round';ctx.lineJoin='round';
function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*320/r.height]}
canvas.onpointerdown=e=>{
  if(drawing||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);drawing=e.pointerId;reset();ink=true;get('prompt').hidden=true;
  const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.01,y+.01);ctx.stroke();
};
canvas.onpointermove=e=>{if(drawing===e.pointerId){ctx.lineTo(...point(e));ctx.stroke()}};
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(drawing===e.pointerId)drawing=false});
get('clear').onclick=clear;
for(const mode of ['draw','upload']){
 get(mode+'-mode').onclick=()=>{
    for(const m of ['draw','upload']){get(m+'-mode').setAttribute('aria-pressed',String(mode===m));get(m+'-pane').hidden=mode!==m}
    reset();
 };
}
let imageReady=false;
const selected=get('image-preview');
upload.onchange=async()=>{
  reset();imageReady=false;selected.hidden=true;
  const f=upload.files[0];if(!f)return;
  if(f.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))return fail('Choose a PNG, JPEG or WebP image up to 5 MB.');
  const object=URL.createObjectURL(f);
  try{
    selected.src=object;await selected.decode();
    if(f!==upload.files[0])return;
    if(selected.naturalWidth*selected.naturalHeight>16000000)throw Error('Use an image smaller than 16 megapixels.');
    selected.hidden=false;imageReady=true;
  }catch(e){if(f===upload.files[0])fail(e.message||'Choose another image.')}finally{URL.revokeObjectURL(object)}
};
async function predict(image){
  const id=++revision;
  try{
    if(!image)throw Error('Draw a digit or choose an image first.');
    err.hidden=true;
    const temp=document.createElement('canvas'),w=image.naturalWidth||320,h=image.naturalHeight||320;
    const scale=Math.min(1,1024/Math.max(w,h)),W=temp.width=Math.max(1,Math.round(w*scale)),H=temp.height=Math.max(1,Math.round(h*scale));
    const g=temp.getContext('2d');g.fillStyle='white';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(image,0,0,W,H);
    const rgba=g.getImageData(0,0,W,H).data,gray=new Uint8Array(W*H);
    for(let k=0;k<gray.length;k++)gray[k]=Math.round(rgba[4*k]*.299+rgba[4*k+1]*.587+rgba[4*k+2]*.114);
    const pixels=normalize(gray,W,H);
    result.className='empty-state';result.textContent='Recognizing digit…';
    const weights=await loadWeights();if(revision!==id)return;
    const values=recognize(pixels,weights);
    temp.width=temp.height=28;const frame=g.createImageData(28,28);
    pixels.forEach((v,i)=>{frame.data.set([255*v,255*v,255*v,255],i*4)});g.putImageData(frame,0,0);
    const data={label:values.indexOf(Math.max(...values)),scores:values.map((value,label)=>({value,label})),preview:temp.toDataURL().split(',')[1]};
    const preview=node("img",undefined,"preview");preview.src="data:image/png;base64,"+data.preview;preview.alt="Model input, 28 by 28 pixels";const card=node("div",undefined,"result-box"),media=node("div",undefined,"media-preview"),text=node("div");text.append(node("p","Predicted digit","result-heading"),node("p",String(data.label),"big-result digit-result"));media.append(preview,text);card.append(media,node("small","Normalized model input"));result.className="prediction";result.replaceChildren(card,node("h3","Model scores","subhead"),...data.scores.map(bar),node("p","Unusual handwriting can change the prediction.","hint"));
    reveal();
  }catch(e){if(id===revision)fail(e.message||'Recognition failed.')}
}
get('predict-drawing').onclick=()=>predict(ink?canvas:null);
get('predict-upload').onclick=()=>predict(imageReady?selected:null);
const sample={2:'M83 100 C87 30 234 28 222 110 Q215 142 78 257 L239 257',5:'M224 53 L105 53 L93 143 C260 92 261 294 119 260 Q88 250 80 232',7:'M85 53 L235 53 L116 267'};
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{clear();ink=true;get('prompt').hidden=true;ctx.stroke(new Path2D(sample[b.dataset.sample]));predict(canvas)});
loadWeights().catch(()=>{});
