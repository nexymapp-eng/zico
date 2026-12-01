/* ===== extra9: cloud layer, talks to backend2 (accounts, daily content, friends, chat, moments, league, plan) ===== */
const CL={base:()=>(new URLSearchParams(location.search).get("server")||store.get("zserver","")||"").replace(/\/$/,""),tok:()=>store.get("ztoken",""),me:store.get("zme",null),friends:null,incoming:[],league:null,moments:null,chat:{},res:[],daily:store.get("zdaily",null),err:"",busy:false,xpq:0,xpt:null};
const e9=s=>esc(String(s==null?"":s));
async function cl(method,path,body){
 const b=CL.base();if(!b)throw new Error("حط رابط السيرفر الأول");
 const q=method==="GET"&&body?"?"+new URLSearchParams(body):"";
 const h={"Content-Type":"application/json"};if(CL.tok())h.Authorization="Bearer "+CL.tok();
 let r;try{r=await fetch(b+path+q,{method,headers:h,body:method==="POST"?JSON.stringify(body||{}):undefined})}catch(e){throw new Error("السيرفر مش متصل")}
 let j;try{j=await r.json()}catch(e){throw new Error("رد غير مفهوم من السيرفر")}
 if(!j.ok){if(r.status===401&&CL.tok()){store.set("ztoken","");store.set("zme",null);CL.me=null}throw new Error(j.error||"خطأ")}
 return j.data}
const clOn=()=>!!(CL.base()&&CL.tok());
const cErr=e=>{CL.err=e.message||String(e);toast(CL.err)};
/* daily content -> ARTICLES */
const DTOP=["travel","work","tech","health","food","daily"];
const DNAME={travel:"Travel",work:"Work",tech:"Technology",health:"Health",food:"Food",daily:"Daily Life"};
async function loadDaily(){
 if(!CL.base())return 0;let n=0;
 for(const t of DTOP)for(const lv of ["A1","B1"]){
  try{const d=await cl("GET","/content/daily",{topic:t,level:lv});const id="c-"+d.date+"-"+t+"-"+lv;
   if(!ARTICLES.find(a=>a.id===id)){ARTICLES.unshift({id,topic:DNAME[t],lvl:lv==="A1"?"A1":"B1",title:"🆕 "+d.title,text:d.article,q:d.quiz.map(x=>[x.q,x.options[x.answer],x.options]),words:d.words,cloud:1});n++}
  }catch(e){CL.err=e.message}}
 if(n){CL.daily={at:Date.now(),n};store.set("zdaily",CL.daily)}return n}
/* xp sync (batched) */
const _p9=pts;pts=function(n){_p9(n);if(!clOn())return;CL.xpq+=n;clearTimeout(CL.xpt);CL.xpt=setTimeout(async()=>{let q=Math.min(CL.xpq,50);CL.xpq-=q;try{if(q>0)await cl("POST","/progress/xp",{xp:q})}catch(e){}},3000)};
/* screens */
const cHead=t=>B()+`<h2>${t}</h2>`;
const spin=(f)=>{CL.busy=true;render();return f().catch(cErr).finally(()=>{CL.busy=false;render()})};
SCR.cloud=()=>{
 const base=CL.base(),u=CL.me,m=scrArg||"up";
 let h=cHead("السيرفر والحساب");
 h+=`<div class="card"><b>رابط السيرفر</b><div class="small">شغّل backend2 على استضافتك وحط الرابط هنا. بيتحفظ على جهازك بس.</div><input id="c-srv" placeholder="https://your-server/api" value="${e9(base)}" style="margin:8px 0;direction:ltr"><button class="btn alt sm" onclick="cSaveSrv()">حفظ واختبار الاتصال</button><div class="small" id="c-st" style="margin-top:6px">${CL.err?e9(CL.err):""}</div></div>`;
 if(clOn()&&u){
  h+=`<div class="card" style="text-align:center">${say("cheer","أهلًا "+e9(u.name)+"!",90)}<div class="small">${e9(u.handle)} · XP ${e9(u.xp)} · خطة ${u.plan==="pro"?"برو":"مجانية"}</div><p><button class="btn alt sm" onclick="cLogout()">تسجيل خروج</button></p></div>`;
  h+=T("",IC.users,"الأصدقاء والدوري","أضف أصدقاء وشوف ترتيبك الأسبوعي","cfriends")+T("o",I.chat,"لحظات الأصدقاء","شارك وشوف لحظات أصحابك","cmoments")+T("y",IC.crown,"الخطة والدفع","مجاني أو برو","cplan")
  +T("",IC.book||I.bulb||IC.chart,"محتوى النهارده","مقالات وكلمات اتولدت من السيرفر","cdaily");
 }else if(base){
  h+=`<div class="card">${SEG([["up","حساب جديد"],["in","دخول"]],m,"cMode")}${m==="up"?'<input id="c-n" placeholder="الاسم" style="margin:6px 0">':""}<input id="c-e" placeholder="الإيميل" type="email" style="margin:6px 0;direction:ltr"><input id="c-p" placeholder="الباسورد (8 حروف على الأقل)" type="password" style="margin:6px 0;direction:ltr"><button class="btn big" style="width:100%;margin-top:6px" onclick="cAuth('${m}')">${m==="up"?"إنشاء حساب":"دخول"}</button></div>`}
 shell(h)};
