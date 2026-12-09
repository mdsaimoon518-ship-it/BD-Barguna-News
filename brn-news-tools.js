(()=> {
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function scan(){
  document.querySelectorAll('#newsCards .news-card,#moreNews .list-story,#specialNewsCards .news-card').forEach(card=>{
   const host=card.querySelector('.card-body')||card.querySelector('div[style*="flex:1"]')||card;
   if(!host||host.querySelector('.brn-news-tools'))return;
   const heading=card.querySelector('h3');if(!heading)return;
   const title=heading.textContent.trim(),summary=card.querySelector('.card-body p, p')?.textContent.trim()||'';
   const category=card.querySelector('.category')?.textContent.trim()||'সংবাদ';
   const date=card.querySelector('.meta')?.textContent.trim().replace(/^প্রকাশের তারিখ:\s*/,'')||'';
   const image=card.querySelector('.card-image img,.mini img')?.getAttribute('src')||'';
   const link=card.querySelector('h3 a,.readmore')?.href||location.href;
   const row=document.createElement('div');row.className='brn-news-tools';
   let photo=card.querySelector('.download-card-btn');if(photo)photo.remove();else{photo=document.createElement('button');photo.type='button';photo.className='download-card-btn';photo.textContent='ফটো কার্ড ডাউনলোড';}
   Object.assign(photo.dataset,{cardImage:image,cardTitle:title,cardCategory:category,cardDate:date,cardUrl:link});row.appendChild(photo);
   const print=document.createElement('button');print.type='button';print.textContent='🖨 প্রিন্ট নিউজ';print.className='brn-print-news';
   const copy=document.createElement('button');copy.type='button';copy.textContent='📋 কপি নিউজ';copy.className='brn-copy-news';row.append(print,copy);host.appendChild(row);
   Object.assign(row.dataset,{title,summary,category,date,url:link,image});
  });
 }
 const start=()=>{scan();const targets=['newsCards','moreNews','specialNewsCards'].map(id=>document.getElementById(id)).filter(Boolean);if(targets.length){const observer=new MutationObserver(scan);targets.forEach(el=>observer.observe(el,{childList:true,subtree:true}));}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 document.addEventListener('click',async e=>{
  const print=e.target.closest('.brn-print-news');
  if(print){const d=print.closest('.brn-news-tools')?.dataset;if(!d)return;const w=window.open('','_blank','width=850,height=700');if(!w){alert('প্রিন্ট উইন্ডো খুলতে পারেনি। ব্রাউজারের পপ-আপ অনুমতি দিন।');return;}w.document.open();w.document.write('<!doctype html><html lang="bn"><meta charset="utf-8"><title>'+esc(d.title)+'</title><style>body{font-family:Arial,"Noto Sans Bengali",sans-serif;max-width:760px;margin:35px auto;padding:0 20px;line-height:1.8;color:#17212b}h1{font-size:26px;line-height:1.5}.meta{color:#667085;font-size:13px;border-bottom:1px solid #ddd;padding-bottom:12px}img{max-width:100%;height:auto}footer{margin-top:30px;border-top:1px solid #ddd;padding-top:12px;font-size:13px;color:#555}</style><h1>'+esc(d.title)+'</h1><div class="meta">'+esc(d.category)+' · '+esc(d.date)+'</div>'+(d.image?'<p><img src="'+esc(d.image)+'"></p>':'')+'<p>'+esc(d.summary).replace(/\n/g,'<br>')+'</p><footer>BD Barguna News<br>প্রকাশক / সম্পাদক: মোঃ সাইমুন মিয়া<br>সূত্র: '+esc(d.url)+'</footer><script>window.onload=()=>window.print()<\/script></html>');w.document.close();return;}
  const copy=e.target.closest('.brn-copy-news');if(copy){const d=copy.closest('.brn-news-tools')?.dataset;if(!d)return;const value=[d.title,d.category,d.date,d.summary,'BD Barguna News',d.url].filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(value);copy.textContent='✓ কপি হয়েছে';}catch(err){const t=document.createElement('textarea');t.value=value;document.body.appendChild(t);t.select();try{document.execCommand('copy');copy.textContent='✓ কপি হয়েছে';}catch(e2){alert('কপি করা যায়নি।');}t.remove();}setTimeout(()=>copy.textContent='📋 কপি নিউজ',1800);}
 });
})();