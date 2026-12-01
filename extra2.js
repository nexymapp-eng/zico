/* ================= v4b: path, gems, quests, SRS, grammar, stories, sound ================= */
const css2=document.createElement("style");css2.textContent=`
.conf{position:fixed;top:-20px;width:10px;height:14px;z-index:99;border-radius:2px;animation:cf 2.4s linear forwards;pointer-events:none}
@keyframes cf{to{transform:translateY(110vh) rotate(720deg);opacity:.9}}
.unit{border-radius:22px;padding:12px 16px;color:#fff;margin:18px 0 6px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 5px 0 rgba(0,0,0,.18)}
.lnode{display:flex;flex-direction:column;align-items:center;margin:10px 0}
.lbtn{width:68px;height:68px;border-radius:50%;border:0;display:grid;place-items:center;color:#fff;cursor:pointer;font-weight:800;font-size:1.3rem;background:linear-gradient(180deg,#19b5aa,var(--teal2));box-shadow:0 6px 0 #095f5a;transition:.12s}
.lbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #095f5a}
.lbtn.done{background:linear-gradient(180deg,#ffa05a,var(--or2));box-shadow:0 6px 0 #b9500b}
.lbtn.lock{background:#c9d6d6;box-shadow:0 6px 0 #a5b4b4;cursor:default;color:#8a9b9b}
.lbtn svg{width:30px;height:30px;fill:currentColor}
.stars{display:flex;gap:2px;margin-top:4px}.stars svg{width:16px;height:16px}
.hearts{display:flex;gap:3px;color:#e8505b;align-items:center;font-weight:800}
.fb{border-radius:18px;padding:12px 14px;margin-top:12px}
.fb.ok{background:#d6f3ef;color:#0b6b64}.fb.no{background:#ffe3e5;color:#a8303a}
.quest{display:flex;align-items:center;gap:10px;padding:6px 0}
.mini{font-size:.8rem}
`;document.head.appendChild(css2);
I.gem='<svg class="ico" viewBox="0 0 24 24" style="color:#2bb5e6"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>';
I.lock='<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"/></svg>';
I.starB=(on)=>`<svg viewBox="0 0 24 24" style="fill:${on?"#ffc83d":"#d5dede"}"><path d="M12 2l3 6.5 7 .9-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.4l7-.9z"/></svg>`;
I.heart='<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>';
I.sound='<svg class="ico" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9z"/></svg>';

/* sound + confetti */
let _ac=null;
function beep(ok){if(store.get("mute",false))return;try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();const t=_ac.currentTime;(ok?[660,880]:[260,200]).forEach((f,k)=>{const o=_ac.createOscillator(),g=_ac.createGain();o.type=ok?"sine":"triangle";o.frequency.value=f;g.gain.setValueAtTime(.0001,t+k*.12);g.gain.exponentialRampToValueAtTime(.18,t+k*.12+.02);g.gain.exponentialRampToValueAtTime(.0001,t+k*.12+.2);o.connect(g);g.connect(_ac.destination);o.start(t+k*.12);o.stop(t+k*.12+.22)})}catch(e){}}
function confetti(){if(store.get("mute",false)&&0)return;const cols=["#ff8a3d","#0f9d94","#ffd66b","#e8505b","#3ed6c6"];for(let i=0;i<46;i++){const d=document.createElement("div");d.className="conf";d.style.left=Math.random()*100+"vw";d.style.background=cols[i%5];d.style.animationDelay=Math.random()*.6+"s";d.style.transform=`rotate(${Math.random()*360}deg)`;document.body.appendChild(d);setTimeout(()=>d.remove(),3200)}}

/* gems, streak freeze, quests */
function gain(n){const p=prog();p.gems=(p.gems||0)+n;save(p)}
function checkFreeze(){const p=prog();const d=new Set(p.days||[]);const f=k=>{const c=new Date();c.setDate(c.getDate()-k);return c.toISOString().slice(0,10)};
 if(!d.has(f(0))&&!d.has(f(1))&&d.has(f(2))&&(p.freeze||0)>0){p.days.push(f(1));p.freeze--;p.freezeUsed=(p.freezeUsed||0)+1;save(p)}}
