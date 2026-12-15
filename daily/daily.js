/* ClassBuzz · daily Surprise Box: one short box a day. The next box opens the day after the last one was finished.
   Each finished box is sent to the teacher's Report as one part ("ev|sec|<key>~dN"). Opened without a student code it is a preview. */
(function(){
'use strict';
var D=DAILY,N=D.days.length,app=document.getElementById('app'),QS=new URLSearchParams(location.search);
var code='',mis='';try{code=(QS.get('c')||'').replace(/[^A-Za-z0-9]/g,'');mis=(QS.get('m')||'').replace(/[^A-Za-z0-9_-]/g,'');
  var lk=JSON.parse(localStorage.getItem('cbd-link-'+D.key)||'null')||{};if(code)localStorage.setItem('cbd-link-'+D.key,JSON.stringify({c:code,m:mis||(lk.c===code?lk.m:'')}));else if(!QS.get('preview')&&lk.c)code=lk.c;if(!mis&&lk.c===code)mis=lk.m||''}catch(e){}
var PV=!code||!!QS.get('preview'),KEY='cbd-'+D.key+'-'+(PV?'preview':code),ST={done:{},miss:{},cur:null};
try{Object.assign(ST,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function dstr(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function toast(t){var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2800)}

/* ---------- voice and sounds ---------- */
var BV=null,NOV=/albert|bad news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley/i;
function voice(){if(BV)return BV;var V=[];try{V=speechSynthesis.getVoices()||[]}catch(e){}V=V.filter(function(v){return/^en[-_]/i.test(v.lang)&&!NOV.test(v.name)});
  var sc=function(v){return(/US/i.test(v.lang)?20:0)+(/siri|premium|enhanced|natural|neural|online/i.test(v.name)?15:0)+(/google|samantha|ava|allison|aria|jenny/i.test(v.name)?8:0)};
  return BV=V.sort(function(a,b){return sc(b)-sc(a)})[0]||null}
try{speechSynthesis.onvoiceschanged=function(){BV=null}}catch(e){}
function say(t,r,cb){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/_+/g,' blank ').replace(/[“”]/g,''));u.lang='en-US';var v=voice();if(v)u.voice=v;u.rate=r||.82;if(cb){u.onend=cb;u.onerror=cb}speechSynthesis.speak(u)}catch(e){if(cb)cb()}}
var AC=null;function tone(L){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();L.forEach(function(x){var t=AC.currentTime+x[1],o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=x[0];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.26);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.3)})}catch(e){}}
var good=function(){tone([[660,0],[880,.1]])},bad=function(){tone([[300,0],[230,.13]])},tada=function(){tone([[523,0],[659,.12],[784,.24],[1047,.38]])};

