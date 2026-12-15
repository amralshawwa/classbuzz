/* ClassBuzz Grade 4 learning engine (from the G10 engine, made simpler for young learners). Each page sets window.DATA (see unit1.html for the shape) and loads this file. */
(function(){
'use strict';
var D=window.DATA,app=document.getElementById('app');
var PAGES=[['index.html','All lessons','📚']];
var SHORT={home:'Home',vocab:'Words',reading:'Read',analysis:'Analyse',grammar:'Grammar',lab:'Lab',writing:'Write',quiz:'Quiz'};
var AR={home:'البداية',vocab:'الكلمات الجديدة',reading:'القراءة',analysis:'فهم النص',grammar:'القواعد',lab:'',writing:'الكتابة',quiz:'التدريب والاختبار'};
var SEC={home:['Overview','🧭','#7c5cff'],vocab:['Vocabulary','🔤','#7c5cff'],reading:['Reading','📖','#19c9b8'],analysis:['Analysis','🔍','#ff9f1c'],grammar:['Grammar','🧩','#ff5d8f'],lab:['Lab','💬','#3b82f6'],writing:['Writing','✍️','#0ea5e9'],quiz:['Practice & Quiz','🏆','#ffc83d']};
if(D.lab)SEC.lab=[D.lab.name,D.lab.ic||'💬','#3b82f6'];
var ORDER=['vocab','reading','analysis','grammar','lab','writing','quiz'].filter(function(k){return D[k]});
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var KEY='cbg4-'+D.key,ST={};try{ST=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
['seen','ans','open','badges'].forEach(function(k){ST[k]=ST[k]||{}});ST.best=ST.best||0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
var cur='home';
function mixQ(q){if(!q||!q.o||q.t==='tf'||q.t==='short'||q.t==='fill'||q.noShuffle)return;if(q.o.length===2&&!q.t)return;var c=q.o[q.a],o=q.o.slice();for(var i=o.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=o[i];o[i]=o[j];o[j]=t}q.o=o;q.a=o.indexOf(c)}
(D.reading||[]).forEach(function(r){(r.q||[]).forEach(mixQ)});if(D.analysis)(D.analysis.chk||[]).forEach(mixQ);(D.grammar||[]).forEach(function(g){(g.chk||[]).forEach(mixQ)});(D.writing||[]).forEach(function(w){(w.tasks||[]).forEach(mixQ)});if(D.lab)D.lab.items.forEach(mixQ);

/* ---------- sound, speech, confetti ---------- */
var AC=null;function tone(f,d,ty,v,dl){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.14,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
function good(){tone(660,.14,'triangle');tone(880,.16,'triangle',.14,.09);tone(1320,.22,'triangle',.1,.18)}
function bad(){tone(220,.22,'sawtooth',.06);tone(160,.28,'sawtooth',.05,.1)}
/* speak(): see "clear voice" below */
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var C=['#7c5cff','#19c9b8','#ffc83d','#ff5d8f','#22c55e'];for(var i=0;i<70;i++){var c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=C[i%5];c.style.animationDuration=(1.6+Math.random()*1.8)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(function(x){return function(){x.remove()}}(c),3800)}}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2400)}
var BADGES=[['vocab','🔤','Word Wizard','Open every word card'],['match','🧠','Match Master','Finish a matching game'],['reading','📖','Close Reader','Answer every reading question'],['grammar','🧩','Grammar Guru','Answer every grammar check'],['quiz','🏆','Quiz Champion','Score 80% or more in the quiz']];
function award(k){if(ST.badges[k])return;ST.badges[k]=1;save();var b=BADGES.filter(function(x){return x[0]===k})[0];if(b){toast(b[1]+' Badge unlocked: '+b[2]+'!');confetti();good()}}
/* ---------- progress ---------- */
function allWords(){return (D.vocab||[]).reduce(function(m,g){return m.concat(g.items)},[])}
function countQ(sec){var n=0;if(sec==='reading')(D.reading||[]).forEach(function(r){n+=(r.q||[]).length});if(sec==='grammar')(D.grammar||[]).forEach(function(g){n+=(g.chk||[]).length});if(sec==='analysis')n=(D.analysis.cards||[]).length+(D.analysis.chk||[]).length;if(sec==='lab')n=D.lab.items.length;if(sec==='writing')(D.writing||[]).forEach(function(w){n+=(w.tasks||[]).length});return n}
function prog(sec){if(sec==='vocab'){var W=allWords();return W.length?Math.round(W.filter(function(w){return ST.seen[w.w]}).length/W.length*100):0}
  if(sec==='quiz')return ST.best||0;var n=countQ(sec);if(!n)return 0;var k=0;for(var x in ST.ans)if(x.indexOf(sec+':')===0)k++;if(sec==='analysis')for(var y in ST.open)k++;return Math.min(100,Math.round(k/n*100))}
function total(){var s=0;ORDER.forEach(function(k){s+=prog(k)});return Math.round(s/ORDER.length)}
function mark(id){if(ST.ans[id])return;ST.ans[id]=1;save();var sec=id.split(':')[0];if(sec==='reading'&&prog('reading')>=100)award('reading');if(sec==='grammar'&&prog('grammar')>=100)award('grammar');refreshNav()}
/* ---------- shell ---------- */
window.cbBack=function(e){try{if(document.referrer&&/\/my\.html/.test(document.referrer)&&history.length>1){e.preventDefault();history.back()}}catch(x){}};
function shell(){var me=location.pathname.split('/').pop()||'index.html';
  var side='<aside class="side"><a class="back" href="../my.html" onclick="cbBack(event)">← Back to my ClassBuzz page</a><a class="brand" href="index.html"><i>🐝</i><span>ClassBuzz<small>Grade 4 · Adnan</small></span></a>'+
  '<div class="nav-h">Units</div><nav class="navl">'+PAGES.map(function(p){return '<a href="'+p[0]+'" class="'+(p[0]===me?'on':'')+'"><em>'+p[2]+'</em>'+p[1]+'</a>'}).join('')+'</nav>'+
  '<div class="nav-h">'+esc(D.unit)+' sections</div><nav class="navl" id="secnav"></nav><div class="foot">ClassBuzz · Webmaster Amr Elshawa</div></aside>';
  var top='<div class="topbar"><a class="back" href="../my.html" onclick="cbBack(event)" aria-label="Back to my ClassBuzz page">← Back</a>'+PAGES.map(function(p){return '<a class="u '+(p[0]===me?'on':'')+'" href="'+p[0]+'">'+p[2]+' '+p[1]+'</a>'}).join('')+'</div>';
  document.body.insertAdjacentHTML('afterbegin',top);
  app.outerHTML='<div class="shell">'+side+'<main id="main"></main></div><nav class="bnav" id="bnav"></nav>';app=document.getElementById('main');refreshNav()}
function refreshNav(){var L=['home'].concat(ORDER);var s=document.getElementById('secnav'),b=document.getElementById('bnav');
  if(s)s.innerHTML=L.map(function(k){return '<button data-go="'+k+'" class="'+(cur===k?'on':'')+'"><em>'+SEC[k][1]+'</em>'+esc(SEC[k][0])+(k!=='home'?'<span class="pc">'+prog(k)+'%</span>':'')+'</button>'}).join('');
  if(b)b.innerHTML=L.map(function(k){return '<button data-go="'+k+'" class="'+(cur===k?'on':'')+'" aria-label="'+esc(SEC[k][0])+'"><em>'+SEC[k][1]+'</em>'+esc(k==='lab'?SEC.lab[0].split(' ')[0]:SHORT[k])+'</button>'}).join('')}
function go(k){SEQ++;wsClose();try{speechSynthesis.cancel()}catch(e){}cur=k;try{history.replaceState(null,'','#'+k)}catch(e){}refreshNav();window.scrollTo({top:0,behavior:'smooth'});
  var f={home:home,vocab:vocab,reading:reading,analysis:analysis,grammar:grammar,lab:lab,writing:writing,quiz:quiz}[k]||home;f()}
function head(k,sub){var s=SEC[k];return '<div class="shead" style="--c:'+s[2]+'"><div class="ic">'+s[1]+'</div><div><h2>'+esc(s[0])+(AR[k]?' <span class="arh">'+AR[k]+'</span>':'')+'</h2><p>'+sub+'</p></div></div>'}
/* ---------- home ---------- */
function home(){var p=total();
  app.innerHTML='<section class="view"><div class="hero"><div><span class="tag">'+esc(D.unit)+'</span><h1>'+esc(D.title)+'</h1><p>'+esc(D.blurb)+'</p><div class="row" style="margin-top:18px"><button class="btn y" data-go="'+ORDER[0]+'">Start learning →</button><button class="btn g" style="background:rgba(255,255,255,.14);color:#fff;border:0" data-go="quiz">Jump to the quiz</button></div></div>'+
  '<div class="row" style="gap:18px"><div class="ring" style="--p:'+p+'"><div><span><b>'+p+'%</b><small>complete</small></span></div></div><div class="art">'+D.emoji+'</div></div></div>'+
  '<div class="grid">'+ORDER.map(function(k){var s=SEC[k];return '<button class="sec" data-go="'+k+'" style="--c:'+s[2]+'"><div class="ic">'+s[1]+'</div><h3>'+esc(s[0])+'</h3><small>'+esc(D.secInfo&&D.secInfo[k]||'')+'</small><div class="bar"><i style="width:'+prog(k)+'%"></i></div></button>'}).join('')+'</div>'+
  '<h3 style="margin:28px 0 0;font-size:22px">Achievement badges</h3><div class="badges">'+BADGES.filter(function(b){return b[0]!=='grammar'||D.grammar}).map(function(b){return '<div class="badge '+(ST.badges[b[0]]?'got':'')+'" title="'+esc(b[3])+'"><i>'+b[1]+'</i><span>'+b[2]+'<br><small class="mute" style="font-weight:500">'+b[3]+'</small></span></div>'}).join('')+'</div></section>'}
/* ---------- vocabulary ---------- */
var VG=0,VM='cards';
function vocab(){var G=D.vocab,g=G[VG]||G[0];
  var modes=[['cards','🃏 Word cards'],['flash','🔁 Flashcards'],['match','🧠 Matching game'],['hunt','🎯 Word hunt']];
  app.innerHTML='<section class="view">'+head('vocab','Tap any card to understand it: meaning, picture, sound and an easy example.')+
  '<div class="chips">'+G.map(function(x,i){return '<button class="chip '+(i===VG?'on':'')+'" data-vg="'+i+'">'+esc(x.g)+' · '+x.items.length+'</button>'}).join('')+'</div>'+
  '<div class="chips">'+modes.map(function(m){return '<button class="chip '+(VM===m[0]?'on':'')+'" data-vm="'+m[0]+'">'+m[1]+'</button>'}).join('')+'</div><div id="vbody"></div></section>';
  ({cards:vCards,flash:vFlash,match:vMatch,hunt:vHunt})[VM](g.items)}
var HUE=[['#efeaff','#dff8f5'],['#fff1c7','#ffe0ea'],['#dff8f5','#e0ecff'],['#ffe0ea','#efeaff'],['#e0ecff','#fff1c7']];
function vCards(L){document.getElementById('vbody').innerHTML='<div class="vgrid">'+L.map(function(w,i){var h=HUE[i%5];return '<div class="vc '+(ST.seen[w.w]?'seen':'')+'" role="button" tabindex="0" data-word="'+esc(w.w)+'"><div class="pic" style="--h1:'+h[0]+';--h2:'+h[1]+'">'+(w.em||'📘')+'</div><b>'+esc(w.w)+'</b>'+(w.ipa?'<span class="ipa">/'+esc(w.ipa)+'/</span>':'')+(w.pos?'<span class="pos">'+esc(w.pos)+'</span>':'')+'<span class="d">'+esc(w.d)+'</span>'+(w.ar?'<span class="ar">'+esc(w.ar)+'</span>':'')+'<button class="spk" data-say="'+esc(w.w)+'" aria-label="Listen to '+esc(w.w)+'">🔊</button></div>'}).join('')+'</div>'}
function lookWords(){return allWords().concat(D.gloss||[])}
function findWord(t){var W=lookWords(),l=String(t).toLowerCase();return W.filter(function(w){return w.w.toLowerCase()===l})[0]}
function wordModal(w){if(!w)return;ST.seen[w.w]=1;save();refreshNav();var W=allWords();if(W.every(function(x){return ST.seen[x.w]}))award('vocab');
  var m=document.createElement('div');m.className='modal';m.innerHTML='<div class="mbox" role="dialog" aria-label="'+esc(w.w)+'"><button class="x" data-close aria-label="Close">✕</button><div class="big-pic">'+(w.em||'📘')+'</div><h2>'+esc(w.w)+'</h2>'+(w.ipa?'<p class="ipa">/'+esc(w.ipa)+'/ · '+esc(w.pos||'')+'</p>':(w.pos?'<p class="ipa">'+esc(w.pos)+'</p>':''))+
  '<div class="row" style="justify-content:center;margin:8px 0"><button class="btn t" data-say="'+esc(w.w)+'">🔊 Hear the word</button><button class="btn g" data-sayslow="'+esc(w.w)+'">🐢 Slowly</button></div>'+
  '<div class="kv"><small>Meaning</small>'+esc(w.d)+(w.ar?'<span class="ar" style="display:block;margin-top:4px">'+esc(w.ar)+'</span>':'')+'</div>'+(w.ex?'<div class="kv"><small>Example</small>'+esc(w.ex)+' <button class="spk" style="width:32px;height:32px;font-size:15px;vertical-align:middle" data-say="'+esc(w.ex)+'" aria-label="Listen to the example">🔊</button></div>':'')+(w.note?'<div class="kv"><small>Note</small>'+esc(w.note)+'</div>':'')+'</div>';
  document.body.appendChild(m);speak(w.w);var c=document.querySelector('[data-word="'+(window.CSS&&CSS.escape?CSS.escape(w.w):w.w)+'"]');if(c)c.classList.add('seen')}
var FI=0;
function vFlash(L){FI=Math.min(FI,L.length-1);var w=L[FI];document.getElementById('vbody').innerHTML='<div class="flash"><div class="fcard" id="fc" role="button" tabindex="0" aria-label="Flip the card"><div class="fside"><span style="font-size:56px">'+(w.em||'📘')+'</span><b>'+esc(w.w)+'</b><p style="opacity:.8">'+(w.ipa?'/'+esc(w.ipa)+'/':'')+'</p><small style="opacity:.7">Tap to flip</small></div><div class="fside back"><p style="font-size:20px;font-weight:600">'+esc(w.d)+'</p>'+(w.ar?'<p class="ar" style="font-size:22px;color:#fff">'+esc(w.ar)+'</p>':'')+(w.ex?'<p style="opacity:.85;font-style:italic">'+esc(w.ex)+'</p>':'')+'</div></div>'+
  '<div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn g" id="fp" '+(FI?'':'disabled')+'>← Back</button><button class="spk" data-say="'+esc(w.w)+'" aria-label="Listen">🔊</button><span class="mute" style="font-weight:700">'+(FI+1)+' / '+L.length+'</span><button class="btn" id="fn">'+(FI<L.length-1?'Next →':'Start again')+'</button></div></div>';
  ST.seen[w.w]=1;save();var fc=document.getElementById('fc');fc.onclick=function(){fc.classList.toggle('flip')};fc.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fc.classList.toggle('flip')}};
  document.getElementById('fp').onclick=function(){FI--;vFlash(L)};document.getElementById('fn').onclick=function(){FI=FI<L.length-1?FI+1:0;vFlash(L)}}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function vMatch(L){var set=shuf(L).slice(0,6),left=shuf(set),right=shuf(set),sel=null,done=0,miss=0;
  var b=document.getElementById('vbody');b.innerHTML='<div class="card"><div class="row" style="justify-content:space-between"><b>Match each word to its meaning</b><span class="mute" id="mst">0 / '+set.length+'</span></div></div><div class="game"><div style="display:grid;gap:10px">'+left.map(function(w){return '<button class="tile" data-l="'+esc(w.w)+'"><b>'+esc(w.w)+'</b></button>'}).join('')+'</div><div style="display:grid;gap:10px">'+right.map(function(w){return '<button class="tile" data-r="'+esc(w.w)+'">'+esc(w.d)+'</button>'}).join('')+'</div></div><div class="row" style="margin-top:14px"><button class="btn g" id="again">🔄 New round</button></div>';
  b.querySelectorAll('[data-l]').forEach(function(t){t.onclick=function(){b.querySelectorAll('[data-l]').forEach(function(x){x.classList.remove('sel')});t.classList.add('sel');sel=t;speak(t.dataset.l)}});
  b.querySelectorAll('[data-r]').forEach(function(t){t.onclick=function(){speak(t.textContent);if(!sel){toast('Tap a word first');return}if(sel.dataset.l===t.dataset.r){sel.classList.remove('sel');sel.classList.add('ok');t.classList.add('ok');good();done++;sel=null;document.getElementById('mst').textContent=done+' / '+set.length;
      if(done===set.length){award('match');toast(miss?'All matched! '+miss+' wrong tries.':'Perfect match! ⭐');confetti()}}else{miss++;bad();t.classList.add('bad');setTimeout(function(){t.classList.remove('bad')},400)}}});
  document.getElementById('again').onclick=function(){vMatch(L)}}
