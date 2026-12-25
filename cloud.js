import { firebaseConfig } from './firebase-config.js?build=20261225';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, doc, getDocFromServer, runTransaction, serverTimestamp, writeBatch, query, collection, orderBy, limit, getDocsFromServer, where, startAt, endAt } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// Todas las cuentas se autentican en Firebase; nunca guardamos contraseñas.
let auth, db;
export const configured = ['apiKey','authDomain','projectId','appId'].every(key => typeof firebaseConfig[key] === 'string' && firebaseConfig[key].length > 5 && !firebaseConfig[key].includes('PENDIENTE'));
export async function connect(onUser, onError) {
  if (!configured) throw new Error('config-pendiente');
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  auth.languageCode = 'es';
  await setPersistence(auth, browserLocalPersistence);
  return onAuthStateChanged(auth, onUser, onError);
}
export async function register(name, email, password) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name });
  return result.user;
}
export async function login(email, password) { return (await signInWithEmailAndPassword(auth, email, password)).user; }
export function logout() { return signOut(auth); }
export function recover(email) { return sendPasswordResetEmail(auth, email); }
export function userLabel(user) { return user.displayName || user.email?.split('@')[0] || 'Jugador'; }
function ownDoc(uid) { return doc(db, 'lockeAccounts', uid); }
function unpack(snap) { const data = snap.data(); if (typeof data?.stateJson !== 'string' || !Number.isInteger(data.revision)) throw new Error('partida-invalida'); return { state: JSON.parse(data.stateJson), revision: data.revision }; }
function record(state, revision) { return { stateJson: JSON.stringify(state), revision, updatedAt: serverTimestamp() }; }
export async function openGame(uid, initialState) {
  const ref = ownDoc(uid);
  const snapshot = await getDocFromServer(ref);
  if (snapshot.exists()) return unpack(snapshot);
  // Iniciar una partida sin sobreescribir otra pestaña que acaba de crearla.
  return runTransaction(db, async tx => {
    const current = await tx.get(ref);
    if (current.exists()) return unpack(current);
    tx.set(ref, record(initialState, 0));
    return { state: initialState, revision: 0 };
  });
}
export async function writeGame(uid, state, expectedRevision, publicChange=undefined) {
  const ref = ownDoc(uid);
  return runTransaction(db, async tx => {
    const current = await tx.get(ref);
    if (!current.exists() || current.data().revision !== expectedRevision) throw new Error('conflicto-version');
    const next = expectedRevision + 1;
    tx.set(ref, record(state, next));
    // Publication, updates and removal commit atomically with the private state.
    if(publicChange!==undefined){
      const shared=doc(db,'publicLockes',uid);
      if(publicChange===null)tx.delete(shared);
      else tx.set(shared,{...publicChange,updatedAt:serverTimestamp()});
    }
    return next;
  });
}

// Rankings contain only the chosen public nickname and points, never email or Locke data.
export async function publishChallengeRankings(uid,nickname,periods) {
  if(auth?.currentUser?.uid!==uid)throw new Error('sesion-cerrada');
  // Keep the new seasonal writes independent from the legacy rankings so a
  // not-yet-published season rule cannot block daily/weekly/historical scores.
  const entries=Object.entries(periods),groups=[entries.filter(([key])=>!key.startsWith('s-')),entries.filter(([key])=>key.startsWith('s-'))];
  const outcomes=await Promise.allSettled(groups.map(async group=>{
    for(let i=0;i<group.length;i+=450){
      const batch=writeBatch(db);
      for(const [period,points] of group.slice(i,i+450)){
        batch.set(doc(db,'retoRankings',period,'players',uid),{nickname,points,updatedAt:serverTimestamp()});
      }
      await batch.commit();
    }
  }));
  const failed=outcomes.find(x=>x.status==='rejected');if(failed)throw failed.reason;
}
export async function challengeRanking(period,scope) {
  if(!auth?.currentUser)throw new Error('sesion-cerrada');
  if(!/^(all|[dw]-\d{4}-\d{2}-\d{2}|s-\d{4}-(0[1-9]|1[0-2]))$/.test(period)||!['general','azul','lance','maximo','cintia','iris','dianta'].includes(scope))throw new Error('ranking-invalido');
  const q=query(collection(db,'retoRankings',period,'players'),orderBy('points.'+scope,'desc'),limit(50));
  const result=await getDocsFromServer(q);
  return result.docs.map(d=>({nickname:d.data().nickname,points:d.data().points?.[scope]||0})).filter(x=>x.points>0);
}

// Only deliberately published, read-only summaries are accessible without a login.
const publicKey=value=>String(value??'').trim().slice(0,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export async function getPublicLocke(code){
  if(!db||!/^[A-Z2-9]{12}$/.test(code))return null;
  const snapshot=await getDocsFromServer(query(collection(db,'publicLockes'),where('code','==',code),limit(1)));
  return snapshot.docs[0]?.data()||null;
}
export async function searchPublicLockes(value=''){
  if(!db)throw Error('conexion-pendiente');
  const q=publicKey(value),col=collection(db,'publicLockes');
  if(!q){const res=await getDocsFromServer(query(col,orderBy('updatedAt','desc'),limit(20)));return res.docs.map(d=>d.data())}
  const code=q.toUpperCase();if(/^[A-Z2-9]{12}$/.test(code)){const found=await getPublicLocke(code);if(found)return [found]}
  const snapshots=await Promise.all(['nameKey','ownerKey','gameKey'].map(field=>getDocsFromServer(query(col,orderBy(field),startAt(q),endAt(q+'\uf8ff'),limit(20)))));
  const seen=new Set(),out=[];for(const snapshot of snapshots)for(const d of snapshot.docs){if(!seen.has(d.id)){seen.add(d.id);out.push(d.data())}}
  return out.slice(0,40);
}
