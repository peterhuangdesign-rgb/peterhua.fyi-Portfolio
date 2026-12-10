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
/* the store screenshot each game's measures came from (Steam's own image server; © each developer) */
const SS="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/";
const shotURL=(g,small)=>g.shot?SS+g.appid+"/"+(small?g.shot.replace(".1920x1080.",".600x338."):g.shot):"";
const storeURL=g=>`https://store.steampowered.com/app/${g.appid}/`;
/* colour families of the palette: hue/lightness buckets, weighted by share of the frame */
const FAM=[["near-black","Near-black","#141414"],["warm","Red, orange, brown","#9a5a3a"],["grey","Grey","#8a8a86"],["cool","Blue, teal","#3f7c9e"],["green","Green","#5d8a4a"],["light","Near-white","#ecebe6"],["violet","Purple, pink","#9a5d8c"],["yellow","Yellow","#d6b84a"]];
function famOf(hex){const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
  const s=d===0?0:d/(1-Math.abs(2*l-1));let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}
  return l<.12?"near-black":l>.88?"light":s<.18?"grey":(h<45||h>=330)?"warm":h<70?"yellow":h<170?"green":h<260?"cool":"violet"}
const med=v=>{const s=[...v].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};

/* ---------- shell (complete at rest: words first, drawings fill in) ---------- */
function shell(){return `<p class="back"><a class="back-a" href="#fun" aria-label="Back to Fun">← Fun</a></p>
<div class="case ind">
  <h1 class="c-t long">What 40 indie hits look like</h1>
  ${ctxHTML(["Game psychology","Steam data"])}
  <p class="c-aim"><span class="label">Aim</span>Does the way an indie game looks relate to how players receive it?</p>
  <p class="c-find"><span class="label">Key finding</span>Indie hits look nothing alike, and none of nine visual measures shows a clear link with how players review them.</p>
  <dl class="c-meta" id="ind-meta"><div><dt>Games</dt><dd>40</dd></div><div><dt>Reviews</dt><dd data-k="reviews">—</dd></div><div><dt>Screenshots</dt><dd data-k="shots">—</dd></div><div><dt>Pulled</dt><dd>Dec 10, 2026</dd></div><div><dt>Source</dt><dd>Steam store</dd></div></dl>
  <section class="c-sec cb" id="ind-lessons"><h2 class="c-h">Lessons</h2><div class="cb-b"><ol class="ind-les" id="ind-les"></ol><p class="ind-links" id="ind-links"></p></div></section>
  <section class="c-sec cb" id="ind-trends"><h2 class="c-h">Trends</h2><div class="cb-b" id="ind-tr"></div></section>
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
const palBar=(g,dir="col")=>`<span class="ind-pal ${dir}">${pal(g).map(([c,s])=>`<i style="background:${c};flex:${(s*100).toFixed(2)} 1 0"></i>`).join("")}</span>`;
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

/* ---------- Lessons for indie developers: every number computed from the rows ---------- */
function drawLessons(){const R=D.rows,n=R.length,lum=R.map(g=>g.luminance),cnt=(k,v)=>R.filter(g=>g[k]===v).length,mp=(k,v)=>med(R.filter(g=>g[k]===v).map(g=>g.pos_pct));
  const fr=frameShares(),warm=fr.warm,cool=fr.cool,black=fr["near-black"];
  const L=[
    ["There is no winning look.",`Across ${n} hits, brightness runs from ${Math.min(...lum).toFixed(0)} to ${Math.max(...lum).toFixed(0)} out of 100, and none of nine visual measures tracks reviews. Pick a look for your game’s identity, not a formula.`],
    ["Most hits live in the dark.",`Median brightness is ${med(lum).toFixed(1)} of 100; ${R.filter(g=>g.luminance<30).length} of ${n} sit below 30, and near-black fills ${(black*100).toFixed(0)}% of the average frame. A bright capsule is the minority in a row of dark ones.`],
    ["Warm beats cool.",`Reds, oranges and browns cover ${(warm*100).toFixed(0)}% of the average frame, blues and teals ${(cool*100).toFixed(0)}%. Warm light against shadow is the common grade.`],
    ["Put the action where the detail is.",`In ${cnt("zoom_target","Characters & action")} of ${n} first screenshots the busiest region shows characters in action; only ${cnt("zoom_target","Interface & text")} lead with interface. Detail draws the eye first, so give it the moment you want remembered. ${cnt("hud","Light")+cnt("hud","None")} of ${n} keep the HUD light or absent.`],
    ["Genre sets the light.",(()=>{const gg=Object.fromEntries(genreGroups()),m=k=>gg[k]?med(gg[k].map(g=>g.luminance)).toFixed(0):"–";return `Casual games run brightest (median ${m("Casual")}, ${gg.Casual?gg.Casual.length:0} games) and strategy darkest (${m("Strategy")}, ${gg.Strategy?gg.Strategy.length:0} games); action sits at ${m("Action")}. Small groups, but a capsule far off its genre’s light will read as a different kind of game.`})()],
    ["Pixel art is not a penalty.",`It is the most common style here (${cnt("art","Pixel")} of ${n}), with a median of ${mp("art","Pixel").toFixed(1)}% positive against ${mp("art","Painted 2D").toFixed(1)}% for painted 2D and ${mp("art","3D").toFixed(1)}% for 3D.`],
    ["Your first four screenshots are the sample.",`These measures come from each game’s first four store screenshots, the ones Steam shows when a shopper hovers a capsule. Every game here is a hit, so the next test is hits against games that didn’t land.`]];
  root.querySelector("#ind-les").innerHTML=L.map(([a,b])=>`<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("");
  root.querySelector("#ind-links").innerHTML=[["Steamworks: store screenshots must show gameplay","https://partner.steamgames.com/doc/store/assets/standard"],["Game Developer: how Steam users see your game","https://gamedeveloper.com/business/how-steam-users-see-your-game"],["How To Market A Game: capsule art and wishlists","https://howtomarketagame.com/2020/12/21/how-to-increase-your-games-daily-wishlist-rate/"]]
    .map(([l,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener" aria-label="${esc(l)} (opens in a new tab)">${esc(l)} ↗</a>`).join("")}
function frameShares(){const f={};FAM.forEach(([k])=>f[k]=0);D.rows.forEach(g=>pal(g).forEach(([c,s])=>f[famOf(c)]+=s/D.rows.length));return f}

/* ---------- Trends: the average frame, and the four visual families ---------- */
function drawTrends(){const f=frameShares(),tot=Object.values(f).reduce((a,b)=>a+b,0),fams={};D.rows.forEach(g=>(fams[g.family]=fams[g.family]||[]).push(g));
  const order=Object.keys(fams).sort((a,b)=>fams[b].length-fams[a].length);
  const bar=`<p class="v-t">Colors of the average frame, all ${D.rows.length} games</p><div class="ind-frame" role="group" aria-label="Share of the average frame by color family">${FAM.filter(([k])=>f[k]>0).map(([k,l,sw])=>`<span style="flex:${(f[k]*100).toFixed(2)} 1 0;background:${sw}" role="img" tabindex="0" data-tip="${esc(l)}: ${(f[k]/tot*100).toFixed(1)}% of the frame" aria-label="${esc(l)}: ${(f[k]/tot*100).toFixed(1)}%"></span>`).join("")}</div>
    <ul class="ind-frame-k">${FAM.filter(([k])=>f[k]>0).map(([k,l,sw])=>`<li><i style="background:${sw}"></i>${esc(l)} <b>${(f[k]/tot*100).toFixed(0)}%</b></li>`).join("")}</ul>`;
  const famHTML=`<p class="v-t ind-fam-t">Four visual families</p><div class="ind-fams">${order.map(k=>{const G=[...fams[k]].sort((a,b)=>a.luminance-b.luminance);return `<div class="ind-fam"><h3>${esc(k)}</h3><p class="ind-fam-s">${G.length} games · median brightness ${med(G.map(g=>g.luminance)).toFixed(0)} · ${med(G.map(g=>g.pos_pct)).toFixed(1)}% positive</p>
    <div class="ind-fam-pal" role="group" aria-label="${esc(k)}: palettes">${G.map(g=>`<button type="button" class="ind-fam-g" data-id="${g.appid}" tabindex="-1" data-tip="${esc(g.name)} · brightness ${g.luminance.toFixed(0)} · ${g.pos_pct.toFixed(1)}% positive" aria-label="${esc(g.name)}">${palBar(g)}</button>`).join("")}</div></div>`}).join("")}</div>`;
  root.querySelector("#ind-tr").innerHTML=bar+`<p class="v-t ind-fam-t">Brightness by Steam genre</p><div id="ind-gen"></div>`+famHTML+`<details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Color family","Share of average frame"],FAM.filter(([k])=>f[k]>0).map(([k,l])=>[l,(f[k]/tot*100).toFixed(1)+"%"]),[1],"Colors of the average frame")}${table(["Family","Games","Median brightness","Median colorfulness","Median % positive"],order.map(k=>{const G=fams[k];return [k,String(G.length),med(G.map(g=>g.luminance)).toFixed(1),med(G.map(g=>g.colorfulness)).toFixed(1),med(G.map(g=>g.pos_pct)).toFixed(1)]}),[1,2,3,4],"Visual families")}</div></details>`;
  drawGenres();
  root.querySelectorAll(".ind-fam-pal").forEach(box=>{const bs=[...box.querySelectorAll(".ind-fam-g")];bs[0].tabIndex=0;roving(box,".ind-fam-g",1,b=>pick(+b.dataset.id,true));bs.forEach(b=>b.onclick=()=>pick(+b.dataset.id,true))})}

/* genres: each game's brightness, one row per Steam genre (a game can sit in several) */
function genreGroups(){const G={};D.rows.forEach(g=>(g.genres||[]).forEach(k=>(G[k]=G[k]||[]).push(g)));return Object.keys(G).sort((a,b)=>G[b].length-G[a].length).map(k=>[k,G[k]])}
function drawGenres(){const box=root.querySelector("#ind-gen");if(!box)return;const rows=genreGroups(),lum=D.rows.map(g=>g.luminance),lo=Math.floor(Math.min(...lum)/10)*10,hi=Math.ceil(Math.max(...lum)/10)*10;
  const W=cw("#ind-gen"),L=Math.min(168,Math.round(W*.34)),R=W-10,X=v=>L+(v-lo)/(hi-lo)*(R-L),rowH=48;let s="",y=0;
  rows.forEach(([k,G])=>{const m=med(G.map(x=>x.luminance)),cy=y+rowH/2;
    s+=`<text x="0" y="${cy-4}" font-size="14">${esc(k)}</text><text x="0" y="${cy+13}" font-size="12" class="v-mut">${G.length}${W<480?"":" games"} · med. ${m.toFixed(0)}</text><line x1="${X(m)}" x2="${X(m)}" y1="${cy-16}" y2="${cy+16}" class="v-mean"/>`;
    const lane=[];[...G].sort((a,b)=>a.luminance-b.luminance).forEach(x=>{const px=X(x.luminance);let j=0;while(lane[j]!=null&&px-lane[j]<12)j++;lane[j]=px;const dy=(j%2?1:-1)*Math.ceil(j/2)*10;
      s+=`<rect x="${px-5}" y="${cy+dy-5}" width="10" height="10" class="ind-dot ind-gdot v-hit" data-id="${x.appid}" role="img" tabindex="-1" data-tip="${esc(x.name)} · ${esc(k)}: brightness ${x.luminance.toFixed(1)}" aria-label="${esc(x.name)}, ${esc(k)}: brightness ${x.luminance.toFixed(1)}"/>`});
    y+=rowH});
  const step=W<480?20:10;for(let v=lo;v<=hi;v+=step)s+=`<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="${y}" class="v-grid"/><text x="${X(v)}" y="${y+18}" text-anchor="middle" font-size="12" class="v-mut">${v}</text>`;
  box.innerHTML=`<svg class="viz" viewBox="0 0 ${W} ${y+26}" role="group" aria-label="Brightness by Steam genre">${s}</svg><details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Genre","Games","Median brightness","Median dark pixels","Median % positive"],rows.map(([k,G])=>[k,String(G.length),med(G.map(g=>g.luminance)).toFixed(1),med(G.map(g=>g.dark_pct)).toFixed(0)+"%",med(G.map(g=>g.pos_pct)).toFixed(1)]),[1,2,3,4],"Brightness by Steam genre")}</div></details>`;
  const svg=box.querySelector("svg"),ds=[...svg.querySelectorAll(".ind-gdot")];if(ds[0])ds[0].tabIndex=0;roving(svg,".ind-gdot",1,d=>pick(+d.dataset.id,true));ds.forEach(d=>d.onclick=()=>pick(+d.dataset.id,true))}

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
  const box=n=>g[`z${n}x`]==null?"":`<b class="ind-zoom" style="left:${g[`z${n}x`]*100}%;top:${g[`z${n}y`]*100}%;width:${g[`z${n}w`]*100}%;height:${g[`z${n}h`]*100}%"><span>${n+1}</span></b>`;
  const shot=g.shot?`<figure class="ind-fig ind-shot"><figcaption class="v-t">Screenshot</figcaption><span class="ind-shot-f"><img src="${shotURL(g)}" alt="${esc(g.name)}: main store screenshot, with its two most detailed regions marked" loading="lazy" onerror="this.closest('.ind-shot').remove()">${box(0)}${box(1)}</span>
    <p class="ind-credit">© ${esc(g.dev)} · <a href="${storeURL(g)}" target="_blank" rel="noopener">Steam store ↗</a></p><p class="ind-shot-m"><span class="ind-shot-k">Four-shot average</span><span>Brightness <b>${g.luminance.toFixed(1)}</b></span><span>Colorfulness <b>${g.colorfulness.toFixed(1)}</b></span><span>Dark pixels <b>${g.dark_pct.toFixed(0)}%</b></span></p></figure>`:"";
  root.querySelector("#ind-card").innerHTML=`<h3 class="ind-name">${esc(g.name)}</h3>
    <div class="ind-card-g${g.shot?" has-shot":""}">${shot}<figure class="ind-fig"><figcaption class="v-t">Where the detail sits</figcaption>${detailMap(g,true)}</figure>
    <figure class="ind-fig"><figcaption class="v-t">Palette</figcaption><span class="ind-pal row big" role="group" aria-label="Six main colors of ${esc(g.name)}'s main screenshot">${pal(g).map(([c,s],i)=>`<i style="background:${c};flex:${(s*100).toFixed(2)} 1 0" tabindex="${i?-1:0}" role="img" data-tip="${c} · ${(s*100).toFixed(0)}% of the frame" aria-label="${c}, ${(s*100).toFixed(0)}% of the frame"></i>`).join("")}</span>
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
    <span class="ind-opt-img">${detailMap(g,false)}${done&&g.shot?`<img src="${shotURL(g,true)}" alt="" onerror="this.remove()">`:""}</span>${palBar(g,"row")}<span class="ind-opt-t">${done?esc(g.name):`${esc(g.art)} · ${esc(g.view)}`}</span><span class="ind-opt-v">${done?fmt(g):"?"}</span></button>`;
  const right=done&&pickId===win.appid;
  root.querySelector("#ind-game").innerHTML=`<p class="ind-q">${q==="pos"?"Higher share of positive reviews?":"More Steam reviews?"}</p>
    <div class="ind-opts">${card(a,"a")}${card(b,"b")}</div>
    <div class="ind-gbar"><p class="ind-res" aria-live="polite">${done?(right?"Right.":"Not this time."):""}</p><span class="ind-streak">Streak <b>${streak}</b> · Best <b>${best}</b></span>${done?`<button type="button" class="btn" id="ind-next">Next pair</button>`:""}</div>`;
  root.querySelectorAll(".ind-opt").forEach(o=>o.onclick=()=>{if(G2.done)return;const g=o.dataset.k==="a"?a:b;G2.done=true;G2.pickId=g.appid;
    if(g===win){streak++;if(streak>best){best=streak;store.set("ph-indie-best",best)}}else streak=0;drawGame();root.querySelector("#ind-next").focus()});
  const nx=root.querySelector("#ind-next");if(nx)nx.onclick=()=>{deal();root.querySelector(".ind-opt").focus()}}

/* ---------- Method ---------- */
function drawMethod(){const M=D.meta,pp=D.rows.map(g=>g.pos_pct);
  root.querySelector("#ind-m").innerHTML=`<p>Steam store data for 40 indie games: all-time reviews in every language, and each game's first four store screenshots, pulled Dec 10, 2026. Five title cards were left out. Genres are Steam’s own. Screenshots shown here are the developers’ own, linked from the Steam store.</p>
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
  drawLessons();drawTrends();drawShelf();drawCard();drawForest();drawDots();drawMethod();deal();
  let rw=0,rt=0;const ro=new ResizeObserver(()=>{const w=root.querySelector("#ind-dots")?.clientWidth||0;if(Math.abs(w-rw)<8)return;rw=w;clearTimeout(rt);rt=setTimeout(()=>{if(root.querySelector("#ind-dots")){drawForest();drawDots();drawGenres()}else ro.disconnect()},120)});
  ro.observe(root.querySelector("#ind-dots"))}

window.Indie={html:shell,mount(el){root=el;(D?Promise.resolve(D):(loading=loading||fetch("media/indie/games.json").then(r=>r.json()))).then(d=>{D=d;if(root===el&&el.querySelector("#ind-sel"))fill()}).catch(()=>{const m=el.querySelector("#ind-m");if(m)m.innerHTML='<p class="c-note">The data didn’t load. Refresh to try again.</p>'})}};
})();
