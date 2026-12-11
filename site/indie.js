/* Side Projects › What 40 indie hits and 40 misses look like.
   Data: media/indie/games.json. rows = 40 hits (Steam reviews, pulled 10 Dec 2026); misses = 40 games drawn at random
   from SteamSpy's Indie list in two strata (Didn't land, Flopped), pulled 11 Dec 2026; comp = hit-vs-miss comparisons;
   cat_tests = coded-category tests. Measures were computed per screenshot with the same code for both groups.
   Chart standard (CLAUDE.md rule 11): real data only, a tooltip on every mark by hover and keyboard, Show data, one axis, no explainer captions. */
(function(){
const {esc,ctxHTML}=Presence;
let D=null,ALL=null,loading=null,sel=null,root=null;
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
const GRP=[["Hit","Hits"],["Didn't land","Didn't land"],["Flopped","Flopped"]];
const GL=Object.fromEntries(GRP);
const CODES=[["art","Art"],["view","View"],["hud","HUD"],["zoom_target","Most detailed"]];
const VS=[["All misses","All misses"],["Didn't land","Didn't land"],["Flopped","Flopped"]];
const pal=g=>[1,2,3,4,5,6].map(i=>[g["c"+i],g["s"+i]]).filter(([c,s])=>c&&s>0);
const tiles=g=>g.tiles.split(",").map(Number);
const byName=(a,b)=>a.name.localeCompare(b.name);
const inG=k=>ALL.filter(g=>g.group===k);
const pct=(a,b)=>Math.round(a*100/b);
const pf=p=>p<.001?"< .001":"= "+p.toFixed(3).replace(/^0/,"");
/* the store screenshot each game's measures came from (Steam's own image server; © each developer) */
const SS="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/";
const shotURL=(g,small)=>{const p=g.shot_path||(g.shot?g.appid+"/"+g.shot:"");return p?SS+(small?p.replace(".1920x1080.",".600x338."):p):""};
const storeURL=g=>`https://store.steampowered.com/app/${g.appid}/`;
/* colour families of the palette: hue/lightness buckets, weighted by share of the frame */
const FAM=[["near-black","Near-black","#141414"],["warm","Red, orange, brown","#9a5a3a"],["grey","Grey","#8a8a86"],["cool","Blue, teal","#3f7c9e"],["green","Green","#5d8a4a"],["light","Near-white","#ecebe6"],["violet","Purple, pink","#9a5d8c"],["yellow","Yellow","#d6b84a"]];
function famOf(hex){const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
  const s=d===0?0:d/(1-Math.abs(2*l-1));let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}
  return l<.12?"near-black":l>.88?"light":s<.18?"grey":(h<45||h>=330)?"warm":h<70?"yellow":h<170?"green":h<260?"cool":"violet"}
const med=v=>{const s=[...v].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const segHTML=(name,label,opts,on)=>`<div class="ind-seg" role="group" aria-label="${label}" data-seg="${name}">${opts.map(([k,l])=>`<button type="button" class="btn" data-v="${esc(k)}" aria-pressed="${k===on}">${esc(l)}</button>`).join("")}</div>`;

/* ---------- shell (complete at rest: words first, drawings fill in) ---------- */
function shell(){return `<p class="back"><a class="back-a" href="#fun" aria-label="Back to Side Projects">← Side Projects</a></p>
<div class="case ind">
  <h1 class="c-t long">What 40 indie hits and 40 misses look like</h1>
  ${ctxHTML(["Game Psychology","Steam data"])}
  <p class="c-aim"><span class="label">Aim</span>Does the way an indie game looks relate to how players perceive it?</p>
  <p class="c-find"><span class="label">Key finding</span>Indie games look nothing alike in visual style on Steam. Brightness, color and detail show little difference between hits and games that flopped or didn’t land. Art style does: 3D makes up 10 of 40 hits and 23 of 40 misses.</p>
  <dl class="c-meta" id="ind-meta"><div><dt>Hits</dt><dd>40</dd></div><div><dt>Misses</dt><dd>40</dd></div><div><dt>Screenshots</dt><dd data-k="shots">—</dd></div><div><dt>Pulled</dt><dd>Dec 10–11, 2026</dd></div><div><dt>Source</dt><dd>Steam store, SteamSpy</dd></div></dl>
  <section class="c-sec cb" id="ind-lessons"><h2 class="c-h">Lessons</h2><div class="cb-b"><ol class="ind-les" id="ind-les"></ol><p class="ind-links" id="ind-links"></p></div></section>
  <section class="c-sec cb" id="ind-cmp"><h2 class="c-h">Comparison</h2><div class="cb-b">${segHTML("c","Compare hits with",VS,"All misses")}<div id="ind-comp"></div><p class="c-note">27 comparisons in all: one or two p &lt; .05 are expected by chance.</p><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-comp-d"></div></details></div></section>
  <section class="c-sec cb" id="ind-styles"><h2 class="c-h">Styles</h2><div class="cb-b">${segHTML("g","Coded by",CODES,"art")}<p class="v-t" id="ind-sty-t">Share of each group</p><div id="ind-sty"></div><p class="c-note" id="ind-sty-n"></p><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-sty-d"></div></details></div></section>
  <section class="c-sec cb" id="ind-trends"><h2 class="c-h">Trends</h2><div class="cb-b" id="ind-tr"></div></section>
  <section class="c-sec cb" id="ind-looks"><h2 class="c-h">Looks</h2><div class="cb-b">${segHTML("s","Group",GRP,"Hit")}${segHTML("m","Measure",MEAS,"luminance")}</div></section>
  <div class="ind-wide"><p class="v-t" id="ind-shelf-t">Brightness, lowest to highest</p><div class="ind-shelf" id="ind-shelf"></div><details class="c-data"><summary>Show data</summary><div class="c-tbl-w" id="ind-shelf-d"></div></details></div>
  <section class="c-sec cb" id="ind-detail"><h2 class="c-h">Detail</h2><div class="cb-b"><label class="ind-pick"><span class="sr">Game</span><select id="ind-sel"></select></label></div></section>
  <div class="ind-wide ind-card" id="ind-card"></div>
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
const firstStop=(box,s)=>{const L=[...box.querySelectorAll(s)];L.forEach((x,i)=>x.tabIndex=i?-1:0)};

/* ---------- Lessons: every number computed from the rows ---------- */
function frameShares(R){const f={};FAM.forEach(([k])=>f[k]=0);R.forEach(g=>pal(g).forEach(([c,s])=>f[famOf(c)]+=s/R.length));return f}
function drawLessons(){const H=inG("Hit"),M=ALL.filter(g=>g.group!=="Hit"),n=H.length,m=M.length,lum=R=>R.map(g=>g.luminance),cnt=(R,k,v)=>R.filter(g=>g[k]===v).length,mp=(k,v)=>med(H.filter(g=>g[k]===v).map(g=>g.pos_pct));
  const fh=frameShares(H),fm=frameShares(M),P=x=>(x*100).toFixed(0)+"%",gg=Object.fromEntries(genreGroups()),gm=k=>gg[k]?med(gg[k].map(g=>g.luminance)).toFixed(0):"–";
  const vt=D.cat_tests.find(t=>t.key==="view"),dl=inG("Didn't land"),money=s=>+String(s||"0").replace(/[^0-9.]/g,"");
  const L=[
    `Across ${n} hits, brightness runs from ${Math.min(...lum(H)).toFixed(0)} to ${Math.max(...lum(H)).toFixed(0)} out of 100; across ${m} misses, from ${Math.min(...lum(M)).toFixed(0)} to ${Math.max(...lum(M)).toFixed(0)}. None of nine visual measures clearly separates hits from misses.`,
    `Median brightness is ${med(lum(H)).toFixed(1)} of 100 for hits and ${med(lum(M)).toFixed(1)} for misses; ${H.filter(g=>g.luminance<30).length} of ${n} hits and ${M.filter(g=>g.luminance<30).length} of ${m} misses sit below 30. Black fills ${P(fh["near-black"])} of the average hit frame and ${P(fm["near-black"])} of the average miss frame. Brightness is less of an indicator of game success: as long as the players can understand what's happening in the game, brightness doesn't matter.`,
    `Reds, oranges and browns cover ${P(fh.warm)} of the average hit frame, blues and teals ${P(fh.cool)}. In misses, ${P(fm.warm)} and ${P(fm.cool)}.`,
    `In ${cnt(H,"zoom_target","Characters & action")} of ${n} first screenshots of hits, the busiest region shows characters in action; only ${cnt(H,"zoom_target","Interface & text")} lead with interface. In misses, ${cnt(M,"zoom_target","Characters & action")} and ${cnt(M,"zoom_target","Interface & text")}. Detail draws the eye first. ${cnt(H,"hud","Light")+cnt(H,"hud","None")} of ${n} hits keep the HUD light or absent, against ${cnt(M,"hud","Light")+cnt(M,"hud","None")} of ${m} misses.`,
    `Among hits, casual games run brightest (median ${gm("Casual")}, ${gg.Casual?gg.Casual.length:0} games) and strategy darkest (${gm("Strategy")}, ${gg.Strategy?gg.Strategy.length:0} games); action sits at ${gm("Action")}.`,
    `Pixel Art is the most common style among hits (${cnt(H,"art","Pixel")} of ${n}), with a median of ${mp("art","Pixel").toFixed(1)}% positive against ${mp("art","Painted 2D").toFixed(1)}% for Painted 2D and ${mp("art","3D").toFixed(1)}% for 3D. Among misses it is the least common (${cnt(M,"art","Pixel")} of ${m}), and 3D the most common (${cnt(M,"art","3D")} of ${m}, including ${cnt(dl,"art","3D")} of the ${dl.length} games that didn’t land).`,
    `${cnt(H,"view","Side")} of ${n} hits are seen from the side, against ${cnt(M,"view","Side")} of ${m} misses. Across all six views, the difference between hits and misses is not clear (p ${pf(vt.p)}).`,
    `Hits and misses carry the same number of store screenshots (median ${med(H.map(g=>g.n_store_shots))} and ${med(M.map(g=>g.n_store_shots))}) at similar prices (median $${med(H.map(g=>money(g.price))).toFixed(2)} and $${med(M.map(g=>money(g.price))).toFixed(2)}).`,
    `These measures come from each game’s first four store screenshots, the ones Steam shows when a shopper hovers a potential purchase.`];
  root.querySelector("#ind-les").innerHTML=L.map(t=>`<li>${esc(t)}</li>`).join("");
  root.querySelector("#ind-links").innerHTML=[["Steamworks: store screenshots must show gameplay","https://partner.steamgames.com/doc/store/assets/standard"],["Game Developer: how Steam users see your game","https://gamedeveloper.com/business/how-steam-users-see-your-game"],["How To Market A Game: capsule art and wishlists","https://howtomarketagame.com/2020/12/21/how-to-increase-your-games-daily-wishlist-rate/"]]
    .map(([l,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener" aria-label="${esc(l)} (opens in a new tab)">${esc(l)} ↗</a>`).join("")}

/* ---------- Comparison: P(hit > miss) per measure, 95% interval, one axis ---------- */
const cw=id=>Math.max(300,Math.min(640,Math.round((root.querySelector(id)||{}).clientWidth||640)));
let cKey="All misses";
function drawComp(){const C=D.comp.filter(c=>c.vs===cKey),W=cw("#ind-comp"),L=Math.min(196,Math.round(W*.42)),R=W-46,X=v=>L+v*(R-L),rowH=28,vs=cKey==="All misses"?"misses":cKey.toLowerCase();
  let y=6,g="";
  C.forEach(c=>{const cy=y+rowH/2,pos=c.auc>=.5,tip=`${c.label}: median ${c.med_hit} for hits, ${c.med_miss} for ${vs}. Chance a hit scores higher ${c.auc.toFixed(2)} [${c.lo.toFixed(2)}, ${c.hi.toFixed(2)}], p ${pf(c.p)}`;
    g+=`<text x="0" y="${cy+4}" font-size="13">${esc(c.label)}</text><line x1="${X(c.lo)}" x2="${X(c.hi)}" y1="${cy}" y2="${cy}" class="ind-ci ${pos?"p":"n"}"/>
      <rect x="${X(c.auc)-6}" y="${cy-6}" width="12" height="12" class="${pos?"v-pos":"v-neg"} v-hit ind-cmk" role="img" tabindex="-1" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>
      <text x="${W}" y="${cy+4}" font-size="13" text-anchor="end"${c.p<.05?"":` class="v-mut"`}>${c.auc.toFixed(2)}</text>`;y+=rowH});
  const bot=y+4;g=[0,.25,.5,.75,1].map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${bot}" class="${t===.5?"v-base":"v-grid"}"/><text x="${X(t)}" y="${bot+18}" text-anchor="middle" font-size="12" class="v-mut">${t===0?"0":t===1?"1":String(t).replace(/^0/,"")}</text>`).join("")+g
    +`<text x="${X(0)}" y="${bot+38}" font-size="12" class="v-mut">${W<420?"Misses":"Misses higher"}</text><text x="${X(1)}" y="${bot+38}" font-size="12" text-anchor="end" class="v-mut">${W<420?"Hits":"Hits higher"}</text>`;
  root.querySelector("#ind-comp").innerHTML=`<p class="v-t">Chance a hit scores higher than ${cKey==="All misses"?"a miss":"a game that "+(cKey==="Flopped"?"flopped":"didn’t land")}, 95% interval</p><svg class="viz" viewBox="0 0 ${W} ${bot+44}" role="group" aria-label="Hits compared with ${esc(vs)} on nine visual measures">${g}</svg>`;
  const svg=root.querySelector("#ind-comp svg");firstStop(svg,".ind-cmk");roving(svg,".ind-cmk",1);
  root.querySelector("#ind-comp-d").innerHTML=table(["Measure","Hits vs","Median, hits","Median, misses","Chance hit higher","95% interval","p"],D.comp.map(c=>[c.label,c.vs,String(c.med_hit),String(c.med_miss),c.auc.toFixed(2),`${c.lo.toFixed(2)} to ${c.hi.toFixed(2)}`,c.p.toFixed(4)]),[2,3,4,6],"Hits compared with misses, nine visual measures")}

/* ---------- Styles: share of each group per coded category, one axis ---------- */
let gKey="art";
function drawStyles(){const T=D.cat_tests.find(t=>t.key===gKey),cats=[...T.cats].sort((a,b)=>(T.hit[T.cats.indexOf(b)]+T.miss[T.cats.indexOf(b)])-(T.hit[T.cats.indexOf(a)]+T.miss[T.cats.indexOf(a)]));
  const W=cw("#ind-sty"),L=Math.min(118,Math.round(W*.28)),R=W-(W<480?44:92),X=v=>L+v/100*(R-L),bh=14,gap=6,head=24,blk=head+3*(bh+gap)+12;
  const cnt=(grp,c)=>inG(grp).filter(g=>g[gKey]===c).length;let y=0,s="";
  cats.forEach(c=>{s+=`<text x="0" y="${y+16}" font-size="14" font-weight="500">${esc(c)}</text>`;
    GRP.forEach(([k,l],i)=>{const n=cnt(k,c),N0=inG(k).length,v=n*100/N0,by=y+head+i*(bh+gap),tip=`${l} · ${c}: ${n} of ${N0} (${pct(n,N0)}%)`;
      s+=`<text x="0" y="${by+11}" font-size="13" class="v-mut">${esc(l)}</text><rect x="${X(0)}" y="${by}" width="${Math.max(2,X(v)-X(0))}" height="${bh}" class="ind-sb ${k==="Hit"?"h":k==="Flopped"?"f":"d"} v-hit" role="img" tabindex="-1" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>
        <text x="${X(v)+6}" y="${by+11}" font-size="13">${pct(n,N0)}%${W<480?"":` <tspan class="v-mut">${n} of ${N0}</tspan>`}</text>`});
    y+=blk});
  s=[0,25,50,75,100].map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${y-8}" class="${t?"v-grid":"v-base"}"/><text x="${X(t)}" y="${y+10}" text-anchor="middle" font-size="12" class="v-mut">${t}%</text>`).join("")+s;
  const lab=CODES.find(x=>x[0]===gKey)[1];
  root.querySelector("#ind-sty-t").textContent=`${lab}: share of each group`;
  root.querySelector("#ind-sty").innerHTML=`<svg class="viz" viewBox="0 0 ${W} ${y+16}" role="group" aria-label="${esc(lab)} by group">${s}</svg>`;
  const svg=root.querySelector("#ind-sty svg");firstStop(svg,".ind-sb");roving(svg,".ind-sb",1);
  root.querySelector("#ind-sty-n").textContent=`Hits against misses: p ${pf(T.p)}, Holm-adjusted ${pf(T.p_holm).replace("= ","")} across the four codes.`;
  root.querySelector("#ind-sty-d").innerHTML=table([lab,"Hits","Didn't land","Flopped"],cats.map(c=>[c,...GRP.map(([k])=>`${cnt(k,c)} of ${inG(k).length}`)]),[1,2,3],`${lab} by group`)}

/* ---------- Trends: the average frame per group, genres (hits), and the four visual families ---------- */
function drawTrends(){const fams={};ALL.forEach(g=>{(fams[g.family]=fams[g.family]||{Hit:[],Miss:[]})[g.group==="Hit"?"Hit":"Miss"].push(g)});
  const order=Object.keys(fams).sort((a,b)=>fams[b].Hit.length-fams[a].Hit.length),FS=GRP.map(([k,l])=>[l,frameShares(inG(k))]);
  const bar=([l,f])=>{const tot=Object.values(f).reduce((a,b)=>a+b,0);return `<p class="v-t">${esc(l)}</p><div class="ind-frame" role="group" aria-label="${esc(l)}: share of the average frame by color family">${FAM.filter(([k])=>f[k]>0).map(([k,n,sw])=>`<span style="flex:${(f[k]*100).toFixed(2)} 1 0;background:${sw}" role="img" tabindex="-1" data-tip="${esc(l)} · ${esc(n)}: ${(f[k]/tot*100).toFixed(1)}% of the frame" aria-label="${esc(n)}: ${(f[k]/tot*100).toFixed(1)}%"></span>`).join("")}</div>`};
  const key=`<ul class="ind-frame-k">${FAM.map(([k,l,sw])=>`<li><i style="background:${sw}"></i>${esc(l)}</li>`).join("")}</ul>`;
  const palRow=(G,l,k)=>G.length?`<p class="ind-fam-r">${l} <b>${G.length}</b></p><div class="ind-fam-pal${k?" m":""}" role="group" aria-label="${esc(l)}: palettes">${[...G].sort((a,b)=>a.luminance-b.luminance).map(g=>`<button type="button" class="ind-fam-g" data-id="${g.appid}" tabindex="-1" data-tip="${esc(g.name)} · ${esc(GL[g.group])} · brightness ${g.luminance.toFixed(0)}" aria-label="${esc(g.name)}, ${esc(GL[g.group])}">${palBar(g)}</button>`).join("")}</div>`:"";
  const famHTML=`<p class="v-t ind-fam-t">Four visual families</p><div class="ind-fams">${order.map(k=>{const F=fams[k],A=[...F.Hit,...F.Miss];return `<div class="ind-fam"><h3>${esc(k)}</h3><p class="ind-fam-s">median brightness ${med(A.map(g=>g.luminance)).toFixed(0)}</p>${palRow(F.Hit,"Hits")}${palRow(F.Miss,"Misses",1)}</div>`}).join("")}</div>`;
  root.querySelector("#ind-tr").innerHTML=`<p class="v-t ind-fr-t">Colors of the average frame</p>${FS.map(bar).join("")}${key}<p class="v-t ind-fam-t">Brightness by Steam genre, hits</p><div id="ind-gen"></div>`+famHTML+`<details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Color family",...GRP.map(x=>x[1])],FAM.map(([k,l])=>[l,...FS.map(([,f])=>{const t=Object.values(f).reduce((a,b)=>a+b,0);return (f[k]/t*100).toFixed(1)+"%"})]),[1,2,3],"Colors of the average frame")}${table(["Family","Hits","Misses","Median brightness","Median colorfulness"],order.map(k=>{const F=fams[k],A=[...F.Hit,...F.Miss];return [k,String(F.Hit.length),String(F.Miss.length),med(A.map(g=>g.luminance)).toFixed(1),med(A.map(g=>g.colorfulness)).toFixed(1)]}),[1,2,3,4],"Visual families")}</div></details>`;
  drawGenres();
  root.querySelectorAll(".ind-frame").forEach(f=>{firstStop(f,"span");roving(f,"span",1)});
  root.querySelectorAll(".ind-fam-pal").forEach(box=>{firstStop(box,".ind-fam-g");roving(box,".ind-fam-g",1,b=>pick(+b.dataset.id,true));box.querySelectorAll(".ind-fam-g").forEach(b=>b.onclick=()=>pick(+b.dataset.id,true))})}

/* genres: each hit's brightness, one row per Steam genre (a game can sit in several) */
function genreGroups(){const G={};inG("Hit").forEach(g=>(g.genres||[]).forEach(k=>(G[k]=G[k]||[]).push(g)));return Object.keys(G).sort((a,b)=>G[b].length-G[a].length).map(k=>[k,G[k]])}
function drawGenres(){const box=root.querySelector("#ind-gen");if(!box)return;const rows=genreGroups(),lum=inG("Hit").map(g=>g.luminance),lo=Math.floor(Math.min(...lum)/10)*10,hi=Math.ceil(Math.max(...lum)/10)*10;
  const W=cw("#ind-gen"),L=Math.min(168,Math.round(W*.34)),R=W-10,X=v=>L+(v-lo)/(hi-lo)*(R-L),rowH=48;let s="",y=0;
  rows.forEach(([k,G])=>{const m=med(G.map(x=>x.luminance)),cy=y+rowH/2;
    s+=`<text x="0" y="${cy-4}" font-size="14">${esc(k)}</text><text x="0" y="${cy+13}" font-size="12" class="v-mut">${G.length}${W<480?"":" games"} · med. ${m.toFixed(0)}</text><line x1="${X(m)}" x2="${X(m)}" y1="${cy-16}" y2="${cy+16}" class="v-mean"/>`;
    const lane=[];[...G].sort((a,b)=>a.luminance-b.luminance).forEach(x=>{const px=X(x.luminance);let j=0;while(lane[j]!=null&&px-lane[j]<12)j++;lane[j]=px;const dy=(j%2?1:-1)*Math.ceil(j/2)*10;
      s+=`<rect x="${px-5}" y="${cy+dy-5}" width="10" height="10" class="ind-dot ind-gdot v-hit" data-id="${x.appid}" role="img" tabindex="-1" data-tip="${esc(x.name)} · ${esc(k)}: brightness ${x.luminance.toFixed(1)}" aria-label="${esc(x.name)}, ${esc(k)}: brightness ${x.luminance.toFixed(1)}"/>`});
    y+=rowH});
  const step=W<480?20:10;for(let v=lo;v<=hi;v+=step)s+=`<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="${y}" class="v-grid"/><text x="${X(v)}" y="${y+18}" text-anchor="middle" font-size="12" class="v-mut">${v}</text>`;
  box.innerHTML=`<svg class="viz" viewBox="0 0 ${W} ${y+26}" role="group" aria-label="Brightness by Steam genre, hits">${s}</svg><details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Genre","Hits","Median brightness","Median dark pixels","Median % positive"],rows.map(([k,G])=>[k,String(G.length),med(G.map(g=>g.luminance)).toFixed(1),med(G.map(g=>g.dark_pct)).toFixed(0)+"%",med(G.map(g=>g.pos_pct)).toFixed(1)]),[1,2,3,4],"Brightness by Steam genre, hits")}</div></details>`;
  const svg=box.querySelector("svg");firstStop(svg,".ind-gdot");roving(svg,".ind-gdot",1,d=>pick(+d.dataset.id,true));svg.querySelectorAll(".ind-gdot").forEach(d=>d.onclick=()=>pick(+d.dataset.id,true))}

/* ---------- Looks: shelf of one group's palettes, bar height = the measure (shared scale across groups) ---------- */
let mKey="luminance",sKey="Hit";
const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p};
function drawShelf(){const M=MEAS.find(m=>m[0]===mKey),G=[...inG(sKey)].sort((a,b)=>a[mKey]-b[mKey]),top=nice(Math.max(...ALL.map(g=>g[mKey]))),ticks=[0,top/2,top];
  root.querySelector("#ind-shelf-t").textContent=`${M[1]}, lowest to highest · ${GL[sKey]}`;
  root.querySelector("#ind-shelf").innerHTML=`<span class="ind-ax">${ticks.map(t=>`<i style="bottom:${t/top*100}%">${M[2](t).replace(/\.0+(?=\D|$)/,"").replace(/\.00%/,"%")}</i>`).join("")}</span>
    <span class="ind-bars" role="group" aria-label="${esc(M[1])} for each game, ${esc(GL[sKey])}">${G.map((g,i)=>`<button type="button" class="ind-bar${sel&&sel.appid===g.appid?" on":""}" tabindex="${i?-1:0}" data-id="${g.appid}" style="height:${Math.max(1.5,g[mKey]/top*100)}%" data-tip="${esc(g.name)}: ${M[2](g[mKey])} · ${g.pos_pct.toFixed(1)}% positive" aria-label="${esc(g.name)}: ${esc(M[1])} ${M[2](g[mKey])}, ${g.pos_pct.toFixed(1)}% positive">${palBar(g)}</button>`).join("")}</span>`;
  root.querySelector("#ind-shelf-d").innerHTML=table(["Game",M[1],"% positive","Reviews"],G.map(g=>[g.name,M[2](g[mKey]),g.pos_pct.toFixed(1),N(g.reviews)]),[1,2,3],`${M[1]} by game, ${GL[sKey]}`);
  const bars=root.querySelector(".ind-bars");roving(bars,".ind-bar",1,b=>pick(+b.dataset.id,true));
  bars.querySelectorAll(".ind-bar").forEach(b=>b.onclick=()=>pick(+b.dataset.id,true))}

