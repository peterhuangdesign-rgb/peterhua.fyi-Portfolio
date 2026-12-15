/* Site router.
   Every visit opens on #home: who Peter is in a few lines, then three featured projects.
   The scroll story (#story) is optional, opened from the "Read my story" button on Profile. */
(function(){
const {awardHTML,wireCase,DATA,CONTACT,THEMES,THEME_ALIAS,caseHTML,ctxHTML,metaIn,profileHTML,resumeHTML,wireProfile,Fog,reduce,esc}=Presence;
const $=id=>document.getElementById(id);
const main=$("main"),nav4=$("nav4"),sub=$("sub"),subList=$("sub-list"),prog=$("prog"),story=$("story");
const byId=id=>DATA.all.find(p=>p.id===id);
const SECTIONS={research:DATA.researchAll,design:DATA.design};
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- background ---------- */
const S=Fog($("gl"),{blob:true,blobAt:()=>[.95,.5]});
/* per-page background strength: thin 1 = plain page colour, calm 1 = lens subdued */
const BG={story:[.45,0],home:[.72,0],research:[.84,.3],design:[.84,.3],page:[.97,1]};
function setBg(k){const [t,c]=BG[k]||BG.page;S.thinT=t;S.calmT=c;S.blob=k==="home"&&innerWidth>1560?1:0;S.pause=!BG[k]||k==="page";S.wake&&S.wake()}

/* ---------- themes: Land ⇄ Sea, one toggle ----------
   The button shows the swatch of the theme it switches TO. */
const themesEl=document.querySelector(".themes");
const TNAMES={land:"Land",sea:"Sea"};
const tbtn=document.createElement("button");tbtn.className="th";tbtn.type="button";tbtn.innerHTML=`<i aria-hidden="true"></i>`;themesEl.appendChild(tbtn);
tbtn.onclick=()=>setTheme(document.documentElement.dataset.theme==="sea"?"land":"sea",true);
function setTheme(id,save){id=THEME_ALIAS[id]||id;if(!THEMES[id])id="land";
  /* switch every colour in the same frame: hover transitions would otherwise lag behind the text */
  const R=document.documentElement;R.classList.add("theme-switch");requestAnimationFrame(()=>requestAnimationFrame(()=>R.classList.remove("theme-switch")));document.documentElement.dataset.theme=id;S.theme=THEMES[id];S.wake&&S.wake();
  const next=id==="sea"?"land":"sea";tbtn.dataset.t=next;tbtn.setAttribute("aria-label",`Switch to ${TNAMES[next]} theme`);tbtn.title=`${TNAMES[next]} theme`;
  if(save){store.set("ph-theme",id);if(!S.still&&!reduce){S.revT=1;S.wake&&S.wake();setTimeout(()=>S.revT=0,600)}}}
setTheme(store.get("ph-theme")||"land");

/* ---------- rail ---------- */
nav4.innerHTML=[["research","Research"],["design","Design"],["profile","Profile"],["contact","Contact"],["fun","Side Projects"],["blog","Blog"]]
  .map(([id,t])=>`<li><a href="#${id}" data-sec="${id}">${t}</a></li>`).join("");
/* Résumé + Email: one pair, same labels and behaviour everywhere (rail, home on phones, contact).
   Résumé opens an in-site page (the PDF embedded, plus a download), so it works inside sandboxed previews.
   Email opens the mail app and also copies the address, so it still works where mailto is blocked. */
const ctaPair=()=>`<div class="cta"><a class="btn" href="#resume" data-cta="resume">Résumé</a><a class="btn" href="mailto:${CONTACT.email}" data-cta="email">Email</a></div>`;
$("rail-foot").innerHTML=ctaPair();
async function copyEmail(){try{await navigator.clipboard.writeText(CONTACT.email);return true}catch(e){
  try{const t=document.createElement("textarea");t.value=CONTACT.email;t.setAttribute("readonly","");t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();const ok=document.execCommand("copy");t.remove();return ok}catch(_){return false}}}
document.addEventListener("click",async e=>{const a=e.target.closest('[data-cta="email"],#copy');if(!a)return;
  if(a.id==="copy")e.preventDefault();
  const ok=await copyEmail();const mail=a.dataset.cta==="email";
  toast(ok?(mail?`Opening your mail app. Address copied: ${CONTACT.email}`:`Email copied: ${CONTACT.email}`):CONTACT.email)});

/* ---------- main logo (profile) ----------
   p and h stay; the rest rolls through PAIRS, then back to the name.
   To add a pair, write both words without their first letter: ["ianist","…"] is pianist / h….
   Keep each h-word no wider than "human factors" so it never wraps.
   Screen readers get one label. Pause button for motion that repeats; reduced motion shows the name, still. */
const PAIRS=[["eter","uang"],["sychology","uman factors"],["rototype","ypothesis"],["roduct","euristics"]];
/* the roll lists end with a copy of the first pair, so the loop always moves forward and snaps back unseen */
const LOOP=[...PAIRS,PAIRS[0]];
const ARR=`<span class="arr" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M3 9H15M10 4L15 9L10 14"/></svg></span>`;
const roll=list=>`<span class="phm-w"><span class="phm-r">${list.map((w,i)=>`<span${i?' class="lt"':""}>${w}</span>`).join("")}</span></span>`;
const PHM_LABEL="Peter Huang. The p and h also stand for "+PAIRS.slice(1).map(([a,b])=>`p${a} and h${b}`).join(", ")+".";
const PHM=`<figure class="phm" role="img" aria-label="${PHM_LABEL}" style="--n:${LOOP.length};--k:0">
  <div class="phm-t" aria-hidden="true"><span class="phm-l"><span>p</span>${roll(LOOP.map(x=>x[0]))}</span><span class="phm-bar"></span><span class="phm-l h"><span>h</span>${roll(LOOP.map(x=>x[1]))}</span></div></figure>
  <div class="phm-act"><button class="replay phm-toggle" type="button" aria-pressed="false">Pause animation</button></div>`;
let phmT=null;
function wireLogo(root){
  clearInterval(phmT);phmT=null;
  const f=root.querySelector(".phm"),b=root.querySelector(".phm-toggle");if(!f)return;
  if(reduce){b.hidden=true;return}
  let k=0;
  const run=()=>{phmT=setInterval(()=>{k++;f.style.setProperty("--k",k);
    /* reached the copy of the first pair: once both words have rolled in, jump to the real first pair with no motion */
    if(k===PAIRS.length)setTimeout(()=>{f.classList.add("snap");k=0;f.style.setProperty("--k",0);void f.offsetWidth;f.classList.remove("snap")},1000)},2800)};
  run();
  b.onclick=()=>{const on=!!phmT;if(on){clearInterval(phmT);phmT=null}else run();
    b.textContent=on?"Play animation":"Pause animation";b.setAttribute("aria-pressed",String(on))};
}

/* ---------- home intro: typed out over about one second, once per visit ----------
   The full sentence holds its space from the start (no layout jump) and is what screen readers get. */
const TYPE_MS=1000;
let typed=false,twT=null;
function typeIntro(root){
  cancelAnimationFrame(twT);
  const p=root.querySelector(".mission");if(!p)return;
  if(typed||reduce)return;typed=true;
  const full=p.textContent.trim(),mark=p.innerHTML;
  p.innerHTML=`<span class="sr">${esc(full)}</span><span class="tw" aria-hidden="true"><span class="tw-g">${mark}</span><span class="tw-l"></span></span>`;
  const l=p.querySelector(".tw-l");let t0=null;
  const tick=t=>{if(t0===null)t0=t;const k=Math.min(1,(t-t0)/TYPE_MS);l.textContent=full.slice(0,Math.round(k*full.length));
    if(k<1)twT=requestAnimationFrame(tick);else l.classList.add("done")};
  setTimeout(()=>{twT=requestAnimationFrame(tick)},250);
}

/* ---------- pages ---------- */
const idxRows=list=>`<ol class="idx">${list.map(p=>`<li><a href="#${p.id}"><span class="t">${esc(p.t)}</span><span class="k">${esc(p.tag)}</span></a></li>`).join("")}</ol>`;
const workBlock=p=>`<article class="work${p.kind==="research"?" r":""}" id="w-${p.id}" data-id="${p.id}"><a href="#${p.id}">
  <div class="work-h"><h2>${esc(p.t)}${p.award?awardHTML(p.award,1):""}</h2>${ARR}</div>
  ${ctxHTML(p.ctx)}${p.line?`<p class="line">${esc(p.line)}</p>`:""}
  ${p.hero?`<img class="work-img" src="${p.hero.src}" alt="" loading="lazy"${p.hero.w?` width="${p.hero.w}" height="${p.hero.h}"`:""}>`:""}</a></article>`;
/* Featured work: three projects, one after another, research first. Chorvivo is under wraps: Profile > Work only.
   kind = research, design, or both; format = what it was (startup, paper, design-a-thon).
   img = a picture of the work; until there is one, the slot shows what belongs there. */
const FEATURED=[
  {id:"connection",kind:"UX research",format:"Self-directed · 7 interviews",year:"2025",img:"media/paper-codebook.webp",w:1355,h:882,alt:"The paper’s codebook (Appendix B): theme, codes, definitions and participant quotes",
    line:"How relationships through technology relate to life satisfaction among emerging adults. 7 semi-structured interviews, grounded-theory coding, and a 27-page paper."},
  {id:"glenergy",kind:"UX design + research",format:"Dark patterns study · Team of 3",year:"2025",img:"media/glenergy/feature.webp",w:1728,h:1100,alt:"Glenergy high-fidelity screen: the Give Back retirement plan page, $1 to $2 employer match",
    line:"A design of an Employee Onboarding Portal that incentivizes users to choose cost-effective options for the distributor/business. We tested to identify the effectiveness of “Dark Patterns” and discern perceptions of AI integration in business applications."},
  {id:"resilience",kind:"UX research",format:"Mixed methods · Survey (n = 52) + interview",year:"2025",img:"media/resilience-card.webp",w:1414,h:920,alt:"Charts from the paper: Cronbach’s alpha for the three scales, and neuroticism explaining 22.5% of the variance in life satisfaction (r = −.474)",
    line:"How does neuroticism shape life satisfaction in young adults, and does resilience mediate that relationship?"}
];
const featBlocks=()=>FEATURED.map((f,i)=>{const p=byId(f.id);if(!p)return"";
  return `<article class="fw"><a href="#${p.id}">
    <div class="fw-h"><span class="fw-t">${esc(p.t)}${p.award?awardHTML(p.award,1):""}</span>${ARR}</div>
    ${ctxHTML(p.ctx)}
    ${f.img?`<img class="fw-img" src="${f.img}" alt="${esc(f.alt||"")}" loading="lazy"${f.w?` width="${f.w}" height="${f.h}"`:""}>`:""}</a></article>`}).join("");
/* Map (Home, 15 Dec): every project by section, with a line where one piece led to another (Wayfarer from the Technology paper,
   the blog essay from the Steam census). Wide: four columns, lines drawn between them. Narrow: each linked piece nested under its source.
   Built from DATA and Blog.POSTS. Thrive stays off (map:false): it is linked from Side Projects only. */
const mapNode=(x,rel)=>{const ext=!/^#/.test(x.href);return `<a class="sm-i" href="${x.href}" data-k="${esc(x.k)}"${ext?' target="_blank" rel="noopener"':""}><i class="sm-n" aria-hidden="true"></i><span class="sm-t">${esc(x.t)}${rel&&rel.length?`<span class="sr sm-rel">, led to ${esc(rel.map(r=>r.t).join(" and "))}</span>`:""}${ext?'<span class="sr"> (opens in a new tab)</span>':""}</span></a>`};
function mapData(){
  const R=DATA.research.map(p=>({k:"#"+p.id,t:p.short,href:"#"+p.id})),
    D=DATA.design.map(p=>({k:"#"+p.id,t:p.short,href:"#"+p.id,from:p.alias?"#"+p.alias:null})),
    F=DATA.fun.filter(f=>f.map!==false).map(f=>({k:f.open?f.open[1]:"#fun/"+f.short,t:f.short||f.t,href:f.open?f.open[1]:"#fun",grp:f.grp})),
    B=Blog.POSTS.map(p=>({k:"#blog/"+p.slug,t:p.short||p.t,href:"#blog/"+p.slug,from:p.from||null})),all=[...R,...D,...F,...B];
  return {all,links:all.filter(x=>x.from&&all.some(y=>y.k===x.from)).map(x=>[x.from,x.k]),
    cols:[["Research","#research",[["",R]]],["Design","#design",[["",D]]],["Side Projects","#fun",["Games","Tools","Music"].map(g=>[g,F.filter(f=>f.grp===g)]).filter(g=>g[1].length)],["Blog","#blog",[["",B]]]]}}
function mapHTML(){const M=mapData(),kids=k=>M.links.filter(l=>l[0]===k).map(l=>M.all.find(x=>x.k===l[1]));
  const li=x=>{const c=kids(x.k);return `<li>${mapNode(x,c)}${c.length?`<ul class="sm-sub">${c.map(y=>`<li>${mapNode(y)}</li>`).join("")}</ul>`:""}</li>`};
  return `<section class="smap" aria-labelledby="map-h"><h2 class="label feat-h" id="map-h">Map</h2><div class="sm-cols">${M.cols.map(([h,href,groups])=>`<div class="sm-col"><h3 class="sm-h"><a href="${href}">${esc(h)}</a></h3>${groups.map(([g,items])=>`${g?`<h4 class="sm-g">${esc(g)}</h4>`:""}<ul class="sm-l">${items.map(li).join("")}</ul>`).join("")}</div>`).join("")}<svg class="sm-w" aria-hidden="true"></svg></div></section>`}
let mapRO=null;
function wireMap(root){const m=root.querySelector(".smap");if(!m)return;const box=m.querySelector(".sm-cols"),svg=m.querySelector(".sm-w"),M=mapData();
  const top=k=>[...box.querySelectorAll(".sm-l>li>.sm-i")].find(e=>e.dataset.k===k);
  const draw=()=>{svg.innerHTML="";if(getComputedStyle(box).getPropertyValue("--wide").trim()!=="1")return;
    const b=box.getBoundingClientRect();svg.setAttribute("width",b.width);svg.setAttribute("height",b.height);svg.setAttribute("viewBox",`0 0 ${b.width} ${b.height}`);
    M.links.forEach(([a,z])=>{const A=top(a),Z=top(z);if(!A||!Z)return;
      const t=A.querySelector(".sm-t").getBoundingClientRect(),n=Z.querySelector(".sm-n").getBoundingClientRect(),ca=A.closest(".sm-col").getBoundingClientRect(),cz=Z.closest(".sm-col").getBoundingClientRect();
      const x1=Math.round(t.right-b.left+10),y1=Math.round(t.top+t.height/2-b.top),x2=Math.round(n.left-b.left-6),y2=Math.round(n.top+n.height/2-b.top),xm=Math.round((ca.right+cz.left)/2-b.left),d=`data-a="${esc(a)}" data-z="${esc(z)}"`;
      svg.insertAdjacentHTML("beforeend",`<path d="M${x1} ${y1}H${xm}V${y2}H${x2}" ${d}/><rect x="${x1-3}" y="${y1-3}" width="6" height="6" ${d}/>`)})};
  const lit=k=>{const s=new Set();M.links.forEach(([a,z])=>{if(a===k||z===k){s.add(a);s.add(z)}});
    box.querySelectorAll(".sm-i").forEach(e=>e.classList.toggle("on",s.has(e.dataset.k)));svg.querySelectorAll("[data-a]").forEach(e=>e.classList.toggle("on",e.dataset.a===k||e.dataset.z===k))};
  box.querySelectorAll(".sm-i").forEach(a=>{const k=a.dataset.k;a.addEventListener("pointerenter",()=>lit(k));a.addEventListener("pointerleave",()=>lit(""));a.addEventListener("focus",()=>lit(k));a.addEventListener("blur",()=>lit(""))});
  draw();if(document.fonts)document.fonts.ready.then(()=>{if(box.isConnected)draw()});
  if(mapRO)mapRO.disconnect();let t=0;mapRO=new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>{if(box.isConnected)draw();else mapRO.disconnect()},80)});mapRO.observe(box)}
