/* ===== extra7: mobile fix, unified motion, 3D icons, Learn redesign, tour, landing ===== */
const ICN=k=>(IC[k]||I[k]||I.book).replace('class="ico"','');
/* ---- ripple ---- */
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest(".btn,.chip,.opt,.lbtn,.lcard,.rcov");if(!t||t.classList.contains("lock"))return;const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement("span");s.className="rip";s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;t.appendChild(s);setTimeout(()=>s.remove(),650)},{passive:true});
/* ---- reveal on scroll (landing) ---- */
function reveal7(){const chk=()=>document.querySelectorAll(".L7 .rv:not(.in)").forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.94)e.classList.add("in")});chk();if(!window._rv7){window._rv7=1;addEventListener("scroll",chk,{passive:true});addEventListener("resize",chk)}setTimeout(chk,200);setTimeout(chk,900)}
/* ---- direction aware back ---- */
let _dir7=0;const _bk7=bk;bk=function(){_dir7=-1;_bk7()};
let _key7="";
/* ---- post render ---- */
const _r7=render;
render=function(){
 _r7();
 const app=$("#app");if(!app)return;
 const key=[tab,scr,scrArg&&JSON.stringify(scrArg).slice(0,40),sub,art,curL&&curL.join("-")].join("|");
 app.classList.toggle("still",key===_key7);app.classList.toggle("dirb",_dir7<0&&key!==_key7);
 if(key!==_key7)[...app.children].filter(c=>!c.classList.contains("apphead")).forEach((c,i)=>c.style.setProperty("--i",Math.min(i,9)));
 _key7=key;_dir7=0;
 /* 3D icons */
 const ks=["k1","k4","k5","k3","k2"];let n=0;
 document.querySelectorAll("#app .ic").forEach(e=>{if(e.dataset.k)return;n++;e.dataset.k=e.classList.contains("o")?"k2":e.classList.contains("y")?"k3":ks[(n*7+(e.parentElement?.textContent||"").length)%ks.length];e.style.setProperty("--dl",((n*.41)%3.4).toFixed(2)+"s")});
 document.querySelectorAll("#tabs button").forEach(b=>{if(b.querySelector(".ti3"))return;const s=b.querySelector("svg");if(s){const w=document.createElement("span");w.className="ti3";s.replaceWith(w);w.appendChild(s)}});
 if(scr==="settings"||scr==="help")app.insertAdjacentHTML("beforeend",`<div class="card tile" onclick="startTour()"><div class="ic o">${ICN("play")}</div><div style="flex:1"><b>جولة مع زيكو</b><div class="small">زيكو يعرّفك على صفحات التطبيق من الأول.</div></div></div>`);
};
/* ---- LEARN redesign ---- */
const _vL7=vLearn;vLearn=function(){
const TCOL={Technology:["#4cb8e6","#1b78a6","#10506f"],Health:["#ff8f86","#d8404e","#962a35"],Travel:["#ffb36b","#ee5d0a","#a84307"],Work:["#ffd66b","#d99a00","#8f6500"],Science:["#3fd9cb","#0b8a82","#075f5a"]};
function nextLesson(){for(let u=0;u<UNITS.length;u++)for(let l=0;l<3;l++)if(unlocked(u,l)&&!(stars(u,l)>0))return[u,l];return null}
function wotd(){const d=Math.floor(Date.now()/864e5),P=POOL[d%POOL.length],w=P[d%P.length];return w}

 if(art){_vL7();return}
 const total=UNITS.length*3,done=pathDone(),pct=Math.round(done/total*100),nl=nextLesson(),C=2*Math.PI*38,w=wotd();
 const ts=["All",...new Set(ARTICLES.map(a=>a.topic))],ls=["All","A1","A2","B1","B2"];
 const list=ARTICLES.filter(a=>(topic==="All"||a.topic===topic)&&(lvl==="All"||a.lvl===lvl));
 const cards=[["library","book","مكتبتي","الصق أي نص وحوّله لدرس",["#3fd9cb","#0b8a82","#075f5a"]],["immersion","video","فيديو أصلي","اتعلم من مشاهد حقيقية",["#ffb36b","#ee5d0a","#a84307"]],["podcasts","head","بودكاست","اسمع وافهم بسرعتك",["#62cdf0","#1b78a6","#10506f"]],["courses","cert","كورسات","مسارات منظمة بالخطوات",["#ffd66b","#d99a00","#8f6500"]],["testprep","target","تحضير اختبار","IELTS وغيره",["#ff9a8f","#d8404e","#962a35"]],["words","abc","القاموس","كلماتك ومعانيها",["#3fd9cb","#0b8a82","#075f5a"]],["offline","down","بدون إنترنت","نزّل واتعلم في أي مكان",["#ffb36b","#ee5d0a","#a84307"]],["cert","cert","شهادتي","وثّق مستواك",["#62cdf0","#1b78a6","#10506f"]]];
 shell(`<i id="lib-hub" hidden></i>
 <div class="lhero"><span class="blob b1"></span><span class="blob b2"></span><div class="row"><div class="ring"><svg viewBox="0 0 92 92"><circle class="t" cx="46" cy="46" r="38"/><circle class="v" cx="46" cy="46" r="38" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C*(1-pct/100)}"/></svg><b>${pct}%</b></div>
 <div style="flex:1;min-width:0"><h2>${nl?"كمّل من حيث وقفت":"خلّصت كل الدروس!"}</h2><p>${nl?`الوحدة ${nl[0]+1}: ${UNITS[nl[0]].n} · ${LN[nl[1]]}`:"ابدأ كورس أو اتحدى نفسك بالاختبار."}</p>
 <button class="btn go sm" onclick="${nl?`tab='home';scr=null;curL=[${nl[0]},${nl[1]}];render()`:`openS('courses')`}">${nl?"▶ كمّل الدرس":"كورسات"}</button></div></div></div>
 <div class="sech"><h2>اختار طريقك</h2><span class="small">اسحب ←</span></div>
 <div class="car">${cards.map((c,i)=>`<div class="lcard" style="--c1:${c[4][0]};--c2:${c[4][1]};--c3:${c[4][2]};--dl:${i*.6}s" onclick="openS('${c[0]}')"><div class="ic" data-k="${["k1","k2","k4","k3","k5"][i%5]}" style="--dl:${i*.5}s">${ICN(c[1])}</div><b>${c[2]}</b><span>${c[3]}</span></div>`).join("")}</div>
 <div class="sech" style="margin-top:2px"><h2>كلمة اليوم</h2><button class="btn alt sm" onclick="speak('${w[0]}')">${I.spk}</button></div>
 <div class="wotd" onclick="this.classList.toggle('f')"><div class="in"><div class="fa"><div><div class="big">${w[0]}</div><div class="small" style="color:#7a5200">دوس عشان تشوف المعنى</div></div></div><div class="fb"><div><div class="big" style="direction:rtl">${w[1]}</div><div style="opacity:.85;direction:ltr">${w[0]}</div></div></div></div></div>
 <div class="sech"><h2>معمل القراءة</h2><span class="small">${list.length} مقال · اتقرأ ${list.filter(a=>prog().read.includes(a.id)).length}</span></div>
 <div class="seg">${ls.map(t=>`<button class="${t===lvl?"on":""}" onclick="lvl='${t}';render()">${t==="All"?"كل المستويات":t}</button>`).join("")}</div>
 <div class="seg">${ts.map(t=>`<button class="${t===topic?"on":""}" onclick="topic='${t}';render()">${t==="All"?"كل المواضيع":t}</button>`).join("")}</div>
 <div class="rgrid" style="margin-top:12px">${list.map((a,i)=>{const c=TCOL[a.topic]||TCOL.Science,rd=prog().read.includes(a.id);return `<div class="rcov" style="--c1:${c[0]};--c2:${c[1]};--c3:${c[2]}" onclick="art='${a.id}';render();scrollTo(0,0)"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div class="ic" data-k="${["k1","k2","k4","k3","k5"][i%5]}">${TI[a.topic]||I.book}</div>${rd?'<span class="tag" style="background:#fff;color:#0b7a74">✓</span>':`<span class="tag" style="background:rgba(255,255,255,.9);color:${c[1]}">${a.lvl}</span>`}</div><div><b>${a.title}</b><small>${a.topic} · ${a.text.split(" ").length} كلمة</small></div></div>`}).join("")||'<div class="card small" style="grid-column:1/-1">مفيش مقالات بالاختيار ده.</div>'}</div>
 <div class="card" style="margin-top:18px"><b>ألصق نص إنجليزي من عندك</b><p class="small">كل كلمة فيه هتبقى قابلة للضغط.</p><textarea class="en" id="cu" placeholder="Paste English text here...">${esc(custom)}</textarea><p style="display:flex;gap:8px"><button class="btn sm" onclick="custom=$('#cu').value;$('#cr').innerHTML=words(esc(custom))">اعرض النص</button><button class="btn alt sm" onclick="speak($('#cu').value)">${I.spk} اسمعه</button></p><div class="en" id="cr">${words(esc(custom))}</div></div>`);
 setTimeout(()=>document.querySelectorAll(".ring .v").forEach(c=>c.style.strokeDashoffset=c.dataset.to),60);
};
/* ---- TOUR ---- */
const TOUR=[
 {m:1,f:"hi",t:"أهلًا! أنا زيكو",x:"هاخدك جولة سريعة تعرف فيها كل صفحة في التطبيق. دوس التالي."},
 {tab:"home",s:"#tabs button:nth-child(1)",f:"cheer",t:"الرئيسية",x:"هنا هدف النهارده ومهام اليوم ومسار الدروس. دوس على أي دايرة تبدأ درس."},
 {tab:"home",s:".stats",f:"think",t:"نارك ونقاطك",x:"النار هي الستريك، والبرق نقاطك النهارده، والجرس إشعاراتك. الجواهر بتشتري بيها من المتجر."},
 {tab:"learn",s:"#tabs button:nth-child(2)",f:"read",t:"تعلّم",x:"المكتبة والكورسات والبودكاست وتحضير الاختبارات والمقالات، وكلمة اليوم."},
 {tab:"learn",s:".lhero",f:"cheer",t:"كمّل من حيث وقفت",x:"الدايرة بتوريك تقدمك، والزرار البرتقالي بيكمّل آخر درس."},
 {tab:"practice",s:"#tabs button:nth-child(3)",f:"mic",t:"تدريب",x:"اختبار مستوى، أسئلة، تدريب نطق، ومحادثة أدوار معايا."},
 {tab:"comm",s:"#tabs button:nth-child(4)",f:"hi",t:"المجتمع",x:"الدوري والأصدقاء، مدرسين مباشر، غرف صوتية وحصص جماعية."},
 {tab:"me",s:"#tabs button:nth-child(5)",f:"think",t:"أنا",x:"ملفك الشخصي والإنجازات والإعدادات. وتقدر تعيد الجولة من الإعدادات."},
 {m:1,f:"cheer",t:"جاهز؟",x:"يلا نبدأ أول درس. أنا هنا لو احتجتني!",end:1}];
