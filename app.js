/* app.js: content, chat, narration, music, and how scrolling becomes driving. The 3D street is in world.js. */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- content ---------- */
const bolt='<svg viewBox="0 0 9 14"><path d="M5.5 0 0 8h3.6L3 14l6-8.2H5.2z"/></svg>';
const tape=['Market sizing','Unit economics','Problem structuring','Comparable companies','Investment memos','Scenario analysis','Revenue forecasting','KPI dashboards','Executive communication','Go-to-market'];
$('tape').innerHTML=[...tape,...tape].map(x=>`<span>${esc(x)}${bolt}</span>`).join('');

const board=[['₹10–30k Cr','markets sized'],['200+','companies benchmarked'],['21','sector mandates'],['8','live advisory engagements supported'],['3','investment memos written'],['~₹2 lakh','dropshipping revenue in 2 months']];
$('board').innerHTML=board.map(b=>`<div><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div>`).join('');

const li=r=>`<li><b>${esc(r[0])}</b><em>${esc(r[1])}</em><span>${esc(r[2])}</span></li>`;
$('rows').innerHTML=[
 ['Grant Thornton Bharat','2026 to now','Pitched an idea the Partner backed, and now co-run the campaign'],
 ['6Wresearch','2025–26','Benchmarked 200+ companies and cut reporting time 25%'],
 ['Empirico Research','2025','Wrote 3 investment memos and cut analysis time 35%'],
 ['Smile Care Foundation','2024–25','Lifted campaign reach 30%'],
 ['TopTrove Foundation','2024','Led a 10-member fundraising team, 50+ funder relationships'],
 ['180 Degrees Consulting','2023–24','Junior Consultant to Head of Technical in 6 months'],
 ['Bhumiz.com','2022','Raised page engagement 35%']].map(li).join('');
/* the two long stops: one card for each venture and each reason */
const STORIES=window.STORIES,parts={};
for(const i of [3,4]){const L=STORIES[i],box=$('s'+i);
 box.innerHTML=L.map((s,k)=>`<article class="part"><div class="chips">${L.map((o,j)=>`<button type="button" data-k="${j}"${j===k?' aria-current="true"':''}${i===4?` aria-label="Reason ${j+1}: ${esc(o.n)}"`:''}>${i===3?esc(o.n):j+1}</button>`).join('')}</div><h2>${esc(s.n)}</h2><p class="tag">${esc(s.tag)}</p><p class="lead">${esc(s.lead)}</p><dl>${s.blocks.map(b=>`<dt>${esc(b[0])}</dt><dd>${esc(b[1])}</dd>`).join('')}</dl>${s.link?`<a class="btn" href="${s.link[0]}" target="_blank" rel="noopener">${esc(s.link[1])}</a>`:''}${s.note?`<p class="note">${esc(s.note)}</p>`:''}</article>`).join('');
 parts[i]=[...box.children];box.addEventListener('click',e=>{const b=e.target.closest('.chips button');if(b)rideTo(i,+b.dataset.k)})}
$('schools').innerHTML=[
 ['Masters’ Union','2026–28','PGDM in Technology & Business Management. Term 1 GPA 3.5/4, 10% merit scholarship.'],
 ['University of Delhi','2021–24','B.Sc. (Hons) Electronics, SGTB Khalsa College'],
 ['St. John’s Academy','2021','Class XII 94.2%, rank 2 of 240. Head Boy of 1,500+ students.']].map(li).join('');
$('certs').innerHTML=['McKinsey.org Forward','Stanford Statistics','GenAI Mastermind','BCG','Deloitte','Mastercard','PepsiCo','Red Bull'].map(x=>`<span>${esc(x)}</span>`).join('');

/* drivers / stations, from the Impact Report 2025 (Jan 2022, Jan 2025, Oct 2025) and batterysmart.in (June 2026) */
const dps=[['Jan 2022',3083/181],['Jan 2025',61030/1435],['Oct 2025',90000/1600],['June 2026',100000/1300]];
$('dps').insertAdjacentHTML('beforeend',dps.map(([w,v])=>`<div><span>${w}</span><i style="width:${(v/77*100).toFixed(1)}%">${Math.round(v)}</i></div>`).join(''));

