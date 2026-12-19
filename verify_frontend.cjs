const fs=require('fs'),vm=require('vm'),assert=require('assert'),doc=fs.readFileSync('web/index.html','utf8');
const elements={},create=()=>({classList:{toggle(){},contains(){return false}},setAttribute(){},focus(){},scrollIntoView(){},querySelector(){return {}},append(){}});
for(const m of doc.matchAll(/ id="([^"]+)"/g))elements[m[1]]=create();
global.document={getElementById:id=>elements[id],querySelectorAll:()=>[],addEventListener(){},documentElement:create(),createElement:create};
global.window=global;Object.defineProperty(global,'navigator',{value:{},configurable:true});global.addEventListener=()=>{};global.setInterval=()=>{};global.localStorage={getItem(){return null},setItem(){},removeItem(){}};
let rows=JSON.parse(fs.readFileSync(process.argv[2]+'/snapshot.json'));
let voice,cloud;
global.SpeechSynthesisUtterance=class {constructor(t){this.text=t}};
global.speechSynthesis={getVoices:()=>['te-IN','hi-IN','en-IN'].map(lang=>({lang})),speak(u){voice=u;u.onstart();u.onend()},cancel(){}};
global.Audio=class{play(){return Promise.resolve()}pause(){}};
global.fetch=async (url,opt)=>{if(url==='/api/speech'){cloud=JSON.parse(opt.body);return {ok:true,blob:async()=>new Blob(['data'])}}
 return {ok:true,json:async()=>url.endsWith('places.json')?JSON.parse(fs.readFileSync('web/places.json')):url==='/api/places'?JSON.parse(fs.readFileSync(process.argv[2]+'/geo.json')):structuredClone(rows)}};
for(const tag of doc.matchAll(/script defer src="\/assets\/([^"]+)"/g))vm.runInThisContext(fs.readFileSync('web/'+tag[1],'utf8').replace(/start\(\);\s*$/,'global.ready=start();'));
(async()=>{
await global.ready;
for(const [term,code,out] of [['Warangal','en','Warangal'],['నాకు యాదగిరిగుట్ట వెళ్లాలి','te','యాదగిరిగుట్ట'],['मुझे वारंगल जाना है','hi','वारंगल'],['Gandhi Hospital','en','Musheerabad'],['Musharraf','en','Musheerabad']]){
 finish(localResult(term));await speak();assert(elements.answer.innerHTML.includes(out));assert(voice.lang===code+'-IN');assert(voice.text.includes(out));assert(elements.answer.innerHTML.includes('₹'));console.log(voice.text.slice(0,200))}
speechSynthesis.getVoices=()=>[{lang:'en-US'}];finish(localResult('నాకు వరంగల్ వెళ్లాలి'));await speak();assert(cloud.locale==='te-IN');stopSpeech();
finish(localResult('BM-003'));const other=rows.buses[0];other.departure_time='05:01';rows.version='new';await refresh();assert(elements.notice.textContent.includes('05:01')&&elements.log.innerHTML.includes('05:01'));
assert(predict('MGBS',Date.UTC(2026,6,1,4)).wait>predict('MGBS',Date.UTC(2026,6,1,8)).wait);
const picked=rows.buses.find(r=>r.bus_number==='BM-003');
saveAlarm({id:picked.bus_number,destination:picked.destination,station:'MGBS',lang:'en',time:startIST(Date.now())+86400000+5*3600000,wait:6,level:'low'});checkAlarm();assert(formatTime(alarm.time)===picked.departure_time);
picked.status='cancelled';rows.version='cancel';await refresh();assert(alarm===null);assert(elements.answer.innerHTML.includes('BM-'));console.log('Reminder rescheduled and cancelled');
saveAlarm({station:'MGBS',id:'',lang:'en',time:Date.now()+299000,wait:8,level:'low'});checkAlarm();assert(elements.reminderNote.textContent.includes('Reminder'));
console.log('Cloud locale fallback, unrelated service update, queue and reminder logic passed')
})()

// Static colour checks complement the manual browser steps in TEST-CHECKLIST.md.
function luminance(hex){
 const values=hex.match(/../g).map(v=>parseInt(v,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return values[0]*.2126+values[1]*.7152+values[2]*.0722;
}
const css=fs.readFileSync('web/style.css','utf8');
for(const [bg,fg] of [['084c46','fff2a8'],['ffdd70','08292e'],['084c46','ffffff'],['ffdd70','08272b']]){
 const v=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);
 const contrast=(v[1]+.05)/(v[0]+.05);
 assert(contrast>=4.5&&css.includes('#'+bg)&&css.includes('#'+(fg==='ffffff'?'fff':fg)));
 console.log('Palette contrast',bg,fg,contrast.toFixed(1));
}