let tI=0,tOn=false;
function startTour(){if(tOn)return;tOn=true;tI=0;const t=document.createElement("div");t.className="tour";t.id="tour";document.body.appendChild(t);if($("#landing").style.display!=="none")enter();tourStep()}
function tourEnd(go_){tOn=false;store.set("tourDone",1);const t=$("#tour");if(t)t.remove();if(go_){tab="home";scr=null;go("home");confetti()}}
function tourStep(){
 const S=TOUR[tI],T=$("#tour");if(!T)return;
 if(S.tab&&!(tab===S.tab&&!scr)){scr=null;nav=[];art=null;curL=null;go(S.tab)}
 const draw=()=>{
  const el=S.s&&document.querySelector(S.s);let top=false;
  T.classList.toggle("mid",!el);
  T.innerHTML=`<div class="shade"></div>${el?'<div class="tspot"></div>':''}<div class="tcard" style="${"%P%"}"><div class="tr"><div class="tf">${fox(S.f,96)}</div><div style="flex:1"><h3>${S.t}</h3><p>${S.x}</p></div></div><div class="tb"><button class="btn alt sm" ${tI?'':'style="visibility:hidden"'} onclick="tI--;tourStep()">السابق</button><div class="dots">${TOUR.map((_,i)=>`<i class="${i===tI?"on":""}"></i>`).join("")}</div><button class="btn or sm" onclick="${S.end?"tourEnd(1)":"tI++;tourStep()"}">${S.end?"يلا نبدأ":"التالي"}</button></div>${S.end?'':'<div style="text-align:center;margin-top:6px"><a style="font-size:.8rem;color:var(--mute);cursor:pointer" onclick="tourEnd()">تخطي الجولة</a></div>'}</div>`;
  let pos="top:50%;transform:translateY(-50%)";
  if(el){const r=el.getBoundingClientRect(),p=8,sp=T.querySelector(".tspot");sp.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`;top=r.top>innerHeight*.5;pos=top?"top:14px":"bottom:14px"}
  T.querySelector(".tcard").setAttribute("style",pos);
 };
 setTimeout(()=>{const el=S.s&&document.querySelector(S.s);if(el&&!el.closest("#tabs"))el.scrollIntoView({block:"center"});setTimeout(draw,el&&!el.closest("#tabs")?350:50)},tab===S.tab||!S.tab?30:380);
}
function maybeTour(){if(!store.get("tourDone",0)&&!tOn)startTour()}
const _A7=A;A=function(route,body,ok,quiet){return _A7(route,body,function(){if(ok)ok.apply(this,arguments);if(route==="POST /auth/signup"||route==="POST /onboarding")setTimeout(maybeTour,900)},quiet)};
const _enter7=enter;enter=function(t){const first=!store.get("started",0);_enter7(t);if(first&&!store.get("tourDone",0))setTimeout(maybeTour,1400)};
