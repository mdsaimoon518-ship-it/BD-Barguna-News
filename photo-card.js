(function(){
'use strict';
const W=1200,H=1200,F='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function img(src){return new Promise(resolve=>{if(!src)return resolve(null);const im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=()=>{const fallback=new Image();fallback.onload=()=>resolve(fallback);fallback.onerror=()=>resolve(null);fallback.src=src;};im.src=src;});}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function cover(c,i,x,y,w,h,r){c.save();rr(c,x,y,w,h,r);c.clip();const s=Math.max(w/i.naturalWidth,h/i.naturalHeight),dw=i.naturalWidth*s,dh=i.naturalHeight*s;c.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();}
function wrap(c,t,max){const out=[];let line='';for(const word of String(t||'').trim().split(/\s+/)){const n=line?line+' '+word:word;if(c.measureText(n).width<=max){line=n;continue;}if(line)out.push(line);line='';for(const ch of Array.from(word)){if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;}}if(line)out.push(line);return out;}
async function create(d){
 if(document.fonts?.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(d.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const date=String(d.date||new Intl.DateTimeFormat('bn-BD',{day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^প্রকাশের তারিখ:\s*/,'').trim();
 const category=String(d.category||'সর্বশেষ সংবাদ').trim();
 const source=d.sourceImage,photoSrc=d.image||(source&&(source.currentSrc||source.getAttribute('src')||source.getAttribute('data-src')||source.getAttribute('data-lazy-src')))||(Array.isArray(d.images)&&d.images.length?(typeof d.images[0]==='string'?d.images[0]:d.images.find(x=>x&&x.url)?.url||''):'');
 const logoSrc=d.logo||'/BD-Barguna-News/images/barguna-voice-logo6.svg';
 const [logo,photo]=await Promise.all([img(new URL(logoSrc,document.baseURI).href),img(photoSrc)]);
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 // Barguna Voice: red newsroom frame inspired by the supplied reference.
 const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#fff7fa');bg.addColorStop(.55,'#f1f6ff');bg.addColorStop(1,'#e8efff');x.fillStyle=bg;x.fillRect(0,0,W,H);
 // masthead
 x.fillStyle='#fff';x.fillRect(0,0,W,154);
 x.fillStyle='#e20d19';x.fillRect(0,145,W,9);
 if(logo){const s=Math.min(390/logo.width,118/logo.height),w=logo.width*s,h=logo.height*s;x.drawImage(logo,48,17+(118-h)/2,w,h);}
 else{x.fillStyle='#078a36';x.font='900 54px '+F;x.textAlign='left';x.textBaseline='middle';x.fillText('Barguna Voice',52,70);}
 x.fillStyle='#e20d19';rr(x,790,34,360,82,38);x.fill();
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 32px '+F;x.fillText(date.length>22?date.slice(0,22):date,970,75);
 // photo frame with blue side panels
 x.save();x.shadowColor='rgba(15,23,42,.25)';x.shadowBlur=20;x.shadowOffsetY=8;rr(x,42,180,1116,610,28);x.fillStyle='#fff';x.fill();x.restore();
 x.fillStyle='#079fe8';x.fillRect(54,192,130,586);x.fillRect(1016,192,130,586);
 x.fillStyle='rgba(255,255,255,.18)';for(let yy=220;yy<750;yy+=34){x.fillRect(70,yy,98,3);x.fillRect(1032,yy,98,3);}
 if(photo){cover(x,photo,196,192,808,586,3);}else{x.fillStyle='#d9e2ef';x.fillRect(196,192,808,586);x.fillStyle='#475569';x.textAlign='center';x.font='bold 46px '+F;x.fillText('সংবাদের ছবি',600,490);}
 // inner white border
 x.strokeStyle='#fff';x.lineWidth=8;rr(x,50,188,1100,594,24);x.stroke();
 // headline red block
 const red=x.createLinearGradient(0,810,0,H);red.addColorStop(0,'#f20b12');red.addColorStop(1,'#bd0010');x.fillStyle=red;x.fillRect(0,812,W,388);
 x.fillStyle='rgba(255,255,255,.12)';for(let yy=850;yy<1170;yy+=34)for(let xx=24;xx<125;xx+=34){x.beginPath();x.arc(xx,yy,4,0,Math.PI*2);x.fill();}
 let size=61,lines=[];while(size>=34){x.font='bold '+size+'px '+F;lines=wrap(x,title,1080);if(lines.length<=3)break;size-=2;}
 x.font='bold '+size+'px '+F;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=5;
 const lh=size*1.35,total=Math.min(3,lines.length)*lh;let y=925-total/2+lh/2;lines.slice(0,3).forEach(line=>{x.fillText(line,600,y);y+=lh;});x.shadowBlur=0;
 x.fillStyle='#ffe600';x.font='bold 47px '+F;x.fillText(category.length>30?category.slice(0,30):category,600,1065);
 // footer strip
 x.fillStyle='#fff';rr(x,205,1120,790,62,30);x.fill();
 x.fillStyle='#1f2937';x.textAlign='center';x.textBaseline='middle';x.font='bold 27px Arial';x.fillText('www.bargunavoice.com',590,1151);
 x.fillStyle='#1877f2';x.beginPath();x.arc(1038,1151,25,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.font='bold 31px Arial';x.fillText('f',1038,1153);
 x.fillStyle='#e60023';rr(x,1080,1127,60,48,12);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(1104,1139);x.lineTo(1123,1151);x.lineTo(1104,1163);x.closePath();x.fill();
 return c;
}
function download(c){return new Promise((resolve,reject)=>c.toBlob(blob=>{if(!blob)return reject(new Error('PNG তৈরি হয়নি'));const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Barguna-Voice-News-Card.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);resolve();},'image/png'));}
window.BDPhotoCard={build:'20261227-barguna-logo-v3',create,download:async d=>download(await create(d))};
})();