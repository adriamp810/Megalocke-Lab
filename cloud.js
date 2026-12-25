import { firebaseConfig } from './firebase-config.js?build=20261225';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, doc, getDocFromServer, runTransaction, serverTimestamp, writeBatch, query, collection, orderBy, limit, getDocsFromServer } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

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
export async function writeGame(uid, state, expectedRevision) {
  const ref = ownDoc(uid);
  return runTransaction(db, async tx => {
    const current = await tx.get(ref);
    if (!current.exists() || current.data().revision !== expectedRevision) throw new Error('conflicto-version');
    const next = expectedRevision + 1;
    tx.set(ref, record(state, next));
    return next;
  });
}

// Rankings contain only the chosen public nickname and points, never email or Locke data.
export async function publishChallengeRankings(uid,nickname,periods) {
  if(auth?.currentUser?.uid!==uid)throw new Error('sesion-cerrada');
  const batch=writeBatch(db);
  for(const [period,points] of Object.entries(periods)){
    batch.set(doc(db,'retoRankings',period,'players',uid),{nickname,points,updatedAt:serverTimestamp()});
  }
  await batch.commit();
}
export async function challengeRanking(period,scope) {
  if(!auth?.currentUser)throw new Error('sesion-cerrada');
  if(!/^(all|[dw]-\d{4}-\d{2}-\d{2})$/.test(period)||!['general','azul','lance','maximo','cintia','iris','dianta'].includes(scope))throw new Error('ranking-invalido');
  const q=query(collection(db,'retoRankings',period,'players'),orderBy('points.'+scope,'desc'),limit(50));
  const result=await getDocsFromServer(q);
  return result.docs.map(d=>({nickname:d.data().nickname,points:d.data().points?.[scope]||0})).filter(x=>x.points>0);
}