/* ---------- reports ---------- */
var FS=null;function js(s){return new Promise(function(ok,no){var x=document.createElement('script');x.src=s;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
function fs(){if(FS)return FS;var b='https://www.gstatic.com/firebasejs/10.14.1/';FS=js(b+'firebase-app-compat.js').then(function(){return js(b+'firebase-firestore-compat.js')}).then(function(){return js('../firebase-config.js')}).then(function(){return js('../pvsend.js')}).then(function(){if(!(firebase.apps&&firebase.apps.length))firebase.initializeApp(window.CLASSBUZZ_FIREBASE);return firebase.firestore()});FS.catch(function(){FS=null});return FS}
function post(o){if(PV)return Promise.resolve();return fs().then(function(db){return db.collection('pv/'+code+'/subs').add(Object.assign({t:Date.now()},o))})}
function secs(){return D.days.map(function(d,i){return['d'+(i+1),'Day '+(i+1)+' · '+d.t]})}
function report(i,C,fin){var d=D.days[i],o={u:'Surprise Box',sec:'Day '+(i+1)+' · '+d.t,s:C.ok,n:C.tot,done:!!fin,it:C.it.slice()},a=JSON.stringify(o);
  /* keep every wrong answer; drop right ones first if the report is too long */
  while(a.length>1150&&o.it.length){var k=o.it.findIndex(function(x){return x.l==='ok'});o.it.splice(k<0?o.it.length-1:k,1);a=JSON.stringify(o)}return{k:'quiz',q:'ev|sec|'+D.key+'~d'+(i+1),a:a}}
function flushQ(){if(PV||!ST.out||!ST.out.length)return Promise.resolve(true);var L=ST.out.slice();return L.reduce(function(p,o){return p.then(function(){return post(o)}).then(function(){ST.out=ST.out.filter(function(x){return x.a!==o.a||x.q!==o.q});save()})},Promise.resolve()).then(function(){return true},function(){return false})}
/* another phone: take finished days from her ClassBuzz page */
function pull(){if(PV)return;fs().then(function(db){return db.doc('pv/'+code).get()}).then(function(s){var g=s.exists?(s.data().got||[]):[],ch=false;g.forEach(function(x){var m=new RegExp('^'+D.key+'~d(\\d+)$').exec(x.h||'');if(!m||x.q!=='sec')return;var o={};try{o=JSON.parse(x.a)}catch(e){}var i=m[1]-1;if(o.done&&!ST.done[i]){ST.done[i]={t:x.t,s:o.s,n:o.n};ch=true}});if(ch){save();if(!CUR)home()}}).catch(function(){})}

/* ---------- which box is open today ---------- */
function state(){var i=0;while(i<N&&ST.done[i])i++;var last=0;Object.keys(ST.done).forEach(function(k){last=Math.max(last,ST.done[k].t)});return{i:i,ready:i<N&&(PV||!last||dstr(last)<dstr(Date.now())),end:i>=N}}
var GIFT='<svg viewBox="0 0 210 200" aria-hidden="true"><ellipse cx="105" cy="188" rx="78" ry="8" fill="#0b4f45" opacity=".14"/><text class="pop" x="105" y="104" text-anchor="middle">EMO</text><path d="M35 90h140v88a10 10 0 0 1-10 10H45a10 10 0 0 1-10-10z" fill="#12806d"/><path d="M35 90h140v16H35z" fill="#0b4f45" opacity=".35"/><path d="M92 90h26v98H92z" fill="#f4b63f"/><g class="lid"><rect x="25" y="62" width="160" height="32" rx="9" fill="#17957f"/><path d="M92 62h26v32H92z" fill="#ffc95e"/><path d="M105 62C84 22 46 30 60 52c8 11 30 11 45 10zM105 62c21-40 59-32 45-10-8 11-30 11-45 10z" fill="#f4b63f"/><circle cx="105" cy="60" r="10" fill="#e39a17"/></g></svg>';
var CUR=null;
function home(){CUR=null;var s=state(),d=D.days[s.i],nd=Object.keys(ST.done).length,back=PV?'':'<a href="../my.html?c='+encodeURIComponent(code)+'">← My ClassBuzz page</a>';
  var mid=s.end?'<h2>You opened every box!</h2><p>Tap any day below to play it again.</p>':s.ready?'<h2>'+(ST.cur&&ST.cur.i===s.i?'Your box is waiting':'Today’s surprise is ready')+'</h2><p>About 7 minutes. What is inside?</p><button class="b g" id="go">'+(ST.cur&&ST.cur.i===s.i?'Continue':'Open the box')+'</button>':'<h2>Well done today!</h2><p>The next surprise opens tomorrow.</p>';
  var F=Object.keys(ST.done).map(Number).sort(function(a,b){return b-a});
  app.innerHTML='<div class="w"><div class="hd">'+back+'<h1>Hello, '+esc(D.name)+'!</h1><p>'+nd+' of '+N+' boxes opened'+(PV?' · teacher preview':'')+'</p></div><div class="bx"><button class="gift '+(s.ready?'ready':'shut')+'" id="gift" '+(s.ready?'':'disabled')+' aria-label="Open the box">'+GIFT.replace('EMO',d?d.e:'')+'</button>'+mid+'</div>'+
  '<h3>My boxes</h3><div class="cal">'+D.days.map(function(x,i){var dn=ST.done[i],nx=i===s.i&&s.ready,can=dn||nx||PV;return '<button data-d="'+i+'" class="'+(dn?'dn':nx?'nx':'')+'" '+(can?'':'disabled')+' aria-label="Day '+(i+1)+(dn?', finished, '+dn.s+' of '+dn.n:can?', ready':', locked')+'">'+(dn?x.e:i+1)+'</button>'}).join('')+'</div>'+
  (F.length?'<h3 style="margin-top:22px">My surprise facts</h3><div class="facts">'+F.map(function(i){return fact(D.days[i].f)}).join('')+'</div>':'')+'</div>';
  var go=function(){var g=document.getElementById('gift');if(g.classList.contains('open'))return;g.classList.remove('ready');g.classList.add('open');tada();setTimeout(function(){start(s.i)},950)};
  var b=document.getElementById('go');if(b)b.onclick=go;document.getElementById('gift').onclick=go;
  app.querySelectorAll('[data-d]').forEach(function(x){x.onclick=function(){var i=+x.dataset.d;if(i===s.i&&s.ready)go();else start(i)}});
  app.querySelectorAll('[data-say]').forEach(function(x){x.onclick=function(){say(x.dataset.say)}});scrollTo(0,0)}
function fact(f){return '<button class="fact" data-say="'+esc(f[1])+'"><i>'+f[0]+'</i><span><b>'+esc(f[1])+'</b><span class="ar">'+esc(f[2])+'</span></span></button>'}

/* ---------- build one box ---------- */
function pool(a,b){var L=[];for(var i=a;i<b;i++)(D.days[i].w||[]).forEach(function(w){L.push(w)});return L}
/* two wrong choices with a different picture and meaning */
/* pictures that could be mixed up are never offered together */
var MIX=['sun|hot','wake up|clock','photo|camera','menu|test','happy|sun'];function mixed(a,b){return MIX.indexOf(a+'|'+b)>=0||MIX.indexOf(b+'|'+a)>=0}
function others(w,L){return shuf(L.filter(function(x){return x[0]!==w[0]&&!mixed(x[0],w[0])&&x[1]!==w[1]&&x[2]!==w[2]})).filter(function(x,i,a){return a.findIndex(function(y){return y[1]===x[1]})===i}).slice(0,2)}
function qListen(w,L){return{k:'pic',h:'Listen',q:'Which picture do you hear?',say:w[0],w:w[0],o:shuf([w].concat(others(w,L))).map(function(x){return[x[0],x[1]]}),a:w[0]}}
function qAr(w,L){return{k:'ar',h:'Word meaning',q:w[0],say:w[0],w:w[0],o:shuf([w].concat(others(w,L))).map(function(x){return[x[0],x[2]]}),a:w[0]}}
function qPic(w,L){return{k:'word',h:'Name the picture',q:'',em:w[1],w:w[0],o:shuf([w].concat(others(w,L))).map(function(x){return[x[0],x[0]]}),a:w[0]}}
function qSpell(w){return{k:'spell',h:'Spell the word',em:w[1],ar:w[2],say:w[0],w:w[0],a:w[0],T:scr(w[0].split(''))}}
function scr(a){var b,n=0;do{b=shuf(a)}while(b.join('')===a.join('')&&++n<20);return b}
function build(i){var d=D.days[i],S=[],x;
  if(d.big){var P=pool(d.big[0],d.big[1]),M=P.filter(function(w){return ST.miss[w[0]]}),R=shuf(M).concat(shuf(P.filter(function(w){return!ST.miss[w[0]]})));
    var sp=R.filter(function(w){return/^[a-z]{3,7}$/.test(w[0])}).slice(0,2),Q=R.filter(function(w){return sp.indexOf(w)<0});
    S.push({k:'note',h:d.t,q:'12 questions from all your boxes. Take your time!',em:d.e});
    Q.slice(0,4).forEach(function(w){S.push(qListen(w,P))});Q.slice(4,7).forEach(function(w){S.push(qAr(w,P))});sp.forEach(function(w){S.push(qSpell(w))})}
  else{d.w.forEach(function(w,k){S.push({k:'card',w:w,n:k+1,of:d.w.length})});var L=shuf(d.w);L.slice(0,3).forEach(function(w){S.push(qListen(w,d.w))});
    var G=L.slice(3);if(d.g==='gap')shuf(d.gap).forEach(function(g){S.push({k:'word',h:'Choose the missing word',q:g[0],w:g[1],o:shuf([g[1],g[2],g[3]]).map(function(y){return[y,y]}),a:g[1]})});
    else if(d.g==='spell'){var E=shuf(d.w.filter(function(w){return/^[a-z]{3,8}$/.test(w[0])}));E.slice(0,3).forEach(function(w){S.push(qSpell(w))})}
    else G.forEach(function(w){S.push(d.g==='pic'?qPic(w,d.w):qAr(w,d.w))});
    S.push({k:'order',h:'Listen and build the sentence',say:d.o,a:d.o,T:scr(d.o.replace(/[.?!]$/,'').split(' '))})}
  S.push({k:'read',r:d.r});d.q.forEach(function(q){x=q[1][q[2]];S.push({k:'word',h:'Reading',q:q[0],o:shuf(q[1]).map(function(y){return[y,y]}),a:x,r:d.r,rq:1})});
  if(!d.big){d.s.forEach(function(t,k){S.push({k:'speak',q:t,n:k+1})});
    /* bring back two older words: the ones she missed first */
    var O=pool(0,i);if(O.length){var m=shuf(O.filter(function(w){return ST.miss[w[0]]})),r=m.concat(shuf(O.filter(function(w){return!ST.miss[w[0]]}))).slice(0,2);r.forEach(function(w){var z=qAr(w,O);z.h='Do you remember?';S.push(z)})}}
  return S}
function start(i){if(ST.cur&&ST.cur.i===i){CUR=ST.cur;while(CUR.p<CUR.S.length&&CUR.S[CUR.p].dn)CUR.p++;save();if(CUR.p>=CUR.S.length)return finish()}else{CUR={i:i,p:0,S:build(i),ok:0,tot:0,it:[],re:!!ST.done[i]};CUR.tot=CUR.S.filter(scored).length;if(!CUR.re)ST.cur=CUR;save()}draw()}
function scored(x){return['card','read','speak','note'].indexOf(x.k)<0}
function next(){try{speechSynthesis.cancel()}catch(e){}CUR.p++;save();if(CUR.p>=CUR.S.length)finish();else draw()}

/* ---------- screens ---------- */
function shell(h,f){app.innerHTML='<div class="w"><div class="tp"><button class="x" id="x" aria-label="Stop and go back">✕</button><div class="pg" role="progressbar" aria-valuemin="0" aria-valuemax="'+CUR.S.length+'" aria-valuenow="'+CUR.p+'"><i style="width:'+Math.round(CUR.p/CUR.S.length*100)+'%"></i></div></div><div class="st">'+h+'<div class="ft" id="ft">'+(f||'')+'</div></div></div>';
  document.getElementById('x').onclick=function(){try{speechSynthesis.cancel()}catch(e){}home()};app.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){say(b.dataset.say,+b.dataset.r||0)}});scrollTo(0,0)}
