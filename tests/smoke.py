"""Browser integration test. Run: pip install playwright pymupdf pillow; playwright install chromium; python tests/smoke.py
Start python -m http.server 8080 first, or override BOOK_URL in the environment.
"""
import os,asyncio,zipfile
from pathlib import Path
from io import BytesIO
from playwright.async_api import async_playwright
from PIL import Image
import fitz
BASE=os.environ.get('BOOK_URL','http://127.0.0.1:8080/')
async def run():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH') or None)
  page=await browser.new_page(accept_downloads=True,viewport={'width':1360,'height':900})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(BASE,wait_until='networkidle')
  await page.locator('#loadStatus:empty').wait_for(state='attached', timeout=30000)
  assert await page.locator('.thumb').count()==13
  assert await page.locator('#bookCanvas').evaluate('(c)=>c.width')==1536
  await page.locator('#childName').fill('Alexandria')
  await page.locator('#nextPage').click()
  assert 'Dedication' in await page.locator('#spreadHeading').inner_text()
  await page.locator('[data-tab="character"]').click()
  await page.locator('[data-gender="boy"]').click()
  await page.locator('[data-hair="wavy"]').click()
  await page.locator('#skinChoice button').last.click()
  assert 'Boy · wavy hair · skin tone 6' in await page.locator('#avatarCaption').inner_text()
  await page.locator('[data-tab="page"]').click()
  await page.select_option('#layoutMode','single')
  await page.wait_for_function("document.getElementById('bookCanvas').width === 768")
  assert 'Page 3 of 26' in await page.locator('#pageIndicator').inner_text()
  assert '3:4' in await page.locator('#previewDimensions').inner_text()
  await page.locator('#nextPage').click()
  assert 'Page 4 of 26' in await page.locator('#pageIndicator').inner_text()
  await page.locator('#nextPage').click()
  assert 'Page 5 of 26' in await page.locator('#pageIndicator').inner_text()
  await page.locator('#prev').click()
  assert 'Page 4 of 26' in await page.locator('#pageIndicator').inner_text()
  await page.reload(wait_until='networkidle')
  assert await page.locator('#childName').input_value()=='Alexandria'
  await page.locator('#exportTop').click()
  async with page.expect_download(timeout=120000) as dl:
   await page.locator('[data-export="pdf"]').click()
  path=Path('tests/check.pdf');await (await dl.value).save_as(path)
  pdf=fitz.open(path);assert len(pdf)==26 and all(tuple(p.rect)==(0,0,432,576) for p in pdf)
  async with page.expect_download(timeout=120000) as dl:
   await page.locator('[data-export="png"]').click()
  path=Path('tests/check.zip');await (await dl.value).save_as(path)
  with zipfile.ZipFile(path) as z:
   assert len(z.namelist())==26 and z.testzip() is None
   assert all(Image.open(BytesIO(z.read(n))).size==(768,1024) for n in z.namelist())
  for fmt,count,size in [('jpg',26,(768,1024)),('spread',13,(1536,1024))]:
   async with page.expect_download(timeout=120000) as dl:
    await page.locator(f'[data-export="{fmt}"]').click()
   path=Path(f'tests/check-{fmt}.zip');await (await dl.value).save_as(path)
   with zipfile.ZipFile(path) as z:
    assert len(z.namelist())==count and z.testzip() is None
    assert all(Image.open(BytesIO(z.read(n))).size==size for n in z.namelist())
  assert not errors,errors
  await browser.close()
  print('PASS: browser preview, persistent settings, avatar controls, PDF, PNG, JPEG and spread ZIPs')
if __name__=='__main__':asyncio.run(run())
