/* Fun › What 40 indie hits look like.
   Data: media/indie/games.json (Steam reviews and store screenshots of 40 indie games, pulled 10 Dec 2026; measures computed per screenshot).
   No screenshots are shown: each game is drawn from its own numbers (six-colour palette, 8×8 map of where the detail sits).
   Chart standard (CLAUDE.md rule 11): real data only, a tooltip on every mark by hover and keyboard, Show data, one axis, no explainer captions. */
(function(){
const {esc,ctxHTML}=Presence;
let D=null,loading=null,sel=null,root=null;
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const N=n=>n.toLocaleString("en-US");
const MEAS=[
  ["luminance","Brightness",v=>v.toFixed(1)],
  ["colorfulness","Colorfulness",v=>v.toFixed(1)],
  ["contrast","Contrast",v=>v.toFixed(1)],
  ["saturation_pct","Saturation",v=>v.toFixed(1)+"%"],
  ["dark_pct","Dark pixels",v=>v.toFixed(1)+"%"],
  ["edge_pct","Edge detail",v=>v.toFixed(2)+"%"],
  ["palette_breadth","Palette breadth",v=>v.toFixed(0)+" colors"],
  ["detail_concentration_pct","Detail concentration",v=>v.toFixed(1)+"%"]];
const GROUPS=[["art","Art"],["view","View"],["hud","HUD"]];
const pal=g=>[1,2,3,4,5,6].map(i=>[g["c"+i],g["s"+i]]).filter(([c,s])=>c&&s>0);
const tiles=g=>g.tiles.split(",").map(Number);
const byName=(a,b)=>a.name.localeCompare(b.name);

/* ---------- shell (complete at rest: words first, drawings fill in) ---------- */
function shell(){return `<p class="back"><a class="back-a" href="#fun" aria-label="Back to Fun">← Fun</a></p>
<div class="case ind">
  <h1 class="c-t long">What 40 indie hits look like</h1>
  ${ctxHTML(["Game psychology","Steam data"])}
  <p class="c-aim"><span class="label">Aim</span>Does the way an indie game looks relate to how players receive it?</p>
  <p class="c-find"><span class="label">Key finding</span>Indie hits look nothing alike, and none of nine visual measures shows a clear link with how players review them.</p>
  <dl class="c-meta" id="ind-meta"><div><dt>Games</dt><dd>40</dd></div><div><dt>Reviews</dt><dd data-k="reviews">—</dd></div><div><dt>Screenshots</dt><dd data-k="shots">—</dd></div><div><dt>Pulled</dt><dd>Dec 10, 2026</dd></div><div><dt>Source</dt><dd>Steam store</dd></div></dl>
  <section class="c-sec cb" id="ind-looks"><h2 class="c-h">Looks</h2><div class="cb-b"><div class="ind-seg" role="group" aria-label="Measure" data-seg="m">${MEAS.map(([k,l],i)=>`<button type="button" class="btn" data-v="${k}" aria-pressed="${i?"false":"true"}">${l}</button>`).join("")}</div></div></section>
  <div class="ind-wide"><p class="v-t" id="ind-shelf-t">Brightness, lowest to highest</p><div class="ind-shelf" id="ind-shelf"></div><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-shelf-d"></div></details></div>
  <section class="c-sec cb" id="ind-detail"><h2 class="c-h">Detail</h2><div class="cb-b"><label class="ind-pick"><span class="sr">Game</span><select id="ind-sel"></select></label></div></section>
  <div class="ind-wide ind-card" id="ind-card"></div>
  <section class="c-sec cb" id="ind-rec"><h2 class="c-h">Reception</h2><div class="cb-b"><div id="ind-forest"></div><p class="c-note" id="ind-forest-n"></p><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-forest-d"></div></details></div></section>
  <section class="c-sec cb" id="ind-styles"><h2 class="c-h">Styles</h2><div class="cb-b"><div class="ind-seg" role="group" aria-label="Group by" data-seg="g">${GROUPS.map(([k,l],i)=>`<button type="button" class="btn" data-v="${k}" aria-pressed="${i?"false":"true"}">${l}</button>`).join("")}</div><p class="v-t">Share of positive Steam reviews</p><div id="ind-dots"></div><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-dots-d"></div></details></div></section>
  <section class="c-sec cb" id="ind-play"><h2 class="c-h">Play</h2><div class="cb-b"><div id="ind-game" class="ind-game"></div></div></section>
  <section class="c-sec cb" id="ind-method"><h2 class="c-h">Method</h2><div class="cb-b" id="ind-m"></div></section>
</div>`}

/* ---------- drawings from data ---------- */
const palBar=(g,dir="col")=>`<span class="ind-pal ${dir}">${pal(g).map(([c,s])=>`<i style="background:${c};flex-grow:${s}"></i>`).join("")}</span>`;
function detailMap(g,big){const T=tiles(g),mx=Math.max(...T)||1;
  const cells=T.map((v,i)=>{const r=Math.floor(i/8)+1,c=i%8+1;return `<i${big?` tabindex="${i?-1:0}" role="img" data-tip="Row ${r}, column ${c}: edges on ${(v*100).toFixed(1)}% of pixels" aria-label="Row ${r}, column ${c}: edges on ${(v*100).toFixed(1)}% of pixels"`:""} style="--a:${(.06+.94*v/mx).toFixed(3)}"></i>`}).join("");
  const box=(n)=>{const x=g[`z${n}x`],y=g[`z${n}y`],w=g[`z${n}w`],h=g[`z${n}h`];return x==null?"":`<b class="ind-zoom" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%"${big?` data-tip="Most detailed region ${n+1}"`:""}><span>${n+1}</span></b>`};
  return `<span class="ind-map${big?" big":""}"${big?` role="group" aria-label="Where the detail sits in ${esc(g.name)}'s main screenshot, 8 by 8 tiles"`:""}>${cells}${big?box(0)+box(1):""}</span>`}

/* roving focus: one tab stop per mark set; arrows move, Enter/Space pick */
function roving(box,sel,cols,onPick){const items=()=>[...box.querySelectorAll(sel)];
  box.addEventListener("keydown",e=>{const L=items(),i=L.indexOf(document.activeElement);if(i<0)return;
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];let j=null;
    if(step)j=Math.max(0,Math.min(L.length-1,i+step));else if(e.key==="Home")j=0;else if(e.key==="End")j=L.length-1;
    else if((e.key==="Enter"||e.key===" ")&&onPick){e.preventDefault();onPick(L[i]);return}
    if(j!==null){e.preventDefault();L[i].tabIndex=-1;L[j].tabIndex=0;L[j].focus()}})}

/* ---------- Looks: shelf of 40 palettes, bar height = the measure ---------- */
let mKey="luminance";
function drawShelf(){const M=MEAS.find(m=>m[0]===mKey),G=[...D.rows].sort((a,b)=>a[mKey]-b[mKey]),max=Math.max(...G.map(g=>g[mKey]));
  const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p};const top=nice(max),ticks=[0,top/2,top];
  root.querySelector("#ind-shelf-t").textContent=`${M[1]}, lowest to highest`;
  root.querySelector("#ind-shelf").innerHTML=`<span class="ind-ax">${ticks.map(t=>`<i style="bottom:${t/top*100}%">${M[2](t).replace(/\.0+(?=\D|$)/,"").replace(/\.00%/,"%")}</i>`).join("")}</span>
    <span class="ind-bars" role="group" aria-label="${esc(M[1])} for each game">${G.map((g,i)=>`<button type="button" class="ind-bar${sel&&sel.appid===g.appid?" on":""}" tabindex="${i?-1:0}" data-id="${g.appid}" style="height:${Math.max(1.5,g[mKey]/top*100)}%" data-tip="${esc(g.name)}: ${M[2](g[mKey])} · ${g.pos_pct.toFixed(1)}% positive" aria-label="${esc(g.name)}: ${esc(M[1])} ${M[2](g[mKey])}, ${g.pos_pct.toFixed(1)}% positive">${palBar(g)}</button>`).join("")}</span>`;
  root.querySelector("#ind-shelf-d").innerHTML=table(["Game",M[1],"% positive","Reviews"],G.map(g=>[g.name,M[2](g[mKey]),g.pos_pct.toFixed(1),N(g.reviews)]),[1,2,3],`${M[1]} by game`);
  const bars=root.querySelector(".ind-bars");roving(bars,".ind-bar",1,b=>pick(+b.dataset.id,true));
  bars.querySelectorAll(".ind-bar").forEach(b=>b.onclick=()=>pick(+b.dataset.id,true))}