var btn=function(t,c){return '<button class="b '+(c||'')+'" id="nx">'+t+'</button>'},on=function(){document.getElementById('nx').onclick=next};
function aud(t){return '<div class="au"><button class="s" data-say="'+esc(t)+'">🔊 Listen</button><button class="s" data-say="'+esc(t)+'" data-r=".5">Slow</button></div>'}
function draw(){var x=CUR.S[CUR.p];
  if(x.k==='note'){shell('<div class="wc"><div class="em">'+x.em+'</div><div class="en">'+esc(x.h)+'</div><p class="hint" style="margin:10px 0 0">'+esc(x.q)+'</p></div>',btn('Start'));return on()}
  if(x.k==='card'){var w=x.w;shell('<p class="kd">New word '+x.n+' of '+x.of+'</p><p class="hint">Listen, then say it.</p><div class="wc"><div class="em">'+w[1]+'</div><div class="en">'+esc(w[0])+'</div><div class="ar">'+esc(w[2])+'</div>'+aud(w[0])+'<button class="ex" data-say="'+esc(w[3])+'">🔊 '+esc(w[3])+'</button></div>',btn('Next'));on();return setTimeout(function(){if(CUR&&CUR.S[CUR.p]===x)say(w[0])},300)}
  if(x.k==='read'){shell('<p class="kd">Read</p><p class="hint">Tap a sentence to hear it.</p><div class="rd">'+x.r.map(function(t,i){return '<button data-l="'+i+'">'+esc(t)+'</button>'}).join('')+'</div><button class="s" id="all">🔊 Read it to me</button>',btn('I read it'));on();
    var L=[].slice.call(app.querySelectorAll('[data-l]')),run=0,one=function(i,go){L.forEach(function(b,k){b.classList.toggle('on',k===i)});say(x.r[i],.78,function(){if(L[i])L[i].classList.remove('on');if(go&&go===run&&i+1<L.length&&document.body.contains(L[0]))one(i+1,go)})};
    L.forEach(function(b,i){b.onclick=function(){run=0;one(i)}});document.getElementById('all').onclick=function(){run=Date.now();one(0,run)};return}
  if(x.k==='speak')return speak(x);if(x.k==='spell'||x.k==='order')return tiles(x);
  var pic=x.k==='pic',sm=x.rq?'<div class="rd sm">'+x.r.map(function(t){return '<button data-say="'+esc(t)+'">'+esc(t)+'</button>'}).join('')+'</div>':'';
  shell('<p class="kd">'+esc(x.h)+'</p>'+sm+(x.em?'<div class="wc" style="padding:12px"><div class="em">'+x.em+'</div></div>':'')+(x.q?'<h2 class="qn">'+esc(x.q).replace('___','<span aria-label="blank">_____</span>')+'</h2>':'')+(pic?'<div class="au" style="margin:18px 0 22px"><button class="s big" data-say="'+esc(x.say)+'">🔊 Listen</button><button class="s" data-say="'+esc(x.say)+'" data-r=".5">Slow</button></div>':x.k==='ar'||x.rq?'<div style="margin:0 0 14px"><button class="s" data-say="'+esc(x.q)+'">🔊 Listen</button></div>':'')+
    '<div class="op '+(pic?'p':'')+'">'+x.o.map(function(o){return '<button data-o="'+esc(o[0])+'" class="'+(x.k==='ar'?'ar':'')+'" '+(pic?'aria-label="Picture"':'')+'>'+esc(o[1])+'</button>'}).join('')+'</div>');
  if(pic)setTimeout(function(){if(CUR&&CUR.S[CUR.p]===x)say(x.say)},350);
  app.querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){var v=b.dataset.o,ok=v===x.a;app.querySelectorAll('[data-o]').forEach(function(z){z.disabled=true;if(z.dataset.o===x.a)z.classList.add('ok')});if(!ok)b.classList.add('no');
    var lab=function(k){return x.k==='ar'?x.o.find(function(o){return o[0]===k})[1]:k};mark(x,ok,v,ok?(x.q.indexOf('___')>=0?x.q.replace('___',x.a):x.a):x.a+(x.k==='ar'?' = '+lab(x.a):''),lab(v),lab(x.a))}})}
