(()=>{
"use strict";
const q=s=>document.querySelector(s),btn=q('.menu'),nav=q('#links');btn.hidden=false;document.documentElement.classList.add("ready");
function menu(x){btn.setAttribute('aria-expanded',String(x));nav.classList.toggle('active',x)}
btn.addEventListener('click',e=>{const opening=!nav.classList.contains('active');menu(opening);if(opening&&e.detail===0)nav.querySelector('a').focus()});
document.addEventListener('click',e=>{if(!btn.contains(e.target)&&nav.classList.contains('active'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('active')){menu(false);btn.focus()}});
const print=q('#print'),save=q('#save'),budget=q('#budget'),stock=q('#stock'),fit=q('#match'),reset=q('#reset');
print.hidden=save.hidden=reset.hidden=q('fieldset').hidden=false;
print.addEventListener('click',()=>window.print());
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
const brief=`Project handover

One outcome:
Who is this for?
What would count as done?

Current source and date:
Last correction and what it replaces:
Confirmed facts:
Unknowns:
What may stay private? Leave those details out of shared copies.

One person responsible for the next change:
What may change?
Which actions need permission?

Current result and how to repeat it:
Change one input:
What should change, and what must stay the same?
Actual result:
Previous working version and how to restore it:

At handover
What changed?
What did you check?
What remains open?
Who makes the next decision?
`;
function download(text,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
save.addEventListener('click',()=>download(note,'parts-enquiry.txt'));
handover.addEventListener('click',()=>download(brief,'project-handover.txt'));
function check(){
 const b=budget.checked,s=stock.checked,m=fit.checked;
 q('#fit').classList.toggle('yes',m);
 q('#available').classList.toggle('yes',s);
 q('#score').textContent=(4-Number(s)-Number(m))+' claims need checking';
 q('#why').textContent=[
 m?'The parts desk confirmed the match.':'Size alone doesn’t confirm fit.',
 s?'The stock record supports one L6.':'Stock is unverified.',
 b?'A $25 limit isn’t a $24 quote.':'No price was quoted.',
 'Pickup by 3 is still a request.'
 ].join(' ');
 const open=m?'The parts desk confirmed that L6 fits.':'Can you send the number on the old lamp or a clear photo of its markings and plug?';
 const have=s?(m?' The stock record shows one.':' I can see one L6 in stock, but I need to check the fit.'):'';
 const ask=[...(!m?['the match']:[]),...(!s?['stock']:[]),b?'whether the price is within $25':'the price'];
 q('#reply').textContent='“'+open+have+' I’ll check '+ask.join(', ')+(ask.length>1?',':'')+' and whether pickup by 3 today is possible.”'
}
for(const x of [budget,stock,fit])x.addEventListener('change',check);
reset.addEventListener('click',()=>{for(const x of [budget,stock,fit])x.checked=false;check();budget.focus({preventScroll:true})});
window.addEventListener('pageshow',check);check();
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
   for(const s of shots){s.removeAttribute('aria-hidden');s.style.clipPath='';s.firstChild.style.transform=''}
   ix=0;
  }
  if(!reduce.matches && y<start+picHeight+innerHeight){
   const p=clamp(y/(start+picHeight*.4));
   shots[0].firstChild.style.transform='scale('+(1.051-.051*p)+') translateY('+(-.82*(1-p))+'%)';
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
  s.firstChild.style.transform=reduce.matches?'none':'translateY('+(-4.6*leave+4*approach).toFixed(3)+'%) scale('+(1+.108*leave+.1*approach).toFixed(4)+')';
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