const cMode=m=>{scrArg=m;render()};
async function cSaveSrv(){let v=val("c-srv").trim().replace(/\/$/,"");if(v&&!/\/api$/.test(v))v+="/api";store.set("zserver",v);try{const h=await cl("GET","/health");CL.err="";toast("متصل ✓ ("+h.users+" مستخدم)");loadDaily().then(n=>{if(n)toast("اتحمّل "+n+" مقال جديد")})}catch(e){cErr(e)}render()}
async function cAuth(m){try{const d=await cl("POST",m==="up"?"/auth/signup":"/auth/login",{email:val("c-e"),password:val("c-p"),name:val("c-n")});store.set("ztoken",d.token);CL.me=d.user;store.set("zme",d.user);CL.err="";toast("تمام ✓");loadDaily();render()}catch(e){cErr(e)}}
function cLogout(){store.set("ztoken","");store.set("zme",null);CL.me=null;CL.friends=null;CL.league=null;render()}
async function cRefresh(){try{const [f,l]=await Promise.all([cl("GET","/friends"),cl("GET","/league")]);CL.friends=f.friends;CL.incoming=f.incoming;CL.league=l;const me=await cl("GET","/me");CL.me=me.user;store.set("zme",me.user);CL.meFull=me}catch(e){cErr(e)}}
SCR.cfriends=()=>{
 if(!clOn()){shell(cHead("الأصدقاء")+`<div class="card">سجّل دخول للسيرفر الأول.<p><button class="btn" onclick="openS('cloud')">فتح</button></p></div>`);return}
 if(CL.friends===null){cRefresh().then(()=>{if(scr==="cfriends")render()})}
 let h=cHead("الأصدقاء والدوري");
 h+=`<div class="card"><b>دوري الأسبوع (${e9(CL.league&&CL.league.week||"")})</b>${(CL.league?CL.league.rows:[]).map(r=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${av(r.name,"#0f9d94",34)}<b style="flex:1">${r.rank}. ${e9(r.name)}${CL.me&&r.id===CL.me.id?" (أنت)":""}</b><span class="tag">${e9(r.week)} XP</span></div>`).join("")||'<div class="small">لسه فاضي</div>'}</div>`;
 if(CL.incoming&&CL.incoming.length)h+=`<div class="card"><b>طلبات صداقة</b>${CL.incoming.map(u=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${av(u.name,"#ff8a3d",34)}<b style="flex:1">${e9(u.name)}</b><button class="btn sm" onclick="cAccept('${e9(u.id)}')">قبول</button></div>`).join("")}</div>`;
 h+=`<div class="card"><b>أصدقائي</b>${(CL.friends||[]).map(u=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${av(u.name,"#3b82c4",34)}<div style="flex:1"><b>${e9(u.name)}</b><div class="small">🔥 ${e9(u.streak)} · ${e9(u.xp)} XP</div></div><button class="btn alt sm" onclick="openS('cchat','${e9(u.id)}')">شات</button></div>`).join("")||'<div class="small">لسه مفيش أصدقاء</div>'}</div>`;
 h+=`<div class="card"><b>دوّر على صاحب</b><input id="c-q" placeholder="الاسم أو المعرّف" style="margin:8px 0" oninput="cSearch()"><div id="c-res">${cResHtml()}</div><div class="small">معرّفك: ${e9(CL.me&&CL.me.handle)}</div></div>`;
 shell(h)};
const cResHtml=()=>CL.res.map(u=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${av(u.name,"#e0a000",34)}<b style="flex:1">${e9(u.name)} <span class="small">${e9(u.handle)}</span></b>${CL.me&&u.id===CL.me.id?"":`<button class="btn sm" onclick="cAdd('${e9(u.id)}')">إضافة</button>`}</div>`).join("");
let _cq=null;function cSearch(){clearTimeout(_cq);_cq=setTimeout(async()=>{try{CL.res=await cl("GET","/users/search",{q:val("c-q")});const e=document.getElementById("c-res");if(e)e.innerHTML=cResHtml()}catch(x){}},300)}
async function cAdd(id){try{const r=await cl("POST","/friends/add",{id});toast(r.pending?"اتبعت الطلب":"بقيتوا أصحاب");await cRefresh();render()}catch(e){cErr(e)}}
async function cAccept(id){try{await cl("POST","/friends/accept",{id});await cRefresh();render()}catch(e){cErr(e)}}
/* chat */
let _cp=null;
SCR.cchat=()=>{const id=scrArg,f=(CL.friends||[]).find(x=>x.id===id);
 const rows=(CL.chat[id]||[]);
 shell(cHead("شات "+e9(f?f.name:""))+`<div class="card"><div id="c-msgs" style="max-height:48vh;overflow:auto">${cMsgs(id)}</div><div style="display:flex;gap:8px;margin-top:10px"><input id="c-t" placeholder="اكتب بالإنجليزي..." style="direction:ltr;flex:1" onkeydown="if(event.key==='Enter')cSend('${e9(id)}')"><button class="btn sm" onclick="cSend('${e9(id)}')">إرسال</button></div></div>`);
 clearInterval(_cp);const poll=async()=>{if(scr!=="cchat"){clearInterval(_cp);return}try{CL.chat[id]=await cl("GET","/chat",{with:id});const e=document.getElementById("c-msgs");if(e){const n=e.children.length;e.innerHTML=cMsgs(id);if(e.children.length!==n)e.scrollTop=1e9}}catch(x){}};poll();_cp=setInterval(poll,4000)};
