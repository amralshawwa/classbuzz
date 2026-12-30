/* "Back to ClassBuzz" for the teacher: goes back to the ClassBuzz page he came from (same tab, same place), not the start page */
(function(){
  try{ if(localStorage.getItem('cb-teacher') !== '1') return; }catch(e){ return; }
  var me = document.currentScript, root = new URL('./', me ? me.src : location.href).href;
  function goBack(e){
    e.preventDefault();
    try{ sessionStorage.setItem('cb-back','1'); }catch(_){}
    var ref = document.referrer || '';
    var base = ref.split('#')[0].split('?')[0], fromCB = base === root || base === root + 'index.html';
    if(fromCB && history.length > 1){ history.back(); setTimeout(function(){ location.href = root; }, 1500); }
    else location.href = root;
  }
  function add(){ if(document.getElementById('cbBack')) return;
    var a = document.createElement('a'); a.id = 'cbBack'; a.href = root; a.textContent = '← Back to ClassBuzz';
    a.setAttribute('style','position:fixed;left:12px;bottom:12px;z-index:99999;font:800 15px/1 system-ui,-apple-system,Segoe UI,sans-serif;background:#10808a;color:#fff;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.35);border:2px solid #fff');
    a.addEventListener('click', goBack);
    document.body.appendChild(a); }
  if(document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
