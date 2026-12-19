'use strict';
const $=id=>document.getElementById(id);
const labels={
station:['MGBS, Hyderabad','ఎంజీబీఎస్, హైదరాబాద్','एमजीबीएस, हैदराबाद'],
title:['Where are you going?','మీరు ఎక్కడికి వెళ్తున్నారు?','आप कहाँ जा रहे हैं?'],
intro:['Type or say a destination, landmark or bus number.','గమ్యస్థానం, గుర్తు లేదా బస్సు నంబర్ చెప్పండి లేదా టైప్ చేయండి.','मंज़िल, पहचान की जगह या बस नंबर बोलें या लिखें।'],
find:['Find a bus','బస్సు వెతకండి','बस खोजें'],placeholder:['Try Warangal or BM-003','వరంగల్ లేదా BM-003','वारंगल या BM-003'],
talk:['Speak','మాట్లాడండి','बोलें'],stop:['Stop & search','ఆపి వెతకండి','रोकें और खोजें'],upload:['Upload audio','ఆడియో ఫైల్','ऑडियो भेजें'],
auto:['Read results aloud','ఫలితం చదవండి','जवाब सुनाएँ'],popular:['Popular destinations','ప్రసిద్ధ గమ్యస్థానాలు','लोकप्रिय मंज़िलें'],
more:['All destinations','అన్ని ప్రాంతాలు','सभी मंज़िलें'],less:['Show less','తక్కువ చూపించు','कम दिखाएँ'],
board:['Next departures','తదుపరి బస్సులు','अगली बसें'],admin:['Station staff','స్టేషన్ సిబ్బంది','स्टेशन कर्मचारी'],
disclaimer:['Simulated timetable for demonstration only.','ఇది డెమో కోసం రూపొందించిన సమయ పట్టిక.','यह समय सारणी केवल डेमो के लिए है।'],
demo:['Demo timetable','డెమో సమయాలు','डेमो समय सारणी'],cached:['Offline • last saved','ఆఫ్‌లైన్ • చివరి సమాచారం','ऑफ़लाइन • पिछली जानकारी'],
stale:['Platforms may have changed. Check with station staff.','ప్లాట్‌ఫారం మారి ఉండవచ్చు. సిబ్బందిని అడగండి.','प्लेटफ़ॉर्म बदल सकता है। कर्मचारियों से पूछें।'],
local:['Local search','స్థానిక శోధన','स्थानीय खोज'],ready:['Gemini configured','జెమినీ అమర్చబడింది','जेमिनी सेट है'],
bus:['Bus','బస్సు','बस'],platform:['Platform','ప్లాట్‌ఫారం','प्लेटफ़ॉर्म'],dep:['Departs','బయలుదేరే సమయం','प्रस्थान'],
arr:['Arrives','చేరే సమయం','आगमन'],today:['Today','ఈ రోజు','आज'],tomorrow:['Tomorrow','రేపు','कल'],after:['Day after tomorrow','ఎల్లుండి','परसों'],
listen:['Listen','వినండి','सुनें'],silence:['Stop audio','ఆపండి','रोकें'],next:['Other departures','ఇతర బస్సులు','अन्य बसें'],
confirm:['Did you mean this destination?','మీరు ఈ ప్రాంతానికే వెళ్తున్నారా?','क्या आपका मतलब इस जगह से है?'],
choose:['Choose your destination','గమ్యస్థానం ఎంచుకోండి','अपनी मंज़िल चुनें'],none:['No matching bus. Try one of these destinations.','బస్సు దొరకలేదు. క్రింద ఉన్న ప్రాంతాన్ని ఎంచుకోండి.','बस नहीं मिली। नीचे से मंज़िल चुनें।'],
change:['Platform changed','ప్లాట్‌ఫారం మారింది','प्लेटफ़ॉर्म बदल गया है'],from:['Previously','గతంలో','पहले'],clear:['Clear results','ఫలితాలు తొలగించు','हटाएँ'],
busy:['Finding your bus…','బస్సు వెతుకుతున్నాం…','बस खोज रहे हैं…'],record:['Listening… Tap again to finish.','వింటున్నాం… పూర్తయ్యాక మళ్లీ నొక్కండి.','सुन रहे हैं… पूरा होने पर फिर दबाएँ।'],
micError:['Could not hear you. Allow microphone access on localhost or HTTPS, or type a destination.','మైక్ అనుమతి ఇవ్వండి లేదా గమ్యస్థానం టైప్ చేయండి.','माइक की अनुमति दें या मंज़िल लिखें।'],
audioError:['Use a short WAV or MP3 file up to 3 MB.','3 MB లోపు WAV లేదా MP3 ఫైల్ ఎంచుకోండి.','3 MB तक की WAV या MP3 फ़ाइल चुनें।'],
tts:['No matching voice available. Install a voice for this language on your device.','ఈ భాషకు వాయిస్ అందుబాటులో లేదు. ఫోన్‌లో ఇన్‌స్టాల్ చేయండి.','इस भाषा की आवाज़ डिवाइस पर इंस्टॉल करें।'],
aiFail:['Gemini unavailable. Try typing a destination.','జెమినీ అందుబాటులో లేదు. ప్రాంతం టైప్ చేయండి.','जेमिनी उपलब्ध नहीं है। मंज़िल लिखें।'],
micMissing:['Audio files require a Gemini key and a connection. Try Speak or type instead.','ఆడియో ఫైల్‌కు జెమినీ కీ, ఇంటర్నెట్ అవసరం. టైప్ చేయండి.','ऑडियो फ़ाइल के लिए जेमिनी कुंजी और इंटरनेट चाहिए। लिखकर खोजें।'],
noData:['Open the app online once to save the timetable.','సమయ పట్టిక కోసం ఒకసారి ఆన్‌లైన్‌లో తెరవండి.','समय सारणी सहेजने के लिए एक बार ऑनलाइन खोलें।'],
large:['Large text','పెద్ద అక్షరాలు','बड़ा टेक्स्ट'],contrast:['High contrast','అధిక కాంట్రాస్ట్','अधिक कंट्रास्ट'],
heard:['You said','మీరు చెప్పింది','आपने कहा'],check:['Check the destination before boarding.','బస్సు ఎక్కే ముందు ప్రాంతం చూసుకోండి.','चढ़ने से पहले मंज़िल जाँचें।'],
privacy:['Audio goes to Gemini or the browser speech service. Up to 15 seconds.','ఆడియో జెమినీ లేదా బ్రౌజర్ సేవకు వెళ్తుంది. 15 సెకన్ల వరకు.','ऑडियो जेमिनी या ब्राउज़र सेवा को जाता है। अधिकतम 15 सेकंड।']
};
let lang=localStorage.getItem('lang')||'en',places={},data=JSON.parse(localStorage.getItem('daily')||'null');
let live=false,expanded=false,selection=null,view=null,changed='',engine='',requestID=0,recorder=null,reading=false;
const idx=()=>['en','te','hi'].indexOf(lang),t=k=>labels[k][idx()],locale=()=>lang+'-IN';
const place=p=>idx() && places[p] ? places[p][idx()-1] : p;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const clock=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).format(new Date());
const day=n=>t(['today','tomorrow','after'][n]);
function ordered(includeAll=false){
  const time=clock();
  return (data?.buses||[]).filter(b=>includeAll||active(b)).map(b=>({...b,d:Number(b.departure_time<time)})).sort((a,b)=>a.d-b.d||a.departure_time.localeCompare(b.departure_time));
}
function byBus(n){
  const current=ordered(true).find(b=>b.bus_number===n);
  if(current)return current;
  const original=view?.buses.find(b=>b.bus_number===n);
  return original?{...original,status:'unavailable'}:null;
}
function trip(b){
  return '<button class="trip" data-bus="'+b.bus_number+'"><strong>'+place(b.destination)+(b.status==='delayed'?'<small>'+t('delayed')+'</small>':'')+'</strong><b><small>'+t('bus')+'</small>'+b.bus_number+'</b><b><small>'+t('platform')+'</small>'+b.platform_number+'</b><b><small>'+day(b.d)+'</small>'+b.departure_time+price(b.cost,true)+'</b>'+icon('go')+'</button>';
}
const chips=names=>names.map(n=>'<button data-place="'+n+'">'+place(n)+'</button>').join('');
function state(){
  $('invalid').hidden=!data?.csv_error;
  $('invalid').textContent=data?.csv_error?t('staleData'):'';
  $('sync').className=live?'':'off';
  $('sync').textContent=!data?t('noData'):live?t('demo'):t('cached')+' '+new Date(data.updated).toLocaleString(locale(),{timeZone:'Asia/Kolkata'})+' IST. '+t('stale');
  $('engine').textContent=engine==='gemini'?'Gemini':engine==='local'||!data?.configured||!live?t('local'):t('ready');
}
function render(){
  state();showAlarm();showHistory();
  $('more').textContent=t(expanded?'less':'more');
  $('places').innerHTML=chips(expanded?Object.keys(places):['Warangal','Karimnagar','Yadagirigutta','Nalgonda','Khammam']);
  $('time').textContent=clock()+' IST';
  $('upcoming').innerHTML=ordered().slice(0,5).map(trip).join('');
  $('board').hidden=!data;
  renderResult();
}
function renderResult(){
  const box=$('answer'), b=byBus(selection);
  box.hidden=!view;
  if(!view)return;
  const clear='<button id="clear">'+t('clear')+'</button>';
  const heard=view.voice && view.transcript?'<p>'+t('heard')+' “'+esc(view.transcript)+'”</p>':'';
  if(view.nearby){
    view.nearby.cost=cityCost(view.nearby.cost.km);
    box.innerHTML=localCard(view.nearby,clear);return;
  }
  if(!b){
    const names=view.choices?.length?view.choices:Object.keys(places);
    box.innerHTML='<div class="suggest"><div class="line"><h2>'+t(view.action==='confirm_destination'?'confirm':view.action==='no_match'?'suggestions':'choose')+'</h2>'+clear+'</div>'+heard+'<div class="chips">'+names.map(n=>'<button data-place="'+esc(n)+'">'+esc(localName(n))+'</button>').join('')+'</div>'+listenButton()+'</div>';
    return;
  }
  if(!active(b)){box.innerHTML=unavailableCard(b,clear);return}
  const more=alternatives(b);
  const detail=(key,val,when)=>'<div><small>'+t(key)+'</small><strong>'+val+'</strong><span>'+when+'</span></div>';
  box.innerHTML='<article class="ticket"><div class="line"><h2>'+place(b.destination)+'</h2>'+clear+'</div>'+heard+
    (changed?'<p class="warning">'+esc(changed)+'</p>':'')+
    (b.status==='delayed'?'<p class="warning">'+t('delayed')+'</p>':'')+
    '<b>'+t('bus')+' '+b.bus_number+' · '+t('station')+'</b><div class="detail">'+
    detail('platform',b.platform_number,'')+detail('dep',b.departure_time,day(b.d))+detail('arr',b.arrival_time,day(b.d+b.arrival_day_offset))+
    '</div><p>'+t('atStation')+' '+b.station_arrival_time+'</p>'+price(b.cost)+advisor(b)+'<div class="line"><button id="listen" class="primary">'+icon('speaker')+'<span>'+t(reading?'silence':'listen')+'</span></button><small>'+t('demo')+' · IST</small></div>'+
    (more.length?'<h3>'+t('next')+'</h3>'+more.slice(0,3).map(trip).join(''):'')+'</article>';
}
function speechText(){
  let b=byBus(selection);
  if(view?.nearby)return nearbyText(view.nearby)+adviceText(proposal);
  if(!b)return t(view?.action==='confirm_destination'?'confirm':view?.choices?.length?'choose':'none')+' '+(view?.choices||[]).slice(0,3).map(localName).join(', ');
  if(!active(b))return (live?'':t('stale')+'. ')+unavailableSpeech(b);
  const n=tr('B M ','బీ ఎం ','बी एम ')+b.bus_number.slice(3).split('').join(' ');
  const p=b.platform_number,d=place(b.destination),dt=day(b.d)+' '+b.departure_time,at=day(b.d+b.arrival_day_offset)+' '+b.arrival_time;
  return (changed?changed+'. ':'')+(b.status==='delayed'?t('delayed')+'. ':'')+(live?t('demo'):t('stale'))+'. '+[
    'Bus '+n+' to '+d+'. Platform '+p+'. Departs '+dt+'. Arrives '+at+'.',
    d+' వెళ్లే బస్సు '+n+'. ప్లాట్‌ఫారం '+p+'. బయలుదేరే సమయం '+dt+'. చేరే సమయం '+at+'.',
    d+' की बस '+n+'। प्लेटफ़ॉर्म '+p+'। प्रस्थान '+dt+'। आगमन '+at+'।'
  ][idx()]+' '+adviceText(proposal);
}
function localResult(raw){
  const q=raw.trim().toLowerCase(),m=q.match(/\bbm\s*-?\s*\d{1,3}\b/)||q.match(/^\d{1,3}$/);
  let choices=[],buses=[],action='no_match';
  const nearby=localGeo(q);
  if(nearby&&!m)return {engine:'local',buses,choices,action:'find_station',nearby,transcript:raw};
  const names=Object.keys(places).filter(k=>[k,...places[k]].some(a=>q.includes(a.toLowerCase())));
  if(m){buses=ordered(true).filter(b=>b.bus_number==='BM-'+m[0].replace(/\D/g,'').padStart(3,'0'));action='get_bus_details'}
  else if(/temple|మందిరం|గుడి|मंदिर/.test(q)&&/bhongir|bhuvanagiri|భువనగిరి|भुवनगिरि/.test(q)){choices=['Yadagirigutta'];action='confirm_destination'}
  else if(names.length===1){buses=ordered().filter(b=>b.destination===names[0]);if(!buses.length)buses=ordered(true).filter(b=>b.destination===names[0]).slice(0,1);action='search_buses'}
  else if(names.length){choices=names;action='list_destinations'}
  if(!buses.length&&!choices.length)choices=offlineSuggestions(q);
  return {engine:'local',buses,action,choices,transcript:raw};
}
function finish(result,voice=false,direct=false){
  if(!direct){
    lang=detect(result.transcript||$('query').value,result.language);
    localStorage.setItem('lang',lang);language();
  }
  if(!result.nearby && !result.buses.length && !result.choices?.length && !voice){
    const match=localResult($('query').value);
    if(match.buses.length&&!active(match.buses[0]))result.buses=match.buses;
  }
  engine=result.engine;view={...result,voice};changed='';
  selection=result.buses[0]?.bus_number||null;
  if(voice && result.transcript)$('query').value=result.transcript;
  $('activity').textContent=result.issue?t('aiFail')+' ('+result.issue+')':'';
  render();$('answer').focus({preventScroll:true});$('answer').scrollIntoView({block:'nearest'});
  if($('auto').checked || voice)speak();
}
async function lookup(message,direct=false,audio=null,voice=false){
  const id=++requestID;stopSpeech();$('notice').textContent='';
  $('activity').textContent=t('busy');view=null;selection=null;renderResult();
  if(!data){$('activity').textContent=t('noData');return}
  if(audio&&(!data.configured||!live)){$('activity').textContent=t('micMissing');return}
  if(direct||!live){finish(localResult(message),voice,direct);return}
  try{
    const r=await fetch(audio?'/api/voice?preferred='+lang:'/api/chat',{method:'POST',headers:{'Content-Type':audio?audio.type:'application/json'},body:audio||JSON.stringify({message,preferred:lang}),signal:AbortSignal.timeout(24500)});
    if(!r.ok)throw Error(r.status);
    const result=await r.json();
    if(id!==requestID)return;
    if(audio&&result.issue){$('activity').textContent=t('aiFail')+' ('+result.issue+')';return}
    if(result.buses.length)await refresh();
    if(id===requestID)finish(result,voice);
  }catch(e){
    if(id!==requestID)return;
    if(!audio)finish({...localResult(message),issue:e.message==='429'?'quota':'network'},voice);
    else $('activity').textContent=t('aiFail')+' '+t('audioError');
  }
}
function language(){
  document.documentElement.lang=lang;$('lang').value=lang;
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  $('query').placeholder=t('placeholder');$('query').setAttribute('aria-label',t('intro'));
  $('voiceLabel').textContent=t(recorder?'stop':'talk');
  for(const [id,key] of [['size','large'],['contrast','contrast'],['talk','privacy'],['uploadBtn','audioError']]){
    $(id).title=t(key);if(id==='size'||id==='contrast')$(id).setAttribute('aria-label',t(key));
  }
  $('theme').title=t('theme');$('theme').setAttribute('aria-label',t('theme'));
  $('privacy').textContent=t('privacy')+' '+tr('Cloud speech may read the reply.','క్లౌడ్ సేవ సమాధానం చదవవచ్చు.','क्लाउड सेवा जवाब पढ़ सकती है।');render();
}
$('lang').onchange=e=>{stopSpeech();lang=e.target.value;localStorage.setItem('lang',lang);language()};
for(const [id,cls] of [['theme','dark'],['size','large'],['contrast','contrast']]){
  function apply(on){document.documentElement.classList.toggle(cls,on);$(id).setAttribute('aria-pressed',String(on));localStorage.setItem(cls,String(on))}
  apply(localStorage.getItem(cls)==='true'||(cls==='dark'&&localStorage.getItem(cls)===null&&window.matchMedia?.('(prefers-color-scheme: dark)').matches));$(id).onclick=()=>apply(!document.documentElement.classList.contains(cls));
}
$('search').onsubmit=e=>{e.preventDefault();const q=$('query').value.trim();if(q)lookup(q)};
$('more').onclick=()=>{expanded=!expanded;render()};
$('auto').checked=localStorage.getItem('auto')==='true';
$('auto').onchange=()=>{localStorage.setItem('auto',$('auto').checked);if(!$('auto').checked)stopSpeech();else if(view)speak()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.place||b.dataset.bus){$('query').value=b.dataset.bus||localName(b.dataset.place);lookup(b.dataset.bus||b.dataset.place,true)}
  if(b.id==='listen')reading?stopSpeech():speak();
  if(b.id==='clear'){requestID++;stopSpeech();view=null;selection=null;engine='';$('query').value='';$('notice').textContent=$('activity').textContent='';render();$('query').focus()}
});