/* ---------- Detail: one game, drawn from its numbers ---------- */
function drawCard(){const g=sel;if(!g)return;
  const facts=[["Group",GL[g.group]],["Developer",g.dev],["Year",g.year+(g.year_note?` (${g.year_note})`:"")],["Price",g.price],["Steam",g.score_desc],["Positive",g.pos_pct.toFixed(1)+"%"],["Reviews",N(g.reviews)],
    ["Metacritic",g.meta==null?null:String(g.meta)],["Art",g.art],["View",g.view],["HUD",g.hud],["Most detailed",g.zoom_target],["Family",g.family]].filter(([,v])=>v!=null&&v!=="");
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
function pick(id,scroll){sel=ALL.find(g=>g.appid===id)||sel;root.querySelectorAll(".ind-bar").forEach(b=>b.classList.toggle("on",+b.dataset.id===id));
  root.querySelectorAll(".ind-dot").forEach(b=>b.classList.toggle("on",+b.dataset.id===id));drawCard();
  if(scroll){const c=root.querySelector("#ind-detail"),r=c.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)c.scrollIntoView({block:"start",behavior:Presence.reduce?"auto":"smooth"})}}

/* ---------- Play: one hit, one miss. Which is the hit? ---------- */
let G2=null,streak=0,best=+store.get("ph-indie-hm-best")||0;
function deal(){const H=inG("Hit"),M=ALL.filter(g=>g.group!=="Hit"),h=H[Math.floor(Math.random()*H.length)],m=M[Math.floor(Math.random()*M.length)];
  G2=Math.random()<.5?{a:h,b:m,done:false}:{a:m,b:h,done:false};drawGame()}
