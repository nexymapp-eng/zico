// Zeeko backend v2. Node 18+, zero dependencies. Run: node server.js
// Real: accounts, tokens, daily generation scheduler, friends, chat, moments, weekly league, plan limits, Stripe webhook verification.
// Needs your keys: LLM_API_KEY (fresh AI content), STRIPE_* (real payments). See README.
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const BANK=require("./bank.js"),TOPICS=Object.keys(BANK);
const E=process.env,PORT=E.PORT||8788,FILE=E.DATA_FILE||path.join(__dirname,"data.json");
const SECRET=E.APP_SECRET||(()=>{console.warn("APP_SECRET not set: using a temporary one, tokens die on restart");return crypto.randomBytes(32).toString("hex")})();
const LIMITS={free:{ai:10,gen:3,friends:20},pro:{ai:1e9,gen:1e9,friends:500}};
const PRICES={pro_m:{usd:699,id:E.STRIPE_PRICE_PRO_M},pro_y:{usd:4999,id:E.STRIPE_PRICE_PRO_Y}};
let db=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,"utf8")):{users:{},content:{},msgs:[],moments:[],events:{},seq:1};
const save=()=>{const t=FILE+".tmp";fs.writeFileSync(t,JSON.stringify(db));fs.renameSync(t,FILE)};
const day=(d=new Date())=>d.toISOString().slice(0,10);
const week=()=>{const d=new Date();const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));t.setUTCDate(t.getUTCDate()-((t.getUTCDay()+1)%7));return day(t)}; // week starts Saturday
const clean=(t,n)=>String(t==null?"":t).replace(/[<>]/g,"").trim().slice(0,n);
const ip=c=>E.TRUST_PROXY==="1"?String(c.headers["x-forwarded-for"]||"").split(",")[0].trim()||c.ip:c.ip;
const err=(s,m)=>{const e=new Error(m);e.status=s;throw e};
const id=()=>(db.seq++).toString(36)+crypto.randomBytes(3).toString("hex");
/* ---------- auth ---------- */
const b64=s=>Buffer.from(s).toString("base64url");
const sign=p=>{const x=b64(JSON.stringify(p));return x+"."+crypto.createHmac("sha256",SECRET).update(x).digest("base64url")};
const verify=t=>{const [x,s]=String(t||"").split(".");if(!x||!s)return null;const ok=crypto.createHmac("sha256",SECRET).update(x).digest("base64url");if(s.length!==ok.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(ok)))return null;const p=JSON.parse(Buffer.from(x,"base64url"));return p.exp>Date.now()?p:null};
const hash=(pw,salt=crypto.randomBytes(16).toString("hex"))=>salt+":"+crypto.scryptSync(pw,salt,32).toString("hex");
const chk=(pw,h)=>{const [s]=h.split(":");const a=Buffer.from(hash(pw,s)),b=Buffer.from(h);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
const pub=u=>({id:u.id,name:u.name,handle:u.handle,xp:u.xp,streak:u.streak,level:u.level,plan:plan(u)});
const plan=u=>u.plan&&u.plan.until>Date.now()?u.plan.id:"free";
const token=u=>sign({uid:u.id,exp:Date.now()+30*864e5});
const rate={},teacherUse={};setInterval(()=>{const t=Date.now();for(const k in rate){rate[k]=rate[k].filter(x=>t-x<36e5);if(!rate[k].length)delete rate[k]}},6e5).unref();
const limit=(k,n,ms)=>{const t=Date.now();rate[k]=(rate[k]||[]).filter(x=>t-x<ms);if(rate[k].length>=n)err(429,"طلبات كتير، استنى شوية");rate[k].push(t)};
function usage(u,k){const d=day();u.use=u.use&&u.use.day===d?u.use:{day:d,ai:0,gen:0};return u.use}
function need(u,k){const us=usage(u),lim=LIMITS[plan(u)][k];if(us[k]>=lim)err(402,"وصلت الحد اليومي. الخطة البرو بتشيله.");us[k]++;save()}
/* ---------- daily content ---------- */
const seedN=s=>parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0,8),16);
async function llm(topic,level,date){
 if(!E.LLM_API_KEY)return null;
 const base=E.LLM_BASE_URL||"https://api.openai.com/v1",model=E.LLM_MODEL||"gpt-4o-mini";
 const r=await fetch(base+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+E.LLM_API_KEY},body:JSON.stringify({model,response_format:{type:"json_object"},messages:[{role:"user",content:`Write JSON for an English learner (level ${level}, topic ${topic}, date ${date}): {"title":"","article":"120 words","words":[{"w":"","ar":"Egyptian Arabic meaning","ex":""}] (5 items),"quiz":[{"q":"","options":["","","",""],"answer":0}] (4 items)}`}]})});
 if(!r.ok)throw new Error("LLM "+r.status);return JSON.parse((await r.json()).choices[0].message.content)}