function buyFreeze(){const p=prog();if((p.gems||0)>=20&&(p.freeze||0)<2){p.gems-=20;p.freeze=(p.freeze||0)+1;save(p);beep(true)}else alert_("محتاج 20 جوهرة (والحد الأقصى 2 درع)");render()}
const QUESTS=[["read","اقرا مقال وخلّص أسئلته"],["lesson","خلّص درس واحد"],["speak","جرّب تدريب نطق مرة"]];
function dq(k){const p=prog();p.dq=p.dq||{};const t=today();p.dq[t]=p.dq[t]||{};if(!p.dq[t][k]){p.dq[t][k]=1;p.gems=(p.gems||0)+3}save(p)}
const dqNow=()=>((prog().dq||{})[today()]||{});

/* shell with gems + mute */
function shell(inner){
 checkFreeze();const p=prog();
 $("#tabs").innerHTML=TABS.map(([k,l,ic])=>`<button class="${k===tab?"on":""}" onclick="go('${k}')">${ic}<span>${l}</span></button>`).join("");
 $("#app").innerHTML=`<div class="apphead"><button class="logo" onclick="toLanding()">${fox("hi",40)} زيكو</button><div class="stats"><div class="stat" title="أيام متتالية">${I.flame}${streak()}</div><div class="stat" title="جواهر">${I.gem}${p.gems||0}</div><div class="stat" title="نقاط اليوم">${I.bolt}${todayXp()}</div><button class="stat" onclick="store.set('mute',!store.get('mute',false));render()" style="cursor:pointer" aria-label="الصوت">${store.get("mute",false)?"🔇":"🔊"}</button></div></div>`+inner;
}

/* runQuiz with sound, mistakes log, review mode */
function runQuiz(sel,qs,done,opts){
 opts=opts||{};let i=0,s=0;const el=$(sel);
 const step=()=>{if(i>=qs.length){const full=s===qs.length;el.innerHTML=`${say(full?"cheer":s>=qs.length/2?"hi":"think",full?"ممتاز!":s>=qs.length/2?"كويس، كمّل.":"حاول تاني بعد المراجعة.",90)}<p class="bignum">${s}/${qs.length}</p><button class="btn" id="rq">إعادة</button>`;if(full)confetti();$("#rq").onclick=()=>{i=0;s=0;step()};done&&done(s);return}
  const q=qs[i];el.innerHTML=`<div class="bar"><i style="width:${i/qs.length*100}%"></i></div><p class="en"><b>${i+1}.</b> ${q.q}</p>`+q.o.map(o=>`<button class="opt">${o}</button>`).join("");
  el.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(el.dataset.l)return;el.dataset.l=1;const ok=b.textContent===q.a;beep(ok);if(ok)s++;b.classList.add(ok?"ok":"no");if(!ok)el.querySelectorAll(".opt").forEach(x=>{if(x.textContent===q.a)x.classList.add("ok")});
   const P=prog();P.mistakes=P.mistakes||[];if(!ok){if(!P.mistakes.find(m=>m.q===q.q))P.mistakes.push({q:q.q,a:q.a,o:q.o});P.mistakes=P.mistakes.slice(-40)}else if(opts.review){P.mistakes=P.mistakes.filter(m=>m.q!==q.q)}save(P);
   setTimeout(()=>{delete el.dataset.l;i++;step()},900)})};
 step();
}
function vMistakes(back){
 const m=prog().mistakes||[];
 if(!m.length){shell(back+`${say("cheer","مفيش أخطاء متسجلة. كمّل تدريب وهتظهر هنا الأسئلة اللي غلطت فيها.",100)}`);return}
 shell(back+`${say("think",`عندك ${m.length} سؤال غلطت فيهم. يلا نراجعهم.`,100)}<div class="card"><b>راجع أخطاءك</b><div id="qz"></div></div>`);
 runQuiz("#qz",shuffle(m).slice(0,10).map(x=>({q:x.q,a:x.a,o:shuffle(x.o)})),s=>{pts(s)},{review:true});
}