$('copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('mail').textContent);b.textContent='Copied'}catch(_){b.textContent='Select the address to copy'}setTimeout(()=>b.textContent='Copy email',2200)});

/* ---------- ask-me chat ---------- */
const FACTS=`Himanshu Mataray wants a Founder's Office or strategy role at Battery Smart. This portfolio is independent and not affiliated with Battery Smart.
Education: PGDM in Technology & Business Management at Masters' Union, Gurugram (Jun 2026–Jun 2028), Term 1 GPA 3.5/4, 10% merit scholarship, involved with the Masters' Union Investment Fund. B.Sc. (Hons) Electronics, SGTB Khalsa College, University of Delhi (2021–2024). St. John's Academy: Class XII 94.2% (rank 2 of 240), Head Boy.
Now: Summer Trainee at Grant Thornton Bharat (Oct 2026–present): researching AI-augmented financial modelling and valuation, targeting 30–40% time saved at 90%+ accuracy; client notes across 8 live advisory engagements; pitched an idea that won Partner backing and now co-runs the campaign.
Research Associate, 6Wresearch (Sep 2025–Mar 2026): sized ₹10,000–30,000 Cr markets, benchmarked 200+ companies, KPIs and unit economics across 21 sector mandates, cut reporting time 25%; recommendations acted on by Bain, EY-Parthenon, LG, Bosch and Ola teams.
Jr. Research Associate, Empirico Research (Jun–Sep 2025): 3 investment memos, 10+ primary research surveys across APAC, US and UK, cut analysis time 35%.
180 Degrees Consulting SGTB Khalsa (Apr 2023–Jan 2024): Junior Consultant, then Head of Technical Department within 6 months, 4 live engagements, project time cut 27%; Kloth (Singapore sustainable apparel) market-entry study whose roadmap was adopted. Internships: Smile Care Foundation PR (reach up 30%), TopTrove Foundation fundraising (10-member team, 50+ funder relationships), Bhumiz.com marketing (engagement up 35%).
Ventures: moveX, an electric goods-transport venture with a pilot in Jammu; co-founder owning market sizing and go-to-market. BOND, an app for making friends nearby (bondme.online). Dropshipping challenge: about ₹2 lakh revenue in 2 months.
${[3,4].map(i=>STORIES[i].map(s=>s.n+' ('+s.tag+'): '+s.lead+' '+s.blocks.map(b=>b[0]+': '+b[1]).join(' ')).join('\n')).join('\n')}
Why Battery Smart: the battery is 40–50% of an EV's price and the company takes it off the driver's bill; it grew through local shopkeepers who run stations; he has an electronics degree and is building in electric transport himself.
His read of Battery Smart (his own estimates from batterysmart.in and its Impact Report 2025): drivers per station rose from 17 (Jan 2022) to about 77 (June 2026); about 1.7 swaps per driver per day in 2025, roughly 30 km per swap; about three batteries per driver, so swaps per battery and battery life decide the returns.
Skills: market sizing, comparable company benchmarking, unit economics, revenue forecasting, scenario analysis, investment memos, Excel, PowerPoint, Power BI. Contact: himanshu.mataray2028@mastersunion.org, linkedin.com/in/himanshumataray.`;
const QA=[
 [/movex/i,'moveX is the electric goods-transport venture I co-founded, with a pilot in Jammu. I own market sizing and go-to-market.'],
 [/\bbond\b/i,'BOND helps people in a new city make friends by joining plans nearby. I work on pricing, payments and launch, with Sudarshan Arora.'],
 [/dropship|store|shopify/i,'I built and ran an online store alone for a Masters’ Union challenge. It made about ₹2 lakh in two months, and I finished 10th of 50+ teams.'],
 [/kloth|singapore/i,'I benchmarked 10+ brands for Kloth’s entry into Singapore. Its leadership adopted the roadmap.'],
 [/6w|benchmark|bain|bosch|research/i,'At 6Wresearch I benchmarked 200+ companies across sector projects. Teams at Bain, EY-Parthenon, LG, Bosch and Ola acted on the recommendations.'],
 [/build|startup|venture|bond|dropship/i,'I’m building moveX, electric goods transport, and BOND, an app for making friends nearby. I also made about ₹2 lakh in 2 months from dropshipping.'],
 [/grant|\bgt\b|now|current|\bai\b/i,'I’m a Summer Trainee at Grant Thornton Bharat, researching AI in financial modelling. I also co-run a campaign that began as my idea.'],
 [/why|battery|founder|love|join/i,'Battery Smart takes the battery’s cost off the driver’s bill. I’m building in electric transport myself, so it’s the problem I want to work on.'],
 [/read|station|numbers|swap/i,'By my estimate, each station went from 17 drivers in January 2022 to about 77 in June 2026. Battery life is what I’d watch first.'],
 [/mba|educat|stud|school|college|master|gpa|degree/i,'I’m doing a PGDM at Masters’ Union (2026–28), with a 3.5/4 GPA in Term 1. Before that, B.Sc. (Hons) Electronics at Delhi University.'],
 [/contact|email|reach|hire|connect|linkedin/i,'Email me at himanshu.mataray2028@mastersunion.org, or find me at linkedin.com/in/himanshumataray.']];
$('sugg').innerHTML=['Why Battery Smart?','What is moveX?','What do you do now?','Your education?'].map(s=>`<button type="button">${esc(s)}</button>`).join('');
const log=$('log');let ai=null,busy=false;const hist=[];
const add=(cls,text)=>{const d=document.createElement('div');d.className='msg '+cls;d.textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d};
const local=q=>{for(const [r,a] of QA)if(r.test(q))return a;return 'That isn’t on my CV, so please ask me directly: himanshu.mataray2028@mastersunion.org.'};
async function ask(q){
 q=q.trim();if(!q||busy)return;busy=true;add('me',q);$('q').value='';
 const out=add('ai','…');
 if(ai){
  hist.push({role:'user',content:q});
  const msgs=hist.map((h,i)=>i===0?{role:'user',content:`You answer visitors' questions on Himanshu Mataray's portfolio site, speaking as Himanshu in the first person. Use only these facts. If something isn't covered, say so and suggest emailing. Answer in one or two short sentences, 35 words at most, in plain text with British spelling. Never invent numbers, dates, availability or opinions.\n\nFACTS:\n${FACTS}\n\nQuestion: ${h.content}`}:h);
  try{const r=await ai(msgs,{modelTier:'quick',cache:false,onText:({text})=>{out.textContent=text;log.scrollTop=log.scrollHeight}});out.textContent=r.text||local(q);hist.push({role:'assistant',content:out.textContent})}
  catch(e){hist.pop();out.textContent=local(q);if(e&&e.code==='not_granted'){ai=null;$('mode').textContent='Quick answers from my CV.'}}
 }else{await new Promise(r=>setTimeout(r,350));out.textContent=local(q)}
 log.scrollTop=log.scrollHeight;busy=false;
}
$('sugg').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')ask(e.target.textContent)});
$('ask').addEventListener('submit',e=>{e.preventDefault();ask($('q').value)});
const use=n=>window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
use('sample').then(s=>{if(s){ai=s;$('mode').textContent='Answers are written live by Claude, speaking for me, from my CV.'}});

/* ---------- the guide's voice: Emma, in short recorded lines, one per stop ---------- */
const rooms=[...document.querySelectorAll('.room')],navA=[...document.querySelectorAll('#nav a')];
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){return null}};
let voiceOn=keep('guide-voice-on')!=='0',started=false,lastRoom=0,sayT=0,ducked=false,tour=-1;
const VO=new Audio();VO.preload='auto';let line='';
const duck=x=>{ducked=x;setLevel()};
VO.addEventListener('playing',()=>duck(true));['ended','pause','error'].forEach(e=>VO.addEventListener(e,()=>duck(false)));
/* if a recording can't load, use the device's own British voice, or stay silent */
VO.addEventListener('error',()=>{const y=window.speechSynthesis,v=y&&y.getVoices().find(v=>/^en[-_]GB/i.test(v.lang));if(v&&line){const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang='en-GB';y.cancel();y.speak(u)}});
function speak(file,text){hush();if(!voiceOn)return;line=text;VO.src='audio/emma-'+file+'.mp3';const p=VO.play();p&&p.catch(()=>{})}
function hush(){clearTimeout(sayT);line='';VO.pause();window.speechSynthesis&&speechSynthesis.cancel()}
const sayNow=()=>{const s=parts[lastRoom]&&STORIES[lastRoom][at[lastRoom]||0];s?speak(s.file,s.say):speak(lastRoom,rooms[lastRoom].dataset.say)};
/* a short wait, so stops that are only passed on the way stay quiet */
const sayStop=()=>{if(tour>=0)return;hush();const go=()=>{if(ride)sayT=setTimeout(go,120);else sayNow()};if(started)sayT=setTimeout(go,350)};
const voc=[...document.querySelectorAll('.voc')],mus=[...document.querySelectorAll('.mus')];
const showVoice=()=>voc.forEach(v=>v.checked=voiceOn);showVoice();
voc.forEach(v=>v.addEventListener('change',()=>{voiceOn=v.checked;keep('guide-voice-on',voiceOn?'1':'0');showVoice();if(!voiceOn)hush();else if(started&&guide.hidden)sayNow()}));