/* ---------- Detail: one game, drawn from its numbers ---------- */
function drawCard(){const g=sel;if(!g)return;
  const facts=[["Developer",g.dev],["Year",g.year+(g.year_note?` (${g.year_note})`:"")],["Price",g.price],["Steam",g.score_desc],["Positive",g.pos_pct.toFixed(1)+"%"],["Reviews",N(g.reviews)],
    ["Metacritic",g.meta==null?"—":String(g.meta)],["Art",g.art],["View",g.view],["HUD",g.hud],["Most detailed",g.zoom_target],["Family",g.family]];
  root.querySelector("#ind-card").innerHTML=`<h3 class="ind-name">${esc(g.name)}</h3>
    <div class="ind-card-g"><figure class="ind-fig"><figcaption class="v-t">Where the detail sits</figcaption>${detailMap(g,true)}</figure>
    <figure class="ind-fig"><figcaption class="v-t">Palette</figcaption><span class="ind-pal row big" role="group" aria-label="Six main colors of ${esc(g.name)}'s main screenshot">${pal(g).map(([c,s],i)=>`<i style="background:${c};flex-grow:${s}" tabindex="${i?-1:0}" role="img" data-tip="${c} · ${(s*100).toFixed(0)}% of the frame" aria-label="${c}, ${(s*100).toFixed(0)}% of the frame"></i>`).join("")}</span>
    <dl class="ind-facts">${facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></figure></div>
    <details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Measure","Value"],MEAS.map(([k,l,f])=>[l,f(g[k])]).concat([["Detail at screen edges",g.edge_band_ratio.toFixed(2)+"×"]]),[1],`${g.name}: visual measures`)}</div></details>`;
  roving(root.querySelector(".ind-map.big"),"i",8);roving(root.querySelector(".ind-pal.big"),"i",1);
  root.querySelector("#ind-sel").value=String(g.appid)}