const cMsgs=id=>(CL.chat[id]||[]).map(m=>{const mine=CL.me&&m.from===CL.me.id;return `<div style="display:flex;justify-content:${mine?"flex-start":"flex-end"};margin:6px 0"><div style="max-width:80%;padding:8px 12px;border-radius:14px;direction:ltr;background:${mine?"rgba(15,157,148,.18)":"rgba(255,138,61,.2)"}">${e9(m.text)}</div></div>`}).join("")||'<div class="small">ابدأ المحادثة</div>';
async function cSend(id){const t=val("c-t").trim();if(!t)return;try{await cl("POST","/chat/send",{to:id,text:t});document.getElementById("c-t").value="";CL.chat[id]=await cl("GET","/chat",{with:id});const e=document.getElementById("c-msgs");if(e){e.innerHTML=cMsgs(id);e.scrollTop=1e9}}catch(e){cErr(e)}}
/* moments */
SCR.cmoments=()=>{
 if(!clOn()){shell(cHead("اللحظات")+`<div class="card">سجّل دخول للسيرفر الأول.<p><button class="btn" onclick="openS('cloud')">فتح</button></p></div>`);return}
 if(CL.moments===null)cl("GET","/moments").then(r=>{CL.moments=r;if(scr==="cmoments")render()}).catch(cErr);
 shell(cHead("لحظات الأصدقاء")+`<div class="card"><textarea id="c-m" placeholder="اكتب جملة بالإنجليزي..." style="width:100%;direction:ltr;min-height:70px"></textarea><button class="btn" style="margin-top:8px" onclick="cPost()">نشر</button></div>`+((CL.moments||[]).map(m=>`<div class="card"><div style="display:flex;gap:10px;align-items:center">${av(m.by?m.by.name:"?","#0f9d94",34)}<b style="flex:1">${e9(m.by&&m.by.name)}</b><span class="small">${ago(m.at)}</span></div><p style="direction:ltr">${e9(m.text)}</p><button class="btn alt sm" onclick="cLike('${e9(m.id)}')">❤ ${e9(m.likes)}</button></div>`).join("")||'<div class="small" style="text-align:center">لسه مفيش لحظات</div>'))};