function vHunt(L){var w=L[Math.floor(Math.random()*L.length)],o=shuf([w].concat(shuf(L.filter(function(x){return x!==w})).slice(0,3))),mode=Math.random()<.5?'def':'ear';
  var b=document.getElementById('vbody');b.innerHTML='<div class="qcard" style="max-width:720px"><span class="qtype">'+(mode==='def'?'Read the meaning':'Listen and find')+'</span><div class="qq">'+(mode==='def'?esc(w.d)+sayB(w.d):'Which word do you hear?')+'</div>'+(mode==='ear'?'<button class="btn t" data-say="'+esc(w.w)+'" style="margin-bottom:14px">🔊 Play the word</button>':'')+
  '<div class="opts">'+o.map(function(x,i){return '<div class="orow"><button class="opt" data-h="'+esc(x.w)+'"><span class="k k'+i+'">'+'ABCD'[i]+'</span>'+esc(x.w)+'</button>'+(mode==='def'?'<button class="spk sm" data-say="'+esc(x.w)+'" aria-label="Listen">🔊</button>':'')+'</div>'}).join('')+'</div><div id="hfb"></div></div>';
  if(mode==='ear')setTimeout(function(){speak(w.w)},300);
  b.querySelectorAll('[data-h]').forEach(function(t){t.onclick=function(){var ok=t.dataset.h===w.w;b.querySelectorAll('[data-h]').forEach(function(x){x.disabled=true;if(x.dataset.h===w.w)x.classList.add('ok')});if(!ok)t.classList.add('bad');ok?good():bad();ST.seen[w.w]=1;save();
    document.getElementById('hfb').innerHTML='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?'Spot on! 🎯':'Not this time.')+'</b>'+esc(w.w)+' = '+esc(w.d)+'</div><div class="row" style="margin-top:12px"><button class="btn" id="hn">Next word →</button></div>';document.getElementById('hn').onclick=function(){vHunt(L)}}})}
/* ---------- shared question widget ---------- */
function oRow(i,txt,cls){return '<div class="orow"><button class="opt'+(cls||'')+'" data-v="'+i+'"><span class="k k'+i+'">'+(typeof i==='number'?'ABCDE'[i]:i)+'</span>'+esc(txt)+'</button><button class="spk sm" data-say="'+esc(txt)+'" aria-label="Listen to this answer">🔊</button></div>'}
function sayB(t){return ' <button class="spk sm" data-say="'+esc(String(t).replace(/<[^>]+>/g,''))+'" aria-label="Listen">🔊</button>'}
function norm(s){return String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()}
function mini(q,id,host){var h='<div class="qbox" data-id="'+id+'"><div class="q">'+esc(q.q)+(q.say!==false?' <button class="spk" style="width:30px;height:30px;font-size:14px;vertical-align:middle" data-say="'+esc(q.q)+'" aria-label="Read the question">🔊</button>':'')+'</div>';
  if(q.t==='short')h+='<textarea rows="3" placeholder="Write your answer…" aria-label="Your answer"></textarea><div class="row" style="margin-top:10px"><button class="btn t" data-act="model">Check with the model answer</button></div><div class="out"></div>';
  else if(q.t==='tf')h+='<div class="opts tf">'+'<div class="orow"><button class="opt" data-v="1"><span class="k k1">T</span>True</button><button class="spk sm" data-say="True" aria-label="Listen">🔊</button></div><div class="orow"><button class="opt" data-v="0"><span class="k k3">F</span>False</button><button class="spk sm" data-say="False" aria-label="Listen">🔊</button></div></div><div class="out"></div>';
  else if(q.t==='fill')h+='<div class="row"><input type="text" placeholder="Type your answer" aria-label="Your answer" style="flex:1;min-width:180px"><button class="btn" data-act="fill">Check</button></div><div class="out"></div>';
  else h+='<div class="opts">'+q.o.map(function(o,i){return oRow(i,o)}).join('')+'</div><div class="out"></div>';
  return h+'</div>'}
function bindMini(host,list,prefix){host.querySelectorAll('.qbox').forEach(function(box){var id=box.dataset.id,q=list[+id.split('#')[1]],out=box.querySelector('.out'),key=prefix+':'+id;
  function fin(ok,msg,mine,right,lvl){lvl=lvl||(ok?'ok':'no');box.classList.remove('ok','no','mid');void box.offsetWidth;box.classList.add(lvl);ok?good():(lvl==='mid'?tone(520,.18,'triangle',.12):bad());
    var H={ok:'✅ Correct! Well done',mid:'🟡 Nearly there',no:'❌ Not quite'}[lvl];out.innerHTML='<div class="fb '+lvl+'"><b>'+H+'</b>'+msg+sayB(msg)+'</div>';mark(key);record(prefix,id,q,lvl,mine,right)}
  box.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var v=+b.dataset.v,ans=q.t==='tf'?(q.a?1:0):q.a,ok=v===ans;box.querySelectorAll('.opt').forEach(function(x){x.disabled=true;if(+x.dataset.v===ans)x.classList.add('ok')});if(!ok)b.classList.add('bad');
    var rt=q.t==='tf'?(q.a?'True':'False'):q.o[q.a],mn=q.t==='tf'?(v?'True':'False'):q.o[v];
    fin(ok,(q.t==='tf'?'The answer is '+rt+'. ':ok?'':'The answer is '+esc(String(rt).replace(/[.!?]+$/,''))+'. ')+esc(q.e||''),mn,rt)}});
  var f=box.querySelector('[data-act=fill]');if(f){var inp=box.querySelector('input');var chk=function(){if(!inp.value.trim())return toast('Type an answer first');var ok=q.a.some(function(a){return norm(a)===norm(inp.value)});inp.disabled=true;f.disabled=true;inp.classList.add(ok?'okb':'nob');fin(ok,(ok?'':'Answer: <b style="display:inline">'+esc(q.a[0])+'</b>. ')+esc(q.e||''),inp.value,q.a[0])};f.onclick=chk;inp.onkeydown=function(e){if(e.key==='Enter')chk()}}
  var m=box.querySelector('[data-act=model]');if(m){m.textContent='✔ Submit my answer';m.onclick=function(){var ta=box.querySelector('textarea'),v=ta.value.trim();if(v.length<3){toast('Write your answer first ✍️');ta.focus();return}
    var sc=shortScore(v,q.m),lvl=sc>=.5?'ok':sc>=.28?'mid':'no';m.disabled=true;ta.readOnly=true;ta.classList.add(lvl==='ok'?'okb':lvl==='mid'?'midb':'nob');
    fin(lvl==='ok',(lvl==='ok'?'Your answer matches the model. ':lvl==='mid'?'Some key ideas are there. Compare with the model answer. ':'Read the text again and compare with the model answer. ')+'<span class="model"><b>Model answer</b>'+esc(q.m)+'</span>',v,q.m,lvl);
    var again=document.createElement('button');again.className='btn g';again.style.marginTop='10px';again.textContent='↻ Try again';again.onclick=function(){ta.readOnly=false;ta.className='';m.disabled=false;out.innerHTML='';box.classList.remove('ok','no','mid');ta.focus()};out.appendChild(again)}}})}
var STOP={the:1,and:1,that:1,this:1,with:1,from:1,they:1,them:1,their:1,there:1,were:1,was:1,have:1,has:1,had:1,been:1,will:1,would:1,could:1,should:1,about:1,into:1,also:1,only:1,very:1,because:1,which:1,what:1,when:1,where:1,who:1,whom:1,your:1,you:1,his:1,her:1,she:1,him:1,its:1,are:1,for:1,but:1,not:1,any:1,all:1,one:1,did:1,does:1,text:1,says:1,said:1,than:1,then:1,some:1,more:1,most:1,such:1,each:1,other:1};
function kws(t){return (String(t).toLowerCase().match(/[a-z']+/g)||[]).filter(function(w){return w.length>3&&!STOP[w]}).map(function(w){return w.slice(0,5)})}
function shortScore(ans,model){var K=kws(model),U={};K.forEach(function(k){U[k]=1});K=Object.keys(U);if(!K.length)return 1;var A={};kws(ans).forEach(function(k){A[k]=1});var hit=K.filter(function(k){return A[k]}).length;return hit/Math.min(K.length,12)}
/* every answered question is remembered, and each section's answers go to the teacher */
var RES={};try{RES=JSON.parse(localStorage.getItem('cbg10-res-'+D.key)||'{}')}catch(e){}
function secOf(prefix,id){var g=String(id).split('#')[0];if(prefix==='reading'){var r=(D.reading||[])[+g];return ['reading-'+g,'Reading · '+(r?r.title:''),r?(r.q||[]).length:0]}
  if(prefix==='grammar'){var G=(D.grammar||[])[+g];return ['grammar-'+g,'Grammar · '+(G?G.t:''),G?(G.chk||[]).length:0]}
  if(prefix==='writing'){var W=(D.writing||[])[+g];return ['writing-'+g,'Writing · '+(W?W.t:''),W?(W.tasks||[]).length:0]}
  if(prefix==='lab')return ['lab',(D.lab&&D.lab.name)||'Lab',D.lab?D.lab.items.length:0];return ['analysis','Analysis',(D.analysis&&D.analysis.chk||[]).length]}
var SECT={};
function record(prefix,id,q,lvl,mine,right){var S2=secOf(prefix,id);RES[prefix+':'+id]={s:S2[0],q:String(q.q||q.ask||'').slice(0,90),m:String(mine==null?'':mine).slice(0,140),r:q.t==='short'?'':String(right==null?'':right).slice(0,70),l:lvl,t:Date.now()};
  try{localStorage.setItem('cbg10-res-'+D.key,JSON.stringify(RES))}catch(e){}if(!LINK)return;clearTimeout(SECT[S2[0]]);SECT[S2[0]]=setTimeout(function(){sendSec(S2)},2500)}
function sendSec(S2){var L=Object.keys(RES).map(function(k){return RES[k]}).filter(function(x){return x.s===S2[0]}),ok=L.filter(function(x){return x.l==='ok'}).length;
  var o={u:D.unit+' · '+D.title,sec:S2[1],s:ok,n:S2[2],done:L.length>=S2[2],it:L.map(function(x){return {q:x.q,m:x.m,r:x.r,l:x.l}})},a=JSON.stringify(o);
  while(a.length>1150&&o.it.length){var z=o.it[o.it.length-1];if(z.m.length>40)z.m=z.m.slice(0,40)+'…';else o.it.pop();a=JSON.stringify(o)}
  fsReady().then(function(db){return db.collection('pv/'+LINK.c+'/subs').add({k:'quiz',q:'ev|sec|'+D.key+'~'+S2[0],a:a,t:Date.now()})}).then(function(){if(o.done)toast('📨 Your answers were sent to your teacher ✅')}).catch(function(){})}
/* ---------- reading: word, sentence and passage audio ---------- */
var RI=0,FS=21,RMODE='word',RATE=.85,SEQ=0;
function clean(x){return String(x).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\-]/g,'').replace(/^'+|'+$/g,'')}
var VT=null;function vt(){if(VT)return VT;VT=lookWords().map(function(v){return {w:v.w,t:v.w.split(/\s+/).map(clean).filter(Boolean)}}).filter(function(v){return v.t.length&&(v.t.length>1||v.t[0].length>=3)}).sort(function(a,b){return b.t.length-a.t.length});return VT}
function vmatch(c,i){var L=vt();for(var x=0;x<L.length;x++){var t=L[x].t,ok=true;for(var k=0;k<t.length;k++){var w=c[i+k];if(w==null){ok=false;break}var last=k===t.length-1;if(!(w===t[k]||(last&&w.indexOf(t[k])===0&&w.length-t[k].length<=3)||(last&&/e$/.test(t[k])&&w.indexOf(t[k].slice(0,-1))===0&&/^(ing|ed|ion)$/.test(w.slice(t[k].length-1))))){ok=false;break}}if(ok)return L[x]}return null}
function sentHTML(s,id){var W=s.split(/\s+/).filter(Boolean),c=W.map(clean),out=[],i=0;while(i<W.length){var m=vmatch(c,i),n=m?m.t.length:1;for(var k=0;k<n;k++)out.push('<span class="wd'+(m?' w':'')+'"'+(m?' data-wv="'+esc(m.w)+'"':'')+'>'+esc(W[i+k])+'</span>');i+=n}return '<span class="sen" data-s="'+id+'">'+out.join(' ')+'</span>'}
function textHTML(t,pi,start){var si=start||0;return String(t).split('\n').map(function(line){var S=line.match(/[^.!?]+[.!?]+[”’"')\]]*|[^.!?]+$/g)||[line];return S.map(function(x){x=x.trim();return x?sentHTML(x,pi+'-'+(si++)):''}).join(' ')}).join('<br>')}
function sayEl(el,done){var id=++SEQ,W=[].slice.call(el.querySelectorAll('.wd')),pos=[],txt='';W.forEach(function(w){pos.push(txt.length);txt+=w.textContent+' '});
  document.querySelectorAll('.sen.hl').forEach(function(x){x.classList.remove('hl')});el.classList.add('hl');var p=el.closest('.para');document.querySelectorAll('.para.now').forEach(function(x){if(x!==p)x.classList.remove('now')});if(p){p.classList.add('now');var r=el.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight-110)el.scrollIntoView({behavior:'smooth',block:'center'})}
  var fin=function(){if(id!==SEQ)return;W.forEach(function(w){w.classList.remove('hl')});el.classList.remove('hl');if(done)done()};
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(txt.trim());setVoice(u);u.rate=RATE;
    u.onboundary=function(e){if(id!==SEQ||e.name&&e.name!=='word')return;var j=0;for(var k=0;k<pos.length;k++)if(pos[k]<=e.charIndex)j=k;W.forEach(function(w,k){w.classList.toggle('hl',k===j)})};
    u.onend=fin;u.onerror=fin;speechSynthesis.speak(u)}catch(e){toast('Audio is not available on this device')}}
function playList(L,i){i=i||0;if(i>=L.length){stopRead();return}setPlaying(true);sayEl(L[i],function(){setTimeout(function(){playList(L,i+1)},180)})}
function stopRead(){SEQ++;try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('.hl').forEach(function(x){x.classList.remove('hl')});document.querySelectorAll('.para.now').forEach(function(x){x.classList.remove('now')});setPlaying(false)}
function setPlaying(on){var b=document.getElementById('rpause');if(b){b.hidden=!on;b.textContent='⏸ Pause'}var s=document.getElementById('rstop');if(s)s.hidden=!on}
var HINT={word:'👆 Tap any word: you hear it and see its meaning, part of speech, synonyms and Arabic.',sentence:'📝 Sentence mode: tap any sentence to hear it, word by word.',passage:'📖 Passage mode: tap a paragraph to read from there to the end, or press ▶ Play all.'};
function reading(){var R=D.reading,r=R[RI]||R[0];
  app.innerHTML='<section class="view">'+head('reading','Listen and read on your own: tap a word, a sentence or the whole passage.')+
  (R.length>1?'<div class="chips">'+R.map(function(x,i){return '<button class="chip '+(i===RI?'on':'')+'" data-ri="'+i+'">'+esc(x.title)+'</button>'}).join('')+'</div>':'')+
  '<div class="tools"><div class="seg" role="tablist" aria-label="Audio mode">'+[['word','👆 Tap a word'],['sentence','📝 Sentence'],['passage','📖 Passage']].map(function(m){return '<button role="tab" aria-selected="'+(RMODE===m[0])+'" data-rm="'+m[0]+'">'+m[1]+'</button>'}).join('')+'</div>'+
  '<button class="btn t" id="rall">▶ Play all</button><button class="btn g" id="rpause" hidden>⏸ Pause</button><button class="btn g" id="rstop" hidden>⏹ Stop</button><span style="flex:1"></span><button class="btn g" id="rspd" aria-label="Reading speed">'+(RATE<.8?'🐢 Slow':'🐇 Normal')+'</button><button class="btn g" id="fsm" aria-label="Smaller text">A−</button><button class="btn g" id="fsp" aria-label="Bigger text">A+</button></div>'+
  '<p class="hint" id="rhint">'+HINT[RMODE]+'</p>'+
  '<div class="card" style="background:linear-gradient(135deg,#f6f3ff,#eefcfa)"><div class="row"><span style="font-size:40px">'+(r.em||'📖')+'</span><div style="flex:1"><h3 style="margin:0">'+esc(r.title)+'</h3>'+(r.intro?'<p class="mute" style="margin:4px 0 0">'+esc(r.intro)+' <button class="spk sm" data-say="'+esc(r.intro)+'" aria-label="Listen">🔊</button></p>':'')+'</div></div></div>'+
  '<div id="paras" class="m-'+RMODE+'" style="--fs:'+FS+'px">'+r.paras.map(function(p,i){var txt=typeof p==='string'?p:p.t;return '<div class="para '+(r.poem?'poem':'')+'" data-p="'+i+'"><span class="n">'+(i+1)+'</span><button class="spk" data-pread="'+i+'" aria-label="Play this paragraph">▶</button>'+(p.h?'<h4>'+textHTML(p.h,i+'h')+'</h4>':'')+'<div>'+textHTML(txt,i)+'</div>'+(p.x?'<details style="margin-top:10px;font-style:normal;font-family:Inter"><summary style="cursor:pointer;font-weight:700;color:var(--violet)">💡 Paraphrase</summary><p style="margin:8px 0 0">'+esc(p.x)+' <button class="spk sm" data-say="'+esc(p.x)+'" aria-label="Listen to the paraphrase">🔊</button></p></details>':'')+'</div>'}).join('')+'</div>'+
  ((r.q||[]).length?'<h3 style="margin:26px 0 12px;font-size:24px">Comprehension questions</h3><div id="rq">'+r.q.map(function(q,i){return mini(q,RI+'#'+i)}).join('')+'</div>':'')+'</section>';
  var P=document.getElementById('paras'),sens=function(from){return [].slice.call(P.querySelectorAll('.para')).slice(from||0).reduce(function(m,p){return m.concat([].slice.call(p.querySelectorAll('.sen')))},[])};
  document.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){RMODE=b.dataset.rm;stopRead();var ob=document.querySelector('.bub');if(ob)ob.remove();document.querySelectorAll('[data-rm]').forEach(function(x){x.setAttribute('aria-selected',x===b)});P.className='m-'+RMODE;document.getElementById('rhint').textContent=HINT[RMODE];speak(b.textContent.replace(/[^a-z ]/gi,'').trim()+' mode')}});
  document.getElementById('rall').onclick=function(){playList(sens(0))};
  document.getElementById('rstop').onclick=stopRead;
  document.getElementById('rpause').onclick=function(){var b=this;try{if(speechSynthesis.paused){speechSynthesis.resume();b.textContent='⏸ Pause'}else{speechSynthesis.pause();b.textContent='▶ Resume'}}catch(e){}};
  document.getElementById('rspd').onclick=function(){RATE=RATE<.8?.85:.62;this.textContent=RATE<.8?'🐢 Slow':'🐇 Normal';toast(RATE<.8?'Slow reading on 🐢':'Normal speed 🐇')};
  document.querySelectorAll('[data-pread]').forEach(function(b){b.onclick=function(e){e.stopPropagation();playList([].slice.call(b.closest('.para').querySelectorAll('.sen')))}});
  P.addEventListener('click',function(e){if(e.target.closest('details,button,.bub'))return;var ob=document.querySelector('.bub');if(ob)ob.remove();var w=e.target.closest('.wd'),sn=e.target.closest('.sen'),pa=e.target.closest('.para');
    if(RMODE==='word'&&w){stopRead();wordTap(w);return}
    if(RMODE==='sentence'&&sn){playList([sn]);return}
    if(RMODE==='passage'&&pa){playList(sens(+pa.dataset.p));return}});
  var rq=document.getElementById('rq');if(rq)bindMini(rq,r.q,'reading')}
/* ---------- analysis ---------- */
function analysis(){var A=D.analysis;
  app.innerHTML='<section class="view">'+head('analysis','Tap each card to open it. The evidence comes straight from the text.')+
  '<div class="agrid">'+A.cards.map(function(c,i){return '<div class="an '+(ST.open[i]?'':'')+'" data-an="'+i+'" role="button" tabindex="0" style="--c:'+(c.c||'#efeaff')+'"><div class="top"><div class="ic">'+c.ic+'</div><div><h4>'+esc(c.k)+'</h4><span class="hint">Tap to open</span></div></div><div class="more"><p style="margin:0">'+esc(c.t)+'</p>'+(c.ev||[]).map(function(e){return '<div class="ev">“'+esc(e)+'”</div>'}).join('')+'</div></div>'}).join('')+'</div>'+
  ((A.chk||[]).length?'<h3 style="margin:26px 0 12px;font-size:24px">Think it through</h3><div id="aq">'+A.chk.map(function(q,i){return mini(q,'a#'+i)}).join('')+'</div>':'')+'</section>';
  document.querySelectorAll('[data-an]').forEach(function(c){c.onclick=function(e){if(e.target.closest('.more'))return;c.classList.toggle('open');if(!ST.open[c.dataset.an]){ST.open[c.dataset.an]=1;save();refreshNav()}}});
  var aq=document.getElementById('aq');if(aq)bindMini(aq,A.chk,'analysis')}
/* ---------- grammar ---------- */
var GI=0;
function seg(s){return esc(s).replace(/\{([svto])\|([^}]*)\}/g,function(_,r,t){return '<span class="r-'+r+'">'+t+'</span>'})}
function plain(s){return String(s).replace(/\{[svto]\|([^}]*)\}/g,'$1')}
function grammar(){var G=D.grammar,g=G[GI]||G[0];
  app.innerHTML='<section class="view">'+head('grammar','Rules, colour-coded examples, common mistakes and quick checks.')+
  '<div class="chips">'+G.map(function(x,i){return '<button class="chip '+(i===GI?'on':'')+'" data-gi="'+i+'">'+(x.ic||'')+' '+esc(x.t)+'</button>'}).join('')+'</div>'+
  '<div class="card" style="background:linear-gradient(135deg,#fff5f8,#f3efff)"><h3>'+(g.ic||'🧩')+' '+esc(g.t)+'</h3><p style="margin:0">'+esc(g.intro)+'</p></div>'+
  g.parts.map(function(p,pi){return '<div class="card"><h3>'+esc(p.h)+(p.more?'<button class="info" data-rev="r'+pi+'" aria-label="More about this">i</button>':'')+'</h3>'+(p.form?'<div class="ex" style="background:linear-gradient(135deg,#efeaff,#dff8f5);font-weight:700">🧱 '+seg(p.form)+'</div>':'')+
   (p.rules||[]).map(function(r,i){return '<div class="rule"><i>'+(i+1)+'</i><div>'+esc(r)+'</div></div>'}).join('')+
   (p.ex||[]).map(function(e){return '<div class="ex"><button class="spk" style="width:32px;height:32px;font-size:15px" data-say="'+esc(plain(e))+'" aria-label="Listen">🔊</button><span>'+seg(e)+'</span></div>'}).join('')+
   (p.more?'<div class="reveal" id="r'+pi+'">💡 '+esc(p.more)+'</div>':'')+
   ((p.mist||[]).length?'<p style="margin:14px 0 0;font-weight:700">⚠️ Common mistakes</p>'+p.mist.map(function(m){return '<div class="mist"><div class="w0">✗ '+esc(m[0])+'</div><div class="w1">✓ '+esc(m[1])+'</div></div>'}).join(''):'')+'</div>'}).join('')+
  '<div class="legend"><span class="r-s">subject</span><span class="r-v">verb form</span><span class="r-t">time word / signal</span><span class="r-o">key part</span></div>'+
  ((g.chk||[]).length?'<h3 style="margin:22px 0 12px;font-size:24px">Quick checks</h3><div id="gq">'+g.chk.map(function(q,i){return mini(q,GI+'#'+i)}).join('')+'</div>':'')+'</section>';
  document.querySelectorAll('[data-rev]').forEach(function(b){b.onclick=function(){document.getElementById(b.dataset.rev).classList.toggle('on')}});
  var gq=document.getElementById('gq');if(gq)bindMini(gq,g.chk,'grammar')}
/* ---------- lab (quotations / figures of speech) ---------- */
function lab(){var L=D.lab;
  app.innerHTML='<section class="view">'+head('lab',esc(L.intro))+L.items.map(function(it,i){return '<div class="card" data-lab="'+i+'"><div class="ev" style="font-size:18px;margin:0 0 12px">“'+esc(it.text)+'” <button class="spk" style="width:32px;height:32px;font-size:14px;vertical-align:middle" data-say="'+esc(it.text)+'" aria-label="Listen">🔊</button></div><div class="q" style="font-weight:700;margin-bottom:10px">'+esc(it.ask)+sayB(it.ask)+'</div><div class="opts">'+it.o.map(function(o,j){return oRow(j,o)}).join('')+'</div><div class="out"></div></div>'}).join('')+'</section>';
  document.querySelectorAll('[data-lab]').forEach(function(c){var it=L.items[+c.dataset.lab];c.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var ok=+b.dataset.v===it.a;c.querySelectorAll('.opt').forEach(function(x){x.disabled=true;if(+x.dataset.v===it.a)x.classList.add('ok')});if(!ok)b.classList.add('bad');ok?good():bad();
    c.classList.remove('ok','no');c.classList.add(ok?'ok':'no');c.querySelector('.out').innerHTML='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?'Correct! ✨':'The answer is '+esc(it.o[it.a])+'.')+'</b>'+esc(it.more)+sayB(it.more)+'</div>';mark('lab:'+c.dataset.lab);record('lab',c.dataset.lab,{q:it.text},ok?'ok':'no',it.o[+b.dataset.v],it.o[it.a])}})})}
/* ---------- writing ---------- */
function writing(){var W=D.writing;
  app.innerHTML='<section class="view">'+head('writing','How to plan it, a model to study, and tasks to check yourself.')+W.map(function(w,wi){return '<div class="card"><h3>'+(w.ic||'✍️')+' '+esc(w.t)+'</h3>'+(w.intro?'<p>'+esc(w.intro)+'</p>':'')+(w.tips||[]).map(function(t,i){return '<div class="rule"><i>'+(i+1)+'</i><div>'+esc(t)+'</div></div>'}).join('')+
   (w.phr?'<p style="font-weight:700;margin:14px 0 6px">Useful expressions</p>'+w.phr.map(function(p){return '<div class="kv"><small>'+esc(p[0])+'</small>'+esc(p[1])+'</div>'}).join(''):'')+
   (w.model?'<div class="model" style="margin-top:14px"><p style="font-weight:700;margin:0">📄 '+esc(w.model.title)+'</p>'+w.model.parts.map(function(p,i){var c=['#7c5cff','#19c9b8','#ff9f1c','#ff5d8f','#3b82f6'][i%5];return '<div class="part" style="--c:'+c+'"><div class="lab">'+esc(p[0])+'</div>'+esc(p[1])+'</div>'}).join('')+'</div>':'')+
   ((w.tasks||[]).length?'<p style="font-weight:700;margin:18px 0 8px">✅ Check yourself</p><div data-wt="'+wi+'">'+w.tasks.map(function(q,i){return mini(q,wi+'#'+i)}).join('')+'</div>':'')+
   (w.task?'<div class="kv" style="margin-top:14px;background:#fffaeb"><small>Your writing task</small>'+esc(w.task)+'</div>':'')+'</div>'}).join('')+'</section>';
  document.querySelectorAll('[data-wt]').forEach(function(h){var wi=+h.dataset.wt;bindMini(h,W[wi].tasks,'writing')})}
/* ---------- quiz ---------- */
var Q=null;
function quiz(){app.innerHTML='<section class="view">'+head('quiz','One question at a time, with instant feedback, explanations and your score by skill.')+'<div class="qwrap" id="qw"></div></section>';qStart()}
function qStart(list){var src=list||D.quiz;Q={list:src.map(function(x){var y=JSON.parse(JSON.stringify(x));if(y.t==='mcq'||!y.t){var c=y.o[y.a];y.o=shuf(y.o);y.a=y.o.indexOf(c);y.t='mcq'}return y}),i:0,score:0,wrong:[],per:{},retry:!!list};
  if(!list)Q.list=Q.list;qIntro()}
function qIntro(){var by={};Q.list.forEach(function(x){by[x.s]=(by[x.s]||0)+1});
  document.getElementById('qw').innerHTML='<div class="qcard res"><div style="font-size:64px">🏆</div><h2 style="font-size:32px">'+(Q.retry?'Retry your wrong answers':'Ready for the challenge?')+'</h2><p class="mute">'+Q.list.length+' questions · '+Object.keys(by).map(function(k){return esc(k)+' ('+by[k]+')'}).join(' · ')+'</p>'+(ST.best?'<p style="font-weight:700">Your best score: '+ST.best+'%</p>':'')+'<button class="btn y" id="qgo" style="font-size:18px">Start ▶</button></div>';
  document.getElementById('qgo').onclick=qDraw}
function qDraw(){var x=Q.list[Q.i],N=Q.list.length,T={mcq:'Multiple choice',tf:'True or false',fill:'Fill in the blank',match:'Matching',fix:'Sentence correction'};
  var h='<div class="qtop"><div class="prog"><i style="width:'+(Q.i/N*100)+'%"></i></div><span class="score">⭐ '+Q.score+'</span></div><div class="qcard"><span class="qtype">'+(T[x.t]||'Question')+' · '+esc(x.s)+'</span><span class="mute" style="float:right;font-weight:700">'+(Q.i+1)+' / '+N+'</span><div class="qq">'+esc(x.q)+' <button class="spk" style="width:34px;height:34px;font-size:15px;vertical-align:middle" data-say="'+esc(x.q)+'" aria-label="Read the question">🔊</button></div>';
  if(x.t==='tf')h+='<div class="opts tf"><div class="orow"><button class="opt" data-v="1"><span class="k k1">T</span>True</button><button class="spk sm" data-say="True" aria-label="Listen">🔊</button></div><div class="orow"><button class="opt" data-v="0"><span class="k k3">F</span>False</button><button class="spk sm" data-say="False" aria-label="Listen">🔊</button></div></div>';
  else if(x.t==='fill'||x.t==='fix')h+='<div class="row"><input type="text" id="qin" placeholder="'+(x.t==='fix'?'Write the correct sentence':'Type the missing word(s)')+'" style="flex:1;min-width:200px" aria-label="Your answer"><button class="btn" id="qchk">Check</button></div>';
  else if(x.t==='match'){var R=shuf(x.pairs);h+='<p class="mute" style="margin-top:-6px">Tap an item on the left, then its partner on the right.</p><div class="game"><div style="display:grid;gap:10px">'+x.pairs.map(function(p,i){return '<button class="tile" data-l="'+i+'"><b>'+esc(p[0])+'</b></button>'}).join('')+'</div><div style="display:grid;gap:10px">'+R.map(function(p){return '<button class="tile" data-r="'+x.pairs.indexOf(p)+'">'+esc(p[1])+'</button>'}).join('')+'</div></div>'}
  else h+='<div class="opts">'+x.o.map(function(o,i){return oRow(i,o)}).join('')+'</div>';
  h+='<div id="qfb"></div></div>';document.getElementById('qw').innerHTML=h;
  var w=document.getElementById('qw');
  w.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var v=+b.dataset.v,ans=x.t==='tf'?(x.a?1:0):x.a;w.querySelectorAll('.opt').forEach(function(o){o.disabled=true;if(+o.dataset.v===ans)o.classList.add('ok')});if(v!==ans)b.classList.add('bad');qDone(v===ans,x.t==='tf'?(x.a?'True':'False'):x.o[x.a],x.t==='tf'?(v?'True':'False'):x.o[v])}});
  var c=document.getElementById('qchk');if(c){var inp=document.getElementById('qin');inp.focus();var f=function(){if(!inp.value.trim())return toast('Type your answer first');inp.disabled=true;c.disabled=true;qDone(x.a.some(function(a){return norm(a)===norm(inp.value)}),x.a[0],inp.value)};c.onclick=f;inp.onkeydown=function(e){if(e.key==='Enter')f()}}
  if(x.t==='match'){var sel=null,miss=0,got=0;w.querySelectorAll('[data-l]').forEach(function(t){t.onclick=function(){w.querySelectorAll('[data-l]').forEach(function(z){z.classList.remove('sel')});t.classList.add('sel');sel=t;speak(t.textContent)}});
    w.querySelectorAll('[data-r]').forEach(function(t){t.onclick=function(){speak(t.textContent);if(!sel)return toast('Tap an item on the left first');if(sel.dataset.l===t.dataset.r){sel.classList.add('ok');sel.classList.remove('sel');t.classList.add('ok');got++;sel=null;tone(760,.1,'triangle');if(got===x.pairs.length)qDone(miss===0,'All pairs matched',miss+' wrong tries')}else{miss++;bad();t.classList.add('bad');setTimeout(function(){t.classList.remove('bad')},400)}}})}}
var CHEER=['Brilliant! 🎉','Superb! ⭐','You nailed it! 💪','Excellent! 🌟','Top answer! 🚀'];
function qDone(ok,right,mine){var x=Q.list[Q.i];Q.per[x.s]=Q.per[x.s]||[0,0];Q.per[x.s][1]++;if(ok){Q.score++;Q.per[x.s][0]++;good()}else{bad();Q.wrong.push({x:x,mine:mine})}
  var last=Q.i===Q.list.length-1;document.getElementById('qfb').innerHTML='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?CHEER[Q.i%5]:'Not quite — keep going!')+'</b>'+(ok||x.t==='match'?'':'Correct answer: <b style="display:inline">'+esc(right)+'</b>. ')+esc(x.e||'')+sayB((ok||x.t==='match'?'':'Correct answer: '+right+'. ')+(x.e||''))+'</div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" id="qn">'+(last?'See my results 🏁':'Next →')+'</button></div>';
  var n=document.getElementById('qn');n.focus();n.onclick=function(){if(last)qEnd();else{Q.i++;qDraw()}}}
function qEnd(){var N=Q.list.length,p=Math.round(Q.score/N*100);if(!Q.retry&&p>ST.best){ST.best=p;save();refreshNav()}if(p>=80){if(!Q.retry)award('quiz');confetti()}
  var msg=p===100?'Perfect score! You are a star! 🌟':p>=80?'Excellent work — you really know this!':p>=60?'Good job! Retry the wrong ones to master them.':'Keep practising — every try makes you stronger!';
  document.getElementById('qw').innerHTML='<div class="qcard res"><div class="ring" style="--p:'+p+'"><div><span><b>'+p+'%</b><small>'+Q.score+' / '+N+'</small></span></div></div><h2 style="font-size:28px">'+msg+'</h2>'+
  '<div class="skills">'+Object.keys(Q.per).map(function(k){var a=Q.per[k];return '<div class="sk"><span>'+esc(k)+'</span><div class="bar"><i style="width:'+(a[0]/a[1]*100)+'%"></i></div><span>'+a[0]+'/'+a[1]+'</span></div>'}).join('')+'</div>'+
  '<div class="row" style="justify-content:center">'+(Q.wrong.length?'<button class="btn y" id="qr">🔁 Retry wrong answers ('+Q.wrong.length+')</button>':'')+'<button class="btn g" id="qa">Start again</button></div>'+
  (Q.wrong.length?'<h3 style="text-align:left;margin:22px 0 6px">Review</h3>'+Q.wrong.map(function(w){var x=w.x;return '<div class="rv"><b>'+esc(x.q)+'</b><br><span style="color:#a1173f">Your answer: '+esc(w.mine)+'</span>'+(x.t==='match'?'':'<br><span style="color:#0f6b34;font-weight:700">Correct: '+esc(x.t==='tf'?(x.a?'True':'False'):x.t==='mcq'?x.o[x.a]:x.a[0])+'</span>')+(x.e?'<br><small class="mute">'+esc(x.e)+'</small>':'')+'</div>'}).join(''):'')+'</div>';
  if(!Q.retry&&LINK){var box=document.createElement('p');box.className='sent';document.querySelector('.res').insertBefore(box,document.querySelector('.res .skills'));sendReport(Q.score,N,JSON.parse(JSON.stringify(Q.per)),Q.wrong,box)}
  var r=document.getElementById('qr');if(r)r.onclick=function(){var L=Q.wrong.map(function(w){var y=JSON.parse(JSON.stringify(w.x));return y});qStart(L)};document.getElementById('qa').onclick=function(){qStart()}}
/* ---------- send results to the teacher (when opened as a ClassBuzz mission) ---------- */
var LINK=null;try{var QS=new URLSearchParams(location.search),lc=(QS.get('c')||'').replace(/[^A-Za-z0-9]/g,''),lm=(QS.get('m')||'').replace(/[^A-Za-z0-9_-]/g,'');
  if(lc&&lm)localStorage.setItem('cbg10-link-'+D.key,JSON.stringify({c:lc,m:lm}));LINK=JSON.parse(localStorage.getItem('cbg10-link-'+D.key)||'null');if(!LINK){var sc=(localStorage.getItem('cb_my_code')||'').replace(/[^A-Za-z0-9]/g,'');if(sc)LINK={c:sc,m:''}}}catch(e){}
function loadJs(src){return new Promise(function(ok,no){var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
var FS=null;function fsReady(){if(FS)return Promise.resolve(FS);var base='https://www.gstatic.com/firebasejs/10.14.1/';
  return (window.firebase?Promise.resolve():loadJs(base+'firebase-app-compat.js').then(function(){return loadJs(base+'firebase-firestore-compat.js')})).then(function(){return window.CLASSBUZZ_FIREBASE?0:loadJs('../firebase-config.js')}).then(function(){return window.cbPvSend?0:loadJs('../pvsend.js').catch(function(){})}).then(function(){if(!(firebase.apps&&firebase.apps.length))firebase.initializeApp(window.CLASSBUZZ_FIREBASE);FS=firebase.firestore();return FS})}
function reportText(score,N,per,wrong){var o={u:D.unit,s:score,n:N,k:{},p:{},w:[]};Object.keys(per).forEach(function(k){o.k[k]=per[k]});ORDER.filter(function(k){return k!=='quiz'}).forEach(function(k){o.p[SEC[k][0]]=prog(k)});
  var w=wrong.map(function(x){var q=x.x;return String(q.q).slice(0,70)+' → '+String(x.mine).slice(0,30)});while(w.length&&JSON.stringify(Object.assign({},o,{w:w})).length>900)w.pop();o.w=w;return JSON.stringify(o)}
function sendReport(score,N,per,wrong,el){if(!LINK)return;var a=reportText(score,N,per,wrong),set=function(t,c){if(el){el.textContent=t;el.className='sent '+(c||'')}};set('📨 Sending your result to your teacher…');
  fsReady().then(function(db){var col=db.collection('pv/'+LINK.c+'/subs'),t=Date.now();
    if(!LINK.m)return col.add({k:'quiz',q:'ev|lesson|'+D.key,a:a,t:t});
    return col.add({k:'done',h:LINK.m,v:true,a:a,t:t}).catch(function(){return col.add({k:'done',h:LINK.m,v:true,t:t}).then(function(){return col.add({k:'quiz',q:'pg|'+LINK.m,a:a,t:t+1})})})})
  .then(function(){set('✅ Sent! Your teacher can see your score.','ok');toast('📨 Your teacher got your result!')})
  .catch(function(){set('⚠️ Could not send. Check your internet, then tap here to try again.','no');if(el)el.onclick=function(){sendReport(score,N,per,wrong,el)}})}
function logView(){if(!LINK)return;try{if(sessionStorage.getItem('cbv-'+D.key))return;sessionStorage.setItem('cbv-'+D.key,'1')}catch(e){}
  fsReady().then(function(db){return db.collection('pv/'+LINK.c+'/subs').add({k:'quiz',q:'ev|view|'+D.key,a:(function(){var o={title:D.unit+' · '+D.title,secs:secMap()},a=JSON.stringify(o);while(a.length>1150&&o.secs.length){o.secs.pop();a=JSON.stringify(o)}return a})(),t:Date.now()})}).catch(function(){})}
setTimeout(logView,1500);
var VPREF='US';
/* ---------- clear voice: the best English voice on this phone (never the novelty voices) ---------- */
var NOVV=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley|deranged|hysterical/i,BV=null;
function bestVoice(){if(BV)return BV;var V=[];try{V=speechSynthesis.getVoices()||[]}catch(e){}
  V=V.filter(function(v){return /^en[-_]/i.test(v.lang)&&!NOVV.test(v.name)});if(!V.length)return null;
  var sc=function(v){var n=v.name,s=0;if(/siri/i.test(n))s+=40;if(/premium|enhanced|natural|neural|online/i.test(n))s+=30;if(/google/i.test(n))s+=22;
    if(/daniel|serena|kate|arthur|martha|samantha|karen|moira|tessa|libby|sonia|ryan|aria|jenny|ava|allison|susan/i.test(n))s+=14;
    if(new RegExp(VPREF,'i').test(v.lang))s+=10;else if(/GB|US/i.test(v.lang))s+=6;if(v.localService)s+=2;return s};
  BV=V.sort(function(a,b){return sc(b)-sc(a)})[0];return BV}
try{speechSynthesis.onvoiceschanged=function(){BV=null;bestVoice()};bestVoice()}catch(e){}
function setVoice(u){var v=bestVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang=VPREF==='GB'?'en-GB':'en-US';u.pitch=1}
function speak(t,rate,cb){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/[_…]{2,}/g,' blank ').replace(/[‘’]/g,"'").replace(/[“”]/g,'"'));setVoice(u);u.rate=rate||.88;if(cb){u.onend=cb;u.onerror=cb}speechSynthesis.speak(u)}catch(e){toast('Audio is not available on this device')}}
window.cbSpeak=speak;
/* ---------- tap any word: meaning, part of speech, synonyms and Arabic ---------- */
var IRR={was:'be',were:'be',is:'be',are:'be',am:'be',been:'be',had:'have',has:'have',did:'do',does:'do',done:'do',kept:'keep',got:'get',saw:'see',seen:'see',began:'begin',begun:'begin',found:'find',felt:'feel',made:'make',went:'go',gone:'go',came:'come',took:'take',taken:'take',thought:'think',told:'tell',said:'say',knew:'know',known:'know',left:'leave',lost:'lose',met:'meet',ran:'run',sent:'send',spent:'spend',stood:'stand',understood:'understand',wrote:'write',written:'write',gave:'give',given:'give',brought:'bring',bought:'buy',caught:'catch',taught:'teach',fell:'fall',fallen:'fall',held:'hold',won:'win',men:'man',women:'woman',children:'child',people:'person',better:'good',best:'good',worse:'bad',worst:'bad',ate:'eat',eaten:'eat',drove:'drive',driven:'drive',broke:'break',broken:'break',chose:'choose',chosen:'choose',spoke:'speak',spoken:'speak',woke:'wake',grew:'grow',grown:'grow',threw:'throw',thrown:'throw',flew:'fly',drew:'draw',wore:'wear',sold:'sell',heard:'hear',paid:'pay',led:'lead',fed:'feed',fought:'fight',hid:'hide',hidden:'hide',rose:'rise',risen:'rise',shook:'shake',sang:'sing',sung:'sing',swam:'swim',hung:'hang',stuck:'stick',struck:'strike',meant:'mean',built:'build',slept:'sleep',dealt:'deal',learnt:'learn',sat:'sit',mice:'mouse',feet:'foot',teeth:'tooth',lives:'life',wives:'wife',knives:'knife',leaves:'leaf',halves:'half',thee:'you',thou:'you',thy:'your',thine:'your',art:'are',hath:'has',doth:'does',dost:'do',shalt:'shall',wilt:'will'};
var CONTR=[["won't",'will not'],["can't",'cannot'],["shan't",'shall not'],["n't",' not'],["'ll",' will'],["'ve",' have'],["'re",' are'],["'m",' am'],["'d",' had / would'],["'s",' is / has (or shows owning)']];
var POSN={n:'noun',v:'verb',adj:'adjective',adv:'adverb',prep:'preposition',conj:'conjunction',pron:'pronoun',phr:'phrase',idiom:'idiom','phr v':'phrasal verb','phrasal v':'phrasal verb',det:'determiner',interj:'interjection',excl:'exclamation'};
function posName(p){p=String(p||'').trim();return POSN[p.toLowerCase().replace(/\.$/,'')]||p}
function lemmas(w){var L=[w],add=function(x){if(x&&x.length>1&&L.indexOf(x)<0)L.push(x)};if(IRR[w])add(IRR[w]);
  if(/ies$/.test(w))add(w.slice(0,-3)+'y');if(/ied$/.test(w))add(w.slice(0,-3)+'y');
  if(/ing$/.test(w)){var b=w.slice(0,-3);add(b);add(b+'e');if(/(.)\1$/.test(b))add(b.slice(0,-1))}
  if(/ed$/.test(w)){var c=w.slice(0,-2);add(c);add(w.slice(0,-1));if(/(.)\1$/.test(c))add(c.slice(0,-1))}
  if(/es$/.test(w))add(w.slice(0,-2));if(/s$/.test(w)&&!/ss$/.test(w))add(w.slice(0,-1));
  if(/ily$/.test(w))add(w.slice(0,-3)+'y');if(/ly$/.test(w))add(w.slice(0,-2));if(/est$/.test(w))add(w.slice(0,-3));if(/er$/.test(w))add(w.slice(0,-2));return L}
var DC={};try{DC=JSON.parse(localStorage.getItem('cb-dict')||'{}')}catch(e){}
function dcSave(){try{var k=Object.keys(DC);if(k.length>500)k.slice(0,k.length-500).forEach(function(x){delete DC[x]});localStorage.setItem('cb-dict',JSON.stringify(DC))}catch(e){}}
function getJ(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
function dictLook(w){if(DC['d:'+w]!==undefined)return Promise.resolve(DC['d:'+w]);var L=lemmas(w),i=0;
  var next=function(){if(i>=L.length){DC['d:'+w]=null;dcSave();return null}var x=L[i++];return getJ('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(x)).then(function(j){
    var M=[],syn=[],ex='';(j||[]).forEach(function(e){(e.meanings||[]).forEach(function(m){var D0=(m.definitions||[]).slice().sort(function(a,b){return a.definition.length-b.definition.length}),d=(m.definitions||[])[0];
      if(d&&!M.some(function(z){return z.p===m.partOfSpeech}))M.push({p:m.partOfSpeech,d:d.definition.length>140&&D0[0]?D0[0].definition:d.definition});
      (m.synonyms||[]).concat(d&&d.synonyms||[]).forEach(function(s){if(syn.indexOf(s)<0&&s!==x&&s.length<22)syn.push(s)});if(!ex&&d&&d.example)ex=d.example})});
    if(!M.length)return next();var o={base:x,m:M.slice(0,3),syn:syn.slice(0,5),ex:ex};DC['d:'+w]=o;dcSave();return o},next)};
  return Promise.resolve(next()).catch(function(){return null})}
function arLook(w){if(DC['a:'+w])return Promise.resolve(DC['a:'+w]);return getJ('https://api.mymemory.translated.net/get?q='+encodeURIComponent(w)+'&langpair=en|ar').then(function(j){var t=String(j&&j.responseData&&j.responseData.translatedText||'').trim();if(!/[؀-ۿ]/.test(t))return '';DC['a:'+w]=t;dcSave();return t}).catch(function(){return ''})}
var WL={},WLT=0;
function wordsSend(){if(!LINK)return;var L=Object.keys(WL),o={u:D.unit+' · '+D.title,w:L},a=JSON.stringify(o);while(a.length>1100&&o.w.length){o.w.shift();a=JSON.stringify(o)}
  fsReady().then(function(db){return db.collection('pv/'+LINK.c+'/subs').add({k:'quiz',q:'ev|words|'+D.key,a:a,t:Date.now()})}).catch(function(){})}
function wsClose(){var s=document.querySelector('.wsheet');if(s)s.remove()}
function wordTap(el){var raw=el.textContent.replace(/[’‘]/g,"'").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''),key=raw.toLowerCase();if(!raw)return;
  document.querySelectorAll('.wd.on').forEach(function(x){x.classList.remove('on')});el.classList.add('on');speak(raw,RATE<.9?.6:.82);
  var cx='',base=key;for(var c=0;c<CONTR.length;c++){var k=CONTR[c][0];if(key.length>k.length&&key.slice(-k.length)===k||key===k){cx=CONTR[c][0].length>4&&key===k?CONTR[c][1]:(key.slice(0,-k.length)+CONTR[c][1]);base=key===k?key:key.slice(0,-k.length);break}}
  var V=el.dataset.wv?findWord(el.dataset.wv):null;if(!V){var Ls=lemmas(base);for(var i=0;i<Ls.length&&!V;i++)V=findWord(Ls[i])}
  if(V){ST.seen[V.w]=1;save()}WL[V?V.w:base]=1;clearTimeout(WLT);WLT=setTimeout(wordsSend,6000);
  wsClose();var s=document.createElement('div');s.className='wsheet';s.setAttribute('role','dialog');s.setAttribute('aria-label','Meaning of '+raw);
  var show=V&&V.w.toLowerCase()!==key?V.w:raw;
  s.innerHTML='<button class="x" data-wsx aria-label="Close">✕</button><div class="wsh"><b>'+esc(show)+'</b><button class="spk sm" data-say="'+esc(show)+'" aria-label="Hear it">🔊</button><button class="spk sm" data-sayslow="'+esc(show)+'" aria-label="Hear it slowly">🐢</button></div>'+
   ((V&&V.ipa)?'<div class="wipa">/'+esc(V.ipa)+'/</div>':'')+'<div id="wpos">'+(V&&V.pos?'<span class="wpos">'+esc(posName(V.pos))+'</span>':'')+'</div>'+
   (cx?'<div class="kv"><small>Short form</small>'+esc(raw)+' = <b>'+esc(cx)+'</b></div>':'')+
   '<div class="kv"><small>Meaning</small><span id="wmean">'+(V?esc(V.d):'<i class="mute">Looking it up…</i>')+'</span></div>'+
   '<div class="kv"><small>Synonyms</small><span id="wsyn">'+(V&&V.syn?String(V.syn).split(/\s*[,;]\s*/).map(function(x){return '<span class="syn">'+esc(x)+'</span>'}).join(''):'<i class="mute">…</i>')+'</span></div>'+
   '<div class="kv war"><small>بالعربي · Arabic</small><span id="war" dir="rtl" lang="ar">'+(V&&V.ar?esc(V.ar):'<i class="mute">…</i>')+'</span></div>'+
   ((V&&V.ex)?'<div class="kv"><small>Example</small>'+esc(V.ex)+' <button class="spk sm" data-say="'+esc(V.ex)+'" aria-label="Listen">🔊</button></div>':'<div class="kv" id="wex" hidden></div>');
  document.body.appendChild(s);setTimeout(function(){var r=el.getBoundingClientRect(),t=s.getBoundingClientRect().top;if(r.bottom>t-12)window.scrollBy({top:r.bottom-t+70,behavior:'smooth'})},40);
  var lk=(V?V.w:base).toLowerCase(),still=function(){return document.body.contains(s)};
  if(!(V&&V.ar))arLook(lk).then(function(t){if(!still())return;var e=document.getElementById('war');e.innerHTML=t?esc(t):'<i class="mute">—</i>'});
  if(!(V&&V.syn)||!V){if(lk.indexOf(' ')>=0&&V){document.getElementById('wsyn').innerHTML='<i class="mute">—</i>';return}
    dictLook(lk.split(' ')[0]).then(function(o){if(!still())return;var sy=document.getElementById('wsyn'),mn=document.getElementById('wmean'),ps=document.getElementById('wpos');
      if(!o){if(!V)mn.innerHTML='<i class="mute">No meaning found. Ask your teacher about this word.</i>';sy.innerHTML='<i class="mute">—</i>';return}
      sy.innerHTML=o.syn.length?o.syn.map(function(x){return '<span class="syn" data-say="'+esc(x)+'">'+esc(x)+'</span>'}).join(''):'<i class="mute">—</i>';
      if(!V){ps.innerHTML=o.m.map(function(m){return '<span class="wpos">'+esc(m.p)+'</span>'}).join(' ')+(o.base!==lk?' <span class="mute" style="font-size:13px">from <b>'+esc(o.base)+'</b></span>':'');
        mn.innerHTML=o.m.length>1?'<ol class="wml">'+o.m.map(function(m){return '<li><em>'+esc(m.p)+':</em> '+esc(m.d)+'</li>'}).join('')+'</ol>':esc(o.m[0].d);
        if(o.ex){var ex=document.getElementById('wex');if(ex){ex.hidden=false;ex.innerHTML='<small>Example</small>'+esc(o.ex)}}}})}}