function offline(topic,level,date){
 const bank=BANK[topic],n=seedN(date+topic+level),words=[];
 for(let i=0;i<5;i++)words.push(bank[(n+i)%bank.length]);
 const w=words.map(x=>({w:x[0],ar:x[1],ex:x[2]}));
 const all=Object.values(BANK).flat();
 const quiz=w.slice(0,4).map((x,i)=>{const wrong=[];for(let k=0;wrong.length<3;k++){const c=all[(n+i*7+k*5)%all.length][1];if(c!==x.ar&&!wrong.includes(c))wrong.push(c)}const a=(n+i)%4;const o=wrong.slice();o.splice(a,0,x.ar);return{q:`What does "${x.w}" mean?`,options:o,answer:a}});
 return{title:`${topic[0].toUpperCase()+topic.slice(1)} words for ${date}`,article:w.map(x=>x.ex).join(" "),words:w,quiz}}
async function generate(date=day(),force){
 const made=[];
 for(const t of TOPICS)for(const lv of ["A1","B1"]){
  const k=date+"|"+t+"|"+lv;if(db.content[k]&&!force)continue;
  let c=null,src="llm";try{c=await llm(t,lv,date)}catch(e){console.warn("generate fallback:",e.message)}
  if(!c){c=offline(t,lv,date);src="offline-bank"}
  db.content[k]={date,topic:t,level:lv,source:src,at:Date.now(),...c};made.push(k)}
 const keep=Object.keys(db.content).sort().slice(-TOPICS.length*2*30);for(const k of Object.keys(db.content))if(!keep.includes(k))delete db.content[k];
 if(made.length){save();console.log("generated",made.length,"items for",date)}return made.length}