/* ---------- learning path ---------- */
const UNITS=[
{n:"التحيات",en:"Greetings",c:"#0f9d94",w:[["hello","مرحبا"],["goodbye","مع السلامة"],["please","من فضلك"],["thank you","شكرًا"],["sorry","آسف"],["welcome","أهلا بك"],["friend","صديق"],["name","اسم"]],s:["Nice to meet you","How are you today","My name is Sara"],f:[["Hello, my ___ is Omar.",["name","friend","please"],"name"],["I am ___ , I am late.",["sorry","welcome","goodbye"],"sorry"],["___ , can I have some water?",["Please","Sorry","Goodbye"],"Please"]]},
{n:"الأكل",en:"Food",c:"#ff8a3d",w:[["bread","خبز"],["water","ماء"],["rice","أرز"],["chicken","دجاج"],["apple","تفاحة"],["coffee","قهوة"],["hungry","جائع"],["delicious","لذيذ"]],s:["I would like some water","The chicken is delicious","I am very hungry"],f:[["I drink ___ every morning.",["coffee","hungry","apple"],"coffee"],["She eats ___ and chicken.",["rice","water","coffee"],"rice"],["I am ___ , let's eat.",["hungry","delicious","bread"],"hungry"]]},
{n:"السفر",en:"Travel",c:"#3b82c4",w:[["ticket","تذكرة"],["airport","مطار"],["hotel","فندق"],["passport","جواز سفر"],["map","خريطة"],["train","قطار"],["left","يسار"],["right","يمين"]],s:["Where is the airport","I need a ticket to Cairo","Turn left at the corner"],f:[["I need my ___ at the airport.",["passport","bread","hungry"],"passport"],["The ___ leaves at six o'clock.",["train","friend","name"],"train"],["Turn ___ at the hotel.",["left","please","sorry"],"left"]]},
{n:"الشغل",en:"Work",c:"#d9822b",w:[["job","وظيفة"],["boss","مدير"],["meeting","اجتماع"],["salary","راتب"],["email","بريد إلكتروني"],["office","مكتب"],["team","فريق"],["busy","مشغول"]],s:["I have a meeting at ten","My boss is very kind","I am busy today"],f:[["I work in a big ___ .",["office","apple","left"],"office"],["Please send me an ___ .",["email","salary","boss"],"email"],["We are a good ___ .",["team","meeting","busy"],"team"]]}];
const LN=["الكلمات 1","الكلمات 2","مراجعة"];
const stars=(u,l)=>((prog().path||{})[u+"_"+l]||0);
const LVS=["A1","A2","B1","B2","C1","C2"];
function userLv(){const p=prog(),m=String(p.level||"").match(/[ABC][12]/)||String((typeof ST!=="undefined"&&ST.onboarding&&ST.onboarding.lv)||"").match(/[ABC][12]/);return m?m[0]:null}
const unlocked=(u,l)=>{const ul=userLv();if(ul&&UNITS[u]&&UNITS[u].lv&&LVS.indexOf(UNITS[u].lv)<=LVS.indexOf(ul))return true;return l>0?stars(u,l-1)>0:(u===0||stars(u-1,2)>0)};
function lessonEx(u,l){
 const U=UNITS[u],W=U.w,out=[];const others=(k,i)=>shuffle(W.filter((x,j)=>j!==i)).slice(0,2).map(x=>x[k]);
 const tr=i=>({t:"c",q:`What does <b>"${W[i][0]}"</b> mean?`,a:W[i][1],o:shuffle([W[i][1],...others(1,i)]),say:W[i][0]});
 const rtr=i=>({t:"c",q:`<span dir="rtl">إيه معنى</span> <b dir="rtl">"${W[i][1]}"</b>`,a:W[i][0],o:shuffle([W[i][0],...others(0,i)])});
 const li=i=>({t:"c",q:`<button class="btn sm" onclick="speak('${W[i][0]}',.8)">${I.spk} اسمع</button> <span class="small" dir="rtl">اختار الكلمة</span>`,a:W[i][0],o:shuffle([W[i][0],...others(0,i)]),say:W[i][0]});
 if(l<2){const r=[0,1,2,3].map(x=>x+l*4);r.forEach(i=>out.push(tr(i)));shuffle(r).forEach(i=>out.push(li(i)));shuffle(r).slice(0,2).forEach(i=>out.push(rtr(i)))}
 else{shuffle([0,1,2,3,4,5,6,7]).slice(0,4).forEach((i,k)=>out.push(k%2?rtr(i):tr(i)));U.f.forEach(f=>out.push({t:"c",q:`<span class="en">${f[0]}</span>`,a:f[2],o:shuffle(f[1].slice())}));U.s.forEach(s=>out.push({t:"o",s}))}
 return out;
}
let curL=null;
function vPath(){
 const p=prog();let h="";
 UNITS.forEach((U,u)=>{h+=`<div class="unit" style="background:${U.c}"><div><b>الوحدة ${u+1}: ${U.n}</b><div class="mini" style="opacity:.9">${U.en}</div></div><div class="mini">${[0,1,2].reduce((a,l)=>a+(stars(u,l)>0?1:0),0)}/3</div></div>`;
  [0,1,2].forEach(l=>{const s=stars(u,l),ok=unlocked(u,l);const off=[0,46,0][l]*(document.dir==="rtl"?-1:1);
   h+=`<div class="lnode" style="transform:translateX(${off}px)"><button class="lbtn ${s?"done":ok?"":"lock"}" ${ok?`onclick="curL=[${u},${l}];render()"`:""} aria-label="${LN[l]}">${ok?(s?I.starB(true).replace('<svg','<svg style="fill:#fff;width:30px;height:30px"').replace(/style="fill:[^"]*"/,'style="fill:#fff"'):l+1):I.lock}</button><div class="small mini" style="margin-top:4px">${LN[l]}</div><div class="stars">${[1,2,3].map(k=>I.starB(k<=s)).join("")}</div></div>`})});
 return h;
}
function lessonView(){
 const [u,l]=curL,U=UNITS[u],ex=lessonEx(u,l);let i=0,hearts=3,mist=0;
 const exit=()=>{curL=null;speechSynthesis.cancel();render()};
 const head=()=>`<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><button class="btn alt sm" id="ex">✕</button><div class="bar" style="flex:1"><i style="width:${i/ex.length*100}%"></i></div><div class="hearts">${I.heart}${hearts}</div></div>`;
 const finish=(failed)=>{
  if(failed){shell(`${head()}${say("think","خلصت القلوب. حاول تاني، وأنا معاك.",110)}<div class="card"><button class="btn or" id="rt">حاول تاني</button> <button class="btn alt" id="ex2">رجوع</button></div>`);$("#ex").onclick=exit;$("#ex2").onclick=exit;$("#rt").onclick=()=>lessonView();return}
  const st=mist===0?3:mist<=2?2:1;const p=prog();p.path=p.path||{};const k=u+"_"+l;p.path[k]=Math.max(p.path[k]||0,st);save(p);pts(10);dq("lesson");gain(st*2+(st===3?3:0));confetti();beep(true);
  shell(`${say("cheer","برافو! خلصت الدرس",110)}<div class="card" style="text-align:center"><div class="stars" style="justify-content:center;gap:6px">${[1,2,3].map(k=>I.starB(k<=st).replace('<svg','<svg style="width:40px;height:40px"')).join("")}</div><p>أخطاء: ${mist} · جواهر +${st*2+(st===3?3:0)} · نقاط +10</p><button class="btn or big" id="nx">كمّل</button></div>`);$("#nx").onclick=exit};
 const draw=()=>{
  if(i>=ex.length){finish(false);return}
  const e=ex[i];
  if(e.t==="c"){
   shell(`${head()}<div class="card"><p class="en" style="font-size:1.25rem">${e.q}</p>${e.o.map(o=>`<button class="opt">${o}</button>`).join("")}<div id="fb"></div></div>`);
   if(e.say)speak(e.say,.8);
   $("#ex").onclick=exit;let done=0;
   document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(done)return;done=1;const ok=b.textContent===e.a;beep(ok);b.classList.add(ok?"ok":"no");if(!ok){hearts--;mist++;const P=prog();P.mistakes=P.mistakes||[];if(!P.mistakes.find(m=>m.q===e.q)){P.mistakes.push({q:e.q,a:e.a,o:e.o});P.mistakes=P.mistakes.slice(-40);save(P)}document.querySelectorAll(".opt").forEach(x=>{if(x.textContent===e.a)x.classList.add("ok")})}
    $("#fb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b dir="rtl">${ok?"صح!":"الصح: "+e.a}</b></div><p><button class="btn ${ok?"":"rec"}" id="go">متابعة</button></p>`;
    $("#go").onclick=()=>{if(hearts<=0)finish(true);else{i++;draw()}}})}
  else{
   const ws=e.s.split(" ");let pool=shuffle(ws.map((w,k)=>({w,k}))),ans=[];
   const d2=()=>{shell(`${head()}<div class="card"><p class="small" dir="rtl">رتّب الكلمات علشان تعمل الجملة. اضغط الكلمة لإضافتها.</p><p><button class="btn alt sm" onclick="speak('${e.s}',.8)">${I.spk} اسمع الجملة</button></p><div class="en" style="min-height:56px;border:1.5px dashed var(--line);border-radius:14px;padding:8px;background:#fff">${ans.map((x,j)=>`<button class="chip on" data-a="${j}">${x.w}</button>`).join(" ")}</div><div class="chips en" style="direction:ltr">${pool.map((x,j)=>`<button class="chip" data-p="${j}">${x.w}</button>`).join("")}</div><p><button class="btn" id="ck" ${pool.length?"disabled":""}>تحقق</button></p><div id="fb"></div></div>`);
    $("#ex").onclick=exit;
    document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ans.push(pool.splice(+b.dataset.p,1)[0]);d2()});
    document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{pool.push(ans.splice(+b.dataset.a,1)[0]);d2()});
    $("#ck").onclick=()=>{const ok=ans.map(x=>x.w).join(" ")===e.s;beep(ok);if(!ok){hearts--;mist++}
     $("#ck").disabled=true;$("#fb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b dir="rtl">${ok?"صح!":"الصح: <span dir=ltr>"+e.s+"</span>"}</b></div><p><button class="btn ${ok?"":"rec"}" id="go">متابعة</button></p>`;
     $("#go").onclick=()=>{if(hearts<=0)finish(true);else{i++;draw()}}}};d2()}};
 draw();
}