document.addEventListener('click',function(e){if(e.target.closest('[data-wsx]')){wsClose();document.querySelectorAll('.wd.on').forEach(function(x){x.classList.remove('on')})}},true);
/* ---------- no code yet? ask once, so the teacher sees the work ---------- */
function secMap(){var L=[];try{(D.reading||[]).forEach(function(r,i){if((r.q||[]).length)L.push(secOf('reading',i+'#0'))});if(D.analysis&&(D.analysis.chk||[]).length)L.push(secOf('analysis','a#0'));(D.grammar||[]).forEach(function(g,i){if((g.chk||[]).length)L.push(secOf('grammar',i+'#0'))});if(D.lab&&(D.lab.items||[]).length)L.push(secOf('lab','0#0'));(D.writing||[]).forEach(function(w,i){if((w.tasks||[]).length)L.push(secOf('writing',i+'#0'))})}catch(e){}
  return L.map(function(x){return [x[0],String(x[1]).slice(0,34),x[2]]})}
function codeAsk(){if(LINK||document.getElementById('cbcode'))return;try{if(sessionStorage.getItem('cbcode-no'))return}catch(e){}
  var b=document.createElement('div');b.id='cbcode';b.className='cbcode';b.innerHTML='<b>📨 Send your work to your teacher</b><small>Type your ClassBuzz code once. Your teacher will see everything you do on this page.</small><div class="row"><input id="cbci" inputmode="text" autocapitalize="characters" placeholder="Your code" aria-label="Your ClassBuzz code"><button class="btn" id="cbcs">Save</button><button class="btn g" id="cbcx">Later</button></div>';
  document.body.appendChild(b);
  document.getElementById('cbcx').onclick=function(){try{sessionStorage.setItem('cbcode-no','1')}catch(e){}b.remove()};
  document.getElementById('cbcs').onclick=function(){var c=document.getElementById('cbci').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Type your full code');return}
    fsReady().then(function(db){return db.doc('pv/'+c).get()}).then(function(s){if(!s.exists){toast('This code is not right. Check it with your teacher.');return}
      try{localStorage.setItem('cb_my_code',c)}catch(e){}LINK={c:c,m:''};b.remove();toast('✅ Saved! Your teacher will see your work.');try{sessionStorage.removeItem('cbv-'+D.key)}catch(e){}logView();
      var seen={};Object.keys(RES).forEach(function(k){var r=RES[k];if(!seen[r.s]){seen[r.s]=1;var p=k.split(':')[0],id=k.slice(p.length+1);sendSec(secOf(p,id))}});if(Object.keys(WL).length)wordsSend()}).catch(function(){toast('No internet. Try again.')})}}