const tick=()=>generate().catch(e=>console.error("tick",e.message));
/* ---------- helpers ---------- */
const need_u=(c)=>c.u||err(401,"سجّل دخول الأول");
const friendsOf=u=>Object.values(db.users).filter(x=>(u.friends||[]).includes(x.id));
function addXp(u,n){const w=week();u.wk=u.wk&&u.wk.w===w?u.wk:{w,xp:0};u.wk.xp+=n;u.xp+=n;const d=day();if(u.last!==d){const y=day(new Date(Date.now()-864e5));u.streak=u.last===y?u.streak+1:1;u.last=d}}
/* ---------- routes ---------- */
const R={
"GET /health":()=>({ok:true,users:Object.keys(db.users).length,generated_today:Object.keys(db.content).filter(k=>k.startsWith(day())).length,llm:!!E.LLM_API_KEY,stripe:!!E.STRIPE_SECRET_KEY}),
"POST /auth/signup":(c,b)=>{limit("su"+ip(c),10,36e5);const e=String(b.email||"").toLowerCase().trim();if(!/^\S+@\S+\.\S+$/.test(e))err(400,"إيميل غير صحيح");if(String(b.password||"").length<8||String(b.password).length>128)err(400,"الباسورد من 8 إلى 128 حرف");if(Object.values(db.users).some(u=>u.email===e))err(409,"الإيميل مستخدم");
 const u={id:id(),email:e,pw:hash(b.password),name:clean(b.name||e.split("@")[0],40)||"user",handle:"u"+crypto.randomBytes(3).toString("hex"),xp:0,streak:0,level:["A1","A2","B1","B2","C1","C2"].includes(b.level)?b.level:"A1",friends:[],reqIn:[],reqOut:[],created:Date.now()};db.users[u.id]=u;save();return{token:token(u),user:pub(u)}},
"POST /auth/login":(c,b)=>{limit("li"+ip(c),20,6e5);const u=Object.values(db.users).find(x=>x.email===String(b.email||"").toLowerCase().trim());if(!u||!chk(String(b.password||""),u.pw))err(401,"الإيميل أو الباسورد غلط");return{token:token(u),user:pub(u)}},
"GET /me":c=>{const u=need_u(c);const us=usage(u);return{user:pub(u),usage:us,limits:LIMITS[plan(u)],plan:u.plan||null}},
"GET /content/daily":(c,b)=>{const t=TOPICS.includes(b.topic)?b.topic:TOPICS[0],lv=b.level==="A1"?"A1":"B1";const k=day()+"|"+t+"|"+lv;const x=db.content[k];if(!x)err(503,"لسه المحتوى بيتولد");return x},
"GET /content/topics":()=>({topics:TOPICS,date:day()}),
"POST /content/generate":(c,b)=>{const u=need_u(c);need(u,"gen");return generate(day(),!!E.ADMIN_KEY&&c.headers["x-admin-key"]===E.ADMIN_KEY).then(n=>({regenerated:n}))},
"POST /progress/xp":(c,b)=>{const u=need_u(c);limit("xp"+u.id,20,6e4);const n=Math.max(0,Math.min(50,Math.floor(+b.xp||0)));if(n<=0)err(400,"xp غير صحيح");u.xpDay=u.xpDay&&u.xpDay.d===day()?u.xpDay:{d:day(),n:0};if(u.xpDay.n+n>600)err(429,"وصلت حد النقاط اليومي");u.xpDay.n+=n;addXp(u,n);save();return pub(u)},
"GET /friends":c=>{const u=need_u(c);return{friends:friendsOf(u).map(pub),incoming:(u.reqIn||[]).map(i=>db.users[i]&&pub(db.users[i])).filter(Boolean)}},
"GET /users/search":(c,b)=>{need_u(c);const q=String(b.q||"").toLowerCase();if(q.length<2)return[];return Object.values(db.users).filter(x=>x.handle.includes(q)||x.name.toLowerCase().includes(q)).slice(0,20).map(pub)},
"POST /friends/add":(c,b)=>{const u=need_u(c),o=db.users[b.id];if(!o||o.id===u.id)err(404,"مش لاقيه");if((u.friends||[]).length>=LIMITS[plan(u)].friends)err(402,"وصلت حد الأصدقاء");if(u.friends.includes(o.id))return{ok:true};if(u.reqIn.includes(o.id)){return R["POST /friends/accept"](c,{id:o.id})}if(o.reqIn.length>=100)err(429,"المستخدم عنده طلبات كتير");if(!o.reqIn.includes(u.id)){o.reqIn.push(u.id);u.reqOut.push(o.id)}save();return{ok:true,pending:true}},
"POST /friends/accept":(c,b)=>{const u=need_u(c),o=db.users[b.id];if(!o||!u.reqIn.includes(o.id))err(404,"مفيش طلب");u.reqIn=u.reqIn.filter(x=>x!==o.id);o.reqOut=o.reqOut.filter(x=>x!==u.id);u.friends.push(o.id);o.friends.push(u.id);save();return{ok:true}},
"POST /friends/remove":(c,b)=>{const u=need_u(c),o=db.users[b.id];if(o){o.friends=o.friends.filter(x=>x!==u.id)}u.friends=u.friends.filter(x=>x!==b.id);save();return{ok:true}},
"GET /league":c=>{const u=need_u(c);const w=week();const rows=[u,...friendsOf(u)].map(x=>({...pub(x),week:x.wk&&x.wk.w===w?x.wk.xp:0})).sort((a,b)=>b.week-a.week);return{week:w,rows:rows.map((r,i)=>({rank:i+1,...r}))}},
"POST /chat/send":(c,b)=>{limit("ch"+c.uid,30,6e4);const u=need_u(c);if(!u.friends.includes(b.to))err(403,"مش صديقك");const t=clean(b.text,1000);if(!t)err(400,"رسالة فاضية");const m={id:id(),from:u.id,to:b.to,text:t,at:Date.now()};db.msgs.push(m);if(db.msgs.length>20000)db.msgs.shift();save();return m},
"GET /chat":(c,b)=>{const u=need_u(c);const since=+b.since||0;return db.msgs.filter(m=>m.at>since&&((m.from===u.id&&m.to===b.with)||(m.to===u.id&&m.from===b.with))).slice(-100)},
"POST /moments":(c,b)=>{const u=need_u(c);const t=clean(b.text,500);if(!t)err(400,"اكتب حاجة");const m={id:id(),by:u.id,text:t,likes:[],at:Date.now()};db.moments.push(m);save();return m},
"GET /moments":c=>{const u=need_u(c);const ok=new Set([u.id,...u.friends]);return db.moments.filter(m=>ok.has(m.by)).slice(-50).reverse().map(m=>({...m,likes:m.likes.length,by:db.users[m.by]&&pub(db.users[m.by])}))},
"POST /moments/like":(c,b)=>{const u=need_u(c);const m=db.moments.find(x=>x.id===b.id);if(!m)err(404,"مش لاقيه");if(!m.likes.includes(u.id))m.likes.push(u.id);save();return{likes:m.likes.length}},
"POST /plan/checkout":async(c,b)=>{const u=need_u(c);const p=PRICES[b.plan==="y"?"pro_y":"pro_m"];
 if(!E.STRIPE_SECRET_KEY){return{mode:"not_configured",message:"Stripe keys missing. Set STRIPE_SECRET_KEY and STRIPE_PRICE_PRO_M/Y.",price_usd_cents:p.usd}}
 if(!p.id)err(500,"STRIPE_PRICE id missing");
 const f=new URLSearchParams({mode:"subscription","line_items[0][price]":p.id,"line_items[0][quantity]":"1",client_reference_id:u.id,customer_email:u.email,success_url:(E.PUBLIC_URL||"http://localhost")+"/?paid=1",cancel_url:(E.PUBLIC_URL||"http://localhost")+"/?paid=0","subscription_data[trial_period_days]":"7"});
 const r=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+E.STRIPE_SECRET_KEY,"Content-Type":"application/x-www-form-urlencoded"},body:f});const j=await r.json();if(!r.ok)err(502,j.error&&j.error.message||"Stripe error");return{mode:"stripe",url:j.url}},
