
/* =====================================================================
   MOCK UI LAYER  (extra3.js + extra4.js)
   Every screen below is a UI shell. All fake data lives in ONE object: MOCK.
   To hook a backend later: replace MOCK.x with fetch() results, and replace
   the functions in API (bottom of extra4.js) which are the only place actions go.
   ===================================================================== */
const DEMO='<span class="tag or">تجريبي</span>';
const MOCK=new Proxy({},{get:(_,k)=>ZCORE.catalog[k]});
let scr=null,scrArg=null,nav=[];
const AVC=["#ff8a3d","#0f9d94","#e0a000","#3b82c4","#d9822b","#2bb5e6"];
const av=(n,c,s)=>`<span style="flex:none;width:${s||44}px;height:${s||44}px;border-radius:50%;background:${c||"#0f9d94"};color:#fff;display:inline-grid;place-items:center;font-weight:800;font-size:${(s||44)*.42}px">${String(n)[0].toUpperCase()}</span>`;
const sv=p=>`<svg class="ico" viewBox="0 0 24 24"><path d="${p}"/></svg>`;
const IC={trophy:sv("M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.900V17h3v3H8v-3h3v-2.100A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1 1.700V7zm12 0h-1v2.700A2 2 0 0 0 18 8z"),users:sv("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.300 0-7 1.700-7 4v3h14v-3c0-2.300-3.700-4-7-4z"),bag:sv("M6 7V6a6 6 0 0 1 12 0v1h3l-1 14H4L3 7zm2 0h8V6a4 4 0 0 0-8 0z"),video:sv("M3 6h12a2 2 0 0 1 2 2v2l5-3v10l-5-3v2a2 2 0 0 1-2 2H3z"),globe:sv("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 9h-3a15 15 0 0 0-1.300-6A8 8 0 0 1 18.900 11zM12 4c.8 1 1.700 3.300 1.900 7h-3.800C10.300 7.300 11.200 5 12 4zM4.100 13h3a15 15 0 0 0 1.300 6A8 8 0 0 1 4.100 13z"),bell:sv("M12 22a2.500 2.500 0 0 0 2.500-2.500h-5A2.500 2.500 0 0 0 12 22zm7-6V11a7 7 0 0 0-5-6.700V3a2 2 0 0 0-4 0v1.300A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"),gear:sv("M19.400 13a7.500 7.500 0 0 0 0-2l2.100-1.600-2-3.400-2.500 1a7 7 0 0 0-1.700-1L15 3h-4l-.4 3a7 7 0 0 0-1.700 1l-2.500-1-2 3.400L6.600 11a7.500 7.500 0 0 0 0 2l-2.100 1.600 2 3.400 2.500-1a7 7 0 0 0 1.700 1l.4 3h4l.4-3a7 7 0 0 0 1.700-1l2.500 1 2-3.400zM12 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z"),cert:sv("M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-5l-1 5-2-2-2 2-1-5H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm3 4v2h10V7zm0 4v2h7v-2z"),play:sv("M8 5v14l11-7z"),lock:sv("M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10zm2 0h8V7a4 4 0 0 0-8 0z"),crown:sv("M3 8l5 4 4-7 4 7 5-4-2 11H5z"),heart:sv("M12 21s-8-5.300-8-11a5 5 0 0 1 8-3.500A5 5 0 0 1 20 10c0 5.700-8 11-8 11z"),down:sv("M11 3h2v9h3l-4 5-4-5h3zM5 19h14v2H5z"),head:sv("M12 3a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h2v-8H6v-1a6 6 0 0 1 12 0v1h-3v8h2a3 3 0 0 0 3-3v-6a8 8 0 0 0-8-8z"),chart:sv("M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"),cal:sv("M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm-2 8h14v10H5z"),mag:sv("M10 2a8 8 0 1 0 5 14.200l5 5 1.400-1.400-5-5A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z")};
const B=()=>`<div class="back"><button class="btn alt sm" onclick="bk()">← رجوع</button></div>`;
function openS(n,a){if(scr)nav.push([scr,scrArg]);scr=n;scrArg=a;render();scrollTo(0,0)}
function bk(){speechSynthesis.cancel();const p=nav.pop();if(p){scr=p[0];scrArg=p[1]}else scr=null;render();scrollTo(0,0)}
const T=(c,ic,t,d,s,a)=>`<div class="card tile" onclick="openS('${s}'${a!==undefined?","+JSON.stringify(a).replace(/"/g,"'"):""})"><div class="ic ${c}">${ic}</div><div style="flex:1"><b>${t}</b><div class="small">${d}</div></div></div>`;
const toast=t=>alert_(t);
const MOCKNOTE='<div class="note">شاشة تجريبية: الواجهة جاهزة والبيانات وهمية لحد ما يتوصل السيرفر.</div>';
const SEG=(arr,cur,fn)=>`<div class="chips">${arr.map(([k,l])=>`<button class="chip ${k==cur?"on":""}" onclick="${fn}('${k}')">${l}</button>`).join("")}</div>`;
const GRID=(c,items)=>`<div style="display:grid;grid-template-columns:repeat(${c},1fr);gap:10px">${items.join("")}</div>`;

