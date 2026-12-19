// Keep an exact service selected, even when it is withdrawn from the board.
Object.assign(labels,{
  available:['Available','అందుబాటులో ఉంది','उपलब्ध'],
  delayed:['Delayed','ఆలస్యం','देरी'],
  cancelled:['Cancelled','రద్దయింది','रद्द'],
  unavailable:['Unavailable','అందుబాటులో లేదు','उपलब्ध नहीं'],
  newTime:['Departure changed','బయలుదేరే సమయం మారింది','प्रस्थान बदला'],
  atStation:['At station','స్టేషన్‌కు రాక','स्टेशन पर आगमन'],
  destination:['Destination','గమ్యస్థానం','मंज़िल'],
  updates:['Service update','బస్సు సమాచారం','बस की सूचना'],
  alternate:['Next available service','తదుపరి అందుబాటులో ఉన్న బస్సు','अगली उपलब्ध बस'],
  noAlt:['No other service available. Ask station staff.','మరో బస్సు లేదు. సిబ్బందిని అడగండి.','दूसरी बस उपलब्ध नहीं है। कर्मचारियों से पूछें।'],
  staleData:['Schedule update failed. Showing the last valid timetable. Check with staff.','కొత్త సమాచారం అందలేదు. సిబ్బందిని అడగండి.','समय सारणी अपडेट नहीं हुई। कर्मचारियों से पूछें।'],
  updatedCount:['Services updated','మారిన బస్సులు','बदली हुई बसें'],
  added:['Service added','కొత్త బస్సు','नई बस'],
  removed:['Service removed','బస్సు తొలగించబడింది','बस हटा दी गई']
});
const active=b=>b && !['cancelled','unavailable'].includes(b.status);
const alternatives=b=>ordered().filter(r=>r.destination===b.destination && r.bus_number!==b.bus_number);
function difference(a,b){
  if(!a)return b?t('added'):'';
  if(!b)return t('removed');
  let changes=[];
  if(a.status!==b.status)changes.push(t(b.status));
  for(const [k,label] of [['platform_number','change'],['station_arrival_time','atStation'],['departure_time','newTime'],['arrival_time','arr'],['destination','destination']]){
    let v=a[k],w=b[k];
    if(k==='destination'){v=place(v);w=place(w)}
    if(k==='arrival_time'){v+=' '+day(a.arrival_day_offset);w+=' '+day(b.arrival_day_offset)}
    if(v!==w){
      if(k==='departure_time'&&v<w&&active(b)&&b.status!=='delayed')changes.push(t('delayed'));
      changes.push(t(label)+' '+v+' → '+w);
    }
  }
  return changes.join('. ');
}
let historyRows=JSON.parse(localStorage.getItem('changes')||'[]');
function showHistory(){
  $('history').hidden=!historyRows.length;
  $('log').innerHTML=historyRows.map(r=>'<p><b>'+esc(r.time)+' · '+esc(r.id)+'</b> '+esc(difference(r.a,r.b))+'</p>').join('');
}
function processChanges(previous){
  if(!previous||previous.version===data.version)return;
  const before=new Map(previous.buses.map(b=>[b.bus_number,b]));
  const after=new Map(data.buses.map(b=>[b.bus_number,b]));
  const notes=[];
  const time=new Date(data.updated).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',hour12:false});
  for(const id of new Set([...before.keys(),...after.keys()])){
    const a=before.get(id),b=after.get(id);
    const msg=difference(a,b);
    if(msg)notes.push({id,a,b,time,msg});
  }
  if(!notes.length)return;
  notes.sort((a,b)=>Number(b.id===selection)-Number(a.id===selection));
  historyRows=[...notes,...historyRows].slice(0,250);
  try{localStorage.setItem('changes',JSON.stringify(historyRows))}catch{}
  const selected=notes.find(n=>n.id===selection);
  if(selected)changed=selected.msg;
  const summary=notes.slice(0,3).map(n=>n.id+' · '+n.msg).join(' / ')+(notes.length>3?' · '+t('updatedCount')+' '+notes.length:'');
  $('notice').textContent=summary;
  showHistory();
  if(selected&&($('auto').checked||view?.voice)){renderResult();speak()}
  else if($('auto').checked)speak(summary);
}
function unavailableCard(b,clear){
  const other=alternatives(b);
  return '<article class="ticket"><div class="line"><h2>'+b.bus_number+' · '+place(b.destination)+'</h2>'+clear+'</div>'+
    '<h3 class="warning">'+t(b.status)+'</h3>'+
    '<button id="listen" class="primary">'+icon('speaker')+'<span>'+t(reading?'silence':'listen')+'</span></button>'+
    '<h3>'+t(other.length?'alternate':'noAlt')+'</h3>'+other.slice(0,3).map(trip).join('')+'</article>';
}
function unavailableSpeech(b){
  const alt=alternatives(b)[0];
  return b.bus_number+' '+place(b.destination)+'. '+t(b.status)+'. '+(alt?
    t('alternate')+' '+alt.bus_number+'. '+t('platform')+' '+alt.platform_number+'. '+day(alt.d)+' '+alt.departure_time+'.':t('noAlt'));
}

