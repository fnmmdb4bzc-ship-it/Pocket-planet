/* ---------- friends, online saving (Supabase) ---------- */
const SBURL='https://vtmiruevfbdqbcflbtrl.supabase.co',SBKEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0bWlydWV2ZmJkcWJjZmxidHJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4NDU3ODYsImV4cCI6MjEwODQyMTc4Nn0.AVyzviftsEpM1z6QbMYKuvdyZuxqAPrb0ghq6gWl3GI';
let SB=null,me=null,prof=null,pubSig='';const FR={list:[],gifts:[],visit:null,board:'catch',loaded:0,busy:false,err:'',otp:''};
try{SB=window.supabase?.createClient(SBURL,SBKEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})||null}catch(e){SB=null}
const say=(e,d='Something went wrong. Check your connection')=>toast(String(e?.message||d).slice(0,100));
const UID=/^[0-9a-f-]{36}$/;
const GN={catch:'Snack Shower',echo:'Groovy Echo',pairs:'Lookalikes',pop:'Bubble Pop',shell:'Where Is It?',hop:'Hop Along',blocks:'Block Drop',maze:'Snack Maze',jump:'Leap Land',dots:'Dot Links',whack:'Peek a Boo',stack:'Stack Up',slice:'Snack Slice',odd:'Odd One Out',fly:'Flutter',tidy:'Tidy Up',fit:'Block Fit',match:'Snack Swap',merge:'Snack Merge',spot:'Spot It'};
const cleanP=p=>({id:UID.test(p.user_id)?p.user_id:'',name:String(p.name||'Friend').slice(0,20),lvl:N(p.planet?.lvl,0,0,LV.length-1)|0,stars:N(p.planet?.stars,0,0,999)|0,
  res:(Array.isArray(p.planet?.res)?p.planet.res:[]).slice(-60).map(r=>({id:String(r?.id).replace(/\W/g,'').slice(0,40),n:String(r?.n||'Pet').slice(0,14),g:normG(r?.g),gen:N(r?.gen,1,1,999)|0})),best:p.best&&typeof p.best==='object'?p.best:{}});
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const started=s=>s&&(s.care.length||s.home.length||s.away.length||s.stars.length);

async function push(){if(!S||!SB||!me)return;if(pushing){again=true;return}pushing=true;
  try{const {error}=await SB.from('pp_saves').upsert({user_id:me.id,state:S,saved_at:S.savedAt,updated_at:new Date().toISOString()});if(error)throw error;status='Saved online to your account';await pubProfile()}
  catch(e){status='Saved on this phone. The online copy will try again.';clearTimeout(pt);pt=setTimeout(push,20000)}
  pushing=false;if(again){again=false;push()}}
async function pull(){const {data,error}=await SB.from('pp_saves').select('state,saved_at').eq('user_id',me.id).maybeSingle();if(error)throw error;return data?norm(data.state):null}
async function pubProfile(){if(!me||!prof)return;const planet={lvl:level(),stars:S.stars.length,res:S.home.slice(-60).map(p=>({id:p.id,n:p.n,g:p.g,gen:p.gen}))},best=S.best,k=JSON.stringify([planet,best]);if(k===pubSig)return;
  const {error}=await SB.from('pp_profiles').update({planet,best,updated_at:new Date().toISOString()}).eq('user_id',me.id);if(!error)pubSig=k}
function merge(c){
  if(c&&started(S)&&started(c)&&c.id!==S.id&&S.replaces!==c.id)return pickGame(c);
  const w=!c?S:!started(S)?c:c.id===S.id?(c.savedAt>S.savedAt?c:S):S;
  if(w!==S){S=w;sig='';cur=0;saveLocal();catchUp();render()}
  if(!c||S.savedAt>c.savedAt||S.id!==c.id)push();else status='Saved online to your account'}
function pickGame(c){const d=s=>`${s.care.length+s.home.length} pets, ${s.coins} coins, planet level ${N(s.lvl)|0}`;
  sheet('Two games found',`<p>This phone has a game, and your account has a different one saved online. Which one do you want to keep playing?</p>
  <div class="card"><b>This phone</b><p class="mute">${d(S)}</p></div><div class="card"><b>Saved online</b><p class="mute">${d(c)}</p></div>
  <div class="row"><button class="btn" data-a="keepphone">Keep this phone's game</button><button class="btn alt" data-a="keeponline">Use the online game</button></div><p class="mute">The one you don't choose is replaced.</p>`);FR.other=c}
