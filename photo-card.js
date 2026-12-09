(function(){
'use strict';
const W=1200,H=1600;
const FONT='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
function loadImage(src){
 return new Promise(resolve=>{
  if(!src)return resolve(null);
  const im=new Image();
  im.crossOrigin='anonymous';
  im.onload=()=>resolve(im);
  im.onerror=()=>resolve(null);
  im.src=new URL(src,location.href).href;
 });
}
function wrap(ctx,text,max){
 const lines=[];let line='';
 for(const word of String(text||'').trim().split(/\s+/).filter(Boolean)){
  let next=line?line+' '+word:word;
  if(ctx.measureText(next).width<=max){line=next;continue;}
  if(line)lines.push(line);
  line='';
  for(const ch of Array.from(word)){
   if(ctx.measureText(line+ch).width>max&&line){lines.push(line);line=ch;}else line+=ch;
  }
 }
 if(line)lines.push(line);
 return lines;
}
function dots(ctx,y,h,color){
 ctx.save();ctx.fillStyle=color||'rgba(255,255,255,.15)';
 for(let r=0;r<7;r++)for(let c=0;c<45;c++){
  ctx.beginPath();ctx.arc(c*29+(r%2)*9,y+r*22+8,3.3,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function drawCover(ctx,img,x,y,w,h){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 const scale=Math.max(w/iw,h/ih),dw=iw*scale,dh=ih*scale;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
}
function fitTitle(ctx,title,maxWidth,maxLines){
 let size=43,lines=[];
 while(size>=26){ctx.font='bold '+size+'px '+FONT;lines=wrap(ctx,title,maxWidth);if(lines.length<=maxLines)break;size-=2;}
 return {size,lines};
}
async function create(data){
 if(document.fonts&&document.fonts.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(data.title||'সর্বশেষ সংবাদ').replace(/\s+/g,' ').trim();
 const category=String(data.category||'সারাদেশ').trim();
 const date=String(data.date||new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^📅\s*প্রকাশিত:\s*/,'').trim();
 const photoSrc=data.image||(Array.isArray(data.images)&&data.images.length?(typeof data.images[0]==='string'?data.images[0]:data.images[0].url):'');
 const [logo,photo]=await Promise.all([loadImage(data.logo||'images/bd-barguna-logo.webp'),loadImage(photoSrc)]);
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d');if(!x)throw new Error('ফটোকার্ড তৈরি করা যাচ্ছে না।');
 x.fillStyle='#f7f8fa';x.fillRect(0,0,W,H);
 // Red patterned masthead
 const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#a90827');g.addColorStop(.5,'#c41435');g.addColorStop(1,'#970b27');
 x.fillStyle=g;x.fillRect(0,0,W,190);dots(x,8,170,'rgba(255,255,255,.13)');
 x.fillStyle='#fff';x.beginPath();x.arc(96,95,73,0,Math.PI*2);x.fill();
 x.lineWidth=7;x.strokeStyle='#e21b42';x.stroke();
 if(logo){const sc=Math.min(126/logo.width,126/logo.height);x.drawImage(logo,96-logo.width*sc/2,95-logo.height*sc/2,logo.width*sc,logo.height*sc);}
 x.fillStyle='#fff';x.beginPath();x.moveTo(850,28);x.lineTo(1172,28);x.lineTo(1172,146);x.lineTo(790,146);x.closePath();x.fill();
 x.fillStyle='#a90d2a';x.font='bold 44px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('সর্বশেষ সংবাদ',985,88);
 x.fillStyle='#182d66';x.fillRect(0,180,W,10);
 // Main news photograph
 if(photo)drawCover(x,photo,0,190,W,700);
 else{x.fillStyle='#d9dce2';x.fillRect(0,190,W,700);x.fillStyle='#333';x.font='bold 46px '+FONT;x.textAlign='center';x.fillText('সংবাদের ছবি',W/2,545);}
 // Date strip below photo
 const dg=x.createLinearGradient(0,890,W,890);dg.addColorStop(0,'#d70e35');dg.addColorStop(1,'#940b2a');
 x.fillStyle=dg;x.fillRect(0,890,W,94);
 x.fillStyle='#fff';x.font='bold 42px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(date,W/2,937);
 // White headline field and category tab
 x.fillStyle='#f7f8fa';x.fillRect(0,984,W,430);
 x.fillStyle='#d80e32';x.beginPath();x.moveTo(28,984);x.lineTo(365,984);x.lineTo(405,1058);x.lineTo(28,1058);x.closePath();x.fill();
 x.fillStyle='#fff';x.font='bold 39px '+FONT;x.textAlign='left';x.textBaseline='alphabetic';x.fillText(category.slice(0,18),82,1034);
 const layout=fitTitle(x,title,1080,5),lineH=Math.round(layout.size*1.25);
 x.font='bold '+layout.size+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#111';
 const total=layout.lines.length*lineH;let yy=1080+(300-total)/2+lineH/2;
 layout.lines.forEach(line=>{x.fillText(line,W/2,yy);yy+=lineH;});
 // Maroon branded footer
 const fy=1414,fh=186,fg=x.createLinearGradient(0,fy,W,fy+fh);fg.addColorStop(0,'#970b28');fg.addColorStop(.5,'#bd1236');fg.addColorStop(1,'#970b28');
 x.fillStyle=fg;x.fillRect(0,fy,W,fh);dots(x,fy+8,fh-10,'rgba(255,255,255,.13)');
 x.fillStyle='#e51c43';x.fillRect(0,fy,W,8);
 x.fillStyle='#fff';x.textAlign='left';x.textBaseline='alphabetic';x.font='bold 32px Arial';x.fillText('BD BARGUNA NEWS',40,fy+76);
 x.font='27px '+FONT;x.fillStyle='#f5dce2';x.fillText('সত্যের সন্ধানে, মানুষের পাশে।',40,fy+126);
 x.textAlign='right';x.fillStyle='#ffe54d';x.font='bold 27px '+FONT;x.fillText('বিস্তারিত পড়ুন ওয়েবসাইটে',1160,fy+76);
 x.fillStyle='#fff';x.font='23px Arial';x.fillText('mdsaimoon518-ship-it.github.io/BD-Barguna-News',1160,fy+126);
 return c;
}
function download(canvas){
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
  if(!blob)return reject(new Error('PNG ফাইল তৈরি হয়নি।'));
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='BD-Barguna-News-PhotoCard.png';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);resolve();
 },'image/png'));
}
window.BDPhotoCard={create,download:async data=>download(await create(data))};
window.downloadNewsPhotoCard=async function(button){
 try{
  const btn=button&&button.closest?button.closest('button'):null;
  const scope=btn&&btn.closest('article,.news-card,.hero,.news-detail,.article-view,.modal-content')||document;
  const titleNode=scope.querySelector('h1,h2,h3')||document.querySelector('article h1,h1');
  const title=(titleNode&&titleNode.textContent)||document.title;
  const imageNode=scope.querySelector('.article-image,figure img,.photo-gallery img,#newsImage,.hero-image img,.card-image img,img')||document.querySelector('.article-image,figure img,#newsImage,.hero-image img,.card-image img');
  const image=imageNode&&(imageNode.currentSrc||imageNode.src);
  if(!image)throw new Error('এই সংবাদের ছবি পাওয়া যায়নি।');
  const cat=scope.querySelector('.category');
  const dt=scope.querySelector('.date');
  const logo=new URL('images/bd-barguna-logo.webp',document.baseURI).href;
  const canvas=await create({title,category:cat&&cat.textContent||'সারাদেশ',date:dt&&dt.textContent||undefined,image,logo});
  await download(canvas);
 }catch(e){alert('ফটোকার্ড ডাউনলোড হয়নি: '+(e&&e.message||e));}
};
document.addEventListener('click',function(e){
 const b=e.target&&e.target.closest?e.target.closest('button[onclick*=downloadNewsPhotoCard],button.download-card-btn'):null;
 if(!b)return;
 e.preventDefault();e.stopPropagation();
 if(e.stopImmediatePropagation)e.stopImmediatePropagation();
 window.downloadNewsPhotoCard(b);
},true);
})();