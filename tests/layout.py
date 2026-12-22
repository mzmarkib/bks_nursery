from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,re
root=Path(__file__).resolve().parents[1]
book=json.loads((root/'book.json').read_text())
js=(root/'app.js').read_text()
block=js[js.index('const BOXES='):js.index('\n};',js.index('const BOXES='))+3]
import subprocess
expr=block.replace("const BOXES=", "").rstrip(";\n")
p=subprocess.run(["node","-e",f"console.log(JSON.stringify(({expr})))"],capture_output=True,text=True)
if p.returncode:print(p.stderr);raise RuntimeError('cannot parse box positions')
boxes=json.loads(p.stdout)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',27)
bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',27)
allpages=[];warn=[]
for si,s in enumerate(book['spreads']):
 im=Image.open(root/s['image']).convert('RGB');d=ImageDraw.Draw(im)
 if si==1:
  d.multiline_text((365,290),'Dear Imara,\n\nMay every rhyme bring a smile,\na little wonder, and a beautiful dream.\n\nWith all our love.',fill='#151515',font=font,anchor='ma',align='center',spacing=14)
 for side,n in enumerate(s['rhymes']):
  if not n:continue
  x,y,w=boxes[s['id']][side]['x'],boxes[s['id']][side]['y'],boxes[s['id']][side]['w']
  x=max(side*768+30+w/2,min(x,(side+1)*768-30-w/2))
  p=book['rhymes'][n-1]
  def render(text,f,lineheight):
   global y
   words=text.split();line=''
   for word in words:
    cand=(line+' '+word).strip()
    if d.textlength(cand,font=f)>w and line:
     d.text((x,y),line,anchor='mt',font=f,fill='#151515');y+=lineheight;line=word
    else:line=cand
   if line:d.text((x,y),line,anchor='mt',font=f,fill='#151515');y+=lineheight
  render(p['title'],bold,33);y+=10
  for para in p['text'].splitlines():
   if not para.strip():y+=11
   else:render(para,font,31)
  if y>850:warn.append((s['id'],n,y))
 for side in range(2):
  page=im.crop((side*768,0,(side+1)*768,1024));page.thumbnail((225,300));allpages.append(page)
out=Image.new('RGB',(6*240,5*340),'#faf8f4');draw=ImageDraw.Draw(out)
for i,p in enumerate(allpages):
 x=(i%6)*240;y=(i//6)*340;out.paste(p,(x,y));draw.text((x+8,y+306),f'{i+1:02d}',fill='black')
out.save(root/'tests'/'contact.jpg',quality=90)
print('layout check',len(allpages),'pages','low text concerns',warn)
