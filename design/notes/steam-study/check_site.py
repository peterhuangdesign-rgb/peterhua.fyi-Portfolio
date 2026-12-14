"""Render portfolio routes headlessly. Files are served from the repo folder by request interception
(no server process); external requests are blocked. Saves screenshots and prints console errors."""
import asyncio, mimetypes, os, sys
from playwright.async_api import async_playwright

ROOT = "/home/claude/peterhua.fyi-portfolio"
BASE = "https://peterhua.test/"
OUT = "/home/claude/steam2/shots"
os.makedirs(OUT, exist_ok=True)
ROUTES = sys.argv[1].split(",") if len(sys.argv) > 1 else ["sells", "blog", "blog/what-sells-an-indie-game", "fun"]
WIDTHS = [int(w) for w in (sys.argv[2].split(",") if len(sys.argv) > 2 else ["1440", "390"])]
THEMES = sys.argv[3].split(",") if len(sys.argv) > 3 else ["land"]
RM = sys.argv[4] if len(sys.argv) > 4 else "no-preference"

async def serve(route):
    url = route.request.url
    if not url.startswith(BASE):
        return await route.abort()
    path = url[len(BASE):].split("#")[0].split("?")[0] or "index.html"
    fp = os.path.join(ROOT, path)
    if os.path.isdir(fp): fp = os.path.join(fp, "index.html")
    if not os.path.exists(fp):
        return await route.fulfill(status=404, body="not found")
    ct = mimetypes.guess_type(fp)[0] or "application/octet-stream"
    if fp.endswith(".js"): ct = "text/javascript"
    if fp.endswith(".woff2"): ct = "font/woff2"
    await route.fulfill(status=200, body=open(fp, "rb").read(), headers={"content-type": ct})

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for theme in THEMES:
            for w in WIDTHS:
                ctx = await b.new_context(viewport={"width": w, "height": 900}, device_scale_factor=1, reduced_motion=RM)
                await ctx.add_init_script(f"try{{localStorage.setItem('ph-theme','{theme}');localStorage.setItem('ph-visited','1')}}catch(e){{}}")
                page = await ctx.new_page()
                errs = []
                page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: errs.append(str(e)))
                await page.route("**/*", serve)
                for r in ROUTES:
                    await page.goto(BASE + "index.html#" + r)
                    await page.wait_for_timeout(1400)
                    sw = await page.evaluate("document.documentElement.scrollWidth")
                    h = await page.evaluate("document.documentElement.scrollHeight")
                    name = f"{OUT}/{r.replace('/', '_')}_{w}_{theme}_{RM[:3]}.png"
                    await page.screenshot(path=name, full_page=True)
                    print(f"{r} w={w} {theme}: scrollWidth={sw} height={h} errors={len(errs)}")
                    for e in errs: print("   ", e[:200])
                    errs.clear()
                await ctx.close()
        await b.close()
asyncio.run(main())
