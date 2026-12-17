// Cross-device progress sync with Firebase Auth + Firestore.
// The page (index.html) exposes window.sepSync; this module plugs Firebase into it.
import { initializeApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

const $ = id => document.getElementById(id);
const hook = window.sepSync;
const cfg = window.FIREBASE_CONFIG;

const ERR = {
  'auth/invalid-email': 'Email 格式不對。',
  'auth/missing-password': '請輸入密碼。',
  'auth/weak-password': '密碼至少要 6 個字元。',
  'auth/email-already-in-use': '這個 Email 已經註冊過了，請直接登入。',
  'auth/invalid-credential': 'Email 或密碼不對。',
  'auth/wrong-password': 'Email 或密碼不對。',
  'auth/user-not-found': '找不到這個帳號，可以先按「註冊」。',
  'auth/too-many-requests': '嘗試太多次了，請稍後再試。',
  'auth/popup-blocked': '登入視窗被擋住了。請改用 Email 登入，或用 Safari 開這個網址登入。',
  'auth/popup-closed-by-user': '登入視窗被關掉了。',
  'auth/cancelled-popup-request': '登入視窗被關掉了。',
  'auth/unauthorized-domain': '這個網址還沒加到 Firebase 的「授權網域」。',
  'auth/operation-not-allowed': '這種登入方式還沒在 Firebase 開啟。',
  'auth/network-request-failed': '網路連線失敗，請稍後再試。',
};
const msg = e => ERR[e && e.code] || ('登入失敗：' + ((e && e.code) || e));
const say = (t, bad) => { const m = $('acMsg'); m.textContent = t || ''; m.classList.toggle('bad', !!bad); };

function setup() {
  if (!hook) return;
  if (!cfg || !cfg.apiKey) { hook.setNote('進度會記在這個瀏覽器。（雲端同步尚未設定）'); return; }
  $('acct').hidden = false;

  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app);
  let unsub = null;

  onAuthStateChanged(auth, async user => {
    if (unsub) { unsub(); unsub = null; }
    hook.setSaver(null);
    $('acIn').hidden = !!user; $('acOut').hidden = !user;
    if (!user) { hook.setNote('進度會記在這個瀏覽器。登入後可以在手機和電腦之間同步。'); return; }
    $('acWho').textContent = user.email || user.displayName || '已登入';
    hook.setNote('正在同步…');
    const ref = doc(db, 'users', user.uid);
    const parse = snap => { try { const d = snap.data(); return d && d.json ? JSON.parse(d.json) : null; } catch (e) { return null; } };
    try {
      const snap = await getDoc(ref);
      const remote = snap.exists() ? parse(snap) : null;
      if (remote) hook.mergeRemote(remote);
      hook.setSaver(state => setDoc(ref, { json: JSON.stringify(state), updated: serverTimestamp() }));
      unsub = onSnapshot(ref, s => { if (s.metadata.hasPendingWrites) return; const r = parse(s); if (r) hook.mergeRemote(r); });
      hook.setNote('進度存在你的帳號，換裝置登入同一個帳號也看得到。');
    } catch (e) {
      hook.setNote('雲端同步失敗（' + (e.code || e.message) + '），進度先記在這個瀏覽器。');
    }
  });

  const email = () => $('acEmail').value.trim(), pw = () => $('acPw').value;
  const run = async (p, ok) => { say('處理中…'); try { await p(); say(ok || ''); } catch (e) { say(msg(e), true); } };
  $('acGoogle').addEventListener('click', () => run(() => signInWithPopup(auth, new GoogleAuthProvider())));
  $('acForm').addEventListener('submit', e => { e.preventDefault(); run(() => signInWithEmailAndPassword(auth, email(), pw())); });
  $('acSignup').addEventListener('click', () => run(() => createUserWithEmailAndPassword(auth, email(), pw())));
  $('acForgot').addEventListener('click', () => {
    if (!email()) { say('先在上面填 Email，再按「忘記密碼」。', true); return; }
    run(() => sendPasswordResetEmail(auth, email()), '重設密碼的信已寄出，請到信箱查看。');
  });
  $('acLogout').addEventListener('click', () => run(() => signOut(auth)));
}
setup();
