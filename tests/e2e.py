import asyncio, re
from playwright.async_api import async_playwright
import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/'public'/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        errs=[]
        ctx=await b.new_context(viewport={'width':1100,'height':900},accept_downloads=True)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto(URL); await pg.screenshot(path='tests/out_home.png',full_page=True)
        # tutor creates code
        await pg.fill('#cn','Fab and Weld Group B'); await pg.click('#classForm button')
        code=(await pg.text_content('.code')).strip(); print('class code',code)
        # invalid code
        await pg.fill('#nm','Ash Test'); await pg.fill('#cc','U301-AAAAAA'); await pg.click('#startForm button'); print('invalid msg:',await pg.text_content('#startMsg'))
        await pg.fill('#cc',code.lower()); await pg.click('#startForm button')
        await pg.wait_for_selector('.stem'); await pg.screenshot(path='tests/out_test.png',full_page=True)
        # answer via keyboard and click, flag one
        for i in range(40):
            if i==5: continue
            await pg.keyboard.press(str((i%4)+1))
            if i==3: await pg.keyboard.press('f')
            await pg.keyboard.press('ArrowRight')
        await pg.screenshot(path='tests/out_test2.png')
        # reload mid test -> resume
        await pg.reload(); txt=await pg.text_content('main'); print('resume shown:', 'Resume test' in txt)
        await pg.click('#resume'); await pg.wait_for_selector('.stem'); print('answered count:',await pg.text_content('#cnt'))
        await pg.click('#finish'); await pg.wait_for_selector('#modal.on'); print('modal:',(await pg.text_content('#mBody'))[:120])
        await pg.click('#mBtns button >> nth=0')
        await pg.wait_for_selector('#pdf'); await pg.screenshot(path='tests/out_results.png',full_page=True)
        print('result h1:',await pg.text_content('h1'))
        async with pg.expect_download() as dl_info: await pg.click('#pdf')
        d=await dl_info.value; await d.save_as('tests/out_result.pdf'); print('downloaded',d.suggested_filename)
        rcode=await pg.input_value('#rcode'); print('code len',len(rcode))
        # second "computer": separate context finishes a test quickly
        ctx2=await b.new_context(); pg2=await ctx2.new_page(); pg2.on('pageerror',lambda e:errs.append('pg2 '+str(e)))
        await pg2.goto(URL); await pg2.fill('#nm',"Siân O'Neill"); await pg2.fill('#cc',code); await pg2.click('#startForm button'); await pg2.wait_for_selector('.stem')
        for i in range(40):
            await pg2.click('.opt >> nth=0'); 
            if i<39: await pg2.click('#next')
        await pg2.click('#next'); await pg2.click('#mBtns button >> nth=0'); await pg2.wait_for_selector('#rcode')
        rcode2=await pg2.input_value('#rcode')
        # leaderboard on tutor machine, import
        await pg.click('#lb'); await pg.wait_for_selector('#imp')
        await pg.fill('#imp',rcode2+'\n'+rcode+'\nR301.garbage.zz'); await pg.click('#doImp')
        print('import msg:',await pg.text_content('#impMsg'))
        rows=await pg.locator('tbody tr').count(); print('rows',rows)
        await pg.screenshot(path='tests/out_board.png',full_page=True)
        async with pg.expect_download() as dl2: await pg.click('#lbPdf')
        await (await dl2.value).save_as('tests/out_board.pdf')
        # mobile
        m=await b.new_context(viewport={'width':375,'height':800}); mp=await m.new_page(); mp.on('pageerror',lambda e:errs.append('m '+str(e)))
        await mp.goto(URL); await mp.fill('#nm','Mo Bile'); await mp.click('#startForm button'); await mp.wait_for_selector('.stem'); await mp.click('.opt >> nth=2')
        await mp.screenshot(path='tests/out_mobile_test.png',full_page=True)
        sw=await mp.evaluate('document.documentElement.scrollWidth'); print('mobile scrollWidth',sw)
        print('errors',errs)
        await b.close()
asyncio.run(main())