/* Fun: line drawings, one per project. Lines ease in when the card enters view (opacity only); reduced motion shows them at once. */
const FUNART={
  wave:`<path d="M14 178H186"/><rect x="22" y="106" width="8" height="28" class="fill"/><rect x="38" y="88" width="8" height="64" class="fill"/><rect x="54" y="72" width="8" height="96" class="fill"/><rect x="70" y="92" width="8" height="56" class="fill"/><rect x="86" y="108" width="8" height="24" class="fill"/><path d="M104 150L124 140L144 116L162 82L176 48" class="acc"/><rect x="170" y="36" width="14" height="14" class="fill acc"/><path d="M124 178V140M144 178V116M162 178V82" class="fade"/>`,
  branch:`<path d="M100 186V112"/><path d="M100 140L58 98"/><path d="M58 98L40 62" class="fade"/><path d="M100 124L148 80"/><path d="M148 80L160 40" class="acc"/><path d="M148 80L178 72" class="fade"/><path d="M100 112L96 30"/><path d="M96 30L72 18" class="fade2"/><path d="M58 98L24 104" class="fade2"/>`,
  lanes:`<rect x="22" y="22" width="156" height="156"/><path d="M40 160L160 40" class="acc"/><path d="M40 160V40H160"/><path d="M40 160H160V40"/><rect x="30" y="150" width="20" height="20" class="fill"/><rect x="150" y="30" width="20" height="20" class="fill"/>`,
  berg:`<path d="M12 84H188"/><path d="M70 84L92 44L106 60L118 48L134 84"/><path d="M70 84L46 132L80 176L150 168L168 118L134 84" class="fade"/><rect x="86" y="112" width="10" height="10" class="fill acc"/><rect x="116" y="132" width="10" height="10" class="fill"/><rect x="72" y="146" width="10" height="10" class="fill"/>`,
  staff:`<path d="M16 64H184"/><path d="M16 82H184"/><path d="M16 100H184"/><path d="M16 118H184"/><path d="M16 136H184"/><rect x="44" y="112" width="14" height="12" class="fill"/><path d="M58 118V70"/><rect x="84" y="94" width="14" height="12" class="fill acc"/><path d="M98 100V52"/><rect x="124" y="76" width="14" height="12" class="fill"/><path d="M138 82V34"/><rect x="156" y="104" width="14" height="12" class="fill"/><path d="M170 110V62"/>`,
  watch:`<rect x="30" y="30" width="28" height="28"/><rect x="72" y="30" width="28" height="28" class="fill"/><rect x="114" y="30" width="28" height="28"/><rect x="156" y="30" width="14" height="28" class="fade"/><rect x="30" y="72" width="28" height="28" class="fill"/><rect x="72" y="72" width="28" height="28"/><rect x="114" y="72" width="28" height="28" class="fill acc"/><rect x="156" y="72" width="14" height="28" class="fade"/><rect x="30" y="114" width="28" height="28"/><rect x="72" y="114" width="28" height="28" class="fill"/><rect x="114" y="114" width="28" height="28" class="fade2"/><rect x="156" y="114" width="14" height="28" class="fade2"/><path d="M30 166H170"/>`,
  codes:`<rect x="34" y="22" width="132" height="156"/><path d="M52 52H148"/><path d="M52 72H130" class="fade"/><path d="M52 92H142"/><path d="M52 112H120" class="fade"/><path d="M52 132H146"/><path d="M52 152H110" class="fade"/><rect x="170" y="46" width="12" height="12" class="fill acc"/><rect x="170" y="86" width="12" height="12" class="fill"/><rect x="170" y="126" width="12" height="12" class="fill acc"/>`,
  heur:`<rect x="34" y="26" width="132" height="148"/><path d="M34 63H166M34 100H166M34 137H166"/><path d="M74 26V174" class="fade"/><rect x="46" y="37" width="16" height="16" class="fill acc"/><rect x="46" y="74" width="16" height="16" class="fill"/><rect x="46" y="111" width="16" height="16"/><rect x="46" y="148" width="16" height="16" class="fill"/><path d="M86 45H150M86 82H134M86 119H156M86 156H118" class="fade"/>`,
  cairn:`<path d="M14 178H186"/><path d="M30 178L42 142L80 124L140 122L172 146L168 178"/><path d="M52 160L104 146L158 154" class="fade"/><path d="M72 120L78 94L108 80L136 86L150 108L146 118Z"/><path d="M90 106L136 100" class="fade2"/><path d="M94 78L100 52L118 42L134 54L130 76Z" class="acc"/>`,
  tail:`<path d="M18 178H186"/><rect x="26" y="34" width="18" height="144" class="fill acc"/><rect x="52" y="98" width="18" height="80"/><rect x="78" y="128" width="18" height="50"/><rect x="104" y="146" width="18" height="32" class="fade"/><rect x="130" y="156" width="18" height="22" class="fade"/><rect x="156" y="164" width="18" height="14" class="fade2"/>`,
  rings:`<path d="M100 40C140 40 168 64 166 100C164 138 134 162 98 160C60 158 34 132 36 98C38 64 64 40 100 40Z" class="fade2"/><path d="M102 62C128 62 146 78 144 102C142 126 122 140 98 138C74 136 58 120 60 98C62 76 78 62 102 62Z" class="fade"/><path d="M104 84C116 84 124 92 123 103C122 114 112 120 101 119C90 118 83 110 84 100C85 90 93 84 104 84Z"/><rect x="98" y="96" width="10" height="10" class="fill acc"/>`};
