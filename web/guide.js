'use strict';
let geo={stations:{},landmarks:{},aliases:{}};
const tr=(...words)=>words[idx()];
Object.assign(labels,{
  fare:['Estimated fare','అంచనా ఛార్జీ','अनुमानित किराया'],
  autoFare:['Auto','ఆటో','ऑटो'],km:['km','కి.మీ.','किमी'],
  nearby:['Nearest listed station','జాబితాలో దగ్గర స్టేషన్','सूची में निकटतम स्टेशन'],
  straight:['straight-line distance','సరళరేఖ దూరం','सीधी दूरी'],
  nearNote:['Local station estimate only. Check the city bus route with staff.','స్థానిక స్టేషన్ అంచనా మాత్రమే. సిటీ బస్సు వివరాలు సిబ్బందిని అడగండి.','स्थानीय स्टेशन का अनुमान है। सिटी बस की जानकारी कर्मचारियों से लें।'],
  alternatives:['Other nearby stations','దగ్గరలోని ఇతర స్టేషన్లు','अन्य नज़दीकी स्टेशन'],
  suggestions:['Closest name matches','ఇలాంటి పేర్లు','मिलते-जुलते नाम'],
  advisor:['Queue-Free Time Advisor','రద్దీ తక్కువగా ఉండే సమయం','कम भीड़ का समय'],
  expected:['Estimated queue','అంచనా నిరీక్షణ','अनुमानित कतार'],
  low:['Low crowd','తక్కువ రద్దీ','कम भीड़'],medium:['Moderate crowd','మోస్తరు రద్దీ','मध्यम भीड़'],high:['High crowd','ఎక్కువ రద్దీ','अधिक भीड़'],
  minute:['min','నిమి','मिनट'],model:['Demo estimates by station and hour','స్టేషన్, గంట ఆధారంగా డెమో అంచనాలు','स्टेशन और घंटे के आधार पर डेमो अनुमान'],
  remind:['Remind me 5 min before','5 నిమిషాల ముందు గుర్తు చేయండి','5 मिनट पहले याद दिलाएँ'],
  remove:['Cancel reminder','రిమైండర్ రద్దు చేయండి','रिमाइंडर हटाएँ'],
  stay:['Keep this tab open for reminders.','రిమైండర్ కోసం ఈ ట్యాబ్ తెరిచి ఉంచండి.','रिमाइंडर के लिए यह टैब खुला रखें।'],
  reminder:['Reminder','రిమైండర్','रिमाइंडर'],visit:['Suggested visit','సూచించిన సమయం','सुझाया समय'],
  recommended:['Suggested departure','సూచించిన బయలుదేరు సమయం','सुझाया प्रस्थान'],
  alert:['Schedule changes','సమయ పట్టిక మార్పులు','समय सारणी में बदलाव'],
  retryVoice:['Voice unavailable. Check Gemini TTS access or install the matching voice.','వాయిస్ అందుబాటులో లేదు. జెమినీ టీటీఎస్ లేదా తెలుగు వాయిస్ తనిఖీ చేయండి.','आवाज़ उपलब्ध नहीं है। जेमिनी टीटीएस या हिंदी आवाज़ जाँचें।'],
  playAgain:['Tap Listen to play audio.','వినడానికి వినండి నొక్కండి.','आवाज़ के लिए सुनें दबाएँ।'],
  night:['Night rate','రాత్రి ఛార్జీ','रात का किराया'],
  theme:['Dark mode','డార్క్ మోడ్','डार्क मोड'],
  priceNote:['Illustrative fares. Auto shown for comparison only.','ఇవి అంచనాలు మాత్రమే. ఆటో ధర పోలిక కోసం.','किराये उदाहरण हैं। ऑटो का किराया केवल तुलना के लिए है।']
});
function detect(text,reported){
  if(/[\u0c00-\u0c7f]/.test(text))return 'te';
  if(/[\u0900-\u097f]/.test(text))return 'hi';
  if(/\b(naaku|naku|vellali|vellaali|ekkada|eppudu|kavali|cheppu)\b/i.test(text))return 'te';
  if(/\b(mujhe|jana hai|jaana|kab|kahan|kaise|batao|chahiye)\b/i.test(text))return 'hi';
  if(['en','te','hi'].includes(reported))return reported;
  if(/^[a-zA-Z ]+$/.test(text.trim()))return 'en';
  return /\b(when|which|where|please|going|to|next|what|find|want)\b/i.test(text)?'en':lang;
}
function localName(p){
  const meta=geo.stations[p]||geo.landmarks[p];
  return idx()&&meta?meta[idx()+1]:place(p);
}
function price(c,compact=false){
  if(!c)return '';
  const f=t('bus')+' ₹'+c.bus+' · '+t('autoFare')+' ₹'+c.auto;
  return compact?'<small class="price">'+f+'</small>':'<div class="fare"><b>'+t('fare')+' · '+c.km+' '+t('km')+'</b><strong>'+f+'</strong><small>'+ (c.night?t('night')+' · ':'')+t('priceNote')+'</small></div>';
}
function nearbyText(n){
  return t('nearby')+' '+localName(n.station)+'. '+n.distance_km+' '+t('km')+' '+t('straight')+'. ';
}
function listenButton(){
  return '<button id="listen" class="primary">'+icon('speaker')+'<span>'+t(reading?'silence':'listen')+'</span></button>';
}
function localCard(n,clear){
  const start=t('station')+' → '+esc(localName(n.place));
  return '<article class="ticket"><div class="line"><h2>'+esc(localName(n.station))+'</h2>'+clear+'</div>'+
    '<p>'+esc(localName(n.place))+' · '+t('nearby')+' · '+n.distance_km+' '+t('km')+' '+t('straight')+'</p>'+
    '<small>'+t('nearNote')+'</small><p>'+start+'</p>'+price(n.cost)+
    '<p>'+t('alternatives')+' · '+n.alternatives.map(a=>esc(localName(a.station))+' '+a.distance_km+' '+t('km')).join(', ')+'</p>'+
    advisor(null,n.station)+listenButton()+'</article>';
}
// A local fallback for known Hyderabad locations, including offline use.
function distance(a,b){
  const rad=Math.PI/180, dx=(a[0]-b[0])*rad,dy=(a[1]-b[1])*rad;
  return 12742*Math.asin(Math.sqrt(Math.sin(dx/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dy/2)**2));
}
function localGeo(q){
  const points={...geo.stations,...geo.landmarks};
  const match=Object.keys(points).flatMap(k=>[k,...points[k].slice(2,4),...(geo.aliases[k]||[])].map(v=>[k,v])).filter(([k,v])=>q.includes(v.toLowerCase())).sort((a,b)=>b[1].length-a[1].length)[0];
  if(!match|| (match[0]==='MGBS'&&Object.keys(places).some(n=>q.includes(n.toLowerCase()))))return null;
  const [name]=match;
  const nearby=Object.entries(geo.stations).map(([station,point])=>({station,distance_km:+distance(points[name],point).toFixed(2)})).sort((a,b)=>a.distance_km-b.distance_km);
  const km=+(distance(geo.stations.MGBS,points[name])*1.25).toFixed(1);
  return {place:name,...nearby[0],alternatives:nearby.slice(1,3),cost:cityCost(km)};
}
function cityCost(km){
  const h=Number(clock().slice(0,2)),night=h>=22||h<5,f=night?1.2:1;
  return {km,night,bus:Math.ceil((!km?0:km<=5?10:km<=10?15:km<=20?25:25+1.4*(km-20))*f),auto:km?Math.ceil((30+16*Math.max(0,km-1.5))*f):0};
}
// Indian Standard Time has a fixed +05:30 offset. Use absolute instants for reminders.
const istDay=ms=>Math.floor((ms+19800000)/86400000);
const startIST=ms=>istDay(ms)*86400000-19800000;
const instant=(b,now)=>startIST(now)+(b.d*1440+Number(b.departure_time.slice(0,2))*60+Number(b.departure_time.slice(3)))*60000;
const formatTime=ms=>new Date(ms+19800000).toISOString().slice(11,16);
function predict(station,ms,route=''){
  const h=Number(formatTime(ms).slice(0,2));
  const demand=geo.stations[station]?.[4]??3;
  const count=(data?.buses||[]).filter(b=>active(b)&&Number(b.departure_time.slice(0,2))===h&&(station==='MGBS'||b.destination===route)).length;
  const wait=demand+((h>=8&&h<=10)||(h>=17&&h<=19)?12:(h>=6&&h<=21)?4:0)+Math.min(5,Math.floor(count/4));
  return {wait,level:wait>=18?'high':wait>=10?'medium':'low'};
}
function recommend(b,station){
  const now=Date.now(),list=[];
  if(b){
    for(const r of ordered().filter(r=>r.destination===b.destination)){
      const time=instant(r,now);
      if(time<now+6*60000)continue;
      if(list.length && time>list[0].time+3*3600000)break;
      list.push({time,id:r.bus_number,station:'MGBS',destination:r.destination,...predict('MGBS',time,r.destination)});
    }
  }else if(station){
    const first=Math.ceil((now+6*60000)/900000)*900000;
    for(let i=0;i<=12;i++){
      const time=first+i*900000;
      list.push({time,id:'',station,...predict(station,time)});
    }
  }
  return list.sort((a,b)=>a.wait-b.wait||a.time-b.time)[0];
}
function adviceText(a){
  if(!a)return '';
  return (a.id?t('recommended')+' '+a.id:t('visit'))+' · '+localName(a.station)+' · '+day(istDay(a.time)-istDay(Date.now()))+' '+formatTime(a.time)+'. '+t(a.level)+'. '+t('expected')+' '+a.wait+' '+t('minute')+'.';
}
let alarm=JSON.parse(localStorage.getItem('alarm')||'null'),proposal=null;
function advisor(b,station){
  proposal=recommend(b,station);
  if(!proposal)return '';
  return '<section class="advice"><h3>'+t('advisor')+'</h3><p>'+esc(adviceText(proposal))+'</p><small>'+t('model')+'</small>'+
    '<button id="remind">'+t(alarm?'remove':'remind')+'</button><small>'+t('stay')+'</small></section>';
}
function saveAlarm(a){
  alarm=a;
  if(a)localStorage.setItem('alarm',JSON.stringify(a));else localStorage.removeItem('alarm');
  showAlarm();
}
function showAlarm(){
  $('alarm').hidden=!alarm;
  if(!alarm)return;
  $('alarm').textContent=t('reminder')+' · '+(alarm.id||localName(alarm.station))+' · '+formatTime(alarm.time-300000)+' IST ';
  const off=document.createElement('button');off.textContent=t('remove');
  off.onclick=()=>{saveAlarm(null);renderResult()};$('alarm').append(off);
}
document.addEventListener('click',e=>{
  if(!e.target.closest('#remind'))return;
  if(alarm){saveAlarm(null);renderResult();return}
  if(!proposal)return;
  saveAlarm({...proposal,lang});renderResult();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
});
function checkAlarm(){
  if(!alarm)return;
  let a=alarm;
  if(a.id && data){
    const b=data.buses.find(b=>b.bus_number===a.id);
    if(!active(b)||b.destination!==a.destination){
      $('reminderNote').textContent=t('remove')+' · '+a.id+' · '+t('unavailable');
      saveAlarm(null);renderResult();return;
    }
    if(formatTime(a.time)!==b.departure_time){
      const time=startIST(a.time)+Number(b.departure_time.slice(0,2))*3600000+Number(b.departure_time.slice(3))*60000;
      a={...a,time,...predict('MGBS',time,b.destination)};saveAlarm(a);
    }
  }
  if(Date.now()<a.time-300000)return;
  saveAlarm(null);renderResult();
  if(a.time<=Date.now())return;
  const current=lang;lang=a.lang;
  const body=t('reminder')+' · '+adviceText(a)+(live?'':' '+t('stale'));
  $('reminderNote').textContent=body;
  if('Notification' in window && Notification.permission==='granted'){
    if(navigator.serviceWorker?.controller)navigator.serviceWorker.ready.then(r=>r.showNotification('BusMitra',{body,tag:'busmitra'})).catch(()=>{});
    else try{new Notification('BusMitra',{body})}catch{}
  }
  if($('auto').checked)speak(body);
  lang=current;
}
setInterval(checkAlarm,5000);


// Rank cached names by character edits if the server is unreachable.
function offlineSuggestions(q){
  function distanceToName(name){
    const a=name.toLowerCase();let row=Array.from({length:a.length+1},(_,i)=>i);
    for(let i=0;i<q.length;i++){
      const next=[i+1];
      for(let j=0;j<a.length;j++)next.push(Math.min(row[j+1]+1,next[j]+1,row[j]+Number(q[i]!==a[j])));
      row=next;
    }
    return row[a.length]/Math.max(1,a.length,q.length);
  }
  const options={...places};
  for(const [k,p] of Object.entries({...geo.stations,...geo.landmarks}))options[k]=[...p.slice(2,4),...(geo.aliases[k]||[])];
  return Object.keys(options).map(n=>[Math.min(...[n,...options[n]].map(distanceToName)),n]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(p=>p[1]);
}