/* ---------- spaced repetition cards ---------- */
const SRSI=[0,1,3,7,14];
function vCards(back){
 const p=prog();p.srs=p.srs||{};const now=Date.now();
 const all=[...VOCAB.map(v=>({w:v[0],d:v[1],ar:v[2]})),...UNITS.flatMap(U=>U.w.map(x=>({w:x[0],d:"",ar:x[1]}))),...p.words.filter(w=>!VOCAB.find(v=>v[0]===w.w)).map(w=>({w:w.w,d:"",ar:w.ar}))];
 const due=all.filter(c=>p.srs[c.w]&&p.srs[c.w].due<=now),fresh=all.filter(c=>!p.srs[c.w]);
 const deck=[...shuffle(due).slice(0,12),...shuffle(fresh).slice(0,Math.max(5,12-due.length))].slice(0,12);
 let i=0,flip=false,got=0;
 const draw=()=>{
  if(!deck.length||i>=deck.length){const nextDue=Object.values(prog().srs).filter(x=>x.due>Date.now()).length;shell(back+`${say("cheer",deck.length?"خلصت الكروت!":"مفيش كروت مستحقة دلوقتي.",100)}<div class="card"><div class="bignum">${got}/${deck.length}</div><p class="small">الكلمات اللي مش عارفها بترجع بسرعة، واللي عرفتها بتتأجل أيام. كلمات مجدولة: ${nextDue}.</p><button class="btn" onclick="sub='cards';render()">دور جديد</button></div>`);if(deck.length){pts(Math.max(1,got));confetti()}return}
  const c=deck[i],bx=(p.srs[c.w]||{b:-1}).b;
  shell(back+`<div class="card" style="text-align:center"><div class="small">${i+1} / ${deck.length} · ${bx<0?"كلمة جديدة":"مرحلة "+(bx+1)+"/5"}</div><div class="bar" style="margin:6px 0 14px"><i style="width:${i/deck.length*100}%"></i></div>
  <div id="fc" style="min-height:170px;display:grid;place-items:center;cursor:pointer;border-radius:22px;background:linear-gradient(160deg,#fff,#fff4e2);border:1px solid var(--line);padding:18px">${flip?`<div><div dir="rtl" style="font-size:1.6rem;font-weight:800;color:var(--teal2)">${esc(c.ar||"")}</div><div class="en small" style="text-align:center">${esc(c.d)}</div></div>`:`<div><div class="en" style="font-size:2rem;font-weight:800;text-align:center">${esc(c.w)}</div><div class="small">اضغط علشان تشوف المعنى</div></div>`}</div>
  <p><button class="btn alt sm" id="sp">${I.spk} اسمع</button></p>${flip?`<p style="display:flex;gap:10px;justify-content:center"><button class="btn rec" id="no">لسه</button><button class="btn" id="yes">عرفتها</button></p>`:""}</div>`);
  $("#fc").onclick=()=>{flip=!flip;draw()};$("#sp").onclick=()=>speak(c.w,.8);
  if(flip){const nx=ok=>{const Q=prog();Q.srs=Q.srs||{};const cur=Q.srs[c.w]||{b:-1};const b=ok?Math.min(4,cur.b+1):0;Q.srs[c.w]={b,due:Date.now()+(ok?SRSI[b]:0)*864e5};if(ok)got++;save(Q);beep(ok);flip=false;i++;draw()};$("#yes").onclick=()=>nx(true);$("#no").onclick=()=>nx(false)}};
 draw();
}

