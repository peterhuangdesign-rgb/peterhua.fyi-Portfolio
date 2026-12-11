/* Fun › Heuristic evaluation for games.
   Source: Pinelle, Wong & Stach (2008), CHI 2008, 1453–1462 (doi 10.1145/1357054.1357282).
   Every number below is from the paper (Tables 1 and 3, method and results text). Labels are paraphrased; one short quote (the usability definition).
   Template: Peter's Game heuristic evaluation template (media/heuristics/…template.md).
   Chart standard (CLAUDE.md rule 11): real data only, a tooltip on every mark by hover and keyboard, Show data, one axis, no explainer captions. */
(function(){
const {esc,ctxHTML,viz:{tx,tipA}}=Presence;
let root=null,selH=8;

/* Table 1: problem categories (paraphrased labels), problems found in 108 reviews, genres they appeared in (of 6; null = not reported) */
const PROB=[
  [1,"Inconsistent responses","Unpredictable or inconsistent response to the player’s actions","Hit detection, in-game physics, inconsistent response to input",42,6],
  [2,"Customization","Not enough customization","Video and audio settings, difficulty, game speed",11,5],
  [3,"AI behavior","Artificial intelligence problems","Pathfinding, computer-controlled teammates",22,null],
  [4,"Camera and view","Camera or view mismatched to the action","Bad camera angle, obstructed view, view slow to adjust",23,6],
  [5,"Unskippable content","Non-playable content can’t be skipped","Unskippable video and audio, frequently repeated sequences",6,2],
  [6,"Clumsy input","Clumsy input scheme","Input mappings, device support, control customization",21,6],
  [7,"Control difficulty","Actions in the game are hard to control","Oversensitive, unnatural or unresponsive controls",31,6],
  [8,"Game status","Not enough information on game status","Character, world and enemy status; indicators, icons, maps",28,6],
  [9,"Training and help","Not enough training and help","Defaults and recommendations, help, documentation, tutorials",36,6],
  [10,"Complex commands","Command sequences are too complex","Steep learning curve, micromanagement, long or awkward command sequences",20,6],
  [11,"Hard-to-read visuals","Visual representations are hard to interpret","Information display, clutter, telling interactive from non-interactive content",16,null],
  [12,"Slow response","Response to the player’s action is not timely enough","Slow response time that gets in the way of play",29,6]];

/* Table 2 → heuristics (template wording), the problem categories each came from, Table 3 results (problems found, mean severity) */
const HEU=[
  ["H1","Consistency","Consistent responses to the player’s actions","Hit detection, physics, movement and enemy behavior that behave predictably; the same input always gives the same result",[1],4,3.00],
  ["H2","Customizability","Customizable video, audio, difficulty and speed","Graphics and sound options, difficulty levels, game-speed or pacing controls",[2],2,2.00],
  ["H3","Predictability","Predictable, reasonable computer-controlled units","Teammate and unit AI, pathfinding, units that need extra commands to fix their mistakes",[3],4,3.25],
  ["H4","Proper views","Unobstructed views suited to the current action","Camera angles per activity (combat, jumping, tight rooms), occlusion, camera lag",[4],3,3.00],
  ["H5","Skip content","Skippable non-playable and repeated content","Cutscenes, dialogue and repeated sequences that can’t be skipped",[5],0,null],
  ["H6","Input mappings","Intuitive, customizable input mappings","Default bindings, genre conventions, remapping, device support, expert shortcuts",[6,10],8,2.25],
  ["H7","Controls","Manageable controls with the right sensitivity and responsiveness","Oversensitive or sluggish controls, input lag, real-world controls that don’t feel real",[7,12],4,2.30],
  ["H8","Game status","Information on game status","Health, location, objectives, teammates, enemies; enough to make decisions",[8],10,2.75],
  ["H9","Training and help","Instructions, training and help","Tutorial, in-game help, defaults or recommendations for complex choices, docs for icons and systems",[9],12,3.30],
  ["H10","Visual representations","Easy-to-read visuals with minimal micromanagement","Maps, radar, icons, HUD clutter, telling interactive from decorative, hunting through menus",[11],7,2.43]];

const SEV=[[1,"Cosmetic","Fix only if time allows"],[2,"Minor","Low priority"],[3,"Major","High priority"],[4,"Catastrophe","Must fix before release"]];
const TEMPLATE="media/heuristics/game-heuristic-evaluation-template.md";
const cw=id=>Math.max(300,Math.min(680,Math.round((root.querySelector(id)||{}).clientWidth||640)));
const sv=(w,h,label,body)=>`<svg class="viz" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}">${body}</svg>`;
function table(cols,rows,num,cap){return `<table class="c-tbl"><caption>${esc(cap)}</caption><thead><tr>${cols.map((c,k)=>`<th scope="col"${num.includes(k)?' class="n"':""}>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,k)=>`<td${num.includes(k)?' class="n"':""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
const data=(t)=>`<details class="c-data"><summary>Show data</summary><div class="c-tbl-w">${t}</div></details>`;
function roving(box,sel,onPick){box.addEventListener("keydown",e=>{const L=[...box.querySelectorAll(sel)],i=L.indexOf(document.activeElement);if(i<0)return;
  const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];let j=null;
  if(step)j=Math.max(0,Math.min(L.length-1,i+step));else if(e.key==="Home")j=0;else if(e.key==="End")j=L.length-1;
  else if((e.key==="Enter"||e.key===" ")&&onPick){e.preventDefault();onPick(L[i]);return}
  if(j!==null){e.preventDefault();L[i].tabIndex=-1;L[j].tabIndex=0;L[j].focus()}})}
const flow=steps=>`<ol class="c-flow heu-flow">${steps.map(([n,a,b])=>`<li><span class="f-n" aria-hidden="true">${n}</span><span class="f-t"><b>${esc(a)}</b>${esc(b)}</span></li>`).join("")}</ol>`;

/* ---------- shell: complete at rest, charts fill in ---------- */
function shell(){const total=PROB.reduce((s,p)=>s+p[4],0);
return `<p class="back"><a class="back-a" href="#fun" aria-label="Back to Side Projects">← Side Projects</a></p>
<div class="case heu">
  <h1 class="c-t long">Heuristic evaluation for games</h1>
  ${ctxHTML(["Games user research","Method template"])}
  <p class="c-aim"><span class="label">Aim</span>Inspect a game’s usability without players, using ten heuristics built from real usability problems.</p>
  <dl class="c-meta"><div><dt>Source</dt><dd>Pinelle, Wong &amp; Stach</dd></div><div><dt>Published</dt><dd>CHI 2008</dd></div><div><dt>Reviews</dt><dd>108</dd></div><div><dt>Problems</dt><dd>${total}</dd></div><div><dt>Heuristics</dt><dd>10</dd></div></dl>
  <section class="c-sec cb"><h2 class="c-h">Intro</h2><div class="cb-b heu-prose">
    <p>Pinelle, Wong and Stach define game usability as the degree to which a player is “able to learn, control, and understand a game.” Story, fun and technical quality sit outside that definition.</p>
    <p>Heuristic evaluation is an inspection method: trained evaluators explore an interface and note each place it breaks a set of principles, called heuristics. It needs no participants, so it can run on early mockups as well as functional prototypes, before a playtest is possible.</p>
    <p>General heuristics assume desktop tasks, dialogs and undo. Games have no fixed task sequence, and errors are often the point of play. The authors built ten game-specific heuristics from the usability problems professional critics reported across six genres.</p>
    <div id="heu-when"></div>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Origin</h2><div class="cb-b">
    ${flow([["01","108 reviews","GameSpot PC reviews since 2001, 18 from each of six genres, all scored 8.0 or lower"],["02","Three coders","Each coded problems alone, then met to agree a scheme"],["03","50 categories","Technical, engagement and single-coder categories dropped"],["04","12 problem categories",`${total} problems, ${(total/108).toFixed(2)} per game, at least one in every review`],["05","10 heuristics","Each written as the inverse of a problem category"]])}
    <p class="v-t heu-gap">50 first-pass problem categories</p><div id="heu-cats"></div>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Problems</h2><div class="cb-b"><p class="v-t">Problems found in 108 reviews, by category</p><div id="heu-prob"></div></div></section>
  <section class="c-sec cb"><h2 class="c-h">Heuristics</h2><div class="cb-b">
    <div id="heu-map"></div>
    <div class="ind-seg heu-seg" role="group" aria-label="Heuristic">${HEU.map((h,i)=>`<button type="button" class="btn" data-i="${i}" aria-pressed="${i===selH}">${h[0]}</button>`).join("")}</div>
    <div class="heu-card" id="heu-card" aria-live="polite"></div>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Approach</h2><div class="cb-b">
    <p class="v-t">Each evaluator, alone</p>
    ${flow([["01","Play first","Get familiar with the game before inspecting it"],["02","Set intent","Note what is meant to be hard, so challenge isn’t logged as a problem"],["03","Inspect","Work through the heuristics one at a time, looking for mismatches"],["04","Log","Record each problem, where it happened, and the heuristic it breaks"],["05","Rate","Give each problem a severity from 1 to 4"]])}
    <p class="v-t heu-gap">As a group</p>
    ${flow([["06","Merge","Combine duplicates, drop preferences and gameplay opinions, agree one severity"],["07","Count","Tally problems per heuristic, then confirm the worst with players"]])}
    <p class="v-t heu-gap">Severity</p><div class="heu-sev" role="group" aria-label="Severity scale">${SEV.map(([n,l,p])=>`<div class="heu-sv"${tipA(`${n} ${l}: ${p}`)} style="--n:${n}"><i></i><b>${n}</b><span>${l}</span></div>`).join("")}</div>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Results</h2><div class="cb-b">
    <p class="heu-prose-s">Five evaluators trained in usability inspected one real-time strategy demo for about 90 minutes and logged 45 problems.</p>
    <p class="v-t">Problems found per heuristic</p><div id="heu-res"></div>
    <div class="c-dots heu-dots">${[[5,"said the heuristics fit game interfaces"],[4,"found problems they would otherwise have missed"],[4,"had no trouble applying any heuristic"]].map(([k,t])=>`<div class="d-row"><span class="d-sq" role="img" aria-label="${k} of 5 evaluators ${esc(t)}">${Array.from({length:5},(_,i)=>`<i class="${i<k?"on":""}"></i>`).join("")}</span><b>${k}/5</b><p>${esc(t)}</p></div>`).join("")}</div>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Template</h2><div class="cb-b">
    <ol class="heu-outline">${[["Session details","Game, build, platform, scope, time, evaluators"],["Design intent","Target player, core loop, intended challenge"],["Heuristic checklist","H1 to H10, plus H11 for anything outside the set"],["Engagement lens","Fun and pacing, kept apart from usability"],["Severity scale","1 cosmetic to 4 catastrophe"],["Issue log","One row per problem, with evidence"],["Merging evaluators","Duplicates, opinions, agreed severity"],["Summary for the team","Headline, top issues, what to keep, next step"],["Scope limits","What the heuristics don’t cover"]].map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol>
    <div class="c-tbl-w heu-log heu-gap">${table(["ID","Where","What happened","Heuristic","Severity","Intended challenge?","Evidence","Recommendation"],[["Example","Tutorial, 02:15","Dodge is shown as an icon but never named or bound to a button; died twice before finding it","H9","3","No","clip_0215.mp4","Add a one-time prompt naming the button the first time dodge is needed"]],[],"Issue log, example row")}</div>
    <p class="heu-go"><a class="btn" href="${TEMPLATE}" download="Game heuristic evaluation template.md">Download template (.md)</a></p>
  </div></section>
  <section class="c-sec cb"><h2 class="c-h">Limits</h2><div class="cb-b"><ul class="heu-lim">
    <li>Built from reviews of single-player PC games. Console input, multiplayer and serious games may need heuristics of their own.</li>
    <li>The reviewers were critics writing for players, not usability professionals, so subtler problems may be missing.</li>
    <li>The first test was small: five evaluators, one game, and no problems found under H5.</li>
    <li>The set covers usability only. Pair it with a playability set such as HEP for fun and engagement.</li>
    <li>Inspection can miss real problems and flag false ones. Treat findings as hypotheses until players run into them.</li>
  </ul></div></section>
  <section class="c-sec cb"><h2 class="c-h">Sources</h2><div class="cb-b"><ul class="heu-src">
    <li>Pinelle, D., Wong, N., &amp; Stach, T. (2008). Heuristic evaluation for games: Usability principles for video game design. <i>CHI 2008</i>, 1453–1462. <a href="https://doi.org/10.1145/1357054.1357282" target="_blank" rel="noopener">doi.org/10.1145/1357054.1357282 ↗</a></li>
    <li>Nielsen, J. Severity ratings for usability problems. <a href="https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/" target="_blank" rel="noopener">nngroup.com ↗</a></li>
    <li>Desurvire, H., Caplan, M., &amp; Toth, J. (2004). Using heuristics to evaluate the playability of games. <i>CHI 2004 Extended Abstracts</i>. <a href="https://doi.org/10.1145/985921.986102" target="_blank" rel="noopener">doi.org/10.1145/985921.986102 ↗</a></li>
  </ul></div></section>
</div>`}

/* when each method can run, by build stage */
function drawWhen(){const W=cw("#heu-when"),L=Math.min(170,Math.round(W*.36)),R=W,st=["Mockup","Prototype","Playable build"],cx=i=>L+(R-L)*i/3,rows=[["Heuristic evaluation",0,3,"pos","Heuristic evaluation: no players needed, so it runs from mockups onward"],["Playtesting",2,3,"alt","Playtesting: needs a playable build"]];
  let s=st.map((t,i)=>`<line x1="${cx(i)}" x2="${cx(i)}" y1="0" y2="${rows.length*44+4}" class="v-grid"/>${tx(cx(i)+8,rows.length*44+24,t,"start","v-mut",12)}`).join("")+`<line x1="${R}" x2="${R}" y1="0" y2="${rows.length*44+4}" class="v-grid"/>`;
  rows.forEach(([n,a,b,c,t],i)=>{const y=i*44+8;s+=`${tx(0,y+19,n,"start","",14)}<rect x="${cx(a)+2}" y="${y}" width="${cx(b)-cx(a)-4}" height="28" class="${c==="alt"?"heu-alt":"v-"+c} v-hit"${tipA(t)}/>`});
  root.querySelector("#heu-when").innerHTML=`<p class="v-t heu-gap">When each method can run</p>`+sv(W,rows.length*44+32,"Heuristic evaluation runs from mockups to playable builds; playtesting needs a playable build",s)}

/* 50 first-pass categories → 40 merged into 12, 10 dropped */
function drawCats(){const G=[["Merged into 12 problem categories",40,"on"],["Technical: bugs, audio, video",6,"off"],["Engagement",2,"off"],["Found by one coder only",2,"off"]];
  root.querySelector("#heu-cats").innerHTML=`<div class="heu-cats">${G.map(([l,n,c])=>`<span class="heu-cg ${c}"${tipA(`${l}: ${n} of 50`)}>${"<i></i>".repeat(n)}</span>`).join("")}</div>
    <ul class="heu-key">${G.map(([l,n,c])=>`<li class="${c}"><i></i>${esc(l)} <b>${n}</b></li>`).join("")}</ul>`+data(table(["First-pass categories","Count"],G.map(([l,n])=>[l,String(n)]),[1],"50 first-pass problem categories"))}

/* Table 1 as bars, most to fewest */
function drawProb(){const W=cw("#heu-prob"),nar=W<520,L=nar?0:Math.min(176,Math.round(W*.4)),R=W-44,P=[...PROB].sort((a,b)=>b[4]-a[4]),max=45,X=v=>L+v/max*(R-L),h=nar?18:22,lab=nar?18:0,gap=nar?14:12,end=P.length*(h+gap+lab);
  let s=[0,10,20,30,40].map(v=>`<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="${end}" class="v-grid"/>${tx(X(v),end+18,v,v===0&&!L?"start":"middle","v-mut",12)}`).join("");
  P.forEach(([n,sh,full,ki,c,g],i)=>{const y0=i*(h+gap+lab),y=y0+lab;s+=`${tx(0,nar?y0+13:y+15,`${n}  ${sh}`,"start","",13)}<rect x="${L}" y="${y}" width="${X(c)-L}" height="${h}" class="v-pos v-hit"${tipA(`${n}. ${full}: ${c} problems (${(c/285*100).toFixed(0)}%). ${g===6?"Found in all six genres.":g?`Found in ${g} of six genres.`:""}`)}/>${tx(X(c)+8,y+(nar?13:15),c,"start","",13)}`});
  s+=`<line x1="${L}" x2="${L}" y1="0" y2="${end}" class="v-base"/>`;
  root.querySelector("#heu-prob").innerHTML=sv(W,end+32,`Problems per category: ${P.map(p=>`${p[1]} ${p[4]}`).join(", ")}`,`<g transform="translate(0,6)">${s}</g>`)+data(table(["#","Problem category","Key issues","Problems","Genres (of 6)"],PROB.map(p=>[String(p[0]),p[2],p[3],String(p[4]),p[5]==null?"Not reported":String(p[5])]),[0,3,4],"Problem categories, Pinelle et al. Table 1"))}

/* 12 problem categories → 10 heuristics */
function drawMap(){const W=cw("#heu-map"),pad=4,cP=(W-pad*2)/12,cH=(W-pad*2)/10,s0=Math.min(30,cP-6),yP=26,yH=150,P=n=>pad+cP*(n-1)+cP/2,H=i=>pad+cH*i+cH/2,on=HEU[selH][4];
  let s=tx(0,12,"Problem categories","start","v-mut",12)+tx(0,yH+s0+24,"Heuristics","start","v-mut",12);
  HEU.forEach((h,i)=>h[4].forEach(p=>{const a=P(p),b=H(i),m=(yP+s0+yH)/2;s+=`<path d="M${a},${yP+s0}C${a},${m} ${b},${m} ${b},${yH}" class="heu-ln${i===selH?" on":""}"/>`}));
  PROB.forEach(p=>{const x=P(p[0])-s0/2,lit=on.includes(p[0]);s+=`<rect x="${x}" y="${yP}" width="${s0}" height="${s0}" class="heu-pb v-hit${lit?" on":""}"${tipA(`Problem category ${p[0]}: ${p[2]} (${p[4]} problems)`)}/>${tx(x+s0/2,yP+s0/2+4,p[0],"middle",lit?"heu-tn":"",12)}`});
  HEU.forEach((h,i)=>{const w=Math.min(cH-6,40),x=H(i)-w/2,lit=i===selH;s+=`<g class="heu-hb${lit?" on":""}" data-i="${i}" role="button" tabindex="${lit?0:-1}" aria-pressed="${lit}" aria-label="${h[0]} ${esc(h[2])}" data-tip="${h[0]}: ${esc(h[2])}"><rect x="${x}" y="${yH}" width="${w}" height="${s0}"/>${tx(H(i),yH+s0/2+4,h[0],"middle","",W<480?10:12)}</g>`});
  const box=root.querySelector("#heu-map");box.innerHTML=sv(W,yH+s0+32,"Which problem categories each heuristic came from: "+HEU.map(h=>`${h[0]} from ${h[4].join(" and ")}`).join("; "),s)+data(table(["Heuristic","Built from problem categories"],HEU.map(h=>[`${h[0]} ${h[2]}`,h[4].map(p=>`${p}. ${PROB[p-1][2]}`).join("; ")]),[],"Heuristics and their problem categories"));
  const svg=box.querySelector("svg");roving(svg,".heu-hb",g=>pick(+g.dataset.i,true));svg.querySelectorAll(".heu-hb").forEach(g=>g.onclick=()=>pick(+g.dataset.i,false))}

function drawCard(){const h=HEU[selH];
  root.querySelector("#heu-card").innerHTML=`<h3 class="heu-ct"><span>${h[0]}</span>${esc(h[2])}</h3>
    <dl class="heu-dl"><div><dt>Check for</dt><dd>${esc(h[3])}</dd></div>
    <div><dt>Built from</dt><dd>${h[4].map(p=>`<span class="heu-from"><b>${p}</b>${esc(PROB[p-1][2])}</span>`).join("")}</dd></div>
    <div><dt>First test</dt><dd>${h[5]?`${h[5]} problems · mean severity ${h[6].toFixed(2)}`:"No problems found"}</dd></div></dl>`;
  root.querySelectorAll(".heu-seg button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.i===selH)))}
function pick(i,focus){selH=i;drawMap();drawCard();if(focus){const g=root.querySelector(`.heu-hb[data-i="${i}"]`);if(g)g.focus()}}

/* Table 3 as bars; mean severity beside */
function drawRes(){const W=cw("#heu-res"),nar=W<520,L=nar?0:Math.min(176,Math.round(W*.4)),R=W-(nar?78:120),max=12,X=v=>L+v/max*(R-L),h=nar?18:22,lab=nar?18:0,gap=nar?14:12,T=22,end=T+HEU.length*(h+gap+lab);
  let s=[0,4,8,12].map(v=>`<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${end}" class="v-grid"/>${tx(X(v),end+18,v,v===0&&!L?"start":"middle","v-mut",12)}`).join("")+tx(W,12,W<480?"Severity":"Mean severity","end","v-mut",12);
  HEU.forEach(([id,sh,full,ck,from,n,sv2],i)=>{const y0=T+i*(h+gap+lab),y=y0+lab;s+=`${tx(0,nar?y0+13:y+15,`${id}  ${sh}`,"start","",13)}${n?`<rect x="${L}" y="${y}" width="${X(n)-L}" height="${h}" class="v-pos v-hit"${tipA(`${id} ${full}: ${n} problems, mean severity ${sv2.toFixed(2)}`)}/>`:`<rect x="${L}" y="${y}" width="3" height="${h}" class="v-rest v-hit"${tipA(`${id} ${full}: no problems found`)}/>`}${tx(X(n)+8,y+(nar?13:15),n,"start","",13)}${tx(W,y+(nar?13:15),sv2==null?"–":sv2.toFixed(2),"end",sv2>=3?"":"v-mut",13)}`});
  s+=`<line x1="${L}" x2="${L}" y1="${T}" y2="${end}" class="v-base"/>`;
  root.querySelector("#heu-res").innerHTML=sv(W,end+26,`Problems per heuristic in the first test: ${HEU.map(h=>`${h[0]} ${h[5]}`).join(", ")}`,s)+data(table(["Heuristic","Problems","Mean severity"],HEU.map(h=>[`${h[0]} ${h[1]}`,String(h[5]),h[6]==null?"–":h[6].toFixed(2)]),[1,2],"Pinelle et al. Table 3. Totals exceed 45 because some problems were tagged with more than one heuristic."))}

function draw(){drawWhen();drawCats();drawProb();drawMap();drawCard();drawRes()}
window.Heuristics={html:shell,mount(el){root=el;draw();
  el.querySelectorAll(".heu-seg button").forEach(b=>b.onclick=()=>pick(+b.dataset.i,false));
  let rw=0,rt=0;const ro=new ResizeObserver(()=>{const w=el.querySelector("#heu-prob")?.clientWidth||0;if(Math.abs(w-rw)<8)return;rw=w;clearTimeout(rt);rt=setTimeout(()=>{if(root===el&&el.querySelector("#heu-prob")){drawWhen();drawProb();drawMap();drawRes()}else ro.disconnect()},120)});
  ro.observe(el.querySelector("#heu-prob"))}};
})();
