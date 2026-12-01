import asyncio, json
from playwright.async_api import async_playwright
import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/'public'/'index.html').as_uri()
async def answer_run(pg, rule):
    run=json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
    for i,q in enumerate(run['qs']):
        await pg.click(f'.opt >> nth={q["k"] if rule(i,q) else (q["k"]+1)%4}')
        if i < len(run['qs'])-1: await pg.click('#next')
    return run
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={'width':1100,'height':900},accept_downloads=True); pg=await ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL); await pg.fill('#nm','Jo Weld'); await pg.click('#startForm button[type=submit]'); await pg.wait_for_selector('.stem')
        # mock: weak on LO3 only
        await answer_run(pg, lambda i,q: q['lo']!=3)
        await pg.click('#next'); await pg.click('#mBtns button >> nth=0'); await pg.wait_for_selector('.recbox')
        print('rec text:', await pg.text_content('.recbox p'))
        await pg.screenshot(path='tests/out_mock_results.png', clip={'x':0,'y':0,'width':1100,'height':900})
        # click recommended practice in rec box
        await pg.click('.recbox [data-practise]'); await pg.wait_for_selector('.stem')
        print('practice bar:', await pg.text_content('.bar'))
        run=json.loads(await pg.evaluate('localStorage.getItem("u301.run")'))
        print('practice n', len(run['qs']), 'lo', run['lo'])
        q=run['qs'][0]; await pg.click(f'.opt >> nth={(q["k"]+1)%4}')
        print('feedback:', (await pg.text_content('.fb'))[:140])
        # try to change answer: locked
        await pg.keyboard.press(str(q['k']+1)); r2=json.loads(await pg.evaluate('localStorage.getItem("u301.run")')); print('locked:', r2['ans'][0]==(q['k']+1)%4)
        await pg.screenshot(path='tests/out_feedback.png', full_page=True)
        await pg.click('#next')
        for i,q in enumerate(run['qs'][1:],1):
            await pg.click(f'.opt >> nth={q["k"] if i%3 else (q["k"]+1)%4}')
            if i < len(run['qs'])-1: await pg.click('#next')
        await pg.click('#next'); await pg.wait_for_selector('#again')
        print('practice h1:', await pg.text_content('h1'), '|', await pg.text_content('.recbox'))
        # second attempt for progress
        await pg.click('#again'); await pg.wait_for_selector('.stem'); await answer_run(pg, lambda i,q: True); await pg.click('#next'); await pg.wait_for_selector('#again')
        print('progress:', (await pg.text_content('main')).count('Your progress on Outcome 3'), '|', await pg.text_content('.recbox'))
        await pg.screenshot(path='tests/out_practice_results.png', full_page=True)
        async with pg.expect_download() as d: await pg.click('#pdf')
        await (await d.value).save_as('tests/out_practice.pdf')
        # home shows recommended
        await pg.click('#home'); print('home rec buttons:', await pg.locator('[data-practise]:not(.ghost)').all_text_contents())
        await pg.screenshot(path='tests/out_home.png', full_page=True)
        # reload mid-practice resume
        await pg.click('[data-practise="2"]'); await pg.wait_for_selector('.stem'); await pg.click('.opt >> nth=0'); await pg.reload()
        print('resume text:', (await pg.text_content('.card .card b')))
        print('errors', errs); await b.close()
asyncio.run(main())
