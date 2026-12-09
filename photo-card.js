(function(){
'use strict';
const FONT='"Noto Sans Bengali","Hind Siliguri",Arial,sans-serif';
const W=1200,H=1600;
function load(src){
 return new Promise(resolve=>{
  if(!src)return resolve(null);
  const im=new Image();
  try{
   const u=new URL(src,document.baseURI);
   if(u.origin!==location.origin)im.crossOrigin='anonymous';
   im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=u.href;
  }catch(e){resolve(null);}
 });
}
function wrap(ctx,text,maxWidth){
 const out=[];let line='';
 for(const word of String(text||'').trim().split(/\s+/).filter(Boolean)){
  let candidate=line?line+' '+word:word;
  if(ctx.measureText(candidate).width<=maxWidth){line=candidate;continue;}
  if(line)out.push(line);line='';
  for(const ch of Array.from(word)){
   if(ctx.measureText(line+ch).width>maxWidth&&line){out.push(line);line=ch;}else line+=ch;
  }
 }
 if(line)out.push(line);return out;
}
function cover(ctx,img,x,y,w,h){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 // পুরো ছবি দেখান: crop নয়, অনুপাত ঠিক রেখে contain
 ctx.save();ctx.fillStyle='#071d49';ctx.fillRect(x,y,w,h);
 const scale=Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;
 ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
}
function fitLines(ctx,text,maxWidth,maxLines,startSize,minSize){
 let size=startSize,lines=[];
 while(size>=minSize){ctx.font='bold '+size+'px '+FONT;lines=wrap(ctx,text,maxWidth);if(lines.length<=maxLines)break;size-=2;}
 return{size,lines};
}
function rounded(ctx,x,y,w,h,r){
 ctx.beginPath();
 if(typeof ctx.roundRect==='function')ctx.roundRect(x,y,w,h,r);
 else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);}
 ctx.closePath();ctx.fill();
}
function dots(ctx,y,h){
 ctx.save();ctx.fillStyle='rgba(255,255,255,.20)';
 for(let row=0;row<7;row++)for(let col=0;col<45;col++){
  const xx=col*29+((row%2)*9),yy=y+row*22+8;
  ctx.beginPath();ctx.arc(xx,yy,3.5,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
async function create(data){
 if(document.fonts&&document.fonts.ready)try{await document.fonts.ready;}catch(e){}
 const title=String(data.title||'সর্বশেষ সংবাদ').replace(/\\s+/g,' ').trim();
 const category=String(data.category||'সর্বশেষ সংবাদ').trim();
 const date=String(data.date||new Intl.DateTimeFormat('bn-BD',{day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(new Date())).replace(/^📅\\s*প্রকাশিত:\\s*/,'').trim();
 const logo=await load(data.logo||'images/bd-barguna-logo.webp');
 const raw=Array.isArray(data.images)?data.images.filter(Boolean).slice(0,1):[];
 if(!raw.length&&data.image)raw.push({url:data.image});
 const photos=await Promise.all(raw.map(item=>load(typeof item==='string'?item:item.url)));
 const photo=photos.find(Boolean);
 const W=1200,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d');if(!x)throw new Error('আপনার ব্রাউজারে ফটোকার্ড তৈরি সমর্থিত নয়।');
 // Reference-style square card: pale blush header, large rounded photo, solid red lower panel.
 x.fillStyle='#fff';x.fillRect(0,0,W,H);
 x.fillStyle='#f9e8e8';x.fillRect(55,35,1090,1130);
 // Red corner folds
 x.fillStyle='#b70d12';x.beginPath();x.moveTo(55,35);x.lineTo(160,35);x.lineTo(55,140);x.closePath();x.fill();
 x.beginPath();x.moveTo(1145,35);x.lineTo(1040,35);x.lineTo(1145,140);x.closePath();x.fill();
 // Header logo and date
 if(logo){x.save();const sc=Math.min(260/(logo.naturalWidth||logo.width),105/(logo.naturalHeight||logo.height));x.drawImage(logo,185,72,(logo.naturalWidth||logo.width)*sc,(logo.naturalHeight||logo.height)*sc);x.restore();}
 x.fillStyle='#873d43';x.textAlign='right';x.textBaseline='alphabetic';x.font='bold 36px '+FONT;
 x.fillText(date,1090,125);
 // Main image with white rounded frame
 const px=145,py=175,pw=910,ph=520;
 x.save();x.fillStyle='#fff';rounded(x,px-10,py-10,pw+20,ph+20,42);
 x.beginPath();if(x.roundRect)x.roundRect(px,py,pw,ph,34);else{x.rect(px,py,pw,ph);}x.clip();
 if(photo)cover(x,photo,px,py,pw,ph);
 else{x.fillStyle='#e6d6d6';x.fillRect(px,py,pw,ph);x.fillStyle='#7a252b';x.textAlign='center';x.font='bold 42px '+FONT;x.fillText('BD BARGUNA NEWS',W/2,py+ph/2);}
 x.restore();
 // Lower red panel
 x.fillStyle='#b80e12';x.fillRect(55,705,1090,460);
 // Headline dark-red rounded rectangle
 x.fillStyle='#97090d';rounded(x,170,750,860,175,24);
 const layout=fitLines(x,title,800,4,43,26),lineH=Math.round(layout.size*1.28);
 x.font='bold '+layout.size+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 const total=layout.lines.length*lineH;let yy=750+(175-total)/2+lineH/2;
 layout.lines.forEach(line=>{x.fillText(line,W/2,yy);yy+=lineH;});
 // Link strip, QR positioned to the right
 x.fillStyle='#c51e26';rounded(x,270,965,660,82,18);
 x.fillStyle='#fff';x.font='bold 32px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('নিউজ লিংক কমেন্টে',600,1006);
 // QR code for the article URL. Use a CORS-enabled image source when available.
 const target=String(data.url||location.href);
 try{
  const qr=await load('https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data='+encodeURIComponent(target));
  if(qr){x.fillStyle='#fff';rounded(x,930,940,145,145,13);x.drawImage(qr,943,953,119,119);}
 }catch(e){}
 return c;
}
window.downloadNewsPhotoCard=async function(){
 try{
  if(typeof window.buildNewsPhotoCard!=="function")throw new Error("এই নিউজের ফটোকার্ড সেটআপ পাওয়া যায়নি।");
  const canvas=await window.buildNewsPhotoCard();
  if(!canvas||typeof canvas.toBlob!=="function")throw new Error("ফটোকার্ড তৈরি হয়নি।");
  const blob=await new Promise(function(resolve,reject){
   try{canvas.toBlob(function(value){value?resolve(value):reject(new Error("ছবির ফাইল তৈরি করা যায়নি।"));},"image/png");}
   catch(error){reject(error);}
  });
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="BD-Barguna-News-PhotoCard.png";a.style.position="fixed";a.style.left="-9999px";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},60000);
 }catch(error){
  alert("ফটোকার্ড ডাউনলোড করা যায়নি: "+(error&&error.message?error.message:error));
 }
};
document.addEventListener("click",function(event){
 var button=event.target&&event.target.closest?event.target.closest("button[onclick*=downloadNewsPhotoCard]"):null;
 if(!button)return;
 event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();
 var tab=null;try{tab=window.open("about:blank","_blank");}catch(e){}
 (async function(){
  try{
   var found=Array.from(document.querySelectorAll(".photo-gallery img,.photo-card img,.article-image,figure img,#newsImage"))
    .filter(function(el){return !el.closest(".photo-card-preview");})
    .map(function(el){return el.currentSrc||el.src;})
    .filter(function(url,index,all){return !!url&&all.indexOf(url)===index;})
    .slice(0,2);
   if(!found.length)throw new Error("এই সংবাদে ছবি পাওয়া যায়নি। ছবির URL পরীক্ষা করুন।");
   var rawDate=document.querySelector(".date:not(#articleViewCount)");
   var dateText=rawDate?rawDate.textContent.replace(/^📅\\s*প্রকাশিত:\\s*/,"").trim():"";
   var canvas=await create({
    title:(document.querySelector("h1")||{}).textContent||document.title,
    category:(document.querySelector(".category")||{}).textContent||"সর্বশেষ সংবাদ",
    date:dateText,
    images:found.map(function(url){return {url:url};}),
    logo:new URL("../images/bd-barguna-logo.webp?v=20261118",location.href).href
   });
   if(!canvas)throw new Error("ছবিসহ ফটোকার্ড তৈরি করা যায়নি।");
   var image=canvas.toDataURL("image/png");
   if(tab&&!tab.closed){
    tab.document.open();
    tab.document.write('<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ফটোকার্ড সংরক্ষণ</title><body style="margin:0;padding:12px;text-align:center;font-family:Arial;background:#f2f4f7"><h3>BD Barguna News</h3><p>ছবির ওপর চেপে ধরে Save image করুন।</p><img id="photo" style="width:100%;height:auto" alt="ফটোকার্ড"><p><a id="save" style="display:inline-block;padding:14px;background:#087b42;color:white;text-decoration:none">ছবি ডাউনলোড</a></p></body></html>');
    tab.document.close();
    tab.document.getElementById("photo").src=image;
    var a=tab.document.getElementById("save");a.href=image;a.download="BD-Barguna-News-PhotoCard.png";
   }else{
    var a=document.createElement("a");a.href=image;a.download="BD-Barguna-News-PhotoCard.png";document.body.appendChild(a);a.click();a.remove();
   }
  }catch(error){
   if(tab&&!tab.closed){try{tab.close();}catch(e){}}
   alert("ফটোকার্ড তৈরি হয়নি: "+(error&&error.message?error.message:error));
  }
 })();
},true);
window.BDPhotoCard={
 create,
 download:async data=>{
  const c=await create(data);
  let url;
  try{url=c.toDataURL('image/png');}catch(e){throw new Error('ছবির উৎস থেকে ফটোকার্ড তৈরি করা যাচ্ছে না। একই সাইটে আপলোড করা ছবি ব্যবহার করুন।');}
  const a=document.createElement('a');a.download='BD-Barguna-News-PhotoCard.png';a.href=url;a.style.position='fixed';a.style.left='-9999px';document.body.appendChild(a);a.click();a.remove();return c;
 }
};
})();