/* ---------- grammar tips ---------- */
const GT=[
{t:"Present simple",ar:"بنستخدمه للعادات والحقائق. مع he/she/it بنزوّد s في الفعل.",ex:["I work every day.","She works in a bank.","Water boils at 100 degrees."],q:[["She ___ to school by bus.","goes",["go","goes","going"]],["They ___ football on Fridays.","play",["plays","play","playing"]],["He ___ not like coffee.","does",["do","does","is"]]]},
{t:"Past simple",ar:"بنستخدمه لحاجة خلصت في الماضي. الأفعال المنتظمة بتاخد ed، وفي أفعال شاذة زي go=went.",ex:["I visited my uncle yesterday.","We went to the cinema.","She did not call me."],q:[["I ___ a good film last night.","saw",["see","saw","seen"]],["They ___ to Cairo in 2020.","moved",["move","moved","moving"]],["He did not ___ the answer.","know",["knew","know","known"]]]},
{t:"a / an / the",ar:"a قبل الصوت الساكن، an قبل صوت المد (a, e, i, o, u)، the لما الشيء معروف.",ex:["a book, an apple","I saw a dog. The dog was big.","She is an engineer."],q:[["I ate ___ orange.","an",["a","an","the"]],["He is ___ teacher.","a",["a","an","the"]],["Close ___ door, please.","the",["a","an","the"]]]},
{t:"Present perfect",ar:"have/has + التصريف الثالث. للتجارب أو لحاجة بدأت في الماضي ولسه مستمرة أو ليها تأثير دلوقتي.",ex:["I have visited Paris.","She has lived here for five years.","We have just finished."],q:[["I ___ never seen snow.","have",["has","have","had"]],["She ___ lived here since 2019.","has",["has","have","is"]],["They have ___ their homework.","done",["did","done","do"]]]},
{t:"Comparatives",ar:"للمقارنة: كلمة قصيرة + er (taller)، وكلمة طويلة more + كلمة (more expensive). better و worse شاذة.",ex:["Cairo is bigger than Fayoum.","This book is more interesting.","Today is better than yesterday."],q:[["My bag is ___ than yours.","heavier",["heavy","heavier","heaviest"]],["This film is ___ than the first one.","more exciting",["more exciting","exciting","excitinger"]],["Her English is ___ than mine.","better",["gooder","better","best"]]]},
{t:"in / on / at (time)",ar:"at للساعة (at 5), on للأيام والتواريخ (on Monday), in للشهور والسنين والفترات (in July, in 2024, in the morning).",ex:["at 7 o'clock","on Friday","in July"],q:[["The meeting is ___ Monday.","on",["in","on","at"]],["I wake up ___ 6 o'clock.","at",["at","on","in"]],["We travel ___ summer.","in",["on","in","at"]]]}];
function vGrammar(back){
 if(typeof gi==="number"&&gi>=0){const g=GT[gi];
  shell(`<div class="back"><button class="btn alt sm" onclick="gi=-1;render()">← رجوع</button></div><div class="card"><h2 class="en">${g.t}</h2><p dir="rtl">${g.ar}</p>${g.ex.map(x=>`<div class="en row"><span>${x}</span><button class="btn alt sm" onclick="speak('${x.replace(/'/g,"\\'")}',.85)">${I.spk}</button></div>`).join("")}</div><div class="card"><b>اختبر نفسك</b><div id="qz"></div></div>`);
  runQuiz("#qz",g.q.map(q=>({q:q[0],a:q[1],o:shuffle(q[2])})),s=>{const p=prog();p.gdone=p.gdone||{};p.gdone[g.t]=Math.max(p.gdone[g.t]||0,s);save(p);pts(s)});return}
 shell(back+`${say("read","اتعلم القاعدة الأول، وبعدين اختبر نفسك.",100)}`+GT.map((g,k)=>`<div class="card tile" onclick="gi=${k};render()"><div class="ic o">${I.pen}</div><div><b class="en" style="text-align:left;direction:ltr;display:block">${g.t}</b><div class="small">${(prog().gdone||{})[g.t]!=null?"اتجرب · "+(prog().gdone[g.t])+"/3":"جديد"}</div></div></div>`).join(""));
}
let gi=-1;

