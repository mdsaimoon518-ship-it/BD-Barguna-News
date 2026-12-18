(function(){
'use strict';
// Barguna Voice photo card renderer — centered masthead build 2026-12-18.
const W=1200,H=1200,F='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function img(src){
 return new Promise(resolve=>{
  if(!src)return resolve(null);
  const raw=String(src).trim();let target;
  try{
   // GitHub Pages project sites need the repository base path for relative assets.
   const clean=raw.replace(/^\.\//,'');
   target=new URL(clean,document.baseURI);
   if(!/^https?:|^data:|^blob:/i.test(raw)&&!raw.startsWith('/BD-Barguna-News/')){
    target=new URL('/BD-Barguna-News/'+clean.replace(/^\//,''),location.origin);
   }
  }catch(e){return resolve(null);}
  const attempts=[{url:target.href,cors:target.origin!==location.origin}];
  const path=raw.replace(/^\.\//,'').replace(/^\//,'');
  if(!/^https?:|^data:|^blob:/i.test(raw)){
   attempts.push({url:'https://raw.githubusercontent.com/mdsaimoon518-ship-it/BD-Barguna-News/main/'+path,cors:true});
  }else if(target.origin!==location.origin){
   const remote=target.host+target.pathname+target.search;
   attempts.push({url:'https://images.weserv.nl/?url='+encodeURIComponent(remote),cors:true});
   attempts.push({url:'https://wsrv.nl/?url='+encodeURIComponent(remote),cors:true});
  }
  let at=0;
  const next=()=>{
   if(at>=attempts.length)return resolve(null);
   const option=attempts[at++],im=new Image();
   if(option.cors)im.crossOrigin='anonymous';
   im.onload=()=>resolve(im);
   im.onerror=next;
   im.src=option.url;
  };
  next();
 });
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function cover(c,i,x,y,w,h){c.save();c.beginPath();roundRect(c,x,y,w,h,26);c.clip();c.fillStyle='#f1f1f1';c.fillRect(x,y,w,h);const s=Math.min(w/i.naturalWidth,h/i.naturalHeight),dw=i.naturalWidth*s,dh=i.naturalHeight*s;c.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();}
function wrap(c,t,max){const out=[];let line='';for(const word of String(t||'').trim().split(/\s+/)){const next=line?line+' '+word:word;if(c.measureText(next).width<=max){line=next;continue;}if(line)out.push(line);line='';for(const ch of Array.from(word)){if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;}}if(line)out.push(line);return out;}
function corner(c,left){c.fillStyle='#b90d0d';c.beginPath();if(left){c.moveTo(0,0);c.lineTo(105,0);c.lineTo(0,105);}else{c.moveTo(W,0);c.lineTo(W-105,0);c.lineTo(W,105);}c.closePath();c.fill();}
async function create(d){
 if(document.fonts&&document.fonts.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(d.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const date=String(d.date||new Intl.DateTimeFormat('bn-BD',{day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^প্রকাশের তারিখ:\s*/,'').trim();
 const source=d.sourceImage;
 const photoSrc=d.image||(source&&(source.currentSrc||source.getAttribute('src')||source.getAttribute('data-src')||source.getAttribute('data-lazy-src')))||(Array.isArray(d.images)&&d.images.length?(typeof d.images[0]==='string'?d.images[0]:d.images.find(x=>x&&x.url)?.url||''):'');
 const logoSrc=d.logo||'images/barguna-voice-logo6.svg';
 const qrSrc='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data='+encodeURIComponent(d.url||location.href);
 // Always reload the article photo with CORS enabled. Reusing a previously displayed
 // cross-origin <img> can taint the canvas and prevent PNG download on many stories.
 const [logo,loadedPhoto,qr]=await Promise.all([img(new URL(logoSrc,document.baseURI).href),img(photoSrc),img(qrSrc)]);const photo=loadedPhoto;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
 // pale top and red lower field, like the supplied reference
 c.fillStyle='#f8e5e2';c.fillRect(0,0,W,470);
 c.fillStyle='#b90d0d';c.fillRect(0,470,W,730);corner(c,true);corner(c,false);
 // top brand area — logo must be horizontally centered, date stays at upper right
 if(logo){const s=Math.min(360/logo.width,140/logo.height);const w=logo.width*s,h=logo.height*s;c.drawImage(logo,(W-w)/2,18+(140-h)/2,w,h);}
 else{c.fillStyle='#17633d';c.font='bold 48px '+F;c.textAlign='center';c.fillText('Barguna Voice',W/2,88);}
 c.fillStyle='#8d3038';c.textAlign='right';c.textBaseline='middle';c.font='bold 37px '+F;c.fillText(date,1080,92);
 // framed main photo
 c.save();c.shadowColor='rgba(0,0,0,.12)';c.shadowBlur=15;c.shadowOffsetY=5;roundRect(c,85,160,1030,560,42);c.fillStyle='#fff';c.fill();c.restore();
 if(photo){cover(c,photo,96,171,1008,538);}
 else{c.fillStyle='#ddd';roundRect(c,96,171,1008,538,32);c.fill();c.fillStyle='#444';c.textAlign='center';c.font='bold 48px '+F;c.fillText('সংবাদের ছবি',600,455);}
 // headline panel
 c.fillStyle='#a90000';roundRect(c,130,765,940,175,28);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
 let size=48,lines=[];while(size>=30){c.font='bold '+size+'px '+F;lines=wrap(c,title,850);if(lines.length<=3)break;size-=2;}
 c.font='bold '+size+'px '+F;const lh=size*1.35,total=lines.length*lh;let y=852-total/2+lh/2;
 lines.slice(0,3).forEach(line=>{c.fillText(line,600,y);y+=lh;});
 // news link label
 c.fillStyle='#c52222';roundRect(c,230,985,770,88,18);c.fill();
 c.fillStyle='#fff';c.font='bold 38px '+F;c.textAlign='center';c.textBaseline='middle';c.fillText('নিউজ লিংক কমেন্টে',615,1029);
 // QR white tile
 c.fillStyle='#fff';roundRect(c,955,950,170,170,18);c.fill();
 if(qr){c.drawImage(qr,970,965,140,140);}
 else{c.fillStyle='#111';c.font='bold 22px Arial';c.fillText('QR',1040,1040);}
 return canvas;
}
function download(c){return new Promise((resolve,reject)=>c.toBlob(blob=>{if(!blob)return reject(new Error('PNG তৈরি হয়নি'));const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='BD-Barguna-News-PhotoCard.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);resolve();},'image/png'));}

window.BDPhotoCard={build:'20261218-centered-v2',create,download:async d=>download(await create(d))};
})();