setTimeout(codeAsk,2500);

/* ---------- events ---------- */
document.addEventListener('click',function(e){var t=e.target.closest('[data-go],[data-say],[data-sayslow],[data-close],[data-vg],[data-vm],[data-ri],[data-gi],[data-word],[data-wd],.modal');if(!t)return;
  if(t.classList.contains('modal')&&e.target===t){t.remove();return}
  if(t.hasAttribute('data-close')){t.closest('.modal').remove();return}
  if(t.dataset.say!==undefined){e.stopPropagation();speak(t.dataset.say);return}
  if(t.dataset.sayslow!==undefined){speak(t.dataset.sayslow,.55);return}
  if(t.dataset.go){go(t.dataset.go);return}
  if(t.dataset.vg!==undefined){VG=+t.dataset.vg;FI=0;vocab();return}
  if(t.dataset.vm){VM=t.dataset.vm;vocab();return}
  if(t.dataset.ri!==undefined){RI=+t.dataset.ri;reading();return}
  if(t.dataset.gi!==undefined){GI=+t.dataset.gi;grammar();return}
  if(t.dataset.word){wordModal(findWord(t.dataset.word));return}
  if(t.dataset.wd){wordModal(findWord(t.dataset.wd));return}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=document.querySelector('.modal');if(m)m.remove()}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-word],[data-wd],[data-an]')){e.preventDefault();e.target.click()}});
try{speechSynthesis.getVoices()}catch(e){}
shell();var h=(location.hash||'').slice(1);go(SEC[h]&&(h==='home'||ORDER.indexOf(h)>=0)?h:'home');
})();
