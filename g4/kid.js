/* ClassBuzz · simple step-by-step lesson player for young learners (one thing on the screen at a time) */
(function(){'use strict';
var D=window.DATA||{},app=document.getElementById('app');
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var strip=function(s){return String(s||'').replace(/\{[a-z]\|([^}]*)\}/g,'$1')};
var chips=function(s){return esc(s).replace(/\{([sov])\|([^}]*)\}/g,function(_,k,t){return '<span class="ch '+k+'">'+t+'</span>'})};
var shuf=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
/* ---------- sound ---------- */
var AC=null;function tone(f,d,ty,v,dl){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(dl||0);o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
var yay=function(){tone(660,.12,'sine',.13);tone(880,.14,'sine',.13,.1);tone(1175,.2,'sine',.12,.2)};
var oops=function(){tone(240,.22,'sawtooth',.06);tone(180,.28,'sawtooth',.05,.12)};
var VO=null,NOVV=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley/i;function pick(){try{var v=speechSynthesis.getVoices().filter(function(x){return /^en[-_]/i.test(x.lang)&&!NOVV.test(x.name)});var sc=function(x){var n=x.name,s=0;if(/siri/i.test(n))s+=40;if(/premium|enhanced|natural|neural|online/i.test(n))s+=30;if(/google/i.test(n))s+=22;if(/samantha|aria|jenny|ava|allison|karen|moira|serena|kate|daniel/i.test(n))s+=14;if(/US/i.test(x.lang))s+=10;else if(/GB/i.test(x.lang))s+=6;return s};VO=v.sort(function(a,b){return sc(b)-sc(a)})[0]||null}catch(e){}}
try{pick();speechSynthesis.onvoiceschanged=pick}catch(e){}
function say(t,r,cb){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(strip(t).replace(/[_]{2,}/g,' blank '));u.lang='en-US';if(VO){u.voice=VO;u.lang=VO.lang}u.rate=r||.85;if(cb){u.onend=cb;u.onerror=cb}speechSynthesis.speak(u)}catch(e){if(cb)cb()}}
function hush(){try{speechSynthesis.cancel()}catch(e){}}
function confetti(){var C=['#ff8a00','#22c55e','#3b82f6','#ec4899','#facc15','#a855f7'];for(var i=0;i<36;i++){var s=document.createElement('i');s.className='cf';s.style.left=(innerWidth/2)+'px';s.style.top='40%';s.style.background=C[i%6];s.style.setProperty('--x',(Math.random()*2-1)*innerWidth*.6+'px');s.style.setProperty('--y',(Math.random()*-.5-.1)*innerHeight+'px');document.body.appendChild(s);(function(s){setTimeout(function(){s.remove()},1300)})(s)}}
/* ---------- saved progress ---------- */
var KEY='cbg4-'+D.key,ST={};try{ST=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}ST.steps=ST.steps||{};
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
/* ---------- send to the teacher (ClassBuzz) ---------- */
var LINK=null;try{var QS=new URLSearchParams(location.search),lc=(QS.get('c')||'').replace(/[^A-Za-z0-9]/g,''),lm=(QS.get('m')||'').replace(/[^A-Za-z0-9_-]/g,'');
  if(lc)localStorage.setItem('cbg10-link-'+D.key,JSON.stringify({c:lc,m:lm}));LINK=JSON.parse(localStorage.getItem('cbg10-link-'+D.key)||'null');if(!LINK){var sc=(localStorage.getItem('cb_my_code')||'').replace(/[^A-Za-z0-9]/g,'');if(sc)LINK={c:sc,m:''}}}catch(e){}
