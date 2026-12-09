/* Independent fallback: keep published stories visible if the main homepage renderer fails. */
(function(){
 'use strict';
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rootPath=location.pathname.endsWith('/')?location.pathname:location.pathname.replace(/[^/]*$/,'');
 function render(items){
  const root=document.getElementById('newsCards');
  if(!root||root.querySelector('.news-card'))return;
  const list=Array.isArray(items)?items.filter(x=>x&&x.title):[];
  if(!list.length){root.innerHTML='<div class="empty"><strong>এই মুহূর্তে সংবাদ দেখানো যাচ্ছে না।</strong>ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</div>';return;}
  const count=document.getElementById('newsCount');
  const heading=document.getElementById('newsHeading');
  if(count)count.textContent=list.length+'টি সংবাদ';
  if(heading)heading.textContent='সর্বশেষ সংবাদ';
  root.innerHTML=list.slice(0,18).map((n,i)=>{
   const img=String(n.image||n.imageUrl||'');
   const image=/^(https?:\/\/|images\/)/i.test(img)?img:'images/news-placeholder.svg';
   const summary=String(n.summary||n.details||n.body||'').replace(/\s+/g,' ').trim().slice(0,180);
   const date=n.date||n.publishedAt||'';
   return '<article class="news-card"><div class="card-image"><img loading="lazy" src="'+esc(image)+'" alt="'+esc(n.title)+'" onerror="this.onerror=null;this.src=\'images/news-placeholder.svg\'"></div><div class="card-body"><span class="category">'+esc(n.category||'সংবাদ')+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(summary)+(summary.length>=180?'…':'')+'</p><div class="meta">'+esc(date)+'</div><a class="readmore" href="news.html?slug='+encodeURIComponent(n.slug||n.title||'')+'&index='+i+'">বিস্তারিত পড়ুন →</a></div></article>';
  }).join('');
 }
 async function recover(){
  const root=document.getElementById('newsCards');
  if(!root||root.querySelector('.news-card'))return;
  try{
   const response=await fetch(rootPath+'news.json?recovery='+Date.now(),{cache:'no-store'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const items=await response.json();
   render(items);
  }catch(error){
   if(root&&!root.querySelector('.news-card'))root.innerHTML='<div class="empty"><strong>সংবাদ লোড করা যায়নি।</strong>পেজ রিফ্রেশ করুন অথবা কিছুক্ষণ পর আবার চেষ্টা করুন।</div>';
   console.error('BD Barguna News recovery:',error);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(recover,5000),{once:true});
 else setTimeout(recover,5000);
})();
