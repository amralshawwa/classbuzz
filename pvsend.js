/* ClassBuzz · private-student reports
   Every answer, view and finished part a private student sends is written twice:
   to pv/<code>/subs and to the teacher's report box pub/<teacher>_pvm-<code>/subs
   (the same kind of place class quiz results go). The teacher's page reads both,
   so a report still arrives if one of the two places refuses it. */
(function(){
  if(!window.firebase||!firebase.firestore||window.cbPvSend)return;
  var CR=firebase.firestore.CollectionReference;if(!CR||!CR.prototype||!CR.prototype.add)return;
  var add0=CR.prototype.add,C={};window.cbPvSend=1;
  function info(db,code){
    if(C[code])return C[code];
    var k='cbpv-'+code,c=null;try{c=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
    var live=db.doc('pv/'+code).get().then(function(s){var d=s.exists?(s.data()||{}):{};var o={o:String(d.owner||''),n:String(d.name||'')};if(o.o){try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}return o.o?o:(c||o)},function(){return c||{o:'',n:''}});
    C[code]=c&&c.o?Promise.resolve(c):live;if(c&&c.o)live.then(function(o){C[code]=Promise.resolve(o)});return C[code]}
  CR.prototype.add=function(o){
    var m=/^pv\/([A-Za-z0-9]+)\/subs$/.exec(this.path||'');
    if(!m||!o||typeof o!=='object')return add0.apply(this,arguments);
    var code=m[1],db=this.firestore,t=+o.t||Date.now(),ref=this.doc('e'+t.toString(36)+Math.random().toString(36).slice(2,8));
    var a=ref.set(o).then(function(){return ref});
    var b=String(o.q||'').indexOf('ev|rec|')===0?Promise.reject(new Error('skip')):info(db,code).then(function(I){
      if(!I.o)throw new Error('no teacher');
      var s=JSON.stringify({k:o.k||'',q:o.q||'',h:o.h||'',v:!!o.v,a:o.a||'',t:t}),Z=280,N=Math.max(1,Math.ceil(s.length/Z)),P=[];
      for(var i=0;i<N;i++)P.push(db.doc('pub/'+I.o+'_pvm-'+code+'/subs/'+ref.id+'_'+i+'_'+N).set({n:(I.n||'Student').slice(0,80),c:'pv',a:s.slice(i*Z,(i+1)*Z),t:t}));
      return Promise.all(P).then(function(){return ref})});
    return new Promise(function(res,rej){var n=0,er=null;function f(e){er=er||e;if(++n===2)rej(er)}a.then(res,f);b.then(res,f)})};
})();
