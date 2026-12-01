/* ===== extra13: fully interactive lesson questions, each type with its own image, motion and feedback ===== */
const IMG13=window.IMGD||{};
const pimg=(w,s)=>IMG13[w]?`<img class="pimg" src="${IMG13[w]}" alt="${w}" width="${s}" height="${s}">`:fox("think",s);
const flyTo=(src,dst,cb)=>{try{const a=src.getBoundingClientRect(),b=dst.getBoundingClientRect();const c=src.cloneNode(true);c.style.cssText=`position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;margin:0;z-index:90;pointer-events:none;transition:transform .32s cubic-bezier(.3,1.2,.5,1),opacity .32s`;document.body.appendChild(c);src.style.visibility="hidden";requestAnimationFrame(()=>{c.style.transform=`translate(${b.left-a.left+6}px,${b.top-a.top+4}px) scale(.96)`});setTimeout(()=>{c.remove();cb()},320)}catch(e){cb()}};
const shuf13=a=>shuffle(a.slice());
lessonEx=function(u,l){
 const U=UNITS[u],W=U.w;const oth=(i,n)=>shuf13(W.map((x,j)=>j).filter(j=>j!==i)).slice(0,n);
 const see=i=>({t:"see",i,o:shuf13([i,...oth(i,2)])});
 const pic=i=>({t:"pic",i,o:shuf13([i,...oth(i,3)])});
 const lis=i=>({t:"listen",i,o:shuf13([i,...oth(i,2)])});
 const a2e=i=>({t:"a2e",i,o:shuf13([i,...oth(i,2)])});
 const spl=i=>({t:"spell",i});const spk=i=>({t:"speak",i});
 const mat=r=>({t:"match",r:shuf13(r)});
 const gap=f=>({t:"gap",f});const ord=s=>({t:"order",s});
 if(l<2){const r=[0,1,2,3].map(x=>x+l*4);return [see(r[0]),pic(r[1]),lis(r[2]),mat(r),spl(r[3]),a2e(r[0]),gap(U.f[l%U.f.length]),spk(r[1]),lis(r[3]),spl(r[0])]}
 const ix=shuf13([0,1,2,3,4,5,6,7]);
 return [see(ix[0]),mat(ix.slice(0,4)),gap(U.f[0]),ord(U.s[0]),lis(ix[4]),gap(U.f[1]||U.f[0]),ord(U.s[1]||U.s[0]),spl(ix[5]),gap(U.f[2]||U.f[0]),ord(U.s[2]||U.s[0]),spk(ix[6])]
};
lessonView=function(){
 const [u,l]=curL,U=UNITS[u],ex=lessonEx(u,l);let i=0,hearts=3,mist=0,combo=0,best=0;
 const exit=()=>{curL=null;try{speechSynthesis.cancel()}catch(e){}render()};
 const head=()=>`<div class="lhead"><button class="xbtn" id="ex" aria-label="خروج">✕</button><div class="lbar"><i style="width:${i/ex.length*100}%"></i><b></b></div><div class="hearts hh ${hearts<3?"hit":""}">${I.heart}<span>${hearts}</span></div></div>${combo>=2?`<div class="combo" key="${combo}">${fox("streak",34)} ${combo} صح ورا بعض</div>`:""}`;
 const OKP=["cheer","thumbs","clap","party","cool","laugh","salute","wave","trophy"],NOP=["sad","oops","confused","wow","ponder"];
 const rewardTxt=st=>st===3?"ممتاز!":st===2?"كويس جدًا":"كمّل وهتتحسن";
 const finish=(failed)=>{
  if(failed){shell(`${head()}<div class="endcard">${say("sad","خلصت القلوب. حاول تاني، وأنا معاك.",110)}<button class="btn or big" id="rt">حاول تاني</button> <button class="btn alt" id="ex2">رجوع</button></div>`);$("#ex").onclick=exit;$("#ex2").onclick=exit;$("#rt").onclick=()=>lessonView();return}
  const st=mist===0?3:mist<=2?2:1;const p=prog();p.path=p.path||{};const k=u+"_"+l;p.path[k]=Math.max(p.path[k]||0,st);save(p);pts(10);dq("lesson");const g=st*2+(st===3?3:0);gain(g);confetti();beep(true);
  shell(`<div class="endcard win"><div class="rays"></div>${say(st===3?"trophy":st===2?"party":"salute","برافو! خلصت الدرس",120)}<div class="bigstars">${[1,2,3].map(k=>`<span class="bs ${k<=st?"on":""}" style="--d:${k*.28}s">${I.starB(k<=st)}</span>`).join("")}</div><h2 class="rt">${rewardTxt(st)}</h2><div class="chips3"><div class="rc a"><b>+10</b><span>نقاط</span></div><div class="rc b"><b>+${g}</b><span>جواهر</span></div><div class="rc c"><b>${best}</b><span>أطول سلسلة</span></div></div><button class="btn or big" id="nx" style="width:100%">كمّل</button></div>`);$("#nx").onclick=exit};
 const sheet=(ok,txt,onNext)=>{
  const d=document.createElement("div");d.className="fbs "+(ok?"ok":"no");
  d.innerHTML=`<div class="fbi fx">${fox(ok?OKP[Math.floor(Math.random()*OKP.length)]:NOP[Math.floor(Math.random()*NOP.length)],64)}</div><div class="fbt"><b dir="rtl">${ok?["صح!","برافو!","ممتاز!","تمام كده!"][Math.floor(Math.random()*4)]:"مش بالظبط"}</b><div class="small" dir="rtl">${txt}</div></div><button class="btn ${ok?"":"rec"}" id="go">متابعة</button>`;
  document.body.appendChild(d);$("#go").onclick=()=>{d.remove();onNext()};const keep=exit;return d};
 const clean=()=>document.querySelectorAll(".fbs").forEach(x=>x.remove());
 const next=()=>{clean();if(hearts<=0)finish(true);else{i++;draw()}};
 const hit=(ok)=>{beep(ok);if(ok){combo++;best=Math.max(best,combo)}else{combo=0;hearts--;mist++}};
 const logMiss=(q,a,o)=>{const P=prog();P.mistakes=P.mistakes||[];if(!P.mistakes.find(m=>m.q===q)){P.mistakes.push({q,a,o});P.mistakes=P.mistakes.slice(-40);save(P)}};
 const prog13=()=>{const bar=document.querySelector(".lbar i");if(bar)bar.style.width=((i+1)/ex.length*100)+"%"};
 const hearthit=()=>{const hh=document.querySelector(".hh");if(hh)hh.classList.add("hit")};
 const done13=(ok,txt)=>{prog13();if(!ok)hearthit();sheet(ok,txt,next)};
 const frame=(title,stage,body,pose)=>shell(`${head()}<div class="card qcard q13" key="${i}"><div class="qlab">${title}</div><div class="stage13">${stage}</div>${body}</div>`);
 const W=U.w;
 const draw=()=>{
  clean();
  if(i>=ex.length){finish(false);return}
  const e=ex[i];let w=e.i!==undefined?W[e.i]:null;
  const bindX=()=>{const x=$("#ex");if(x)x.onclick=exit};
  const sayBtn=(t)=>`<button class="spkb" id="spk" aria-label="اسمع"><span class="ring r1"></span><span class="ring r2"></span>${I.spk}</button>`;
  /* 1. see: picture -> choose the English word */
  if(e.t==="see"){
   frame("إيه ده؟",`<div class="bigpic">${pimg(w[0],110)}</div>`,`<div class="wopts">${e.o.map((k,n)=>`<button class="wo" data-k="${k}" style="--i:${n}">${W[k][0]}</button>`).join("")}</div>`);bindX();
   document.querySelectorAll(".wo").forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=+b.dataset.k===e.i;speak(W[+b.dataset.k][0],.8);document.querySelectorAll(".wo").forEach(x=>{x.disabled=true;if(+x.dataset.k===e.i)x.classList.add("ok")});if(!ok)b.classList.add("no");hit(ok);if(!ok)logMiss(`What is this? ${w[0]}`,w[0],e.o.map(k=>W[k][0]));
    done13(ok,ok?`<span dir=ltr>${w[0]}</span> = ${w[1]}`:"الصح: <span dir=ltr>"+w[0]+"</span>")});return}
  /* 2. pic: English word -> choose the picture */
  if(e.t==="pic"){
   frame("اختار الصورة الصح",`<div class="wordbig en">${w[0]}</div><button class="btn alt sm" id="spk">${I.spk} اسمع</button>`,`<div class="pgrid">${e.o.map((k,n)=>`<button class="pt" data-k="${k}" style="--i:${n}">${pimg(W[k][0],72)}</button>`).join("")}</div>`);bindX();
   $("#spk").onclick=()=>speak(w[0],.8);speak(w[0],.8);
   document.querySelectorAll(".pt").forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=+b.dataset.k===e.i;document.querySelectorAll(".pt").forEach(x=>{x.disabled=true;if(+x.dataset.k===e.i)x.classList.add("ok")});if(!ok)b.classList.add("no");hit(ok);if(!ok)logMiss(`Which picture is "${w[0]}"?`,w[0],e.o.map(k=>W[k][0]));
    done13(ok,ok?`<span dir=ltr>${w[0]}</span> = ${w[1]}`:"ده <span dir=ltr>"+w[0]+"</span> يعني "+w[1])});return}
  /* 3. listen: hear it -> tap the picture */
  if(e.t==="listen"){
   frame("اسمع واختار الصورة",`<div class="lisbox">${sayBtn()}</div>`,`<div class="pgrid g3">${e.o.map((k,n)=>`<button class="pt" data-k="${k}" style="--i:${n}">${pimg(W[k][0],64)}</button>`).join("")}</div>`);bindX();
   const play=()=>{const b=$("#spk");b.classList.remove("on");void b.offsetWidth;b.classList.add("on");speak(w[0],.8)};$("#spk").onclick=play;setTimeout(play,350);
   document.querySelectorAll(".pt").forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=+b.dataset.k===e.i;document.querySelectorAll(".pt").forEach(x=>{x.disabled=true;if(+x.dataset.k===e.i)x.classList.add("ok")});if(!ok)b.classList.add("no");hit(ok);if(!ok)logMiss(`Listen and pick: ${w[0]}`,w[0],e.o.map(k=>W[k][0]));
    done13(ok,ok?`<span dir=ltr>${w[0]}</span> = ${w[1]}`:"الصح: <span dir=ltr>"+w[0]+"</span> ("+w[1]+")")});return}
  /* 4. a2e: Arabic meaning -> English word */
  if(e.t==="a2e"){
   frame("إيه الكلمة بالإنجليزي؟",`<div class="bigpic sm">${pimg(w[0],84)}</div><div class="wordbig" dir="rtl">${w[1]}</div>`,`<div class="wopts">${e.o.map((k,n)=>`<button class="wo" data-k="${k}" style="--i:${n}">${W[k][0]}</button>`).join("")}</div>`);bindX();
   document.querySelectorAll(".wo").forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=+b.dataset.k===e.i;speak(W[+b.dataset.k][0],.8);document.querySelectorAll(".wo").forEach(x=>{x.disabled=true;if(+x.dataset.k===e.i)x.classList.add("ok")});if(!ok)b.classList.add("no");hit(ok);if(!ok)logMiss(`${w[1]} = ?`,w[0],e.o.map(k=>W[k][0]));
    done13(ok,ok?"تمام":"الصح: <span dir=ltr>"+w[0]+"</span>")});return}
  /* 5. match: tap an English card then its Arabic meaning */
  if(e.t==="match"){
   const L=e.r,R=shuf13(e.r);let sel=null,left=L.length,wrong=false;
   frame("وصّل الكلمة بمعناها",`<div class="small" dir="rtl">اضغط كلمة وبعدين معناها</div>`,`<div class="mtch"><div class="mc1">${L.map((k,n)=>`<button class="mt" data-k="${k}" style="--i:${n}">${pimg(W[k][0],34)}<span class="en">${W[k][0]}</span></button>`).join("")}</div><div class="mc2">${R.map((k,n)=>`<button class="mt ar" data-k="${k}" style="--i:${n}"><span dir="rtl">${W[k][1]}</span></button>`).join("")}</div></div>`);bindX();
   const A=[...document.querySelectorAll(".mc1 .mt")],B=[...document.querySelectorAll(".mc2 .mt")];
   A.forEach(a=>a.onclick=()=>{if(a.classList.contains("fin"))return;A.forEach(x=>x.classList.remove("sel"));a.classList.add("sel");sel=a;speak(W[+a.dataset.k][0],.8)});
   B.forEach(b=>b.onclick=()=>{if(b.classList.contains("fin")||!sel)return;
    if(sel.dataset.k===b.dataset.k){const a=sel;sel=null;a.classList.remove("sel");a.classList.add("fin");b.classList.add("fin");beep(true);left--;if(!left){if(!wrong)hit(true);done13(!wrong,wrong?"خلصت. ركّز في الأزواج":"كل الأزواج صح")}}
    else{if(!wrong){wrong=true;hit(false);hearthit()}beep(false);const a=sel;a.classList.add("shk");b.classList.add("shk");setTimeout(()=>{a.classList.remove("shk");b.classList.remove("shk")},450);if(hearts<=0){done13(false,"القلوب خلصت");return}}});return}
  /* 6. spell: arrange the letters */
  if(e.t==="spell"){
   const word=w[0].replace(/\s+/g,""),letters=word.toLowerCase().split("");let pool=shuf13(letters.map((c,k)=>({c,k}))),ans=[];if(pool.map(x=>x.c).join("")===letters.join("")&&pool.length>2)pool=pool.reverse();
   const d3=()=>{frame("اكتب الكلمة بالحروف",`<div class="bigpic sm">${pimg(w[0],84)}</div><div class="wordbig" dir="rtl">${w[1]}</div>`,`<div class="slots">${letters.map((c,k)=>`<button class="ls ${ans[k]?"f":""}" data-a="${k}">${ans[k]?ans[k].c:""}</button>`).join("")}</div><div class="tiles">${pool.map((p,n)=>`<button class="lt" data-p="${n}" style="--i:${n}">${p.c}</button>`).join("")}</div><button class="btn or big" id="ck" ${ans.length===letters.length?"":"disabled"} style="width:100%;margin-top:14px">تأكيد</button>`);bindX();
    document.querySelectorAll(".lt").forEach(b=>b.onclick=()=>{if(ans.length>=letters.length)return;const n=+b.dataset.p;const dst=document.querySelectorAll(".ls")[ans.length];flyTo(b,dst,()=>{ans.push(pool.splice(n,1)[0]);d3()})});
    document.querySelectorAll(".ls.f").forEach(b=>b.onclick=()=>{const n=+b.dataset.a;pool.push(...ans.splice(n));d3()});
    $("#ck").onclick=()=>{const ok=ans.map(x=>x.c).join("")===letters.join("");hit(ok);$("#ck").disabled=true;document.querySelectorAll(".ls").forEach(s=>s.classList.add(ok?"ok":"no"));if(!ok)logMiss(`Spell: ${w[1]}`,w[0],[w[0]]);speak(w[0],.8);done13(ok,ok?`<span dir=ltr>${w[0]}</span>`:"الصح: <span dir=ltr>"+w[0]+"</span>")}};d3();return}
  /* 7. gap: fill the blank, the word flies into place */
  if(e.t==="gap"){
   const f=e.f,ans=f[2],opts=shuf13(f[1]);
   frame("كمّل الجملة",`<div class="bigpic sm">${pimg(String(ans).toLowerCase(),84)}</div>`,`<p class="gapq en">${f[0].replace("___",'<span class="gapslot" id="gs"></span>')}</p><div class="wopts row">${opts.map((o,n)=>`<button class="wo ch" data-o="${o}" style="--i:${n}">${o}</button>`).join("")}</div>`);bindX();
   document.querySelectorAll(".wo.ch").forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=b.dataset.o===ans;document.querySelectorAll(".wo.ch").forEach(x=>x.disabled=true);const gs=$("#gs");
    flyTo(b,gs,()=>{gs.textContent=b.dataset.o;gs.classList.add(ok?"ok":"no");if(!ok){document.querySelectorAll(".wo.ch").forEach(x=>{if(x.dataset.o===ans)x.classList.add("ok")});logMiss(f[0],ans,f[1])}hit(ok);speak(f[0].replace("___",ans),.85);done13(ok,ok?"جملة صح":"الصح: <span dir=ltr>"+ans+"</span>")})});return}
  /* 8. order: build the sentence */
  if(e.t==="order"){
   const ws=e.s.split(" ");let pool=shuf13(ws.map((x,k)=>({w:x,k}))),ans=[];
   const d4=()=>{frame("رتّب الجملة",`<div class="bigpic sm">${fox("ponder",84)}</div><button class="btn alt sm" id="spk">${I.spk} اسمع الجملة</button>`,`<div class="en slot13">${ans.map((a,n)=>`<button class="wchip pp13" data-a="${n}">${a.w}</button>`).join("")}</div><div class="en tiles wl13">${pool.map((p,n)=>`<button class="wchip wt" data-p="${n}" style="--i:${n}">${p.w}</button>`).join("")}</div><button class="btn or big" id="ck" ${pool.length?"disabled":""} style="width:100%;margin-top:14px">تأكيد</button>`);bindX();
    $("#spk").onclick=()=>speak(e.s,.8);
    document.querySelectorAll(".wt").forEach(b=>b.onclick=()=>{const n=+b.dataset.p;const dst=document.querySelector(".slot13");flyTo(b,dst,()=>{ans.push(pool.splice(n,1)[0]);d4()})});
    document.querySelectorAll(".slot13 .wchip").forEach(b=>b.onclick=()=>{const n=+b.dataset.a;pool.push(ans.splice(n,1)[0]);d4()});
    $("#ck").onclick=()=>{const ok=ans.map(x=>x.w).join(" ")===e.s;hit(ok);$("#ck").disabled=true;document.querySelector(".slot13").classList.add(ok?"ok":"no");if(!ok)logMiss("Order: "+e.s,e.s,[e.s]);speak(e.s,.8);done13(ok,ok?"جملة سليمة":"الصح: <span dir=ltr>"+e.s+"</span>")}};d4();return}
  /* 9. speak: say the word out loud */
  if(e.t==="speak"){
   const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   frame("قول الكلمة بصوتك",`<div class="bigpic">${pimg(w[0],96)}</div><div class="wordbig en">${w[0]}</div><div class="small" dir="rtl">${w[1]}</div>`,`<div class="micwrap"><button class="micb" id="mic" aria-label="ميكروفون"><span class="ring r1"></span><span class="ring r2"></span>${I.mic||""}</button><div class="small" id="mst" dir="rtl">${SR?"اضغط وقول الكلمة":"المايك مش متاح هنا. اسمع وكررها بصوتك وبعدين اضغط"}</div></div>${SR?'':'<button class="btn or big" id="said" style="width:100%;margin-top:12px">قلتها</button>'}<button class="btn alt sm" id="hear" style="margin-top:10px">${I.spk} اسمع النطق</button><button class="skip" id="skip">تخطّي</button>`);bindX();
   $("#hear").onclick=()=>speak(w[0],.8);setTimeout(()=>speak(w[0],.8),300);
   let fin=0;const end=(ok,txt)=>{if(fin)return;fin=1;hit(ok);done13(ok,txt)};
   $("#skip").onclick=()=>{if(fin)return;fin=1;prog13();next()};
   if(!SR){$("#said").onclick=()=>end(true,"برافو. كمّل تكرار")}
   else $("#mic").onclick=()=>{try{const r=new SR();r.lang="en-US";r.maxAlternatives=3;$("#mic").classList.add("rec");$("#mst").textContent="سامعك...";
    r.onresult=ev=>{const t=[...ev.results[0]].map(a=>a.transcript.toLowerCase()).join(" ");$("#mic").classList.remove("rec");end(t.includes(w[0].toLowerCase()),t.includes(w[0].toLowerCase())?"نطق ممتاز":"سمعتك قلت: <span dir=ltr>"+t.split(" ")[0]+"</span>. الصح <span dir=ltr>"+w[0]+"</span>")};
    r.onerror=()=>{$("#mic").classList.remove("rec");$("#mst").textContent="مقدرتش أسمعك. جرّب تاني أو تخطّى"};r.start()}catch(x){$("#mst").textContent="مقدرتش أشغّل المايك. تخطّى"}};return}
 };
 draw()};