/* save one answer and show what is right */
function mark(x,ok,v,right,mine,rr){if(ok){CUR.ok++;good()}else bad();var t=x.k==='pic'?'Listen: '+x.a:x.k==='spell'?'Spell: '+x.a:x.k==='order'?'Build: '+x.a:x.em?'Picture: '+x.a:x.k==='ar'?'Meaning of “'+x.q+'”':x.q;
  CUR.it.push(ok?{q:t,m:String(mine),l:'ok'}:{q:t,m:String(mine),r:String(rr),l:'no'});if(x.w){if(ok){if(ST.miss[x.w]&&--ST.miss[x.w]<1)delete ST.miss[x.w]}else ST.miss[x.w]=2}
  x.dn=1;save(); /* if she leaves now and comes back, this question is not asked or counted twice */
  document.getElementById('ft').innerHTML='<div class="fb '+(ok?'ok':'no')+'" role="status"><b>'+(ok?['Correct!','Great!','Yes!','Well done!'][CUR.ok%4]:'Not this time')+'</b><span>'+(ok?'':'Right answer: ')+esc(right)+'</span></div>'+btn('Next');on();document.getElementById('ft').scrollIntoView({block:'end'});
  if(!x.rq)setTimeout(function(){say(x.k==='order'||(x.q||'').indexOf('___')>=0?(x.q||x.a).replace('___',x.a):x.a)},450)}
