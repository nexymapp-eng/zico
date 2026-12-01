/* ===== extra10: level-based path, 8 units, Duolingo-style lessons, no "Discover" on home ===== */
discover=function(){return ""};
(function(){
 const mk=(n,en,c,lv,w,s,f)=>({n,en,c,lv,w,s,f});
 const add=[
 [2,mk("التسوق","Shopping","#e0a000","A2",[["price","سعر"],["cheap","رخيص"],["expensive","غالي"],["shop","محل"],["size","مقاس"],["pay","يدفع"],["discount","خصم"],["receipt","إيصال"]],["How much is this shirt","It is too expensive for me","Can I pay by card"],[["What is the ___ of this bag?",["price","size","shop"],"price"],["This is too ___ , I want a cheaper one.",["expensive","cheap","receipt"],"expensive"],["Can I get a ___ ?",["discount","shop","size"],"discount"]])],
 [5,mk("الصحة","Health","#d8404e","B1",[["doctor","دكتور"],["medicine","دواء"],["headache","صداع"],["fever","حمى"],["pain","ألم"],["healthy","صحي"],["rest","راحة"],["appointment","ميعاد"]],["I have a terrible headache","You should take some rest","I need an appointment with the doctor"],[["I have a ___ and I feel hot.",["fever","office","ticket"],"fever"],["Take this ___ twice a day.",["medicine","passport","rice"],"medicine"],["You need more ___ .",["rest","pain","name"],"rest"]])],
 [6,mk("التكنولوجيا","Technology","#1b78a6","B2",[["password","كلمة السر"],["download","ينزّل"],["update","تحديث"],["battery","بطارية"],["screen","شاشة"],["network","شبكة"],["device","جهاز"],["software","برنامج"]],["My battery is almost dead","Please update the software","The network is very slow today"],[["I forgot my ___ .",["password","battery","screen"],"password"],["Please ___ the new app.",["download","busy","team"],"download"],["The ___ is cracked.",["screen","network","software"],"screen"]])],
 [7,mk("الآراء","Opinions","#3a8f5a","B2",[["agree","أوافق"],["opinion","رأي"],["however","ومع ذلك"],["improve","يحسّن"],["solution","حل"],["benefit","فائدة"],["challenge","تحدي"],["decision","قرار"]],["In my opinion it is a good idea","I completely agree with you","We need to find a better solution"],[["I ___ with your idea.",["agree","benefit","decision"],"agree"],["It was a difficult ___ .",["decision","agree","however"],"decision"],["Exercise has many health ___ .",["benefits","opinion","solution"],"benefits"]])]];
 if(UNITS.length===4){
  const lv=["A1","A1","A2","B1"];UNITS.forEach((U,i)=>U.lv=lv[i]);
  add.forEach(([i,u])=>UNITS.splice(Math.min(i,UNITS.length),0,u));
  const p=prog();p.path=p.path||{};if(!p.pathV2){const o=p.path,n={};Object.keys(o).forEach(k=>{const [u,l]=k.split("_");const nu=+u>=3?+u+2:+u>=2?+u+1:+u;n[nu+"_"+l]=o[k]});p.path=n;p.pathV2=1;save(p)}
 }
})();
const EMO={hello:"👋",goodbye:"🙋",please:"🙏","thank you":"💐",sorry:"😔",welcome:"🤗",friend:"🧑‍🤝‍🧑",name:"🏷️",bread:"🍞",water:"💧",rice:"🍚",chicken:"🍗",apple:"🍎",coffee:"☕",hungry:"😋",delicious:"😍",ticket:"🎫",airport:"🛫",hotel:"🏨",passport:"🛂",map:"🗺️",train:"🚆",left:"⬅️",right:"➡️",job:"💼",boss:"👔",meeting:"👥",salary:"💵",email:"📧",office:"🏢",team:"🤝",busy:"⏳",price:"🏷️",cheap:"🪙",expensive:"💎",shop:"🏪",size:"📏",pay:"💳",discount:"％",receipt:"🧾",doctor:"👨‍⚕️",medicine:"💊",headache:"🤕",fever:"🌡️",pain:"⚡",healthy:"🥗",rest:"🛌",appointment:"📅",password:"🔑",download:"⬇️",update:"🔄",battery:"🔋",screen:"📱",network:"📶",device:"💻",software:"🧩",agree:"👍",opinion:"💭",however:"↔️",improve:"📈",solution:"💡",benefit:"🎁",challenge:"🧗",decision:"⚖️"};
const SYM=["pencil","layers","bulb","bubbles","target","mic","headset","wave","flag","puzzle","gift","clock","rocket","megaphone","compass","shield","sparkle","medal","cap","pin"];
const symOf=(w,k)=>EMO[String(w).toLowerCase()]||"";
const svgI=(n)=>(typeof I3!=="undefined"&&I3[n])||"";
/* ---- path: level badges, node symbols, mascot on the next lesson ---- */
vPath=function(){
 const p=prog(),ul=userLv(),nl=(()=>{for(let a=0;a<UNITS.length;a++)for(let b=0;b<3;b++)if(unlocked(a,b)&&!(stars(a,b)>0))return[a,b];return null})();let h="";
 h+=ul?`<div class="lvbanner"><span class="lvpill">${ul}</span><div><b>الدروس مفتوحة حسب مستواك</b><div class="small">كل وحدات ${ul} وأقل مفتوحة. الأعلى بتفتح بالتدريج.</div></div><button class="btn alt sm" onclick="go('level')">غيّر</button></div>`
  :`<div class="lvbanner warn"><span class="lvpill">؟</span><div><b>حدد مستواك</b><div class="small">اعمل اختبار 12 سؤال وهنفتحلك الدروس المناسبة.</div></div><button class="btn sm" onclick="go('level')">ابدأ</button></div>`;
 const NI=["bulb","headset","trophy"];
 UNITS.forEach((U,u)=>{
  const done=[0,1,2].reduce((a,l)=>a+(stars(u,l)>0?1:0),0),open=unlocked(u,0)||done>0;
  h+=`<div class="unit u3" style="background:linear-gradient(135deg,${U.c},${U.c}cc)"><div class="uico">${svgI(["rocket","flag","gift","compass","cap","medal","puzzle","shield"][u%8])}</div><div style="flex:1"><b>الوحدة ${u+1}: ${U.n}</b><div class="mini" style="opacity:.92">${U.en} · <span class="lvtag">${U.lv||""}</span></div></div><div class="mini">${done}/3</div></div>`;
  [0,1,2].forEach(l=>{const s=stars(u,l),ok=unlocked(u,l);const off=[0,50,0][l]*(document.dir==="rtl"?-1:1);const cur=nl&&nl[0]===u&&nl[1]===l;
   const icn=ok?(s?svgI("badge")||l+1:svgI(NI[l])||l+1):I.lock;
   h+=`<div class="lnode ${cur?"cur":""}" style="transform:translateX(${off}px)">${cur?`<div class="startb">ابدأ<i></i></div>`:""}<div class="lwrap">${cur?`<span class="pulse"></span>`:""}<button class="lbtn sym ${s?"done":ok?"":"lock"}" ${ok?`onclick="curL=[${u},${l}];render()"`:""} aria-label="${LN[l]}"><span class="lsv">${icn}</span></button>${cur?`<span class="zmini">${fox("hi",56)}</span>`:""}</div><div class="small mini" style="margin-top:4px">${LN[l]}</div><div class="stars">${[1,2,3].map(k=>I.starB(k<=s)).join("")}</div></div>`});
 });
 return h};
