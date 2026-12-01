/* ===== extra11: 45 Zico poses used by context across the site ===== */
const POSES=["hi","think","cheer","read","mic","laugh","sad","wow","fire","sleepy","love","cool","confused","write","search","book","listen","point","thumbs","clap","wave","trophy","grad","streak","gem","heart","run","party","salute","tea","sleep","eat","phone","map","travel","idea","alarm","shh","talk","list","gift","shield","oops","ponder","flag"];
const PNAME={hi:"أهلاً",think:"بيفكر",cheer:"فرحان",read:"بيقرأ",mic:"ميكروفون",laugh:"بيضحك",sad:"زعلان",wow:"مندهش",fire:"متحمس",sleepy:"نعسان",love:"بيحب",cool:"كوول",confused:"محتار",write:"بيكتب",search:"بيدوّر",book:"كتاب",listen:"بيسمع",point:"بيشرح",thumbs:"تمام",clap:"بيصقف",wave:"بيلوّح",trophy:"كأس",grad:"تخرّج",streak:"ستريك",gem:"جوهرة",heart:"قلب",run:"بيجري",party:"احتفال",salute:"تحية",tea:"شاي",sleep:"نايم",eat:"بياكل",phone:"موبايل",map:"خريطة",travel:"سفر",idea:"فكرة",alarm:"منبّه",shh:"هدوء",talk:"بيتكلم",list:"قايمة",gift:"هدية",shield:"حماية",oops:"أوبس",ponder:"بيتأمل",flag:"علم"};
const _f11=fox;
fox=function(m,s){const base=POSES.includes(m)?m:"hi";const k=["hi","think","cheer","read","mic"].includes(base)?base:"hi";let h=_f11(k,s);if(base!==k)h=h.split("fox/"+k+".webp").join("fox/"+base+".webp");return h};
/* context -> pose */
const hr=()=>new Date().getHours();
const P_SCR={ach:"trophy",aitutor:"idea",auth:"wave",cert:"grad",classes:"alarm",course:"book",courses:"grad",exchange:"talk",friends:"heart",help:"ponder",immersion:"listen",leagues:"flag",library:"book",mfy:"idea",mfyrun:"write",notifs:"phone",offline:"sleep",onboard:"wave",plans:"shield",pod:"listen",podcasts:"listen",pron:"mic",report:"list",roleplay:"talk",rpsession:"talk",rpreport:"list",score:"salute",settings:"cool",shop:"gift",tutors:"search",tutor:"point",user:"wave",vcall:"phone",words:"search",xchat:"talk",cloud:"shield",cfriends:"heart",cmoments:"party",cplan:"gem",cdaily:"book",moments:"party",rooms:"talk",room:"listen",mocktest:"write",testprep:"list",tpsec:"write",reader:"book",profile:"cool",player:"listen",lessonrun:"write",mfy2:"idea"};
const P_SUB={quiz:"ponder",level:"salute",cards:"search",speak:"mic",chat:"talk",pairs:"wow",mistakes:"oops",grammar:"write",stories:"book"};
const P_TAB={learn:"book",practice:"write",comm:"party",me:"cool"};
function ctxPose(){
 if(typeof curL!=="undefined"&&curL)return null;
 if(scr)return P_SCR[scr]||null;
 if(tab==="practice"&&sub)return P_SUB[sub]||null;
 if(tab==="home"){const h=hr();return h<5?"sleepy":h<11?"tea":h<17?"wave":h<22?"cool":"sleepy"}
 return P_TAB[tab]||null}
const _r11=render;
render=function(){_r11();
 const p=ctxPose();if(!p)return;
 if(!document.querySelector("#app .say")&&!document.getElementById("z11")){const key=scr||(tab==="practice"&&sub?"":tab);const TIP={practice:"جاهز تتمرن؟ كل تمرين بيقرّبك خطوة.",comm:"اتكلم مع ناس حقيقيين. الغلط مفيهوش مشكلة!",learn:"اختار حاجة تتعلمها النهارده.",shop:"جمّع جواهر وغيّر شكلي!",plans:"جرّب بلس 7 أيام وشوف الفرق.",settings:"اظبط التطبيق على مزاجك.",ach:"كل إنجاز بيفرّحني!",leagues:"كمّل نقط وطلّع في الدوري!",notifs:"في حاجات جديدة ليك.",words:"ذاكر كلماتك كل يوم.",friends:"مع الأصحاب التعلم أحلى."};
  const ah=document.querySelector("#app .apphead");if(TIP[key]&&ah&&!(tab==="learn"&&typeof art!=="undefined"&&art))ah.insertAdjacentHTML("afterend",`<div id="z11">${say(p,TIP[key],84)}</div>`)}
 const im=document.querySelector("#app .say img.fox");
 if(im&&!/fox\/(mic|read)\.webp/.test(im.getAttribute("src")||"")||(im&&scr==="pron")){im.setAttribute("src","fox/"+p+".webp");im.alt="زيكو: "+(PNAME[p]||"")}
 if(scr==="settings"&&!document.getElementById("zg-card"))document.getElementById("app").insertAdjacentHTML("beforeend",`<div id="zg-card" class="card tile" onclick="openS('zgallery')"><div class="ic o">${fox("party",44)}</div><div style="flex:1"><b>شخصيات زيكو (45)</b><div class="small">كل أشكال زيكو في التطبيق</div></div></div>`)};
SCR.zgallery=()=>shell(B()+`<h2>شخصيات زيكو</h2><div class="zg">${POSES.map(p=>`<div class="zc" onclick="this.querySelector('img').style.animation='none';void this.offsetWidth;this.querySelector('img').style.animation='okpop .5s'">${fox(p,96)}<small>${PNAME[p]}</small></div>`).join("")}</div>`);