function tiles(x){var sp=x.k==='spell',pk=[];
  shell('<p class="kd">'+esc(x.h)+'</p>'+(sp?'<div class="wc" style="padding:12px"><div class="em" style="font-size:72px">'+x.em+'</div><div class="ar">'+esc(x.ar)+'</div></div>':'<p class="hint">Tap the words in the right order.</p>')+'<div class="au" style="margin:0 0 14px"><button class="s" data-say="'+esc(x.say)+'">🔊 Listen</button><button class="s" data-say="'+esc(x.say)+'" data-r=".5">Slow</button></div><div class="sl" id="sl" aria-label="Your answer"></div><div class="tl">'+x.T.map(function(t,i){return '<button data-t="'+i+'">'+esc(t)+'</button>'}).join('')+'</div>','<button class="b" id="ck" disabled>Check</button>');
  setTimeout(function(){if(CUR&&CUR.S[CUR.p]===x)say(x.say)},350);var end=false;
  var pt=function(){document.getElementById('sl').innerHTML=pk.map(function(i,k){return '<button data-k="'+k+'" aria-label="Remove '+esc(x.T[i])+'">'+esc(x.T[i])+'</button>'}).join('');app.querySelectorAll('[data-t]').forEach(function(b){b.classList.toggle('u',pk.indexOf(+b.dataset.t)>=0)});var c=document.getElementById('ck');if(c)c.disabled=pk.length<x.T.length;app.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){if(!end){pk.splice(+b.dataset.k,1);pt()}}})};
  app.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){if(!end){pk.push(+b.dataset.t);pt()}}});
  document.getElementById('ck').onclick=function(){end=true;var got=pk.map(function(i){return x.T[i]}).join(sp?'':' '),want=sp?x.a:x.a.replace(/[.?!]$/,''),ok=got===want;if(ok)app.querySelectorAll('[data-k]').forEach(function(b){b.classList.add('ok')});mark(x,ok,got,x.a,got,x.a)}}
