import re
s=open('/home/claude/game/index.html').read()
soc=open('/home/claude/t/social.js').read()
def r(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(s.count(a),a[:90]);s=s.replace(a,b)
# installable app
r('<meta name="apple-mobile-web-app-capable" content="yes">','<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Pocket Planet"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">')
r('play fifteen mini games for coins, shop,','play fifteen mini games for coins, shop, visit friends\' planets, swap gifts,')
# css
r("#tabs{display:grid;grid-template-columns:repeat(5,1fr);","#tabs{display:grid;grid-template-columns:repeat(6,1fr);")
r("#tabs button[aria-current=page]","#tabs button.dot{position:relative}#tabs button.dot::after{content:'';position:absolute;top:5px;right:18%;width:11px;height:11px;border-radius:50%;background:#d42a4c;border:2px solid var(--shell)}\n.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{background:var(--card);border-radius:99px;min-height:40px;padding:6px 14px;font-weight:800;font-size:14px}.chips button.on{background:var(--ink);color:#fff}\n.rank{display:grid;gap:4px}.rank div{display:grid;grid-template-columns:2em 1fr auto;gap:8px;padding:6px 2px;border-bottom:1px solid var(--line)}.rank div:last-child{border:0}.rank .me{font-weight:800}.rank span:last-child{white-space:nowrap}\n.codebox{text-align:center;display:grid;gap:8px;justify-items:center}.code{font-size:40px;letter-spacing:.12em}\n.frow{display:grid;grid-template-columns:64px 1fr;gap:4px 12px;align-items:center}.frow .row{grid-column:1/-1}.frow .row .btn{flex:1}\ndetails summary{cursor:pointer;min-height:30px}\n#tabs button[aria-current=page]")
r("#tabs button{background:none;color:#cfe3d2;padding:7px 0 5px;border-radius:14px;font-size:13px;","#tabs button{background:none;color:#cfe3d2;padding:7px 0 5px;border-radius:14px;font-size:12px;")
# tabs and icons
r("const T=[['home','Home'],['play','Play'],['planet','Planet'],['nest','Nest'],['shop','Shop']];","const T=[['home','Home'],['play','Play'],['planet','Planet'],['nest','Nest'],['shop','Shop'],['friends','Friends']];")
r("shop:'<path d=\"M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2\"/>'","shop:'<path d=\"M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2\"/>',friends:'<circle cx=\"9\" cy=\"9\" r=\"3.500\"/><circle cx=\"17\" cy=\"10\" r=\"2.700\"/><path d=\"M3 19c0 -3.500 3 -5.500 6 -5.500s6 2 6 5.500M15 14.500c3 -.500 6 1 6 4.500\"/>'")
r("$('#tabs').innerHTML=th;$('#tabs').dataset.t=tab}","$('#tabs').innerHTML=th;$('#tabs').dataset.t=tab;dot()}")
r("const h=!started?vStart():{home:vHome,play:vPlay,planet:vPlanet,nest:vNest,shop:vShop}[tab]();","const h=!started&&tab!=='friends'?vStart():{home:vHome,play:vPlay,planet:vPlanet,nest:vNest,shop:vShop,friends:vFriends}[tab]();")
r("tab(t){ARR=false;if(game){game.stop();game=null}tab=t;render()},","tab(t){ARR=false;if(game){game.stop();game=null}if(t==='friends'){FR.visit=null;if(me&&Date.now()-FR.loaded>20000)loadFriends()}tab=t;render()},")
r("if(tab==='planet'&&!drag&&!open()","if((tab==='planet'||tab==='friends'&&FR.visit)&&!drag&&!open()")
r("if(p)setTimeout(()=>petSheet(find(p.dataset.pid)),0);","if(p)setTimeout(()=>tab==='friends'&&FR.visit?A.date(FR.visit+':'+p.dataset.pid):petSheet(find(p.dataset.pid)),0);")
r("const vStart=()=>`<div class=\"page\"><h2 style=\"font-size:32px\">Pick your first egg</h2><p>Three neighbourhoods, three kinds of creature. You can collect the others later.</p>","const vStart=()=>`<div class=\"page\"><h2 style=\"font-size:32px\">Pick your first egg</h2><p>Three neighbourhoods, three kinds of creature. You can collect the others later.</p>${SB&&!me?'<button class=\"btn alt\" data-a=\"tab:friends\">Already playing? Sign in</button>':''}")
# planet drawing shared with friend visits
i=s.index("function vPlanet(){");body=s[s.index("let g='';",i)+len("let g='';"):s.index("const gift=Math.floor(S.gift);",i)]
body=body.replace('S.home','home').replace('S.stars','stars')
assert 'S.' not in body,body
soc=soc.replace('/*PLANET_BODY*/',body)
# replace the saving functions
a=s.index("async function push(){");b=s.index("/* ---------- time ---------- */")
keep="const choose=(a,c)=>!c?a:!a?c:a.id===c.id?(c.savedAt>a.savedAt?c:a):a.replaces===c.id?a:c;\n"
s=s[:a]+keep+s[b:]
# start up
a=s.index("async function start(d){");b=s.index("document.addEventListener('visibilitychange'")
s=s[:a]+"""async function start(){S=readLocal()||blank();const h=location.hash.match(/^#add-([A-Za-z0-9]{6})$/);if(h){try{localStorage.setItem('pp-add',h[1].toUpperCase())}catch(e){}history.replaceState(null,'',location.pathname);if(!started(S))tab='friends'}
  await authInit();begin();if(me)afterSignIn();else{status='Saved on this phone only. Sign in on the Friends tab to save online.';if(localStorage.getItem('pp-add')){tab='friends';sig='';render()}}}
"""+s[b:]
r("/* ---------- start ---------- */",soc+"/* ---------- start ---------- */")
r("window.claude?.hot?.snapshot?.(()=>({S}));","if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});\ntry{navigator.storage?.persist?.()}catch(e){}")
r("if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);","start();")
r("<script>\n{\nconst $=","<script src=\"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js\"></script>\n<script>\n{\nconst $=")
open('/home/claude/net/index.html','w').write(s)
print('built',len(s))
