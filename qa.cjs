const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const rows=require('./moa-tools.js');
const run=(key,input,arg)=>rows.find(r=>r.key===key).run(input,arg);
const fake=()=>({value:'',disabled:false,type:'',className:'',textContent:'',handlers:{},addEventListener(k,f){this.handlers[k]=f},append(){},after(){},focus(){},select(){},reportValidity(){return !!nodes.input.value},querySelector(){return fake()},requestSubmit(){this.handlers.submit({preventDefault(){}})}});
let nodes;
(async()=>{
 assert.equal(rows.length,50);assert.equal(new Set(rows.map(r=>r.key)).size,50);
 for(const r of rows){
  const actual=await r.run(r.input,r.aux);
  if(r.expected!==null)assert.equal(actual,r.expected,r.key);else assert(actual.length>0,r.key);
  assert(fs.readFileSync(path.join(__dirname,r.key+'.html'),'utf8').includes('data-tool="'+r.key+'"'),r.key);
 }
 assert.equal(run('csv-to-json','\uFEFFx,y\n001,"a,b"'),JSON.stringify([{x:'001',y:'a,b'}],null,2));
 assert.throws(()=>run('csv-to-json','x,y\n1'));
 assert.throws(()=>run('csv-to-json','x,x\n1,2'));
 assert.deepEqual(JSON.parse(run('csv-to-json','x,y\r\n"a\nb","a""b"')),[{x:'a\nb',y:'a"b'}]);
 assert.equal(run('line-compare','가\n나\n가','나\n다'),'공통\n나\n\n첫 목록에만\n가\n\n두 번째에만\n다');
 const settle=()=>new Promise(r=>setImmediate(r));
 const state=new Map();
 nodes=Object.fromEntries(['toolForm','input','arg','output','msg','copy','download'].map(id=>[id,fake()]));
 nodes.input.value=rows.find(r=>r.key==='csv-to-json').input;
 const buttons=[],document={body:{dataset:{tool:'csv-to-json'}},getElementById:id=>nodes[id],createElement:()=>{const e=fake();buttons.push(e);return e},querySelector:()=>null};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'moa-tools.js'),'utf8'),{document,location:{origin:'http://localhost'},localStorage:{getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)},setTimeout,navigator:{clipboard:{writeText:()=>Promise.resolve()}}});
 await settle();assert(!nodes.copy.disabled);assert(nodes.output.value.includes('사과'));
 nodes.input.value='a,b\n1,2';nodes.input.handlers.input();assert(nodes.copy.disabled);assert(nodes.download.disabled);assert.equal(nodes.output.value,'');
 nodes.toolForm.handlers.keydown({key:'Enter',ctrlKey:true,isComposing:false,preventDefault(){}});await settle();assert(nodes.output.value.includes('"a": "1"'));
 const clear=buttons.find(e=>e.textContent==='입력 비우기');clear.onclick();assert.equal(nodes.input.value,'');assert.equal(nodes.output.value,'');assert(nodes.copy.disabled);
 nodes.input.value=rows.find(r=>r.key==='csv-to-json').input;nodes.toolForm.handlers.reset();await new Promise(r=>setTimeout(r,5));assert(nodes.output.value.includes('사과'));assert(!nodes.copy.disabled);
 assert.deepEqual(JSON.parse(state.get('toolmoa24.recent.v1')),['/csv-to-json']);
 console.log('PASS 50 tool sample functions, CSV edge cases, list comparison, stale-output guard, shortcut, clear/reset, local recent ID');
})().catch(e=>{console.error(e);process.exit(1)});
