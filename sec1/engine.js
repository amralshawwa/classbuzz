/* El-Moasser 1st Secondary · shared engine for every unit page (data in window.U) */
(function(){'use strict';
var U=window.U,KEY='cbm-'+U.key,$=function(s,r){return (r||document).querySelector(s)},esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var ST={ans:{},mk:{},kn:{}};try{ST=Object.assign(ST,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
document.documentElement.style.setProperty('--c',U.c||'#0e5e6f');document.documentElement.style.setProperty('--a',U.a||'#d6336c');
var L='abcde';
/* ---------- sound + speech ---------- */
var AC=null;function tone(ok){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var t=AC.currentTime,n=ok?[[660,0],[880,.11],[1175,.22]]:[[220,0],[175,.16]];
  n.forEach(function(p){var o=AC.createOscillator(),g=AC.createGain();o.type=ok?'sine':'square';o.frequency.value=p[0];g.gain.setValueAtTime(0.0001,t+p[1]);g.gain.exponentialRampToValueAtTime(ok?.22:.08,t+p[1]+.02);g.gain.exponentialRampToValueAtTime(0.0001,t+p[1]+(ok?.28:.3));o.connect(g);g.connect(AC.destination);o.start(t+p[1]);o.stop(t+p[1]+.32)})}catch(e){}}
var VOICE=null;function pickV(){try{var v=speechSynthesis.getVoices();VOICE=v.find(function(x){return /en-GB/i.test(x.lang)})||v.find(function(x){return /^en/i.test(x.lang)})||null}catch(e){}}
try{pickV();speechSynthesis.onvoiceschanged=pickV}catch(e){}
function say(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/\.{3,}|…/g,' blank '));u.lang='en-GB';if(VOICE)u.voice=VOICE;u.rate=.92;speechSynthesis.speak(u)}catch(e){}}
function spk(t){return '<button class="spk" data-say="'+esc(t)+'" aria-label="Listen" title="Listen">🔊</button>'}
function toast(m){var o=$('.toast');if(o)o.remove();var d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
function confetti(){var c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);var x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,P=[];
  for(var i=0;i<120;i++)P.push({x:W/2,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*6+3,c:['#16a34a','#f59e0b',U.c,U.a,'#3b82f6'][i%5],a:Math.random()*6});
  var f=0;(function loop(){x.clearRect(0,0,W,H);P.forEach(function(p){p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});if(++f<110)requestAnimationFrame(loop);else c.remove()})()}
/* ---------- ClassBuzz link + reports (same channel as the G10 pages) ---------- */
var LINK=null;try{var QS=new URLSearchParams(location.search),lc=(QS.get('c')||'').replace(/[^A-Za-z0-9]/g,''),lm=(QS.get('m')||'').replace(/[^A-Za-z0-9_-]/g,'');
  if(lc&&lm)localStorage.setItem('cbm-link-'+U.key,JSON.stringify({c:lc,m:lm}));if(lc){try{localStorage.setItem('cb_my_code',lc)}catch(e){}}
  LINK=JSON.parse(localStorage.getItem('cbm-link-'+U.key)||'null');if(!LINK){var sc=(localStorage.getItem('cb_my_code')||'').replace(/[^A-Za-z0-9]/g,'');if(sc)LINK={c:sc,m:''}}}catch(e){}