/* ---------- the welcome card, which is also the route map, and the bar at the bottom ---------- */
const guide=$('guide');
const rest=(x,but=[])=>[...document.body.children].forEach(c=>{if(c!==guide&&c.tagName!=='SCRIPT'&&c.tagName!=='STYLE')c.inert=x&&!but.includes(c)});
const lock=x=>{document.documentElement.style.overflow=x?'hidden':''};
const openGuide=()=>{
 hush();pop(false);guide.hidden=false;rest(true);lock(true);mus.forEach(m=>m.checked=started?on:true);
 if(started){$('guideT').textContent='Route map';$('guideP').textContent='Tap a stop to go straight there.';$('begin').textContent='Back to the ride';$('teach').textContent='Replay tutorial';$('begin').classList.remove('o');$('teach').classList.add('o');$('begin').before($('teach'))}
 document.querySelectorAll('.route button').forEach((b,i)=>b.classList.toggle('here',started&&i===lastRoom));
 $(started?'begin':'teach').focus({preventScroll:true})};
function closeGuide(sound=true){guide.hidden=true;rest(false);lock(false);if(sound&&guide.querySelector('.mus').checked!==on)toggleMusic();started=true}
const begin=sound=>{const first=!started;closeGuide(sound);if(first){if(sound)sayNow();if(!still)$('next').classList.add('hint')}$('next').focus({preventScroll:true})};
$('begin').addEventListener('click',()=>begin(true));
$('teach').addEventListener('click',()=>{const first=!started,y=scrollY;closeGuide();startTour(first?0:y)});
document.querySelector('.route').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,same=i===lastRoom;closeGuide();jumpTo(i);if(same)sayNow();$('next').focus({preventScroll:true})});
$('help').addEventListener('click',openGuide);
const pop=o=>{$('sounds').hidden=!o;$('sound').setAttribute('aria-expanded',o);if(o){showVoice();mus.forEach(m=>m.checked=on)}};
$('sound').addEventListener('click',()=>pop($('sounds').hidden));
$('sounds').querySelector('.mus').addEventListener('change',()=>toggleMusic());
addEventListener('pointerdown',e=>{if(!$('sounds').hidden&&!e.target.closest('.dash'))pop(false)});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(tour>=0)endTour();else if(!guide.hidden)begin(false);else pop(false)});

