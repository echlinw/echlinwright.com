(()=>{
"use strict";
const q=s=>document.querySelector(s),btn=q('.menu'),nav=q('#links');btn.hidden=false;document.documentElement.classList.add("ready");
function menu(x){btn.setAttribute('aria-expanded',String(x));nav.classList.toggle('active',x)}
btn.addEventListener('click',e=>{const opening=!nav.classList.contains('active');menu(opening);if(opening&&e.detail===0)nav.querySelector('a').focus()});
document.addEventListener('click',e=>{if(!btn.contains(e.target)&&nav.classList.contains('active'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('active')){menu(false);btn.focus()}});
const print=q('#print'),save=q('#save');
print.hidden=save.hidden=false;
print.addEventListener('click',()=>window.print());
const mail=q('.direct .email'),copy=q('#copy'),copyState=q('#copy-state');
if(navigator.clipboard && window.isSecureContext){
 copy.hidden=false;
 let copied;
 copy.addEventListener('click',async()=>{
   clearTimeout(copied);
   try{
    await navigator.clipboard.writeText(mail.textContent.trim());
    copyState.textContent='Copied'
   }catch(_){
    const range=document.createRange();range.selectNodeContents(mail);
    const selected=window.getSelection();selected.removeAllRanges();selected.addRange(range);
    copyState.textContent='Copy the selected address'
   }
   copied=setTimeout(()=>copyState.textContent='',3500)
 })
}
document.querySelectorAll('main picture img').forEach(img=>{
 const source=img.parentElement.querySelector('source');
 function original(){
  if(source && img.currentSrc.endsWith('.webp'))source.media='not all'
 }
 img.addEventListener('error',original,{once:true});
 if(img.complete && !img.naturalWidth)original()
});
const gallery=q('#gallery'),photos=Array.from(document.querySelectorAll('.zoom'));
const notes=[
 'The crane, bundles of scaffold and planks at an industrial site.',
 'A telehandler with the forks lowered. I used telehandlers to move stock and assemble orders.',
 'A scaffold walkway above Vancouver. I used engineers’ drawings and a laser level to set out the decks.',
 'Space between pipe runs matters when the crew needs access to a valve or a bolted connection.',
 'Bracing and working platforms beneath a protective canopy. Before handover I inspected and tagged platforms.'
];
if(gallery && gallery.showModal){
 let current=0,last,swipe=null;
 const stage=q('#full-photo'),title=q('#photo-name'),counter=q('#photo-position'),description=q('#photo-note');
 function view(n){
  current=(n+photos.length)%photos.length;
  const a=photos[current],thumb=a.previousElementSibling.querySelector("img"),img=new Image();
  img.alt=thumb.alt;
  img.addEventListener('error',()=>{if(stage.firstChild===img)description.textContent='Photo unavailable. '+img.alt});
  img.src=a.href;stage.replaceChildren(img);
  title.textContent=a.dataset.title;
  description.textContent=notes[current];
  counter.textContent='Site photos  /  0'+(current+1)+' of 0'+photos.length;
 }
 photos.forEach((a,i)=>{
  a.setAttribute('aria-haspopup','dialog');
  a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
   e.preventDefault();last=a;view(i);gallery.showModal()
  })
 });
 q('#photo-before').addEventListener('click',()=>view(current-1));
 q('#photo-after').addEventListener('click',()=>view(current+1));
 q('#close-photo').addEventListener('click',()=>gallery.close());
 gallery.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();view(current+(e.key==='ArrowRight'?1:-1))
  }
 });
 stage.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
 stage.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
 stage.addEventListener('touchend',e=>{
  if(!swipe||e.touches.length)return;
  const end=e.changedTouches[0],dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY;swipe=null;
  if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))view(current+(dx<0?1:-1))
 },{passive:true});
 gallery.addEventListener('close',()=>{
  stage.replaceChildren();swipe=null;
  const focus=last&&last.closest('[aria-hidden="true"]')?q('.pictures figure[aria-hidden="false"] .zoom'):last;
  if(focus)focus.focus({preventScroll:true})
 })
}
const note=`Parts enquiry

Make and model:
Serial range if known (share privately):
Old part number / visible markings:
Where it fits:
Quantity:
Connections, dimensions or modifications:
Photos available:
Needed by:
Pickup preference:
Budget limit if applicable:

Could you please confirm the correct match, price including any extras, stock for that part and when it could be collected?
`;
const handover=q('#handover');
handover.hidden=false;
const brief=`Diagram and parts handover
echlinwright.com

Equipment
Make and model:
Serial range (keep any full serial number private):
What failed:
What has already been changed:

Original source
Manual title and revision:
Page, figure and item:
Serial range on the page:
Does it cover this machine?
Part number in the illustrated list:

Compare with the machine
Markings on the fitted part:
Photo or drawing reference:
Known repairs or modifications:
Differences to resolve:

Replacement
Current part number, if confirmed:
Supplier or dated source:
What still needs a check on site?
Who will confirm it?

This is a lookup checklist. Use the manufacturer's instructions for service.
`;
function download(text,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
save.addEventListener('click',()=>download(note,'parts-enquiry.txt'));
handover.addEventListener('click',()=>download(brief,'diagram-handover.txt'));
const stages=Array.from(document.querySelectorAll('.step'));
const shots=Array.from(document.querySelectorAll('.pictures figure')),rail=q('.rail'),names=['Industrial site','Material handling','High-rise access'];
const wide=matchMedia('(min-width:901px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement,clamp=t=>Math.max(0,Math.min(1,t)),eased=t=>t*t*(3-2*t);
let frame=0,ix=-1,stops=[],picHeight=1,start=0;
if(!reduce.matches && !scrollY)root.classList.add('motion');
setTimeout(()=>root.classList.add('settled'),1050);
function measure(){
 const h=innerHeight;
 stops=stages.map(e=>{const r=e.getBoundingClientRect();return Math.max(0,scrollY+r.top+(r.height-h)/2)});
 stops[0]=0;
 picHeight=shots[0].getBoundingClientRect().height||1;
 start=scrollY+shots[0].getBoundingClientRect().top;
 rail.hidden=!wide.matches;
 ix=-1;
 draw()
}
function draw(){
 frame=0;
 const y=Math.max(0,scrollY);
 if(!wide.matches){
  if(ix===-1){
   for(const s of shots){s.removeAttribute('aria-hidden');s.style.clipPath='';s.querySelector('img').style.transform=''}
   ix=0;
  }
  if(!reduce.matches && y<start+picHeight+innerHeight){
   const p=clamp(y/(start+picHeight*.4));
   shots[0].querySelector('img').style.transform='scale('+(1.051-.051*p)+') translateY('+(-.82*(1-p))+'%)';
  }
  return
 }
 const row=y>=stops[1]?1:0, gap=Math.max(1,stops[row+1]-stops[row]);
 const pos=row+clamp((y-stops[row])/gap),iNow=Math.min(2,Math.round(pos));
 if(iNow!==ix){
  ix=iNow;q('#slide').textContent='0'+(ix+1);q('#caption').textContent=names[ix];
  shots.forEach((s,i)=>s.setAttribute('aria-hidden',i===ix?'false':'true'));
 }
 for(let i=0;i<3;i++){
  const s=shots[i],local=pos-i;
  const t=reduce.matches?(ix>=i?1:0):eased(clamp((local+.80)/.60));
  if(i>0)s.style.clipPath='inset('+(100-100*t).toFixed(3)+'% 0 0)';
  const approach=clamp(-local),leave=clamp(local);
  s.querySelector('img').style.transform=reduce.matches?'none':'translateY('+(-4.6*leave+4*approach).toFixed(3)+'%) scale('+(1+.108*leave+.1*approach).toFixed(4)+')';
 }
 rail.style.setProperty('--progress',((1+(reduce.matches?ix:pos))/3).toFixed(4))
}
function request(){
 if(!wide.matches&&(reduce.matches||scrollY>start+picHeight+innerHeight))return;
 if(!frame)frame=requestAnimationFrame(draw)
}
function go(n){const next=(ix+n+3)%3;window.scrollTo({top:stops[next],behavior:reduce.matches?'instant':'smooth'})}
q('#prev').addEventListener('click',()=>go(-1));
q('#next').addEventListener('click',()=>go(1));
addEventListener('scroll',request,{passive:true});
addEventListener('resize',()=>{menu(false);measure()});
addEventListener('pageshow',measure);addEventListener('afterprint',measure);
reduce.addEventListener('change',measure);
document.fonts.ready.then(measure);
measure()
})();
