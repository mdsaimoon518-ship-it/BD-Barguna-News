/* BD Barguna News: reader features */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>String(n).replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[+d]);
const base=location.pathname.endsWith('/')?location.pathname:location.pathname.replace(/[^/]*$/,'');
let db=null;
try{
 if(window.firebase){
  if(!firebase.apps.length)firebase.initializeApp({apiKey:"AIzaSyAmAyhVJfCRs4AzW_Hs-MxI5ydJzvxRE74",authDomain:"bd-barguna-news.firebaseapp.com",databaseURL:"https://bd-barguna-news-default-rtdb.firebaseio.com",projectId:"bd-barguna-news",storageBucket:"bd-barguna-news.firebasestorage.app",messagingSenderId:"468693004369",appId:"1:468693004369:web:e07e7bb422ec286a53c870"});
  db=firebase.database();
 }
}catch(e){console.warn('Reader features Firebase unavailable',e);}
function initQuiz(){
 const q=$('readerQuiz'); if(!q)return;
 const question='আপনার মতে স্থানীয় সংবাদে কোন বিষয়টি বেশি গুরুত্ব পাওয়া উচিত?';
 const choices=['শিক্ষা ও স্বাস্থ্য','সড়ক ও যোগাযোগ','আইনশৃঙ্খলা','উন্নয়ন ও জনসেবা'];
 const key='bdbrn_quiz_2026_1';
 const saved=localStorage.getItem(key);
 q.innerHTML='<h3>'+question+'</h3><form id="readerQuizForm">'+choices.map((v,i)=>'<label class="brn-choice"><input type="radio" name="answer" value="'+i+'" '+(saved===String(i)?'checked':'')+' '+(saved!==null?'disabled':'')+'> '+v+'</label>').join('')+'<button class="brn-btn" type="submit" '+(saved!==null?'disabled':'')+'>উত্তর জমা দিন</button></form><p class="brn-note" id="quizStatus">'+(saved!==null?'আপনার উত্তর সংরক্ষিত হয়েছে।':'একটি উত্তর নির্বাচন করুন।')+'</p>';
 $('readerQuizForm').addEventListener('submit',e=>{e.preventDefault();const v=q.querySelector('input:checked');if(!v)return;localStorage.setItem(key,v.value);q.querySelectorAll('input,button').forEach(x=>x.disabled=true);$('quizStatus').textContent='ধন্যবাদ! আপনার উত্তর এই ডিভাইসে সংরক্ষিত হয়েছে।';});
}
function initOpinion(){
 const form=$('readerOpinionForm');if(!form)return;
 form.addEventListener('submit',async e=>{
  e.preventDefault();const name=$('opName').value.trim(),message=$('opMessage').value.trim(),status=$('opStatus'),btn=form.querySelector('button');
  if(!message)return;btn.disabled=true;status.textContent='মতামত জমা হচ্ছে…';
  try{if(!db)throw new Error('সার্ভার সংযোগ পাওয়া যায়নি');await db.ref('readerOpinions').push({name:name||'নাম প্রকাশে অনিচ্ছুক',message:message.slice(0,1000),createdAt:Date.now(),status:'pending'});form.reset();status.textContent='ধন্যবাদ। আপনার মতামত সম্পাদকীয় পর্যালোচনার জন্য জমা হয়েছে।';}
  catch(err){status.textContent='জমা হয়নি। Firebase Database Rules/সংযোগ পরীক্ষা করুন।';console.warn(err);}
  finally{btn.disabled=false;}
 });
}
async function initReporters(){
 const root=$('reporterDirectory');if(!root)return;
 try{const r=await fetch(base+'reporters.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const data=await r.json();const items=Array.isArray(data)?data.filter(x=>x&&x.name):[];if(!items.length)throw 0;
 root.innerHTML=items.map(x=>'<article class="brn-reporter">'+(x.photo?'<img src="'+esc(x.photo)+'" alt="'+esc(x.name)+'" loading="lazy">':'<div class="brn-avatar">📰</div>')+'<div><strong>'+esc(x.name)+'</strong><span>'+esc(x.role||'সাংবাদিক')+'</span><small>'+esc(x.area||'')+'</small></div></article>').join('');
 }catch(e){root.innerHTML='<p class="brn-note">সাংবাদিকদের তথ্য যুক্ত হলে এখানে ছবি, নাম, পদবি ও কর্মএলাকা দেখা যাবে।</p>';}
}
function initNotifications(){
 const btn=$('enableNewsAlerts'),status=$('alertStatus');if(!btn)return;
 if(!('Notification'in window)){btn.disabled=true;status.textContent='এই ব্রাউজারে নোটিফিকেশন সুবিধা নেই।';return;}
 if(Notification.permission==='granted'){btn.textContent='নোটিফিকেশন চালু আছে';status.textContent='নতুন সংবাদ প্রকাশ হলে এই পেজ খোলা থাকা অবস্থায় জানানো হবে।';}
 btn.addEventListener('click',async()=>{
  const permission=await Notification.requestPermission();
  if(permission==='granted'){btn.textContent='নোটিফিকেশন চালু আছে';status.textContent='নতুন সংবাদ প্রকাশ হলে এই পেজ খোলা থাকা অবস্থায় জানানো হবে।';}
  else status.textContent='নোটিফিকেশন অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।';
 });
 let latest='';
 async function check(){
  if(Notification.permission!=='granted'||document.hidden)return;
  try{const r=await fetch(base+'news.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)return;const data=await r.json();if(!Array.isArray(data)||!data.length)return;
   const first=data[0],id=String(first.id||first.url||first.title||'');if(!id)return;
   if(!latest){latest=id;return;}
   if(id!==latest){latest=id;new Notification('BD Barguna News',{body:String(first.title||'নতুন সংবাদ প্রকাশিত হয়েছে').slice(0,120),icon:base+'images/bd-barguna-logo.webp'});}
  }catch(e){}
 }
 check();setInterval(check,300000);
}
initQuiz();initOpinion();initReporters();initNotifications();
})();