/* ---- lesson player (animated, symbols, combo, feedback sheet) ---- */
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
 const draw=()=>{
  clean();
  if(i>=ex.length){finish(false);return}
  const e=ex[i];
  if(e.t==="c"){
   const qPose=(e,i)=>e.say?"listen":/^[\u0600-\u06FF]/.test(String(e.a))?"book":/___/.test(e.q)?"write":["ponder","think","search","idea"][i%4];
   const wd=e.say||(e.a&&/^[a-z ]+$/i.test(e.a)?e.a:"");const emo=symOf(wd);
   const sym=emo?`<div class="qsym">${emo}</div>`:`<div class="qsym ic2">${svgI(SYM[(u*5+i*3)%SYM.length])}</div>`;
   shell(`${head()}<div class="card qcard" key="${i}"><div class="qtop">${fox(qPose(e,i),104)}${sym}</div><p class="en" style="font-size:1.25rem;text-align:center">${e.q}</p>${e.o.map((o,k)=>`<button class="opt big3" style="--i:${k}"><span class="ol">${"ABC"[k]}</span><span class="ot">${o}</span></button>`).join("")}</div>`);
   if(e.say)speak(e.say,.8);
   $("#ex").onclick=exit;let done=0;
   document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(done)return;done=1;const ok=b.querySelector(".ot").textContent===e.a;hit(ok);b.classList.add(ok?"ok":"no");
    if(!ok){const P=prog();P.mistakes=P.mistakes||[];if(!P.mistakes.find(m=>m.q===e.q)){P.mistakes.push({q:e.q,a:e.a,o:e.o});P.mistakes=P.mistakes.slice(-40);save(P)}document.querySelectorAll(".opt").forEach(x=>{if(x.querySelector(".ot").textContent===e.a)x.classList.add("ok")});const hh=document.querySelector(".hh");if(hh)hh.classList.add("hit")}
    document.querySelectorAll(".opt").forEach(x=>x.disabled=true);
    const bar=document.querySelector(".lbar i");if(bar)bar.style.width=((i+1)/ex.length*100)+"%";
    sheet(ok,ok?"كمّل بنفس الحماس":"الصح: <span dir=ltr>"+e.a+"</span>",next)})}
  else{
   const ws=e.s.split(" ");let pool=shuffle(ws.map((w,k)=>({w,k}))),ans=[];
   const d2=()=>{shell(`${head()}<div class="card qcard"><div class="qtop">${fox("ponder",104)}<div class="qsym ic2">${svgI("bubbles")}</div></div><p class="small" dir="rtl" style="text-align:center">رتّب الكلمات علشان تعمل الجملة.</p><p style="text-align:center"><button class="btn alt sm" onclick="speak('${e.s}',.8)">${I.spk} اسمع الجملة</button></p><div class="en slot">${ans.map((x,j)=>`<button class="chip on pop" data-a="${j}">${x.w}</button>`).join(" ")}</div><div class="chips en" style="direction:ltr;justify-content:center">${pool.map((x,j)=>`<button class="chip wchip" data-p="${j}">${x.w}</button>`).join("")}</div><p><button class="btn" id="ck" style="width:100%" ${pool.length?"disabled":""}>تحقق</button></p></div>`);
    $("#ex").onclick=exit;
    document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ans.push(pool.splice(+b.dataset.p,1)[0]);d2()});
    document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{pool.push(ans.splice(+b.dataset.a,1)[0]);d2()});
    $("#ck").onclick=()=>{const ok=ans.map(x=>x.w).join(" ")===e.s;hit(ok);$("#ck").disabled=true;
     const bar=document.querySelector(".lbar i");if(bar)bar.style.width=((i+1)/ex.length*100)+"%";
     sheet(ok,ok?"جملة سليمة":"الصح: <span dir=ltr>"+e.s+"</span>",next)}};d2()}};
 draw()};
/* old entry points for things removed from Home live in Me */
const _r10=render;
render=function(){_r10();
 const app=document.getElementById("app");if(!app||scr||document.getElementById("me10"))return;
 if(tab==="me")app.insertAdjacentHTML("beforeend",`<div id="me10">${T("o",IC.chart||I.target,"ظبّط خطتك","هدفك ومستواك وتذكيرك اليومي","onboard")}${T("",IC.users,"سجّل حسابك","احفظ تقدمك على كل أجهزتك","auth","up")}${T("y",I.bulb||IC.chart,"درس مخصوص ليك","تمرين من أخطائك الأخيرة","mfy")}</div>`)};