function pick(id,scroll){sel=D.rows.find(g=>g.appid===id)||sel;root.querySelectorAll(".ind-bar").forEach(b=>b.classList.toggle("on",+b.dataset.id===id));
  root.querySelectorAll(".ind-dot").forEach(b=>b.classList.toggle("on",+b.dataset.id===id));drawCard();
  if(scroll){const c=root.querySelector("#ind-detail"),r=c.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)c.scrollIntoView({block:"start",behavior:Presence.reduce?"auto":"smooth"})}}

/* ---------- Reception: Spearman ρ with 95% intervals, one axis ---------- */
const cw=id=>Math.max(300,Math.min(640,Math.round((root.querySelector(id)||{}).clientWidth||640)));
function drawForest(){const C=D.corr,targets=["% positive","Review count"],W=cw("#ind-forest"),L=Math.min(196,Math.round(W*.42)),R=W-46,lo=-.6,hi=.7,X=v=>L+(v-lo)/(hi-lo)*(R-L),rowH=26,headH=30;
  let y=0,g="";const ticks=[-.5,0,.5];
  targets.forEach((t,ti)=>{g+=`<text x="0" y="${y+18}" font-size="13" class="v-mut">${t}</text>`;y+=headH;
    C.filter(c=>c.target_label===t).forEach(c=>{const cy=y+rowH/2,pos=c.rho>0;
      g+=`<text x="0" y="${cy+4}" font-size="13">${esc(c.label)}</text><line x1="${X(c.lo)}" x2="${X(c.hi)}" y1="${cy}" y2="${cy}" class="ind-ci ${pos?"p":"n"}"/>
      <rect x="${X(c.rho)-6}" y="${cy-6}" width="12" height="12" class="${pos?"v-pos":"v-neg"} v-hit" role="img" tabindex="0" data-tip="${esc(c.label)} vs ${t.toLowerCase()}: ρ = ${c.rho.toFixed(2)} [${c.lo.toFixed(2)}, ${c.hi.toFixed(2)}], p = ${c.p.toFixed(3)}" aria-label="${esc(c.label)} vs ${t.toLowerCase()}: rho ${c.rho.toFixed(2)}, interval ${c.lo.toFixed(2)} to ${c.hi.toFixed(2)}, p ${c.p.toFixed(3)}"/>
      <text x="${W}" y="${cy+4}" font-size="13" text-anchor="end"${c.p<.05?"":` class="v-mut"`}>${c.rho>0?"+":"−"}${Math.abs(c.rho).toFixed(2)}</text>`;y+=rowH});y+=ti?0:14});
  const top=headH-8,bot=y;g=ticks.map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="${top}" y2="${bot}" class="${t===0?"v-base":"v-grid"}"/><text x="${X(t)}" y="${bot+18}" text-anchor="middle" font-size="12" class="v-mut">${t===0?"0":(t>0?"+":"−")+Math.abs(t)}</text>`).join("")+g;
  root.querySelector("#ind-forest").innerHTML=`<p class="v-t">Spearman ρ, 95% interval</p><svg class="viz" viewBox="0 0 ${W} ${bot+26}" role="group" aria-label="Correlations of nine visual measures with share of positive reviews and with review count">${g}</svg>`;
  root.querySelector("#ind-forest-n").textContent=`${C.length} tests: about one p < .05 is expected by chance.`;
  root.querySelector("#ind-forest-d").innerHTML=table(["Measure","Against","ρ","95% interval","p"],C.map(c=>[c.label,c.target_label,c.rho.toFixed(3),`${c.lo.toFixed(2)} to ${c.hi.toFixed(2)}`,c.p.toFixed(4)]),[2,4],"Spearman correlations across 40 games")}

/* ---------- Styles: every game on one axis of % positive, grouped ---------- */
let gKey="art";
function drawDots(){const groups={};D.rows.forEach(g=>(groups[g[gKey]]=groups[g[gKey]]||[]).push(g));
  const names=Object.keys(groups).sort((a,b)=>groups[b].length-groups[a].length),lo=88,hi=99,W=cw("#ind-dots"),L=Math.min(168,Math.round(W*.34)),R=W-10,X=v=>L+(v-lo)/(hi-lo)*(R-L),rowH=56;
  const med=v=>{const s=[...v].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
  let g="",y=0;
  names.forEach(n=>{const G=groups[n].sort((a,b)=>a.pos_pct-b.pos_pct),m=med(G.map(x=>x.pos_pct)),cy=y+rowH/2;
    g+=`<text x="0" y="${cy-4}" font-size="14">${esc(n)}</text><text x="0" y="${cy+13}" font-size="12" class="v-mut">${G.length}${W<480?"":` game${G.length>1?"s":""}`} · med. ${m.toFixed(1)}%</text>`;
    g+=`<line x1="${X(m)}" x2="${X(m)}" y1="${cy-18}" y2="${cy+18}" class="v-mean"/>`;
    const lane=[];G.forEach(x=>{const px=X(x.pos_pct);let k=0;while(lane[k]!=null&&px-lane[k]<13)k++;lane[k]=px;const dy=(k%2?1:-1)*Math.ceil(k/2)*11;
      g+=`<rect x="${px-5}" y="${cy+dy-5}" width="10" height="10" class="ind-dot v-hit${sel&&sel.appid===x.appid?" on":""}" data-id="${x.appid}" role="img" tabindex="-1" data-tip="${esc(x.name)}: ${x.pos_pct.toFixed(1)}% positive" aria-label="${esc(x.name)}: ${x.pos_pct.toFixed(1)}% positive"/>`});
    y+=rowH});
  g+=(W<480?[88,92,96]:[88,90,92,94,96,98]).map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${y}" class="v-grid"/><text x="${X(t)}" y="${y+18}" text-anchor="middle" font-size="12" class="v-mut">${t}%</text>`).join("");
  root.querySelector("#ind-dots").innerHTML=`<svg class="viz" viewBox="0 0 ${W} ${y+26}" role="group" aria-label="Share of positive reviews by ${GROUPS.find(x=>x[0]===gKey)[1]}">${g}</svg>`;
  const svg=root.querySelector("#ind-dots svg"),ds=[...svg.querySelectorAll(".ind-dot")];if(ds[0])ds[0].tabIndex=0;
  roving(svg,".ind-dot",1,d=>pick(+d.dataset.id,true));ds.forEach(d=>d.onclick=()=>pick(+d.dataset.id,true));
  root.querySelector("#ind-dots-d").innerHTML=table([GROUPS.find(x=>x[0]===gKey)[1],"Games","Median % positive","Range"],names.map(n=>{const v=groups[n].map(x=>x.pos_pct);return [n,String(v.length),med(v).toFixed(1),`${Math.min(...v).toFixed(1)} to ${Math.max(...v).toFixed(1)}`]}),[1,2],"Share of positive reviews by group")}

