(function(){
'use strict';
function start(){
 const root=document.querySelector('main')||document.querySelector('.paper')||document.body;
 // The article page fills #article asynchronously from news.json. Do not build
 // the card until its real headline and image have been inserted.
 if(document.getElementById('article')&&!document.querySelector('#article .title'))return;
 if(root.dataset.bdToolsReady==='1')return;root.dataset.bdToolsReady='1';
 const title=(root.querySelector('h1')||document.querySelector('h1'))?.textContent?.trim()||document.title;
 const category=(root.querySelector('.category,.cat')?.textContent||'সংবাদ').trim();
 // Keep the browser print header/footer branded with the current newspaper name on legacy articles too.
 const setPrintTitle=()=>{const heading=(root.querySelector('h1')||document.querySelector('h1'))?.textContent?.trim()||'সংবাদ';document.title=heading+' | Barguna Voice';};
 setPrintTitle();
 window.addEventListener('beforeprint',()=>{
  setPrintTitle();
  document.querySelectorAll('.bd-auto-print-masthead,.print-masthead,.masthead,.footer,.publisher-info').forEach(el=>{
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
   let node;while((node=walker.nextNode()))node.nodeValue=node.nodeValue.replace(/BD\s*BARGUNA\s*NEWS/gi,'Barguna Voice').replace(/BD Barguna News/gi,'Barguna Voice');
  });
  document.querySelectorAll('.bd-auto-print-masthead,.print-masthead').forEach(el=>{
   el.style.setProperty('display','block','important');
   el.style.setProperty('visibility','visible','important');
  });
  document.querySelectorAll('img').forEach(img=>{
   if(/bd-barguna-logo|barguna-voice-logo[0-9]*\.svg/i.test(img.getAttribute('src')||'')){
    img.src=logoUrl;img.alt='Barguna Voice';
   }
  });
 },true);
 const dateNode=root.querySelector('.date:not(#articleViewCount),.meta:not(#articleViewCount)');
 const dateText=(dateNode?.textContent||'').replace(/^📅\s*প্রকাশিত:\s*/,'').trim()||new Date().toLocaleDateString('bn-BD');
 const article=root.querySelector('.body,.content')||root.querySelector('.article')||root.querySelector('article');
 const photo=root.querySelector('.photo-card img,.article-image,.photo,figure img,.featured-image');
 const imgUrl=photo?.currentSrc||photo?.src||'';
 const logoUrl=new URL('/BD-Barguna-News/images/barguna-voice-logo6.svg?v=20261210-print2',location.origin).href;
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1200;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 // ফটোকার্ড প্রিভিউ সংবাদ পাতায় দেখানো হবে না; শুধু ডাউনলোড/প্রিন্টে তৈরি হবে।
 function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
 function load(src){return new Promise(resolve=>{if(!src)return resolve(null);const im=new Image();try{if(new URL(src,location.href).origin!==location.origin)im.crossOrigin='anonymous';}catch(e){}im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});}
 function drawFullImage(im,x,y,w,h){
  ctx.fillStyle='#e9eef4';ctx.fillRect(x,y,w,h);
  const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);
  const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
  ctx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
 }
 const ready=(async()=>{
  if(!window.BDPhotoCard||window.BDPhotoCard.build!=='20261227-barguna-voice-live-v8'){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/BD-Barguna-News/photo-card.js?v=20261227-barguna-voice-live-v8';script.onload=()=>window.BDPhotoCard&&window.BDPhotoCard.build==='20261227-barguna-voice-live-v8'?resolve():reject(new Error('নতুন ফটোকার্ড ডিজাইন লোড হয়নি'));script.onerror=()=>reject(new Error('ফটোকার্ড ডিজাইন লোড হয়নি'));document.head.appendChild(script);});}
  const photos=Array.from(document.querySelectorAll('#article .photo,.photo-gallery figure.photo-card img,.article-image,figure img,.featured-image')).filter((el,i,all)=>!el.closest('.photo-card-preview')&&all.findIndex(x=>(x.currentSrc||x.src)===(el.currentSrc||el.src))===i).slice(0,3).map(el=>({url:el.currentSrc||el.src,caption:(el.closest('figure')?.querySelector('figcaption,.caption')?.textContent||'').trim()}));
  if(!photos.length&&imgUrl)photos.push({url:imgUrl});
  const primaryPhoto=photos[0]?.url||imgUrl||'';
  const rendered=await window.BDPhotoCard.create({title,category,date:dateText,image:primaryPhoto,images:photos,logo:logoUrl});
  canvas.width=rendered.width;canvas.height=rendered.height;ctx.drawImage(rendered,0,0);
 })().catch(error=>console.warn('BD Barguna photo card:',error));
 const style=document.createElement('style');style.textContent=`
@page{size:A4 portrait;margin:12mm 13mm 14mm}
.bd-auto-print-masthead{display:none}
@media print{
 html,body{background:#fff!important;color:#111!important;font-family:"Noto Serif Bengali","Noto Sans Bengali",serif!important}
 body{font-size:10pt!important;line-height:1.55!important}
 .bd-auto-print-masthead{display:block!important;text-align:center!important;margin:0 0 5mm!important;padding:0 0 3mm!important;border-bottom:4px double #111!important;color:#111!important;break-inside:avoid!important}
 .bd-auto-print-masthead .line{display:flex;justify-content:space-between;align-items:center;font-size:8pt;border-bottom:1px solid #333;padding-bottom:2mm}
 .bd-auto-print-masthead .brand{display:flex;align-items:center;justify-content:center;gap:3mm;font-family:Georgia,"Noto Serif Bengali",serif;font-size:30pt;font-weight:900;letter-spacing:1.6px;margin:2mm 0;line-height:1.12;color:#142d4e;text-shadow:0 .35mm 0 #d8dce3}.bd-auto-print-masthead .brand-main{color:#142d4e}.bd-auto-print-masthead .brand-accent{color:#b5122b;border-left:1px solid #b5122b;padding-left:3mm}.bd-auto-print-masthead .tag{font-size:9pt;font-weight:700;letter-spacing:1.2px;color:#8f172b}
 .bd-auto-print-masthead img{width:17mm;height:17mm;object-fit:contain}
 .bd-auto-print-masthead .tag{font-size:9pt;font-weight:700;letter-spacing:1px}
 .bd-auto-actions,.bd-auto-card,.comments,.back,.top,.article-nav,.article-head,.share-row,.article-tags{display:none!important}
 main,.wrap{width:100%!important;max-width:none!important;margin:0!important;padding:0!important}
 .article{display:block!important;background:#fff!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:0!important}
 .article>.category{display:block!important;text-align:center!important;color:#222!important;font-size:9pt!important;font-weight:800!important;margin:0 0 2mm!important}
 .article .title{font-size:25pt!important;line-height:1.28!important;font-weight:900!important;text-align:center!important;color:#111!important;margin:1mm 0 3mm!important;padding:0 3mm 3mm!important;border-bottom:1px solid #555!important;break-after:avoid!important}
 .byline{justify-content:center!important;font-size:8pt!important;color:#333!important;margin:2mm 0!important}
 .author-dot{display:none!important}
 .meta{text-align:center!important;color:#444!important;font-size:8pt!important;margin:0 0 3mm!important}
 .photo{display:block!important;width:auto!important;max-width:100%!important;height:auto!important;max-height:105mm!important;object-fit:contain!important;border-radius:0!important;margin:3mm auto 4mm!important;break-inside:avoid!important}
 .body{font-size:10pt!important;line-height:1.65!important;color:#111!important;text-align:justify!important;column-count:3!important;column-gap:6mm!important;column-rule:1px solid #bbb!important;white-space:normal!important;overflow-wrap:break-word!important}
 .body p{margin:0 0 3mm!important;break-inside:avoid-column!important;text-indent:1.5em!important}
 .article:after{content:"Barguna Voice • সত্যের সন্ধানে, মানুষের পাশে";display:block!important;text-align:center!important;font-size:8pt!important;border-top:1px solid #777!important;margin-top:5mm!important;padding-top:2mm!important;color:#333!important}
}
`;

 document.head.appendChild(style);
 const mast=document.createElement('div');mast.className='bd-auto-print-masthead';
 const line=document.createElement('div');line.className='line';
 const left=document.createElement('span');left.textContent='জাতীয় অনলাইন সংবাদপত্র';
 const mid=document.createElement('span');mid.textContent='বরগুনা • বাংলাদেশ';
 const right=document.createElement('span');right.textContent=dateText;
 line.append(left,mid,right);
 const brand=document.createElement('div');brand.className='brand';
 const logoPrint=document.createElement('img');logoPrint.src=logoUrl;logoPrint.alt='Barguna Voice';
 const name=document.createElement('span');name.innerHTML='<span class="brand-main">BARGUNA</span><span class="brand-accent">VOICE</span>';brand.append(logoPrint,name);
 const tag=document.createElement('div');tag.className='tag';tag.textContent='সত্যের সন্ধানে, মানুষের পাশে।';
 mast.append(line,brand,tag);root.insertBefore(mast,root.firstChild);
 const old=root.querySelector('.buttons');if(old)old.remove();
 const bar=document.createElement('div');bar.className='bd-auto-actions';bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:18px 0';
 function btn(label,color,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='border:0;border-radius:7px;padding:11px 15px;color:white;background:'+color+';font-weight:700;cursor:pointer';b.addEventListener('click',fn);bar.appendChild(b);}
 async function download(){await ready;const save=url=>{const a=document.createElement('a');a.href=url;a.download='BD-Barguna-News-PhotoCard.png';a.style.display='none';document.body.appendChild(a);a.click();a.remove();};if(canvas.toBlob)canvas.toBlob(blob=>{if(!blob){save(canvas.toDataURL('image/png'));return;}const url=URL.createObjectURL(blob);save(url);setTimeout(()=>URL.revokeObjectURL(url),10000);},'image/png');else save(canvas.toDataURL('image/png'));}
 async function copyText(){const value=[title,category,dateText,(article?.textContent||'').trim(),'সংবাদের লিংক: '+location.href].filter(Boolean).join('\n\n');try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);else{const field=document.createElement('textarea');field.value=value;field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.focus();field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw Error('কপি করা যায়নি');}alert('সম্পূর্ণ নিউজ কপি হয়েছে।');}catch(e){window.prompt('নিউজটি কপি করুন:',value);}}
 btn('🖼️ ফটোকার্ড ডাউনলোড','#087b42',async()=>{if(window.BDPhotoCard?.download){await window.BDPhotoCard.download({title,category,date:dateText,image:imgUrl,url:location.href});}else{await download();}});
 btn('📋 সম্পূর্ণ নিউজ কপি','#334155',copyText);
 btn('🖨️ ফটোকার্ড প্রিন্ট','#475569',async()=>{const w=window.open('','_blank');if(!w){alert('প্রিন্ট করার জন্য পপ-আপ অনুমতি দিন।');return;}try{await ready;w.document.open();w.document.write('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Barguna Voice ফটোকার্ড</title></head><body style="margin:0;text-align:center"><img style="width:100%;max-width:900px;height:auto" src="'+canvas.toDataURL('image/png')+'" onload="window.print()"></body></html>');w.document.close();}catch(e){w.close();alert('ফটোকার্ড প্রিন্ট করা যায়নি: '+e.message);}});
 btn('🖨️ সংবাদ প্রিন্ট','#475569',()=>window.print());
 btn('🔗 কপি লিংক','#334155',async()=>{try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(location.href);else throw Error();alert('নিউজের লিংক কপি হয়েছে');}catch(e){window.prompt('নিউজের লিংক কপি করুন:',location.href);}});
 btn('Facebook শেয়ার','#1877f2',()=>window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(location.href),'_blank','noopener'));
 btn('WhatsApp শেয়ার','#128c4a',()=>window.open('https://wa.me/?text='+encodeURIComponent(document.title+' '+location.href),'_blank','noopener'));
 root.appendChild(bar);
}
function boot(){
 start();
 const article=document.getElementById('article');
 if(article){
  const observer=new MutationObserver(()=>{
   if(article.querySelector('.title')){
    observer.disconnect();
    start();
   }
  });
  observer.observe(article,{childList:true,subtree:true});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();