function loadJs(s){return new Promise(function(ok,no){var x=document.createElement('script');x.src=s;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
var FS=null;function fsReady(){if(FS)return Promise.resolve(FS);var b='https://www.gstatic.com/firebasejs/10.14.1/';
  return (window.firebase?Promise.resolve():loadJs(b+'firebase-app-compat.js').then(function(){return loadJs(b+'firebase-firestore-compat.js')})).then(function(){return window.CLASSBUZZ_FIREBASE?0:loadJs('../firebase-config.js')}).then(function(){if(!(firebase.apps&&firebase.apps.length))firebase.initializeApp(window.CLASSBUZZ_FIREBASE);FS=firebase.firestore();return FS})}
function subAdd(q,a){if(!LINK)return Promise.reject();return fsReady().then(function(db){return db.collection('pv/'+LINK.c+'/subs').add({k:'quiz',q:q,a:a,t:Date.now()})})}
var UT=U.ut||('Unit '+U.n+' · '+U.title);
function fit(o,list){var a=JSON.stringify(o);while(a.length>1150&&o[list].length){var z=o[list][o[list].length-1];if(z&&z.m&&z.m.length>30)z.m=z.m.slice(0,30)+'…';else if(z&&z.q&&z.q.length>45)z.q=z.q.slice(0,45)+'…';else o[list].pop();a=JSON.stringify(o)}return a}
var SECT={};
function sendSet(si){if(!LINK)return;clearTimeout(SECT[si]);SECT[si]=setTimeout(function(){var S=U.sets[si],A=ST.ans[S.id]||{},it=[],ok=0,n=0;
  S.qs.forEach(function(q,i){var m=A[i];if(!m)return;n++;var r=right(q,m);if(r)ok++;it.push({q:String(q[0]).replace(/\s+/g,' ').slice(0,80),m:mineTxt(q,m).slice(0,60),r:r?'':ansTxt(q).slice(0,60),l:r?'ok':'no'})});
  var o={u:UT,sec:S.name.slice(0,60),s:ok,n:S.qs.length,done:n>=S.qs.length,it:it},a=fit(o,'it');
  subAdd('ev|sec|'+U.key+'~set-'+S.id,a).then(function(){if(o.done)toast('📨 Sent to your teacher ✅')}).catch(function(){})},2500)}
function logView(){if(!LINK)return;try{if(sessionStorage.getItem('cbv-'+U.key))return;sessionStorage.setItem('cbv-'+U.key,'1')}catch(e){}
  var o={title:UT,secs:U.sets.map(function(S){return ['set-'+S.id,S.name.slice(0,34),S.qs.length]})};var a=JSON.stringify(o);while(a.length>1150&&o.secs.length){o.secs.pop();a=JSON.stringify(o)}
  subAdd('ev|view|'+U.key,a).catch(function(){})}
function sendAll(el){if(!LINK){codeAsk(true);return}var R=totals(),o={u:UT,s:R.ok,n:R.N,k:{},p:{},w:[]};Object.keys(R.sk).forEach(function(k){var x=R.sk[k];if(x.d)o.k[k]=Math.round(100*x.ok/x.d)});o.p['Book exercises']=Math.round(100*R.d/Math.max(1,R.N));
  o.w=R.wrong.slice(0,40).map(function(w){return String(w.q[0]).slice(0,60)+' → '+w.mine.slice(0,25)});var a=JSON.stringify(o);while(a.length>900&&o.w.length){o.w.pop();a=JSON.stringify(o)}
  if(el){el.disabled=true;el.textContent='📨 Sending…'}
  fsReady().then(function(db){var col=db.collection('pv/'+LINK.c+'/subs'),t=Date.now();if(!LINK.m)return col.add({k:'quiz',q:'ev|lesson|'+U.key,a:a,t:t});
    return col.add({k:'done',h:LINK.m,v:true,a:a,t:t}).catch(function(){return col.add({k:'done',h:LINK.m,v:true,t:t}).then(function(){return col.add({k:'quiz',q:'pg|'+LINK.m,a:a,t:t+1})})})})
  .then(function(){toast('📨 Your teacher got your results!');if(el){el.textContent='✅ Sent to your teacher';}})
  .catch(function(){toast('⚠️ Could not send. Check your internet and try again.');if(el){el.disabled=false;el.textContent='📨 Send my results to my teacher'}})}
function codeAsk(force){if(LINK||$('#cbcode'))return;try{if(!force&&sessionStorage.getItem('cbcode-no'))return}catch(e){}
  var b=document.createElement('div');b.id='cbcode';b.className='cbcode';b.innerHTML='<b>📨 Send your work to your teacher</b><small>Type your ClassBuzz code once. Your teacher will see your answers on this page.</small><div class="row"><input id="cbci" autocapitalize="characters" placeholder="Your code" aria-label="Your ClassBuzz code"><button class="btn sm" id="cbcs">Save</button><button class="btn g sm" id="cbcx">Later</button></div>';
  document.body.appendChild(b);document.body.classList.add('hascode');$('#cbcx').onclick=function(){try{sessionStorage.setItem('cbcode-no','1')}catch(e){}b.remove();document.body.classList.remove('hascode')};
  $('#cbcs').onclick=function(){var c=$('#cbci').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Type your full code');return}
    fsReady().then(function(db){return db.doc('pv/'+c).get()}).then(function(s){if(!s.exists){toast('This code is not right. Check it with your teacher.');return}
      try{localStorage.setItem('cb_my_code',c)}catch(e){}LINK={c:c,m:''};b.remove();document.body.classList.remove('hascode');toast('✅ Saved! Your teacher will see your work.');try{sessionStorage.removeItem('cbv-'+U.key)}catch(e){}logView();U.sets.forEach(function(S,i){if(ST.ans[S.id])sendSet(i)})}).catch(function(){toast('No internet. Try again.')})}}
/* ---------- questions ---------- */
function isM(q){return Array.isArray(q[2])}
function isW(q){return q[1]==='w'}
function norm(x){return String(x||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/\bi'm\b/g,'i am').replace(/n't\b/g,' not').replace(/'re\b/g,' are').replace(/'s\b/g,' is').replace(/'d\b/g,' would').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have').replace(/\bcan not\b/g,'cannot').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function wScore(m,q){var best=0,a=norm(m).split(' ');String(q[2]).split('|').forEach(function(mod){var b=norm(mod).split(' ');if(norm(mod)===norm(m)){best=1;return}var B={};b.forEach(function(w){B[w]=(B[w]||0)+1});var hit=0;a.forEach(function(w){if(B[w]){B[w]--;hit++}});var s=2*hit/(a.length+b.length);if(s>best)best=s});return best}
function isO(q){return isW(q)&&q[4]==='o'}
function right(q,m){if(!m)return false;if(isO(q))return wScore(m[0],q)>=0.4;if(isW(q))return wScore(m[0],q)>=0.92;if(isM(q)){return m.length===q[2].length&&q[2].every(function(k){return m.indexOf(k)>=0})}return m[0]===q[2]}
function ansTxt(q){if(isW(q))return String(q[2]).split('|')[0];return isM(q)?q[2].map(function(k){return q[1][k]}).join(' + '):q[1][q[2]]}
function mineTxt(q,m){return isW(q)?String(m[0]):m.map(function(k){return q[1][k]}).join(' + ')}
function totals(){var R={N:0,d:0,ok:0,sk:{},wrong:[]};U.sets.forEach(function(S){var A=ST.ans[S.id]||{};S.qs.forEach(function(q,i){R.N++;var k=S.sk||'Exam',x=R.sk[k]=R.sk[k]||{n:0,d:0,ok:0};x.n++;var m=A[i];if(!m)return;R.d++;x.d++;if(right(q,m)){R.ok++;x.ok++}else R.wrong.push({S:S,i:i,q:q,mine:mineTxt(q,m)})})});return R}
function setStat(S){var A=ST.ans[S.id]||{},d=0,ok=0;S.qs.forEach(function(q,i){if(A[i]){d++;if(right(q,A[i]))ok++}});return {d:d,ok:ok,n:S.qs.length}}
/* ---------- views ---------- */
var TABS=[['start','🏠 Start'],['words','📖 Words'],['pairs','🔗 Collocations'],['preps','🧲 Prepositions'],['fam','🌳 Word families'],['gram','📐 Grammar'],['ex','📝 Book exercises'],['res','📊 Results']].filter(function(t){
  if(t[0]==='words')return nWords()>0;if(t[0]==='pairs')return (U.coll||[]).length||(U.expr||[]).length;if(t[0]==='preps')return (U.preps||[]).length;if(t[0]==='fam')return (U.fam||[]).length||(U.conf||[]).length;if(t[0]==='gram')return (U.gram||[]).length;return true});
var V={tab:'start',wv:'key',wi:0,flip:false,set:-1,qi:0,sel:[]};
try{var h=(location.hash||'').slice(1);if(TABS.some(function(t){return t[0]===h}))V.tab=h}catch(e){}
function backHref(){try{if(/\/my\.html/.test(document.referrer))return '../my.html'}catch(e){}return U.back||'index.html'}
function shell(){document.body.innerHTML='<header class="top"><div class="topin"><div class="brand"><a class="tback" id="cbBack" href="'+backHref()+'" aria-label="Back">← Back</a><div class="tt"><h1>'+esc(U.title)+'</h1><p>'+esc(U.brand||'El-Moasser · 1st Secondary · First Term')+' · '+esc(U.sub||'')+'</p></div><div class="ubadge">'+esc(U.badge||'UNIT')+'<b>'+U.n+'</b></div></div>'+
  '<nav class="tabs" role="tablist">'+TABS.map(function(t){return '<button class="tab" role="tab" data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</nav></div></header><main id="main"></main>';
  $('#cbBack').addEventListener('click',function(e){try{if(/\/my\.html/.test(document.referrer)&&history.length>1){e.preventDefault();history.back()}}catch(x){}})}
function render(){document.querySelectorAll('.tab').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===V.tab)});var m=$('#main'),f={start:vStart,words:vWords,pairs:vPairs,preps:vPreps,fam:vFam,gram:vGram,ex:vEx,res:vRes}[V.tab];m.innerHTML='<div class="view">'+f()+'</div>';
  var t=$('.tab[aria-selected=true]');if(t&&t.scrollIntoView)try{t.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}
function go(t){V.tab=t;if(t!=='ex')V.set=-1;try{history.replaceState(null,'','#'+t)}catch(e){}render();scrollTo({top:0,behavior:'smooth'})}
function nWords(){return (U.key_||[]).length+(U.acc||[]).length}
function vStart(){var R=totals(),pc=R.N?Math.round(100*R.d/R.N):0;
  var steps=[['📖','Learn the words','Flip the cards: word, Arabic meaning, definition, synonyms and opposites.'],['🔗','Collocations & expressions','Tap a card to snap the words together.'],['🧲','Prepositions','Guess the preposition, then tap to check.'],['🌳','Word families','Every form of the word: noun, verb, adjective, adverb.'],['📝','Book exercises','Every question from the book. Check each answer to see why it is right or wrong.']];
  if(U.steps)steps=U.steps;
  return '<div class="hero"><div class="card"><span class="skill">'+esc(U.sub||'')+'</span><h2 style="margin-top:10px">'+esc(U.title)+'</h2><p class="lead" style="margin-top:8px">'+esc(U.intro||'')+'</p>'+
    '<div class="steps">'+steps.map(function(s,i){return '<div class="step"><i>'+(i+1)+'</i><div><b>'+s[0]+' '+s[1]+'</b><div class="mute" style="font-size:14px">'+s[2]+'</div></div></div>'}).join('')+'</div>'+
    (nWords()?'<div class="row"><button class="btn" data-tab="words">Start with the words →</button>':'<div class="row">')+'<button class="btn g" data-tab="ex">Go to the exercises</button></div></div>'+
    '<div class="card"><h3 style="font-size:20px;margin-bottom:12px">Your progress</h3><div class="stats">'+(nWords()?'<div class="stat"><b>'+nWords()+'</b><span>words to learn</span></div><div class="stat"><b>'+Object.keys(ST.kn).length+'</b><span>words you know</span></div>':'')+'<div class="stat"><b>'+R.N+'</b><span>book questions</span></div><div class="stat"><b>'+pc+'%</b><span>questions done'+(R.d?' · '+Math.round(100*R.ok/R.d)+'% right':'')+'</span></div></div>'+
    (LINK?'<p class="mute" style="font-size:14px;margin-top:14px">📨 Your answers go to your teacher automatically.</p>':'<p class="mute" style="font-size:14px;margin-top:14px">📨 To send your work to your teacher, open this page from your ClassBuzz page or <button class="btn g sm" data-code="1">type your code</button></p>')+'</div></div>'}
/* words */
function deckList(){if(V.wv==='acc')return U.acc||[];return U.key_||[]}
function info(w){var s=(U.syn||[]).find(function(x){return x[0]===w}),o=(U.ant||[]).find(function(x){return x[0]===w});return {s:s?s[2]:'',o:o?o[2]:''}}
function vWords(){var seg='<div class="seg" role="group">'+[['key','⭐ Key words'],['acc','📚 More words'],['so','🪞 Synonyms & opposites']].map(function(x){return '<button data-wv="'+x[0]+'" aria-pressed="'+(V.wv===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(V.wv==='so'){var ws={};(U.syn||[]).forEach(function(x){ws[x[0]]={w:x[0],ar:x[1],s:x[2],o:''}});(U.ant||[]).forEach(function(x){ws[x[0]]=ws[x[0]]||{w:x[0],ar:x[1],s:'',o:''};ws[x[0]].o=x[2]});
    return '<h2 class="h2">Synonyms & opposites</h2><p class="lead">Think first: what means the same? what is the opposite? Then tap the card to uncover both.</p>'+seg+'<div class="row" style="margin-bottom:12px"><button class="btn g sm" data-soall="1">Uncover all</button></div><div class="mir">'+Object.keys(ws).map(function(k){var x=ws[k];
      return '<div class="mi" data-mi="1"><h3><span>'+esc(x.w)+' <span class="ar mute" style="font-size:15px">'+esc(x.ar)+'</span></span>'+spk(x.w)+'</h3><div class="lr"><div class="s"><em>= same</em>'+esc(x.s||'—')+'<div class="cv">= synonyms</div></div><div class="o"><em>≠ opposite</em>'+esc(x.o||'—')+'<div class="cv">≠ opposites</div></div></div></div>'}).join('')+'</div>'}
  var D=deckList();if(V.wi>=D.length)V.wi=0;var w=D[V.wi]||['','','',''],I=info(w[0]);
  return '<h2 class="h2">'+(V.wv==='key'?'Key vocabulary':'More words for the exam')+'</h2><p class="lead">'+(V.wv==='key'?'The main words of the lesson, as in the Student\'s Book.':'Extra words that help you in the exam.')+' Tap the card to flip it.</p>'+seg+
   '<div class="deck"><div><div class="flip"><div class="fc'+(V.flip?' on':'')+'" id="fc" role="button" tabindex="0" aria-label="Flip the card"><div class="face front"><div class="w">'+esc(w[0])+'</div>'+(w[1]?'<small>('+esc(w[1])+')</small>':'')+'<small style="margin-top:18px">👆 tap to see the meaning</small></div>'+
   '<div class="face back"><div class="arw ar">'+esc(w[2])+'</div>'+(w[3]?'<div class="df">'+esc(w[3])+'</div>':'')+(I.s?'<div class="sa"><span class="ok-t">= </span>'+esc(I.s)+'</div>':'')+(I.o?'<div class="sa"><span class="no-t">≠ </span>'+esc(I.o)+'</div>':'')+'</div></div></div>'+
   '<div class="fbar"><button class="btn g sm" data-wnav="-1" aria-label="Previous">←</button>'+spk(w[0])+'<button class="btn sm" data-know="1" style="background:var(--ok)">'+(ST.kn[w[0]]?'✓ I know it':'I know it ✓')+'</button><button class="btn g sm" data-shuf="1">🔀 Shuffle</button><button class="btn g sm" data-wnav="1" aria-label="Next">→</button></div><div class="cnt">'+(V.wi+1)+' / '+D.length+'</div></div>'+
   '<div class="card"><b>All the words</b> <span class="mute" style="font-size:13px">(green = you know it)</span><div class="chips" style="margin-top:10px">'+D.map(function(x,i){return '<button class="chip'+(i===V.wi?' cur':'')+(ST.kn[x[0]]?' kn':'')+'" data-wi="'+i+'">'+esc(x[0])+'</button>'}).join('')+'</div></div></div>'}
function vPairs(){return '<h2 class="h2">Collocations</h2><p class="lead">Words that always go together. Say the pair in your head, then tap to snap it together.</p><div class="row" style="margin-bottom:12px"><button class="btn g sm" data-magall="1">Snap them all</button></div><div class="mags">'+(U.coll||[]).map(function(x){
   return '<div class="mag" data-mag="1"><span class="v">'+esc(x[0])+'</span><span class="nn">'+esc(x[1])+'</span><span class="hint">tap</span>'+spk(x[0]+' '+x[1])+'<div class="arx ar">'+esc(x[2])+'</div></div>'}).join('')+'</div>'+
   ((U.expr||[]).length?'<h2 class="h2" style="margin-top:26px">Expressions</h2><p class="lead">Useful phrases from the lessons.</p><div class="exl">'+U.expr.map(function(x){return '<div class="ex1"><div><b>'+esc(x[0])+'</b><span class="ar">'+esc(x[1])+'</span></div>'+spk(x[0])+'</div>'}).join('')+'</div>':'')}
function vPreps(){return '<h2 class="h2">Words and their prepositions</h2><p class="lead">Which preposition comes after the word? Guess it, then tap the card.</p><div class="row" style="margin-bottom:12px"><button class="btn g sm" data-ppall="1">Show all</button><button class="btn g sm" data-pphide="1">Hide all</button></div>'+
   groups(U.preps).map(function(g){return (g.t?'<h3 style="font-size:18px;margin:18px 0 10px;color:var(--c)">'+esc(g.t)+'</h3>':'')+'<div class="pgrid">'+g.L.map(function(x){return '<div class="pp" data-pp="1"><span class="pw">'+esc(x[0])+'</span><span class="slot">'+esc(x[1])+'</span>'+(x[3]?'<span class="mute" style="font-size:14px">'+esc(x[3])+'</span>':'')+'<span style="margin-left:auto">'+spk(x[0].replace('…','something')+' '+x[1]+(x[3]?' '+x[3]:''))+'</span><div class="arx ar">'+esc(x[2])+'</div></div>'}).join('')+'</div>'}).join('')}
function groups(L){var G=[],cur=null;(L||[]).forEach(function(x){if(typeof x==='string'){cur={t:x,L:[]};G.push(cur)}else{if(!cur){cur={t:'',L:[]};G.push(cur)}cur.L.push(x)}});return G}
function posC(p){p=String(p||'');return /adv/.test(p)?'adv':/adj/.test(p)?'adj':/^v|\(v/.test(p)||p==='v'?'v':/n/.test(p)?'n':''}
function vFam(){var h='';if((U.fam||[]).length)h+='<h2 class="h2">Word families (derivatives)</h2><p class="lead">One root, many forms. Learn which form is a noun, a verb, an adjective or an adverb.</p><div class="row" style="gap:6px;margin-bottom:14px"><span class="pos n">noun</span><span class="pos v">verb</span><span class="pos adj">adjective</span><span class="pos adv">adverb</span></div><div class="fam">'+U.fam.map(function(f){
   return '<div class="tree"><h3>'+esc(f.r)+'</h3>'+f.f.map(function(x){return '<div class="br"><div class="bw"><b>'+esc(x[0])+'</b> <span class="pos '+posC(x[1])+'">'+esc(x[1])+'</span> <span class="ar mute" style="font-size:14px">'+esc(x[2])+'</span>'+(x[3]?'<span class="ex">'+esc(x[3])+'</span>':'')+'</div>'+spk(x[3]||x[0])+'</div>'}).join('')+'</div>'}).join('')+'</div>';
  if((U.conf||[]).length)h+='<h2 class="h2" style="margin-top:28px">Clear the confusion</h2><p class="lead">Words that look alike but are used differently.</p><div class="vs">'+U.conf.map(function(c){return '<div class="vsc"><h3>⚖️ '+esc(c.t)+'</h3>'+c.it.map(function(x){return '<div class="it"><b>'+esc(x[0])+'</b> <span class="ar mute" style="font-size:14px">'+esc(x[1])+'</span>'+(x[2]?'<span class="ex">'+esc(x[2])+'</span>':'')+'</div>'}).join('')+'</div>'}).join('')+'</div>';return h}
function vGram(){return '<h2 class="h2">Grammar notes</h2><p class="lead">The rules from the book, short and clear. The book exercises practise them.</p><div class="gr">'+U.gram.map(function(g){return '<div class="rule"><h3>'+esc(g.t)+'</h3>'+(g.f||[]).map(function(f){return '<div class="f">'+esc(f)+'</div>'}).join('')+'<ul>'+(g.p||[]).map(function(p){return '<li>'+p+'</li>'}).join('')+'</ul>'+((g.e||[]).length?'<p class="eg">'+g.e.map(esc).join('<br>')+'</p>':'')+'</div>'}).join('')+'</div>'}
/* exercises */
function vEx(){if(V.set>=0)return vTest();var parts=[],by={};U.sets.forEach(function(S,i){var p=S.part||'Exercises';if(!by[p]){by[p]=[];parts.push(p)}by[p].push(i)});
  return '<h2 class="h2">Book exercises</h2><p class="lead">The questions from the book, set by set. Choose an answer, then tap <b>Check answer</b> to see if you are right and why.</p><div class="parts">'+parts.map(function(p){return '<div class="part"><h3>'+esc(p)+'</h3><div class="sets">'+by[p].map(function(i){var S=U.sets[i],s=setStat(S),pc=Math.round(100*s.d/s.n);
    return '<button class="set'+(s.d>=s.n?' done':'')+'" data-set="'+i+'"><span class="sk">'+esc(S.sk||'')+'</span><b>'+esc(S.name)+'</b><span class="st">'+s.n+' questions'+(s.d?' · '+s.d+' done · '+s.ok+' right':'')+'</span><span class="meter"><i style="width:'+pc+'%"></i></span></button>'}).join('')+'</div></div>'}).join('')+'</div>'}
function vTest(){var S=U.sets[V.set],q=S.qs[V.qi],A=ST.ans[S.id]=ST.ans[S.id]||{},m=A[V.qi],mk=ST.mk[S.id+':'+V.qi],multi=isM(q),need=multi?q[2].length:1;
  var sel=m||V.sel,done=!!m;
  var opts=isW(q)?'<textarea class="wa" id="wa" rows="3" placeholder="Write your answer here"'+(done?' disabled':'')+'>'+esc(done?m[0]:(V.wt||''))+'</textarea>':q[1].map(function(o,k){var c='';if(done){if((multi?q[2].indexOf(k)>=0:q[2]===k))c=' ok';else if(m.indexOf(k)>=0)c=' no'}else if(sel.indexOf(k)>=0)c=' sel';
    return '<button class="opt'+c+'" data-opt="'+k+'"'+(done?' disabled':'')+'><span class="l">'+L[k].toUpperCase()+'</span><span class="tx"'+(AR.test(o)?' dir="rtl" lang="ar"':'')+'>'+esc(o)+'</span></button>'}).join('');
  var fb='';if(done){var ok=right(q,m);fb='<div class="fb '+(ok?'ok':'no')+'" role="status"><div class="h">'+(ok?(isO(q)?'✅ Good answer! You have the key points.':'✅ Correct! '+esc(praise())):isO(q)?'🟡 Check your answer against the model answer below.':(isW(q)&&wScore(m[0],q)>=.75?'🟡 Nearly there. Compare with the model answer.':'❌ Not quite.'))+'</div>'+(isW(q)?(isO(q)?'<div>Model answer:':'<div>Model answer:')+' <b>“'+esc(ansTxt(q))+'”</b></div>':(ok?'':'<div>You chose <b>“'+esc(mineTxt(q,m))+'”</b>. The right answer is <b>“'+esc(ansTxt(q))+'”</b>.</div>'))+(q[3]?'<div class="why"><b>Why?</b> '+esc(q[3])+'</div>':'')+'</div>'}
  var s=setStat(S),last=V.qi===S.qs.length-1;
  var bubbles=S.qs.map(function(x,i){var a=A[i],c=a?(right(x,a)?' ok':' no'):'';return '<button class="bub'+c+(i===V.qi?' cur':'')+(ST.mk[S.id+':'+i]?' mk':'')+'" data-qi="'+i+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>'}).join('');
  var pass=S.pass?'<details class="passage" open><summary>📄 '+esc(S.passT||'Read the passage')+'</summary><div style="margin-top:8px">'+S.pass.split(/\n+/).map(function(p){return '<p style="margin:0 0 10px">'+esc(p)+'</p>'}).join('')+'</div></details>':'';
  return '<div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="btn g sm" data-sets="1">← All exercises</button><span class="mute" style="font-size:14px">'+s.d+'/'+s.n+' done · '+s.ok+' right</span></div>'+
   '<div class="test"><div class="card"><div class="qhead"><div><span class="qno">Question '+(V.qi+1)+'</span> <span class="mute">of '+S.qs.length+'</span></div><div class="row" style="gap:6px"><span class="skill">'+esc(S.name)+'</span><button class="mark'+(mk?' on':'')+'" data-mark="1" aria-pressed="'+!!mk+'">'+(mk?'🚩 Marked':'🏳️ Mark for review')+'</button></div></div>'+pass+
   '<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:10px"><p class="q" style="flex:1">'+qHTML(q[0])+'</p>'+spk(q[0])+'</div><div class="qt">'+(isW(q)?'Write the full sentence, then tap Check answer.':multi?'Choose the TWO correct answers.':esc(S.how||'Choose the correct answer.'))+'</div><div class="opts">'+opts+'</div>'+fb+
   '<div class="nav"><button class="btn g" data-qnav="-1"'+(V.qi?'':' disabled')+'>← Previous</button>'+(done?(last?'<button class="btn a" data-fin="1">Finish ✓</button>':'<button class="btn" data-qnav="1">Next →</button>'):'<button class="btn a" data-check="1"'+(isW(q)||sel.length===need?'':' disabled')+'>Check answer</button>')+'</div></div>'+
   '<aside class="card sheet"><h3>Answer sheet</h3><div class="legend"><span style="--k:var(--ok)">right</span><span style="--k:var(--bad)">wrong</span><span style="--k:var(--a)">marked</span></div><div class="bubbles">'+bubbles+'</div><div class="row" style="margin-top:12px"><button class="btn g sm" data-retry="1">↻ Redo wrong ones</button></div></aside></div>'}
var AR=/[\u0600-\u06FF]/;function qHTML(t){t=String(t);if(!AR.test(t))return esc(t);var i=t.search(AR),j=t.indexOf(':');if(j>0&&j<i)return esc(t.slice(0,j+1))+'<span class="arq" dir="rtl" lang="ar">'+esc(t.slice(j+1).trim())+'</span>';return '<span dir="auto">'+esc(t)+'</span>'}
var PR=['Well done!','Great job!','Excellent!','Brilliant!','Perfect!','Nice work!'];function praise(){return PR[Math.floor(Math.random()*PR.length)]}
function vFinish(){var S=U.sets[V.set],s=setStat(S),p=Math.round(100*s.ok/Math.max(1,s.n));if(p>=70)setTimeout(confetti,200);var nx=V.set+1<U.sets.length;
  return '<div class="card done-card"><div class="ring" style="--p:'+p+'"><b>'+p+'%</b></div><h2 style="font-size:26px">'+(p>=85?'Excellent work! 🌟':p>=60?'Good job! 👍':'Keep going! 💪')+'</h2><p class="lead" style="margin-top:6px">'+esc(S.name)+': '+s.ok+' right out of '+s.n+'.</p><div class="row" style="justify-content:center">'+(s.ok<s.n?'<button class="btn a" data-retry="1">↻ Redo the wrong ones</button>':'')+(nx?'<button class="btn" data-set="'+(V.set+1)+'">Next exercise →</button>':'')+'<button class="btn g" data-sets="1">All exercises</button></div></div>'}
function vRes(){var R=totals(),sk=Object.keys(R.sk);
  return '<h2 class="h2">Your results</h2><p class="lead">Your score for every skill, and the questions to look at again.</p><div class="hero"><div class="card"><div class="ring" style="--p:'+(R.d?Math.round(100*R.ok/R.d):0)+'"><b>'+(R.d?Math.round(100*R.ok/R.d):0)+'%</b></div><p style="text-align:center" class="mute">'+R.ok+' right out of '+R.d+' answered · '+R.d+'/'+R.N+' questions done</p>'+
   '<div class="bars">'+sk.map(function(k){var x=R.sk[k],p=x.d?Math.round(100*x.ok/x.d):0;return '<div class="bar"><b><span>'+esc(k)+'</span><span>'+(x.d?p+'%':'—')+' <span class="mute" style="font-weight:500">('+x.d+'/'+x.n+')</span></span></b><div class="tr"><i style="width:'+p+'%;background:'+(p>=75?'var(--ok)':p>=50?'var(--mid)':'var(--bad)')+'"></i></div></div>'}).join('')+'</div>'+
   '<div class="row" style="margin-top:16px"><button class="btn a" data-sendall="1">📨 Send my results to my teacher</button><button class="btn g sm" data-reset="1">Start again</button></div></div>'+
   '<div class="card"><h3 style="font-size:19px">Questions to review ('+R.wrong.length+')</h3><div class="mist">'+(R.wrong.length?R.wrong.slice(0,80).map(function(w){return '<div class="mis"><div>'+esc(w.q[0])+'</div><div class="y">✗ '+esc(w.mine)+'</div><div class="r">✓ '+esc(ansTxt(w.q))+'</div><button class="btn g sm" style="margin-top:6px" data-open="'+U.sets.indexOf(w.S)+':'+w.i+'">Open</button></div>'}).join(''):'<p class="mute">No mistakes yet. 🎉</p>')+'</div></div></div>'}
/* ---------- events ---------- */
document.addEventListener('click',function(e){var t=e.target.closest('button,[data-mi],[data-mag],[data-pp],#fc');if(!t)return;var d=t.dataset;
  if(d.say!=null){e.stopPropagation();say(d.say);return}
  if(d.tab){go(d.tab);return}
  if(d.code){codeAsk(true);return}
  if(t.id==='fc'){V.flip=!V.flip;t.classList.toggle('on',V.flip);return}
  if(d.wv){V.wv=d.wv;V.wi=0;V.flip=false;render();return}
  if(d.wnav){var D=deckList();V.wi=(V.wi+(+d.wnav)+D.length)%D.length;V.flip=false;render();return}
  if(d.wi!=null){V.wi=+d.wi;V.flip=false;render();return}
  if(d.know){var w=deckList()[V.wi];if(w){if(ST.kn[w[0]])delete ST.kn[w[0]];else{ST.kn[w[0]]=1;tone(true)}save();var D2=deckList();if(ST.kn[w[0]]&&V.wi<D2.length-1){V.wi++;V.flip=false}render()}return}
  if(d.shuf){var D3=deckList();for(var i=D3.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=D3[i];D3[i]=D3[j];D3[j]=x}V.wi=0;V.flip=false;render();return}
  if(d.mi){t.classList.toggle('open');return}
  if(d.soall){document.querySelectorAll('.mi').forEach(function(x){x.classList.add('open')});return}
  if(d.mag){if(!t.classList.contains('on')){t.classList.add('on');tone(true)}else t.classList.remove('on');return}
  if(d.magall){document.querySelectorAll('.mag').forEach(function(x){x.classList.add('on')});return}
  if(d.pp){t.classList.toggle('on');return}
  if(d.ppall){document.querySelectorAll('.pp').forEach(function(x){x.classList.add('on')});return}
  if(d.pphide){document.querySelectorAll('.pp').forEach(function(x){x.classList.remove('on')});return}
  if(d.set!=null){V.set=+d.set;var A=ST.ans[U.sets[V.set].id]||{},S=U.sets[V.set];V.qi=0;for(var k=0;k<S.qs.length;k++){if(!A[k]){V.qi=k;break}}V.sel=[];if(V.tab!=='ex'){V.tab='ex'}render();scrollTo({top:0});return}
  if(d.sets){V.set=-1;render();scrollTo({top:0});return}
  if(d.qi!=null){V.qi=+d.qi;V.sel=[];V.wt='';render();return}
  if(d.qnav){V.wt='';V.qi=Math.max(0,Math.min(U.sets[V.set].qs.length-1,V.qi+(+d.qnav)));V.sel=[];render();scrollQ();return}
  if(d.opt!=null){var S1=U.sets[V.set],q=S1.qs[V.qi],k1=+d.opt;if(isM(q)){var p=V.sel.indexOf(k1);if(p>=0)V.sel.splice(p,1);else{V.sel.push(k1);if(V.sel.length>q[2].length)V.sel.shift()}}else V.sel=[k1];render();return}
  if(d.check){var S2=U.sets[V.set],q2=S2.qs[V.qi];if(isW(q2)){var tv=($('#wa')||{}).value||'';if(tv.trim().length<3){toast('Write your answer first');return}V.sel=[tv.trim().slice(0,300)];V.wt=''}ST.ans[S2.id]=ST.ans[S2.id]||{};ST.ans[S2.id][V.qi]=isW(q2)?V.sel.slice():V.sel.slice().sort();V.sel=[];save();tone(right(q2,ST.ans[S2.id][V.qi]));render();sendSet(V.set);var f=$('.fb');if(f&&f.scrollIntoView)try{f.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}return}
  if(d.mark){var mkk=U.sets[V.set].id+':'+V.qi;if(ST.mk[mkk])delete ST.mk[mkk];else ST.mk[mkk]=1;save();render();return}
  if(d.fin){$('#main').innerHTML='<div class="view">'+vFinish()+'</div>';scrollTo({top:0});return}
  if(d.retry){var S3=U.sets[V.set],A3=ST.ans[S3.id]||{},first=-1;S3.qs.forEach(function(q,i){if(A3[i]&&!right(q,A3[i])){delete A3[i];if(first<0)first=i}});save();if(first<0){toast('No wrong answers to redo 🎉');return}V.qi=first;V.sel=[];render();return}
  if(d.open){var pr=d.open.split(':');V.tab='ex';V.set=+pr[0];V.qi=+pr[1];V.sel=[];render();scrollTo({top:0});return}
  if(d.sendall){sendAll(t);return}
  if(d.reset){if(confirm('Clear all your answers on this page and start again?')){ST.ans={};ST.mk={};save();render()}return}
});
function scrollQ(){var c=$('.qhead');if(c&&innerWidth<860)try{c.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}}
document.addEventListener('input',function(e){if(e.target.id==='wa')V.wt=e.target.value});
document.addEventListener('keydown',function(e){if(e.target.id==='fc'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click()}});
shell();render();setTimeout(logView,1500);setTimeout(function(){codeAsk(false)},4000);
window.CBM={U:U,totals:totals};
})();