function wireFun(root){const cs=[...root.querySelectorAll(".fun-c")];if(reduce||!("IntersectionObserver" in window)){cs.forEach(c=>c.classList.add("in"));return}
  const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");ob.unobserve(e.target)}}),{threshold:.35});cs.forEach(c=>ob.observe(c))}
const PAGES={
  home:()=>`<div class="hi"><div class="hi-txt"><h1 class="ph1 greet">Hello! I’m Peter Huang.</h1>
    <p class="mission">I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.</p>
    <dl class="hi-facts"><div><dt>Education</dt><dd>NYU, B.S. Applied Psychology · GPA 3.57<span class="hi-sub">Minor: Integrated Design &amp; Media (HCI)</span></dd></div><div><dt>Now</dt><dd>Founding Designer at Chorvivo</dd></div><div><dt>Next</dt><dd>Open to Research and Design roles</dd></div></dl>
    <div class="hi-act">${ctaPair()}</div></div>
    <img class="hi-photo" src="media/me-smile.jpg" alt="Peter Huang, smiling, in a cap" width="556" height="520"></div>
    <h2 class="label feat-h">Projects</h2>${featBlocks()}
    <p class="fw-more"><a href="#research">All research</a><a href="#design">All design</a></p>
    ${mapHTML()}`,
  fun:()=>`<h1 class="ph1">Side Projects</h1><div class="fun">${DATA.fun.map(f=>`<article class="fun-c"><svg class="fun-art" viewBox="0 0 200 200" aria-hidden="true">${FUNART[f.art].replace(/<(path|rect)/g,(m,tag,k)=>m)}</svg><div class="fun-b"><h2 class="fun-t">${esc(f.t)}</h2>${ctxHTML(f.ctx)}<p>${esc(f.line)}</p>${f.open?`<p class="fun-go"><a class="btn" href="${f.open[1]}"${f.open[1][0]==="#"?"":' target="_blank" rel="noopener"'} aria-label="${esc(f.open[0])}: ${esc(f.t)}${f.open[1][0]==="#"?"":" (opens in a new tab)"}">${esc(f.open[0])}${f.open[1][0]==="#"?" →":" ↗"}</a></p>`:""}</div></article>`).join("")}</div>`,
  indie:()=>Indie.html(),
  sells:()=>"",
  tga:()=>"",
  blog:()=>Blog.index(),
  post:()=>"",
  heuristics:()=>Heuristics.html(),
  research:()=>`<h1 class="ph1">Research</h1>${DATA.research.map(workBlock).join("")}`,
  design:()=>`<h1 class="ph1">Design</h1>${DATA.design.map(workBlock).join("")}`,
  profile:()=>`<div class="case">${profileHTML({h:"h1"}).replace('<h1 class="c-t">Profile</h1>',`<h1 class="sr">Profile</h1><div class="phm-hero">${PHM}</div>`)}</div>`,
  resume:()=>`<h1 class="ph1">Résumé</h1>
    <div class="cv-act"><a class="btn" href="${CONTACT.resume}" download="Peter-Huang-Resume.pdf">Download PDF</a><a class="btn" href="${CONTACT.resume}" target="_blank" rel="noopener">Open PDF</a><a class="btn" href="mailto:${CONTACT.email}" data-cta="email">Email</a></div>
    <div class="case cv-html">${resumeHTML().replace('<p class="cv-top"><span>Human factors focus</span><a class="btn" href="${CONTACT.resume}" target="_blank" rel="noopener">Open PDF</a></p>','')}</div>`,
  contact:()=>`<h1 class="ph1 contact-h">Seems like you’re curious!</h1>
    <p class="contact-sub">I’m open to connecting and collaborating on new projects!</p>
    <div class="contact-mail"><output id="mail">${CONTACT.email}</output></div>
    <div class="contact-act">${ctaPair()}<button class="btn" id="copy" type="button">Copy email</button></div>
    <dl class="kv"><dt>LinkedIn</dt><dd><a href="${CONTACT.linkedin}" target="_blank" rel="noopener">${CONTACT.linkedinLabel}</a></dd>
      <dt>Based in</dt><dd>${CONTACT.city}</dd></dl>`
};
function projectPage(p){const list=p.kind==="design"?DATA.design:DATA.researchAll,i=list.indexOf(p),prev=list[(i+list.length-1)%list.length],next=list[(i+1)%list.length];
  const sec=p.kind==="design"?"Design":"Research";
  return `<p class="back"><a class="back-a" href="#${p.kind}" aria-label="Back to ${sec}">← ${sec}</a></p><div class="case">${caseHTML(p,{h:"h1"}).replace('class="fig"','class="fig hero"')}</div>
  <nav class="pager" aria-label="More ${sec.toLowerCase()}"><a href="#${prev.id}"><span class="label">Previous</span><b>${esc(prev.short)}</b></a><a href="#${next.id}"><span class="label">Next</span><b>${esc(next.short)}</b></a></nav>`}

/* ---------- story (first visit) ----------
   Three chapters, one sentence each.
   1 · app tiles pop up one by one, stacked close together, then drift apart (closer / distanced).
   2 · research ↔ theory ↔ practice, drawn as a line diagram.
   3 · the sentence alone for now (illustration options are a separate project).
   Drawings are drawn with scroll, held, then erased in the direction they were drawn. */
const arrow=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=11,w=.45;const hd=(x,y,dir)=>{const b=a+(dir?0:Math.PI);return `M${(x-h*Math.cos(b-w)).toFixed(1)} ${(y-h*Math.sin(b-w)).toFixed(1)} L${x} ${y} L${(x-h*Math.cos(b+w)).toFixed(1)} ${(y-h*Math.sin(b+w)).toFixed(1)}`};
  return [{d:`M${x1} ${y1} L${x2} ${y2}`},{d:hd(x2,y2,1)},{d:hd(x1,y1,0)}]};