async function cPost(){const t=val("c-m").trim();if(!t)return;try{await cl("POST","/moments",{text:t});CL.moments=await cl("GET","/moments");render()}catch(e){cErr(e)}}
async function cLike(id){try{await cl("POST","/moments/like",{id});CL.moments=await cl("GET","/moments");render()}catch(e){cErr(e)}}
/* plan */
SCR.cplan=()=>{
 if(!clOn()){shell(cHead("الخطة")+`<div class="card">سجّل دخول للسيرفر الأول.<p><button class="btn" onclick="openS('cloud')">فتح</button></p></div>`);return}
 if(!CL.meFull)cl("GET","/me").then(r=>{CL.meFull=r;if(scr==="cplan")render()}).catch(cErr);
 const f=CL.meFull,pro=f&&f.user.plan==="pro";
 shell(cHead("الخطة والدفع")+`<div class="card" style="text-align:center">${say(pro?"cheer":"hi",pro?"أنت على خطة برو":"أنت على الخطة المجانية",90)}${f?`<div class="small">النهارده: رسائل AI ${e9(f.usage.ai)}/${f.limits.ai>1e6?"∞":e9(f.limits.ai)} · توليد ${e9(f.usage.gen)}/${f.limits.gen>1e6?"∞":e9(f.limits.gen)}</div>`:""}</div>
 <div class="card"><b>برو</b><div class="small">بدون حدود يومية، أصدقاء أكتر، 7 أيام تجربة.</div>${pro?"":`<p style="display:flex;gap:8px"><button class="btn" onclick="cPay('m')">شهري</button><button class="btn alt" onclick="cPay('y')">سنوي</button></p>`}</div>`)};
async function cPay(p){try{const r=await cl("POST","/plan/checkout",{plan:p});if(r.mode==="stripe")ext(r.url);else toast("الدفع لسه مش متوصل: السيرفر محتاج مفاتيح Stripe")}catch(e){cErr(e)}}
SCR.cdaily=()=>{const l=ARTICLES.filter(a=>a.cloud);shell(cHead("محتوى النهارده")+`<div class="small">اتولد من السيرفر. اضغط مقال عشان تقراه.</div>`+(l.map(a=>`<div class="card tile" onclick="scr=null;nav=[];tab='learn';art='${e9(a.id)}';render();scrollTo(0,0)"><div style="flex:1"><b>${e9(a.title)}</b><div class="small">${e9(a.topic)} · ${e9(a.lvl)}</div></div></div>`).join("")||`<div class="card">مفيش محتوى لسه. <button class="btn sm" onclick="loadDaily().then(()=>render())">حمّل</button></div>`))};
/* entry points */
const _r9=render;
render=function(){_r9();
 const app=$("#app");if(!app||document.getElementById("c9"))return;
 const card=`<div id="c9" class="card tile" onclick="openS('cloud')"><div class="ic">${IC.globe}</div><div style="flex:1"><b>السيرفر والحساب</b><div class="small">${clOn()?"متصل ✓ أصدقاء، دوري، محتوى يومي، خطة":"وصّل التطبيق بالسيرفر عشان الأصدقاء والمحتوى اليومي"}</div></div></div>`;
 if(scr==="settings")app.insertAdjacentHTML("beforeend",card)};
if(CL.base())loadDaily().then(()=>{});
/* ===== phone Back button: navigate inside the app, never leave the site ===== */
function backApp(){
 const L=document.getElementById("landing");if(L&&L.style.display!=="none")return;
 if(typeof tOn!=="undefined"&&tOn){tourEnd(false);return}
 if(document.getElementById("modal")){closeModal();return}
 if(curL){curL=null;try{speechSynthesis.cancel()}catch(e){}render();return}
 if(scr){bk();return}
 if(art){art=null;render();return}
 if(sub){sub=null;render();return}
 if(tab!=="home"){go("home");return}
}
try{history.replaceState({z:1},"")}catch(e){}
let _hp=false;
const hpush=()=>{if(_hp)return;_hp=true;try{history.pushState({z:2},"")}catch(e){}};
["pointerdown","touchstart","keydown"].forEach(ev=>addEventListener(ev,hpush,{once:false,passive:true,capture:true}));
addEventListener("popstate",()=>{backApp();try{history.pushState({z:2},"")}catch(e){}});