/* ---------- render override ---------- */
const _go2=go;
go=function(k,s){scr=null;nav=[];if(k==="words"){tab="learn";openS("words");return}_go2(k,s)};
function vComm(){
 const m=MOCK;
 shell(`${say("hi","المجتمع: اتنافس، صاحب، واتكلم مع ناس حقيقيين. "+DEMO,100)}
 <div class="card" onclick="openS('leagues')" style="cursor:pointer"><div style="display:flex;justify-content:space-between;align-items:center"><b>${IC.trophy} الدوري ${m.me.league}</b><span class="tag">المركز ${m.me.rank}</span></div><div class="bar or" style="margin:10px 0 4px"><i style="width:68%"></i></div><div class="small">فاضل 3 أيام · ${m.me.weekXp} نقطة الأسبوع ده</div></div>
 <div class="card"><div style="display:flex;justify-content:space-between"><b>ستريك الأصدقاء</b><button class="btn alt sm" onclick="openS('friends')">الكل</button></div><div style="display:flex;gap:12px;margin-top:10px;overflow:auto">${m.friends.map(f=>`<div style="text-align:center;min-width:56px">${av(f[0],f[4],48)}<div class="small">${f[1]}</div><b style="font-size:.85rem">${I.flame}${f[2]}</b></div>`).join("")}</div></div>
 ${T("",IC.users.replace('class="ico"',''),"الأصدقاء","ستريك مشترك وتحدي أسبوعي","friends")}
 ${T("o",IC.globe.replace('class="ico"',''),"تبادل لغة","اتكلم مع ناطقين أصليين بالإنجليزي","exchange")}
 ${T("y",IC.head.replace('class="ico"',''),"غرف صوتية","غرف محادثة مباشرة بمستويات","rooms")}
 ${T("",I.chat,"لحظات","شارك جملة واستقبل تصحيحات","moments")}
 ${T("o",IC.video.replace('class="ico"',''),"مدرسين مباشر","فيديو 1 لـ 1 مع مدرس معتمد","tutors")}
 ${T("y",IC.cal.replace('class="ico"',''),"حصص جماعية","مجموعات صغيرة بمواعيد ثابتة","classes")}`);
}
const _render=render;
render=function(){
 if(scr&&SCR[scr]){const f=SCR[scr];f(scrArg);}
 else if(tab==="comm")vComm();
 else _render();
 const st=$(".stats");if(!st)return;
 st.insertAdjacentHTML("afterbegin",`<button class="stat" style="cursor:pointer" onclick="openS('notifs')" aria-label="إشعارات">${IC.bell}${unreadDot()}</button>`);
 const g=st.children[1];if(g){g.style.cursor="pointer";g.onclick=()=>openS("shop")}
 const f=st.children[2];if(f){f.style.cursor="pointer";f.onclick=()=>openS("friends")}
 if(!scr&&tab==="home"&&!curL){$("#app").insertAdjacentHTML("beforeend",discover())}
 if(!scr&&tab==="learn"&&!art&&!document.querySelector("#lib-hub"))$(".apphead").insertAdjacentHTML("afterend",learnHub());
 if(!scr&&tab==="practice"&&!sub)$("#app").insertAdjacentHTML("beforeend",speakHub());
 if(!scr&&tab==="me")meHead();
 if(scr==="words")$(".apphead").insertAdjacentHTML("afterend",B());
};
function discover(){return `<h2 style="margin-top:22px">اكتشف</h2>
 <div class="card" onclick="openS('onboard')" style="cursor:pointer"><b>ظبّط خطتك</b> ${DEMO}<div class="small">هدفك، مستواك، وتذكيرك اليومي.</div></div>
 <div class="card" onclick="openS('auth','up')" style="cursor:pointer"><b>سجّل حسابك</b> ${DEMO}<div class="small">احفظ تقدمك على كل أجهزتك.</div></div>
 <div class="card" onclick="openS('mfy')" style="cursor:pointer;background:linear-gradient(135deg,rgba(255,214,107,.55),rgba(255,255,255,.6))"><b>درس مخصوص ليك</b> ${DEMO}<div class="small">زيكو جهّز تمرين من أخطائك الأخيرة.</div></div>
 <div class="card" onclick="openS('plans')" style="cursor:pointer;background:linear-gradient(135deg,rgba(15,157,148,.25),rgba(255,255,255,.6))"><b>${IC.crown} جرّب زيكو بلس 7 أيام</b><div class="small">بدون إعلانات، قلوب غير محدودة، محادثة ذكاء اصطناعي.</div></div>
 ${GRID(2,[["score",IC.chart,"درجتك"],["leagues",IC.trophy,"الدوري"],["shop",IC.bag,"المتجر"],["ach",IC.crown,"الإنجازات"],["roleplay",IC.head,"محادثة AI"],["tutors",IC.video,"مدرسين"]].map(x=>`<div class="card feat" style="margin:0;cursor:pointer" onclick="openS('${x[0]}')"><div class="ic">${x[1].replace('class="ico"','')}</div><b>${x[2]}</b></div>`))}`}
