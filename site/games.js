/* Side Projects › Indie Games: the research-and-data studies on video games, and a dated log of what went into them.
   To add work, append one line to LOG: `at` is when it went up (Pacific time, "YYYY-MM-DDTHH:MM", or a date alone),
   `k` is the study, and either `add` (the section headings, exactly as on the page) or `data` (what was collected).
   A new study: one line in STUDIES (its card stays in DATA.fun, matched by title). The chart, the facts row and the log are built from these lists.
   design/notes/games-log/check.py checks that every section on each study page has a line here.
   Dates from 10–14 Dec are the commit times of each page in the repo; data dates are from each study's Method. */
(function(){
const {esc}=Presence;
const STUDIES=[
  {k:"sells",t:"What sells a game on Steam",short:"What sells on Steam",href:"#sells"},
  {k:"indie",t:"Game Psychology",short:"Indie hits and misses",href:"#indie"},
  {k:"tga",t:"What 75 Game Awards trailers did on YouTube",short:"Game Awards trailers",href:"#tga"}];
const LOG=[
  {at:"2026-12-10T10:59",k:"indie",add:["Looks","Detail","Styles","Play","Method"]},
  {at:"2026-12-10T15:39",k:"indie",add:["Lessons","Trends"]},
  {at:"2026-12-11T10:18",k:"tga",data:"First view count, 12 to 18 hours after upload"},
  {at:"2026-12-11T13:01",k:"indie",add:["Comparison"]},
  {at:"2026-12-14",k:"sells",data:"Census of 134,077 games listed on Steam"},
  {at:"2026-12-14T10:21",k:"tga",data:"Second view count"},
  {at:"2026-12-14T11:11",k:"sells",add:["Problem","Process","Outcomes","Factors","Price","Positioning","Experience","Quality","Timing","AI","Prediction","Applications","Limitations","Next","Method","Sources"]},
  {at:"2026-12-15T10:20",k:"tga",data:"Third count: views, likes, comments and replay peaks"},
  {at:"2026-12-15T10:31",k:"tga",add:["Problem","Process","Reveals","Views","Channels","Likes","Replays","Limitations","Next","Method","Sources"]}];

const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
/* times are wall-clock Pacific; parsed without a time zone so every viewer sees the same dates */
const parse=a=>{const [d,t]=a.split("T"),[y,m,dd]=d.split("-").map(Number),[h,mi]=(t||"0:0").split(":").map(Number);return {y,m,d:dd,h,mi,ms:Date.UTC(y,m-1,dd,h,mi),time:!!t}};
const day=p=>`${MON[p.m-1]} ${p.d}, ${p.y}`;
const clock=p=>p.time?`${(p.h%12)||12}:${String(p.mi).padStart(2,"0")} ${p.h<12?"AM":"PM"} PT`:"";
const when=p=>day(p)+(p.time?`, ${clock(p)}`:"");
const study=k=>STUDIES.find(s=>s.k===k);
const entries=()=>LOG.map(e=>({...e,p:parse(e.at)})).sort((a,b)=>a.p.ms-b.p.ms);

function chart(){const E=entries(),now=new Date(),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate(),now.getHours(),now.getMinutes());
  const D=864e5,first=E[0].p,last=E[E.length-1].p,t0=Date.UTC(first.y,first.m-1,first.d)-D,t1=Math.max(Date.UTC(last.y,last.m-1,last.d)+D,today+D/2);
  /* lanes in the order the studies started */
  return {type:"lanes",title:"Sections added and data collected, by study",t0,t1,today,
    key:[["Section added","v-pos"],["Data collected","dp-wo"]],
    lanes:STUDIES.slice().sort((a,b)=>E.findIndex(e=>e.k===a.k)-E.findIndex(e=>e.k===b.k)).map(s=>{const es=E.filter(e=>e.k===s.k),n=es.reduce((a,e)=>a+(e.add?e.add.length:0),0);
      return {label:s.short,sub:`${n} section${n===1?"":"s"}`,
        cols:es.map(e=>({t:e.p.ms,kind:e.add?"add":"data",tips:e.add?e.add.map(h=>`${when(e.p)} · ${s.short} · ${h}`):[`${when(e.p)} · ${s.short} · ${e.data}`]}))}}),
    table:{cap:"Log of the Indie Games studies, newest first (Pacific time)",cols:["When","Study","Added"],num:[],
      rows:E.slice().reverse().map(e=>[when(e.p),study(e.k).short,e.add?e.add.join(", "):`Data: ${e.data}`])}}}

function facts(){const E=entries(),n=E.reduce((a,e)=>a+(e.add?e.add.length:0),0);
  return [["Studies",String(STUDIES.length)],["Sections",String(n)],["Since",day(E[0].p)],["Updated",day(E[E.length-1].p)]]}

/* the dated log, grouped by day, newest first; older days fold away once there are more than six */
function log(){const E=entries().reverse(),days=[];E.forEach(e=>{const k=day(e.p);let d=days.find(x=>x.k===k);if(!d)days.push(d={k,es:[]});d.es.push(e)});
  const li=d=>`<li><p class="gl-d">${esc(d.k)}</p><ul>${d.es.map(e=>{const s=study(e.k);return `<li><a href="${s.href}">${esc(s.short)}</a> <span>${e.add?esc(`${e.add.length} section${e.add.length===1?"":"s"}: ${e.add.join(", ")}`):esc(`Data: ${e.data}`)}</span></li>`}).join("")}</ul></li>`;
  return `<ol class="gl">${days.slice(0,6).map(li).join("")}</ol>${days.length>6?`<details class="gl-more"><summary>Earlier</summary><ol class="gl">${days.slice(6).map(li).join("")}</ol></details>`:""}`}

window.Games={STUDIES,LOG,titles:STUDIES.map(s=>s.t),chart,facts,log};
})();