async function sync(){if(!me||!SB)return;try{merge(await pull())}catch(e){status='Saved on this phone. The online copy will try again.'}}
async function ensureProfile(){let {data,error}=await SB.from('pp_profiles').select('user_id,name,code').eq('user_id',me.id).maybeSingle();if(error)throw error;
  if(!data){const n=String(me.user_metadata?.full_name||me.user_metadata?.name||'').split(' ')[0]||String(me.email||'Player').split('@')[0];const r=await SB.from('pp_profiles').insert({user_id:me.id,name:n.slice(0,20)||'Player'}).select('user_id,name,code').maybeSingle();if(r.error)throw r.error;data=r.data}
  prof={name:String(data.name).slice(0,20),code:String(data.code).replace(/\W/g,'').slice(0,6)}}
async function afterSignIn(){status='Checking your online game';sig='';render();
  try{await ensureProfile();merge(await pull());await addPending();await loadFriends()}catch(e){status='Could not reach your online game. It will try again.';FR.err='Could not reach the friends server. Check your connection.'}sig='';render()}
async function authInit(){if(!SB)return;try{const r=await wait(SB.auth.getSession(),8000);me=r?.data?.session?.user||null}catch(e){me=null}
  SB.auth.onAuthStateChange((ev,ses)=>{const was=me?.id;me=ses?.user||null;if(me&&me.id!==was&&on)afterSignIn();if(!me&&was){prof=null;FR.list=[];FR.gifts=[];FR.loaded=0;sig='';render()}})}
async function loadGifts(){if(!me)return;const r=await SB.from('pp_gifts').select('id,from_id,kind,amount,item,genes,note').eq('to_id',me.id);if(!r.error){FR.gifts=r.data||[];dot()}}
async function loadFriends(){if(!me||FR.busy)return;FR.busy=true;FR.err='';
  try{const f=await SB.from('pp_friends').select('friend_id').eq('user_id',me.id);if(f.error)throw f.error;const ids=(f.data||[]).map(x=>x.friend_id).filter(x=>UID.test(x));let ps=[];
    if(ids.length){const r=await SB.from('pp_profiles').select('user_id,name,planet,best').in('user_id',ids);if(r.error)throw r.error;ps=r.data||[]}
    FR.list=ps.map(cleanP).filter(p=>p.id).sort((a,b)=>a.name.localeCompare(b.name));await loadGifts();FR.loaded=Date.now()}catch(e){FR.err='Could not load your friends. Check your connection.'}
  FR.busy=false;sig='';render()}
async function addFriend(c){try{const {data,error}=await SB.rpc('pp_add_friend',{c});if(error)throw error;tone(YAY);toast('You and '+String(data).slice(0,20)+' are friends now');FR.loaded=0;await loadFriends()}catch(e){tone(NO);say(e)}}
async function addPending(){let c=null;try{c=localStorage.getItem('pp-add');localStorage.removeItem('pp-add')}catch(e){}if(c&&/^[A-Z0-9]{6}$/.test(c)&&c!==prof?.code)await addFriend(c)}
function dot(){$('#tabs [data-a="tab:friends"]')?.classList.toggle('dot',FR.gifts.length>0)}
const fname=id=>FR.list.find(f=>f.id===id)?.name||'A friend';

function planetSvg(home,stars,l){const R=100,cx=195,cy=190;let g='';
/*PLANET_BODY*/
  return `${st}<g transform="translate(${cx} ${cy})"><g id="spin" transform="rotate(${spin})">${g}</g></g>`}

function board(){const k=FR.board,low=k==='pairs';const rows=[{name:(prof?.name||'You')+' (you)',v:S.best[k]|0,me:1},...FR.list.map(f=>({name:f.name,v:N(f.best?.[k],0,0,1e6)|0}))].filter(r=>r.v>0).sort((a,b)=>low?a.v-b.v:b.v-a.v);
  return `<div class="chips">${Object.keys(GN).map(x=>`<button class="${x===k?'on':''}" data-a="board:${x}">${GN[x]}</button>`).join('')}</div>
  ${rows.length?`<div class="card rank">${rows.map((r,i)=>`<div class="${r.me?'me':''}"><span>${i+1}</span><span>${esc(r.name)}</span><span>${r.v}${low?' turns':''}</span></div>`).join('')}</div>`:'<p class="mute">Nobody has played this one yet.</p>'}
  <p class="mute">${low?'Fewest turns wins.':'Highest score wins.'} Scores update when each player's game saves online.</p>`}