function learnHub(){return `<div id="lib-hub"><h2>استكشف التعلّم</h2>${GRID(2,[["library","book","مكتبتي"],["immersion","video","فيديو أصلي"],["podcasts","head","بودكاست"],["courses","cert","كورسات"],["testprep","target","تحضير اختبار"],["words","abc","القاموس"],["offline","down","بدون إنترنت"],["cert","cert","شهادتي"]].map(x=>`<div class="card feat" style="margin:6px 0;padding:12px;cursor:pointer" onclick="openS('${x[0]}')"><div class="ic">${(IC[x[1]]||I[x[1]]).replace('class="ico"','')}</div><b>${x[2]}</b></div>`))}<h2 style="margin-top:14px">المقالات</h2></div>`}
function speakHub(){return `<h2 style="margin-top:22px">تكلّم مع زيكو الذكي ${DEMO}</h2>
 ${T("o",IC.head,"محادثة أدوار","فندق، مقابلة، مطار، دكتور...","roleplay")}
 ${T("",I.mic,"مدرب النطق","تقييم كل مقطع في الكلمة","pron")}
 ${T("y",I.chat,"مدرس زيكو","اسأل واتشرح وصحّح جملتك","aitutor")}
 ${T("",IC.chart,"تقرير الكلام","دقايق، سرعة، كلمات جديدة","report")}`}
