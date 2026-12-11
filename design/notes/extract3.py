import asyncio,json
from playwright.async_api import async_playwright
ROUTES=['home','research','connection','resilience','career-faith','design','glenergy','profile','resume','contact','fun','indie','heuristics']
JS=r"""(scope)=>{
 const BLOCK=new Set(['H1','H2','H3','H4','H5','P','LI','DT','DD','FIGCAPTION','SUMMARY','BUTTON','A','LABEL','CAPTION','TH','LEGEND','B','SPAN','OUTPUT']);
 const root=document.querySelector(scope);if(!root)return [];
 const out=[];const seen=new Set();
 const norm=s=>(s||'').replace(/\s+/g,' ').trim();
 const skip=el=>el.closest('svg,script,style,.c-data,.heu-card,.ind-shelf,.ind-card,.ind-game,select,.v-tip,blockquote,.cbk-p,.cbk-w,.sr,.f-n,.lt,.pf-logo,[aria-hidden="true"]');
 const ownText=c=>[...c.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
 const txt=c=>{ if(c.querySelector(':scope > .label')) return norm([...c.childNodes].filter(n=>!(n.nodeType===1&&n.classList.contains('label'))).map(n=>n.textContent).join(' '));
   if(c.classList.contains('f-t')||c.querySelector(':scope > b + *, :scope > b')&&ownText(c)) return [...c.childNodes].map(n=>norm(n.textContent)).filter(Boolean).join(' — ');
   return norm(c.textContent)};
 const push=(c,t)=>{ if(t&&!seen.has(t)&&!/^[\d\s.,%·–\-—/()→↗←]+$/.test(t)){seen.add(t);out.push({tag:c.tagName.toLowerCase(),cls:(typeof c.className==='string'?c.className.split(' ')[0]:''),t})}};
 const walk=el=>{for(const c of el.children){ if(skip(c))continue;
   const kids=[...c.children].filter(k=>!skip(k)&&norm(k.textContent));
   const multiLinks=c.querySelectorAll(':scope > a, :scope > button').length>1;
   const blockKid=kids.some(k=>['P','DIV','LI','UL','OL','H2','H3','DL','DT','DD','FIGCAPTION','SECTION','ARTICLE','FIGURE','TABLE','BLOCKQUOTE','IMG'].includes(k.tagName)||getComputedStyle(k).display==='block'&&k.tagName!=='B');
   if(c.tagName==='LI'&&c.querySelector(':scope > .f-t')){walk(c);continue}
   if(ownText(c)&&(blockKid||c.querySelector(':scope > .label'))){
     const inl=[...c.childNodes].filter(n=>n.nodeType===3||(n.nodeType===1&&!n.classList.contains('label')&&!skip(n)&&getComputedStyle(n).display==='inline')).map(n=>n.textContent).join('');
     push(c,norm(inl));walk(c);continue}
   if(multiLinks||blockKid||!(BLOCK.has(c.tagName)||ownText(c))){walk(c);continue}
   if(c.tagName==='SPAN'&&!ownText(c)&&kids.length){walk(c);continue}
   push(c,txt(c))}};
 walk(root);return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page(viewport={'width':1440,'height':900})
    res={}
    await pg.goto('http://localhost:8765/#home');await pg.wait_for_timeout(2000)
    res['chrome']=await pg.evaluate(JS,'body > header, body > nav, .rail, body > footer, .lock, .bar, aside')
    for r in ROUTES:
      await pg.goto(f'http://localhost:8765/#{r}');await pg.wait_for_timeout(1800)
      res[r]=await pg.evaluate(JS,'main')
    res['_chromehtml']=await pg.evaluate("[...document.body.children].map(e=>e.tagName+'.'+e.className).join(' | ')")
    await pg.goto('http://localhost:8765/#story');await pg.wait_for_timeout(2000)
    res['story']=await pg.evaluate(JS,'body')
    json.dump(res,open('raw3.json','w'),ensure_ascii=False,indent=0)
    for k,v in res.items():print(k,len(v) if isinstance(v,list) else v)
    await b.close()
asyncio.run(main())
