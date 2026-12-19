// Microphone capture stays in memory. Send a short mono WAV for Gemini.
function wav(samples,rate){
  const buf=new ArrayBuffer(44+samples.length*2),d=new DataView(buf);
  function tag(at,s){for(let i=0;i<s.length;i++)d.setUint8(at+i,s.charCodeAt(i))}
  const put=(at,x)=>d.setUint32(at,x,true);
  tag(0,'RIFF');put(4,36+samples.length*2);tag(8,'WAVE');tag(12,'fmt ');put(16,16);
  d.setUint16(20,1,true);d.setUint16(22,1,true);put(24,rate);put(28,rate*2);
  d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,'data');put(40,samples.length*2);
  samples.forEach((v,i)=>d.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true));
  return new Blob([buf],{type:'audio/wav'});
}
function micUI(stop){
  recorder=stop;$('voiceLabel').textContent=t(stop?'stop':'talk');
  $('talk').classList.toggle('recording',!!stop);$('activity').textContent=stop?t('record'):'';
  $('find').disabled=$('uploadBtn').disabled=!!stop;
}
async function record(){
  if(recorder){recorder();return}
  stopSpeech();requestID++;$('talk').disabled=true;
  let stream,ctx;
  try{
    if(!data?.configured||!live){
      const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
      const rec=new Recognition();rec.lang=locale();rec.maxAlternatives=1;
      let done=false;
      const end=()=>{if(done)return;done=true;clearTimeout(timer);micUI(null)};
      const timer=setTimeout(()=>rec.stop(),15000);
      rec.onresult=e=>{end();const text=e.results[0][0].transcript;$('query').value=text;lookup(text,false,null,true)};
      rec.onend=rec.onerror=()=>{if(!done){end();$('activity').textContent=t('micError')}};
      rec.start();micUI(()=>rec.stop());return;
    }
    ctx=new AudioContext();await ctx.resume();
    stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:true,echoCancellation:true,autoGainControl:true}});
    const src=ctx.createMediaStreamSource(stream),processor=ctx.createScriptProcessor(4096,1,1);
    const frames=[];let size=0,ended=false;
    processor.onaudioprocess=e=>{if(!ended){const f=e.inputBuffer.getChannelData(0).slice();frames.push(f);size+=f.length}};
    src.connect(processor);processor.connect(ctx.destination);
    const stop=async()=>{
      if(ended)return;ended=true;clearTimeout(timer);micUI(null);
      src.disconnect();processor.disconnect();stream.getTracks().forEach(t=>t.stop());
      const rate=ctx.sampleRate;await ctx.close();
      if(size<rate*.25){$('activity').textContent=t('micError');return}
      const samples=new Float32Array(size);let pos=0;
      for(const f of frames){samples.set(f,pos);pos+=f.length}
      const out=new Float32Array(Math.floor(size*16000/rate));
      for(let i=0;i<out.length;i++){
        const a=Math.floor(i*rate/16000),b=Math.floor((i+1)*rate/16000);
        let sum=0;for(let j=a;j<b;j++)sum+=samples[j];out[i]=sum/(b-a);
      }
      lookup('',false,wav(out,16000),true);
    };
    const timer=setTimeout(stop,15000);micUI(stop);
  }catch{
    stream?.getTracks().forEach(track=>track.stop());if(ctx)ctx.close();
    micUI(null);$('activity').textContent=t('micError');
  }finally{$('talk').disabled=false}
}
$('talk').onclick=record;
$('uploadBtn').onclick=()=>$('audio').click();
$('audio').onchange=()=>{
  const file=$('audio').files[0];$('audio').value='';if(!file)return;
  const mime={wav:'audio/wav',mp3:'audio/mpeg',flac:'audio/flac',ogg:'audio/ogg',aac:'audio/aac',aiff:'audio/aiff'}[file.name.split('.').pop().toLowerCase()];
  if(!mime||file.size>3145728||file.size<45){$('activity').textContent=t('audioError');return}
  lookup('',false,file.slice(0,file.size,mime),true);
};
let syncID=0,events;
async function refresh(){
  const id=++syncID;
  try{
    const response=await fetch('/api/schedule',{cache:'no-store',signal:AbortSignal.timeout(5500)});
    if(!response.ok)throw Error();
    const fresh=await response.json();if(id!==syncID)return;
    const previous=data;
    const redraw=!data||fresh.version!==data.version||!live;
    live=true;data=fresh;
    try{localStorage.setItem('daily',JSON.stringify(data))}catch{}
    if(redraw){processChanges(previous);checkAlarm()}
    if(redraw)render();else state();
  }catch{if(id===syncID){live=false;state()}}
}
function streamUpdates(){
  if(!window.EventSource)return;
  events=new EventSource('/api/events');
  events.onmessage=e=>{if(!live||data?.version!==e.data)refresh()};
  events.onerror=()=>{live=false;state()};
}
window.addEventListener('offline',()=>{live=false;state()});
window.addEventListener('online',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden&&(!events||events.readyState!==1))refresh()},5000);
setInterval(async()=>{
  if(document.hidden||!live)return;
  try{const h=await (await fetch('/health',{cache:'no-store'})).json();if(h.version!==data?.version)refresh()}catch{live=false;state()}
},15000);
setInterval(()=>{if($('time').textContent!==clock()+' IST')render()},5000);
async function start(){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
  try{places=await (await fetch('/assets/places.json')).json()}catch{places=JSON.parse(localStorage.getItem('places')||'{}')}
  if(Object.keys(places).length)localStorage.setItem('places',JSON.stringify(places));
  try{geo=await (await fetch('/api/places')).json()}catch{}
  language();await refresh();streamUpdates();checkAlarm();
}
start();

