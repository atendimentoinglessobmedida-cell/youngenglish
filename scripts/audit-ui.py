import asyncio, glob, os, json
from playwright.async_api import async_playwright
JS = """()=>{
const out={};
const vw=document.documentElement.clientWidth;
out.overflowX=document.documentElement.scrollWidth>vw+1;
out.h1=document.querySelectorAll('h1').length;
out.imgNoAlt=[...document.images].filter(i=>!i.hasAttribute('alt')).length;
const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const name=e=>(e.getAttribute('aria-label')||e.textContent||e.getAttribute('title')||e.value||'').trim();
out.btnNoName=[...document.querySelectorAll('button,a[href]')].filter(e=>vis(e)&&!name(e)&&!e.querySelector('img[alt]')).map(e=>e.outerHTML.slice(0,80)).slice(0,5);
out.small=[...document.querySelectorAll('button,a[href],select,input:not([type=hidden]),textarea,summary')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();const inline=getComputedStyle(e).display==='inline'&&e.tagName==='A'&&e.closest('p,li,footer');return !inline&&(r.height<40||r.width<40)}).map(e=>e.tagName+'.'+(e.className||'')+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,8);
out.noLabel=[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e=>vis(e)&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.tagName+'#'+e.id).slice(0,5);
const ids={};document.querySelectorAll('[id]').forEach(e=>ids[e.id]=(ids[e.id]||0)+1);
out.dupIds=Object.keys(ids).filter(k=>ids[k]>1).slice(0,5);
out.lang=document.documentElement.lang;
return out}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width":390,"height":844})
        pg = await ctx.new_page()
        for f in sorted(glob.glob("public/*.html")):
            await pg.goto("file://"+os.path.abspath(f)); await pg.wait_for_timeout(500)
            r = await pg.evaluate(JS)
            print(os.path.basename(f), json.dumps(r, ensure_ascii=False))
        # estados dinâmicos da página inicial
        await pg.goto("file://"+os.path.abspath("public/index.html")); await pg.wait_for_timeout(400)
        for nid in ["learn","games","videos","rewards","projects","guide"]:
            try:
                await pg.click("#"+nid, timeout=3000); await pg.wait_for_timeout(500)
                r = await pg.evaluate(JS); r.pop('lang',None)
                print("index#"+nid, json.dumps(r, ensure_ascii=False))
            except Exception as e: print("index#"+nid,"erro",str(e)[:60])
        await b.close()
asyncio.run(main())
