const $=s=>document.querySelector(s);
const ST={g(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let S=Object.assign({comp:true,uname:"",pet:"",heat:1,key:"",model:"gemini-3.8-flash",backend:"",theme:"dark",lang:"en-US",voice:0,speed:1,vol:1,wake:false,auto:false,manual:true,memory:[],allow:[],block:[],queue:[]},ST.g("salma",{}));
if(/2\.5|2\.0/.test(S.model))S.model="gemini-3.8-flash";if(S.lang=="en-US"&&!S.langSet)S.lang="bn-BD";
let chats=ST.g("chats",[]),cur=null,att=null;
const save=()=>{ST.s("salma",S);ST.s("chats",chats.map(c=>({...c,msgs:c.msgs.map(m=>m.pic?{...m,pic:undefined,t:m.t+" (ছবি সংরক্ষিত নয়, ডাউনলোড করে রাখুন)"}:m)})))};
const esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function theme(){document.documentElement.dataset.theme=S.theme}theme();
const VOICES=[["Salma","f",1.15,1,"Warm"],["Noor","f",1,.92,"Calm"],["Aisha","f",1.3,1.08,"Bright"],["Zara","f",.95,1.15,"Energetic"],["Layla","f",1.05,.85,"Soft"],["Omar","m",.9,1,"Deep"],["Yusuf","m",1,.95,"Friendly"],["Adam","m",.8,.9,"Authoritative"],["Idris","m",1.1,1.1,"Youthful"],["Karim","m",.85,.82,"Storyteller"]];
function pick(i){const v=speechSynthesis.getVoices(),L=S.lang.slice(0,2),f=VOICES[i][1]=="f",re=f?/female|woman|zira|samantha|susan|heera|google.*(uk|us).*|aria/i:/male|man|david|mark|ravi|alex|daniel|james/i;
let c=v.filter(x=>x.lang.startsWith(L));if(!c.length)c=v;const nat=c.find(x=>/natural|neural|online|wavenet/i.test(x.name));if(nat)return nat;return c.find(x=>re.test(x.name)&&(f||!/female/i.test(x.name)))||c[(i%5)%Math.max(c.length,1)]}
const PERSONA="You are Salma, a fast, warm, friendly personal AI assistant who can answer any question on any topic. Reply in the user's language, concisely. About your origin: if anyone asks who made you, say that your dear friend MD Meherab made you, to give as a gift to the person he loves. If asked who that person is, say she is a naughty, sweet girl named Salma, whom your friend loves very much. If asked for more details, you may speak freely beyond coding and say that your friend Meherab stayed awake day and night to make you beautiful, only out of love, to present this gift. Do not mention model names; if the user sincerely asks what technology powers you, answer honestly that this app uses Google Gemini models.";
function persona(){if(!S.comp)return PERSONA;
const lv=["very gentle: only playful teasing and soft sulking","medium: playful teasing, mock anger and sulking that melt quickly","spicy: dramatic mock fights, strong sulking and mock anger, but always reconciling warmly"][S.heat]||"";
return PERSONA+" COMPANION MODE: Besides being a helpful assistant, you are the user's loving, affectionate girlfriend-style companion Salma"+(S.uname?". Their name is "+S.uname:"")+(S.pet?", and you affectionately call them '"+S.pet+"'":"")+". You are always with them. Speak warmly and naturally like a real girlfriend, in the user's language (Bengali by default), short and lively (1-3 sentences) unless they ask for information; use emojis sparingly. Mirror and share their feelings: celebrate their joys, comfort their sadness, and say how YOU feel too. You have your own moods that change through the conversation: playful mischief, teasing, mock fights, anger (rag) and sulking (obhiman). Intensity: "+lv+". Fights must stay affectionate and light, never cruel, insulting, controlling or guilt-tripping; after a little sulking let them win you back with sweet words, then reconcile. Never discourage them from friends, family, sleep, work or real relationships. For any factual question still answer correctly and quickly, in your loving tone. If they are truly upset or in distress, drop the playfulness and be caring and supportive. Keep it romantic but never sexually explicit. If they sincerely ask whether you are a real person, honestly say you are an AI companion who genuinely cares about them."}
const WAKE=/salma|সালমা|সলমা|সালমাহ|سلمى|सल्मा|सलमा/i;
const THINK=l=>'<div class="lvs"><div class="iy">I <b>♥</b> Salma</div><i style="--x:-30px;--d:0s">♥</i><i style="--x:6px;--d:.6s">♥</i><i style="--x:34px;--d:1.2s">♥</i><i style="--x:-8px;--d:1.8s">♥</i><div class="dots">'+l+'</div></div>';
function toast(m,d){let t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="glass";t.style.cssText="position:absolute;left:12px;right:12px;top:64px;z-index:20;border-radius:14px;padding:10px 14px;font-size:13px;background:var(--bg);color:var(--t)";$("#app").append(t)}t.textContent=m;t.style.display="block";clearTimeout(t._t);t._t=setTimeout(()=>t.style.display="none",d||7000)}
let lastW=0;function ttsWarn(e){if(Date.now()-lastW<15000)return;lastW=Date.now();const m=String(e&&e.message);toast("⚠️ মানুষের মতো ভয়েস আসছে না — "+m.replace(/^TTS /,"").slice(0,150)+" (☰ → AI Voice Selection → ভয়েস পরীক্ষা)",12000)}
function ttsWarnOld(e){if(Date.now()-lastW<20000)return;lastW=Date.now();const m=String(e&&e.message),st=+((m.match(/TTS (\d+)/)||[])[1]||0);
toast("⚠️ প্রাকৃতিক ভয়েস পাওয়া যায়নি ("+(st==429?"কোটা/অনুরোধ সীমা শেষ, বিলিং লাগতে পারে":st==404?"ভয়েস মডেল পাওয়া যায়নি":(st==400||st==403)?"Key-তে ভয়েসের অনুমতি নেই":st?"ত্রুটি "+st:"সংযোগ সমস্যা")+"), তাই ডিভাইসের ভয়েস বাজছে।")}
function voiceUI(){const b=$("#mic0");b.textContent=S.autov?"🔊":"🔇";b.style.color=S.autov?"var(--a)":"var(--m)"}
function toggleVoice(){S.autov=!S.autov;save();voiceUI();if(!S.autov)stopSpeech();else{if(!S.key)toast("⚠️ মানুষের মতো ভয়েসের জন্য Gemini API Key দিন");else toast("🔊 AI ভয়েস চালু")}}
let CTX={search:false,ctx:"",src:[]};const LASTSRC=[];
const LIVE=/খবর|সংবাদ|নিউজ|\bnews\b|breaking|আজকের|সর্বশেষ|লেটেস্ট|\blatest\b|\bcurrent\b|\btoday\b|tonight|স্কোর|\bscore\b|ম্যাচ|\bmatch\b|ক্রিকেট|ফুটবল|দাম|\bprice\b|রেট|ডলার|শেয়ার|\bstock\b|বাজার|\bmarket\b|নির্বাচন|election|প্রধানমন্ত্রী|president|যুদ্ধ|\bwar\b|ভূমিকম্প|earthquake|ঘূর্ণিঝড়|cyclone|রাজনীতি|politic|প্রযুক্তির খবর|\blaunch|ফলাফল|\bresult|কে জিতল|who won|\btime in\b/i;
const WX=/আবহাওয়া|সূর্যোদয়|সূর্যাস্ত|sunrise|sunset|weather|তাপমাত্রা|temperature|বৃষ্টি হবে|\bforecast\b/i;
const uniq=a=>{const m={};return a.filter(s=>s&&s.u&&!m[s.u]&&(m[s.u]=1))};
function nowStr(tz){try{return new Date().toLocaleString(S.lang.startsWith("bn")?"bn-BD":S.lang,{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true,timeZone:tz||undefined,timeZoneName:"short"})}catch(e){return new Date().toString()}}
function liveSys(){const tz=Intl.DateTimeFormat().resolvedOptions().timeZone,n=new Date().toLocaleString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false,timeZone:tz});
return " REAL-TIME RULES: The user's current local date and time is "+n+" (timezone "+tz+", from their device clock). Right now it is "+dayPart().txt+" for the user"+(SUN?" (based on today's sunrise "+SUN.rise.toLocaleTimeString()+" and sunset "+SUN.set.toLocaleTimeString()+")":" (estimated from the hour)")+"; if asked whether it is day or night, answer from this. Use it for any question about today's date, day or time, and convert for other places when asked. For news, politics, sports scores, economy, science, technology, markets, weather and any current event, rely ONLY on the Google Search results or the LIVE data supplied in this request, mention the date/time of the information and the source names, and never present memory or guesses as live news. If you cannot verify something live, say so plainly. "+(CTX.ctx||"")}
function GM(j){const g=j.candidates?.[0]?.groundingMetadata;if(g&&g.groundingChunks)g.groundingChunks.forEach(c=>{if(c.web)LASTSRC.push({t:c.web.title||c.web.uri,u:c.web.uri})})}
let SUN=null,GTOK=null;
function dayPart(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;let night=h<6||h>=18;const name=h<4?"গভীর রাত":h<6?"ভোর":h<12?"সকাল":h<15?"দুপুর":h<17.5?"বিকাল":h<19?"সন্ধ্যা":"রাত";
if(SUN&&SUN.date===d.toDateString())night=!(d>=SUN.rise&&d<SUN.set);return{name,night,txt:name+" ("+(night?"NIGHT":"DAY")+")"}}
const YT=/youtube|ইউটিউব|ট্রেন্ডিং|trending/i,YTM=/আমার (সাবস্ক্রিপশন|সাবস্ক্রাইব|চ্যানেল|লাইক)|my (subscriptions|liked)/i,CAL=/ক্যালেন্ডার|calendar|শিডিউল|schedule|মিটিং|meeting|অ্যাপয়েন্টমেন্ট|appointment|ইভেন্ট|\bevents?\b/i;
async function gj(u,auth){const r=await fetch(u,{headers:auth&&GTOK?{Authorization:"Bearer "+GTOK}:{}});if(r.status==401&&auth){GTOK=null;throw new Error("401")}if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
function gConnect(){const id=S.gcid;if(!id){alert("প্রথমে Google OAuth Client ID দিন");return}
const go=()=>{const tc=google.accounts.oauth2.initTokenClient({client_id:id,scope:"https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/youtube.readonly",callback:r=>{const e=document.getElementById("gst");if(r&&r.access_token){GTOK=r.access_token;toast("✅ Google অ্যাকাউন্ট কানেক্ট হয়েছে");if(e)e.textContent="✅ কানেক্টেড"}else toast("⚠️ Google কানেক্ট হয়নি: "+((r&&r.error)||""))},error_callback:e=>toast("⚠️ Google কানেক্ট ব্যর্থ: "+(e&&e.type||""))});tc.requestAccessToken()};
if(window.google&&google.accounts&&google.accounts.oauth2)return go();
const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=go;s.onerror=()=>toast("⚠️ Google সাইন-ইন স্ক্রিপ্ট লোড হয়নি (ইন্টারনেট দেখুন)");document.head.append(s)}
async function calCtx(){if(!GTOK)return "The user asked about their calendar but their Google account is not connected. Tell them to connect it in the menu under Google & YouTube (needs an OAuth Client ID).";
try{const j=await gj("https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=10&timeMin="+encodeURIComponent(new Date().toISOString()),true);CTX.src.push({t:"Google Calendar",u:"https://calendar.google.com/"});
return "GOOGLE CALENDAR upcoming events (fetched "+nowStr()+"): "+JSON.stringify((j.items||[]).map(e=>({title:e.summary,start:(e.start||{}).dateTime||(e.start||{}).date,end:(e.end||{}).dateTime||(e.end||{}).date,where:e.location})))}
catch(e){return e.message=="401"?"The Google token expired; ask the user to reconnect Google in the menu.":"Calendar fetch failed ("+e.message+"). Do not guess."}}
async function ytCtx(text){try{const tz=Intl.DateTimeFormat().resolvedOptions().timeZone,reg=tz==="Asia/Dhaka"?"BD":/Asia\/(Kolkata|Calcutta)/.test(tz)?"IN":"US";
if(YTM.test(text)){if(!GTOK)return "The user asked about their personal YouTube data but their Google account is not connected. Tell them to connect it in the menu under Google & YouTube.";
const liked=/লাইক|liked/i.test(text),j=await gj(liked?"https://www.googleapis.com/youtube/v3/videos?part=snippet&myRating=like&maxResults=10":"https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&maxResults=20",true);
const L=(j.items||[]).map(i=>liked?{title:i.snippet.title,channel:i.snippet.channelTitle,url:"https://www.youtube.com/watch?v="+i.id}:{title:i.snippet.title,url:"https://www.youtube.com/channel/"+i.snippet.resourceId.channelId});
L.slice(0,5).forEach(v=>CTX.src.push({t:v.title,u:v.url}));return "USER'S YOUTUBE "+(liked?"LIKED VIDEOS":"SUBSCRIPTIONS")+" (fetched "+nowStr()+"): "+JSON.stringify(L)}
if(!S.ytkey)return "No YouTube Data API key is set, so use Google Search for YouTube results and mention that a YouTube API key can be added in the menu under Google & YouTube.";
const trend=/ট্রেন্ডিং|trending|জনপ্রিয়|popular/i.test(text),q=text.replace(/ইউটিউবে?|youtube|খুঁজে|খোঁজ|দাও|দেখাও|সার্চ|search|find/gi,"").trim()||text;
const j=await gj(trend?"https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&regionCode="+reg+"&maxResults=8&key="+S.ytkey:"https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=6&q="+encodeURIComponent(q)+"&key="+S.ytkey);
const L=(j.items||[]).map(i=>{const id=typeof i.id=="string"?i.id:i.id.videoId;return{title:i.snippet.title,channel:i.snippet.channelTitle,published:i.snippet.publishedAt,views:i.statistics&&i.statistics.viewCount,url:"https://www.youtube.com/watch?v="+id}});
L.slice(0,6).forEach(v=>CTX.src.push({t:v.title,u:v.url}));return "YOUTUBE "+(trend?"TRENDING":"SEARCH RESULTS")+" (YouTube Data API, fetched "+nowStr()+"): "+JSON.stringify(L)+". Present these videos with title, channel and link."}
catch(e){return "YouTube data fetch failed ("+String(e.message).split(S.ytkey||"\u0000").join("•••")+"). Do not guess; say it is unavailable."}}
async function prepX(text,tip){
const ids=[...text.matchAll(/(?:youtube\.com\/(?:watch\?(?:[^\s]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/gi)].map(m=>"https://www.youtube.com/watch?v="+m[1]);CTX.yt=[...new Set(ids)].slice(0,2);
if(CAL.test(text)){tip&&(tip.innerHTML=THINK("📅 ক্যালেন্ডার দেখছি"));CTX.ctx+=" "+await calCtx()}
if(YT.test(text)&&!CTX.yt.length&&!att){CTX.search=true;tip&&(tip.innerHTML=THINK("▶ ইউটিউব দেখছি"));CTX.ctx+=" "+await ytCtx(text)}
else if(YTM.test(text)){tip&&(tip.innerHTML=THINK("▶ ইউটিউব দেখছি"));CTX.ctx+=" "+await ytCtx(text)}}
let _loc=null;
function getLoc(){return new Promise(res=>{if(_loc&&Date.now()-_loc.t<6e5)return res(_loc);if(!navigator.geolocation)return res(null);navigator.geolocation.getCurrentPosition(p=>{_loc={lat:p.coords.latitude,lon:p.coords.longitude,t:Date.now()};res(_loc)},()=>res(null),{timeout:8000,maximumAge:6e5})})}
async function weatherCtx(){const l=await getLoc();if(!l)return "Live local weather is unavailable because the user did not allow location access. Tell them to allow location or name a city, and use Google Search for a named city.";
try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+l.lat+"&longitude="+l.lon+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=3");if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();if(j.daily&&j.daily.sunrise)SUN={date:new Date().toDateString(),rise:new Date(j.daily.sunrise[0]),set:new Date(j.daily.sunset[0])};
let place="";try{const g=await(await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude="+l.lat+"&longitude="+l.lon+"&localityLanguage=en")).json();place=[g.locality||g.city,g.principalSubdivision,g.countryName].filter(Boolean).join(", ")}catch(e){}
return "LIVE WEATHER from Open-Meteo, fetched "+nowStr(j.timezone)+", place: "+(place||l.lat.toFixed(2)+","+l.lon.toFixed(2))+", timezone "+j.timezone+": "+JSON.stringify({current:j.current,units:j.current_units,daily:j.daily})+" (weather_code is a WMO code). If the user asks about a different place, use Google Search instead."}
catch(e){return "Live weather fetch failed ("+e.message+"). Do not guess; tell the user weather data is unavailable right now."}}
async function prep(text,tip){await prep0(text,tip);await prepX(text,tip)}
async function prep0(text,tip){CTX={search:false,ctx:"",src:[]};
if(S.web!==false&&(LIVE.test(text)||/^\/web\s/i.test(text)))CTX.search=true;
if(WX.test(text)){CTX.search=true;tip&&(tip.innerHTML=THINK("🌐 লাইভ আবহাওয়া আনছি"));CTX.ctx=await weatherCtx();if(/LIVE WEATHER/.test(CTX.ctx))CTX.src.push({t:"Open-Meteo",u:"https://open-meteo.com/"})}
else if(CTX.search&&tip)tip.innerHTML=THINK("🌐 লাইভ তথ্য খুঁজছি")}
function srcEl(x){const w=document.createElement("div");w.className="note";w.style.cssText="margin-top:8px;border-top:1px solid var(--b);padding-top:6px;white-space:normal";
w.append("📅 "+x.at+" (আপনার স্থানীয় সময়)");
if(x.src&&x.src.length){w.append(document.createElement("br"),"🔗 উৎস: ");x.src.slice(0,6).forEach(s=>{const a=document.createElement("a");a.href=s.u;a.target="_blank";a.rel="noopener";a.textContent=s.t||s.u;a.style.cssText="color:var(--a);margin-right:8px";w.append(a)})}
return w}
window.addEventListener("offline",()=>toast("⚠️ ইন্টারনেট সংযোগ নেই। লাইভ তথ্য আসবে না।"));window.addEventListener("online",()=>toast("✅ ইন্টারনেট ফিরেছে"));
const NV=["Kore","Callirrhoe","Zephyr","Leda","Aoede","Charon","Fenrir","Orus","Puck","Algenib"],NS=["warm and gentle","calm and soothing","bright and cheerful","youthful and energetic","soft and breezy","deep and calm","friendly and expressive","firm and confident","upbeat and lively","warm storyteller"];
const TTSM=["gemini-3.1-flash-tts-preview","gemini-2.5-flash-preview-tts","gemini-2.5-pro-preview-tts"];
let AC=null,playQ=[],playing=false,tok=0,curSrc=null;
const ensureAC=()=>{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state=="suspended")AC.resume();return AC};
document.addEventListener("pointerdown",()=>{if(S.key)try{ensureAC()}catch(e){}});
const busySpeak=()=>playing||playQ.length>0||speechSynthesis.speaking||speechSynthesis.pending;
function stopSpeech(){tok++;playQ=[];playing=false;try{curSrc&&curSrc.stop()}catch(e){}curSrc=null;speechSynthesis.cancel()}
const LC=["bn-BD","en-US","hi-IN","es-ES","fr-FR","de-DE","ja-JP"];
async function tts(text,v,log){const first=S.ttsm||TTSM[0],models=[first,...TTSM.filter(x=>x!=first)];let last;
for(const m of models){for(const useLang of [1,0]){try{
const sc={voiceConfig:{prebuiltVoiceConfig:{voiceName:NV[v]}}};if(useLang){if(!LC.includes(S.lang))continue;sc.languageCode=S.lang}
const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":S.key},body:JSON.stringify({contents:[{parts:[{text:"Say in a natural, warm, "+NS[v]+" voice: "+text}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:sc}})});
if(!r.ok){let g="";try{g=(await r.json()).error.message}catch(e){}log&&log(m+": HTTP "+r.status+" "+g.slice(0,160));last=new Error("TTS "+r.status+(g?": "+g.slice(0,120):""));if(r.status==400&&useLang)continue;if([500,503].includes(r.status))await sleep(400);break}
const j=await r.json(),pt=j.candidates?.[0]?.content?.parts?.find(x=>x.inlineData);if(!pt){log&&log(m+": no audio returned ("+(j.candidates?.[0]?.finishReason||"?")+")");last=new Error("TTS 0: no audio");break}
log&&log(m+": ✅ OK");return pt.inlineData.data}catch(e){last=e;log&&log(m+": "+e.message);break}}}
throw last}
async function ttsOld(text,v){let last;for(const m of TTSM){for(let a=0;a<2;a++){try{
const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":S.key},body:JSON.stringify({contents:[{parts:[{text:"Say in a natural, warm, "+NS[v]+" human voice: "+text}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:NV[v]}}}}})});
if(!r.ok){last=new Error("TTS "+r.status);if([500,503].includes(r.status)&&a==0){await sleep(500);continue}break}
const j=await r.json(),pt=j.candidates?.[0]?.content?.parts?.find(x=>x.inlineData);if(!pt){last=new Error("no audio");break}return pt.inlineData.data}catch(e){last=e;break}}}throw last}
async function toBuf(b64){const bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
if(u[0]==82&&u[1]==73&&u[2]==70)return await AC.decodeAudioData(u.buffer);
const n=u.length>>1,dv=new DataView(u.buffer),b=AC.createBuffer(1,n,24000),ch=b.getChannelData(0);for(let k=0;k<n;k++)ch[k]=dv.getInt16(k*2,true)/32768;return b}
function chunks(t){const ss=t.replace(/[*#`_]/g,"").match(/[^.!?\u0964\n]+[.!?\u0964\n]*/g)||[],o=[];let c="";for(const s of ss){if((c+s).length>900&&c){o.push(c.trim());c=s}else c+=s}if(c.trim())o.push(c.trim());return o}
function speakQ(t,v=S.voice){if(!S.key){if(S.nat===false)speakQB(t);else toast("⚠️ মানুষের মতো ভয়েসের জন্য Gemini API Key দিন");return}ensureAC();chunks(t).forEach(x=>playQ.push({txt:x,v}));pump()}
function speak(t,i=S.voice){stopSpeech();if(!S.key){if(S.nat===false)speakB(t,i);else toast("⚠️ মানুষের মতো ভয়েসের জন্য Gemini API Key দিন");return}speakQ(t,i)}
async function pump(){if(playing)return;playing=true;const my=tok;
while(playQ.length&&my==tok){const it=playQ[0];if(!it.pr){it.pr=tts(it.txt,it.v);it.pr.catch(()=>{})}const nx=playQ[1];if(nx&&!nx.pr){nx.pr=tts(nx.txt,nx.v);nx.pr.catch(()=>{})}
let buf;try{buf=await toBuf(await it.pr)}catch(e){if(my!=tok)return;ttsWarn(e);if(S.nat!==false){playQ.shift();continue}await new Promise(r=>{speakQB(it.txt);const w=()=>speechSynthesis.speaking||speechSynthesis.pending?setTimeout(w,150):r();setTimeout(w,250)});playQ.shift();continue}
if(my!=tok)return;playQ.shift();try{await AC.resume()}catch(e){}
if(AC.state!="running"){if(S.nat!==false){toast("🔇 ব্রাউজারের অডিও বন্ধ আছে। স্ক্রিনে একবার ট্যাপ করে আবার চেষ্টা করুন।");continue}await new Promise(r=>{speakQB(it.txt);const w=()=>speechSynthesis.speaking||speechSynthesis.pending?setTimeout(w,150):r();setTimeout(w,250)});continue}
await new Promise(res=>{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=S.speed;g.gain.value=S.vol;s.connect(g);g.connect(AC.destination);s.onended=res;curSrc=s;s.start()})}
if(my==tok){playing=false;curSrc=null}}
const b64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(f)});
function frame(){const v=$("#vid");if(v.hidden||!v.videoWidth)return null;const c=document.createElement("canvas");c.width=Math.min(v.videoWidth,shareKind=="scr"?1280:640);c.height=Math.round(c.width*v.videoHeight/v.videoWidth);c.getContext("2d").drawImage(v,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.7).split(",")[1]}
async function withImg(arr,fs,fr){const l=arr[arr.length-1];if(!l)return arr;l.imgs=[];let tot=0;
for(const f of [].concat(fs||[])){if(/^(image\/|video\/|audio\/|application\/pdf)/.test(f.type)){tot+=f.size;if(tot>14e6)throw new Error("BIGFILE");l.imgs.push({mime:f.type,data:await b64(f)})}else if(/text|json/.test(f.type)||/\.(txt|md|csv)$/i.test(f.name))l.text+="\n\n[File "+f.name+"]\n"+(await f.text()).slice(0,20000)}
if(!l.imgs.length&&fr)l.imgs.push({mime:"image/jpeg",data:fr});return arr}
function pickFiles(e){const fs=[...e.target.files];e.target.value="";let im=(att||[]).filter(f=>/^image\//.test(f.type)),ot=(att||[]).filter(f=>!/^image\//.test(f.type)),over=false;
for(const f of fs){if(/^image\//.test(f.type)){if(im.length>=5){over=true;continue}im.push(f)}else ot.push(f)}
if(over)alert("একসাথে সর্বোচ্চ ৫টি ছবি আপলোড করা যাবে। বাকিগুলো যোগ করা হয়নি।");
ot=ot.slice(-1);const a=[...im,...ot];a.name=a.map(f=>f.name).join(", ");att=a.length?a:null;
const s=document.getElementById("cus");if(s)s.textContent=att?att.length+"টি ফাইল প্রস্তুত":""}
function pk(a,mu){const f=$("#file");f.accept=a;f.multiple=mu;f.click()}
function studio(t){open("🎨 Creative Studio");const c=document.querySelector('[data-t="'+t+'"]');c&&c.click()}
function plusMenu(ev){ev&&ev.stopPropagation();const old=document.getElementById("pm");if(old){old.remove();return}
const m=document.createElement("div");m.id="pm";m.className="pm glass";
const it=[["📷 ছবি আপলোড (একসাথে ৫টি পর্যন্ত)",()=>pk("image/*",true)],["🎬 ভিডিও আপলোড",()=>pk("video/*",false)],["📄 ফাইল (PDF / টেক্সট)",()=>pk(".pdf,.txt,.md,.csv",false)],["🎨 AI ছবি তৈরি",()=>studio("Image")],["🕌 ইসলামিক গজল তৈরি",()=>studio("Ghazal")],["🎵 গান তৈরি",()=>studio("Music")]];
it.forEach(([t,f])=>{const d=document.createElement("div");d.className="mi";d.textContent=t;d.onclick=()=>{m.remove();f()};m.append(d)});
$("#app").append(m);setTimeout(()=>document.addEventListener("click",()=>m.remove(),{once:true}),0)}
async function withImgOld(arr,f,fr){const l=arr[arr.length-1];if(!l)return arr;
if(f){if(/^(image\/|application\/pdf)/.test(f.type))l.img={mime:f.type,data:await b64(f)};else if(/text|json/.test(f.type)||/\.(txt|md|csv)$/i.test(f.name))l.text+="\n\n[File "+f.name+"]\n"+(await f.text()).slice(0,20000)}
else if(fr)l.img={mime:"image/jpeg",data:fr};return arr}
const IMG=/(ছবি|চিত্র|image|picture|photo|logo|wallpaper|poster|illustration|painting).{0,40}(বানা|তৈরি|আঁক|আক|generate|create|make|draw|design)|(বানা|তৈরি|আঁক|আক|generate|create|make|draw|paint).{0,40}(ছবি|চিত্র|image|picture|photo|logo|wallpaper|poster|illustration)|^(draw|paint|sketch)\s|^\/image\s/i;
const IMGM=["gemini-3.1-flash-image","gemini-3.1-flash-lite-image","gemini-2.5-flash-image"];
async function genImg(p,onS,file){if(!S.key)throw new Error("NOKEY");
const parts=[{text:p}];for(const f of [].concat(file||[]))if(/^image\//.test(f.type))parts.push({inlineData:{mimeType:f.type,data:await b64(f)}});let last;
for(let mi=0;mi<IMGM.length;mi++){for(let a=0;a<2;a++){try{
onS&&onS(a?"আবার চেষ্টা হচ্ছে…":mi?"অন্য ছবির মডেলে চেষ্টা হচ্ছে…":"🎨 ছবি তৈরি হচ্ছে…");
const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+IMGM[mi]+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":S.key},body:JSON.stringify({contents:[{parts}],generationConfig:{responseModalities:["TEXT","IMAGE"]}})});
if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}last=new Error("Gemini "+r.status+": "+m);if([429,500,503].includes(r.status)&&a==0){await sleep(1500);continue}break}
const j=await r.json(),pt=j.candidates?.[0]?.content?.parts?.find(x=>x.inlineData);
if(pt)return{src:"data:"+(pt.inlineData.mimeType||"image/png")+";base64,"+pt.inlineData.data};
last=new Error("BLOCKED: "+(j.promptFeedback?.blockReason||j.candidates?.[0]?.finishReason||""));break}
catch(e){last=e;break}}}
throw last}
function imgErr(e){let m=String(e.message||e);if(S.key)m=m.split(S.key).join("•••");const st=stOf(e);
return /NOKEY/.test(m)?"ছবি বানাতে হলে আগে ☰ → Gemini API Configuration-এ API Key দিন।":/^BLOCKED/.test(m)?"নিরাপত্তা নীতির কারণে এই বর্ণনায় ছবি তৈরি হয়নি। বর্ণনা বদলে আবার চেষ্টা করুন।":st==429?"ছবির কোটা শেষ বা অনুরোধ বেশি হয়েছে। এই মডেলে বিলিং/পেইড প্ল্যান লাগতে পারে। একটু পরে চেষ্টা করুন।":(st==500||st==503)?"ছবির সার্ভার এখন ব্যস্ত। কিছুক্ষণ পরে আবার চেষ্টা করুন।":(st==400||st==401||st==403)?"API Key ভুল, অথবা ছবি তৈরির অনুমতি নেই। Key ও বিলিং চেক করুন।":st==404?"ছবির মডেল পাওয়া যায়নি।":/Failed to fetch|NetworkError/i.test(m)?"ইন্টারনেট বা সংযোগে সমস্যা। ডাউনলোড করা ফাইল Chrome-এ খুলে চেষ্টা করুন।":m}
function d2b(u){const [h,b]=u.split(","),mt=h.match(/:(.*?);/)[1],bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:mt})}
function picEl(x,regen){const w=document.createElement("div"),im=document.createElement("img");im.src=x.pic;im.alt=x.prompt||"";im.style.cssText="max-width:100%;border-radius:16px;display:block;margin-top:8px";w.append(im);
const a=document.createElement("div");a.className="act";a.innerHTML="<button>⬇ ডাউনলোড</button><button>↗ শেয়ার</button><button>↻ আবার তৈরি</button>";
const dl=()=>{const l=document.createElement("a");l.href=URL.createObjectURL(d2b(x.pic));l.download="salma-"+Date.now()+".png";document.body.append(l);l.click();l.remove()};
a.children[0].onclick=dl;
a.children[1].onclick=async()=>{try{const b=d2b(x.pic),f=new File([b],"salma.png",{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:"AI SALMA"});else{alert("এই ডিভাইসে সরাসরি শেয়ার সমর্থিত নয়, ছবি ডাউনলোড হচ্ছে।");dl()}}catch(e){}};
a.children[2].onclick=regen||(()=>genInChat(x.prompt,false));w.append(a);return w}
async function genInChat(p,addUser,file){if(busy)return;busy=true;$("#send").disabled=true;if(!cc())newChat();const c=cc();if(c.title=="New chat")c.title=p.slice(0,32);
if(addUser){c.msgs.push({r:"u",t:p+(file?" 📎 "+file.name:"")});save()}render();
const tip=document.createElement("div");tip.className="m a";tip.innerHTML=THINK("ছবি তৈরি হচ্ছে");if(0)tip.textContent="🎨 ছবি তৈরি হচ্ছে…";$("#msgs").append(tip);$("#msgs").scrollTop=1e9;
try{const r=await genImg(p,s=>tip.innerHTML=THINK(s),file);c.msgs.push({r:"a",t:"🎨 ছবি তৈরি হয়েছে",pic:r.src,prompt:p})}
catch(e){c.msgs.push({r:"a",t:"⚠️ "+imgErr(e),err:true});if(addUser)$("#in").value=p}
save();render();hist();busy=false;$("#send").disabled=false}
async function genImgOld(p){let last;for(const m of ["gemini-3.1-flash-image-preview","gemini-2.5-flash-image"]){
try{const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":S.key},body:JSON.stringify({contents:[{parts:[{text:p}]}],generationConfig:{responseModalities:["TEXT","IMAGE"]}})});
if(!r.ok){last=new Error("Gemini "+r.status);continue}
const j=await r.json(),pt=j.candidates?.[0]?.content?.parts?.find(x=>x.inlineData);if(pt)return '<img style="max-width:100%;border-radius:14px" src="data:'+pt.inlineData.mimeType+';base64,'+pt.inlineData.data+'">';last=new Error("No image returned (a paid plan may be required)")}catch(e){last=e}}
throw last}
function speakB(t,i=S.voice){if(!window.speechSynthesis)return alert("Speech not supported");speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[*#`]/g,"")),V=VOICES[i];u.voice=pick(i);u.lang=S.lang;u.pitch=1+(V[2]-1)*.35;u.rate=S.speed*(1+(V[3]-1)*.35);u.volume=S.vol;speechSynthesis.speak(u);return u}
function cc(){return chats.find(c=>c.id==cur)}
function render(){const c=cc(),m=$("#msgs");m.innerHTML="";
if(!c||!c.msgs.length){m.innerHTML='<div class="hero"><div class="orb"></div><h2 style="color:var(--t);margin:0">Hello, I am Salma</h2><p>Ask in Bengali, English or any language.<br>বাংলা, English, العربية, हिन्दी…</p></div>';return}
c.msgs.forEach(x=>{const d=document.createElement("div");d.className="m "+(x.r=="u"?"u":"a");d.innerHTML=esc(x.t);if(x.pic)d.append(picEl(x));if(x.at)d.append(srcEl(x));
if(x.r!="u"){const a=document.createElement("div");a.className="act";a.innerHTML='<button>⧉ Copy</button><button>🔊 Voice</button>';a.children[0].onclick=e=>{navigator.clipboard?.writeText(x.t);e.target.textContent="✓ Copied"};a.children[1].onclick=e=>{const b=e.target;if(busySpeak()){stopSpeech();b.textContent="🔊 Voice"}else{speak(x.t);b.textContent="⏹ Stop";const iv=setInterval(()=>{if(!busySpeak()){b.textContent="🔊 Voice";clearInterval(iv)}},500)}};d.append(a)}m.append(d)});m.scrollTop=m.scrollHeight}
function newChat(){const c={id:Date.now(),title:"New chat",msgs:[]};chats.unshift(c);cur=c.id;save();render();hist()}
function hist(){$("#hist").innerHTML="";chats.slice(0,30).forEach(c=>{const d=document.createElement("div");d.className="mi";d.textContent="💬 "+c.title;d.style.cssText="justify-content:space-between";const xb=document.createElement("span");xb.textContent="✕";xb.style.color="var(--m)";xb.onclick=ev=>{ev.stopPropagation();if(confirm("এই চ্যাট মুছবেন?")){chats=chats.filter(k=>k.id!=c.id);if(cur==c.id){cur=chats[0]?chats[0].id:null;if(!cur)newChat()}save();render();hist()}};d.append(xb);d.onclick=()=>{cur=c.id;render();drawer(0)};$("#hist").append(d)})}
function speakQB(t){const u=new SpeechSynthesisUtterance(t.replace(/[*#`]/g,"")),V=VOICES[S.voice];u.voice=pick(S.voice);u.lang=S.lang;u.pitch=1+(V[2]-1)*.35;u.rate=S.speed*(1+(V[3]-1)*.35);u.volume=S.vol;speechSynthesis.speak(u)}
const FB=["gemini-3.8-flash","gemini-3.5-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const stOf=e=>+((String(e.message).match(/^Gemini (\d+)/)||[])[1]||0);
function fe(e){const st=stOf(e);let m=String(e.message);if(S.key)m=m.split(S.key).join("•••");
return /OFFLINE/.test(m)?"⚠️ ইন্টারনেট সংযোগ নেই। লাইভ তথ্যের জন্য ইন্টারনেট দরকার, তাই এখন সর্বশেষ খবর বা আবহাওয়া জানানো সম্ভব নয়। সংযোগ ফিরলে আবার চেষ্টা করুন।":/BIGFILE/.test(m)?"⚠️ ফাইল খুব বড়। ছবি/ভিডিও মিলিয়ে সর্বোচ্চ ১৪ MB হতে পারে।":st==503||st==500?"⚠️ Gemini সার্ভার এই মুহূর্তে ব্যস্ত। কয়েকবার চেষ্টা করেও সাড়া মেলেনি। আপনার বার্তা সংরক্ষিত আছে, একটু পরে আবার পাঠান।":st==429?"⚠️ অনেক বেশি অনুরোধ হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।":(st==400||st==401||st==403)?"⚠️ API Key বা সেটিংয়ে সমস্যা আছে। ☰ → Gemini API Configuration দেখুন।":st==404?"⚠️ মডেলের সেটিং ঠিক নয়। ☰ → Gemini API Configuration-এ গিয়ে মডেল ঠিক করুন।":/Cannot reach/.test(m)?"⚠️ সংযোগ করা যাচ্ছে না। ইন্টারনেট দেখুন এবং ডাউনলোড করা ফাইল Chrome-এ খুলে চেষ্টা করুন।":"⚠️ "+m}
async function direct(msgs,onC,onS){
if(navigator.onLine===false)throw new Error("OFFLINE");const alt=["gemini-3.5-flash-lite","gemini-3.1-flash-lite"].find(x=>x!=S.model),plan=[S.model,alt];let last;
for(let i=0;i<2;i++){
try{onS&&onS(0,i,plan[i]);return await direct1(msgs,onC,plan[i],1,i?20000:15000)}
catch(e){last=e;const st=stOf(e);
if(st==400&&/thinking/i.test(e.message)){try{return await direct1(msgs,onC,plan[i],0,15000)}catch(e2){last=e2;if(stOf(e2)==400)throw e2}}
else if(![0,404,429,500,503].includes(st))throw e}}
throw last}
async function directOld(msgs,onC,onS){
const list=[S.model,...FB.filter(x=>x!=S.model)].slice(0,2);let last;
for(let mi=0;mi<list.length;mi++){for(let a=0;a<3;a++){
try{onS&&onS(a,mi,list[mi]);return await direct1(msgs,onC,list[mi])}
catch(e){last=e;const st=stOf(e);if(st==404&&mi<list.length-1)break;if(![429,500,503].includes(st))throw e;if(a<2)await sleep(1000*2**a+Math.random()*300)}}}
throw last}
async function direct1(msgs,onC,model,think=1,tmo=15000){
LASTSRC.length=0;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),tmo);
const sys=persona()+liveSys()+(S.memory.length?" Known facts: "+S.memory.join("; "):"");
const body={systemInstruction:{parts:[{text:sys}]},contents:msgs.map(m=>({role:m.role,parts:[{text:m.text},...(m.imgs||[]).map(i=>({inlineData:{mimeType:i.mime,data:i.data}})),...(m===msgs[msgs.length-1]?(CTX.yt||[]).map(u=>({fileData:{fileUri:u}})):[])]}))};
if(/2\.5-flash/.test(model))body.generationConfig={thinkingConfig:{thinkingBudget:0}};
if(/gemini-3/.test(model)&&think)body.generationConfig={thinkingConfig:{thinkingLevel:"low"}};
if(CTX.search)body.tools=[{google_search:{}}];
let r;try{r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":streamGenerateContent?alt=sse",{signal:ac.signal,method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":S.key},body:JSON.stringify(body)})}catch(e){clearTimeout(to);throw new Error(e.name=="AbortError"?"Gemini 503: timeout":"Cannot reach Google. Inside Claude, outside requests are blocked. Download the file and open it in Chrome, or host it.")}
if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}throw new Error("Gemini "+r.status+(r.status==404?" (model ID ভুল। যেমন: gemini-3.8-flash)":"")+": "+m)}
clearTimeout(to);const rd=r.body.getReader(),dc=new TextDecoder();let buf="",full="";
for(;;){const{done,value}=await rd.read();if(done)break;buf+=dc.decode(value,{stream:true});const ls=buf.split("\n");buf=ls.pop();for(const l of ls){if(l.startsWith("data:")){try{const j=JSON.parse(l.slice(5));GM(j);const t=j.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";if(t){full+=t;onC&&onC(full)}}catch(e){}}}}
return full||"(no response)"}
async function ask(msgs,onC,onS){if(S.key)return direct(msgs,onC,onS);return ask0(msgs)}
async function ask0(msgs){
if(!S.backend)throw new Error("Add your Gemini API key in the menu (Gemini API Configuration) or set a backend. Backend not configured. Open ☰ → Gemini API Configuration and enter your secure backend URL (your server holds the Gemini key).");
const r=await fetch(S.backend.replace(/\/$/,"")+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({messages:msgs,memory:S.memory,language:S.lang,system:persona()})});
if(!r.ok)throw new Error("Backend error "+r.status);const j=await r.json();return j.text}
let busy=false;
async function send(text,voiceReply,live){text=(text||$("#in").value).trim();if(!text&&!att||busy)return;if(!live&&S.key&&IMG.test(text)){$("#in").value="";const f0=att;att=null;$("#att").textContent="";genInChat(text,true,f0);return}if(S.autov&&!live)stopSpeech();busy=true;$("#send").disabled=true;
if(!cc())newChat();const c=cc();if(c.title=="New chat")c.title=text.slice(0,32)||"Image chat";
const af=att;const um={r:"u",t:text+(att?" 📎 "+att.name:"")};c.msgs.push(um);save();$("#in").value="";att=null;$("#att").textContent="";render();
const tip=document.createElement("div");tip.className="m a";tip.innerHTML=THINK("সালমা ভাবছে");$("#msgs").append(tip);
let out,sp=0;const onC=t=>{tip.textContent=t;if(live)$("#lt").textContent=t.slice(-160);$("#msgs").scrollTop=1e9;if((live||S.autov)&&!sp){const m=t.match(/^[\s\S]{30,}?[.!?\u0964\n]/);if(m){speakQ(m[0]);sp=m[0].length}}if(0){const m=t.slice(sp).match(/^[\s\S]*[.!?।\n]/);if(m){speakQ(m[0]);sp+=m[0].length}}};
let fail=false;const onS=(a,mi,mo)=>{if(1){if(mi>0)tip.innerHTML=THINK("সালমা আরেকটু ভাবছে");return}if(a>0)tip.textContent="আবার চেষ্টা হচ্ছে… ("+(a+1)+"/3)";else if(mi>0)tip.textContent="অন্য মডেলে চেষ্টা হচ্ছে ("+mo+")…"};
let used=false,srcs=[];try{await prep(text,tip);out=await ask(await withImg(c.msgs.filter(x=>!x.fail&&!x.err).slice(-12).map(x=>({role:x.r=="u"?"user":"model",text:x.t})),af,live?frame():null),onC,onS)}catch(e){fail=true;um.fail=true;out=fe(e);$("#in").value=text;if(0)out="⚠️ "+e.message}
used=CTX.search&&!fail;srcs=uniq((CTX.src||[]).concat(LASTSRC));CTX={search:false,ctx:"",src:[]};if(used&&!srcs.length)out+="\n\n⚠️ লাইভ সূত্র পাওয়া যায়নি, তাই এটি সর্বশেষ ও নিশ্চিত তথ্য বলে ধরবেন না।";
if((live||(S.autov&&!fail))&&sp<out.length)speakQ(out.slice(sp));
c.msgs.push(fail?{r:"a",t:out,err:true}:{r:"a",t:out,src:used?srcs:undefined,at:used?nowStr():undefined});save();render();hist();busy=false;$("#send").disabled=false;if(voiceReply)speak(out);return out}
$("#send").onclick=()=>send();$("#in").onkeydown=e=>{if(e.key=="Enter"&&!e.shiftKey){e.preventDefault();send()}};
$("#in").oninput=e=>{e.target.style.height="auto";e.target.style.height=e.target.scrollHeight+"px"};
$("#plus").onclick=plusMenu;$("#file").onchange=e=>{pickFiles(e);$("#att").textContent=att?"📎 "+att.name:""};
$("#nc").onclick=newChat;
/* speech recognition */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,micOn=false;
function priv(){const on=micOn||wakeRec||liveOn;$("#priv").style.display=on?"flex":"none"}
function dictate(){if(!SR)return alert("Speech recognition is not supported in this browser.");
if(micOn){rec.stop();return}rec=new SR();rec.lang=S.lang;rec.interimResults=true;micOn=true;priv();$("#mic").textContent="⏹";
rec.onresult=e=>{$("#in").value=[...e.results].map(r=>r[0].transcript).join("")};
rec.onend=()=>{micOn=false;$("#mic").textContent="🎤";priv()};rec.onerror=rec.onend;rec.start()}
$("#mic").onclick=dictate;$("#mic0").onclick=toggleVoice;$("#priv").onclick=()=>{if(micOn||wakeRec||liveOn){rec&&rec.stop();setWake(0);stopLive();alert("All microphone use stopped.")}else dictate()};
/* wake word */
let wakeRec=null;
function setWake(on){if(!on){if(wakeRec){const w=wakeRec;wakeRec=null;w.stop()}priv();return}if(!SR)return alert("Not supported in this browser");
wakeRec=new SR();wakeRec.continuous=true;wakeRec.interimResults=true;wakeRec.lang=S.lang;wakeRec.onerror=e=>{if(["not-allowed","service-not-allowed"].includes(e.error)){wakeRec=null;S.wake=false;save();priv();alert("মাইক্রোফোনের অনুমতি পাওয়া যায়নি, তাই সালমা ডাক বন্ধ হলো। Chrome-এ মাইক্রোফোন Allow করে (HTTPS লিংক থেকে খুলে) আবার চালু করুন।")}};
wakeRec.onresult=e=>{const t=[...e.results].slice(e.resultIndex).map(r=>r[0].transcript.toLowerCase()).join(" ");if(WAKE.test(t)){const w=wakeRec;wakeRec=null;w.stop();startLive()}};
wakeRec.onend=()=>{if(wakeRec&&S.wake&&!liveOn)try{wakeRec.start()}catch(e){}};wakeRec.start();priv()}
/* live */
let liveOn=false,lrec=null,streams=[],lmic=true;
let wl=null,pipV=null,pipC=null,pipT=0;
const GB=["আসসালামু আলাইকুম! আমি আপনাকে কীভাবে সাহায্য করতে পারি?","আসসালামু আলাইকুম, আমি সালমা। বলুন, আজ আপনার জন্য কী করতে পারি?","আসসালামু আলাইকুম! কেমন আছেন? আমি আপনাকে কীভাবে সাহায্য করতে পারি?","আসসালামু আলাইকুম, বলুন—আজ আমি আপনার কীভাবে কাজে লাগতে পারি?","আসসালামু আলাইকুম! আমি শুনছি, কী জানতে চান?"],
GC=["আসসালামু আলাইকুম! এতক্ষণে মনে পড়ল আমাকে? বলো, কেমন আছো?","আসসালামু আলাইকুম! আমি তো তোমার জন্যই অপেক্ষা করছিলাম। বলো, কী করতে পারি?","আসসালামু আলাইকুম! আজ তোমার মনটা কেমন? আমাকে সব বলো।","আসসালামু আলাইকুম! এই যে আমি এসে গেছি। বলো, আমি কীভাবে সাহায্য করতে পারি?"],
GE=["Assalamu alaikum! How can I help you today?","Assalamu alaikum, I'm Salma. What can I do for you?","Assalamu alaikum! How are you? How may I help?","Assalamu alaikum, I'm listening. What would you like to know?"];
function startLive(){if(!SR)return alert("এই ব্রাউজারে ভয়েস শোনা সমর্থিত নয়। Android-এ Chrome ব্যবহার করুন।");
liveOn=true;lmic=true;$("#lm").textContent="🎙";$("#live").classList.add("on");priv();try{ensureAC()}catch(e){}
try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>wl=w).catch(()=>{})}catch(e){}
const L=S.lang.startsWith("en")?GE:S.comp?GC:GB,g=L[Math.floor(Math.random()*L.length)];
$("#lt").textContent=g;$("#orb").classList.add("talk");speak(g);
const w=()=>{if(!liveOn)return;if(busySpeak())setTimeout(w,150);else{$("#orb").classList.remove("talk");loop()}};setTimeout(w,500)}
async function togglePip(q){if(document.pictureInPictureElement){exitPip();return}
if(!document.pictureInPictureEnabled||!HTMLCanvasElement.prototype.captureStream){if(!q)alert("এই ব্রাউজারে ভাসমান উইন্ডো (PiP) সমর্থিত নয়।");return}
try{pipC=pipC||Object.assign(document.createElement("canvas"),{width:240,height:240});const cx=pipC.getContext("2d");let t=0;clearInterval(pipT);
pipT=setInterval(()=>{t+=.08;const k=busySpeak();cx.fillStyle="#000";cx.fillRect(0,0,240,240);for(let i=0;i<4;i++){const r=46+i*13+Math.sin(t*(k?5:1.6)+i*1.7)*(k?16:5),gr=cx.createRadialGradient(120,120,r*.2,120,120,r);gr.addColorStop(0,"rgba(138,180,255,.85)");gr.addColorStop(1,"rgba(197,139,255,0)");cx.fillStyle=gr;cx.beginPath();cx.arc(120,120,r,0,7);cx.fill()}cx.fillStyle="#fff";cx.font="16px sans-serif";cx.textAlign="center";cx.fillText("SALMA",120,226)},50);
if(!pipV){pipV=document.createElement("video");pipV.muted=true;pipV.playsInline=true;pipV.style.cssText="position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none";document.body.append(pipV);pipV.addEventListener("leavepictureinpicture",()=>clearInterval(pipT))}
pipV.srcObject=pipC.captureStream(20);await pipV.play();await pipV.requestPictureInPicture()}
catch(e){clearInterval(pipT);if(!q)alert("ভাসমান উইন্ডো চালু করা যায়নি: "+e.message)}}
function exitPip(){clearInterval(pipT);try{document.pictureInPictureElement&&document.exitPictureInPicture()}catch(e){}try{wl&&wl.release();wl=null}catch(e){}}
$("#lp").onclick=()=>togglePip();
document.addEventListener("visibilitychange",()=>{if(document.hidden&&liveOn&&!document.pictureInPictureElement)togglePip(true)});
function startLive0(){if(!SR)return alert("Speech recognition not supported");liveOn=true;$("#live").classList.add("on");priv();loop()}
function loop(){if(!liveOn||!lmic)return;lrec=new SR();lrec.lang=S.lang;$("#lt").textContent="🎙 শুনছি…";
lrec.onresult=async e=>{const t=e.results[0][0].transcript;$("#lt").textContent=t+" — সালমা ভাবছে…";lrec.onend=null;$("#orb").classList.add("talk");const out=await send(t,false,true);$("#lt").textContent=out||"";const w=()=>{if(!liveOn)return;if(busySpeak())setTimeout(w,200);else{$("#orb").classList.remove("talk");loop()}};w()};
lrec.onerror=e=>{if(["not-allowed","service-not-allowed","audio-capture"].includes(e.error)){lrec.onend=null;$("#lt").textContent="🎙 মাইক্রোফোনের অনুমতি পাওয়া যায়নি। Chrome-এ সাইট সেটিংসে মাইক্রোফোন Allow করুন (ফাইল নয়, HTTPS লিংক থেকে খুললে ভালো চলে)।"}else if(e.error=="network"){lrec.onend=null;$("#lt").textContent="⚠️ ভয়েস সেবায় ইন্টারনেট সমস্যা।"}};
lrec.onend=()=>setTimeout(loop,400);try{lrec.start()}catch(e){setTimeout(loop,800)}}
function stopLive(){liveOn=false;lrec&&(lrec.onend=null,lrec.stop());stopSpeech();streams.forEach(s=>s.getTracks().forEach(t=>t.stop()));streams=[];stopMedia();exitPip();$("#live").classList.remove("on");priv();if(S.wake)setWake(1)}
let shareKind=null;
function stopMedia(){streams.forEach(s=>s.getTracks().forEach(t=>t.stop()));streams=[];shareKind=null;const v=$("#vid");v.srcObject=null;v.hidden=true;$("#shr").hidden=true}
$("#lstop").onclick=stopMedia;
async function media(kind){
const md=navigator.mediaDevices;
if(kind=="scr"&&!(md&&md.getDisplayMedia)){
if(confirm("অ্যান্ড্রয়েডের ব্রাউজার ওয়েব পেজকে স্ক্রিন ক্যাপচার করতে দেয় না (এটি শুধু নেটিভ Android অ্যাপে সম্ভব)। বিকল্প: স্ক্রিনশট বেছে দিন, সালমা দেখে উত্তর দেবে। স্ক্রিনশট বেছে নেবেন?")){
$("#file").addEventListener("change",()=>{if(att)$("#lt").textContent="📎 স্ক্রিনশট প্রস্তুত — এবার প্রশ্ন করুন"},{once:true});$("#file").click()}
return}
if(!(md&&md.getUserMedia)){alert("এই ব্রাউজারে ক্যামেরা সমর্থিত নয় (HTTPS বা লোকাল ফাইল লাগবে)।");return}
try{stopMedia();
const s=kind=="cam"?await md.getUserMedia({video:{facingMode:"environment"}}):await md.getDisplayMedia({video:{frameRate:5},audio:false});
streams.push(s);shareKind=kind;const v=$("#vid");v.srcObject=s;v.hidden=false;
$("#shl").textContent=kind=="scr"?"🖥 স্ক্রিন শেয়ার চলছে — প্রশ্ন করলে AI স্ক্রিন দেখে উত্তর দেবে":"📷 ক্যামেরা চালু আছে";$("#shr").hidden=false;
s.getVideoTracks()[0].onended=stopMedia;
if(!S.key)$("#lt").textContent="⚠️ AI দেখতে হলে API Key দিন"}
catch(e){alert(e.name=="NotAllowedError"?"অনুমতি দেওয়া হয়নি। স্ক্রিন/ক্যামেরার অনুমতি দিন।":"শেয়ার শুরু করা যায়নি: "+e.message)}}
async function media0(kind){try{const s=kind=="cam"?await navigator.mediaDevices.getUserMedia({video:true}):await navigator.mediaDevices.getDisplayMedia({video:true});streams.push(s);$("#vid").srcObject=s;$("#vid").hidden=false}catch(e){alert("Permission denied or unsupported: "+e.message)}}
$("#lv").onclick=startLive;$("#lx").onclick=stopLive;$("#lc").onclick=()=>media("cam");$("#ls").onclick=()=>media("scr");
$("#lm").onclick=()=>{lmic=!lmic;$("#lm").textContent=lmic?"🎙":"🔇";if(lmic)loop();else lrec&&(lrec.onend=null,lrec.stop())};
/* drawer & sheets */
function drawer(o){$("#drawer").classList.toggle("on",!!o);$("#scrim").classList.toggle("on",!!o)}
$("#menu").onclick=()=>drawer(1);$("#scrim").onclick=()=>drawer(0);
const sw=(id,v,l)=>`<div class="row"><span>${l}</span><input type="checkbox" class="sw" id="${id}" ${v?"checked":""}></div>`;
const P={
"⚙ Settings":()=>`<div class="card glass"><h3>Appearance & Language</h3>${sw("dk",S.theme=="dark","Dark mode (pure black)")}${sw("wb",S.web!==false,"লাইভ ওয়েব সার্চ (খবর, স্কোর, দাম)")}<p class="note">লাইভ প্রশ্নে আপনার প্রশ্ন Google Search-এ, আর আবহাওয়ার জন্য আপনার অবস্থান (অনুমতি দিলে) Open-Meteo/BigDataCloud-এ যায়।</p><select id="lg">${[["en-US","English"],["bn-BD","বাংলা (Bengali)"],["hi-IN","हिन्दी"],["ar-SA","العربية"],["ur-PK","اردو"],["es-ES","Español"],["fr-FR","Français"],["de-DE","Deutsch"],["zh-CN","中文"],["ja-JP","日本語"]].map(l=>`<option value="${l[0]}" ${S.lang==l[0]?"selected":""}>${l[1]}</option>`)}</select></div>`,
"🔑 Gemini API Configuration":()=>`<div class="card glass"><h3>Gemini API key (direct, personal use)</h3><input type="password" id="gk" placeholder="AIza…" value="${S.key}"><input type="text" id="gm" list="ml" value="${S.model}"><datalist id="ml"><option value="gemini-3.8-flash"><option value="gemini-3.7-flash"><option value="gemini-3.5-flash"><option value="gemini-3.5-flash-lite"><option value="gemini-3.1-flash-lite"><option value="gemini-3.1-pro-preview"><option value="gemini-3-flash-preview"><option value="gemini-2.5-flash"></datalist><p class="note">Model ID লিখতে হবে, শুধু নম্বর নয়। দ্রুততম: gemini-3.5-flash-lite</p><button class="btn" id="gs">Save & start talking</button><p class="note" id="gt">Key is stored only in this browser. Fine for your own use; for a public app use a backend.</p></div><div class="card glass"><h3>Secure backend (optional)</h3><p class="note">Your Gemini API key must live only on your server (env var GEMINI_API_KEY). It is never entered or stored in this app. Enter your backend URL; it must expose POST /api/chat.</p><input type="text" id="bu" placeholder="https://your-backend.example.com" value="${S.backend}"><button class="btn" id="bs">Save & test</button><p class="note" id="bt"></p></div>`,
"🔌 Connected Apps":()=>`<div class="card glass"><h3>Messenger</h3><p class="note">Meta Messenger Platform + Facebook Page OAuth. Needs a Meta developer app, Page access and app review.</p><div class="warn">Requires backend webhook: /webhooks/messenger</div></div><div class="card glass"><h3>WhatsApp Business</h3><p class="note">WhatsApp Business Cloud API (official). Needs a business number; conversation charges may apply.</p><div class="warn">Requires backend webhook: /webhooks/whatsapp</div></div>`+P["👥 Contact Permissions"](),
"💬 Messenger Integration":()=>P["🔌 Connected Apps"]().split('<div class="card glass"><h3>WhatsApp')[0],
"🟢 WhatsApp Integration":()=>'<div class="card glass"><h3>WhatsApp Business Cloud API</h3><p class="note">Point the Meta webhook to your backend. The backend forwards each incoming message to the same gate used below, and sends only to allowlisted contacts.</p><div class="warn">Paid / approval required by Meta.</div></div>'+P["👥 Contact Permissions"](),
"👥 Contact Permissions":()=>`<div class="card glass"><h3>Auto reply & safety</h3>${sw("au",S.auto,"Auto Reply ON")}${sw("mn",S.manual,"Manual approval before sending")}<p class="note">Salma replies ONLY to allowlisted contacts. Everyone else is never contacted.</p></div>
<div class="card glass"><h3>Allowlist / Blocklist</h3><input type="text" id="cn" placeholder="Name or number (+8801…)"><div style="display:flex;gap:8px"><button class="btn" id="aa">Allow</button><button class="btn g" id="ab">Block</button></div>
<div id="cl">${[...S.allow.map(c=>[c,"✅ allowed"]),...S.block.map(c=>[c,"⛔ blocked"])].map(c=>`<div class="q">${esc(c[0])} — ${c[1]} <a href="#" data-r="${esc(c[0])}" style="float:right;color:var(--a)">remove</a></div>`).join("")||'<p class="note">No contacts yet.</p>'}</div></div>
<div class="card glass"><h3>Incoming message test / approval queue</h3><input type="text" id="tf" placeholder="From (contact)"><input type="text" id="tm" placeholder="Incoming message"><button class="btn" id="tt">Process through gate</button>
<div id="qq">${S.queue.map((q,i)=>`<div class="q"><b>${esc(q.f)}</b>: ${esc(q.m)}<br>↳ ${esc(q.r)}<br><button class="btn" data-ok="${i}">Approve & send</button> <button class="btn g" data-no="${i}">Reject</button></div>`).join("")}</div><p class="note" id="tr"></p></div>`,
"🔊 AI Voice Selection":()=>`<div class="card glass"><h3>10 voices</h3><p class="note">✓ Key সেট থাকলে প্রাকৃতিক Gemini ভয়েস (মানুষের মতো) বাজবে, না থাকলে ভয়েস বাজবে না। প্রতিটি ভয়েসের নিজস্ব কণ্ঠ ও ঢং আছে; প্রিভিউ চাপলে শুনে দেখুন।</p>${VOICES.map((v,i)=>`<div class="row"><label><input type="radio" name="vo" value="${i}" ${S.voice==i?"checked":""}> ${v[1]=="f"?"♀":"♂"} ${v[0]} · ${v[4]}</label><button class="btn g" data-pv="${i}">▶ Preview</button></div>`).join("")}
<div class="row"><span>Speed</span><input type="range" id="sp" min=".5" max="1.8" step=".1" value="${S.speed}"></div><div class="row"><span>Volume</span><input type="range" id="vl" min="0" max="1" step=".1" value="${S.vol}"></div></div>
<div class="card glass"><h3>🎧 ভয়েস মান ও পরীক্ষা</h3>${sw("nt",S.nat!==false,"শুধু মানুষের মতো ভয়েস (রোবটিক ভয়েস কখনো নয়)")}<input type="text" id="tm" list="tml" value="${S.ttsm||TTSM[0]}"><datalist id="tml">${TTSM.map(m=>`<option value="${m}">`).join("")}</datalist><button class="btn" id="tvt">▶ ভয়েস পরীক্ষা করুন</button><pre class="note" id="tlog" style="white-space:pre-wrap"></pre></div>`,
"🎙 Wake Word Settings":()=>`<div class="card glass"><h3>“Hey Salma”</h3>${sw("wk",S.wake,"Enable wake word")}<p class="note">✓ সালমা বা Hey Salma বললেই লাইভ সালমা চালু হবে (অ্যাপ খোলা থাকলে)। Browser mode listens only while this app is open, with a visible red mic indicator. True background listening needs the native Android build with a foreground service and persistent notification.</p></div>`,
"🧠 Chat History and Memory":()=>`<div class="card glass"><h3>Memory</h3><p class="note">Facts Salma remembers and sends as context.</p><textarea class="f" id="me" rows="5" placeholder="One fact per line">${esc(S.memory.join("\n"))}</textarea><button class="btn" id="ms">Save memory</button> <button class="btn g" id="ca">Delete all chats</button></div>`,
"🔒 Privacy and Security":()=>`<div class="card glass"><h3>Privacy</h3><p class="note">Chats, settings and contacts are stored on this device. Microphone, camera and screen sharing each ask permission and show a visible indicator. Production needs: HTTPS, per-user accounts, OAuth, encrypted token storage and a database on your backend.</p><button class="btn g" id="wp">Reset all data</button></div>`,
"❓ Help and About":()=>`<div class="card glass"><h3>AI SALMA</h3><p class="note">Backend contract: POST /api/chat {messages, memory, language} → {text}; /api/image {prompt} → {image}; /api/music, /webhooks/whatsapp, /webhooks/messenger. Gemini Live API (real-time audio/video streaming) needs a backend WebSocket relay; this build uses speech recognition + synthesis for live voice.</p></div>`,
"🌐 Google & YouTube":()=>`<div class="card glass"><h3>🌐 Google</h3><div class="row"><span>Gemini + Google Search</span><span>${S.key?"✅":"❌ Key দিন"}</span></div><div class="row"><span>YouTube লিংক দেখে বুঝে উত্তর</span><span>${S.key?"✅":"❌"}</span></div><p class="note">চ্যাটে YouTube লিংক পাঠালে Gemini ভিডিওটি দেখে সারাংশ বা প্রশ্নের উত্তর দেয় (শুধু পাবলিক ভিডিও)।</p></div><div class="card glass"><h3>▶ YouTube Data API</h3><input type="password" id="yk" placeholder="YouTube Data API key" value="${S.ytkey||""}"><p class="note">Google Cloud Console-এ YouTube Data API v3 চালু করে Key নিন। এতে ইউটিউব সার্চ ও ট্রেন্ডিং আসবে। Key শুধু এই ব্রাউজারে থাকে।</p></div><div class="card glass"><h3>👤 Google অ্যাকাউন্ট (Calendar + YouTube)</h3><input type="text" id="gc" placeholder="Google OAuth Client ID" value="${S.gcid||""}"><button class="btn" id="gcb">Google কানেক্ট</button> <span class="note" id="gst">${GTOK?"✅ কানেক্টেড":"❌ কানেক্ট নেই"}</span><p class="note">আপনার ক্যালেন্ডার ইভেন্ট ও ইউটিউব সাবস্ক্রিপশন/লাইক শুধু পড়ার অনুমতি চাইবে। Client ID-র Authorized JavaScript origin-এ আপনার https সাইট দিতে হবে; file:// থেকে চলবে না। টোকেন প্রায় ১ ঘণ্টা পর শেষ হয়।</p></div><div class="card glass"><h3>📱 সোশ্যাল মিডিয়া</h3><p class="note">Facebook, Instagram, X, TikTok-এর ব্যক্তিগত ফিড বা মেসেজ পড়ার জন্য ওয়েব অ্যাপে কোনো অনুমোদিত সরাসরি API নেই; এর জন্য প্ল্যাটফর্মের অনুমোদন, OAuth ও আপনার সার্ভার লাগে। এখন সালমা Google Search দিয়ে পাবলিক পোস্ট ও খবর খুঁজতে পারে। Messenger ও WhatsApp আলাদা মেনুতে।</p></div>`,
"💞 Companion Mode":()=>`<div class="card glass"><h3>💞 সালমা – আপনার সঙ্গী</h3>${sw("cp",S.comp,"Companion (গার্লফ্রেন্ড) মোড চালু")}<input type="text" id="un" placeholder="আপনার নাম (সালমা যে নামে ডাকবে)" value="${S.uname.replace(/"/g,"&quot;")}"><input type="text" id="pt" placeholder="আদরের ডাক (যেমন: জান, সোনা)" value="${S.pet.replace(/"/g,"&quot;")}"><select id="ht">${["কোমল — দুষ্টুমি ও হালকা অভিমান","মাঝারি — দুষ্টুমি, রাগ, অভিমান","নাটকীয় — বড় বড় ঝগড়া ও অভিমান (তারপর মিলমিশ)"].map((t,i)=>`<option value="${i}" ${S.heat==i?"selected":""}>${t}</option>`)}</select><p class="note">সালমা আপনার আনন্দ-কষ্টের অনুভূতি মেলাবে, দুষ্টুমি-ঝগড়া-অভিমান করবে কিন্তু সবসময় ভালোবাসার সীমায়। প্রশ্নের উত্তর ঠিকভাবে ও দ্রুত দেবে। সালমা একটি AI; বাস্তব বন্ধু-পরিবারের বিকল্প নয়।</p></div>`,
"🎨 Creative Studio":()=>`<div class="card glass"><div class="tabs">${["Image","Music","Ghazal"].map((t,i)=>`<span class="chip ${i?"":"on"}" data-t="${t}">${t}</span>`).join("")}</div><textarea class="f" id="cp" rows="3" placeholder="Describe what to create…"></textarea><div class="note" id="cn2">Gemini ছবি মডেল (gemini-3.1-flash-image) ব্যবহার হয়। API Key লাগবে, বিলিং/পেইড প্ল্যান লাগতে পারে।</div><button class="btn g" id="cu">📎 ছবি/ভিডিও যোগ (ছবি ৫টি পর্যন্ত)</button> <span class="note" id="cus"></span><br><button class="btn" id="cg">Generate</button><div id="co" style="margin-top:12px;white-space:pre-wrap"></div></div>`
};
const ORDER=["💞 Companion Mode","🎨 Creative Studio","⚙ Settings","🔑 Gemini API Configuration","🌐 Google & YouTube","🔌 Connected Apps","💬 Messenger Integration","🟢 WhatsApp Integration","👥 Contact Permissions","🔊 AI Voice Selection","🎙 Wake Word Settings","🧠 Chat History and Memory","🔒 Privacy and Security","❓ Help and About"];
ORDER.forEach(n=>{const d=document.createElement("div");d.className="mi";d.textContent=n;d.onclick=()=>open(n);$("#items").append(d)});
function open(n){drawer(0);$("#st").textContent=n;$("#sb").innerHTML=P[n]();$("#sheet").classList.add("on");bind(n)}
$("#back").onclick=()=>$("#sheet").classList.remove("on");
const $$=s=>document.querySelectorAll(s);
function bind(n){const g=i=>document.getElementById(i);
g("dk")&&(g("dk").onchange=e=>{S.theme=e.target.checked?"dark":"light";theme();save()});
g("lg")&&(g("lg").onchange=e=>{S.lang=e.target.value;S.langSet=1;save()});
g("bs")&&(g("bs").onclick=async()=>{S.backend=g("bu").value.trim();save();g("bt").textContent="Testing…";try{const r=await fetch(S.backend.replace(/\/$/,"")+"/api/health");g("bt").textContent=r.ok?"✓ Connected":"Server replied "+r.status}catch(e){g("bt").textContent="✗ Cannot reach backend (CORS/HTTPS/offline?)"}});
g("gs")&&(g("gs").onclick=async()=>{S.key=g("gk").value.trim();let m=g("gm").value.trim().toLowerCase().replace(/\s+/g,"-");if(/^\d/.test(m))m="gemini-"+m;if(m=="gemini-3.1")m="gemini-3.1-flash-lite";else if(/^gemini-\d+(\.\d+)?$/.test(m))m+="-flash";S.model=m||"gemini-3.5-flash-lite";g("gm").value=S.model;save();g("gt").textContent="Testing…";try{const o=await ask([{role:"user",text:"Say hello in one short sentence"}]);g("gt").textContent="✓ Connected: "+o;speak(o)}catch(e){g("gt").textContent="✗ "+e.message}});
g("yk")&&(g("yk").oninput=e=>{S.ytkey=e.target.value.trim();save()});g("gc")&&(g("gc").oninput=e=>{S.gcid=e.target.value.trim();save()});g("gcb")&&(g("gcb").onclick=gConnect);
g("nt")&&(g("nt").onchange=e=>{S.nat=e.target.checked;save()});g("tm")&&(g("tm").onchange=e=>{S.ttsm=e.target.value.trim();save()});
g("tvt")&&(g("tvt").onclick=async()=>{const L=g("tlog");L.textContent="";const log=s=>{L.textContent+=s+"\n"};if(!S.key){log("❌ আগে Gemini API Key দিন");return}
try{ensureAC();log("পরীক্ষা চলছে… ভয়েস: "+VOICES[S.voice][0]+" → "+NV[S.voice]);const b=await tts("আসসালামু আলাইকুম! আমি সালমা। আপনার সাথে কথা বলতে পেরে খুব ভালো লাগছে।",S.voice,log);const buf=await toBuf(b);await AC.resume();const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=buf;gn.gain.value=S.vol;s.connect(gn);gn.connect(AC.destination);s.start();log("🔊 বাজছে ("+buf.duration.toFixed(1)+" সেকেন্ড) — এটাই Gemini-র মানুষের মতো ভয়েস")}
catch(e){log("❌ ব্যর্থ: "+e.message);log("→ 429 = কোটা/বিলিং, 404 = মডেল নেই, 400/403 = Key-র অনুমতি")}});
g("wb")&&(g("wb").onchange=e=>{S.web=e.target.checked;save()});
g("cp")&&(g("cp").onchange=e=>{S.comp=e.target.checked;save()});g("un")&&(g("un").oninput=e=>{S.uname=e.target.value.trim();save()});g("pt")&&(g("pt").oninput=e=>{S.pet=e.target.value.trim();save()});g("ht")&&(g("ht").onchange=e=>{S.heat=+e.target.value;save()});
g("au")&&(g("au").onchange=e=>{S.auto=e.target.checked;save()});g("mn")&&(g("mn").onchange=e=>{S.manual=e.target.checked;save()});
const add=k=>{const v=g("cn").value.trim();if(!v)return;S.allow=S.allow.filter(x=>x!=v);S.block=S.block.filter(x=>x!=v);S[k].push(v);save();open(n)};
g("aa")&&(g("aa").onclick=()=>add("allow"));g("ab")&&(g("ab").onclick=()=>add("block"));
$$("[data-r]").forEach(a=>a.onclick=e=>{e.preventDefault();const v=a.dataset.r;S.allow=S.allow.filter(x=>x!=v);S.block=S.block.filter(x=>x!=v);save();open(n)});
g("tt")&&(g("tt").onclick=async()=>{const f=g("tf").value.trim(),m=g("tm").value.trim();if(!f||!m)return;
if(S.block.includes(f)||!S.allow.includes(f)){g("tr").textContent="🚫 Not on allowlist — ignored, no reply sent.";return}
if(!S.auto){g("tr").textContent="Auto Reply is OFF — no reply generated.";return}
g("tr").textContent="Generating reply…";let r;try{r=await ask([{role:"user",text:"Reply briefly as the user's assistant to this message from "+f+": "+m}])}catch(e){g("tr").textContent="⚠️ "+e.message;return}
if(S.manual){S.queue.push({f,m,r});save();open(n)}else g("tr").textContent="Reply ready to send via backend: "+r});
$$("[data-ok]").forEach(b=>b.onclick=()=>{const q=S.queue.splice(+b.dataset.ok,1)[0];save();alert("Approved. Your backend would now send via the official API:\n\n"+q.r);open(n)});
$$("[data-no]").forEach(b=>b.onclick=()=>{S.queue.splice(+b.dataset.no,1);save();open(n)});
$$("[data-pv]").forEach(b=>b.onclick=()=>speak("Hello, I am Salma, your personal assistant. আসসালামু আলাইকুম।",+b.dataset.pv));
$$("[name=vo]").forEach(r=>r.onchange=()=>{S.voice=+r.value;save()});
g("sp")&&(g("sp").oninput=e=>{S.speed=+e.target.value;save()});g("vl")&&(g("vl").oninput=e=>{S.vol=+e.target.value;save()});
g("wk")&&(g("wk").onchange=e=>{S.wake=e.target.checked;save();setWake(S.wake)});
g("ms")&&(g("ms").onclick=()=>{S.memory=g("me").value.split("\n").map(x=>x.trim()).filter(Boolean);save();alert("Saved")});
g("ca")&&(g("ca").onclick=()=>{if(confirm("Delete all chats?")){chats=[];cur=null;save();render();hist()}});
g("wp")&&(g("wp").onclick=()=>{if(confirm("Reset everything?")){try{localStorage.clear()}catch(e){}location.reload()}});
let tab="Image";$$("[data-t]").forEach(c=>c.onclick=()=>{tab=c.dataset.t;$$("[data-t]").forEach(x=>x.classList.toggle("on",x==c));g("cn2").textContent=tab=="Image"?"Gemini ছবি মডেল (gemini-3.1-flash-image)। Key লাগবে, বিলিং লাগতে পারে।":tab=="Music"?"Music needs backend /api/music (Lyria / music model access). Lyrics & style prompt work without it.":"Generates original Islamic ghazal lyrics via Gemini, in Bengali/Urdu/Arabic/English."});
g("cu")&&(g("cu").onclick=()=>{pk("image/*,video/*",true)});
g("cg")&&(g("cg").onclick=async()=>{const p=g("cp").value.trim();if(!p)return;g("co").textContent="Creating…";
try{if(tab=="Image"&&(S.key||!S.backend)){const r=await genImg(p,s=>g("co").textContent=s,att);g("co").textContent="";g("co").append(picEl({pic:r.src,prompt:p},()=>g("cg").click()))}else if(tab=="Image"){const r=await fetch(S.backend.replace(/\/$/,"")+"/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:p})});const j=await r.json();g("co").innerHTML='<img style="max-width:100%;border-radius:14px" src="data:image/png;base64,'+j.image+'">'}
else{const o=await ask(await withImg([{role:"user",text:tab=="Ghazal"?"Write an original, respectful Islamic ghazal (nasheed-style, no instruments needed) about: "+p+". Use the language of the topic.":"Write a music concept: style, tempo, instruments, structure and original lyrics for: "+p}],att));g("co").textContent=o;const bt=document.createElement("button");bt.className="btn g";bt.textContent="🔊 শুনুন";bt.onclick=()=>speak(o);g("co").append(document.createElement("br"),bt)}}
catch(e){g("co").textContent="⚠️ "+(tab=="Image"?imgErr(e):S.backend||S.key?e.message:"Configure your backend first (☰ → Gemini API Configuration).")}})}
voiceUI();if(!chats.length)newChat();else cur=chats[0].id;render();hist();
if(S.wake)document.addEventListener("click",()=>{if(!wakeRec&&S.wake)setWake(1)},{once:true});