function drawGame(){const {a,b,done,pickId}=G2,win=a.group==="Hit"?a:b;
  const fmt=g=>`${GL[g.group]} · ${g.pos_pct.toFixed(1)}% positive · ${N(g.reviews)} reviews`;
  const card=(g,k)=>`<button type="button" class="ind-opt${done?(g===win?" win":" lose"):""}${done&&pickId===g.appid?" picked":""}" data-k="${k}"${done?" disabled":""} aria-label="${done?esc(g.name)+", "+esc(fmt(g)):"Game "+(k==="a"?"one":"two")+": "+esc(g.art)+", "+esc(g.view)}">
    <span class="ind-opt-img">${detailMap(g,false)}${done&&g.shot?`<img src="${shotURL(g,true)}" alt="" onerror="this.remove()">`:""}</span>${palBar(g,"row")}<span class="ind-opt-t">${done?esc(g.name):`${esc(g.art)} · ${esc(g.view)}`}</span><span class="ind-opt-v${done?" s":""}">${done?esc(fmt(g)):"?"}</span></button>`;
  const right=done&&pickId===win.appid;
  root.querySelector("#ind-game").innerHTML=`<p class="ind-q">Which one is the hit?</p>
    <div class="ind-opts">${card(a,"a")}${card(b,"b")}</div>
    <div class="ind-gbar"><p class="ind-res" aria-live="polite">${done?(right?"Right.":"Not this time."):""}</p><span class="ind-streak">Streak <b>${streak}</b> · Best <b>${best}</b></span>${done?`<button type="button" class="btn" id="ind-next">Next pair</button>`:""}</div>`;
  root.querySelectorAll(".ind-opt").forEach(o=>o.onclick=()=>{if(G2.done)return;const g=o.dataset.k==="a"?a:b;G2.done=true;G2.pickId=g.appid;
    if(g===win){streak++;if(streak>best){best=streak;store.set("ph-indie-hm-best",best)}}else streak=0;drawGame();root.querySelector("#ind-next").focus()});
  const nx=root.querySelector("#ind-next");if(nx)nx.onclick=()=>{deal();root.querySelector(".ind-opt").focus()}}

