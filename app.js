/* Imara's Once Upon a Rhyme — standalone, client-side book compositor */
const $=id=>document.getElementById(id);
const DEF={name:'Imara',title:'Once Upon a Rhyme',dedication:'Dear Imara,\n\nMay every rhyme bring a smile, a little wonder, and a beautiful dream.\n\nWith all our love.',starName:'Imara',starColor:'#ffcf69',starHeight:70,gender:'girl',hair:'curly',skin:2,spread:0,pageSide:0,tab:'name',layout:'spread',align:'center',offsetY:0,showText:true,showTitle:true,debug:false};
const TONES=['#f9dbbf','#efc2a0','#dca782','#bd835a','#925e40','#603b2c'];
let book,settings={...DEF},images=new Map(),renderId=0,exporting=false;
const canvas=$('bookCanvas');
const SAFE_MARGIN_PX=Math.ceil(5*128/25.4); // 5 mm per page at 128 dpi
const fontPx=15*128/72; // exactly 15 points on a 6×8-inch page at 128 pixel/inch.
const settingsKey='once-upon-rhyme-personaliser-v1';
const save=()=>{try{localStorage.setItem(settingsKey,JSON.stringify(settings))}catch{};$('saving').textContent='Saved in your browser'};
function restore(){try{settings={...DEF,...JSON.parse(localStorage.getItem(settingsKey)||'{}')}}catch{settings={...DEF}}}
function source(path){if(!images.has(path))images.set(path,new Promise((res,rej)=>{let img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(Error(`Could not load ${path}`));img.src=path}));return images.get(path)}
function setTab(tab){settings.tab=tab;document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));['name','character','page'].forEach(t=>$('panel-'+t).classList.toggle('hidden',t!==tab));save()}
function chooseButtons(container,attr,value,onChange){$(container).querySelectorAll('button').forEach(b=>{const id=b.dataset[attr];b.classList.toggle('active',id===value);b.onclick=()=>onChange(id)})}
function avatar(){const tone=TONES[settings.skin],hairColor=settings.skin>3?'#27201c':'#4c3829';const waves={curly:'<circle cx="44" cy="35" r="16"/><circle cx="61" cy="26" r="19"/><circle cx="85" cy="26" r="18"/><circle cx="103" cy="40" r="16"/>',wavy:'<path d="M29 59Q25 41 36 37Q26 21 47 21Q59 6 78 16Q98 7 107 30Q123 38 112 62L102 45Q78 23 49 38L43 60Z"/>',straight:'<path d="M36 67Q23 14 72 12Q120 10 112 70L103 67L102 38Q70 20 47 40L45 66Z"/>',coily:'<circle cx="40" cy="41" r="16"/><circle cx="52" cy="25" r="14"/><circle cx="74" cy="21" r="17"/><circle cx="97" cy="27" r="16"/><circle cx="111" cy="43" r="13"/>'};const bow=settings.gender==='girl'?'<path d="M99 15Q121 8 105 34Q78 8 81 29L101 26Z" fill="#e37a67" stroke="#bd6a5b" stroke-width="2"/>':'';
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 220" role="img" aria-label="${settings.gender} with ${settings.hair} hair and skin tone ${settings.skin+1}"><defs><pattern id="moon-pattern" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M8 6a8 8 0 1 0 8 10a8 8 0 0 1-8-10" fill="#d7dcfa"/></pattern></defs><path d="M51 113L43 201L65 201L77 155L87 201L108 201L98 113Z" fill="#7889b5" stroke="#68759a" stroke-width="2"/><path d="M49 112L47 191L65 191L77 150L88 191L105 191L101 112Z" fill="url(#moon-pattern)"/><path d="M42 113Q25 109 23 148L40 157L53 140L53 167L105 167L106 137L120 158L138 147Q132 104 107 110Z" fill="#798ebd" stroke="#68759a" stroke-width="2"/><path d="M39 114L29 148L42 150L55 138L55 164L102 164L106 137L123 150L133 145L120 114Z" fill="url(#moon-pattern)"/><path d="M48 195q-16 18 15 19h13v-16M86 198v16h27q12-14-7-19" stroke="#9494ad" stroke-width="2" fill="#e4e7fa"/><ellipse cx="76" cy="68" rx="42" ry="44" fill="${tone}" stroke="#9b7866" stroke-width="1.5"/><g fill="${hairColor}">${waves[settings.hair]}</g>${bow}<circle cx="62" cy="70" r="3" fill="#332b29"/><circle cx="90" cy="70" r="3" fill="#332b29"/><path d="M69 86q7 10 16 0" fill="none" stroke="#996653" stroke-width="2.3"/><path d="M43 148q10 11 26-2M95 146q11 10 31-1" fill="none" stroke="${tone}" stroke-width="8" stroke-linecap="round"/></svg>`}
function updateAvatar(){chooseButtons('genderChoice','gender',settings.gender,v=>{settings.gender=v;save();updateAvatar();render()});chooseButtons('hairChoice','hair',settings.hair,v=>{settings.hair=v;save();updateAvatar();render()});$('avatarLarge').innerHTML=avatar();$('avatarCaption').textContent=`${settings.gender==='girl'?'Girl':'Boy'} · ${settings.hair} hair · skin tone ${settings.skin+1}`;[...$('skinChoice').children].forEach((b,i)=>{b.classList.toggle('active',settings.skin===i);b.setAttribute('aria-pressed',String(settings.skin===i))})}
function initControls(){const binds={childName:'name',bookTitle:'title',dedication:'dedication',starName:'starName',colorName:'starColor',starHeight:'starHeight',layoutMode:'layout',textAlign:'align',offsetY:'offsetY',showText:'showText',showTitle:'showTitle',debugGuides:'debug'};for(const [id,key] of Object.entries(binds)){const e=$(id);e.type==='checkbox'?e.checked=!!settings[key]:e.value=settings[key];e.addEventListener('input',()=>{const previousName=settings.name;settings[key]=e.type==='checkbox'?e.checked:['starHeight','offsetY'].includes(id)?Number(e.value):e.value;if(id==='childName' && settings.starName===previousName){settings.starName=settings.name;$('starName').value=settings.name}if(id==='layoutMode' && book){settings.pageSide=0;navigate(settings.spread)}else{save();render()}})}const sw=$('skinChoice');sw.innerHTML='';TONES.forEach((t,i)=>{const b=document.createElement('button');b.style.background=t;b.title=`Skin tone ${i+1}`;b.setAttribute('aria-label',`Select skin tone ${i+1}`);b.onclick=()=>{settings.skin=i;save();updateAvatar();render()};sw.append(b)});updateAvatar();setTab(settings.tab)}
function makeThumbs(){const area=$('thumbnailList');area.innerHTML='';book.spreads.forEach((s,i)=>{const b=document.createElement('button');b.className='thumb';const im=document.createElement('img');im.src=s.image;im.alt='';im.loading='lazy';const title=document.createElement('span');title.textContent=s.label;b.append(im,title);b.onclick=()=>navigate(i);area.append(b)})}
function navigate(index,side=0){settings.spread=Math.max(0,Math.min(index,book.spreads.length-1));settings.pageSide=side===1?1:0;save();document.querySelectorAll('.thumb').forEach((b,i)=>b.classList.toggle('active',i===settings.spread));$('spreadHeading').textContent=book.spreads[settings.spread].label;const single=settings.layout==='single',page=settings.spread*2+settings.pageSide;$('previewDimensions').textContent=single?'3:4 · 768 × 1024':'3:2 · 1536 × 1024';$('pageIndicator').textContent=single?`Page ${page+1} of ${book.spreads.length*2}`:`Spread ${settings.spread+1} of ${book.spreads.length}`;$('prev').disabled=single?page===0:settings.spread===0;$('nextPage').disabled=single?page===book.spreads.length*2-1:settings.spread===book.spreads.length-1;render()}
function movePage(delta){if(settings.layout!=='single'){navigate(settings.spread+delta);return}const page=Math.max(0,Math.min(book.spreads.length*2-1,settings.spread*2+settings.pageSide+delta));navigate(Math.floor(page/2),page%2)}
function replaceName(s){const name=settings.name.trim()||'Imara';return s.replace(/\bImara\b/g,name)}
// Only replace pronouns known to refer to the personalised child, never the hen, kitten or other characters.
function personalisedPoem(poem){
 let text=poem.text;
 if(settings.gender==='boy'){
  const replacements={2:[['Imara wore her favourite hat','Imara wore his favourite hat']],4:[['splash went she','splash went he']],7:[['She helped them stand','He helped them stand']],8:[['Kitty curled up on her knee','Kitty curled up on his knee']],9:[['She fixed poor Humpty','He fixed poor Humpty']],12:[['she cried. “Off we go!”','he cried. “Off we go!”']],14:[['She knitted a scarf','He knitted a scarf']],15:[['She led the cow','He led the cow']],20:[['She gave Teddy','He gave Teddy']]};
  for(const [from,to] of replacements[poem.id]||[]) text=text.replace(from,to);
 }
 return replaceName(text);
}
// x,y text placement is expressed in full-spread coordinates. The original artwork is not modified.
const BOXES={
'shoe-hen':[{x:510,y:55,w:480},{x:1130,y:45,w:505}],
'johnny-rain':[{x:380,y:70,w:605},{x:1130,y:50,w:615}],
'spider-boat':[{x:375,y:100,w:580},{x:1140,y:94,w:595}],
'jack-bell':[{x:392,y:47,w:580},{x:1137,y:47,w:585}],
'humpty-sixpence':[{x:478,y:64,w:485},{x:1144,y:206,w:540}],
'cat-clock':[{x:490,y:68,w:480},{x:1075,y:68,w:475}],
'nut-tree':[{x:315,y:80,w:545},null],
'sheep-blue':[{x:415,y:165,w:605},{x:1120,y:145,w:600}],
'rosie-mary':[{x:440,y:145,w:570},{x:1140,y:115,w:580}],
'rockabye-twinkle':[{x:400,y:290,w:560},{x:1135,y:265,w:565}],
'teddy':[null,{x:1130,y:175,w:540}]
};
// Split words at character boundaries when needed; never use Canvas maxWidth,
// which horizontally compresses text and invalidates the required 15 pt sizing.
function wrapText(ctx, paragraph, maxWidth){
 const result=[]; let line='';
 for(const word of paragraph.split(/\s+/).filter(Boolean)){
  const parts=[]; let part='';
  for(const ch of Array.from(word)){
   if(part && ctx.measureText(part+ch).width>maxWidth){parts.push(part);part=ch}else part+=ch;
  }
  if(part)parts.push(part);
  for(let i=0;i<parts.length;i++){
   const candidate=line?line+' '+parts[i]:parts[i];
   if(line && (ctx.measureText(candidate).width>maxWidth || i>0)){result.push(line);line=parts[i]}else line=candidate;
  }
 }
 if(line)result.push(line); return result;
}
function writeLines(ctx,paragraph,x,y,maxWidth,font,lineHeight){
 ctx.font=font;ctx.fillStyle='#151515';ctx.textAlign=settings.align;ctx.textBaseline='top';
 const anchor=settings.align==='left'?x-maxWidth/2:x;
 for(const line of wrapText(ctx,paragraph,maxWidth)){
  if(y<SAFE_MARGIN_PX || y+fontPx>1024-SAFE_MARGIN_PX)throw Error('Text exceeds the 5 mm page margin. Reduce the text or adjust its position.');
  ctx.fillText(line,anchor,y);y+=lineHeight;
 }
 return y;
}
function rhymeText(ctx,id,side,slug){const poem=book.rhymes.find(p=>p.id===id);const box=BOXES[slug]?.[side];if(!poem||!box)return;const w=Math.min(box.w,680),x=Math.max(side*768+30+w/2,Math.min(box.x,(side+1)*768-30-w/2));let y=Math.max(SAFE_MARGIN_PX,box.y+settings.offsetY);const start=y;if(settings.showTitle){y=writeLines(ctx,poem.title,x,y,w,`bold ${fontPx}px Georgia, 'Times New Roman', serif`,33)+10}if(settings.showText)for(const p of personalisedPoem(poem).split('\n')){y=p.trim()?writeLines(ctx,p,x,y,w,`${fontPx}px Georgia, 'Times New Roman', serif`,31):y+11}if(settings.debug){ctx.strokeStyle='#bd5050';ctx.lineWidth=2;ctx.strokeRect(x-w/2,start,w,y-start)}}
function dedication(ctx){ctx.textAlign='center';const lines=replaceName(settings.dedication).split('\n');let y=274;for(const line of lines)y=line.trim()?writeLines(ctx,line,376,y,550,`${fontPx}px Georgia,serif`,38):y+22}
function cover(ctx){
 const name=settings.name.trim()||'Imara';
 const title=settings.title.trim()||'Once Upon a Rhyme';
 ctx.save();ctx.textAlign='center';ctx.textBaseline='top';
 const front=(text,y,color)=>{ctx.fillStyle=color;ctx.font=`bold ${fontPx}px Georgia, serif`;for(const line of wrapText(ctx,text,650)){ctx.fillText(line,1152,y);y+=36}return y};
 let titleY=front(`${name}’s`,72,'#075e5c');front(title,titleY+4,'#d34d27');
 ctx.fillStyle='#075e5c';ctx.font=`${fontPx}px Georgia, serif`;
 const lines=['Who’s dancing with the woolly sheep?','Who’s counting stars instead of sleep?','Turn the page and you will see,',`It’s ${name}! Come and read with me!`];
 let y=244;for(const text of lines){for(const line of wrapText(ctx,text,650)){ctx.fillText(line,384,y);y+=38}y+=8}
 ctx.restore();
}
function constellation(ctx){const text=settings.starName.trim().toUpperCase();if(!text||text==='IMARA')return; // original art has fixed star lettering
// Render onto the approved clean sky plate, never hide the printed constellation with a rectangle.
const baseX=846,baseY=5,w=535,h=150;ctx.save();
let pts=[];const temp=document.createElement('canvas');temp.width=560;temp.height=110;const t=temp.getContext('2d');t.font='bold 82px Georgia';t.textAlign='center';t.textBaseline='middle';t.fillStyle='black';t.fillText(text,280,55,520);const raw=t.getImageData(0,0,560,110).data;for(let yy=0;yy<110;yy+=12)for(let xx=0;xx<560;xx+=12)if(raw[(yy*560+xx)*4+3]>50)pts.push([baseX+xx,Number(settings.starHeight)+yy*.7]);ctx.shadowBlur=9;ctx.shadowColor=settings.starColor;ctx.strokeStyle=settings.starColor;ctx.lineWidth=1.1;for(let i=1;i<pts.length;i++)if(Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])<26){ctx.beginPath();ctx.moveTo(...pts[i-1]);ctx.lineTo(...pts[i]);ctx.stroke()}ctx.fillStyle='#fff2bb';for(let [x,y] of pts){ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?2.5:5;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fill()}ctx.restore()}
async function compose(i,dest,preview=false){const s=book.spreads[i],c=dest.getContext('2d',{alpha:false});c.fillStyle='white';c.fillRect(0,0,1536,1024);const artwork=await source(i===0?'assets/spreads/cover-clean.png':i===12 && settings.starName.trim().toUpperCase()!=='IMARA'?'assets/spreads/teddy-blank.webp':s.image);
// The original right-hand well vignette intrudes into the long rhyme. Scale that
// entire page uniformly and keep it centred within the trim-safe area, preserving
// all the original pixels and leaving clear room above for the unchanged 15 pt text.
if(s.id==='jack-bell'){
 c.drawImage(artwork,0,0,768,1024,0,0,768,1024);
 const scale=0.64,w=768*scale,h=1024*scale;
 c.drawImage(artwork,768,0,768,1024,768+(768-w)/2,1024-SAFE_MARGIN_PX-h,w,h);
}else c.drawImage(artwork,0,0,1536,1024);if(i===0)cover(c);if(i===1)dedication(c);if(i>1){const guides=settings.debug;settings.debug=preview&&guides;try{s.rhymes.forEach((n,k)=>n&&rhymeText(c,n,k,s.id))}finally{settings.debug=guides}if(i===12)constellation(c)}return dest}
async function render(){if(!book)return;const token=++renderId;$('loadStatus').textContent='Rendering…';try{const temp=document.createElement('canvas');temp.width=1536;temp.height=1024;await compose(settings.spread,temp,true);if(token!==renderId)return;let single=settings.layout==='single';const holder=document.querySelector('.canvas-wrap');holder.classList.toggle('single',single);canvas.width=single?768:1536;canvas.height=1024;const c=canvas.getContext('2d',{alpha:false});c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(temp,single?settings.pageSide*768:0,0,canvas.width,canvas.height,0,0,canvas.width,canvas.height);if(settings.debug){c.save();c.strokeStyle='#186451';c.lineWidth=2;c.setLineDash([8,6]);for(let side=0;side<(single?1:2);side++)c.strokeRect(side*768+SAFE_MARGIN_PX,SAFE_MARGIN_PX,768-2*SAFE_MARGIN_PX,1024-2*SAFE_MARGIN_PX);c.restore()}$('loadStatus').textContent=''}catch(e){$('loadStatus').textContent=e.message;console.error(e)}}
const bytes16=n=>[n&255,(n>>8)&255],bytes32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255];
const crcTable=Array.from({length:256},(_,i)=>{let v=i;for(let j=0;j<8;j++)v=v&1?0xedb88320^(v>>>1):v>>>1;return v>>>0});
function crc(data){let c=0xffffffff;for(const b of data)c=(c>>>8)^crcTable[(c^b)&255];return(c^0xffffffff)>>>0}
function zip(files){const encoder=new TextEncoder(),parts=[],records=[];let offset=0;const append=a=>{parts.push(a);offset+=a.length};for(const f of files){const name=encoder.encode(f.name),data=f.data,check=crc(data),position=offset;append(Uint8Array.from([...bytes32(0x04034b50),...bytes16(20),...bytes16(0),...bytes16(0),...bytes16(0),...bytes16(0),...bytes32(check),...bytes32(data.length),...bytes32(data.length),...bytes16(name.length),...bytes16(0)]));append(name);append(data);records.push({name,data,check,position})}const start=offset;for(const r of records){append(Uint8Array.from([...bytes32(0x02014b50),...bytes16(20),...bytes16(20),...bytes16(0),...bytes16(0),...bytes16(0),...bytes16(0),...bytes32(r.check),...bytes32(r.data.length),...bytes32(r.data.length),...bytes16(r.name.length),...bytes16(0),...bytes16(0),...bytes16(0),...bytes16(0),...bytes32(0),...bytes32(r.position)]));append(r.name)}const size=offset-start;append(Uint8Array.from([...bytes32(0x06054b50),...bytes16(0),...bytes16(0),...bytes16(records.length),...bytes16(records.length),...bytes32(size),...bytes32(start),...bytes16(0)]));return new Blob(parts,{type:'application/zip'})}
async function pdf(jpegs){const encoder=new TextEncoder(),parts=[],offsets=[];let offset=0;const add=d=>{parts.push(d);offset+=d.length},txt=s=>add(encoder.encode(s));const object=(n,s)=>{offsets[n]=offset;txt(`${n} 0 obj\n${s}\nendobj\n`)};const stream=(n,head,data)=>{offsets[n]=offset;txt(`${n} 0 obj\n<< ${head} /Length ${data.length} >>\nstream\n`);add(data);txt('\nendstream\nendobj\n')};txt('%PDF-1.4\n%');add(Uint8Array.from([255,255,255,255,10]));const kids=jpegs.map((_,i)=>`${3+i*3} 0 R`).join(' ');object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,`<< /Type /Pages /Kids [${kids}] /Count ${jpegs.length} >>`);jpegs.forEach((img,i)=>{const p=3+i*3,im=p+1,content=p+2;object(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 432 576] /Resources << /XObject << /Pg ${im} 0 R >> >> /Contents ${content} 0 R >>`);stream(im,'/Type /XObject /Subtype /Image /Width 768 /Height 1024 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',img);stream(content,'',encoder.encode('q\n432 0 0 576 0 0 cm\n/Pg Do\nQ\n'))});const end=offset,number=2+jpegs.length*3;txt(`xref\n0 ${number+1}\n0000000000 65535 f \n`);for(let j=1;j<=number;j++)txt(`${String(offsets[j]).padStart(10,'0')} 00000 n \n`);txt(`trailer\n<< /Size ${number+1} /Root 1 0 R >>\nstartxref\n${end}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
function asBlob(c,type,quality=.94){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('Image encoding failed')),type,quality))}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},5000)}
async function exportBook(kind){if(exporting)return;exporting=true;document.querySelectorAll('[data-export]').forEach(b=>b.disabled=true);const status=$('exportProgress');try{const files=[],jpegs=[];for(let i=0;i<book.spreads.length;i++){status.textContent=`Preparing spread ${i+1} / ${book.spreads.length}…`;await new Promise(r=>setTimeout(r,0));const temp=document.createElement('canvas');temp.width=1536;temp.height=1024;await compose(i,temp);if(kind==='spread'){files.push({name:`spread-${String(i+1).padStart(2,'0')}.png`,data:new Uint8Array(await(await asBlob(temp,'image/png')).arrayBuffer())});continue}for(let j=0;j<2;j++){const page=document.createElement('canvas');page.width=768;page.height=1024;page.getContext('2d',{alpha:false}).drawImage(temp,j*768,0,768,1024,0,0,768,1024);const type=kind==='png'?'image/png':'image/jpeg';const raw=new Uint8Array(await(await asBlob(page,type)).arrayBuffer());if(kind==='pdf')jpegs.push(raw);else files.push({name:`page-${String(i*2+j+1).padStart(2,'0')}.${kind}`,data:raw})}}const name=(settings.name||'child').replace(/[^\p{L}\p{N}-]+/gu,'-').slice(0,28);kind==='pdf'?download(await pdf(jpegs),`${name}-once-upon-a-rhyme.pdf`):download(zip(files),`${name}-pages-${kind}.zip`);status.textContent=`Ready: ${kind==='spread'?13:26} pages exported.`}catch(e){status.textContent=`Export failed: ${e.message}`;console.error(e)}finally{exporting=false;document.querySelectorAll('[data-export]').forEach(b=>b.disabled=false)}}
function wire(){document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));$('next').onclick=()=>settings.tab==='name'?setTab('character'):settings.tab==='character'?setTab('page'):navigate(settings.spread+1);$('prev').onclick=()=>movePage(-1);$('nextPage').onclick=()=>movePage(1);$('reset').onclick=()=>{if(confirm('Reset your personalisations?')){localStorage.removeItem(settingsKey);settings={...DEF};location.reload()}};const dlg=$('exportDialog');for(const id of ['exportTop','exportBottom'])$(id).onclick=()=>dlg.showModal();$('closeDialog').onclick=()=>dlg.close();document.querySelectorAll('[data-export]').forEach(b=>b.onclick=()=>exportBook(b.dataset.export));window.BookStudio={get:()=>({...settings}),set:v=>{settings={...settings,...v};save();location.reload()},go:navigate,export:exportBook}}
async function start(){if(new URLSearchParams(location.search).has('embed'))document.body.classList.add('embed');restore();wire();initControls();try{const response=await fetch('./book.json');if(!response.ok)throw Error('Book manifest missing');book=await response.json();if(book.spreads.length!==13||book.rhymes.length!==20)throw Error('Book data incomplete');makeThumbs();navigate(settings.spread,settings.pageSide);if(window.parent!==window)window.parent.postMessage({type:'book-studio:ready',pages:26},'*')}catch(e){$('loadStatus').textContent=e.message;console.error(e)}}
start();