/* ---------- the tutorial: the visitor tries each control once, with one line from Emma for each ---------- */
const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const boxOf=(...els)=>{const r=els.map(e=>e.getBoundingClientRect());return {left:Math.min(...r.map(b=>b.left)),top:Math.min(...r.map(b=>b.top)),right:Math.max(...r.map(b=>b.right)),bottom:Math.max(...r.map(b=>b.bottom))}};
const touch=matchMedia('(pointer:coarse)').matches;
const STEPS=[
 {t:touch?'Swipe to drive':'Scroll to drive',file:touch?'t1s':'t1',p:touch?'Swipe up to go forward, and swipe down to go back.':'Use two fingers on your trackpad, or the wheel on your mouse. Scroll down to go forward, and up to go back.',d:svg('<rect x="6.500" y="2" width="11" height="20" rx="5.500"/><path class="mv" d="M12 6.500v4"/>'),
  duo:touch?'':`<div><svg viewBox="0 0 96 70" fill="none" stroke="#00109e" stroke-width="3.500"><rect x="6" y="4" width="84" height="62" rx="11" fill="#fff"/><g class="fi"><circle cx="39" cy="35" r="8" fill="#00ce7e"/><circle cx="59" cy="31" r="8" fill="#00ce7e"/></g></svg>Trackpad: slide two fingers</div><div><svg viewBox="0 0 96 70" fill="none" stroke="#00109e" stroke-width="3.500"><rect x="27" y="3" width="42" height="64" rx="21" fill="#fff"/><path d="M48 4v30M28 34h40"/><g class="fi"><rect x="42.500" y="14" width="11" height="17" rx="5.500" fill="#00ce7e"/></g></svg>Mouse: roll the wheel</div>`,free:1,
  start(){scrollTo(0,0)},done:()=>{const p=progress();return p.i>=1&&!p.road},got(){rideTo(1)}},
 {t:'Stop at the wall',p:'At each stop we swap the battery, then turn to a wall with the details.',d:svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 8h6M7 12h9M7 16v4M17 16v4"/>'),world:1,
  start(){if(!ride)rideTo(1)},box(){const b=world.wallBox(1);if(!b)return null;const lim=innerWidth>1000?innerHeight-80:rooms[1].querySelector('.panel').getBoundingClientRect().top-6;return {left:Math.max(8,b.left),top:Math.max(96,b.top),right:Math.min(innerWidth-8,b.right),bottom:Math.min(lim,b.bottom)}}},
 {t:'Look around',p:'Drag the street sideways to look around.',d:svg('<g class="sw"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V10l5 1.200a2 2 0 0 1 1.500 2.300L17.700 18a4 4 0 0 1-4 3h-1.500a4 4 0 0 1-3.300-1.800L6 15a1.500 1.500 0 0 1 2.400-1.800l.6.600z"/></g><path d="M5 3 2.500 5.500 5 8M16 3l2.500 2.500L16 8"/>'),world:1,
  tick(t){if(!still&&!this.mine)world.turn(Math.sin(t/900)*.42);if(world.dragged())this.mine=1},start(){this.mine=0},done(){return this.mine&&!document.body.classList.contains('dragging')},end(){world.turn(0)}},
 {t:'Next stop',p:'Or press Next stop, and I’ll do the driving.',d:svg('<path d="M4 12h15M13 6l6 6-6 6"/>'),live:'.dash',box:()=>boxOf($('next')),
  start(){this.to=0},done(){const p=progress();return this.to&&!ride&&!p.road&&p.i===this.to}},
 {t:'Jump to a stop',p:'This menu takes you straight to any stop.',d:svg('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),live:'nav',box:()=>boxOf($('nav')),start(){$('nav').scrollTo({left:0});this.hit=0},done(){return this.hit}},
 {t:'Sound, text and map',p:'These control the sound, hide the text, and open the route map.',d:svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>'),tap:1,box:()=>boxOf($('sound'),$('help'))},
 {t:'Ask, and get in touch',p:'Ask Himanshu a question at Meet me. His contact details are at the last stop.',d:svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12.300h5"/>'),tap:1,start(){$('nav').scrollTo({left:9999})},box:()=>boxOf(navA[7],navA[8])}];
let steps=[],tourY=0,tourDone=0,tourRaf=0;
const coach=document.querySelector('.coach'),spot=$('spot');
function startTour(y){tourY=y;steps=STEPS.filter(s=>world||!s.world);document.body.classList.remove('clean');$('clean').setAttribute('aria-pressed',false);document.body.classList.add('touring');$('next').classList.remove('hint');$('tour').hidden=false;
 coach.querySelector('.dots').innerHTML=steps.map(()=>'<i></i>').join('');showStep(0);cancelAnimationFrame(tourRaf);tourRaf=requestAnimationFrame(tourTick)}
function showStep(i){
 const was=steps[tour];if(was&&was.end)was.end();tour=i;tourDone=0;const st=steps[i];
 coach.classList.remove('done');coach.querySelector('.pic').innerHTML=st.d;$('coT').textContent=st.t;$('coP').textContent=st.p;const duo=coach.querySelector('.duo');duo.hidden=!st.duo;duo.innerHTML=st.duo||'';
 coach.querySelectorAll('.dots i').forEach((d,k)=>d.classList.toggle('on',k===i));$('coN').textContent=i===steps.length-1?'Start the ride':'Got it';
 spot.classList.remove('on');spot.classList.toggle('tap',!!st.tap);lock(!st.free);rest(true,[$('tour'),$('world'),st.live?document.querySelector(st.live):0]);
 if(st.start)st.start();speak(st.file||'t'+(STEPS.indexOf(st)+1),st.p);$('coT').focus({preventScroll:true})}
function tourTick(t){
 if(tour<0)return;tourRaf=requestAnimationFrame(tourTick);const st=steps[tour],W=innerWidth,H=innerHeight;
 if(st.tick)st.tick(t);
 if(st.free){const y1=rooms[1].getBoundingClientRect().top+scrollY-100;if(scrollY>y1+2)scrollTo(0,y1)}
 /* the part of the screen the step is about, and a place for the card that leaves it in view */
 const b=st.box&&!(tourDone&&st.live)?st.box():null,cw=coach.offsetWidth,ch=coach.offsetHeight;let x=(W-cw)/2,y=H-ch-92;
 spot.classList.toggle('on',!!b);
 if(b){const s=spot.style;s.left=b.left+'px';s.top=b.top+'px';s.width=b.right-b.left+'px';s.height=b.bottom-b.top+'px';
  const mid=(b.left+b.right)/2-cw/2;
  if(b.bottom-b.top>H*.5){x=24;y=H-ch-24}else if(b.top>H/2){x=mid;y=b.top-ch-26}else{x=mid;y=b.bottom+26}}
 else if(st.world&&W>1000)x=24,y=H-ch-24;
 coach.style.transform=`translate(${Math.round(Math.max(10,Math.min(W-cw-10,x)))}px,${Math.round(Math.max(96,Math.min(H-ch-10,y)))}px)`;
 if(!tourDone&&st.done&&st.done()){tourDone=t;coach.classList.add('done');coach.querySelector('.pic').innerHTML=svg('<path d="M4.500 12.500 10 18 20 6.500"/>')}
 if(tourDone&&t-tourDone>900)nextStep()}
function nextStep(){if(tour>=steps.length-1)endTour(true);else showStep(tour+1)}
function endTour(all){
 const st=steps[tour];if(st&&st.end)st.end();tour=-1;cancelAnimationFrame(tourRaf);cancelAnimationFrame(ride);ride=0;$('tour').hidden=true;document.body.classList.remove('touring');rest(false);lock(false);hush();
 scrollTo({top:tourY,behavior:'instant'});const p=progress();hud(p);lastRoom=p.i;if(all)speak('t8','You’re all set. Enjoy the ride.');
 if(!still)$('next').classList.add('hint');$('next').focus({preventScroll:true})}
$('coN').addEventListener('click',()=>{const st=steps[tour];if(st.got&&!st.done()){if(!ride)st.got()}else nextStep()});
coach.querySelector('.skip').addEventListener('click',()=>endTour());
spot.addEventListener('click',()=>{if(steps[tour]&&steps[tour].tap)nextStep()});
document.querySelector('#nav').addEventListener('click',e=>{if(tour>=0&&e.target.closest('a'))steps[tour].hit=1});

/* Next stop: scrolls the page for the visitor, so the rickshaw drives there. Any scroll of their own takes over */
let ride=0;
const topOf=(i,k=0)=>!i?0:k?parts[i][k].getBoundingClientRect().top+scrollY-100-parseFloat(getComputedStyle(rooms[i]).paddingTop):rooms[i].getBoundingClientRect().top+scrollY-100;
function rideTo(i,k=0){
 cancelAnimationFrame(ride);pop(false);$('next').classList.remove('hint');
 const y0=scrollY,goal=()=>Math.min(document.documentElement.scrollHeight-innerHeight,topOf(i,k));
 if(still||i===0){scrollTo({top:goal(),behavior:'instant'});return}
 const t0=performance.now(),T=Math.max(700,Math.min(4600,Math.abs(goal()-y0)*2));
 const go=t=>{const k=Math.min(1,(t-t0)/T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,y0+(goal()-y0)*e);ride=k<1?requestAnimationFrame(go):0};
 ride=requestAnimationFrame(go)}
['wheel','touchstart'].forEach(e=>addEventListener(e,()=>{if(ride&&(tour<0||steps[tour].free)){cancelAnimationFrame(ride);ride=0}},{passive:true}));
const nextOf=()=>{const p=progress();return left(p)?[p.i,partAt(p.i)+1]:[p.i>=rooms.length-1?0:p.i+1,0]};
$('next').addEventListener('click',()=>{const [i,k]=nextOf();if(tour>=0)steps[tour].to=i;rideTo(i,k)});
const jumpTo=i=>{cancelAnimationFrame(ride);ride=0;const y=Math.min(document.documentElement.scrollHeight-innerHeight,i?rooms[i].getBoundingClientRect().top+scrollY-100:0);scrollTo({top:y,behavior:'instant'})};
$('go').addEventListener('click',()=>rideTo(1));

/* ---------- music: an original loop, composed live. A bright street groove with a tabla-like pattern ---------- */
let ctx=null,master=null,verb=null,timer=0,next=0,step=0,on=false;
const E=60/104/4,f=n=>440*Math.pow(2,(n-69)/12);
const CH=[{r:38,c:[62,66,69,73]},{r:43,c:[62,67,71,74]},{r:35,c:[62,66,71,73]},{r:33,c:[61,64,69,76]}];
const PL=[0,2,3,1,2,0,3,2,1,3,2,0,3,1,2,3];
const TUNE=[[78,0,3],[76,3,1],[74,4,4],[81,8,3],[78,11,1],[76,12,4],[79,16,3],[78,19,1],[74,20,4],[71,24,6],[74,30,2],[73,32,3],[74,35,1],[78,36,4],[76,40,3],[74,43,1],[73,44,4],[69,48,6],[71,54,2],[73,56,4],[76,60,4]];
const TAB='D.nT.kD.n.kT.nkD'; /* D: deep, T: ring, n/k: light taps */
function initAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 ctx=new AC();master=ctx.createGain();master.gain.value=0;
 const c=ctx.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=3;master.connect(c).connect(ctx.destination);
 verb=ctx.createConvolver();const n=ctx.sampleRate*2.2,ir=ctx.createBuffer(2,n,ctx.sampleRate);
 for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
 verb.buffer=ir;const g=ctx.createGain();g.gain.value=.22;verb.connect(g).connect(master);return true;
}
function tone(type,f0,f1,t,d,v,wet,cut){const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d*.5);
 l.type='lowpass';l.frequency.setValueAtTime(cut||6000,t);if(cut)l.frequency.exponentialRampToValueAtTime(cut*.3,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(l).connect(g);g.connect(master);if(wet)g.connect(verb);o.start(t);o.stop(t+d+.02)}
function pad(c,t,d){c.forEach(n=>[-8,8].forEach(x=>{const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=f(n);o.detune.value=x;l.type='lowpass';l.frequency.value=900;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.006,t+.6);g.gain.setValueAtTime(.006,t+d-.2);g.gain.linearRampToValueAtTime(0,t+d+.4);o.connect(l).connect(g);g.connect(master);g.connect(verb);o.start(t);o.stop(t+d+.5)}))}
function play(st,t){
 const b=st%16,bar=(st>>4)%4,L=st>>6,ch=CH[bar];
 if(b===0)pad(ch.c,t,E*16);
 tone('triangle',f(ch.c[PL[b]]+12),f(ch.c[PL[b]]+12),t,.34,b%4?.028:.042,true,5200);
 if(L>0){const k=TAB[b];if(k==='D')tone('sine',150,62,t,.34,.3);if(k==='T')tone('sine',392,372,t,.2,.085,true);if(k==='n'||k==='k')tone('triangle',k==='n'?760:540,k==='n'?700:420,t,.05,.045);
  if(b%8===0)tone('sawtooth',f(ch.r),f(ch.r),t,E*5,.13,false,480);if(b===14)tone('sawtooth',f(ch.r+7),f(ch.r+7),t,E*2,.09,false,480)}
 if(L>1&&L%4!==3){const m=TUNE.find(x=>x[1]===st%64);if(m){tone('sawtooth',f(m[0]),f(m[0]),t,m[2]*E+.5,.026,true,2600);tone('triangle',f(m[0]+12),f(m[0]+12),t,m[2]*E+.3,.014,true)}}
}
const tick=()=>{while(next<ctx.currentTime+.25){play(step,next);next+=E;step++}};
function setLevel(){if(ctx&&on){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(ducked?.07:.8,ctx.currentTime,ducked?.2:.7)}}
async function toggleMusic(){
 if(!ctx&&!initAudio())return;on=!on;mus.forEach(m=>m.checked=on);
 if(on){await ctx.resume();next=ctx.currentTime+.08;if(!timer)timer=setInterval(tick,60);setLevel()}
 else{master.gain.setTargetAtTime(0,ctx.currentTime,.3);setTimeout(()=>{if(!on){clearInterval(timer);timer=0}},1200)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();if(ctx&&on)document.hidden?ctx.suspend():ctx.resume()});
/* short sounds: the horn, and the chime when a fresh battery clicks in */
async function fx(kind){
 if(!ctx&&!initAudio())return;await ctx.resume();const t=ctx.currentTime+.02,g=ctx.createGain();g.gain.value=.5;g.connect(ctx.destination);
 const note=(ty,fr,a,d,v)=>{const o=ctx.createOscillator(),e=ctx.createGain(),l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;o.type=ty;o.frequency.value=fr;e.gain.setValueAtTime(0,t+a);e.gain.linearRampToValueAtTime(v,t+a+.01);e.gain.setValueAtTime(v,t+a+d-.03);e.gain.linearRampToValueAtTime(0,t+a+d);o.connect(l).connect(e).connect(g);o.start(t+a);o.stop(t+a+d+.02)};
 if(kind==='horn')[[0,.12],[.18,.3]].forEach(([a,d])=>{note('square',415,a,d,.11);note('square',523,a,d,.09)});
 else [[587,0],[740,.09],[880,.18],[1175,.27]].forEach(([fr,a])=>note('triangle',fr,a,.16,.16));
}
$('clean').addEventListener('click',e=>{const c=document.body.classList.toggle('clean');e.currentTarget.setAttribute('aria-pressed',c)});

/* ---------- scrolling is driving: a room is a parked stop, the empty stretch after it is the road to the next ---------- */
const segs=[];
rooms.forEach((r,i)=>{segs.push({el:r,i,road:false});if(i<rooms.length-1){const w=document.createElement('div');w.className='drive';w.setAttribute('aria-hidden','true');r.after(w);segs.push({el:w,i,road:true})}});
function progress(){
 const y=scrollY,H=innerHeight,max=document.documentElement.scrollHeight-H;
 const st=segs.map((g,k)=>k===0?0:Math.min(max,Math.max(0,g.el.getBoundingClientRect().top+y-H*(g.road?.4:.72))));
 st.push(Math.max(st[st.length-1]+1,max));
 let k=0;for(let j=0;j<segs.length;j++)if(y>=st[j])k=j;
 const x=Math.min(1,Math.max(0,(y-st[k])/Math.max(1,st[k+1]-st[k]))),g=segs[k];
 return {i:g.i,k,f:x,road:g.road,pos:g.i+(g.road?x*x*(3-2*x):0)};
}
let lastSeg=-1,lastPart=-1;const at={};
const partAt=i=>{const L=parts[i];if(!L)return 0;const lim=innerHeight*(innerWidth<1001?.72:.6);let k=0;L.forEach((e,j)=>{if(e.getBoundingClientRect().top<lim)k=j});return k};
const left=p=>!p.road&&parts[p.i]&&partAt(p.i)<parts[p.i].length-1;
function hud(p){
 const pk=p.road?-1-p.i:p.i*10+partAt(p.i);
 if(pk!==lastPart){lastPart=pk;if(!p.road&&parts[p.i]){at[p.i]=pk%10;world&&world.show(p.i,pk%10);if(p.i===lastRoom)sayStop()}
  $('nextT').textContent=p.i>=rooms.length-1?'Ride again':left(p)?(p.i===3?'Next venture':'Next reason'):'Next stop';
  $('where').textContent=p.road?'Next: '+rooms[p.i+1].dataset.name:rooms[p.i].dataset.name+(parts[p.i]?`, ${pk%10+1} of ${parts[p.i].length}`:'')}
 if(p.k===lastSeg)return;lastSeg=p.k;
 if(!p.road&&p.i!==lastRoom){lastRoom=p.i;sayStop()}
 navA.forEach((a,j)=>a.classList.toggle('on',j===(p.road?p.i+1:p.i)));
 const a=navA[p.road?p.i+1:p.i],bx=$('nav');if(bx.scrollWidth>bx.clientWidth)bx.scrollTo({left:a.offsetLeft-bx.offsetLeft-bx.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'});
}
/* the battery gauge: the world reports the charge, and each finished swap */
let shown=-1,swaps=0;
function charge(v){const n=Math.round(v);if(n===shown)return;shown=n;$('soc').style.width=n+'%';$('soc').className=n<30?'low':'';$('socT').textContent=n+'%'}
function swapped(){swaps++;$('swaps').textContent=swaps+(swaps===1?' swap so far':' swaps so far');if(on)fx('swap')}
const bub=$('bubble');let bubKey='';
function bubble(o){
 if(!o){bub.classList.remove('on');return}
 if(o.name+o.text!==bubKey){bubKey=o.name+o.text;$('bWho').textContent=o.name;$('bText').textContent=o.text}
 bub.classList.add('on');const w=bub.offsetWidth,h=bub.offsetHeight,side=innerWidth>1000&&!document.body.classList.contains('clean')?innerWidth*.024+400:10,x=Math.min(innerWidth-w/2-10,Math.max(side+w/2,o.x));
 bub.style.transform=`translate(${Math.round(x-w/2)}px,${Math.round(Math.max(96,o.y-h-12))}px)`;
}

let world=null;
if(window.THREE&&window.buildWorld){try{world=window.buildWorld({canvas:$('world'),still,rooms,progress,hud,charge,swapped,bubble,board,dps,stories:STORIES,onHorn:()=>fx('horn')})}catch(e){console.error(e)}}
if(!world){addEventListener('scroll',()=>hud(progress()),{passive:true});hud(progress())}
window.__world=world;
openGuide();
}