/* ---------- Play: which of two hits did players rate higher? ---------- */
let G2=null,streak=0,best=+store.get("ph-indie-best")||0;
function deal(){const R=D.rows,q=Math.random()<.5?"pos":"rev";let a,b,t=0;
  do{a=R[Math.floor(Math.random()*R.length)];b=R[Math.floor(Math.random()*R.length)];t++}
  while((a===b||(q==="pos"?Math.abs(a.pos_pct-b.pos_pct)<.4:Math.max(a.reviews,b.reviews)/Math.min(a.reviews,b.reviews)<1.3))&&t<200);
  G2={a,b,q,done:false};drawGame()}
function drawGame(){const {a,b,q,done,pickId}=G2,val=g=>q==="pos"?g.pos_pct:g.reviews,win=val(a)>val(b)?a:b;
  const fmt=g=>q==="pos"?g.pos_pct.toFixed(1)+"% positive":N(g.reviews)+" reviews";
  const card=(g,k)=>`<button type="button" class="ind-opt${done?(g===win?" win":" lose"):""}${done&&pickId===g.appid?" picked":""}" data-k="${k}"${done?" disabled":""} aria-label="${done?esc(g.name)+", "+fmt(g):"Game "+(k==="a"?"one":"two")+": "+esc(g.art)+", "+esc(g.view)}">
    ${detailMap(g,false)}${palBar(g,"row")}<span class="ind-opt-t">${done?esc(g.name):`${esc(g.art)} · ${esc(g.view)}`}</span><span class="ind-opt-v">${done?fmt(g):"?"}</span></button>`;
  const right=done&&pickId===win.appid;
  root.querySelector("#ind-game").innerHTML=`<p class="ind-q">${q==="pos"?"Higher share of positive reviews?":"More Steam reviews?"}</p>
    <div class="ind-opts">${card(a,"a")}${card(b,"b")}</div>
    <div class="ind-gbar"><p class="ind-res" aria-live="polite">${done?(right?"Right.":"Not this time."):""}</p><span class="ind-streak">Streak <b>${streak}</b> · Best <b>${best}</b></span>${done?`<button type="button" class="btn" id="ind-next">Next pair</button>`:""}</div>`;
  root.querySelectorAll(".ind-opt").forEach(o=>o.onclick=()=>{if(G2.done)return;const g=o.dataset.k==="a"?a:b;G2.done=true;G2.pickId=g.appid;
    if(g===win){streak++;if(streak>best){best=streak;store.set("ph-indie-best",best)}}else streak=0;drawGame();root.querySelector("#ind-next").focus()});
  const nx=root.querySelector("#ind-next");if(nx)nx.onclick=()=>{deal();root.querySelector(".ind-opt").focus()}}

