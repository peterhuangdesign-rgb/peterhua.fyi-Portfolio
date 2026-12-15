/* Data pages: the Steam case study (#sells) and the Game Awards trailers study (#tga).
   Each page is one JSON file: a header, then sections of parts (paragraphs, charts, steps, items, notes, links, sources).
   Every number and every chart comes from the data (built by design/notes/steam-study/build_site.py); nothing is typed in here.
   Chart standard (CLAUDE.md rule 11): real data only, a tooltip on every mark by hover and keyboard, Show data, one axis, no explainer captions. */
(function(){
const {esc,ctxHTML}=Presence;
const cache={};
const load=src=>cache[src]||(cache[src]=fetch(src).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}));
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const ext=u=>!/^#/.test(u);

/* ---------- marks: one tab stop per chart, arrows move, focus shows the tooltip ---------- */
const mk=(tip,cls)=>` class="${cls} v-hit dp-m" role="img" tabindex="-1" data-tip="${esc(tip)}" aria-label="${esc(tip)}"`;
function roving(svg){const L=[...svg.querySelectorAll(".dp-m")];if(!L.length)return;L.forEach((m,i)=>m.tabIndex=i?-1:0);
  svg.addEventListener("keydown",e=>{const i=L.indexOf(document.activeElement);if(i<0)return;
    const st={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];let j=null;
    if(st)j=Math.max(0,Math.min(L.length-1,i+st));else if(e.key==="Home")j=0;else if(e.key==="End")j=L.length-1;
    if(j!==null){e.preventDefault();L[i].tabIndex=-1;L[j].tabIndex=0;L[j].focus()}})}