/* ---------- Method ---------- */
function drawMethod(){const M=D.meta2,C=D.corr,pp=inG("Hit").map(g=>g.pos_pct);
  root.querySelector("#ind-m").innerHTML=`<p>Hits: 40 well-known indie successes, with Steam’s all-time reviews in every language and each game’s first four store screenshots, pulled Dec 10, 2026 (${Math.min(...pp).toFixed(1)}% to ${Math.max(...pp).toFixed(1)}% positive). Five title cards were left out.</p>
    <p>Misses: ${esc(M.frame)} ${esc(M.strata)}</p>
    <p>${esc(M.eligible)} ${esc(M.skipped)}</p>
    <p>${esc(M.reviews)}</p>
    <p>${esc(M.shots)} Brightness, color and detail were measured on every screenshot with OpenCV and averaged per game. ${esc(M.coding)} Genres are Steam’s own. Screenshots shown here are the developers’ own, linked from the Steam store.</p>
    <p>${esc(M.compare)} ${esc(M.cats)} Analysis built with Claude.</p>
    <p>${esc(M.limits)}</p>
    <details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${table(["Game","Group","Developer","Year","Art","View","HUD","% positive","Reviews","Brightness","Colorfulness","Edge detail"],[...ALL].sort(byName).map(g=>[g.name,GL[g.group],g.dev,String(g.year),g.art,g.view,g.hud,g.pos_pct.toFixed(1),N(g.reviews),g.luminance.toFixed(1),g.colorfulness.toFixed(1),g.edge_pct.toFixed(2)+"%"]),[3,7,8,9,10,11],"All 80 games")}
    ${table(["Measure","Against","ρ","95% interval","p"],C.map(c=>[c.label,c.target_label,c.rho.toFixed(3),`${c.lo.toFixed(2)} to ${c.hi.toFixed(2)}`,c.p.toFixed(4)]),[2,4],"Spearman correlations across the 40 hits")}</div></details>`}

