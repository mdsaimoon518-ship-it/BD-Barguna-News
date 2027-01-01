(function(){
'use strict';
const W=1200,H=1200,F='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function img(src){return new Promise(resolve=>{if(!src)return resolve(null);const load=(url)=>new Promise(done=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>done(im);im.onerror=()=>done(null);im.src=url;});(async()=>{let result=await load(src);if(!result){try{const u=new URL(src,document.baseURI);if(u.origin!==location.origin){const proxy='https://images.weserv.nl/?url='+encodeURIComponent(u.host+u.pathname+u.search)+'&output=jpg';result=await load(proxy);}}catch(e){}}resolve(result);})();});}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function cover(c,i,x,y,w,h,r){c.save();rr(c,x,y,w,h,r);c.clip();const s=Math.max(w/i.naturalWidth,h/i.naturalHeight),dw=i.naturalWidth*s,dh=i.naturalHeight*s;c.drawImage(i,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore();}
function wrap(c,t,max){const out=[];let line='';for(const word of String(t||'').trim().split(/\s+/)){const n=line?line+' '+word:word;if(c.measureText(n).width<=max){line=n;continue;}if(line)out.push(line);line='';for(const ch of Array.from(word)){if(c.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;}}if(line)out.push(line);return out;}
async function create(d){
 if(document.fonts?.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(d.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const rawDate=String(d.date||'').replace(/^প্রকাশের তারিখ:\s*/,'').trim();let date;if(rawDate){const parsed=new Date(rawDate);date=!Number.isNaN(parsed.getTime())?new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(parsed):rawDate;}else{date=new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date());}
 const category=String(d.category||'সর্বশেষ সংবাদ').trim();
 const source=d.sourceImage,photoSrc=d.image||(source&&(source.currentSrc||source.getAttribute('src')||source.getAttribute('data-src')||source.getAttribute('data-lazy-src')))||(Array.isArray(d.images)&&d.images.length?(typeof d.images[0]==='string'?d.images[0]:d.images.find(x=>x&&x.url)?.url||''):'');
 const logoSrc=d.logo||'/BD-Barguna-News/images/barguna-voice-newyear-2027.svg';
 const [logo,photo]=await Promise.all([img(new URL(logoSrc,document.baseURI).href),img(photoSrc)]);
 const c=document.createElement('canvas');c.width=1200;c.height=1200;const x=c.getContext('2d');
 // New Barguna Voice editorial card: no legacy blue side panels or old frame.
 const bg=x.createLinearGradient(0,0,0,1200);bg.addColorStop(0,'#fff');bg.addColorStop(.7,'#fff8f8');bg.addColorStop(1,'#f3f4f6');x.fillStyle=bg;x.fillRect(0,0,1200,1200);
 // clean newsroom masthead
 x.fillStyle='#fff';x.fillRect(0,0,1200,245);
 x.fillStyle='#e20d19';x.fillRect(0,235,1200,10);
 if(logo){const s=Math.min(405/logo.width,215/logo.height),w=logo.width*s,h=logo.height*s;x.drawImage(logo,48,10+(215-h)/2,w,h);}
 else{x.fillStyle='#e20d19';x.font='900 55px Arial';x.fillText('BARGUNA VOICE',55,130);}
 // date and category capsule
 x.fillStyle='#e20d19';rr(x,710,72,435,104,48);x.fill();
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let dateSize=36;x.font='bold '+dateSize+'px "Noto Sans Bengali","Hind Siliguri",Arial';while(x.measureText(date).width>400&&dateSize>22){dateSize-=2;x.font='bold '+dateSize+'px "Noto Sans Bengali","Hind Siliguri",Arial';}x.fillText(date,927,124);
 x.fillStyle='#252525';rr(x,850,185,295,48,22);x.fill();
 x.fillStyle='#fff';x.font='bold 25px "Noto Sans Bengali","Hind Siliguri",Arial';x.fillText(category.length>22?category.slice(0,22):category,997,209);
 // Main news photograph
 x.save();x.shadowColor='rgba(0,0,0,.16)';x.shadowBlur=18;x.shadowOffsetY=6;rr(x,38,270,1124,560,28);x.fillStyle='#fff';x.fill();x.restore();
 x.save();rr(x,48,280,1104,540,22);x.clip();
 if(photo){const s=Math.max(1104/photo.naturalWidth,540/photo.naturalHeight),w=photo.naturalWidth*s,h=photo.naturalHeight*s;x.drawImage(photo,48+(1104-w)/2,280+(540-h)/2,w,h);}
 else{x.fillStyle='#e5e7eb';x.fillRect(48,280,1104,540);x.fillStyle='#555';x.textAlign='center';x.font='bold 48px "Noto Sans Bengali","Hind Siliguri",Arial';x.fillText('সংবাদের ছবি',600,550);}
 x.restore();
 x.strokeStyle='#e20d19';x.lineWidth=7;rr(x,38,270,1124,560,28);x.stroke();
 // Full-width headline strip replacing previous lower block style
 const grad=x.createLinearGradient(0,850,0,1080);grad.addColorStop(0,'#e60012');grad.addColorStop(1,'#b9000c');x.fillStyle=grad;
 x.beginPath();x.moveTo(0,850);x.lineTo(1200,850);x.lineTo(1200,1078);x.lineTo(0,1078);x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.16)';x.fillRect(45,870,7,185);x.fillRect(65,870,3,185);
 let size=60,lines=[],maxLines=4;while(size>=24){x.font='bold '+size+'px "Noto Sans Bengali","Hind Siliguri",Arial';lines=wrap(x,title,1050);if(lines.length<=maxLines&&lines.length*size*1.16<=204)break;size-=2;}if(lines.length>maxLines){size=24;x.font='bold '+size+'px "Noto Sans Bengali","Hind Siliguri",Arial';lines=wrap(x,title,1050);maxLines=5;} 
 x.font='bold '+size+'px "Noto Sans Bengali","Hind Siliguri",Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.2)';x.shadowBlur=3;
 const shown=lines.slice(0,maxLines),lh=Math.min(size*1.16,204/shown.length),total=shown.length*lh;let y=964-total/2+lh/2;shown.forEach(line=>{x.fillText(line,610,y,1050);y+=lh;});x.shadowBlur=0;
 // brand footer
 x.fillStyle='#fff';x.fillRect(0,1090,1200,110);x.fillStyle='#e20d19';x.fillRect(0,1090,1200,7);
 x.fillStyle='#222';x.textAlign='left';x.textBaseline='middle';x.font='bold 31px Arial';x.fillText('www.bargunavoice.com',285,1148);
 x.fillStyle='#1877f2';x.beginPath();x.arc(835,1147,28,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.font='bold 35px Arial';x.textAlign='center';x.fillText('f',835,1149);
 x.fillStyle='#e60023';rr(x,880,1119,66,56,13);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(904,1130);x.lineTo(928,1147);x.lineTo(904,1164);x.closePath();x.fill();
 x.fillStyle='#111';x.textAlign='left';let footSize=22;x.font='bold '+footSize+'px "Noto Sans Bengali","Hind Siliguri",Arial';while(x.measureText('বরগুনা ও দেশের সর্বশেষ সংবাদ').width>220&&footSize>14){footSize-=1;x.font='bold '+footSize+'px "Noto Sans Bengali","Hind Siliguri",Arial';}x.fillText('বরগুনা ও দেশের সর্বশেষ সংবাদ',970,1148,220);
 return c;
}
function download(c){return new Promise((resolve,reject)=>c.toBlob(blob=>{if(!blob)return reject(new Error('PNG তৈরি হয়নি'));const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Barguna-Voice-News-Card.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);resolve();},'image/png'));}
window.BDPhotoCard={build:'20261227-full-text-v12',create,download:async d=>download(await create(d))};
})();