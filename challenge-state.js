import {CHAMPIONS,dayKey,weekKey,POINTS,seasonForDay} from './champions.js?build=level75';
export const zeroPoints=()=>Object.fromEntries(['general',...CHAMPIONS.map(c=>c.id)].map(k=>[k,0]));
export const emptyChallenges=()=>({version:1,nickname:'',days:{},weeks:{},seasons:{},total:zeroPoints()});
function addPoints(points,id,amount){points[id]+=amount;points.general+=amount;}
function migrateSeasons(raw){
 // No old result is rescored. For pre-aggregate saves, recover the original awarded
 // points from the daily records still retained, beginning with season 1 only.
 const seasons={};
 for(const [day,games] of Object.entries(raw.days)){
  const s=seasonForDay(day);if(!s)continue;
  for(const c of CHAMPIONS){const n=games[c.id]?.points||0;if(n>0){seasons[s.key]??=zeroPoints();addPoints(seasons[s.key],c.id,n)}}
 }
 return seasons;
}
export function cleanChallenges(raw){
 if(raw?.version!==1||!raw.days||!raw.weeks||!raw.total)return emptyChallenges();
 return raw.seasons&&typeof raw.seasons==='object'?raw:{...raw,seasons:migrateSeasons(raw)};
}
export function gameAt(book,day,id){return book.days[day]?.[id]||{attempts:0,points:0,won:false,active:null,results:[]}}
function ensure(book,day,id){book.days[day]??={};return book.days[day][id]??={attempts:0,points:0,won:false,active:null,results:[]}}
export function startAttempt(book,day,id,seed,battleConfig=null){
 const g=ensure(book,day,id);if(day!==dayKey())throw Error('El reto del día ha cambiado.');if(g.won||g.attempts>=3||g.active)throw Error('No quedan intentos disponibles.');
 g.attempts++;g.active={id:crypto.randomUUID(),seed,actions:[],attempt:g.attempts,bagFrom:0};if(battleConfig)g.active.battleConfig=JSON.parse(JSON.stringify(battleConfig));return g.active;
}
export function saveAction(book,day,id,attemptId,command){const g=ensure(book,day,id);if(!g.active||g.active.id!==attemptId)throw Error('El combate activo ha cambiado.');if(g.active.actions.length>=400)throw Error('Límite de turnos alcanzado.');g.active.actions.push(command);return g.active;}
// Old saves did not mark forfeits explicitly. Only a defeat with no surviving
// Pokémon establishes that an old attempt was played through.
const playedLoss=r=>!r.won&&(r.forfeit===false||(r.forfeit==null&&r.remaining===0));
export function completeAttempt(book,day,id,attemptId,result){
 const g=ensure(book,day,id);if(!g.active||g.active.id!==attemptId||g.won)throw Error('Este intento ya está cerrado.');
 book.seasons??=migrateSeasons(book);
 const attempt=g.active.attempt,entry={...result,attempt,forfeit:!!result.forfeit};
 const points=entry.won?POINTS[attempt]:attempt===3&&playedLoss(entry)&&g.results.length===2&&g.results.every((r,i)=>r.attempt===i+1&&playedLoss(r))?1:0;
 g.results.push({...entry,points});g.active=null;g.points=points;g.won=!!entry.won;
 if(points){const w=weekKey(day),s=seasonForDay(day);book.weeks[w]??=zeroPoints();
  for(const x of [book.total,book.weeks[w]])addPoints(x,id,points);
  if(s){book.seasons[s.key]??=zeroPoints();addPoints(book.seasons[s.key],id,points)}
 }
 return points;
}
export function dayPoints(book,day){const points=zeroPoints();for(let c of CHAMPIONS){points[c.id]=gameAt(book,day,c.id).points||0;points.general+=points[c.id]}return points}
export function seasonPoints(book,season){return season?cleanChallenges(book).seasons[typeof season==='string'?season:season.key]||zeroPoints():zeroPoints()}
export function rankData(book,day=dayKey()){
 const b=cleanChallenges(book),periods={all:b.total,['w-'+weekKey(day)]:b.weeks[weekKey(day)]||zeroPoints(),['d-'+day]:dayPoints(b,day)};
 // Keep season totals independently of pruned daily logs. Publish past positive
 // seasons as well so their rankings can be repaired if Firebase was offline.
 for(const [key,points] of Object.entries(b.seasons))if(points.general>0)periods['s-'+key]=points;
 return periods;
}
export function prune(book,day=dayKey()){
 // Keep recent daily logs + historical, seasonal and weekly aggregates.
 book.seasons??=migrateSeasons(book);
 const cutoff=new Date(day+'T00:00:00Z');cutoff.setUTCDate(cutoff.getUTCDate()-35);const older=cutoff.toISOString().slice(0,10);
 for(const d of Object.keys(book.days))if(d<older)delete book.days[d];
 for(const d of Object.keys(book.weeks))if(d<older)delete book.weeks[d];
 return book;
}