function table(cols,rows,num,cap){return `<table class="c-tbl"><caption>${esc(cap)}</caption><thead><tr>${cols.map((c,k)=>`<th scope="col"${num.includes(k)?' class="n"':""}>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,k)=>`<td${num.includes(k)?' class="n"':""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`}

function seg(name,fn){const box=root.querySelector(`[data-seg="${name}"]`);box.querySelectorAll("button").forEach(b=>b.onclick=()=>{box.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));fn(b.dataset.v)})}

function fill(){ALL=D.rows.concat(D.misses);
  root.querySelector('[data-k="shots"]').textContent=String(ALL.reduce((s,g)=>s+g.n_shots,0));
  const s=root.querySelector("#ind-sel");s.innerHTML=GRP.map(([k,l])=>`<optgroup label="${esc(l)}">${[...inG(k)].sort(byName).map(g=>`<option value="${g.appid}">${esc(g.name)}</option>`).join("")}</optgroup>`).join("");
  s.onchange=()=>pick(+s.value,false);
  sel=sel||inG("Hit").reduce((a,b)=>b.reviews>a.reviews?b:a);
  seg("m",v=>{mKey=v;drawShelf()});seg("s",v=>{sKey=v;drawShelf()});seg("g",v=>{gKey=v;drawStyles()});seg("c",v=>{cKey=v;drawComp()});
  drawLessons();drawComp();drawStyles();drawTrends();drawShelf();drawCard();drawMethod();deal();
  let rw=0,rt=0;const ro=new ResizeObserver(()=>{const w=root.querySelector("#ind-comp")?.clientWidth||0;if(Math.abs(w-rw)<8)return;rw=w;clearTimeout(rt);rt=setTimeout(()=>{if(root.querySelector("#ind-comp")){drawComp();drawStyles();drawGenres()}else ro.disconnect()},120)});
  ro.observe(root.querySelector("#ind-comp"))}

window.Indie={html:shell,mount(el){root=el;(D?Promise.resolve(D):(loading=loading||fetch("media/indie/games.json").then(r=>r.json()))).then(d=>{D=d;if(root===el&&el.querySelector("#ind-sel"))fill()}).catch(()=>{const m=el.querySelector("#ind-m");if(m)m.innerHTML='<p class="c-note">The data didn’t load. Refresh to try again.</p>'})}};
})();