/* ---------- Method ---------- */
function drawMethod(){const M=D.meta,pp=D.rows.map(g=>g.pos_pct);
  root.querySelector("#ind-m").innerHTML=`<p>Steam store data for 40 indie games: all-time reviews in every language, and each game's first four store screenshots, pulled Dec 10, 2026. Five title cards were left out.</p>
    <p>Brightness, color and detail were measured on every screenshot with OpenCV and averaged per game. Art, view, HUD and the most detailed area were coded by hand from the screenshots. Analysis built with Claude.</p>
    <p>Spearman correlations with 95% intervals from 4,000 bootstrap resamples. Every game here is a hit (${Math.min(...pp).toFixed(1)}% to ${Math.max(...pp).toFixed(1)}% positive), which leaves reception little room to vary.</p>
    <details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Game","Developer","Year","Art","View","HUD","% positive","Reviews","Brightness","Colorfulness","Edge detail"],[...D.rows].sort(byName).map(g=>[g.name,g.dev,String(g.year),g.art,g.view,g.hud,g.pos_pct.toFixed(1),N(g.reviews),g.luminance.toFixed(1),g.colorfulness.toFixed(1),g.edge_pct.toFixed(2)+"%"]),[2,6,7,8,9,10],"All 40 games")}</div></details>`}