function vFriends(){
  const back=!started(S)?'<button class="btn alt" data-a="tab:home">Back to choosing an egg</button>':'';
  if(!SB)return `<div class="page"><h2>Friends</h2><p>Playing with friends needs the internet. Check your signal, then close and open the app again.</p>${back}</div>`;
  if(!me)return `<div class="page"><h2>Play with friends</h2><p>Sign in to save your pets online, visit your friends' planets, send gifts, have playdates and compare scores.</p>
    <button class="btn" data-a="google">Sign in with Google</button>
    <details class="card"><summary><b>Use an email code instead</b></summary>${FR.otp?`<form data-f="otp2" style="display:grid;gap:10px;margin-top:10px"><p>We sent a code to ${esc(FR.otp)}. It can take a minute.</p><label class="fld">Code from the email<input type="text" id="oc" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label><button class="btn">Sign in</button><button type="button" class="btn alt" data-a="otpreset">Use a different email</button></form>`:`<form data-f="otp1" style="display:grid;gap:10px;margin-top:10px"><label class="fld">Your email<input type="text" id="oe" inputmode="email" autocomplete="email"></label><button class="btn">Email me a code</button></form>`}</details>
    <p class="mute">Your pets on this phone come with you when you sign in.</p>${back}</div>`;
  if(FR.visit)return vVisit();
  if(!FR.loaded&&!FR.busy&&!FR.err)setTimeout(loadFriends,0);
  const n=FR.gifts.length;
  return `<div class="page"><h2>Friends</h2>
  ${n?`<button class="btn" data-a="opengifts">Open ${n} ${n===1?'gift':'gifts'} from friends</button>`:''}
  <div class="card codebox"><p class="mute">Your friend code</p><p class="d code">${esc(prof?.code||'Loading')}</p><button class="btn" data-a="invite">Invite a friend</button></div>
  <form data-f="addf" class="row"><label class="fld">Add a friend with their code<input type="text" id="fc" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="btn alt" style="align-self:flex-end">Add</button></form>
  <h3>Your friends</h3>${FR.err?`<div class="card"><p>${esc(FR.err)}</p><button class="btn alt" data-a="reloadf">Try again</button></div>`:''}
  ${FR.list.length?FR.list.map(f=>`<div class="card frow"><div class="fpic">${svg(creature(f.res[f.res.length-1]?.g||{b:0,t:0,c:0,e:1,m:1},4,'happy'))}</div><div><b>${esc(f.name)}</b><p class="mute">Level ${f.lvl}, ${f.res.length} ${f.res.length===1?'resident':'residents'}</p></div><div class="row"><button class="btn alt" data-a="visit:${f.id}">Visit</button><button class="btn" data-a="giftto:${f.id}">Gift</button></div></div>`).join(''):FR.busy?'<p class="mute">Loading your friends</p>':'<p class="mute">No friends yet. Tap Invite a friend and send them the link, or type their code above.</p>'}
  <h3>Scoreboard</h3>${board()}
  <h3>You</h3><form data-f="pname" class="row"><label class="fld">The name friends see<input type="text" id="pn" maxlength="20" value="${esc(prof?.name||'')}" autocomplete="off"></label><button class="btn alt" style="align-self:flex-end">Save</button></form>
  <p class="mute">${esc(status)}</p><button class="btn alt" data-a="signout">Sign out</button></div>`}
function vVisit(){const f=FR.list.find(x=>x.id===FR.visit);if(!f){FR.visit=null;return vFriends()}
  return `<div class="page"><div class="row"><button class="btn alt" data-a="unvisit">Back</button><h2 style="flex:1">${esc(f.name)}'s planet</h2></div>
  <div id="globe"><svg viewBox="0 0 390 360">${planetSvg(f.res,Array.from({length:Math.min(12,f.stars)},()=>({id:'',n:''})),f.lvl)}</svg><div class="cap"><h2>Level ${f.lvl}</h2><span>${f.res.length} ${f.res.length===1?'resident':'residents'}</span></div></div>
  <p class="mute">Tap one of ${esc(f.name)}'s residents to have a playdate. You both get a mixed egg.</p>
  <button class="btn" data-a="giftto:${f.id}">Send ${esc(f.name)} a gift</button>
  ${f.res.length?`<div class="grid">${f.res.slice().reverse().map(p=>`<button class="tile" data-a="date:${f.id}:${p.id}">${svg(creature(p.g,4,'happy'))}${esc(p.n)}<small>Gen ${p.gen}</small></button>`).join('')}</div>`:'<div class="card"><p>Nobody lives on this planet yet.</p></div>'}</div>`}

