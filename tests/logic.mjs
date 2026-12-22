import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync('app.js','utf8').replace(/\nstart\(\);\s*$/,'\n');
const mock={getElementById:()=>({getContext:()=>({})}),createElement:()=>({})};
const context=vm.createContext({TextEncoder,Uint8Array,Blob,console,document:mock,Math,JSON});
vm.runInContext(src,context);
const book=JSON.parse(fs.readFileSync('book.json','utf8'));
if(book.spreads.length!==13||book.rhymes.length!==20)throw Error('Wrong number of pages/rhymes');
if(book.rhymes[13].title!=='Baa, Baa, Black Sheep'||book.rhymes[16].title!=='Mary Had a Little Lamb')throw Error('Contents order mismatch');
for(const item of book.spreads)if(!fs.existsSync(item.image))throw Error('Missing art '+item.image);
if(Math.abs(vm.runInContext('fontPx',context)-26.6666666667)>.001)throw Error('Changed 15 pt print size');
for(const n of ['Imara','Li','Alexandria']){vm.runInContext(`settings.name=${JSON.stringify(n)}`,context);if(vm.runInContext('replaceName("Hi Imara!")',context)!==`Hi ${n}!`)throw Error('Name substitution')}
const fixture=new Uint8Array(fs.readFileSync('tests/test.jpg'));context.fixture=fixture;
const pb=await vm.runInContext('pdf([fixture,fixture])',context);fs.writeFileSync('tests/out.pdf',new Uint8Array(await pb.arrayBuffer()));
context.files=[{name:'a.jpg',data:fixture},{name:'b.jpg',data:fixture}];const zb=vm.runInContext('zip(files)',context);fs.writeFileSync('tests/out.zip',new Uint8Array(await zb.arrayBuffer()));
console.log('PASS: manifest, immutable assets, 15pt, names, PDF writer, ZIP writer');

context.samplePoems=book.rhymes;
vm.runInContext("settings.gender='boy'; settings.name='Zayaan'",context);
for(const [id, expected] of [[2,'Zayaan wore his favourite hat'],[4,'splash went he'],[7,'He helped them stand'],[8,'wrapped her snug and tight'],[8,'Kitty curled up on his knee'],[9,'He fixed poor Humpty'],[12,'he cried'],[14,'He knitted'],[15,'He led'],[20,'He gave Teddy']]){
 context.testId=id; const result=vm.runInContext('personalisedPoem(samplePoems.find(p=>p.id===testId))',context);
 if(!result.includes(expected))throw Error(`Wrong gender text for rhyme ${id}: ${expected}`);
}
vm.runInContext("settings.gender='girl'",context);
if(!vm.runInContext("personalisedPoem(samplePoems.find(p=>p.id===2))",context).includes('Zayaan wore her favourite hat'))throw Error('Girl pronoun regression');

if(vm.runInContext('SAFE_MARGIN_PX',context)!==26)throw Error('5mm margin at 128 dpi must round up to 26 pixels');

// Exercise wrapping at the real call boundary and check Canvas is never asked to scale text.
context.mockCtx={font:'',fillStyle:'',textAlign:'',textBaseline:'',calls:[],measureText:s=>({width:Array.from(s).length*10}),fillText(...a){this.calls.push(a)}};
context.testParagraph='An extraordinarilylongunbrokenname for the book';
vm.runInContext("settings.align='center'; writeLines(mockCtx,testParagraph,100,50,70,'26px serif',31)",context);
if(context.mockCtx.calls.some(args=>args.length!==3))throw Error('Canvas scaled text to fit');
if(context.mockCtx.calls.some(args=>context.mockCtx.measureText(args[0]).width>70))throw Error('Text width overflow');
let overflow=false;try{vm.runInContext("writeLines(mockCtx,'overflow',100,999,100,'26px serif',31)",context)}catch(e){overflow=String(e).includes('5 mm')};
if(!overflow)throw Error('Missing print margin overflow warning');
