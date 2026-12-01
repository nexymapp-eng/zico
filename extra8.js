/* ===== extra8: icon library, Practice + Community redesign, landing v3 ===== */
const sv3=p=>`<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${p}"/></svg>`;
const I3={
 pencil:sv3("M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"),
 layers:sv3("M12 2L2 7l10 5 10-5-10-5zM2 12l10 5 10-5-2-1-8 4-8-4-2 1zM2 16.5l10 5 10-5-2-1-8 4-8-4-2 1z"),
 bulb:sv3("M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2zM9 20h6v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-1z"),
 bubbles:sv3("M4 4h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM20 8v7a3 3 0 0 1-3 3h-1v2l3-2h1a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2z"),
 target:sv3("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"),
 mic:sv3("M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"),
 headset:sv3("M12 2a9 9 0 0 0-9 9v7a3 3 0 0 0 3 3h1v-8H5v-2a7 7 0 0 1 14 0v2h-2v8h1a3 3 0 0 0 3-3v-7a9 9 0 0 0-9-9z"),
 wave:sv3("M3 10v4h2v-4H3zm4-3v10h2V7H7zm4-4v18h2V3h-2zm4 4v10h2V7h-2zm4 3v4h2v-4h-2z"),
 flag:sv3("M5 3v18h2v-7h6l1 2h6V5h-6l-1-2H5z"),
 puzzle:sv3("M20 11h-1.5V7a2 2 0 0 0-2-2H12.5V3.5a2.5 2.5 0 0 0-5 0V5H4a2 2 0 0 0-2 2v3.8h1.5a2.7 2.7 0 0 1 0 5.4H2V20a2 2 0 0 0 2 2h3.8v-1.5a2.7 2.7 0 0 1 5.4 0V22h3.3a2 2 0 0 0 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z"),
 gift:sv3("M20 7h-2.2a3 3 0 0 0-5.3-3.5L12 4l-.5-.5A3 3 0 0 0 6.2 7H4a2 2 0 0 0-2 2v3h20V9a2 2 0 0 0-2-2zM3 14v6a2 2 0 0 0 2 2h6v-8H3zm10 0v8h6a2 2 0 0 0 2-2v-6h-8z"),
 clock:sv3("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.4l3.8 2.2-1 1.7L11 13V7h2z"),
 rocket:sv3("M12 2c3 2 5 5 5 9l2 3v3l-3-1h-8l-3 1v-3l2-3c0-4 2-7 5-9zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 19h6l-3 3-3-3z"),
 megaphone:sv3("M3 10v4h3l7 4V6L6 10H3zm12-1.5v7a3.5 3.5 0 0 0 0-7zm2-3v13c3-1 5-3.5 5-6.5s-2-5.5-5-6.5z"),
 compass:sv3("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.5 5.5l-2.3 6.7-6.7 2.3 2.3-6.7 6.7-2.3zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"),
 shield:sv3("M12 2l8 3v6c0 5-3.4 9.5-8 11-4.6-1.5-8-6-8-11V5l8-3z"),
 sparkle:sv3("M12 2l2.2 6.3L21 10.5l-6.3 2.2L12 21l-2.7-8.3L3 10.5l6.8-2.2L12 2z"),
 medal:sv3("M7 2h4l1 5-3 1-2-6zM13 2h4l-2 6-3-1 1-5zM12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"),
 cap:sv3("M12 3L1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z"),
 pin:sv3("M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"),
 badge:sv3("M12 2l2.4 2 3.1-.4 1.2 2.9 2.8 1.5-.8 3 .8 3-2.8 1.5-1.2 2.9-3.1-.4L12 22l-2.4-2-3.1.4-1.2-2.9L2.5 15.9l.8-3-.8-3 2.8-1.5 1.2-2.9 3.1.4L12 2zm-1.2 13l5-5-1.4-1.4-3.6 3.6-1.6-1.6-1.4 1.4 3 3z"),
 smile:sv3("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.5 9a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM7 14h10a5 5 0 0 1-10 0z"),
 trophy:sv3("M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3z"),
 users:sv3("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.3 0-7 1.7-7 4v3h14v-3c0-2.3-3.7-4-7-4zm8 0c-.6 0-1.200.1-1.800.2 1.300 1 2.300 2.400 2.300 3.800v3h4.500v-3c0-1.700-2.600-3-5-3z"),
 globe:sv3("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 9h-3a15 15 0 0 0-1.300-5A8 8 0 0 1 18.900 11zM12 4c.8 1.200 1.500 3 1.900 7h-3.800C10.500 7 11.200 5.200 12 4zM4.300 13h3a15 15 0 0 0 1.300 5A8 8 0 0 1 4.300 13zm3-2h-3a8 8 0 0 1 4.300-5 15 15 0 0 0-1.300 5zM12 20c-.8-1.200-1.500-3-1.900-7h3.800c-.4 4-1.100 5.800-1.900 7zm2.400-2a15 15 0 0 0 1.300-5h3A8 8 0 0 1 14.400 18z"),
 cam:sv3("M3 6h12a2 2 0 0 1 2 2v2.500L22 7v10l-5-3.500V16a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"),
 cal:sv3("M7 2h2v2h6V2h2v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3V2zM4 10v10h16V10H4zm3 3h4v4H7v-4z"),
 chart:sv3("M4 20V10h4v10H4zm6 0V4h4v16h-4zm6 0v-7h4v7h-4z"),
 book:sv3("M4 4h7a3 3 0 0 1 1 .2A3 3 0 0 1 13 4h7v15h-7a2 2 0 0 0-2 1 2 2 0 0 0-2-1H4V4zm2 2v11h4a4 4 0 0 1 1 .2V6.5A1.5 1.5 0 0 0 10 6H6zm14 0h-4a1.500 1.500 0 0 0-1.500.5v10.700a4 4 0 0 1 1-.2h4.500V6z"),
 cloud:sv3("M7 18a5 5 0 0 1-.7-9.900A6 6 0 0 1 18 9.500 4.200 4.200 0 0 1 17.500 18H13v-4.500l1.500 1.500 1.400-1.400L12 9.700 8.100 13.600 9.500 15 11 13.500V18H7z"),
 video:sv3("M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm5 4v8l7-4-7-4z"),
 abc:sv3("M3 18l4.500-12h2L14 18h-2.100l-1-3H6.100l-1 3H3zm3.700-4.700h3.500L8.500 8.100 6.700 13.300zM16 6h3a3 3 0 0 1 1.700 5.500A3.200 3.200 0 0 1 19.500 18H16V6zm2 2v3h1a1.500 1.500 0 0 0 0-3h-1zm0 5v3h1.500a1.500 1.500 0 0 0 0-3H18z"),
 bag:sv3("M6 7V6a6 6 0 0 1 12 0v1h3l-1 14H4L3 7h3zm2 0h8V6a4 4 0 0 0-8 0v1z"),
 heart:sv3("M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"),
 bell:sv3("M12 22a2.500 2.500 0 0 0 2.500-2.500h-5A2.500 2.500 0 0 0 12 22zm6-6V11a6 6 0 0 0-5-5.900V4a1 1 0 0 0-2 0v1.100A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z")
};
const i3=k=>I3[k]||I3.sparkle;
const I3KEYS=Object.keys(I3);
/* every page: no repeated icon tile */
function dedupeIcons(){
 const used=new Set(),els=[...document.querySelectorAll("#app .ic")];
 els.forEach(e=>used.add(e.innerHTML.replace(/\s+/g,"")));
 const seen=new Set();let pool=I3KEYS.filter(k=>!used.has(I3[k].replace(/\s+/g,"")));let pi=0;
 els.forEach(e=>{const h=e.innerHTML.replace(/\s+/g,"");if(seen.has(h)){const k=pool[pi++%Math.max(1,pool.length)];if(k){e.innerHTML=I3[k]}}else seen.add(h)});
}
const _r8=render;
render=function(){_r8();dedupeIcons()};
/* ---- shared builders ---- */
const KC=["k1","k2","k4","k3","k5"];
const GRAD={t:["#3fd9cb","#0b8a82","#075f5a"],o:["#ffb36b","#ee5d0a","#a84307"],b:["#62cdf0","#1b78a6","#10506f"],y:["#ffd66b","#d99a00","#8f6500"],r:["#ff9a8f","#d8404e","#962a35"]};
const gs=g=>`--c1:${g[0]};--c2:${g[1]};--c3:${g[2]}`;
const lc=(go,ic,t,d,g,i)=>`<div class="lcard" style="${gs(g)};--dl:${i*.6}s" onclick="${go}"><div class="ic" data-k="${KC[i%5]}" style="--dl:${i*.5}s">${i3(ic)}</div><b>${t}</b><span>${d}</span></div>`;
const rc=(go,ic,t,d,g,i,badge)=>`<div class="rcov" style="${gs(g)}" onclick="${go}"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div class="ic" data-k="${KC[i%5]}" style="--dl:${i*.4}s">${i3(ic)}</div>${badge?`<span class="tag" style="background:#fff;color:${g[1]}">${badge}</span>`:""}</div><div><b style="direction:rtl;text-align:right">${t}</b><small>${d}</small></div></div>`;
const hero=(cls,g,ringPct,ringTxt,title,sub,btn,btnGo)=>{const C=2*Math.PI*38;return `<div class="lhero" style="background:linear-gradient(135deg,${g[0]} 0%,${g[1]} 60%,${g[2]} 100%);box-shadow:0 8px 0 ${g[2]},0 24px 36px -12px ${g[2]},inset 0 2px 2px rgba(255,255,255,.35)"><span class="blob b1"></span><span class="blob b2"></span><div class="row"><div class="ring"><svg viewBox="0 0 92 92"><circle class="t" cx="46" cy="46" r="38"/><circle class="v" cx="46" cy="46" r="38" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C*(1-Math.min(100,ringPct)/100)}"/></svg><b>${ringTxt}</b></div><div style="flex:1;min-width:0"><h2>${title}</h2><p>${sub}</p><button class="btn go sm" onclick="${btnGo}">${btn}</button></div></div></div>`};
const fillRings=()=>setTimeout(()=>document.querySelectorAll(".ring .v").forEach(c=>c.style.strokeDashoffset=c.dataset.to),60);
/* ---- PRACTICE ---- */
const _vP8=vPractice;
vPractice=function(){
 if(sub){_vP8();return}
 const x=todayXp(),G=getGoal(),nm=(prog().mistakes||[]).length,st=streak();
 const days=["س","ح","ن","ث","ر","خ","ج"];const today=(new Date().getDay()+1)%7;
 shell(`<i id="pr-hub" hidden></i>
 ${hero("p",GRAD.o,x/G*100,Math.min(100,Math.round(x/G*100))+"%","تدريب النهارده",`${Math.min(x,G)}/${G} نقطة · ${nm?nm+" سؤال للمراجعة":"مفيش أخطاء للمراجعة"}`,"▶ تمرين سريع","sub='quiz';render()")}
 <div class="card week"><div style="display:flex;justify-content:space-between;align-items:center"><b>أيام الأسبوع</b><span class="tag or">${st} يوم متتالي</span></div><div class="wk">${days.map((d,i)=>`<span class="${i<=today&&st>0&&i>today-st?"on":""}">${d}</span>`).join("")}</div></div>
 <div class="sech"><h2>مع زيكو الذكي</h2><span class="small">اسحب ←</span></div>
 <div class="car">${[["openS('roleplay')","smile","محادثة أدوار","فندق، مطار، مقابلة",GRAD.o],["openS('pron')","headset","مدرب النطق","تقييم كل مقطع",GRAD.t],["openS('aitutor')","sparkle","مدرس زيكو","اسأل وصحّح جملتك",GRAD.y],["openS('report')","medal","تقرير الكلام","دقايق وكلمات جديدة",GRAD.r]].map((c,i)=>lc(c[0],c[1],c[2],c[3],c[4],i)).join("")}</div>
 <div class="sech"><h2>تمارين</h2><span class="small">كل تمرين بيدّيك نقاط</span></div>
 <div class="rgrid">${[["sub='quiz';render()","bulb","أسئلة متنوعة","كلمات وقواعد وسمع",GRAD.o],["sub='cards';render()","layers","فلاش كارد","كروت بتتكرر",GRAD.t],["sub='grammar';render()","cap","قواعد","شرح بالعربي",GRAD.b],["sub='stories';render()","book","قصص قصيرة","حوار بصوت",GRAD.y],["sub='mistakes';render()","target","راجع أخطاءك",nm?nm+" سؤال":"لسه مفيش",GRAD.r,nm?nm:""],["sub='speak';render()","mic","تدريب النطق","جمل وتونج تويستر",GRAD.o],["sub='pairs';render()","wave","أزواج الأصوات","ship ولا sheep؟",GRAD.t],["sub='chat';render()","bubbles","محادثة تدريب","5 مواقف",GRAD.b],["sub='level';render()","compass","اختبار مستوى","12 سؤال ذكي",GRAD.y]].map((c,i)=>rc(c[0],c[1],c[2],c[3],c[4],i,c[5])).join("")}</div>`);
 fillRings();
};
speakHub=()=>"";
/* ---- COMMUNITY ---- */
vComm=function(){
 const rows=leagueRows(),rank=rows.findIndex(r=>r[2])+1,F=ST.friends,live=ST.rooms.filter(r=>r.live).length,up=ST.bookings.filter(b=>b.status==="upcoming").length;
 shell(`<i id="cm-hub" hidden></i>
 ${hero("c",GRAD.y,weekXp()/10,"#"+rank,"الدوري "+LGN[2][0],`${weekXp()} نقطة الأسبوع ده · المركز ${rank}`,"شوف الترتيب","openS('leagues')")}
 <div class="sech"><h2>أصحابك</h2><button class="btn alt sm" onclick="openS('friends')">الكل ${ST.requests.length?`(${ST.requests.length})`:""}</button></div>
 <div class="car fr">${F.map((f,i)=>`<div class="frc" style="--dl:${i*.3}s" onclick="openS('user','${f}')"><span class="ringav">${avU(f,54)}</span><div class="small">${U(f).n}</div><b>${U(f).streak} يوم</b></div>`).join("")||'<span class="small">لا أصدقاء بعد</span>'}<div class="frc add" onclick="openS('friends')"><span class="ringav"><span class="plus">+</span></span><div class="small">ضيف</div></div></div>
 <div class="sech"><h2>شارك وتنافس</h2></div>
 <div class="rgrid">${[["openS('moments')","bubbles","لحظات","شارك جملة واستقبل تصحيح",GRAD.r],["openS('leagues')","trophy","الدوري","ترتيب الأسبوع",GRAD.y],["openS('friends')","users","الأصدقاء","ستريك مشترك",GRAD.t],["openS('ach')","badge","إنجازاتك","شارات وجوائز",GRAD.b]].map((c,i)=>rc(c[0],c[1],c[2],c[3],c[4],i)).join("")}</div>`);
 fillRings();
};
/* ---- LEARN: unique icons ---- */
(function(){const L0=vLearn;vLearn=function(){L0();if(art)return;const ics=["book","video","headset","cap","target","abc","cloud","medal"];document.querySelectorAll(".lcard .ic").forEach((e,i)=>{if(ics[i])e.innerHTML=i3(ics[i])});const pool=I3KEYS.filter(k=>!ics.includes(k));document.querySelectorAll(".rcov .ic").forEach((e,i)=>{e.innerHTML=i3(pool[i%pool.length])})}})();
/* ---- LANDING v3 ---- */
function landing(){
 const FAQ=[["مجاني؟","التجربة الحالية مجانية بالكامل ومن غير تسجيل. الدفع والاشتراك شاشات تجريبية لحد ما يتوصل سيرفر."],["بياناتي فين؟","تقدمك بيتحفظ على جهازك فقط، ومفيش حساب مطلوب."],["محتاج مايك؟","للنطق والمحادثة آه، ومن غيره تقدر تكمل باقي الدروس والمقالات والأسئلة."],["هل المدرسين والغرف حقيقية؟","لسه تجريبية: الواجهة كاملة والبيانات وهمية، والتوصيل الحقيقي محتاج سيرفر وخدمات خارجية."]];
 const BL=[["مسار دروس بيمشي معاك","book","bt","وحدات صغيرة بدايرة تقدم، نجوم، وستريك. تكمل من حيث وقفت من أول ثانية.",["دروس قصيرة ونقاط","كلمة اليوم ومقالات بمستواك","تذكير يومي لطيف"],"shots/learn.webp"],["اتكلم من أول يوم","mic","bo","نطق بالمايك، محادثة أدوار في مواقف حقيقية، ومدرس زيكو الذكي يصحح جملتك.",["فندق، مطار، مقابلة شغل","تقييم النطق","مفيش حد بيحكم عليك"],"shots/practice.webp"],["مدرسين وناس حقيقيين","cam","bb","احجز حصة 1 لـ 1، ادخل غرفة صوتية، وتبادل لغة مع ناطقين.",["حجز بالميعاد اللي يناسبك","غرف بمستويات","حصص جماعية"],"shots/tutors.webp"],["مجتمع بيحفزك","trophy","by","دوري أسبوعي وأصحاب وستريك مشترك، وزيكو بيفرح لما تكمل.",["دوري ونقاط","أصدقاء وتحديات","لحظات وتصحيحات"],"shots/comm.webp"]];
 const WHO=[["طالب","cap","k1"],["شغل ومقابلات","bag","k2"],["سفر","pin","k4"],["IELTS","target","k5"],["هواية","puzzle","k3"]];
 $("#landing").innerHTML=`<div class="wrap L7 L8">
 <div class="top"><button class="logo">${fox("hi",44)} زيكو</button><button class="btn alt sm" onclick="enter()">ادخل التطبيق</button></div>
 <section class="hero8"><div class="rv"><span class="pill8">${I3.sparkle.replace("<svg","<svg width='14' height='14'")} للناطقين بالعربي</span><h1>اتكلم <em>إنجليزي</em> بثقة، خطوة بخطوة</h1><p>دروس قصيرة، تدريب نطق، مدرسين، وزيكو معاك كل يوم. من غير تسجيل ومن غير ضغط.</p>
 <div class="ctas"><button class="btn or big" onclick="enter()">ابدأ مجانًا</button><button class="btn alt big" onclick="startTour()">جولة زيكو</button></div>
 <div class="trust"><span>${I3.shield.replace("<svg","<svg width='15' height='15'")} بياناتك على جهازك</span><span>${I3.clock.replace("<svg","<svg width='15' height='15'")} دقايق في اليوم</span><span>${I3.mic.replace("<svg","<svg width='15' height='15'")} بنطق بالمايك</span></div></div>
 <div class="stage8 rv"><div class="ph big"><img src="shots/home.webp" alt="التطبيق"></div><div class="zf">${fox("cheer",120)}</div></div></section>
 <section class="sec"><h2 class="rv">3 خطوات لحد ما تتكلم</h2><div class="m3">${[["تعلّم","book","k1","جمل وكلمات يستخدمها الناس فعلًا"],["تدرّب","mic","k2","كررها بصوتك لحد ما تبقى طبيعية"],["اتكلم","bubbles","k4","محادثة حقيقية مع زيكو أو مدرس"]].map((s,i)=>`<div class="m3c rv" style="transition-delay:${i*90}ms"><div class="ic" data-k="${s[2]}">${I3[s[1]]}</div><b>${i+1}. ${s[0]}</b><span>${s[3]}</span></div>`).join("")}</div></section>
 ${BL.map((b,i)=>`<section class="blk ${i%2?"rev":""}"><div class="bt8 rv"><div class="ic" data-k="${["k1","k2","k4","k3"][i]}">${I3[b[1]]}</div><h3>${b[0]}</h3><p>${b[3]}</p><ul>${b[4].map(x=>`<li>${x}</li>`).join("")}</ul></div><div class="bi rv"><div class="ph"><img src="${b[5]}" alt="${b[0]}" loading="lazy"></div></div></section>`).join("")}
 <section class="sec"><h2 class="rv">التطبيق مناسب لـ</h2><div class="who rv">${WHO.map(w=>`<div class="wc"><div class="ic" data-k="${w[2]}">${I3[w[1]]}</div><b>${w[0]}</b></div>`).join("")}</div></section>
 <section class="mot rv"><div class="zfox">${fox("read",150)}</div><div><h2>زيكو بيخليك مكمّل</h2><p>ستريك يومي، نجوم على كل درس، تذكير لطيف، ودوري تنافس فيه أصحابك. التعلم بقى عادة مش واجب.</p></div></section>
 <section class="sec"><h2 class="rv">أسئلة بتتسأل</h2><div class="faq rv">${FAQ.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}</div></section>
 <p class="honest rv">النسخة دي تجريبية: الدفع والمكالمات المباشرة والحسابات الحقيقية محتاجة سيرفر. صور الدروس: Twemoji (CC-BY 4.0).</p>
 <section class="cta7 rv"><div class="float" style="display:inline-block">${fox("cheer",150)}</div><h2>جاهز تبدأ؟</h2><p class="small">دقيقة واحدة وتعرف مستواك.</p><button class="btn or big" onclick="enter()">يلا نبدأ</button></section>
 <footer style="text-align:center;color:var(--mute);padding-bottom:90px;font-size:.85rem">تقدمك بيتحفظ على جهازك فقط. النسخة التجريبية.</footer>
 <div class="sticky8"><button class="btn or" onclick="enter()">ابدأ مجانًا</button></div></div>`;
 $(".logo").onclick=()=>scrollTo(0,0);setTimeout(reveal7,50);
}
