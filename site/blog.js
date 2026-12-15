/* Blog: #blog lists posts; #blog/<slug> opens one. Post bodies live in media/blog/<slug>.json and render with DataPage.
   Shareable links: /blog/ and /blog/<slug>/ are small pages with their own preview tags that forward to the hash route. */
(function(){
const {esc,ctxHTML}=Presence;
const ARR=`<span class="arr" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M3 9H15M10 4L15 9L10 14"/></svg></span>`;
const POSTS=[
  {slug:"what-sells-an-indie-game",t:"What sells an indie game on Steam: 10 measures",short:"What sells an indie game",from:"#sells",ctx:["Game Psychology","Data essay"],date:"Dec 14, 2026",
   line:"Ten measures a studio can track while the game is still in development, taken from every game listed on Steam."}
];
const bySlug=s=>POSTS.find(p=>p.slug===s);
function index(){return `<h1 class="ph1">Blog</h1>${POSTS.map(p=>`<article class="work blog-w"><a href="#blog/${p.slug}">
  <div class="work-h"><h2>${esc(p.t)}</h2>${ARR}</div>${ctxHTML(p.ctx)}<p class="line">${esc(p.line)}</p><p class="blog-d">${esc(p.date)}</p></a></article>`).join("")}`}
function post(slug,el,nav){const p=bySlug(slug);if(!p){el.innerHTML=`<p class="back"><a class="back-a" href="#blog">← Blog</a></p><h1 class="ph1">Not found</h1>`;return}
  DataPage.mount(el,`media/blog/${p.slug}.json`,["Blog","#blog"],p.t,nav)}
window.Blog={POSTS,bySlug,index,post};
})();