function table(cols,rows,num,cap){return `<table class="c-tbl"><caption>${esc(cap)}</caption><thead><tr>${cols.map((c,k)=>`<th scope="col"${num.includes(k)?' class="n"':""}>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,k)=>`<td${num.includes(k)?' class="n"':""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`}

function seg(name,fn){const box=root.querySelector(`[data-seg="${name}"]`);box.querySelectorAll("button").forEach(b=>b.onclick=()=>{box.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));fn(b.dataset.v)})}

function fill(){const total=D.rows.reduce((s,g)=>s+g.reviews,0),shots=D.rows.reduce((s,g)=>s+g.n_shots,0);
  root.querySelector('[data-k="reviews"]').textContent=N(total);root.querySelector('[data-k="shots"]').textContent=String(shots);
  const s=root.querySelector("#ind-sel");s.innerHTML=[...D.rows].sort(byName).map(g=>`<option value="${g.appid}">${esc(g.name)}</option>`).join("");
  s.onchange=()=>pick(+s.value,false);
  sel=sel||D.rows.reduce((a,b)=>b.reviews>a.reviews?b:a);
  seg("m",v=>{mKey=v;drawShelf()});seg("g",v=>{gKey=v;drawDots()});
  drawShelf();drawCard();drawForest();drawDots();drawMethod();deal();
  let rw=0,rt=0;const ro=new ResizeObserver(()=>{const w=root.querySelector("#ind-dots")?.clientWidth||0;if(Math.abs(w-rw)<8)return;rw=w;clearTimeout(rt);rt=setTimeout(()=>{if(root.querySelector("#ind-dots")){drawForest();drawDots()}else ro.disconnect()},120)});
  ro.observe(root.querySelector("#ind-dots"))}

window.Indie={html:shell,mount(el){root=el;(D?Promise.resolve(D):(loading=loading||fetch("media/indie/games.json").then(r=>r.json()))).then(d=>{D=d;if(root===el&&el.querySelector("#ind-sel"))fill()}).catch(()=>{const m=el.querySelector("#ind-m");if(m)m.innerHTML='<p class="c-note">The data didn’t load. Refresh to try again.</p>'})}};
})();