"POST /plan/dev-grant":(c,b)=>{const u=need_u(c);if(E.ALLOW_DEV_GRANT!=="1")err(403,"disabled");u.plan={id:"pro",until:Date.now()+30*864e5};save();return pub(u)},
"POST /teacher":async(c,b)=>{
 const T=require("./teacher.js");
 if(!E.GEMINI_API_KEY){const r=T.keyMissing();err(r.status,r.body.message)}
 const who=c.uid||ip(c),session=String(b.session||"").slice(0,60);
 const caps={day:+E.TEACHER_DAY_CAP||T.CAPS.day,week:+E.TEACHER_WEEK_CAP||T.CAPS.week,session:+E.TEACHER_SESSION_CAP||T.CAPS.session};
 const k="teacher:"+who;teacherUse[k]=teacherUse[k]||T.blankUsage();
 const a=T.allow(teacherUse[k],Date.now(),session,caps);
 if(!a.ok){const r=T.limitReached(a.reason,caps);err(r.status,r.body.message)}
 const p=T.buildPrompt({target:b.target,situation:b.situation,level:b.level,history:b.history,message:b.message});
 let reply="";
 try{reply=await T.callGemini({key:E.GEMINI_API_KEY,model:E.GEMINI_MODEL,system:p.system,user:p.user})}
 catch(e){if(e.status===429)err(429,"المدرّس مشغول دلوقتي، جرب بعد شوية");err(502,"المدرّس مش متاح دلوقتي، جرب تاني")}
 teacherUse[k]=T.consume(teacherUse[k],Date.now(),session);
 return{reply:reply,session:session}},