/* ---------- stories ---------- */
const STORIES=[
{t:"At the café",lines:[["Sam","Good morning! Can I have a coffee, please?"],["Waiter","Of course. Would you like milk?"],["Sam","Yes, a little milk. And a sandwich."],["Waiter","Sure. That is six dollars."],["Sam","Here you are. Thank you!"]],q:[["What does Sam order?","A coffee and a sandwich",["A tea and a cake","A coffee and a sandwich","Only water"]],["How much does he pay?","Six dollars",["Five dollars","Six dollars","Ten dollars"]]]},
{t:"Lost in the city",lines:[["Mona","Excuse me, where is the train station?"],["Man","Go straight and turn left at the bank."],["Mona","Is it far?"],["Man","No, it is about five minutes on foot."],["Mona","Great, thanks for your help!"]],q:[["Where should Mona turn left?","At the bank",["At the bank","At the school","At the hotel"]],["How far is the station?","Five minutes on foot",["Five minutes on foot","One hour by bus","Very far"]]]},
{t:"A new job",lines:[["Boss","Welcome to the team, Omar."],["Omar","Thank you. I am happy to be here."],["Boss","Your desk is next to the window."],["Omar","Perfect. When is the first meeting?"],["Boss","Tomorrow at ten o'clock."]],q:[["Where is Omar's desk?","Next to the window",["Next to the door","Next to the window","In the kitchen"]],["When is the first meeting?","Tomorrow at ten",["Today at nine","Tomorrow at ten","Next week"]]]}];
let si2=-1;
function playLines(lines){speechSynthesis.cancel();lines.forEach(([who,t],k)=>{const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.9;u.pitch=k%2?1.35:.85;speechSynthesis.speak(u)})}
function vStories(back){
 if(si2>=0){const S=STORIES[si2];
  shell(`<div class="back"><button class="btn alt sm" onclick="si2=-1;speechSynthesis.cancel();render()">← رجوع</button></div><div class="card"><h2 class="en">${S.t}</h2><p style="display:flex;gap:8px"><button class="btn sm" id="pa">${I.spk} شغّل الحوار كله</button><button class="btn alt sm" onclick="speechSynthesis.cancel()">وقف</button></p>${S.lines.map((l,k)=>`<div class="msg ${k%2?"me":"bot"} en" style="display:block;${k%2?"":""}"><b>${l[0]}:</b> ${words(esc(l[1]))}</div>`).join("")}<div class="small">اضغط على أي كلمة تعرف معناها.</div></div><div class="card"><b>أسئلة</b><div id="qz"></div></div>`);
  $("#pa").onclick=()=>playLines(S.lines);
  runQuiz("#qz",S.q.map(q=>({q:q[0],a:q[1],o:shuffle(q[2])})),s=>{const p=prog();p.stories=p.stories||{};p.stories[S.t]=Math.max(p.stories[S.t]||0,s);save(p);pts(2+s)});return}
 shell(back+`${say("read","اسمع الحوار واقراه، وبعدين جاوب على الأسئلة.",100)}`+STORIES.map((s,k)=>`<div class="card tile" onclick="si2=${k};render()"><div class="ic y">${I.chat}</div><div><b class="en" style="text-align:left;direction:ltr;display:block">${s.t}</b><div class="small">${s.lines.length} جمل · ${(prog().stories||{})[s.t]!=null?"اتجرب ✓":"جديد"}</div></div></div>`).join(""));
}