function loadJs(src){return new Promise(function(ok,no){var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
var FS=null;function fsReady(){if(FS)return Promise.resolve(FS);var b='https://www.gstatic.com/firebasejs/10.14.1/';
  return (window.firebase?Promise.resolve():loadJs(b+'firebase-app-compat.js').then(function(){return loadJs(b+'firebase-firestore-compat.js')})).then(function(){return window.CLASSBUZZ_FIREBASE?0:loadJs('../firebase-config.js')}).then(function(){return window.cbPvSend?0:loadJs('../pvsend.js').catch(function(){})}).then(function(){if(!(firebase.apps&&firebase.apps.length))firebase.initializeApp(window.CLASSBUZZ_FIREBASE);FS=firebase.firestore();return FS})}
function send(o){if(!LINK)return Promise.resolve();return fsReady().then(function(db){return db.collection('pv/'+LINK.c+'/subs').add(o)}).catch(function(){})}
function logView(){if(!LINK)return;var o={title:D.unit+' · '+D.title,secs:STEPS.map(function(x){return [x.quiz?'quiz':x.id,String(x.name).slice(0,34),nQ(x)]})},a=JSON.stringify(o);while(a.length>1150&&o.secs.length){o.secs.pop();a=JSON.stringify(o)}send({k:'quiz',q:'ev|view|'+D.key,a:a,t:Date.now()})}
setTimeout(logView,800);
function codeAsk(){if(LINK||document.getElementById('cbcode'))return;try{if(sessionStorage.getItem('cbcode-no'))return}catch(e){}
  var b=document.createElement('div');b.id='cbcode';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(70px + env(safe-area-inset-top));width:min(480px,calc(100% - 20px));background:#fff;border:3px solid #7c5cff;border-radius:20px;box-shadow:0 14px 40px rgba(0,0,0,.25);padding:14px;z-index:90;font-family:inherit;text-align:center';
  b.innerHTML='<b style="display:block;font-size:19px">📨 Type your code</b><small style="display:block;color:#555;margin:4px 0 10px;font-size:15px">So your teacher sees your stars and answers.<br><span dir="rtl">اكتب الكود حتى يرى المعلم إجاباتك</span></small><input id="cbci" autocapitalize="characters" placeholder="CODE" aria-label="Your code" style="width:100%;box-sizing:border-box;font:inherit;font-size:22px;font-weight:800;letter-spacing:.12em;text-align:center;padding:10px;border:2px solid #ddd;border-radius:14px;text-transform:uppercase"><div style="display:flex;gap:8px;margin-top:10px"><button id="cbcs" style="flex:2;border:0;border-radius:14px;padding:12px;font:inherit;font-weight:800;font-size:17px;background:#22c55e;color:#fff">OK ✔</button><button id="cbcx" style="flex:1;border:0;border-radius:14px;padding:12px;font:inherit;font-weight:700;background:#eee">Later</button></div>';
  document.body.appendChild(b);
  document.getElementById('cbcx').onclick=function(){try{sessionStorage.setItem('cbcode-no','1')}catch(e){}b.remove()};
  document.getElementById('cbcs').onclick=function(){var c=document.getElementById('cbci').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){oops();return}
    fsReady().then(function(db){return db.doc('pv/'+c).get()}).then(function(s){if(!s.exists){oops();document.getElementById('cbci').style.borderColor='#ef4444';return}
      try{localStorage.setItem('cb_my_code',c)}catch(e){}LINK={c:c,m:''};b.remove();yay();logView()}).catch(function(){oops()})}}
setTimeout(codeAsk,2000);
/* ---------- build the steps from the lesson data ---------- */
function normQ(q){q=JSON.parse(JSON.stringify(q));if(!q.t||q.t==='mcq'){if(q.o){var c=q.o[q.a];q.o=q.o.length>2?shuf(q.o):q.o.slice();q.a=q.o.indexOf(c)}q.t='mcq'}return q}
var STEPS=[];
var W=[];(D.vocab||[]).forEach(function(g){g.items.forEach(function(w){W.push(w)})});
if(W.length){var sc=[];W.forEach(function(w){sc.push({k:'word',w:w})});
  var withE=W.filter(function(w){return w.em});shuf(withE).slice(0,Math.min(6,withE.length)).forEach(function(w){var o=shuf(withE.filter(function(x){return x!==w&&x.em!==w.em})).slice(0,2).concat([w]);o=shuf(o);sc.push({k:'q',q:{t:'pic',q:w.w,o:o.map(function(x){return x.em}),a:o.indexOf(w),e:w.w+' = '+w.em+(w.ar?' · '+w.ar:'')}})});
  STEPS.push({id:'vocab',name:'Words',ic:'🔤',c:'#7c5cff',sc:sc})}
(D.reading||[]).forEach(function(r,i){var sc=[{k:'read',r:r}];(r.q||[]).forEach(function(q){sc.push({k:'q',q:normQ(q)})});STEPS.push({id:'read'+i,sec:'reading',name:String(r.title).replace(/\s*\(page.*\)/,''),ic:r.em||'📖',c:'#19c9b8',sc:sc})});
if(D.analysis&&(D.analysis.chk||[]).length){var sa=[];(D.analysis.cards||[]).slice(0,4).forEach(function(c){sa.push({k:'card',c:c})});D.analysis.chk.forEach(function(q){sa.push({k:'q',q:normQ(q)})});STEPS.push({id:'analysis',name:'Think about it',ic:'💡',c:'#ff9f1c',sc:sa})}
(D.grammar||[]).forEach(function(g,i){var sg=[];(g.parts||[]).forEach(function(p){sg.push({k:'rule',g:g,p:p})});var C=g.chk||[],per=C.length>10?Math.ceil(C.length/Math.ceil(C.length/8)):C.length;C.slice(0,per).forEach(function(q){sg.push({k:'q',q:normQ(q)})});STEPS.push({id:'gram'+i,sec:'grammar',name:g.t,ic:g.ic||'🧩',c:'#ff5d8f',sc:sg});
  for(var j=per,n=2;j<C.length;j+=per,n++)STEPS.push({id:'gram'+i+'p'+n,sec:'grammar',name:g.t+' · practice '+n,ic:'✏️',c:'#ff5d8f',sc:C.slice(j,j+per).map(function(q){return {k:'q',q:normQ(q)}})})});
(D.writing||[]).forEach(function(w,i){var sw=[{k:'model',w:w}];(w.tasks||[]).forEach(function(q){sw.push({k:'q',q:normQ(q)})});sw.push({k:'task',w:w});STEPS.push({id:'write'+i,sec:'writing',name:String(w.t).replace(/\s*\(page.*\)/,''),ic:w.ic||'✍️',c:'#0ea5e9',sc:sw})});
if((D.quiz||[]).length)STEPS.push({id:'quiz',name:'Final quiz',ic:'🏆',c:'#f59e0b',sc:shuf(D.quiz).map(function(q){return {k:'q',q:normQ(q)}}),quiz:1});
var nQ=function(s){return s.sc.filter(function(x){return x.k==='q'}).length};
/* ---------- screens ---------- */
var cur=null,pos=0,res=[];
function top(title,pct){return '<div class="tb"><button class="bk" id="bk" aria-label="Back">←</button><div class="tt"><small>'+esc(D.unit)+'</small><b>'+esc(title)+'</b></div><div class="star">⭐ '+(ST.stars||0)+'</div></div>'+(pct!=null?'<div class="pb"><i style="width:'+pct+'%"></i></div>':'')}
function partial(){if(cur&&res.length&&!cur._sent){var N=nQ(cur),ok=res.filter(function(r){return r.l==='ok'}).length;cur._sent=1;send({k:'quiz',q:'ev|sec|'+D.key+'~'+(cur.quiz?'quiz':cur.id),a:JSON.stringify({u:D.unit+' · '+D.title,sec:cur.name,s:ok,n:N,done:false,it:res.slice(0,8).map(function(r){return {q:r.q.slice(0,60),m:r.m.slice(0,40),r:r.r.slice(0,30),l:r.l}})}).slice(0,1190),t:Date.now()})}}
addEventListener('pagehide',partial);
function home(){partial();hush();cur=null;var nx=STEPS.find(function(s){return !ST.steps[s.id]});
  app.innerHTML=top(D.title)+'<div class="card hero"><div class="big">'+esc(D.emoji||'📘')+'</div><h1>'+esc(D.title)+'</h1><p>'+esc(String(D.blurb||'').split('. ')[0])+'.</p>'+(nx?'<button class="go" data-s="'+nx.id+'">▶ '+(Object.keys(ST.steps).length?'Continue':'Start')+'</button>':'<div class="alld">🏆 You finished everything!</div>')+'</div>'+
  '<div class="path">'+STEPS.map(function(s,i){var st=ST.steps[s.id],isN=nx&&nx.id===s.id;return '<button class="stp'+(st?' dn':'')+(isN?' nx':'')+'" data-s="'+s.id+'" style="--c:'+s.c+'"><span class="n">'+(st?'✓':i+1)+'</span><span class="i">'+s.ic+'</span><span class="t"><b>'+esc(s.name)+'</b><small>'+(st?'⭐'.repeat(st)+' Done':isN?'Next':nQ(s)?nQ(s)+' questions':'Learn')+'</small></span><span class="a">'+(isN?'▶':'›')+'</span></button>'}).join('')+'</div>';
  document.getElementById('bk').onclick=function(){if(history.length>1)history.back();else location.href='index.html'};
  [].forEach.call(app.querySelectorAll('[data-s]'),function(b){b.onclick=function(){start(b.getAttribute('data-s'))}});scrollTo(0,0)}
function start(id){if(cur&&cur.id!==id)partial();cur=STEPS.find(function(s){return s.id===id});cur._sent=0;pos=0;res=[];show()}
function nextBtn(lbl){return '<button class="go" id="nx">'+(lbl||'Next ➜')+'</button>'}
function show(){hush();var s=cur,sc=s.sc[pos];if(!sc)return finish();var pct=Math.round(pos/s.sc.length*100),h='';
  if(sc.k==='word'){var w=sc.w;h='<div class="card wc"><button class="emo" id="sp">'+esc(w.em||'🔤')+'</button><div class="wd">'+esc(w.w)+' <button class="spk" id="sp2" aria-label="Listen">🔊</button></div>'+(w.ar?'<div class="ar">'+esc(w.ar)+'</div>':'')+'<div class="mean">'+esc(w.d)+'</div>'+(w.ex?'<button class="ex" id="sx">🔊 '+esc(w.ex)+'</button>':'')+nextBtn()+'</div>'}
  else if(sc.k==='read'){var r=sc.r;h='<div class="card rd"><div class="ins">'+esc(r.em||'📖')+' '+esc(r.intro||'Listen and read.')+'</div><div class="rmode"><button class="rm on" data-rm="s">👆 Sentence</button><button class="rm" data-rm="w">🔤 Word</button><button class="rm" id="pa">▶ Play all</button></div>'+(r.paras||[]).map(function(p){var t=typeof p==='string'?p:p.t,hh=typeof p==='string'?'':p.h;return (hh?'<h3>'+esc(hh)+'</h3>':'')+String(t).split('\n').map(function(line){return '<p>'+line.split(/(?<=[.!?”])\s+/).map(function(x){return '<span class="sn">'+esc(x).split(/(\s+)/).map(function(t){return /\S/.test(t)?'<i class="wd2">'+t+'</i>':t}).join('')+'</span>'}).join(' ')+'</p>'}).join('')}).join('')+'<div class="tip" id="rtip">👆 Tap a sentence to hear it. Choose 🔤 Word to hear one word.</div>'+nextBtn('I read it ➜')+'</div>'}
  else if(sc.k==='card'){var c=sc.c;h='<div class="card wc"><div class="emo">'+esc(c.ic)+'</div><div class="ttl">'+esc(c.k)+'</div><div class="mean big">'+esc(c.t)+'</div>'+nextBtn()+'</div>'}
  else if(sc.k==='rule'){var g=sc.g,p=sc.p;h='<div class="card rl"><div class="ttl">'+esc(g.ic||'🧩')+' '+esc(p.h||g.t)+'</div>'+(pos===0&&g.intro?'<p class="intro">'+esc(g.intro)+'</p>':'')+(p.form?'<div class="form">'+String(p.form).split(' · ').map(function(f){return '<div>'+chips(f)+'</div>'}).join('')+'</div>':'')+
    (p.rules||[]).slice(0,3).map(function(x){return '<div class="rule">✔ '+esc(x)+'</div>'}).join('')+((p.ex||[]).length?'<div class="exs">'+p.ex.slice(0,3).map(function(x){return '<button class="ex" data-say="'+esc(strip(x))+'">🔊 '+chips(x)+'</button>'}).join('')+'</div>':'')+
    ((p.mist||[]).length?'<div class="mist">'+p.mist.map(function(m){return '<div><s>'+esc(m[0])+'</s> ➜ <b>'+esc(m[1])+'</b></div>'}).join('')+'</div>':'')+nextBtn('I understand ➜')+'</div>'}
  else if(sc.k==='model'){var w2=sc.w,M=w2.model;h='<div class="card rl"><div class="ttl">'+esc(w2.ic||'✍️')+' '+esc(w2.t)+'</div><p class="intro">'+esc(w2.intro)+'</p>'+(M?'<div class="model"><b>👀 Look at this example</b>'+M.parts.map(function(x){return '<button class="ex" data-say="'+esc(x[1])+'">🔊 '+esc(x[1])+'</button>'}).join('')+'</div>':'')+nextBtn()+'</div>'}
  else if(sc.k==='task'){h='<div class="card wc"><div class="emo">📝</div><div class="mean big">'+esc(sc.w.task||'Now write your own sentences.')+'</div><textarea id="tw" placeholder="Write here…"></textarea>'+nextBtn('✓ I did it')+'</div>'}
  else if(sc.k==='q')h=qHTML(sc.q);
  app.innerHTML=top(s.ic+' '+s.name,pct)+h;bind(sc);scrollTo(0,0)}
function qHTML(q){var n=cur.sc.slice(0,pos+1).filter(function(x){return x.k==='q'}).length,N=nQ(cur);
  var head='<div class="qn">Question '+n+' of '+N+'</div><div class="qq">'+(q.t==='pic'?'Which picture is <b>'+esc(q.q)+'</b>?':esc(q.q))+' <button class="spk" id="sq" aria-label="Read the question">🔊</button></div>';
  var body='';
  if(q.t==='mcq'||q.t==='pic')body='<div class="ops'+(q.t==='pic'?' pic':'')+'">'+q.o.map(function(o,i){return '<button class="op" data-i="'+i+'"><span class="l">'+'ABCD'[i]+'</span><span>'+esc(o)+'</span></button>'}).join('')+'</div>';
  else if(q.t==='tf')body='<div class="ops tf"><button class="op t" data-i="1">✔ True</button><button class="op f" data-i="0">✘ False</button></div>';
  else if(q.t==='fill')body='<input class="fi" id="fi" autocomplete="off" autocapitalize="off" placeholder="Type the word"><button class="go" id="ck">Check</button>';
  else if(q.t==='short')body='<textarea id="tw" placeholder="Write your answer…"></textarea><button class="go" id="ck">See an example answer</button>';
  else if(q.t==='match')body='<div class="mt"><div class="ml">'+q.pairs.map(function(p,i){return '<button class="mb" data-l="'+i+'">'+esc(p[0])+'</button>'}).join('')+'</div><div class="mr">'+shuf(q.pairs.map(function(p,i){return [p[1],i]})).map(function(p){return '<button class="mb" data-r="'+p[1]+'">'+esc(p[0])+'</button>'}).join('')+'</div></div><div class="tip">Tap a word, then tap its meaning.</div>';
  return '<div class="card qc">'+head+body+'<div id="fb"></div></div>'}
function fb(ok,txt,q){var e=document.getElementById('fb');e.innerHTML='<div class="fbx '+(ok?'ok':'no')+'"><b>'+(ok?['🎉 Great!','⭐ Well done!','👏 Super!','✅ Correct!'][Math.floor(Math.random()*4)]:'💪 Not quite.')+'</b>'+(txt?'<span>'+esc(txt)+'</span>':'')+'</div>'+nextBtn();
  if(ok){yay();ST.stars=(ST.stars||0)+1;save();var st=document.querySelector('.star');if(st)st.textContent='⭐ '+ST.stars}else{oops();try{navigator.vibrate&&navigator.vibrate(60)}catch(x){}}
  document.getElementById('nx').onclick=function(){pos++;show()};setTimeout(function(){e.scrollIntoView({behavior:'smooth',block:'nearest'})},50)}
function rec(q,mine,right,ok){res.push({q:strip(q.q).slice(0,90),m:String(mine).slice(0,120),r:String(right==null?'':right).slice(0,70),l:ok==null?'ok':ok?'ok':'no'})}
function bind(sc){var nx=document.getElementById('nx');if(nx&&sc.k!=='q')nx.onclick=function(){pos++;show()};
  [].forEach.call(app.querySelectorAll('[data-say]'),function(b){b.onclick=function(){say(b.getAttribute('data-say'))}});
  if(sc.k==='word'){var w=sc.w;document.getElementById('sp').onclick=document.getElementById('sp2').onclick=function(){say(w.w,.75)};var sx=document.getElementById('sx');if(sx)sx.onclick=function(){say(w.ex)};setTimeout(function(){say(w.w,.75)},250)}
  if(sc.k==='read'){var spans=[].slice.call(app.querySelectorAll('.sn')),RM='s';
    [].forEach.call(app.querySelectorAll('[data-rm]'),function(b){b.onclick=function(){RM=b.getAttribute('data-rm');[].forEach.call(app.querySelectorAll('[data-rm]'),function(x){x.classList.toggle('on',x===b)});app.querySelector('.rd').classList.toggle('wmode',RM==='w');document.getElementById('rtip').textContent=RM==='w'?'🔤 Tap any word to hear it.':'👆 Tap a sentence to hear it.'}});
    spans.forEach(function(sp){sp.onclick=function(ev){var w=ev.target.closest&&ev.target.closest('.wd2');spans.forEach(function(x){x.classList.remove('lit')});[].forEach.call(app.querySelectorAll('.wd2.lit'),function(x){x.classList.remove('lit')});
      if(RM==='w'&&w){w.classList.add('lit');say(w.textContent.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''),.7);return}sp.classList.add('lit');say(sp.textContent,.8)}});
    document.getElementById('pa').onclick=function(){var i=0;(function go(){spans.forEach(function(x){x.classList.remove('lit')});if(i>=spans.length)return;spans[i].classList.add('lit');say(spans[i].textContent,.8,function(){i++;go()})})()}}
  if(sc.k==='q'){var q=sc.q,done=false;document.getElementById('sq').onclick=function(){say(q.t==='pic'?q.q:q.q)};if(q.t==='pic')setTimeout(function(){say(q.q,.75)},250);
    [].forEach.call(app.querySelectorAll('.op'),function(b){b.onclick=function(){if(done)return;done=true;var i=+b.getAttribute('data-i'),ok;
      if(q.t==='tf'){ok=(i===1)===!!q.a}else ok=i===q.a;
      [].forEach.call(app.querySelectorAll('.op'),function(x){x.disabled=true;var j=+x.getAttribute('data-i');if(q.t==='tf'?((j===1)===!!q.a):j===q.a)x.classList.add('right')});if(!ok)b.classList.add('wrong');
      var right=q.t==='tf'?(q.a?'True':'False'):q.o[q.a];rec(q,q.t==='tf'?(i?'True':'False'):q.o[i],right,ok);fb(ok,ok?(q.e||''):(q.t==='tf'?'The answer is '+right+'. ':'The answer is: '+String(right).replace(/[.!?]$/,'')+'. ')+(q.t==='pic'?'':q.e||''),q)}});
    var ck=document.getElementById('ck');
    if(q.t==='fill'){var fi=document.getElementById('fi');fi.focus();fi.onkeydown=function(e){if(e.key==='Enter')ck.click()};ck.onclick=function(){if(done)return;var v=fi.value.trim().toLowerCase().replace(/[’']/g,"'").replace(/[.!]$/,'');if(!v)return;done=true;var ok=q.a.some(function(a){return String(a).toLowerCase().replace(/[’']/g,"'")===v});fi.disabled=true;fi.classList.add(ok?'right':'wrong');ck.remove();rec(q,fi.value,q.a[0],ok);fb(ok,ok?(q.e||''):'The answer is: '+q.a[0]+'. '+(q.e||''),q)}}
    if(q.t==='short'){ck.onclick=function(){if(done)return;done=true;var t=document.getElementById('tw');t.readOnly=true;ck.remove();rec(q,t.value,'',null);var e=document.getElementById('fb');e.innerHTML='<div class="fbx ok"><b>👀 Example answer</b><span>'+esc(q.m||'')+'</span></div>'+nextBtn();document.getElementById('nx').onclick=function(){pos++;show()}}}
    if(q.t==='match'){var L=null,got=0,miss=0;[].forEach.call(app.querySelectorAll('.mb'),function(b){b.onclick=function(){if(b.classList.contains('right'))return;
      if(b.hasAttribute('data-l')){[].forEach.call(app.querySelectorAll('[data-l]'),function(x){x.classList.remove('sel')});b.classList.add('sel');L=b;say(b.textContent);return}
      if(!L)return;if(L.getAttribute('data-l')===b.getAttribute('data-r')){L.classList.remove('sel');L.classList.add('right');b.classList.add('right');tone(880,.12);got++;L=null;if(got===q.pairs.length){rec(q,'matched',q.pairs.length+' pairs',miss<2);fb(miss<2,miss<2?'':'You made '+miss+' mistakes. Try to remember them!',q)}}else{miss++;b.classList.add('wrong');setTimeout(function(){b.classList.remove('wrong')},500);oops()}}})}}}
function finish(){cur._sent=1;var s=cur,N=nQ(s),ok=res.filter(function(r){return r.l==='ok'}).length,pct=N?Math.round(ok/N*100):100,st=pct>=85?3:pct>=55?2:1;
  ST.steps[s.id]=Math.max(ST.steps[s.id]||0,st);if(s.quiz)ST.best=Math.max(ST.best||0,pct);save();if(st>=2){confetti();yay()}
  if(N)send({k:'quiz',q:'ev|sec|'+D.key+'~'+(s.quiz?'quiz':s.id),a:JSON.stringify({u:D.unit+' · '+D.title,sec:s.name,s:ok,n:N,done:true,it:res.slice(0,8).map(function(r){return {q:r.q.slice(0,60),m:r.m.slice(0,40),r:r.r.slice(0,30),l:r.l}})}).slice(0,1190),t:Date.now()});
  var all=STEPS.every(function(x){return ST.steps[x.id]});if(all&&LINK&&LINK.m&&!ST.sent){ST.sent=1;save();send({k:'done',h:LINK.m,v:true})}
  var nx=STEPS.find(function(x){return !ST.steps[x.id]});
  app.innerHTML=top(s.ic+' '+s.name,100)+'<div class="card hero"><div class="big">'+(st===3?'🏆':st===2?'🥈':'🎖️')+'</div><div class="stars">'+'⭐'.repeat(st)+'<span>'+'☆'.repeat(3-st)+'</span></div>'+(N?'<h1>'+ok+' / '+N+'</h1>':'<h1>Well done!</h1>')+'<p>'+(st===3?'Excellent work!':st===2?'Good job! Keep going!':'Nice try! Practise once more.')+'</p>'+
    (LINK&&N?'<div class="tip">📨 Your teacher will see your answers.</div>':'')+(nx?'<button class="go" id="gn">Next: '+nx.ic+' '+esc(nx.name)+' ➜</button>':'<div class="alld">🎉 You finished the whole lesson!</div>')+'<button class="go2" id="ag">↺ Try again</button><button class="go2" id="hm">🏠 All steps</button></div>';
  if(nx)document.getElementById('gn').onclick=function(){start(nx.id)};document.getElementById('ag').onclick=function(){start(s.id)};document.getElementById('hm').onclick=home;
  document.getElementById('bk').onclick=home;scrollTo(0,0)}
var _show=show;show=function(){_show();var b=document.getElementById('bk');if(b)b.onclick=function(){if(pos>0){pos--;if(cur.sc[pos]&&cur.sc[pos].k==='q'&&res.length)res.pop();show()}else home()}};
home();
})();
