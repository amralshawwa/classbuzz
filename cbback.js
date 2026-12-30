/* ClassBuzz · "Back to ClassBuzz" button for the teacher.
   Shown on quiz, page and practice-game pages only on a device where the teacher has signed in to ClassBuzz
   (index.html sets localStorage cb-teacher = 1). Students never see it. */
(function(){
  try{ if(localStorage.getItem('cb-teacher') !== '1') return; }catch(e){ return; }
  var me = document.currentScript, root = new URL('./', me ? me.src : location.href).href;
  function add(){
    if(document.getElementById('cbBack')) return;
    var a = document.createElement('a');
    a.id = 'cbBack'; a.href = root; a.textContent = '← Back to ClassBuzz';
    a.setAttribute('style', 'position:fixed;left:12px;bottom:12px;z-index:99999;display:inline-flex;align-items:center;min-height:44px;padding:10px 16px;border-radius:999px;background:#10808a;color:#fff;font:800 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.35);border:2px solid #fff');
    document.body.appendChild(a);
  }
  if(document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
