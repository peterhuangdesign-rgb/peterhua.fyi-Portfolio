/* Side Projects › Music (Peter, 15 Dec): a link to Peter's YouTube channel and his MP3s, playable on the page and downloadable.
   To fill it in:
   - YOUTUBE: the channel URL, e.g. "https://www.youtube.com/@name".
   - Put each MP3 in media/music/ and add a line: {t:"Title", note:"Piano · unreleased", src:"media/music/file.mp3"}.
     SOUNDTRACK plays inside the Game soundtrack card; UNRELEASED plays in its own list under the cards.
   An empty URL or an empty list shows nothing, so the page never shows placeholders.
   Players reuse the Profile music component (.tracks / .trk / .seekbar in shared/core.css); one track plays at a time across the page. */
(function(){
const {esc}=Presence;
const YOUTUBE="";
const SOUNDTRACK=[];
const UNRELEASED=[];

const fmt=s=>!isFinite(s)?"–:––":`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
const player=(list,name)=>list.length?`<div class="mu-p" data-mu="${name}">
  <ol class="tracks">${list.map((t,i)=>`<li class="mu-row"><button class="trk" type="button" data-i="${i}" aria-pressed="false"><span class="glyph" aria-hidden="true"></span><span class="tt">${esc(t.t)}</span>${t.note?`<span class="tn">${esc(t.note)}</span>`:"<span></span>"}<span class="td" data-d>–:––</span></button><a class="mu-dl" href="${esc(t.src)}" download aria-label="Download ${esc(t.t)}, MP3">MP3</a></li>`).join("")}</ol>
  <div class="seekbar"><input type="range" min="0" max="1000" value="0" step="1" aria-label="Seek, ${esc(name==="soundtrack"?"game soundtrack":"unreleased tracks")}" data-seek><span data-time>0:00</span></div>
  <audio preload="none"></audio></div>`:"";

/* inside the Game soundtrack card */
const card=()=>player(SOUNDTRACK,"soundtrack");
/* under the Music cards: the YouTube channel, then the unreleased MP3s */
const after=()=>YOUTUBE||UNRELEASED.length?`<div class="mu">${YOUTUBE?`<p class="mu-yt"><a class="btn" href="${esc(YOUTUBE)}" target="_blank" rel="noopener" aria-label="YouTube channel (opens in a new tab)">YouTube ↗</a></p>`:""}${UNRELEASED.length?`<h3 class="mu-h">Unreleased</h3>${player(UNRELEASED,"unreleased")}`:""}</div>`:"";

function wire(root){const boxes=[...root.querySelectorAll("[data-mu]")];
  boxes.forEach(box=>{const list=box.dataset.mu==="soundtrack"?SOUNDTRACK:UNRELEASED,au=box.querySelector("audio"),seek=box.querySelector("[data-seek]"),time=box.querySelector("[data-time]"),btns=[...box.querySelectorAll(".trk")];let cur=-1;
    btns.forEach((b,i)=>{const a=new Audio();a.preload="metadata";a.src=list[i].src;a.addEventListener("loadedmetadata",()=>b.querySelector("[data-d]").textContent=fmt(a.duration));
      b.onclick=()=>{if(cur===i){au.paused?au.play().catch(()=>{}):au.pause();return}cur=i;au.src=list[i].src;au.play().catch(()=>{})}});
    const sync=()=>btns.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===cur&&!au.paused)));
    au.addEventListener("play",()=>{boxes.forEach(o=>{const x=o.querySelector("audio");if(x!==au&&!x.paused)x.pause()});sync()});
    au.addEventListener("pause",sync);au.addEventListener("ended",()=>{if(cur<btns.length-1)btns[cur+1].click();else sync()});
    au.addEventListener("timeupdate",()=>{const p=au.duration?au.currentTime/au.duration:0;seek.value=Math.round(p*1000);seek.style.setProperty("--p",p*100+"%");time.textContent=fmt(au.currentTime)});
    seek.addEventListener("input",()=>{if(au.duration)au.currentTime=seek.value/1000*au.duration;seek.style.setProperty("--p",seek.value/10+"%")})})}

window.Music={YOUTUBE,SOUNDTRACK,UNRELEASED,card,after,wire};
})();