function meHead(){
 const m=MOCK.me,p=prog();
 $(".apphead").insertAdjacentHTML("afterend",`<div class="card" style="text-align:center"><div style="display:flex;justify-content:center">${fox("hi",110)}</div><h2 style="margin:4px 0 0">${m.name}</h2><div class="small">${m.handle} · انضم ${m.joined}</div><div style="display:flex;justify-content:center;gap:22px;margin:10px 0"><div><b>${m.followers}</b><div class="small">متابِعين</div></div><div><b>${m.following}</b><div class="small">بيتابع</div></div><div><b>${m.league}</b><div class="small">الدوري</div></div></div><div><button class="btn sm" onclick="openS('profile')">الملف الشخصي</button> <button class="btn alt sm" onclick="openS('settings')">${IC.gear} الإعدادات</button></div></div>
 ${GRID(2,[["ach",IC.crown,"الإنجازات"],["score",IC.chart,"درجتك"],["shop",IC.bag,"المتجر"],["plans",IC.crown,"الاشتراك"],["cert",IC.cert,"الشهادة"],["report",IC.chart,"تقرير الكلام"]].map(x=>`<div class="card feat" style="margin:0;padding:12px;cursor:pointer" onclick="openS('${x[0]}')"><div class="ic" style="width:44px;height:44px">${x[1].replace('class="ico"','')}</div><b>${x[2]}</b></div>`))}`);
}

/* ---------- screens ---------- */
const SCR={};
SCR.notifs=()=>shell(B()+`<h2>الإشعارات ${DEMO}</h2>`+MOCK.notifs.map(n=>`<div class="card" style="display:flex;gap:12px;align-items:center"><span style="font-size:1.6rem">${n[0]}</span><div style="flex:1">${n[1]}<div class="small">${n[2]}</div></div></div>`).join(""));

let ob={s:0,goal:"",lv:"",min:10,time:"20:00"};
SCR.onboard=()=>{
 const steps=[
  ["إيه هدفك من الإنجليزي؟",["سفر","شغل","دراسة","اختبار IELTS/TOEFL","محادثة وأصحاب","هواية وأفلام"],"goal"],
  ["مستواك دلوقتي؟",["مبتدئ (A1)","أساسي (A2)","متوسط (B1)","فوق المتوسط (B2)","متقدم (C1)","مش عارف: اعمل اختبار"],"lv"],
  ["هتتعلم قد إيه كل يوم؟",["5 دقايق · خفيف","10 دقايق · عادي","15 دقيقة · جاد","20 دقيقة · مكثّف"],"min"]];
 const s=ob.s;
 if(s<3){const [q,o,k]=steps[s];shell(`<div class="bar" style="margin-top:12px"><i style="width:${(s+1)/5*100}%"></i></div>${say("hi",q,100)}<div class="card">${o.map(x=>`<button class="opt" style="direction:rtl;text-align:right" onclick="ob.${k}='${x}';ob.s++;render()">${x}</button>`).join("")}</div>`);return}
 if(s===3){shell(`<div class="bar" style="margin-top:12px"><i style="width:80%"></i></div>${say("mic","أفكّرك إمتى؟ المواظبة أهم حاجة.",100)}<div class="card"><input type="time" id="rt" value="${ob.time}" style="direction:ltr"><div class="chips">${["صباحًا","بعد الضهر","بالليل"].map(x=>`<span class="chip">${x}</span>`).join("")}</div><button class="btn big" style="width:100%" onclick="ob.time=$('#rt').value;ob.s++;render()">التالي</button></div>`);return}
 shell(`<div class="bar" style="margin-top:12px"><i style="width:100%"></i></div>${say("cheer","خطتك جاهزة! "+DEMO,110)}<div class="card"><b>ملخص خطتك</b><div class="row"><span>الهدف</span><b>${ob.goal||"-"}</b></div><div class="row"><span>المستوى</span><b>${ob.lv||"-"}</b></div><div class="row"><span>كل يوم</span><b>${ob.min}</b></div><div class="row"><span>التذكير</span><b dir="ltr">${ob.time}</b></div><p class="small">دلوقتي بنحفظ ده على جهازك. بعد ربط السيرفر هيتحفظ على حسابك.</p><button class="btn or big" style="width:100%" onclick="API.saveOnboarding(ob);scr=null;nav=[];go('home')">يلا نبدأ</button></div>`);
};
SCR.auth=()=>{const m=scrArg||"up";shell(B()+`${say("hi",m==="up"?"سجّل عشان تحفظ تقدمك على أي جهاز.":"أهلًا برجوعك!",100)}<div class="card">${SEG([["up","حساب جديد"],["in","دخول"]],m,"authMode")}${m==="up"?'<input placeholder="الاسم" style="margin:6px 0">':""}<input placeholder="الإيميل" type="email" style="margin:6px 0;direction:ltr"><input placeholder="الباسورد" type="password" style="margin:6px 0;direction:ltr"><button class="btn big" style="width:100%;margin-top:6px" onclick="API.auth()">${m==="up"?"إنشاء حساب":"دخول"}</button><div class="small" style="text-align:center;margin:12px 0">أو كمّل بـ</div>${GRID(3,["Google","Apple","Facebook"].map(x=>`<button class="btn alt sm" onclick="API.auth('${x}')">${x}</button>`))}<p style="text-align:center"><a href="#" onclick="event.preventDefault();toast('تجريبي: استعادة الباسورد')" class="small">نسيت الباسورد؟</a> · <a href="#" onclick="event.preventDefault();bk()" class="small">كمّل كضيف</a></p></div>${MOCKNOTE}`)};
function authMode(m){scrArg=m;render()}