/* speaking is practice: it is reported, never marked wrong in the score */
var norm=function(t){return String(t).toLowerCase().replace(/[^a-z0-9 ]/g,'').split(/\s+/).filter(Boolean)};
function speak(x){var SR=window.SpeechRecognition||window.webkitSpeechRecognition,tr=0;
  shell('<p class="kd">Say it '+x.n+' of 2</p><p class="hint">Listen first. Then '+(SR?'tap the microphone and speak.':'say it out loud three times.')+'</p><div class="wc"><div class="en" style="font-size:30px">'+esc(x.q)+'</div>'+aud(x.q)+'</div>'+(SR?'<button class="mic" id="mic" aria-label="Speak">🎤</button>':'')+'<div id="sr" role="status"></div>','<button class="b '+(SR?'l':'')+'" id="nx">'+(SR?'I can’t speak now':'I said it')+'</button>');
  var put=function(m,l){CUR.it=CUR.it.filter(function(z){return z.q!=='Say: '+x.q});CUR.it.push({q:'Say: '+x.q,m:m,l:l})};
  document.getElementById('nx').onclick=function(){if(!tr)put(SR?'(skipped)':'(said it, not checked)','mid');next()};setTimeout(function(){if(CUR&&CUR.S[CUR.p]===x)say(x.q)},300);if(!SR)return;
  var mic=document.getElementById('mic'),busy=null;mic.onclick=function(){if(busy){try{busy.stop()}catch(e){}return}try{speechSynthesis.cancel()}catch(e){}
    var r=new SR(),heard='';r.lang='en-US';r.maxAlternatives=4;r.interimResults=false;busy=r;mic.classList.add('on');var W=norm(x.q),best=-1;
    r.onresult=function(e){[].forEach.call(e.results[0],function(a){var H=norm(a.transcript),n=W.filter(function(w){return H.indexOf(w)>=0}).length/W.length;if(n>best){best=n;heard=a.transcript}})};
    r.onerror=function(e){if(/not-allowed|service/.test(e.error||''))toast('Please allow the microphone, or just say it out loud.')};
    r.onend=function(){busy=null;if(!document.body.contains(mic))return;mic.classList.remove('on');var o=document.getElementById('sr'),b=document.getElementById('nx');if(best<0){o.innerHTML='<div class="fb no"><b>I did not hear you.</b><span>Tap the microphone and try again.</span></div>';return}
      tr++;var ok=best>=.7;put(heard,ok?'ok':'mid');save();if(ok)good();b.className='b';b.textContent='Next';o.innerHTML='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?'Very clear!':'Good try! Listen and say it again.')+'</b><span>I heard: '+esc(heard)+'</span></div>'};
    try{r.start()}catch(e){busy=null;mic.classList.remove('on')}}}
function finish(){var C=CUR,i=C.i,d=D.days[i],first=!ST.done[i],all=0;if(first)ST.done[i]={t:Date.now(),s:C.ok,n:C.tot};else if(C.ok>ST.done[i].s)ST.done[i].s=C.ok;if(ST.cur===C||first)ST.cur=null;
  if(!PV&&first){ST.out=(ST.out||[]).concat([report(i,C,true)]);for(var k=0;k<N;k++)if(ST.done[k])all++;if(all===N&&mis&&!ST.fin){ST.fin=1;ST.out.push({k:'done',h:mis,v:true})}}
  save();tada();var bad=C.it.filter(function(x){return x.l==='no'}),p=C.ok/Math.max(1,C.tot);
  app.innerHTML='<div class="w"><div class="bx" style="margin-top:8px"><div style="font-size:58px">'+d.e+'</div><h2>'+(p>=.8?'Excellent work!':p>=.5?'Good work!':'You finished it. Keep going!')+'</h2><div class="sc">'+C.ok+' / '+C.tot+'</div><p style="margin:0">'+(i===N-1&&first?'You finished all '+N+' boxes!':first?'The next surprise opens tomorrow.':'Nice practice!')+'</p></div><h3>Your surprise fact</h3><div class="facts">'+fact(d.f)+'</div>'+
  (bad.length?'<h3 style="margin-top:20px">Look at these again</h3>'+bad.map(function(x){return '<div class="ms"><div>'+esc(x.q)+'<small>Right answer: <b>'+esc(x.r)+'</b></small></div></div>'}).join(''):'')+'<p class="sent" id="sn">'+(PV?'Preview only. Nothing is sent.':first?'Sending to your teacher…':'')+'</p><button class="b" id="hm">Done</button></div>';
  CUR=null;scrollTo(0,0);document.getElementById('hm').onclick=home;app.querySelectorAll('[data-say]').forEach(function(x){x.onclick=function(){say(x.dataset.say)}});
  if(!PV&&first)flushQ().then(function(ok){var s=document.getElementById('sn');if(s)s.textContent=ok?'Sent to your teacher.':'Saved on this phone. It will send when you are online.'})}
/* leaving half way: the teacher still sees what was answered (sent once per new answer count) */
document.addEventListener('visibilitychange',function(){if(document.hidden){if(CUR&&!PV&&!CUR.re&&CUR.it.length&&CUR.sent!==CUR.it.length){CUR.sent=CUR.it.length;save();post(report(CUR.i,CUR,false)).catch(function(){})}}else if(!CUR&&document.getElementById('gift'))home()});
addEventListener('online',flushQ);
home();flushQ();pull();
if(!PV){try{if(!sessionStorage.getItem('cbdv-'+KEY)){sessionStorage.setItem('cbdv-'+KEY,'1');post({k:'quiz',q:'ev|view|'+D.key,a:JSON.stringify({title:'Surprise Box',secs:secs()})}).catch(function(){})}}catch(e){}}
window.__daily={build:build,state:state,ST:ST};
})();
