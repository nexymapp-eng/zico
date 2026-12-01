const core=require("./core.js");const paths={};
for(const [r,d] of Object.entries(core.routes)){const [m,p]=r.split(" ");paths["/api"+p]=paths["/api"+p]||{};const o={summary:d.summary,responses:{200:{description:"{ok:true,data:...}"},400:{description:"{ok:false,error:'message'}"}}};
 if(m==="POST")o.requestBody={content:{"application/json":{example:d.example}}};else o.parameters=Object.keys(d.example).map(k=>({name:k,in:"query",schema:{type:"string"}}));
 paths["/api"+p][m.toLowerCase()]=o}
require("fs").writeFileSync(__dirname+"/openapi.json",JSON.stringify({openapi:"3.0.3",info:{title:"Zeeko API",version:"1.0",description:"Every feature of the app. Auth: add Bearer token in production (not enforced in the mock). AI routes are rule-based in the mock; replace with an LLM. Payment routes need Stripe or similar. Voice rooms/video need WebRTC (LiveKit/Daily). Push needs FCM."},servers:[{url:"http://localhost:8787"}],paths},null,1));
console.log(Object.keys(core.routes).length+" routes");
