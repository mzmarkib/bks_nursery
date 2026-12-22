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
