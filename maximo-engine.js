import {pool as legacyPool} from './maximo-pool.js?build=maximo1';
import {pool} from './maximo-pool-expert.js?build=expert1';
import {expertChoice} from './ai-expert.js?build=expert2';
const aiVersions=new WeakMap();
const STATS=['hp','atk','def','spa','spd','spe'];
const IVS=Object.fromEntries(STATS.map(x=>[x,31]));
export const LEVEL=80, PLAYER_LEVEL=75, MODE='aleatorio';
const statObject=arr=>Object.fromEntries(STATS.map((k,i)=>[k,arr[i]]));
const toSet=(entry,level=PLAYER_LEVEL)=>{const [species,sets]=entry,[ability,item,moves,evs,ivs,gender,nature]=sets[0];return {species,name:species,level,ability,item,moves:[...moves],evs:statObject(evs),ivs:statObject(ivs),gender:gender||undefined,nature}};
export function getSeed(){return Array.from(crypto.getRandomValues(new Uint16Array(4)))}
export function prng(seed){let s=seed.reduce((a,b)=>Math.imul(a^b,2654435761)>>>0,2166136261);return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
export function catalog(){return pool.map(([name,sets])=>({name,sets:sets.map(set=>toSet([name,[set]]))}))}
export function randomTeam(sim,seed,level=PLAYER_LEVEL){const rng=prng(seed),dex=sim.Dex.forGen(6);let choices=(level===LEVEL?legacyPool:pool).slice(),out=[],used=new Set();
 while(out.length<6&&choices.length){let i=Math.floor(rng()*choices.length);const [name,sets]=choices.splice(i,1)[0];const set=toSet([name,[sets[Math.floor(rng()*sets.length)]]],level),s=dex.species.get(set.species);if(used.has(s.baseSpecies)||s.isMega||s.isPrimal||s.battleOnly||s.gen>6)continue;used.add(s.baseSpecies);out.push(set)}return out}
export function newBattle(sim,seed,team,champion,aiVersion){
 const b=new sim.Battle({formatid:'gen6customgame',seed,name:'Reto '+champion.name});
 b.setPlayer('p1',{name:'Jugador',team:team||randomTeam(sim,seed)});
 b.setPlayer('p2',{name:champion.name,team:champion.team.map(x=>({...x,level:LEVEL,ivs:{...IVS},moves:[...x.moves]}))});
 b.choose('p1','team 123456');b.choose('p2','team 123456');aiVersions.set(b,aiVersion||(team?.[0]?.level===LEVEL?'legacy':'expert2'));return b;
}
export function choices(side){
 const req=side.activeRequest;if(!req||req.wait)return [];
 let actions=[];
 if(req.active){actions=req.active[0].moves.flatMap((m,i)=>m.disabled?[]:[{command:'move '+(i+1),type:'move',move:m.id||m.move,slot:i}]);}
 if(req.forceSwitch||req.active&&!req.active[0].trapped){actions.push(...side.pokemon.flatMap((p,i)=>p.hp>0&&!p.isActive?[{command:'switch '+(i+1),type:'switch',slot:i}]:[]))}
 return actions;
}
function strength(p){if(!p||p.fainted)return 0;let q=p.hp/p.maxhp;return 0.9+q*.85-(p.status?0.12:0)+Object.values(p.boosts||{}).reduce((a,v)=>a+v*.025,0)}
function sideValue(side){let v=side.pokemon.reduce((s,p)=>s+strength(p),0),c=side.sideConditions;
 v-=.15*(c.spikes?.layers||0);if(c.stealthrock)v-=.22;if(c.toxicspikes)v-=.12;if(c.stickyweb)v-=.1;
 if(c.reflect)v+=.14;if(c.lightscreen)v+=.14;
 return v;
}
function effectiveness(b,move,target){if(!target||!b.dex.getImmunity(move,target))return 0;let n=2**b.dex.getEffectiveness(move,target);if(move.type==='Ground'&&target.hasAbility('levitate')&&!target.volatiles?.smackdown)n=0;
 if(move.type==='Water'&&target.hasAbility(['waterabsorb','stormdrain','dryskin']))n=0;
 if(move.type==='Electric'&&target.hasAbility(['voltabsorb','lightningrod','motordrive']))n=0;
 if(move.type==='Fire'&&target.hasAbility('flashfire'))n=0;
 return n;}
function pressure(b,att,def){if(!att||!def||att.fainted||def.fainted)return 0;let best=0;
 for(const slot of att.moveSlots){if(slot.pp<=0)continue;const m=b.dex.moves.get(slot.id);if(!m.basePower)continue;let phys=m.category==='Physical';let power=m.basePower*effectiveness(b,m,def)*(att.hasType(m.type)?1.5:1)*(att.storedStats[phys?'atk':'spa']/Math.max(1,def.storedStats[phys?'def':'spd']))*(typeof m.accuracy==='number'?m.accuracy/100:1);best=Math.max(best,power)}
 return Math.min(3,best/130);
}
function evaluate(b){if(b.ended)return b.winner==='Jugador'?-100:b.winner?100:0;
 const a=b.p2.active[0],p=b.p1.active[0];return sideValue(b.p2)-sideValue(b.p1)+.14*(pressure(b,a,p)-pressure(b,p,a))+(a?.hp>0?0:-.18)+(p?.hp>0?0:.18)}
function tactical(b,a){let own=b.p2.active[0],target=b.p1.active[0];
 if(a.type==='switch'){let x=b.p2.pokemon[a.slot];return .12*(pressure(b,x,target)-pressure(b,target,x))-.12}
 const m=b.dex.moves.get(a.move);
 if(m.category!=='Status')return .13*effectiveness(b,m,target)*(m.basePower||50)/100;
 if(['recover','roost','synthesis','slackoff'].includes(m.id))return own.hp/own.maxhp<.45?.35:-.3;
 if(m.id==='spikes')return (b.p1.sideConditions.spikes?.layers||0)<3&&b.p1.pokemonLeft>2?.23:-.35;
 if(m.id==='reflect'||m.id==='lightscreen')return b.p2.sideConditions[m.id]?-.3:.23;
 if(m.id==='toxic')return target.status||target.hasType('Poison')||target.hasType('Steel')?-.4:.22;
 if(m.id==='calmmind')return own.boosts.spa<2&&own.hp/own.maxhp>.45?.18:-.14;
 return 0;
}
// Look ahead at plausible opposing choices, with its own simulation RNG, before knowing the user's decision.
export function supremeChoice(sim,b){
 const available=choices(b.p2);if(!available.length)return null;if(available.length===1)return available[0].command;
 const others=choices(b.p1);const predictions=others.filter(a=>a.type==='move');
 const swaps=others.filter(a=>a.type==='switch').sort((a,c)=>{const target=b.p2.active[0],x=b.p1.pokemon[a.slot],y=b.p1.pokemon[c.slot];return (pressure(b,y,target)-pressure(b,target,y))-(pressure(b,x,target)-pressure(b,target,x))});
 const sample=predictions.length?[...predictions,...swaps.slice(0,2)]:others.slice(0,6);
 if(!sample.length){return available.sort((a,c)=>tactical(b,c)-tactical(b,a))[0].command;}
 const base=JSON.stringify(b.toJSON());let best=available[0],bestScore=-Infinity;
 for(const a of available){
  let vals=[];
  for(const [i,p] of sample.entries()){try{
   const copy=sim.Battle.fromJSON(base);copy.prng=new sim.PRNG([1234, b.turn%65535, i*177+13, 62391]);
   if(!copy.choose('p2',a.command))continue;
   if(!copy.choose('p1',p.command))continue;
   vals.push(evaluate(copy));
  }catch{ /* impossible forecast; actual engine still validates */ }}
  const mean=vals.length?vals.reduce((s,v)=>s+v,0)/vals.length:0;
  const worst=vals.length?Math.min(...vals):0;
  const value=mean*.76+worst*.24+tactical(b,a);
  if(value>bestScore){bestScore=value;best=a}
 }
 return best.command;
}

// Trainer bag: exactly three Full Restores per battle, at most one per original team member.
const trainerBags=new WeakMap();
export function enableTrainerBag(b){if(!trainerBags.has(b))trainerBags.set(b,{left:3,used:new Set()});return b}
export function trainerBagRemaining(b){return trainerBags.get(b)?.left??null}
function restoreChampion(b){
 const bag=trainerBags.get(b),p=b.p2.active[0],req=b.p2.activeRequest;
 if(!bag||bag.left<=0||!p||p.fainted||p.hp<=0||p.hp*5>=p.maxhp||!req?.active||req.wait)return false;
 const key=p.set.species||p.name;if(bag.used.has(key))return false;
 // Reserve and replace the champion's valid turn action with a pass; the trainer item consumes the turn.
 const action=choices(b.p2).find(a=>a.type==='move')||choices(b.p2)[0];
 if(!action||!b.p2.choose(action.command)||!b.p2.isChoiceDone())return false;
 b.p2.choice.actions=[{choice:'pass'}];
 bag.left--;bag.used.add(key);
 b.add('traineritem',b.p2.name,'Full Restore',p);
 p.heal(p.maxhp);b.add('-heal',p,p.getHealth,'[from] item: Full Restore');
 p.cureStatus();if(p.removeVolatile('confusion'))b.add('-end',p,'confusion','[silent]');
 return true;
}
export function championChoice(sim,b){return aiVersions.get(b)==='expert2'?expertChoice(sim,b,choices(b.p2),pool):supremeChoice(sim,b)}
export function advance(sim,b,command){
 if(b.ended)return;const legal=choices(b.p1);if(!legal.some(a=>a.command===command))throw Error('Movimiento no disponible.');
 const restored=restoreChampion(b);
 if(!restored){const ai=championChoice(sim,b);if(ai&&!b.choose('p2',ai))throw Error('La IA no ha podido elegir.')}
 if(!b.choose('p1',command))throw Error('El movimiento no está disponible.');
 for(let count=0;!b.ended&&b.p1.activeRequest?.wait&&count<10;count++){let next=championChoice(sim,b);if(!next||!b.choose('p2',next))break;}
 if(b.turn>250&&!b.ended)b.tie();b.sendUpdates();
 return b;
}
export function battleResult(b){return {won:b.winner==='Jugador',defeated:6-b.p2.pokemonLeft,remaining:b.p1.pokemonLeft,turns:Math.max(1,b.turn)}}
