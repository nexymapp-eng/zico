/* ===== extra12: calmer layout. Fewer things on each screen, same identity ===== */
const _r12=render;
function z12fold(card,label){if(!card||card.dataset.z12)return;card.dataset.z12=1;card.classList.add("z12f");
 const kids=[...card.children];const head=kids[0];if(!head)return;
 const body=document.createElement("div");body.className="z12b";kids.slice(1).forEach(k=>body.appendChild(k));card.appendChild(body);
 head.classList.add("z12h");head.insertAdjacentHTML("beforeend",'<span class="z12c">‹</span>');
 head.onclick=()=>card.classList.toggle("open")}
function z12hideSec(txt){document.querySelectorAll("#app .sech").forEach(s=>{const h=s.querySelector("h2");if(h&&h.textContent.trim()===txt){const n=s.nextElementSibling;s.classList.add("z12x");if(n)n.classList.add("z12x")}})}
render=function(){_r12();
 const A=document.getElementById("app");if(!A)return;
 A.querySelectorAll('.apphead .stat[title="نقاط اليوم"],.apphead button[aria-label="الصوت"]').forEach(e=>e.classList.add("z12x"));
 if(typeof curL!=="undefined"&&curL)return;
 if(!scr&&tab==="home"){[...A.querySelectorAll(".card")].forEach(c=>{if(c.querySelector(".quest"))z12fold(c)})}
 if(!scr&&tab==="learn"){z12hideSec("كلمة اليوم")}
 if(!scr&&tab==="practice"&&!sub){const w=A.querySelector(".card.week");if(w)z12fold(w)}
 if(!scr&&tab==="comm"){z12hideSec("أصحابك")}
 document.body.classList.add("z12")}
;/* lock background height to the biggest viewport seen (large viewport when supported), so it never resizes while scrolling */
(function(){const go=()=>{const r=document.documentElement;let m=0;const pr=document.createElement("div");pr.style.cssText="position:fixed;top:0;left:0;width:1px;height:100vh;visibility:hidden;pointer-events:none";if(window.CSS&&CSS.supports&&CSS.supports("height","100lvh"))pr.style.height="100lvh";document.body.appendChild(pr);
const set=()=>{const h=Math.max(window.innerHeight,pr.offsetHeight);if(h>m+2){m=h;r.style.setProperty("--bgh",m+"px")}};set();setTimeout(set,200);setTimeout(set,1200);window.addEventListener("load",set);window.addEventListener("scroll",set,{passive:true});window.addEventListener("resize",set,{passive:true});window.addEventListener("orientationchange",()=>{m=0;setTimeout(set,300)})};if(document.body)go();else addEventListener("DOMContentLoaded",go)})();
