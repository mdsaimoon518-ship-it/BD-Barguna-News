(function(){
'use strict';
const W=1200,H=1200,F='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function img(src){return new Promise(resolve=>{if(!src)return resolve(null);const i=new Image();try{const target=new URL(src,document.baseURI);if(target.origin!==location.origin)i.crossOrigin='anonymous';i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=target.href;}catch(e){i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=src;}});}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function cover(c,i,x,y,w,h){const s=Math.max(w/i.width,h/i.height),dw=i.width*s,dh=i.height*s;c.save();c.beginPath();roundRect(c,x,y,w,h,34);c.clip();c.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();}
function wrap(c,t,max){const out=[];let line='';for(const word of String(t||'').trim().split(/\s+/)){const next=line?line+' '+word:word;if(c.measureText(next).width<=max){line=next;continue;}if(line)out.push(line);line='';for(const ch of Array.from(word)){if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;}}if(line)out.push(line);return out;}
function corner(c,left){c.fillStyle='#b90d0d';c.beginPath();if(left){c.moveTo(0,0);c.lineTo(105,0);c.lineTo(0,105);}else{c.moveTo(W,0);c.lineTo(W-105,0);c.lineTo(W,105);}c.closePath();c.fill();}
async function create(d){
 if(document.fonts&&document.fonts.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(d.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const date=String(d.date||new Intl.DateTimeFormat('bn-BD',{day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^প্রকাশের তারিখ:\s*/,'').trim();
 const photoSrc=d.image||(Array.isArray(d.images)&&d.images.length?(typeof d.images[0]==='string'?d.images[0]:d.images.find(x=>x&&x.url)?.url||''):'');
 const logoSrc=d.logo||'images/bd-barguna-logo.webp';
 const qrSrc='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data='+encodeURIComponent(d.url||location.href);
 const [logo,photo,qr]=await Promise.all([img(new URL(logoSrc,document.baseURI).href),img(photoSrc),img(qrSrc)]);
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
 // pale top and red lower field, like the supplied reference
 c.fillStyle='#f8e5e2';c.fillRect(0,0,W,470);
 c.fillStyle='#b90d0d';c.fillRect(0,470,W,730);corner(c,true);corner(c,false);
 // top brand area
 if(logo){const s=Math.min(220/logo.width,105/logo.height);c.drawImage(logo,135,48,logo.width*s,logo.height*s);}
 else{c.fillStyle='#17633d';c.font='bold 42px '+F;c.textAlign='left';c.fillText('BD BARGUNA NEWS',135,110);}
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

function addPublisherFooter(){
 if(!/\/articles\//.test(location.pathname)||document.querySelector('.publisher-footer'))return;
 const main=document.querySelector('main.paper');if(!main)return;
 const footer=document.createElement('section');footer.className='publisher-footer';footer.setAttribute('aria-label','প্রকাশক ও সম্পাদকীয় তথ্য');
 footer.style.cssText="margin:26px 0 20px;padding:18px;background:#f8f5ef;border:1px solid #e7dfd2;border-left:4px solid #b5122b;border-radius:9px;color:#26323b;font-family:Arial,'Noto Sans Bengali',sans-serif;line-height:1.8";
 footer.innerHTML='<h2 style="font-size:19px;margin:0 0 10px;color:#18232d">প্রকাশক / সম্পাদকীয় তথ্য</h2><p><strong>প্রকাশক / সম্পাদক:</strong> মোঃ সাইমুন মিয়া</p><p><strong>প্রতিষ্ঠান:</strong> BD Barguna News</p><p><strong>অফিস ঠিকানা:</strong> শের-ই বাংলা সড়ক, বরগুনা, বাংলাদেশ</p><p><strong>মোবাইল:</strong> <a style="color:#b5122b;font-weight:700" href="tel:+8801609320308">০১৬০৯৩২০৩০৮</a></p><p><strong>ইমেইল:</strong> <a style="color:#b5122b;font-weight:700" href="mailto:mdsaimoon518@gmail.com">mdsaimoon518@gmail.com</a></p><div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:10px"><a style="background:#1877f2;color:#fff;padding:7px 11px;border-radius:5px;text-decoration:none" href="https://www.facebook.com/share/1DVoeWxfGG/" target="_blank" rel="noopener">Facebook পেজ</a><a style="background:#d71920;color:#fff;padding:7px 11px;border-radius:5px;text-decoration:none" href="https://www.youtube.com/@mdSaimoon-e5d" target="_blank" rel="noopener">YouTube চ্যানেল</a></div>';
 const anchor=main.querySelector('.bd-article-actions,.home')||main.lastElementChild;
 if(anchor)main.insertBefore(footer,anchor);else main.appendChild(footer);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addPublisherFooter,{once:true});else addPublisherFooter();

window.BDPhotoCard={create,download:async d=>download(await create(d))};
})();