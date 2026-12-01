// Zeeko mock backend. Run: node server.js   (no dependencies, Node 18+)
// Same handlers as the website's local adapter (core.js). Data saved in data.json.
const http=require("http"),fs=require("fs"),path=require("path"),url=require("url");
const core=require("./core.js");
const FILE=path.join(__dirname,"data.json");
let db=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,"utf8")):core.seed();
const save=()=>fs.writeFileSync(FILE,JSON.stringify(db));
http.createServer((req,res)=>{
 res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Headers","Content-Type,Authorization");res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");
 if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
 const u=url.parse(req.url,true);const route=req.method+" "+u.pathname.replace(/^\/api/,"");
 let body="";req.on("data",c=>body+=c);req.on("end",()=>{
  let b=u.query;try{if(body)b=JSON.parse(body)}catch(e){}
  const out=(s,o)=>{res.writeHead(s,{"Content-Type":"application/json"});res.end(JSON.stringify(o))};
  try{const d=core.handle(db,route,b);if(req.method==="POST")save();out(200,{ok:true,data:d})}
  catch(e){out(e.status||500,{ok:false,error:e.message||String(e)})}});
}).listen(process.env.PORT||8787,()=>console.log("Zeeko API on http://localhost:"+(process.env.PORT||8787)+"/api"));
