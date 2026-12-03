/* ClassBuzz on Firebase
   This file gives the ClassBuzz page the same small set of services it had
   on Claude (sign-in, database, downloads), backed by Google Firebase.
   Needs: firebase-app-compat, firebase-auth-compat, firebase-firestore-compat
   and firebase-config.js loaded before it. */
(function(){
'use strict';
var cfg = window.CLASSBUZZ_FIREBASE || {};
var ADMIN = String(window.CLASSBUZZ_ADMIN_EMAIL || '').trim().toLowerCase();
var configured = cfg.apiKey && !/PASTE|your-project/i.test(cfg.apiKey + cfg.projectId);
var CB = window.CB = { configured: !!configured };

if (!configured || !window.firebase) {
  window.claude = { use: function(){ return Promise.resolve(null); } };
  CB.ready = Promise.resolve(null);
  return;
}

firebase.initializeApp(cfg);
var auth = firebase.auth();
var fs = firebase.firestore();
/* keep working when the school Wi-Fi drops: changes are saved on the device and sent later */
try { fs.enablePersistence({ synchronizeTabs: true }).catch(function(){}); } catch (e) {}
CB.fs = fs; CB.auth = auth;

/* ---------- error codes: Firebase uses "permission-denied", ClassBuzz expects "permission_denied" ---------- */
function conv(e){
  var c = String((e && e.code) || 'unknown').replace(/^(firestore|auth)\//, '').replace(/-/g, '_');
  var x = new Error((e && e.message) || c); x.code = c; x.original = e; return x;
}
function fail(e){ throw conv(e); }

/* ---------- Firestore cannot store a list directly inside a list; wrap and unwrap them ---------- */
function enc(v, inArr){
  if (v === undefined) return null;
  if (Array.isArray(v)) { var a = v.map(function(x){ return enc(x, true); }); return inArr ? { __arr: a } : a; }
  if (v && typeof v === 'object') { var o = {}; for (var k in v) if (v[k] !== undefined) o[k] = enc(v[k], false); return o; }
  if (typeof v === 'number' && !isFinite(v)) return null;
  return v;
}
function dec(v){
  if (Array.isArray(v)) return v.map(dec);
  if (v && typeof v === 'object') {
    var ks = Object.keys(v);
    if (ks.length === 1 && ks[0] === '__arr' && Array.isArray(v.__arr)) return v.__arr.map(dec);
    var o = {}; for (var k in v) o[k] = dec(v[k]); return o;
  }
  return v;
}

/* ---------- small wrappers so the page sees the same shapes as before ---------- */
function dsnap(s){ return { id: s.id, exists: s.exists, metadata: s.metadata, data: function(){ return s.exists ? dec(s.data()) : undefined; } }; }
function qsnap(s){ return { docs: s.docs.map(dsnap), size: s.size, empty: s.empty, metadata: s.metadata }; }
function wdoc(ref){
  return {
    id: ref.id, path: ref.path,
    get: function(){ return ref.get().then(dsnap, fail); },
    set: function(d, o){ return ref.set(enc(d), o || {}).catch(fail); },
    update: function(d){ return ref.update(enc(d)).catch(fail); },
    delete: function(){ return ref.delete().catch(fail); },
    onSnapshot: function(n, e){ return ref.onSnapshot(function(s){ n(dsnap(s)); }, function(x){ if (e) e(conv(x)); }); },
    collection: function(p){ return wq(ref.collection(p), true); }
  };
}
function wq(q, isCol){
  var w = {
    get: function(){ return q.get().then(qsnap, fail); },
    onSnapshot: function(n, e){ return q.onSnapshot(function(s){ n(qsnap(s)); }, function(x){ if (e) e(conv(x)); }); },
    where: function(a, b, c){ return wq(q.where(a, b, c)); },
    orderBy: function(a, b){ return wq(q.orderBy(a, b)); },
    limit: function(n){ return wq(q.limit(n)); }
  };
  if (isCol) {
    w.id = q.id; w.path = q.path;
    w.doc = function(id){ return wdoc(id ? q.doc(id) : q.doc()); };
    w.add = function(d){ return q.add(enc(d)).then(wdoc, fail); };
  }
  return w;
}
var DB = { doc: function(p){ return wdoc(fs.doc(p)); }, collection: function(p){ return wq(fs.collection(p), true); } };
CB.db = DB;

/* ---------- avatar for accounts without a photo ---------- */
function avatar(name){
  var ch = (String(name || '?').trim()[0] || '?').toUpperCase();
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#3b5bdb"/><text x="20" y="26.5" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">' +
    ch.replace(/[&<>]/g, '') + '</text></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* ---------- wait for Firebase to say who is signed in ---------- */
var current = null;
CB.ready = new Promise(function(res){
  var first = true;
  auth.onAuthStateChanged(function(u){
    current = u;
    if (first) { first = false; res(u); }
  });
});
auth.getRedirectResult().catch(function(e){ CB.lastError = niceAuthError(e); });

function isAdmin(u){ return !!(u && ADMIN && String(u.email || '').toLowerCase() === ADMIN && u.emailVerified); }
function meOf(u){
  var name = u.displayName || (u.email ? u.email.split('@')[0] : 'Teacher');
  return { id: u.uid, name: name, email: u.email || '', avatarUrl: u.photoURL || avatar(name), isOwner: isAdmin(u) };
}

var USER = {
  me: function(){ return Promise.resolve(current ? meOf(current) : null); },
  id: function(){ return Promise.resolve(current ? current.uid : null); },
  isOwner: function(){ return Promise.resolve(isAdmin(current)); },
  can: function(){ return Promise.resolve(!!current); },
  profiles: function(ids){
    var out = {};
    return Promise.all((ids || []).map(function(id){
      return fs.doc('profiles/' + id).get().then(function(s){ if (s.exists) { var d = s.data(); out[id] = { name: d.name || d.email || 'Teacher', avatarUrl: d.photo || avatar(d.name) }; } }, function(){});
    })).then(function(){ return out; });
  }
};

/* ---------- downloads: PDFs, CSV, ZIP, backups ---------- */
var DL = {
  save: function(o){
    return new Promise(function(res, rej){
      try {
        var d = o.data, blob;
        if (d instanceof Blob) blob = d;
        else if (typeof d === 'string' && /^data:/.test(d)) { var p = d.split(','), bin = atob(p[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); blob = new Blob([u], { type: (p[0].match(/data:([^;]+)/) || [])[1] || 'application/octet-stream' }); }
        else blob = new Blob([d], { type: /\.json$/i.test(o.filename) ? 'application/json' : /\.csv$/i.test(o.filename) ? 'text/csv' : 'application/octet-stream' });
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = o.filename || 'download'; document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 4000);
        res('saved');
      } catch (e) { rej(e); }
    });
  }
};

/* ---------- what the ClassBuzz page asks for ---------- */
window.claude = {
  use: function(name){
    return CB.ready.then(function(u){
      if (name === 'downloads') return DL;
      if (!u) return null;
      if (name === 'db') return DB;
      if (name === 'user') {
        fs.doc('profiles/' + u.uid).set({ name: u.displayName || '', email: u.email || '', photo: u.photoURL || '', last: Date.now() }, { merge: true }).catch(function(){});
        return USER;
      }
      return null;
    });
  }
};

/* ---------- sign-in, used by the welcome screen ---------- */
function niceAuthError(e){
  var c = String((e && e.code) || '').replace('auth/', '');
  return ({
    'invalid-email': 'That email address does not look right.',
    'missing-password': 'Type your password.',
    'weak-password': 'Choose a password with at least 6 characters.',
    'email-already-in-use': 'This email already has an account. Press Sign in instead.',
    'invalid-credential': 'Wrong email or password.',
    'wrong-password': 'Wrong email or password.',
    'user-not-found': 'No account with this email. Press Create account.',
    'too-many-requests': 'Too many tries. Wait a few minutes and try again.',
    'network-request-failed': 'No internet connection. Check your Wi-Fi and try again.',
    'popup-closed-by-user': '',
    'cancelled-popup-request': '',
    'unauthorized-domain': 'This website address is not allowed yet. In Firebase → Authentication → Settings → Authorized domains, add it.',
    'operation-not-allowed': 'This sign-in method is off. Turn it on in Firebase → Authentication → Sign-in method.'
  })[c] ?? ('Could not sign in (' + (c || 'error') + ').');
}
CB.err = niceAuthError;
CB.google = function(){
  var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  return auth.signInWithPopup(p).catch(function(e){
    var c = String(e && e.code);
    if (/popup-blocked|operation-not-supported/.test(c)) return auth.signInWithRedirect(p);
    throw e;
  });
};
CB.emailIn = function(email, pw){ return auth.signInWithEmailAndPassword(String(email).trim(), pw); };
CB.emailUp = function(email, pw, name){
  return auth.createUserWithEmailAndPassword(String(email).trim(), pw).then(function(r){
    return name ? r.user.updateProfile({ displayName: String(name).trim() }).then(function(){ return r; }) : r;
  });
};
CB.reset = function(email){ return auth.sendPasswordResetEmail(String(email).trim()); };
CB.signOut = function(){ return auth.signOut().then(function(){ location.reload(); }); };

/* ---------- import an old ClassBuzz backup (from the Claude version or this one) ---------- */
CB.importFiles = function(files){
  if (!current) return Promise.reject(new Error('Sign in first'));
  var base = 't/' + current.uid + '/';
  var reads = Array.prototype.map.call(files || [], function(f){ return f.text().then(function(t){ return JSON.parse(t); }); });
  return Promise.all(reads).then(function(list){
    var writes = [];
    list.forEach(function(b){
      if (!b || typeof b !== 'object') return;
      if (b.settings && typeof b.settings === 'object') writes.push([base + 'settings/main', b.settings]);
      var cls = b.classes || {};
      if (Array.isArray(cls)) cls.forEach(function(c){ if (c && c.id) writes.push([base + 'classes/' + c.id, c]); });
      else Object.keys(cls).forEach(function(id){ writes.push([base + 'classes/' + id, cls[id]]); });
      (b.days || []).forEach(function(d){ if (d && d.cid && d.date) writes.push([base + 'days/' + d.cid + '_' + d.date, d]); });
      (b.notes || []).forEach(function(n){ if (n && n.cid && n.ws) writes.push([base + 'notes/' + n.cid + '_' + n.ws, n]); });
      var qz = b.quizzes || {}; Object.keys(qz).forEach(function(id){ writes.push([base + 'quizzes/' + id, qz[id]]); });
      var qr = b.qres || {}; Object.keys(qr).forEach(function(id){ writes.push([base + 'qres/' + id, qr[id]]); });
    });
    if (!writes.length) throw new Error('No ClassBuzz data found in that file.');
    var i = 0;
    function next(){
      if (i >= writes.length) return Promise.resolve(writes.length);
      var w = writes[i++];
      return fs.doc(w[0]).set(enc(JSON.parse(JSON.stringify(w[1])))).then(next);
    }
    return next();
  });
};
/* ---------- buttons on the welcome screen and in Settings ---------- */
window.cbAuth = function(kind){
  var g = function(id){ return document.getElementById(id); }, m = g('cb-msg');
  var say = function(x){ if (m) m.textContent = x; };
  var email = g('cb-email') ? g('cb-email').value : '', pw = g('cb-pw') ? g('cb-pw').value : '';
  if (kind === 'up' && g('cb-namel') && g('cb-namel').style.display === 'none') { g('cb-namel').style.display = ''; g('cb-name').focus(); say('Type your name, then press Create account again.'); return; }
  if (kind !== 'google' && !email.trim()) { say('Type your email first.'); if (g('cb-email')) g('cb-email').focus(); return; }
  say(kind === 'reset' ? 'Sending…' : 'Signing in…');
  var p = kind === 'google' ? CB.google()
    : kind === 'in' ? CB.emailIn(email, pw)
    : kind === 'up' ? CB.emailUp(email, pw, g('cb-name') ? g('cb-name').value : '')
    : CB.reset(email);
  p.then(function(){
    if (kind === 'reset') say('Check your email for a link to choose a new password.');
    else { say('Signed in. Opening ClassBuzz…'); location.reload(); }
  }, function(e){ say(CB.err(e)); });
};
window.cbImport = function(input){
  var files = input.files; if (!files || !files.length) return;
  if (!confirm('Import ' + files.length + ' backup file' + (files.length > 1 ? 's' : '') + ' into your ClassBuzz? Classes, days and quizzes with the same name are replaced by the copy in the file.')) { input.value = ''; return; }
  CB.importFiles(files).then(function(n){ alert('Done: ' + n + ' items imported. ClassBuzz will now reload.'); location.reload(); },
    function(e){ alert('Could not import: ' + ((e && e.message) || e)); input.value = ''; });
};
/* ---------- phone app: add a password to this account so the iPhone app can sign in with email ---------- */
window.cbSetPw = function(){
  var i = document.getElementById('cb-newpw'), m = document.getElementById('cb-pwmsg'), pw = i ? i.value : '';
  var say = function(x){ if (m) m.textContent = x; };
  var u = auth.currentUser;
  if (!u || !u.email) { say('Sign in first.'); return; }
  if (pw.length < 6) { say('Choose a password with at least 6 characters.'); return; }
  say('Saving…');
  var has = (u.providerData || []).some(function(p){ return p && p.providerId === 'password'; });
  var p = has ? u.updatePassword(pw) : u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, pw));
  p.then(function(){ if (i) i.value = ''; say('Done ✅ In the phone app, sign in with ' + u.email + ' and this password. It will keep you signed in.'); },
    function(e){ var c = String((e && e.code) || '');
      if (/requires-recent-login/.test(c)) say('For safety: sign out, sign in again, then set the password.');
      else say(niceAuthError(e)); });
};
})();
