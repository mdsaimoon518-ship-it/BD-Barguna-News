(function(){
'use strict';
const W=1200,H=1200,F='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function img(src){
 return new Promise(resolve=>{
  if(!src)return resolve(null);
  const raw=String(src).trim();let target;
  try{
   const clean=raw.replace(/^\.\//,'');
   target=new URL(clean,document.baseURI);
   if(!/^https?:|^data:|^blob:/i.test(raw)&&!raw.startsWith('/BD-Barguna-News/')){
    target=new URL('/BD-Barguna-News/'+clean.replace(/^\//,''),location.origin);
   }
  }catch(e){return resolve(null);}
  const attempts=[{url:target.href,cors:target.origin!==location.origin}];
  const path=raw.replace(/^\.\//,'').replace(/^\//,'');
  if(!/^https?:|^data:|^blob:/i.test(raw))attempts.push({url:'https://raw.githubusercontent.com/mdsaimoon518-ship-it/BD-Barguna-News/main/'+path,cors:true});
  else if(target.origin!==location.origin){
   const remote=target.host+target.pathname+target.search;
   attempts.push({url:'https://images.weserv.nl/?url='+encodeURIComponent(remote),cors:true});
   attempts.push({url:'https://wsrv.nl/?url='+encodeURIComponent(remote),cors:true});
  }
  let at=0;
  const next=()=>{
   if(at>=attempts.length)return resolve(null);
   const o=attempts[at++],im=new Image();if(o.cors)im.crossOrigin='anonymous';
   im.onload=()=>resolve(im);im.onerror=next;im.src=o.url;
  };next();
 });
}
function roundRect(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
function cover(c,i,x,y,w,h,r){
 c.save();roundRect(c,x,y,w,h,r);c.clip();
 const s=Math.max(w/i.naturalWidth,h/i.naturalHeight),dw=i.naturalWidth*s,dh=i.naturalHeight*s;
 c.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();
}
function wrap(c,t,max){
 const out=[];let line='';
 for(const word of String(t||'').trim().split(/\s+/)){
  const next=line?line+' '+word:word;
  if(c.measureText(next).width<=max){line=next;continue;}
  if(line)out.push(line);line='';
  for(const ch of Array.from(word)){
   if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;
  }
 }
 if(line)out.push(line);return out;
}
async function create(d){
 if(document.fonts&&document.fonts.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(d.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const date=String(d.date||new Intl.DateTimeFormat('bn-BD',{day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^প্রকাশের তারিখ:\s*/,'').trim();
 const category=String(d.category||'সর্বশেষ সংবাদ').trim();
 const source=d.sourceImage;
 const photoSrc=d.image||(source&&(source.currentSrc||source.getAttribute('src')||source.getAttribute('data-src')||source.getAttribute('data-lazy-src')))||(Array.isArray(d.images)&&d.images.length?(typeof d.images[0]==='string'?d.images[0]:d.images.find(x=>x&&x.url)?.url||''):'');
 const logoSrc=d.logo||'images/barguna-voice-logo6.svg';
 const qrSrc='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data='+encodeURIComponent(d.url||location.href);
 const [logo,photo,qr]=await Promise.all([img(new URL(logoSrc,document.baseURI).href),img(photoSrc),img(qrSrc)]);
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');
 // New modern newsroom design: navy masthead, large photo, clean headline panel, red footer.
 c.fillStyle='#f2f4f7';c.fillRect(0,0,W,H);
 c.fillStyle='#111827';c.fillRect(0,0,W,150);
 c.fillStyle='#d71920';c.fillRect(0,142,W,8);
 if(logo){
  const s=Math.min(300/logo.width,112/logo.height),w=logo.width*s,h=logo.height*s;
  c.drawImage(logo,54,17+(112-h)/2,w,h);
 }else{
  c.fillStyle='#fff';c.font='900 43px '+F;c.textAlign='left';c.textBaseline='middle';c.fillText('BARGUNA VOICE',55,74);
 }
 c.textAlign='right';c.textBaseline='middle';c.fillStyle='#fff';c.font='bold 31px '+F;c.fillText(date,1145,76);
 // photo frame
 c.save();c.shadowColor='rgba(15,23,42,.18)';c.shadowBlur=22;c.shadowOffsetY=8;
 roundRect(c,42,180,1116,610,28);c.fillStyle='#fff';c.fill();c.restore();
 if(photo){
  cover(c,photo,54,192,1092,586,20);
  const grad=c.createLinearGradient(0,520,0,778);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,.72)');
  c.save();roundRect(c,54,192,1092,586,20);c.clip();c.fillStyle=grad;c.fillRect(54,500,1092,278);c.restore();
 }else{
  c.fillStyle='#dce2e9';roundRect(c,54,192,1092,586,20);c.fill();
  c.fillStyle='#475569';c.textAlign='center';c.font='bold 48px '+F;c.fillText('সংবাদের ছবি',600,490);
 }
 // category chip
 c.fillStyle='#d71920';roundRect(c,78,218,245,58,14);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 27px '+F;c.fillText(category,200,247);
 // headline section
 c.fillStyle='#fff';roundRect(c,42,820,1116,238,24);c.fill();
 c.fillStyle='#d71920';roundRect(c,42,820,13,238,6);c.fill();
 let size=53,lines=[];
 while(size>=31){
  c.font='bold '+size+'px '+F;lines=wrap(c,title,1000);
  if(lines.length<=3)break;size-=2;
 }
 c.font='bold '+size+'px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#111827';
 const lh=size*1.34,total=Math.min(lines.length,3)*lh;
 let y=939-total/2+lh/2;
 lines.slice(0,3).forEach(line=>{c.fillText(line,82,y);y+=lh;});
 // footer strip and QR
 c.fillStyle='#d71920';c.fillRect(0,1080,W,120);
 c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.font='900 38px '+F;c.fillText('BARGUNA VOICE',58,1124);
 c.font='bold 24px '+F;c.fillText('সত্যের সন্ধানে, মানুষের পাশে।',58,1165);
 c.fillStyle='#fff';roundRect(c,1000,1060,150,140,16);c.fill();
 if(qr)c.drawImage(qr,1010,1070,130,130);
 else{c.fillStyle='#111';c.font='bold 22px Arial';c.textAlign='center';c.fillText('QR',1075,1130);}
 return canvas;
}
function download(c){
 return new Promise((resolve,reject)=>c.toBlob(blob=>{
  if(!blob)return reject(new Error('PNG তৈরি হয়নি'));
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download='Barguna-Voice-News-Card.png';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),30000);resolve();
 },'image/png'));
}
window.BDPhotoCard={build:'20261227-modern-v1',create,download:async d=>download(await create(d))};
})();