const hex=(cx,cy)=>({d:`M${cx-66} ${cy} L${cx-46} ${cy-28} L${cx+46} ${cy-28} L${cx+66} ${cy} L${cx+46} ${cy+28} L${cx-46} ${cy+28} Z`});
/* Experience timeline: one node per step, drawn on as the reader scrolls. Earlier steps stay drawn ("keep"); the timeline is not erased between steps ("hold"). */
const sq=(cx,cy)=>({d:`M${cx-7} ${cy-7} H${cx+7} V${cy+7} H${cx-7} Z`});
const TL_X=56,TL=[["Psychology",30],["Observation",94],["Behavioral data",158],["Usability testing",222],["Design + research",286],["Human factors",350]];
const tlStep=j=>{const art=[],labels=[];TL.slice(0,j+1).forEach(([t,y],m)=>{if(m)art.push({d:`M${TL_X} ${TL[m-1][1]+7} V${y-7}`});art.push(sq(TL_X,y));labels.push([t,TL_X+28,y,"start"])});
  return {art,labels,keep:j?2*j-1:0,keepT:j,hold:true}};
const STORY=[
  {s:"Technology can bring us closer, or distance us from each other.",art:[]},
  {s:"How we use this power depends upon how we research, develop, and apply it in society.",labels:[["Practice",200,95],["Research",88,300],["Theory",312,300]],
    art:[hex(200,95),...arrow(166,126,104,266),hex(88,300),...arrow(156,300,244,300),hex(312,300),...arrow(296,266,234,126)]},
  {s:"I studied Applied Psychology at NYU, building a foundation in statistics on top of experience in non-profits and clinics.",...tlStep(0)},
  {s:"At Nordoff-Robbins, I coded 130 music therapy sessions and learned to observe behavior closely.",...tlStep(1)},
  {s:"At DOROT, I analyzed data from 400+ older adults to find the usability and accessibility barriers in their programs.",...tlStep(2)},
  {s:"At Designity, I ran usability tests and turned what users showed me into design recommendations.",...tlStep(3)},
  {s:"Now, at Chorvivo, I lead design and research, from discovery interviews to user flows.",...tlStep(4)},
  {s:"Safety-critical domains and human error have interested me since graduation, after realizing how AI infrastructure and its consequences have impacted fields such as healthcare, finance, and social well-being.",...tlStep(5)},
  {s:"I believe that through quality, focused research, we can steer technology towards a better world for our friends, family, and future.",art:[]}
];
let storyOn=false,storyCleanup=null;
/* Story, step by step (best practice for scrollytelling):
   - one 100vh step per chapter, native scroll with CSS scroll snap, so every scroll settles on a chapter (no scroll-jacking: wheel, touch, keys and scrollbar behave normally)
   - the active step is read once per frame (passive scroll listener, requestAnimationFrame): the step whose half the viewport is past
   - when the step changes, the sentence and the drawing change together on one clock (time-based, interruptible), so the text never lags the picture
   - reduced motion: no fades or drawing, the finished frame appears at once */