const T=(x,y,t,a="start",cls="",sz=13,w)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${sz}"${w?` font-weight="${w}"`:""}${cls?` class="${cls}"`:""}>${esc(String(t))}</text>`;
const pct=v=>{const r=Math.round(v*10)/10;return (Number.isInteger(r)?r.toFixed(0):r.toFixed(1))+"%"};
const big=v=>v>=1e6?(v/1e6).toFixed(v>=1e7?0:1).replace(/\.0$/,"")+"M":v>=1e3?Math.round(v/1e3).toLocaleString("en-US")+"K":String(Math.round(v));
const fmt=(v,f)=>f==="m"||f==="k"?big(v):f==="n1"?v.toFixed(1):f==="x"?"×"+(v>=10?v.toFixed(0):v.toFixed(2).replace(/\.?0+$/,"")):f==="n"?Math.round(v).toLocaleString("en-US"):f==="n3"?v.toFixed(3).replace(/^0(?=\.)/,""):f==="pct0"?Math.round(v)+"%":pct(v);
const ticks=(max,n=4)=>{const s=max/n;return Array.from({length:n+1},(_,i)=>+(i*s).toFixed(6))};
const svgW=(w,h,label,body)=>`<svg class="viz" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}">${body}</svg>`;
const axisX=(X,top,bot,tk,f)=>tk.map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="${top}" y2="${bot}" class="${t===0?"v-base":"v-grid"}"/>${T(X(t),bot+18,f(t),"middle","v-mut",12)}`).join("");
const key=list=>`<ul class="dp-key">${list.map(([l,c])=>`<li><i class="${c}"></i>${esc(l)}</li>`).join("")}</ul>`;
function table(t){if(!t)return"";return `<details class="c-data"><summary>Show data</summary><div class="c-tbl-w"><table class="c-tbl"><caption>${esc(t.cap)}</caption><thead><tr>${t.cols.map((c,k)=>`<th scope="col"${t.num.includes(k)?' class="n"':""}>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((c,k)=>`<td${t.num.includes(k)?' class="n"':""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`}

/* ---------- chart types ---------- */
const CH={
  /* horizontal bars, optional 95% interval and a dashed reference line */
  bars(c,W){const L=Math.min(c.lw||170,Math.round(W*.38)),R=W-(W<460?40:58),max=c.max,X=v=>L+v/max*(R-L),rh=c.sub?40:30,bh=14;let y=c.ref?26:6,g="";
    c.rows.forEach(r=>{const cy=y+rh/2,cls=r.cls||c.cls||"v-pos";
      g+=T(0,c.sub&&r.sub?cy-3:cy+4,r.label,"start","",13)+(c.sub&&r.sub?T(0,cy+13,r.sub,"start","v-mut",12):"");
      g+=`<rect x="${X(0)}" y="${cy-bh/2}" width="${Math.max(2,X(r.v)-X(0))}" height="${bh}"${mk(r.tip,cls)}/>`;
      if(r.lo!=null)g+=`<line x1="${X(r.lo)}" x2="${X(r.hi)}" y1="${cy}" y2="${cy}" class="dp-ci"/>`;
      g+=T(Math.min(W,Math.max(X(r.v),r.hi!=null?X(r.hi):0)+6),cy+4,fmt(r.v,c.f),"start",r.mut?"v-mut":"",13);y+=rh});
    const bot=y+4;let s=axisX(X,c.ref?18:0,bot,ticks(max,c.nt||4),t=>fmt(t,c.tf||c.f));
    if(c.ref)s+=`<line x1="${X(c.ref.v)}" x2="${X(c.ref.v)}" y1="14" y2="${bot}" class="v-mean"/>${T(Math.min(X(c.ref.v),W-4),10,c.ref.label,X(c.ref.v)>W*.7?"end":"middle","",12)}`;
    return svgW(W,bot+26,c.title,s+g)},
  /* two bars per row (e.g. reached 500 / under 10) */
  pairs(c,W){const L=Math.min(c.lw||150,Math.round(W*.34)),R=W-(W<460?40:54),max=c.max,X=v=>L+v/max*(R-L),bh=12,gap=4,head=c.sub?34:20;let y=2,g="";
    c.rows.forEach(r=>{g+=T(0,y+13,r.label,"start","",13,500)+(c.sub&&r.sub?T(0,y+28,r.sub,"start","v-mut",12):"");
      c.series.forEach(([k,l,cls],i)=>{const v=r.vals[k],by=y+(c.sub?6:0)+i*(bh+gap);
        g+=`<rect x="${X(0)}" y="${by}" width="${Math.max(2,X(v.v)-X(0))}" height="${bh}"${mk(v.tip,cls)}/>${v.lo!=null?`<line x1="${X(v.lo)}" x2="${X(v.hi)}" y1="${by+bh/2}" y2="${by+bh/2}" class="dp-ci"/>`:""}${T(Math.min(W,Math.max(X(v.v),v.hi!=null?X(v.hi):0)+6),by+10,fmt(v.v,c.f),"start","",12)}`});
      y+=Math.max(head,c.series.length*(bh+gap))+14});
    return key(c.series.map(([,l,cls])=>[l,cls]))+svgW(W,y+20,c.title,axisX(X,0,y-6,ticks(max,c.nt||4),t=>fmt(t,c.f))+g)},
  /* with / without, one row per measure */
  dumbbell(c,W){const L=Math.min(c.lw||200,Math.round(W*.42)),R=W-(W<460?16:48),max=c.max,X=v=>L+v/max*(R-L),rh=32;let y=6,g="";
    c.rows.forEach(r=>{const cy=y+rh/2,a=r.a,b=r.b,up=b.v>=a.v;
      g+=T(0,cy+4,r.label,"start","",13)+`<line x1="${X(a.v)}" x2="${X(b.v)}" y1="${cy}" y2="${cy}" class="dp-link"/>`;
      g+=`<rect x="${X(a.v)-6}" y="${cy-6}" width="12" height="12"${mk(a.tip,"dp-wo")}/><rect x="${X(b.v)-6}" y="${cy-6}" width="12" height="12"${mk(b.tip,up?"v-pos":"v-neg")}/>`;
      if(W>=460)g+=T(W,cy+4,fmt(b.v,c.f),"end",up?"":"v-mut",13);y+=rh});
    const bot=y+4;return svgW(W,bot+26,c.title,axisX(X,0,bot,ticks(max,c.nt||4),t=>fmt(t,c.f))+g)},
  /* ratios on a log scale around ×1 */
  forest(c,W){const L=Math.min(c.lw||200,Math.round(W*.42)),R=W-(W<460?40:58),lo=Math.log(c.min),hi=Math.log(c.max),X=v=>L+(Math.log(v)-lo)/(hi-lo)*(R-L),rh=26;let y=6,g="";
    c.rows.forEach(r=>{const cy=y+rh/2,cls=r.p<.05?(r.v>=1?"v-pos":"v-neg"):"dp-ns";
      g+=T(0,cy+4,r.label,"start",r.p<.05?"":"v-mut",13)+`<line x1="${X(Math.max(c.min,r.lo))}" x2="${X(Math.min(c.max,r.hi))}" y1="${cy}" y2="${cy}" class="dp-ci"/><rect x="${X(r.v)-6}" y="${cy-6}" width="12" height="12"${mk(r.tip,cls)}/>`;
      g+=T(W,cy+4,fmt(r.v,"x"),"end",r.p<.05?"":"v-mut",13);y+=rh});
    const bot=y+4,tk=c.ticks;return svgW(W,bot+26,c.title,tk.map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${bot}" class="${t===1?"v-base":"v-grid"}"/>${T(X(t),bot+18,"×"+t,"middle","v-mut",12)}`).join("")+g)},
  /* 100% stacked bar per row */
  stack(c,W){const nar=W<460,L=nar?46:96,R=W-4,X=v=>L+v/100*(R-L),rh=nar?30:36,bh=18;let y=6,g="";
    c.rows.forEach(r=>{const cy=y+rh/2;let acc=0;g+=nar?T(0,cy+4,r.label,"start","",13,500):T(0,cy-2,r.label,"start","",13,500)+T(0,cy+13,r.sub,"start","v-mut",12);
      c.keys.forEach(([k,,cls])=>{const v=r.vals[k];if(v>0)g+=`<rect x="${X(acc)}" y="${cy-bh/2}" width="${Math.max(1,X(acc+v)-X(acc)-1)}" height="${bh}"${mk(r.tips[k],cls)}/>`;acc+=v});y+=rh});
    const bot=y+4;return key(c.keys.map(([,l,cls])=>[l,cls]))+svgW(W,bot+26,c.title,axisX(X,0,bot,[0,25,50,75,100],t=>t+"%")+g)},
  /* vertical columns, one axis */
  cols(c,W){const L=42,R=W-4,T0=22,B=200,max=c.max,Y=v=>B-v/max*(B-T0),n=c.rows.length,bw=(R-L)/n;let g="";
    ticks(max,4).forEach(t=>g+=`<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="${t?"v-grid":"v-base"}"/>${T(L-8,Y(t)+4,fmt(t,c.f),"end","v-mut",12)}`);
    const every=Math.ceil(n/(W<460?7:13));
    c.rows.forEach((r,i)=>{const x=L+i*bw+bw*.15,w=bw*.7;g+=`<rect x="${x}" y="${Y(r.v)}" width="${w}" height="${Math.max(1,B-Y(r.v))}"${mk(r.tip,r.cls||c.cls||"v-pos")}/>`;
      if(i%every===0||i===n-1)g+=T(x+w/2,B+18,r.label,"middle","v-mut",12);
      if(r.show)g+=T(x+w/2,Y(r.v)-6,fmt(r.v,c.f),"middle","",12)});
    return svgW(W,B+28,c.title,g)},
  /* one dot per item on two log or linear axes, an optional fitted line, highlighted dots labelled on wide screens */
  scatter(c,W){const nar=W<460,L=nar?44:58,R=W-10,T0=26,B=nar?290:380,sx=c.x,sy=c.y,
      tr=(a,v)=>a.log?Math.log10(v):v,X=v=>L+(tr(sx,v)-tr(sx,sx.min))/(tr(sx,sx.max)-tr(sx,sx.min))*(R-L),Y=v=>B-(tr(sy,v)-tr(sy,sy.min))/(tr(sy,sy.max)-tr(sy,sy.min))*(B-T0);
    let g="";
    sy.ticks.forEach(t=>g+=`<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="v-grid"/>${T(L-8,Y(t)+4,fmt(t,sy.f),"end","v-mut",12)}`);
    sx.ticks.forEach(t=>g+=`<line x1="${X(t)}" x2="${X(t)}" y1="${T0}" y2="${B}" class="v-grid"/>${T(X(t),B+18,fmt(t,sx.f),"middle","v-mut",12)}`);
    g+=T(L-8,T0-12,sy.label,"start","v-mut",12)+T(R,B+38,sx.label,"end","v-mut",12);
    if(c.fit){const f=x=>Math.pow(10,c.fit.a+c.fit.b*Math.log10(x)),x0=sx.min*1.25,x1=Math.min(sx.max,Math.pow(10,(Math.log10(sy.max)-c.fit.a)/c.fit.b));
      g+=`<line x1="${X(x0)}" y1="${Y(f(x0))}" x2="${X(x1)}" y2="${Y(f(x1))}" class="v-mean"/>`}
    c.pts.forEach(p=>g+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.hot?5:3.5}"${mk(p.tip,p.hot?"v-pos":"dp-dot")}/>`);
    /* labels sit left of their dot; a label that would collide moves up, with a short leader back to its dot */
    if(!nar){const placed=[];
      c.pts.filter(p=>p.hot&&p.label).map(p=>({p,x:X(p.x),y:Y(p.y),w:p.label.length*6.3})).sort((a,b)=>b.y-a.y).forEach(h=>{
        const end=h.x-9-h.w>L+4,lx=end?h.x-9:h.x+9,b0=end?lx-h.w:lx,b1=end?lx:lx+h.w;let ly=h.y+4,mv=1;
        while(mv){mv=0;for(const q of placed)if(b0<q.b1&&q.b0<b1&&Math.abs(ly-q.y)<14){ly=q.y-14;mv=1}}
        placed.push({y:ly,b0,b1});
        if(ly<h.y-6)g+=`<line x1="${end?lx+3:lx-3}" y1="${ly-4}" x2="${h.x+(end?-4:4)}" y2="${h.y-4}" class="dp-lead"/>`;
        g+=T(lx,ly,h.p.label,end?"end":"start","",12)})}
    return key([[c.fit?c.fit.label:"","dp-dash"],[c.hotLabel,"v-pos"]].filter(k=>k[0]))+svgW(W,B+46,c.title,g)},
  /* one lane per study on a time axis; each square is one section added (filled) or one data collection (outlined).
     Squares stack eight high, then start a new column; columns never overlap; a dashed line marks today */
  lanes(c,W){const nar=W<520,L=nar?0:180,R=W-6,u=nar?7:9,g=2,st=u+g,cap=8,D=864e5,X=t=>L+(t-c.t0)/(c.t1-c.t0)*(R-L);let y=c.today?24:4,s="",tops=[];
    c.lanes.forEach(ln=>{const hmax=Math.min(cap,Math.max(1,...ln.cols.map(m=>m.kind==="add"?m.tips.length:1))),head=nar?36:0,lh=Math.max(nar?0:42,hmax*st)+head+16,base=y+lh-12;
      s+=nar?T(0,y+14,ln.label,"start","",13,500)+T(0,y+29,ln.sub,"start","v-mut",12):T(0,base-24,ln.label,"start","",13,500)+T(0,base-8,ln.sub,"start","v-mut",12);
      let prev=-1e9,x0=null,x1=null,marks="";
      ln.cols.forEach(m=>{const n=m.kind==="add"?m.tips.length:1,cols=Math.ceil(n/cap),w=cols*st-g;let x=Math.max(X(m.t)-u/2,prev+3);prev=x+w;if(x0===null)x0=x+u/2;x1=x+w-u/2;
        for(let i=0;i<n;i++){const cx=x+Math.floor(i/cap)*st,cy=base-(i%cap+1)*st;
          marks+=m.kind==="add"?`<rect x="${cx}" y="${cy}" width="${u}" height="${u}"${mk(m.tips[i],"v-pos")}/>`:`<rect x="${cx+1}" y="${cy+1}" width="${u-2}" height="${u-2}"${mk(m.tips[i],"dp-wo")}/>`}});
      s+=`<line x1="${x0}" x2="${Math.max(x1,x0)}" y1="${base+3}" y2="${base+3}" class="dp-lane"/>`+marks;tops.push(y);y+=lh});
    const bot=y+2,span=(c.t1-c.t0)/D,tk=[];
    if(span<=75){const step=span<=10?1:span<=21?2:7;for(let t=c.t0+D;t<c.t1;t+=step*D)tk.push(t)}
    else{const d=new Date(c.t0);for(let m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));m.getTime()<c.t1;m=new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,1)))tk.push(m.getTime())}
    const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],lab=t=>{const d=new Date(t);return span<=75?`${MON[d.getUTCMonth()]} ${d.getUTCDate()}`:MON[d.getUTCMonth()]+(d.getUTCMonth()===0?` ${d.getUTCFullYear()}`:"")};
    let ax=tk.map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="${c.today?18:0}" y2="${bot}" class="v-grid"/>${T(X(t),bot+18,lab(t),"middle","v-mut",12)}`).join("");
    if(c.today&&c.today<c.t1)ax+=`<line x1="${X(c.today)}" x2="${X(c.today)}" y1="14" y2="${bot}" class="v-mean"/>${T(Math.min(X(c.today),W-2),10,"Today",X(c.today)>W-40?"end":"middle","",12)}`;
    return key(c.key||[])+svgW(W,bot+26,c.title,ax+s)},
  /* one 100% bar split into a few parts, labels under it */
  share(c,W){const X=v=>v/100*W,bh=34;let acc=0,g="",lab="";
    c.segs.forEach((s,i)=>{const x0=X(acc),x1=X(acc+s.v);g+=`<rect x="${x0}" y="0" width="${Math.max(1,x1-x0-(i<c.segs.length-1?2:0))}" height="${bh}"${mk(s.tip,s.cls)}/>`;acc+=s.v});
    return svgW(W,bh+4,c.title,g)+`<ol class="dp-share">${c.segs.map(s=>`<li><i class="${s.cls}"></i><b>${esc(s.big)}</b><span>${esc(s.label)}</span></li>`).join("")}</ol>`}
};
function chartHTML(c,W){return `<p class="v-t">${esc(c.title)}</p>${CH[c.type](c,W)}${table(c.table)}`}

/* ---------- parts ---------- */
function part(x,D){
  if(x.p)return `<p>${esc(x.p)}</p>`;
  if(x.chart)return `<div class="c-viz dp-chart" data-chart="${esc(x.chart)}"></div>`;
  if(x.steps)return `<ol class="c-flow${x.steps.every(s=>s.length<=44)?" h":""}">${x.steps.map((s,k)=>`<li><span class="f-n" aria-hidden="true">${String(k+1).padStart(2,"0")}</span><span class="f-t">${esc(s)}</span></li>`).join("")}</ol>`;
  if(x.items)return `<ol class="c-items${x.items.some(i=>i[2])?" dp-items":""}">${x.items.map(([b,p,t])=>`<li><b>${esc(b)}</b><p>${esc(p)}</p>${t?`<p class="dp-track"><span class="label">Track</span>${esc(t)}</p>`:""}</li>`).join("")}</ol>`;
  if(x.note)return `<p class="c-note">${esc(x.note)}</p>`;
  if(x.links)return `<p class="c-links">${x.links.map(([t,u])=>`<a class="btn" href="${esc(u)}"${ext(u)?' target="_blank" rel="noopener"':""}${ext(u)?` aria-label="${esc(t)} (opens in a new tab)"`:""}>${esc(t)} ${ext(u)?"↗":"→"}</a>`).join("")}</p>`;
  if(x.sources)return `<ol class="dp-src">${x.sources.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>`;
  return ""}
function pageHTML(D,back){const H=D.head;
  return `<p class="back"><a class="back-a" href="${back[1]}" aria-label="Back to ${esc(back[0])}">← ${esc(back[0])}</a></p>
<div class="case dp">
  <h1 class="c-t long">${esc(H.t)}</h1>${ctxHTML(H.ctx)}
  ${H.aim?`<p class="c-aim"><span class="label">Aim</span>${esc(H.aim)}</p>`:""}${H.finding?`<p class="c-find"><span class="label">Key finding</span>${esc(H.finding)}</p>`:""}
  ${H.meta?`<dl class="c-meta">${H.meta.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`:""}
  ${H.lede?`<p class="dp-lede">${esc(H.lede)}</p>`:""}
  ${D.sections.map(s=>`<section class="c-sec cb" id="s-${slug(s.h)}"><h2 class="c-h">${esc(s.h)}</h2><div class="cb-b">${s.parts.map(x=>part(x,D)).join("")}</div></section>`).join("")}
</div>`}
function draw(root,D){root.querySelectorAll(".dp-chart").forEach(el=>{const c=D.charts[el.dataset.chart];if(!c)return;
  const W=Math.max(300,Math.min(c.wmax||660,Math.round(el.clientWidth||640)));if(el._w===W)return;el._w=W;
  const open=el.querySelector("details[open]");el.innerHTML=chartHTML(c,W);if(open)el.querySelector("details").open=true;
  el.querySelectorAll("svg.viz").forEach(roving)})}
let ro=null;
function mount(el,src,back,title,nav){
  el.innerHTML=`<p class="back"><a class="back-a" href="${back[1]}" aria-label="Back to ${esc(back[0])}">← ${esc(back[0])}</a></p><div class="case dp" aria-busy="true"><h1 class="c-t long" tabindex="-1">${esc(title||"")}</h1></div>`;
  if(nav)el.querySelector("h1").focus({preventScroll:true});
  return load(src).then(D=>{if(!el.isConnected)return;const had=el.contains(document.activeElement);el.innerHTML=pageHTML(D,back);draw(el,D);document.title=`${D.head.t} — Peter Huang`;
    const h1=el.querySelector("h1");if(h1){h1.setAttribute("tabindex","-1");if(had)h1.focus({preventScroll:true})}
    if(ro)ro.disconnect();let t=0;ro=new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>{if(el.isConnected)draw(el,D);else ro.disconnect()},120)});
    const first=el.querySelector(".cb-b");if(first)ro.observe(first)})
  .catch(()=>{if(el.isConnected)el.querySelector(".case").innerHTML+=`<p class="c-note">The data didn’t load. Refresh to try again.</p>`})}
/* one chart outside a data page (Side Projects › Indie Games); redrawn when its box changes width */
function chart(el,c){const go=()=>{const W=Math.max(300,Math.min(c.wmax||760,Math.round(el.clientWidth||640)));if(el._w===W)return;el._w=W;
    const open=el.querySelector("details[open]");el.innerHTML=chartHTML(c,W);if(open)el.querySelector("details").open=true;el.querySelectorAll("svg.viz").forEach(roving)};
  go();const ro=new ResizeObserver(()=>{if(!el.isConnected){ro.disconnect();return}go()});ro.observe(el)}
window.DataPage={mount,load,chart};
})();