SCR.profile=()=>{
 const m=MOCK.me,p=prog(),days=new Set(p.days||[]);
 const cal=[];for(let k=27;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);cal.push(days.has(d.toISOString().slice(0,10)))}
 shell(B()+`<div class="card" style="text-align:center"><div style="display:flex;justify-content:center">${fox("cheer",120)}</div><h2>${m.name}</h2><div class="small">${m.handle}</div><div style="margin-top:8px"><button class="btn alt sm" onclick="toast('تجريبي: تعديل الصورة والاسم')">تعديل الملف</button> <button class="btn sm" onclick="toast('تجريبي: مشاركة الملف')">شارك</button></div></div>
 <div class="card">${GRID(3,[[streak(),"ستريك"],[(p.words||[]).length,"كلمات"],[m.weekXp,"نقاط الأسبوع"]].map(x=>`<div style="text-align:center"><div class="bignum">${x[0]}</div><div class="small">${x[1]}</div></div>`))}</div>
 <div class="card"><b>تقويم الستريك (آخر 28 يوم)</b><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px">${cal.map(x=>`<div style="aspect-ratio:1;border-radius:10px;background:${x?"var(--or)":"rgba(18,52,59,.08)"}"></div>`).join("")}</div></div>
 <div class="card"><b>إنجازات</b><div class="chips">${MOCK.ach.slice(0,4).map(a=>`<span class="tag ${a[2]>=a[3]?"":"or"}">${a[0]}</span>`).join("")}</div><button class="btn alt sm" onclick="openS('ach')">كل الإنجازات</button></div>
 <div class="card"><b>أصدقاء</b><div style="display:flex;gap:10px;margin-top:8px">${MOCK.friends.map(f=>av(f[0],f[4],40)).join("")}</div></div>`);
};
SCR.settings=()=>{
 const tg=(k,l,d)=>{const v=store.get("set_"+k,d);return `<div class="row"><span>${l}</span><button class="chip ${v?"on":""}" onclick="store.set('set_${k}',${!v});render()">${v?"مفعّل":"مقفول"}</button></div>`};
 shell(B()+`<h2>الإعدادات</h2><div class="card"><b>الحساب</b><div class="row"><span>الاسم</span><span class="small">${MOCK.me.name}</span></div><div class="row"><span>الإيميل</span><span class="small">لم يُسجَّل بعد</span></div><div class="row"><span>اللغة</span><span class="small">العربية (مصر)</span></div><p><button class="btn sm" onclick="openS('auth','up')">سجّل حساب</button></p></div>
 <div class="card"><b>التعلم</b>${tg("sound","المؤثرات الصوتية",true)}${tg("haptic","الاهتزاز",true)}${tg("speak","تمارين النطق",true)}${tg("listen","تمارين السمع",true)}<div class="row"><span>اللهجة المفضلة</span><span class="chips" style="margin:0">${["US","UK","AU"].map((a,i)=>`<span class="chip ${i?"":"on"}">${a}</span>`).join("")}</span></div><div class="row"><span>الهدف اليومي</span><span class="small">${getGoal()} نقطة</span></div></div>
 <div class="card"><b>التذكيرات</b>${tg("remind","تذكير يومي",true)}<div class="row"><span>الوقت</span><span dir="ltr" class="small">${ob.time}</span></div>${tg("streakwarn","تنبيه الستريك",true)}${tg("friends","نشاط الأصدقاء",false)}${tg("promo","عروض ونصايح",false)}</div>
 <div class="card"><b>الخصوصية</b>${tg("pub","الملف عام",true)}${tg("league","أظهر في الدوري",true)}${tg("find","اسمح للناس يلاقوني",true)}<div class="row"><span>تحميل بياناتي</span><button class="btn alt sm" onclick="toast('تجريبي: هيتبعت على الإيميل')">طلب</button></div></div>
 <div class="card"><b>مساعدة</b><div class="row"><span>مركز المساعدة</span><span>›</span></div><div class="row"><span>اتصل بينا</span><span>›</span></div><div class="row"><span>الشروط والخصوصية</span><span>›</span></div><div class="row"><span>عن زيكو</span><span class="small">نسخة تجريبية 0.5</span></div></div>
 <div class="card"><button class="btn alt" style="width:100%" onclick="toast('تجريبي: تسجيل خروج')">تسجيل خروج</button><p><button class="btn rec sm" onclick="if(confirm('مسح كل البيانات من الجهاز؟')){localStorage.clear();location.reload()}">مسح بيانات الجهاز</button></p></div>`);
};
SCR.leagues=()=>{
 const L=[["برونزي","#c98a4b"],["فضي","#a9b4bd"],["ذهبي","#e0a000"],["ياقوت","#2bb5e6"],["زمرد","#16a085"],["ألماسي","#6fd3ff"]];
 shell(B()+`${say("cheer","اطلع للدوري اللي بعده! أول 10 بيترقّوا. "+DEMO,100)}
 <div class="card"><div style="display:flex;gap:8px;justify-content:space-between;overflow:auto">${L.map((l,i)=>`<div style="text-align:center;min-width:52px;opacity:${i<=2?1:.45}"><div style="width:46px;height:46px;margin:auto;background:${l[1]};clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);${i==2?"outline:3px solid var(--ink)":""}"></div><div class="small">${l[0]}</div></div>`).join("")}</div><div style="text-align:center;margin-top:10px"><b>الدوري الذهبي</b><div class="small">بينتهي بعد 3 أيام 4 ساعات</div></div></div>
 <div class="card">${MOCK.league.map((r,i)=>`<div class="row" style="${r[2]?"background:#fff0bf;border-radius:12px;padding:7px 10px;font-weight:700":""}"><span style="display:flex;gap:10px;align-items:center"><b style="width:22px;color:${i<10?"var(--teal2)":"var(--bad)"}">${i+1}</b>${av(r[0],AVC[i%6],34)}${r[0]}</span><span>${r[1]} نقطة</span></div>${i===9?'<div class="small" style="text-align:center;color:var(--teal2)">▲ منطقة الترقية ▲</div>':""}${i===11?'<div class="small" style="text-align:center;color:var(--bad)">▼ منطقة النزول ▼</div>':""}`).join("")}</div>${MOCKNOTE}`);
};
SCR.friends=(t)=>{t=t||"mine";const F=MOCK.friends;
 shell(B()+`<h2>الأصدقاء</h2>${SEG([["mine","أصدقائي"],["req","طلبات (2)"],["find","اقتراحات"]],t,"friendTab")}`+(t==="mine"?`<div class="card" style="display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,rgba(255,138,61,.25),rgba(255,255,255,.6))">${fox("cheer",70)}<div><b>ستريك مشترك مع مريم: 12 يوم</b><div class="small">كملوا النهارده عشان ما يتكسرش.</div></div></div>`+F.map(f=>`<div class="card" style="display:flex;gap:12px;align-items:center">${av(f[0],f[4],48)}<div style="flex:1"><b>${f[1]}</b><div class="small">${I.flame} ${f[2]} يوم · ${f[3]} نقطة</div></div><button class="btn alt sm" onclick="toast('تجريبي: تم إرسال تشجيع')">تشجيع 👏</button></div>`).join("")+`<div class="card"><b>ادعي أصحابك</b><div class="small">كل واحد بتدعيه بيديكم 50 جوهرة.</div><p><button class="btn or" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href);toast('تم نسخ الرابط')">انسخ رابط الدعوة</button></p></div>`:t==="req"?["Hana","Karim"].map((n,i)=>`<div class="card" style="display:flex;gap:12px;align-items:center">${av(n,AVC[i],48)}<div style="flex:1"><b>${n}</b><div class="small">طلب صداقة</div></div><button class="btn sm" onclick="toast('تجريبي: قبول')">قبول</button> <button class="btn alt sm">تجاهل</button></div>`).join(""):`<div class="card"><input placeholder="ابحث باسم المستخدم" style="margin-bottom:8px"></div>`+["Laila","Omar","Dina"].map((n,i)=>`<div class="card" style="display:flex;gap:12px;align-items:center">${av(n,AVC[i+2],48)}<div style="flex:1"><b>${n}</b><div class="small">أصدقاء مشتركين: ${i+2}</div></div><button class="btn sm" onclick="toast('تجريبي: تم إرسال الطلب')">إضافة</button></div>`).join("")+`</div>`)+MOCKNOTE)};
function friendTab(t){scrArg=t;render()}
SCR.shop=()=>{const p=prog();
 const it=(ic,t,d,pr,on)=>`<div class="card" style="display:flex;gap:12px;align-items:center"><div class="ic o" style="flex:none;width:52px;height:52px;border-radius:18px;display:grid;place-items:center;background:#ffe6d2;font-size:1.6rem">${ic}</div><div style="flex:1"><b>${t}</b><div class="small">${d}</div></div><button class="btn sm" onclick="${on}">${pr}</button></div>`;
 shell(B()+`<div class="card" style="text-align:center"><div class="small">جواهرك</div><div class="bignum">${I.gem} ${p.gems||0}</div></div><h2>أدوات</h2>`+
 it("🛡️","درع الستريك","بيحميك لو فاتك يوم (شغّال فعلاً)",`20 ${I.gem}`,"buyFreeze()")+it("❤️","تعبئة القلوب","ارجع لـ 5 قلوب",`10 ${I.gem}`,"toast('تجريبي: تعبئة القلوب')")+it("⚡","مضاعف النقاط","نقاط x2 لمدة 15 دقيقة",`15 ${I.gem}`,"toast('تجريبي: مضاعف النقاط')")+it("🎯","تحدي مزدوج","راهن بـ 50 جوهرة على 7 أيام",`50 ${I.gem}`,"toast('تجريبي: التحدي')")+
 `<h2 style="margin-top:14px">زيكو ستايل ${DEMO}</h2>`+GRID(2,[["🎩","قبعة","60"],["🕶️","نظارة","80"],["🧣","وشاح","50"],["👑","تاج","200"]].map(x=>`<div class="card" style="text-align:center;margin:0"><div style="font-size:2.4rem">${x[0]}</div><b>${x[1]}</b><div><button class="btn sm" onclick="toast('تجريبي: شراء ${x[1]}')">${x[2]} ${I.gem}</button></div></div>`))+
 `<h2 style="margin-top:14px">اشحن جواهر ${DEMO}</h2>`+GRID(3,[[100,"$0.99"],[550,"$4.99"],[1200,"$9.99"]].map(x=>`<div class="card" style="text-align:center;margin:0"><b>${x[0]} ${I.gem}</b><div><button class="btn or sm" onclick="API.buy('gems',${x[0]})">${x[1]}</button></div></div>`))+`<p class="small">الأسعار أمثلة. الدفع الحقيقي محتاج بوابة دفع وسيرفر.</p>`);
};
SCR.ach=()=>shell(B()+`<h2>الإنجازات</h2>`+MOCK.ach.map(a=>`<div class="card" style="display:flex;gap:12px;align-items:center"><div style="flex:none;width:56px;height:56px;background:${a[2]>=a[3]?"linear-gradient(135deg,#ffd66b,#ff8a3d)":"#d9e4e3"};clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);display:grid;place-items:center;font-size:1.5rem">${a[2]>=a[3]?"★":"🔒"}</div><div style="flex:1"><b>${a[0]}</b><div class="small">${a[1]}</div><div class="bar or" style="margin-top:6px"><i style="width:${Math.min(100,a[2]/a[3]*100)}%"></i></div></div><span class="small">${a[2]}/${a[3]}</span></div>`).join("")+MOCKNOTE);
SCR.score=()=>{const s=MOCK.me.score,c=2*Math.PI*70;
 shell(B()+`${say("think","درجتك التقديرية بتتحسب من كل تمارينك. "+DEMO,100)}<div class="card" style="text-align:center"><svg viewBox="0 0 180 180" width="190"><circle cx="90" cy="90" r="70" fill="none" stroke="rgba(18,52,59,.1)" stroke-width="16"/><circle cx="90" cy="90" r="70" fill="none" stroke="url(#sg)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${c*s/160} ${c}" transform="rotate(-90 90 90)"/><defs><linearGradient id="sg"><stop offset="0" stop-color="#ff8a3d"/><stop offset="1" stop-color="#0f9d94"/></linearGradient></defs><text x="90" y="95" text-anchor="middle" font-size="42" font-weight="800" fill="#0b7a74">${s}</text><text x="90" y="118" text-anchor="middle" font-size="13" fill="#5b7378">من 160</text></svg><h3>مستوى B1 تقريبًا</h3><div class="small">بيتحدّث كل أسبوع</div></div>
 <div class="card"><b>المهارات</b>${[["قراءة",78],["استماع",64],["كلام",52],["كتابة",58],["مفردات",81],["قواعد",70]].map(x=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><span>${x[0]}</span><b>${x[1]}%</b></div><div class="bar ${x[1]<60?"or":""}"><i style="width:${x[1]}%"></i></div></div>`).join("")}</div><div class="card"><b>الخطوة الجاية</b><div class="small">الكلام أضعف مهارة. جرّب محادثة أدوار 10 دقايق.</div><p><button class="btn or sm" onclick="openS('roleplay')">ابدأ</button></p></div>`)};
SCR.cert=()=>shell(B()+`<h2>شهادتك ${DEMO}</h2><div class="card" style="text-align:center;border:3px double var(--or);padding:26px"><div class="small">شهادة إتمام</div><div style="display:flex;justify-content:center">${fox("cheer",100)}</div><h2>${MOCK.me.name}</h2><div>أتمّ مستوى <b>A2</b> في اللغة الإنجليزية</div><div class="small">مع زيكو · ${new Date().toLocaleDateString("ar-EG")}</div><div class="small" style="opacity:.6">رقم الشهادة: ZK-000000 (مثال)</div></div>
 <div class="card"><b>إزاي تحصل عليها؟</b><div class="small">خلّص كل وحدات المستوى واجتاز الاختبار النهائي بـ 80%.</div><div class="bar" style="margin:8px 0"><i style="width:32%"></i></div><button class="btn sm" onclick="toast('تجريبي: تحميل PDF')">${IC.down} تحميل PDF</button> <button class="btn alt sm" onclick="toast('تجريبي: مشاركة على LinkedIn')">LinkedIn</button></div>`);