function openStory(){
  storyOn=true;document.body.classList.add("story-mode");story.hidden=false;main.innerHTML="";setBg("story");
  const N=STORY.length,R=document.documentElement;
  story.innerHTML=`<div class="story-stage"><div class="story-vis" aria-hidden="true">
      <svg class="story-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
      <defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      ${STORY.map((c,i)=>`<g class="art" data-i="${i}">${c.art.map(a=>`<path class="halo" d="${a.d}"/>`).join("")}${c.art.map(a=>`<path class="ln" d="${a.d}"/>`).join("")}${(c.labels||[]).map(([t,x,y,a])=>`<text x="${x}" y="${y+7}" text-anchor="${a||"middle"}">${t}</text>`).join("")}</g>`).join("")}</svg></div>
    <div class="story-copy"><p class="story-line" id="sl" aria-live="polite"></p>
      <a class="btn story-enter" id="enter" href="#profile" hidden>Back to profile</a></div></div>
    <div class="story-track">${STORY.map((c,i)=>`<div class="story-step" data-i="${i}"></div>`).join("")}</div>
    <span class="story-prog" aria-hidden="true"><i id="sprog"></i></span>
    <a class="btn story-skip" href="#profile" id="skip">Close story</a><span class="story-hint" id="hint" aria-hidden="true">Scroll</span>`;
  const G=[...story.querySelectorAll(".art")].map((g,gi)=>{const ln=[...g.querySelectorAll(".ln")],ha=[...g.querySelectorAll(".halo")],tx=[...g.querySelectorAll("text")];
    const keep=STORY[gi].keep||0,keepT=STORY[gi].keepT||0;
    const L=ln.map(p=>p.getTotalLength());const st=[];let acc=0;L.forEach((l,k)=>{if(k<keep){st.push(-1e9);return}st.push(acc);acc+=l});
    [...ln,...ha].forEach((p,k)=>{const l=L[k%ln.length];p.style.strokeDasharray=`${l} ${l}`;p.style.strokeDashoffset=l});return {ln,ha,tx,L,st,total:acc||1,keepT}});
  const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,cl=x=>Math.max(0,Math.min(1,x));
  function paint(g,draw){g.ln.forEach((p,k)=>{const l=g.L[k],s=g.st[k];const shown=draw<=0?0:Math.max(0,Math.min(l,draw*g.total-s));
    const vis=shown>.5?"visible":"hidden";[p,g.ha[k]].forEach(e=>{e.style.strokeDashoffset=l-shown;e.style.visibility=vis})});
    g.tx.forEach((t,k)=>t.style.opacity=k<g.keepT&&draw>0?1:cl((draw-.55)*4))}
  const sl=$("sl"),hint=$("hint"),enter=$("enter"),stage=story.querySelector(".story-stage"),prog=$("sprog");
  const OUT=reduce?0:180,DRAW=reduce?0:1100;
  let cur=-1,raf=0,tOut=0;
  /* show step i: fade the sentence out, then swap sentence and drawing in the same frame and draw the new part */
  function show(i){if(i===cur)return;const from=cur;cur=i;cancelAnimationFrame(raf);clearTimeout(tOut);
    const c=STORY[i];enter.hidden=i!==N-1;hint.style.opacity=i?0:1;
    const swap=()=>{G.forEach((g,k)=>{if(k!==i)paint(g,0)});
      stage.classList.toggle("solo",!c.art.length);
      sl.textContent=c.s;sl.classList.toggle("long",c.s.length>140);sl.classList.remove("swap");
      if(!DRAW){paint(G[i],1);return}
      const t0=performance.now();const tick=t=>{const k=cl((t-t0)/DRAW);paint(G[i],Math.max(.001,ease(k)));if(k<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
    if(from<0||!OUT){swap();return}
    sl.classList.add("swap");tOut=setTimeout(swap,OUT)}
  const steps=[...story.querySelectorAll(".story-step")];
  let ticking=0;
  const read=()=>{ticking=0;const h=steps[0].offsetHeight||innerHeight;show(Math.max(0,Math.min(N-1,Math.round(scrollY/h))));
    const max=R.scrollHeight-innerHeight;prog.style.setProperty("--p",(max>0?Math.min(1,scrollY/max):0).toFixed(3))};
  const onScroll=()=>{if(!ticking){ticking=1;requestAnimationFrame(read)}};
  addEventListener("scroll",onScroll,{passive:true});
  R.classList.add("story-snap");scrollTo(0,0);show(0);read();
  storyCleanup=()=>{cancelAnimationFrame(raf);clearTimeout(tOut);removeEventListener("scroll",onScroll);R.classList.remove("story-snap");
    story.hidden=true;story.innerHTML="";document.body.classList.remove("story-mode");storyOn=false};
  document.title="Peter Huang";
}
/* ---------- router ---------- */
let current=null,io=null;
function route(){
  let h=(location.hash||"").slice(1);
  if(!h){h="home";history.replaceState(null,"","#home")}
  if(h==="story"){if(!storyOn)openStory();return}
  if(storyOn)storyCleanup();
  /* an alias (Wayfarer) opens the case it lives in, at its part */
  const postSlug=h.startsWith("blog/")?h.slice(5):null;
  const p0=postSlug?null:byId(h),p=p0&&p0.alias?byId(p0.alias):p0;const key=p0?p0.kind:postSlug?"post":(PAGES[h]&&h!=="post"?h:"home");
  const html=p?projectPage(p):PAGES[key]();
  const swap=()=>{main.innerHTML=`<div class="page">${html}</div>`;const part=p0&&p0.alias&&document.getElementById("part-"+p0.id);if(part)part.scrollIntoView({block:"start"});else scrollTo(0,0);
    nav4.querySelectorAll("a").forEach(a=>a.removeAttribute("aria-current"));
    const act=nav4.querySelector(`[data-sec="${key==="indie"||key==="heuristics"||key==="sells"||key==="tga"?"fun":key==="post"?"blog":key}"]`);if(act)act.setAttribute("aria-current","page");
    /* the rail list always navigates to project pages; on a section page it also tracks scroll position */
    const list=SECTIONS[key];sub.hidden=!list;
    if(list)subList.innerHTML=list.map(x=>`<li><a href="#${x.id}" data-id="${x.id}" ${p&&x.id===p.id?'aria-current="page"':""}>${esc(x.short)}</a></li>`).join("");
    if(io)io.disconnect();
    if(list&&!p){io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)subList.querySelectorAll("a").forEach(a=>a.classList.toggle("on",a.dataset.id===en.target.dataset.id))}),{rootMargin:"-40% 0px -55% 0px"});
      main.querySelectorAll(".work").forEach(w=>io.observe(w))}
    const h1=main.querySelector("h1");if(h1){h1.setAttribute("tabindex","-1");if(current!==null)h1.focus({preventScroll:true})}
    const bp=postSlug&&Blog.bySlug(postSlug);
    document.title=p0?`${p0.short} — Peter Huang`:key==="indie"?"What 40 indie hits and 40 misses look like — Peter Huang":key==="heuristics"?"Heuristic evaluation for games — Peter Huang":key==="sells"?"What sells a game on Steam — Peter Huang":key==="tga"?"What 75 Game Awards trailers did on YouTube — Peter Huang":key==="post"?`${bp?bp.t:"Blog"} — Peter Huang`:key==="home"?"Peter Huang — UX research & design":key==="fun"?"Side Projects — Peter Huang":`${key[0].toUpperCase()+key.slice(1)} — Peter Huang`;
    if(key==="profile")wireProfile(main);
    if(key==="fun")wireFun(main);
    if(key==="home")wireMap(main);
    if(key==="indie")Indie.mount(main);
    if(key==="heuristics")Heuristics.mount(main);
    if(key==="sells")DataPage.mount(main.querySelector(".page"),"media/sells/case.json",["Side Projects","#fun"],"What sells a game on Steam",current!==null);
    if(key==="tga")DataPage.mount(main.querySelector(".page"),"media/tga/case.json",["Side Projects","#fun"],"What 75 Game Awards trailers did on YouTube",current!==null);
    if(key==="post")Blog.post(postSlug,main.querySelector(".page"),current!==null);
    if(p)wireCase(main,p);
    wireLogo(main);typeIntro(main);
    setBg(p||key==="profile"||key==="contact"||key==="indie"||key==="heuristics"||key==="sells"||key==="tga"||key==="post"?"page":key==="fun"||key==="blog"?"research":key);if(!S.still&&!reduce){S.revT=1;setTimeout(()=>S.revT=0,700)}onScroll();current=h};
  const old=main.querySelector(".page");if(old&&!reduce){old.classList.add("leaving");setTimeout(swap,200)}else swap();
}
function toast(t){const el=document.createElement("div");el.className="toast";el.setAttribute("role","status");el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),1800)}
function onScroll(){if(storyOn)return;const max=document.documentElement.scrollHeight-innerHeight;const p=max>0?scrollY/max:0;prog.style.setProperty("--p",p.toFixed(3))}
addEventListener("scroll",onScroll,{passive:true});addEventListener("hashchange",route);route();
})();
