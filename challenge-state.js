import {CHAMPIONS,dayKey,weekKey,POINTS} from './champions.js?build=retos2';
export const zeroPoints=()=>Object.fromEntries(['general',...CHAMPIONS.map(c=>c.id)].map(k=>[k,0]));
export const emptyChallenges=()=>({version:1,nickname:'',days:{},weeks:{},total:zeroPoints()});
export function cleanChallenges(raw){
 if(raw?.version!==1||!raw.days||!raw.weeks||!raw.total)return emptyChallenges();
 return raw;
}
export function gameAt(book,day,id){return book.days[day]?.[id]||{attempts:0,points:0,won:false,active:null,results:[]}}
function ensure(book,day,id){book.days[day]??={};return book.days[day][id]??={attempts:0,points:0,won:false,active:null,results:[]}}
export function startAttempt(book,day,id,seed){
 const g=ensure(book,day,id);if(day!==dayKey())throw Error('El reto del día ha cambiado.');if(g.won||g.attempts>=3||g.active)throw Error('No quedan intentos disponibles.');
 g.attempts++;g.active={id:crypto.randomUUID(),seed,actions:[],attempt:g.attempts,bagFrom:0};return g.active;
}
export function saveAction(book,day,id,attemptId,command){const g=ensure(book,day,id);if(!g.active||g.active.id!==attemptId)throw Error('El combate activo ha cambiado.');if(g.active.actions.length>=400)throw Error('Límite de turnos alcanzado.');g.active.actions.push(command);return g.active;}
export function completeAttempt(book,day,id,attemptId,result){
 const g=ensure(book,day,id);if(!g.active||g.active.id!==attemptId||g.won)throw Error('Este intento ya está cerrado.');
 const points=result.won?POINTS[g.active.attempt]:0;
 g.results.push({...result,attempt:g.active.attempt,points});g.active=null;g.points=points;g.won=!!result.won;
 if(points){const w=weekKey(day);book.weeks[w]??=zeroPoints();for(let x of [book.total,book.weeks[w]]){x[id]+=points;x.general+=points;}}
 return points;
}
export function dayPoints(book,day){const points=zeroPoints();for(let c of CHAMPIONS){points[c.id]=gameAt(book,day,c.id).points||0;points.general+=points[c.id]}return points}
export function rankData(book,day=dayKey()){return {all:book.total,['w-'+weekKey(day)]:book.weeks[weekKey(day)]||zeroPoints(),['d-'+day]:dayPoints(book,day)}}
export function prune(book,day=dayKey()){
 // Keep recent daily logs + historical and weekly aggregates. Active replay commands are short.
 const cutoff=new Date(day+'T00:00:00Z');cutoff.setUTCDate(cutoff.getUTCDate()-35);const older=cutoff.toISOString().slice(0,10);
 for(const d of Object.keys(book.days))if(d<older)delete book.days[d];
 for(const d of Object.keys(book.weeks))if(d<older)delete book.weeks[d];
 return book;
}