/* ---------- practice hub, home, go ---------- */
function go(k,s){const subs=["level","quiz","speak","chat","cards","pairs","mistakes","grammar","stories"];tab=subs.includes(k)?"practice":k;sub=subs.includes(k)?k:(s||null);art=null;curL=null;render();scrollTo(0,0)}
function vPractice(){
 if(sub){const back=`<div class="back"><button class="btn alt sm" onclick="sub=null;speechSynthesis.cancel();render()">← رجوع</button></div>`;
  ({quiz:vQuiz,level:vLevel,speak:vSpeak,chat:vChat,cards:vCards,pairs:vPairs,mistakes:vMistakes,grammar:vGrammar,stories:vStories})[sub](back);return}
 const nm=(prog().mistakes||[]).length;
 shell(`${say("hi","اختار تدريب. كل تدريب بيدّيك نقاط.",96)}${tile("o",I.pen,"أسئلة متنوعة","كلمات، قواعد، سمع، إملاء، ترتيب جمل",`sub='quiz';render()`)}${tile("y",I.book,"فلاش كارد ذكي","كروت بتتكرر على جدول",`sub='cards';render()`)}${tile("",I.pen,"نصائح قواعد","شرح بالعربي واختبار",`sub='grammar';render()`)}${tile("y",I.chat,"قصص قصيرة","حوار بصوت وأسئلة",`sub='stories';render()`)}${tile("o",I.target,"راجع أخطاءك",nm?`${nm} سؤال غلطت فيهم`:"مفيش أخطاء لسه",`sub='mistakes';render()`)}${tile("",I.mic,"تدريب النطق","جمل حسب المستوى وتونج تويستر",`sub='speak';render()`)}${tile("y",I.spk,"أزواج الأصوات","ship ولا sheep؟",`sub='pairs';render()`)}${tile("",I.chat,"محادثة تدريب","5 مواقف مع تصحيح لحظي",`sub='chat';render()`)}${tile("",I.target,"اختبار تحديد المستوى","اختبار ذكي 12 سؤال",`sub='level';render()`)}`);
}
function vHome(){
 if(curL){lessonView();return}
 const p=prog(),x=todayXp(),G=getGoal(),h=new Date().getHours(),st=streak(),dqn=dqNow();
 const g=h<12?"صباح الخير":h<18?"أهلًا":"مساء الخير";const nq=QUESTS.filter(q=>dqn[q[0]]).length;
 shell(`${say(x>=G?"cheer":"hi",`<b>${g}!</b> ${x>=G?"خلصت هدف النهارده، برافو!":st>0?`عندك ${st} يوم متتالي. كمّل!`:"أنا زيكو. يلا نبدأ درس."}`,110)}
 <div class="card"><div style="display:flex;justify-content:space-between"><b>هدف النهارده</b><span class="small">${Math.min(x,G)}/${G} نقطة</span></div><div class="bar or" style="margin-top:8px"><i style="width:${Math.min(x,G)/G*100}%"></i></div></div>
 <div class="card"><div style="display:flex;justify-content:space-between"><b>مهام اليوم</b><span class="small">${nq}/3 · كل مهمة 3 ${I.gem}</span></div>${QUESTS.map(q=>`<div class="quest"><span class="tag ${dqn[q[0]]?"":"or"}">${dqn[q[0]]?"✓":"•"}</span><span style="${dqn[q[0]]?"text-decoration:line-through;opacity:.6":""}">${q[1]}</span></div>`).join("")}</div>
 <h2 style="margin-top:18px">مسار التعلم</h2>${vPath()}
 <div class="card" style="margin-top:20px"><b>درع الستريك</b> <span class="small">عندك ${p.freeze||0}. بيحميك لو فاتك يوم.</span><p><button class="btn sm" onclick="buyFreeze()">اشتري بـ 20 ${I.gem}</button></p></div>`);
}
