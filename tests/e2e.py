"""Browser test of both subjects. Needs: pip install playwright && playwright install chromium
Run: python3 tests/e2e.py"""
import asyncio, json, pathlib, time
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
URL = (HERE.parent / "public" / "index.html").as_uri()

async def answer(pg, rule):
    run = json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
    for i, q in enumerate(run["qs"]):
        await pg.click(f'.opt >> nth={q["k"] if rule(i, q) else (q["k"] + 1) % 4}')
        if i < len(run["qs"]) - 1: await pg.click("#next")
    return run

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={"width": 1100, "height": 900}, accept_downloads=True); pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL)
        # tutor code, switch to Unit 302
        await pg.click("#classForm button"); code = (await pg.text_content(".code")).strip()
        await pg.select_option("#unit", "302"); await pg.wait_for_selector("h1")
        print("home 302:", await pg.text_content("h1"), "| difficulty options:", await pg.locator("#lvlHome option").count())
        await pg.screenshot(path=str(HERE / "out_home302.png"), full_page=True)
        await pg.fill("#nm", "Jo Weld"); await pg.fill("#cc", code.lower())
        await pg.click("#startForm button[type=submit]"); await pg.wait_for_selector(".stem")
        run = json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
        print("302 mock:", len(run["qs"]), "questions | bar:", (await pg.text_content(".bar")).strip()[:80])
        await pg.screenshot(path=str(HERE / "out_test302.png"), full_page=True)
        # weak on outcome 3 (calculations) only
        await answer(pg, lambda i, q: q["lo"] != 3)
        await pg.click("#next"); await pg.click("#mBtns button >> nth=0"); await pg.wait_for_selector(".recbox")
        print("recommendation:", await pg.text_content(".recbox p"))
        await pg.screenshot(path=str(HERE / "out_results302.png"), full_page=True)
        async with pg.expect_download() as d: await pg.click("#pdf")
        await (await d.value).save_as(str(HERE / "out_e2e_302_mock.pdf"))
        rcode = await pg.input_value("#rcode")
        # recommended practice: Outcome 3 at Foundation (0% -> Foundation)
        await pg.click(".recbox [data-practise]"); await pg.wait_for_selector(".stem")
        pr = json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
        print("practice:", len(pr["qs"]), "questions, outcome", pr["lo"], "level", pr["lvl"], "| levels used:", sorted(set(q["L"] for q in pr["qs"])))
        q = pr["qs"][0]; await pg.click(f'.opt >> nth={(q["k"] + 1) % 4}')
        print("feedback:", (await pg.text_content(".fb"))[:150])
        await pg.screenshot(path=str(HERE / "out_feedback302.png"), full_page=True)
        await pg.click("#next")
        for i, q in enumerate(pr["qs"][1:], 1):
            await pg.click(f'.opt >> nth={q["k"]}')
            if i < len(pr["qs"]) - 1: await pg.click("#next")
        await pg.click("#next"); await pg.wait_for_selector("#pdf")
        print("practice result:", await pg.text_content("h1"), "|", await pg.text_content(".recbox"))
        nxt = pg.locator("#nextLvl")
        print("next button:", await nxt.text_content() if await nxt.count() else "mock")
        await pg.screenshot(path=str(HERE / "out_practice302.png"), full_page=True)
        async with pg.expect_download() as d: await pg.click("#pdf")
        await (await d.value).save_as(str(HERE / "out_e2e_302_practice.pdf"))
        # move up a level, check the level changes
        await nxt.click(); await pg.wait_for_selector(".stem")
        pr2 = json.loads(await pg.evaluate('localStorage.getItem("u301.run")')); print("next practice level:", pr2["lvl"])
        await pg.click("#finish"); await pg.click("#mBtns button >> nth=0"); await pg.wait_for_selector("#home")
        # Unit 301 mock on a second computer, imported on the tutor's leaderboard
        ctx2 = await b.new_context(); pg2 = await ctx2.new_page(); pg2.on("pageerror", lambda e: errs.append("pg2 " + str(e)))
        await pg2.goto(URL); await pg2.select_option("#unit", "301"); await pg2.fill("#nm", "Siân O'Neill"); await pg2.fill("#cc", code)
        await pg2.click("#startForm button[type=submit]"); await pg2.wait_for_selector(".stem")
        await answer(pg2, lambda i, q: i % 4 != 0); await pg2.click("#next"); await pg2.click("#mBtns button >> nth=0"); await pg2.wait_for_selector("#rcode")
        rcode301 = await pg2.input_value("#rcode")
        await pg.click("#home"); await pg.fill("#bc", code); await pg.click("#boardForm button"); await pg.wait_for_selector("#imp")
        await pg.fill("#imp", rcode301 + "\n" + rcode + "\nRTEC.bad.zz"); await pg.click("#doImp")
        print("import:", await pg.text_content("#impMsg"), "| 302 rows:", await pg.locator("tbody tr").count())
        await pg.select_option("#bunit", "301"); await pg.wait_for_selector("h1")
        print("301 rows:", await pg.locator("tbody tr").count())
        await pg.screenshot(path=str(HERE / "out_board301.png"), full_page=True)
        async with pg.expect_download() as d: await pg.click("#lbPdf")
        await (await d.value).save_as(str(HERE / "out_e2e_301_board.pdf"))
        # Unit 301 Challenge practice from home
        await pg.click("#home"); await pg.select_option("#unit", "301"); await pg.select_option("#lvlHome", "3")
        await pg.click('[data-practise="4"]'); await pg.wait_for_selector(".stem")
        pr3 = json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
        print("301 Challenge practice:", len(pr3["qs"]), "questions,", sum(1 for q in pr3["qs"] if q["L"] == 3), "at Challenge")
        await pg.reload(); print("resume:", (await pg.text_content(".card .card b")))
        # mobile
        m = await b.new_context(viewport={"width": 375, "height": 800}); mp = await m.new_page(); mp.on("pageerror", lambda e: errs.append("m " + str(e)))
        await mp.goto(URL); await mp.select_option("#unit", "302"); await mp.fill("#nm", "Mo Bile"); await mp.select_option("#lvlHome", "3")
        await mp.click('[data-practise="3"]'); await mp.wait_for_selector(".stem"); await mp.click(".opt >> nth=1")
        await mp.screenshot(path=str(HERE / "out_mobile302.png"), full_page=True)
        print("mobile scrollWidth:", await mp.evaluate("document.documentElement.scrollWidth"))
        print("errors:", errs); await b.close()
asyncio.run(main())