"POST /webhooks/stripe":(c)=>{if(!E.STRIPE_WEBHOOK_SECRET)err(503,"webhook secret not set");const sig=String(c.headers["stripe-signature"]||"");const p=Object.fromEntries(sig.split(",").map(x=>x.split("=")));const exp=crypto.createHmac("sha256",E.STRIPE_WEBHOOK_SECRET).update(p.t+"."+c.raw).digest("hex");
 if(!p.v1||p.v1.length!==exp.length||!crypto.timingSafeEqual(Buffer.from(p.v1),Buffer.from(exp)))err(400,"bad signature");if(Math.abs(Date.now()/1e3-+p.t)>300)err(400,"stale");
 const ev=JSON.parse(c.raw);if(db.events[ev.id])return{dup:true};db.events[ev.id]=1;const o=ev.data.object;
 if(ev.type==="checkout.session.completed"&&db.users[o.client_reference_id]){db.users[o.client_reference_id].plan={id:"pro",until:Date.now()+35*864e5};db.users[o.client_reference_id].stripeCustomer=o.customer}
 if(ev.type==="invoice.paid"){const u=Object.values(db.users).find(x=>x.stripeCustomer===o.customer);if(u)u.plan={id:"pro",until:Date.now()+35*864e5}}
 if(ev.type==="customer.subscription.deleted"){const u=Object.values(db.users).find(x=>x.stripeCustomer===o.customer);if(u)u.plan={id:"free",until:0}}
 save();return{ok:true}},
};
http.createServer((req,res)=>{
 res.setHeader("Access-Control-Allow-Origin",E.CORS_ORIGIN||"*");res.setHeader("Access-Control-Allow-Headers","Content-Type,Authorization");res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");
 if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
 const u=new URL(req.url,"http://x");const route=req.method+" "+u.pathname.replace(/^\/api/,"");
 let raw="";req.on("data",x=>{raw+=x;if(raw.length>1e5)req.destroy()});req.on("end",async()=>{
  const out=(s,o)=>{res.writeHead(s,{"Content-Type":"application/json"});res.end(JSON.stringify(o))};
  try{let b=Object.fromEntries(u.searchParams);try{if(raw&&!route.includes("webhooks"))b={...b,...JSON.parse(raw)}}catch(e){err(400,"bad json")}
   const h=R[route];if(!h)err(404,"no route");const ctx={headers:req.headers,raw,ip:req.socket.remoteAddress};
   const a=String(req.headers.authorization||"").replace(/^Bearer /,"");const p=a&&verify(a);if(p&&db.users[p.uid]){ctx.u=db.users[p.uid];ctx.uid=p.uid}
   out(200,{ok:true,data:await h(ctx,b)})}catch(e){out(e.status||500,{ok:false,error:e.message})}})
}).listen(PORT,()=>{console.log("Zeeko API v2 on :"+PORT);tick();setInterval(tick,36e5)});