Object.assign(A,{
async google(){if(!SB)return;saveLocal();const {error}=await SB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)say(error)},
otpreset(){FR.otp=''},
async signout(){await push();await SB?.auth.signOut();me=null;prof=null;FR.list=[];FR.gifts=[];FR.loaded=0;status='Saved on this phone only';sig='';dot();render();toast('Signed out. Your pets are still on this phone')},
keepphone(){S.replaces=FR.other?.id||'';FR.other=null;save();shut();push();toast('Keeping this phone\'s game')},
keeponline(){const c=FR.other;FR.other=null;if(c){S=c;sig='';cur=0;news=[];saveLocal();catchUp()}shut();toast('Your online game is here')},
reloadf(){FR.err='';loadFriends()},
board(k){if(GN[k])FR.board=k},
visit(id){if(UID.test(id)){FR.visit=id;spin=0}},unvisit(){FR.visit=null},
async invite(){if(!prof?.code)return;const url=location.origin+location.pathname+'#add-'+prof.code,text='Come and play Pocket Planet with me! My friend code is '+prof.code+'.';
  try{if(navigator.share){await navigator.share({title:'Pocket Planet',text,url});return}}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);toast('Invite copied. Paste it into WhatsApp')}catch(e){sheet('Your invite',`<p>Copy this and send it to a friend.</p><textarea rows="4" readonly>${esc(text+' '+url)}</textarea>`)}},
giftto(id){const f=FR.list.find(x=>x.id===id);if(!f)return;const foods=FOOD.map((x,i)=>i&&S.food[i]?`<button class="tile" data-a="send:${id}:food:${i}">${foodSvg(i,48)}${x.n}<small>You have ${S.food[i]}</small></button>`:'').join('');
  sheet('A gift for '+esc(f.name),`<h3>Coins</h3><div class="row">${[10,25,50].map(n=>`<button class="btn alt" data-a="send:${id}:coins:${n}" ${S.coins<n?'disabled':''}>${n} coins</button>`).join('')}</div>
  <h3>Food from your pantry</h3>${foods?`<div class="grid">${foods}</div>`:'<p class="mute">Your pantry is empty. Buy food in the shop first.</p>'}
  <h3>Something for their room</h3><p class="mute">You pay the shop price and it arrives in their shop, ready to put on show.</p><div class="grid">${DEC.map((d,i)=>`<button class="tile" data-a="send:${id}:decor:${i}" ${S.coins<d.c?'disabled':''}>${decIcon(i)}${d.n}<span class="price">${d.c} coins</span></button>`).join('')}</div>`)},
async send(v){const [to,kind,x]=v.split(':'),n=+x,f=FR.list.find(q=>q.id===to);if(!f||!me)return;const row={to_id:to,kind,amount:1,item:null,note:(prof?.name||'A friend').slice(0,20)};let undo=()=>{};
  if(kind==='coins'){if(![10,25,50].includes(n)||!spend(n))return;row.amount=n;undo=()=>S.coins+=n}
  else if(kind==='food'){if(!FOOD[n]||!S.food[n])return;S.food[n]--;row.item=n;undo=()=>S.food[n]++}
  else if(kind==='decor'){if(!DEC[n]||!spend(DEC[n].c))return;row.item=n;undo=()=>S.coins+=DEC[n].c}else return;
  save();shut();render();const {error}=await SB.from('pp_gifts').insert(row);if(error){undo();save();render();tone(NO);say(error,'The gift did not send. Check your connection')}else{tone(YAY);toast('Your gift is on its way to '+f.name)}},
async opengifts(){if(!me)return;await loadGifts();const room=MAXCARE-S.care.length;let eggs=0;const ids=FR.gifts.filter(g=>g.kind!=='egg'||eggs++<room).map(g=>g.id);if(!ids.length)return toast(FR.gifts.length?'Make room in your house to open the eggs':'No gifts right now');
  const {data,error}=await SB.rpc('pp_claim',{ids});if(error)return say(error);const got=[];
  for(const g of data||[]){const from=String(g.note||fname(g.from_id)).slice(0,20),a=N(g.amount,1,1,200)|0,i=N(g.item,0,0,40)|0;
    if(g.kind==='coins'){S.coins+=a;got.push(['<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="#f7c440" stroke="#dfa31f" stroke-width="5"/></svg>',`${esc(from)} sent you ${a} coins`])}
    if(g.kind==='food'&&FOOD[i]){S.food[i]=(S.food[i]||0)+a;got.push([foodSvg(i,48),`${esc(from)} sent you ${FOOD[i].n.toLowerCase()}`])}
    if(g.kind==='decor'&&DEC[i]){if(S.dec[i]){S.coins+=DEC[i].c;got.push([decIcon(i),`${esc(from)} sent a ${DEC[i].n.toLowerCase()}. You already had one, so you got ${DEC[i].c} coins`])}else{S.dec[i]=1;got.push([decIcon(i),`${esc(from)} sent a ${DEC[i].n.toLowerCase()}. Find it in the shop to put it on show`])}}
    if(g.kind==='egg'&&g.genes){const par=(Array.isArray(g.genes.par)?g.genes.par:[]).slice(0,2).map(x=>({id:String(x?.id).replace(/\W/g,'').slice(0,40),n:String(x?.n).slice(0,14)}));const p=mkPet(normG(g.genes.g),par,N(g.genes.gen,2,1,999)|0);S.care.push(p);got.push([svg(eggArt(famOf(p.g),p.g.c)),`${esc(from)} had a playdate with you. ${par.length===2?esc(par[0].n)+' and '+esc(par[1].n)+' made an egg':'Here is an egg'}`])}}
  FR.gifts=FR.gifts.filter(g=>!ids.includes(g.id));dot();save();tone(YAY);
  sheet('Gifts from friends',got.map(([pic,t])=>`<div class="card row"><div style="width:52px">${pic}</div><p style="flex:1">${t}.</p></div>`).join('')+(FR.gifts.length?'<p class="mute">Some eggs are still waiting. Make room in your house, then open them.</p>':''))},
date(v){const [fid,pid]=v.split(':'),f=FR.list.find(x=>x.id===fid),q=f?.res.find(x=>x.id===pid);if(!q)return;const now=Date.now(),mine=adults().filter(p=>!(p.rest>now)),full=S.care.length>=MAXCARE;
  sheet('Playdate with '+esc(q.n),`<div class="pair"><div class="slot">${svg(creature(q.g,4,'happy'))}${esc(q.n)}</div><div>${HEART}</div><div class="slot">Pick one of yours</div></div>
  <p class="mute">You and ${esc(f.name)} each get an egg that mixes the two pets. Your pet rests for 4 hours afterwards.</p>
  ${S.paused?'<p><b>Time is paused.</b> Start it again in Settings first.</p>':full?'<p><b>Your house is full.</b> Move a grown pet to the planet first.</p>':''}
  ${mine.length?`<div class="grid">${mine.map(p=>`<button class="tile" data-a="mate:${fid}:${pid}:${p.id}" ${full||S.paused?'disabled':''}>${art(p,'happy')}${esc(p.n)}</button>`).join('')}</div>`:'<p>You need a grown pet that is not resting.</p>'}`)},
async mate(v){const [fid,pid,mid]=v.split(':'),f=FR.list.find(x=>x.id===fid),q=f?.res.find(x=>x.id===pid),p=find(mid);if(!q||!p||p.st!==4||S.paused||S.care.length>=MAXCARE||p.rest>Date.now())return;
  p.rest=Date.now()+4*H;const gen=Math.max(p.gen,q.gen)+1,e=mkPet(mix(p.g,q.g),[{id:p.id,n:p.n},{id:q.id,n:q.n}],gen);S.care.push(e);S.made++;cur=S.care.length-1;FR.visit=null;tab='home';save();shut();tone([523,659,784,1047]);toast(p.n+' and '+q.n+' made an egg');
  const {error}=await SB.from('pp_gifts').insert({to_id:fid,kind:'egg',amount:1,genes:{g:mix(p.g,q.g),par:[{id:q.id,n:q.n},{id:p.id,n:p.n}],gen},note:(prof?.name||'A friend').slice(0,20)});if(error)say(error,'Your egg is here, but the one for your friend did not send')}
});
document.addEventListener('submit',async e=>{const f=e.target.dataset.f;if(!SB)return;
  if(f==='addf'){const c=$('#fc').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(c))return toast('A friend code is 6 letters and numbers');$('#fc').value='';addFriend(c)}
  if(f==='pname'&&me){const n=$('#pn').value.trim().slice(0,20);if(!n)return;const {error}=await SB.from('pp_profiles').update({name:n}).eq('user_id',me.id);if(error)return say(error);prof.name=n;toast('Name saved');sig='';render()}
  if(f==='otp1'){const m=$('#oe').value.trim();if(!/^\S+@\S+\.\S+$/.test(m))return toast('Check the email address');const {error}=await SB.auth.signInWithOtp({email:m,options:{shouldCreateUser:true,emailRedirectTo:location.origin+location.pathname}});if(error)return say(error);FR.otp=m;sig='';render()}
  if(f==='otp2'){const t=$('#oc').value.trim();const {error}=await SB.auth.verifyOtp({email:FR.otp,token:t,type:'email'});if(error)return say(error,'That code did not work');FR.otp=''}});
setInterval(()=>{if(me&&!document.hidden)loadGifts()},60000);

