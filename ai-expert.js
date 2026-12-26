// Gen 6 expert trainer, with a strict observation boundary.
// The trainer knows the published two-set catalogue, never the player's selected set.
const STATS=['hp','atk','def','spa','spd','spe'];
const ID=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const CLAMP=(x,a,b)=>Math.max(a,Math.min(b,x));
const OBS=new WeakMap();
const HP=p=>p&&p.maxhp?Math.round(p.hp/p.maxhp*100)/100:0;
const PUBLIC_VOLATILES=new Set(['confusion','substitute','leechseed','taunt','encore','disable','torment','attract','yawn','perishsong','focusenergy','magnetrise','aquaring','ingrain','smackdown','roost','telekinesis','healblock','curse','nightmare','mustrecharge','partiallytrapped','protect','stockpile','charge','slowstart']);
const SIDE_KEYS=['spikes','stealthrock','toxicspikes','stickyweb','reflect','lightscreen','safeguard','mist','tailwind','luckychant'];
const fieldData=x=>Object.fromEntries(['id','duration','layers','time','counter','stage'].filter(k=>typeof x?.[k]==='number'||typeof x?.[k]==='string').map(k=>[k,x[k]]));
function remember(b) {
 let mem=OBS.get(b);if(!mem){mem={seen:new Map(),cursor:0,turn:0,active:null};OBS.set(b,mem)}
 const ensure=(name,species=name)=>{let r=mem.seen.get(name);if(!r){r={name,species,hp:1,status:'',nature:null,moves:new Set(),moveCounts:{},ability:null,item:null,currentItem:null,itemChanged:false,volatiles:new Set(),lastMove:null,boosts:{}};mem.seen.set(name,r)}return r};
 const who=s=>s?.startsWith('p1a: ')?s.slice(5):null;
 const health=(r,s)=>{if(!s)return;let m=s.match(/^(\d+)(?:\/(\d+))?(?: (\w+))?/);if(m){r.hp=m[2]?Math.round(+m[1]/+m[2]*100)/100:0;r.status=m[3]==='fnt'?'':m[3]||''}};
 const reveal=(r,key,value,change=false)=>{if(!r||!value)return;value=value.replace(/^(item|ability): /,'');if(key==='ability'){if(!r.abilityChanged&&!change)r.ability=ID(value);else r.abilityChanged=true;r.currentAbility=value;}
 else{if(!r.itemChanged&&!change)r.item=ID(value);else r.itemChanged=true;r.currentItem=value;}};
 for(let i=mem.cursor;i<b.log.length;i++){
  const line=b.log[i];if(line.startsWith('|split|')){i++;continue;} // discard the private entry, process shared entry only
  const p=line.split('|'),t=p[1],name=who(p[2]),r=name?mem.seen.get(name):null;
  if((t==='switch'||t==='drag'||t==='replace')&&name){let old=mem.active;if(old&&old!==name){let x=mem.seen.get(old);if(x){x.boosts={};x.volatiles.clear();x.lastMove=null;x.transformed=false;x.currentAbility=null;x.abilityChanged=false;}}let x=ensure(name,p[3]?.split(',')[0]||name);x.species=p[3]?.split(',')[0]||name;health(x,p[4]);mem.active=name;continue;}
  if(t==='turn')mem.turn=Number(p[2])||mem.turn;
  // Effects on the rival sometimes explicitly name our observed Pokémon as their source.
  const source=p.find(y=>y.startsWith('[of] p1a: '));if(source){const owner=mem.seen.get(who(source.slice(5)));for(const v of p.slice(3)){let m=v.match(/^(?:\[from\] )?(ability|item): (.+)$/i);if(m)reveal(owner,m[1].toLowerCase(),m[2]);}}
  if(!r)continue;
  if(t==='move'&&!r.transformed&&!p.slice(5).some(s=>s.startsWith('[from]')||s==='[zeffect]')){r.moves.add(ID(p[3]));r.lastMove=ID(p[3]);r.moveCounts[r.lastMove]=(r.moveCounts[r.lastMove]||0)+1;}
  if(t==='-ability')reveal(r,'ability',p[3],p.slice(4).some(s=>/move:|Trace|Skill Swap|Role Play|Entrainment|Mummy|Receiver/i.test(s)));
  if(t==='-item')reveal(r,'item',p[3],p.slice(4).some(s=>/move: (Trick|Switcheroo|Bestow|Thief|Covet)|ability: (Magician|Pickpocket)/i.test(s)));
  if(t==='-enditem'){reveal(r,'item',p[3]);r.currentItem='';}
  if(t==='-transform'){r.abilityChanged=true;r.transformed=true;}
  if(t==='-damage'||t==='-heal'||t==='-sethp')health(r,p[3]);
  if(t==='faint'){r.hp=0;r.status='';}
  if(t==='-status')r.status=p[3];if(t==='-curestatus')r.status='';
  if(t==='-start'||t==='-end'){let v=ID(p[3]?.replace(/^move: /,''));if(PUBLIC_VOLATILES.has(v)){if(t==='-start')r.volatiles.add(v);else r.volatiles.delete(v)}}
  // Revealed passive effects in the battle journal; [of] identifies a different owner.
  for(const s of p.slice(3)){let m=s.match(/^(?:\[from\] )?(ability|item): (.+)$/i);if(!m)continue;
   const owner=p.find(y=>y.startsWith('[of] '));if(owner&&who(owner.slice(5))!==name)continue;
   if(!owner&&t==='-damage'&&m[1]==='ability')continue;
   reveal(r,m[1].toLowerCase(),m[2]);}
 }
 mem.cursor=b.log.length;
 // Only currently displayed facts are pulled from the active model. No private moves,
 // actual ability/item/stats, roster, or request are inspected here.
 const active=b.p1.active[0];
 if(active){let name=active.name,r=ensure(name,active.species.name);mem.active=name;if(!r.transformed)r.species=active.species.name;r.nature=active.set.nature;r.hp=HP(active);r.status=active.status;r.boosts={...active.boosts};r.types=[...active.types,...(active.addedType?[active.addedType]:[])];}
 return mem;
}
function candidateSets(dex,pool,r) {
 let entry=pool.find(([s])=>ID(s)===ID(r.name))||pool.find(([s])=>ID(s)===ID(r.species));
 if(!entry) {let s=dex.species.get(r.species);entry=[s.name,[[s.abilities[0],'Leftovers',r.moves.size?[...r.moves]:['struggle'],[252,0,0,0,0,252],[31,31,31,31,31,31],'',r.nature||'Hardy']]]}
 let vals=entry[1].map(([ability,item,moves,evs,ivs,gender,nature])=>{
  const normalizeMove=m=>m.startsWith('hiddenpower')?'hiddenpower':m;
  let contradictions=0;for(let move of r.moves)if(!moves.some(m=>normalizeMove(ID(m))===normalizeMove(move)))contradictions+=4;
  if(r.nature&&ID(r.nature)!==ID(nature))contradictions+=6;
  if(r.ability&&r.ability!==ID(ability))contradictions+=3;
  if(r.item&&r.item!==ID(item))contradictions+=3;
  let set={species:entry[0],name:r.name,level:75,ability,item,moves:[...moves],nature,gender:gender||undefined,evs:Object.fromEntries(STATS.map((s,i)=>[s,evs[i]])),ivs:Object.fromEntries(STATS.map((s,i)=>[s,ivs[i]]))};
  return {set,contradictions};
 });
 const min=Math.min(...vals.map(v=>v.contradictions));return vals.filter(v=>v.contradictions===min).map(v=>v.set);
}
function eff(b,move,target){if(!b.dex.getImmunity(move,target))return 0;let x=2**b.dex.getEffectiveness(move,target),a=target.ability;
 if(move.type==='Ground'&&a==='levitate'&&!target.volatiles.smackdown)return 0;
 if(move.type==='Water'&&['waterabsorb','stormdrain','dryskin'].includes(a))return 0;
 if(move.type==='Electric'&&['voltabsorb','lightningrod','motordrive'].includes(a))return 0;
 if(move.type==='Fire'&&a==='flashfire')return 0;
 if(move.type==='Grass'&&a==='sapsipper')return 0;if(a==='wonderguard'&&x<=1)return 0;return x;
}
function estimate(b,att,def,m) {
 if(!att||!def||att.fainted||def.fainted||m.category==='Status')return 0;
 let power=m.basePower||0;if(m.id==='return'||m.id==='frustration')power=102;if(m.id.startsWith('hiddenpower'))power=60;if(m.id==='gyroball')power=CLAMP(Math.floor(25*(def.speed||100)/(att.speed||100))+1,1,150);if(m.id==='seismictoss'||m.id==='nightshade')return att.level/def.maxhp;if(!power)return .08;
 let ph=m.category==='Physical',a=att.storedStats[ph?'atk':'spa'],d=def.storedStats[ph?'def':'spd'],boost=(x,k)=>x>=0?(2+x)/2:2/(2-x);
 a*=boost(att.boosts[ph?'atk':'spa']||0);d*=boost(def.boosts[ph?'def':'spd']||0);if(ph&&att.status==='brn'&&att.ability!=='guts')a*=.5;
 if(ph&&['hugepower','purepower'].includes(att.ability))a*=2;if(att.item=== (ph?'choiceband':'choicespecs'))a*=1.5;if(def.item==='eviolite')d*=1.5;
 let damage=((2*att.level/5+2)*power*a/Math.max(1,d)/50+2)*.925*eff(b,m,def)*(att.hasType(m.type)?1.5:1)*(att.item==='lifeorb'?1.3:1);
 return damage/def.maxhp*(typeof m.accuracy==='number'?m.accuracy/100:1);
}
function bestDamage(b,a,d) {if(!a||!d||a.fainted||d.fainted)return 0;return Math.max(0,...a.moveSlots.filter(m=>m.pp>0&&!m.disabled).map(m=>estimate(b,a,d,b.dex.moves.get(m.id))))}
function speed(p){if(!p)return 0;let x=p.storedStats.spe,z=p.boosts.spe||0;x*=z>=0?(2+z)/2:2/(2-z);if(p.item==='choicescarf')x*=1.5;if(p.status==='par'&&p.ability!=='quickfeet')x*=.25;return x}
function hazardCost(side,p){let c=side.sideConditions,x=0;if(c.stealthrock)x+=.125*2**p.battle.dex.getEffectiveness('Rock',p);if(c.spikes&&!p.hasType('Flying')&&p.ability!=='levitate')x+=[0,.125,1/6,.25][c.spikes.layers||1];return p.ability==='magicguard'?0:x;}
function statusValue(p){if(!p.status)return 0;if(p.status==='brn')return p.storedStats.atk>p.storedStats.spa?.20:.09;if(p.status==='slp'||p.status==='frz')return .24;if(p.status==='par')return .17;if(p.status==='tox')return .16;return .1;}
function valueSide(side) {
 let v=0;for(const p of side.pokemon){if(p.fainted)continue;let q=p.hp/p.maxhp;
 v+=1.2+q-statusValue(p)*(q+.35);
 if(p.isActive&&q>0){let s=p.boosts;const physical=p.moveSlots.some(x=>p.battle.dex.moves.get(x.id).category==='Physical'),special=p.moveSlots.some(x=>p.battle.dex.moves.get(x.id).category==='Special');
 v+=(.105*(physical?s.atk:0)+.105*(special?s.spa:0)+.09*(s.def+s.spd)+.115*s.spe+.035*(s.evasion+s.accuracy))*Math.min(1,q*2);
 if(p.volatiles.substitute)v+=.14;if(p.volatiles.leechseed)v-=.12;if(p.volatiles.yawn)v-=.12;if(p.volatiles.confusion)v-=.07;
 }}
 let c=side.sideConditions,remaining=Math.max(0,side.pokemonLeft-1);
 v-=Math.min(5,remaining)*(.055*(c.spikes?.layers||0)+.095*!!c.stealthrock+.045*(c.toxicspikes?.layers||0)+.065*!!c.stickyweb);
 v+=.16*!!c.reflect+.16*!!c.lightscreen+.14*!!c.tailwind;return v;
}
function valueBattle(b){if(b.ended)return b.winner==='Jugador'?-200:b.winner?200:0;
 let a=b.p2.active[0],d=b.p1.active[0],v=valueSide(b.p2)-valueSide(b.p1);
 if(a&&!a.fainted&&d&&!d.fainted){let own=bestDamage(b,a,d),opp=bestDamage(b,d,a);v+=.23*(Math.min(1.5,own)-Math.min(1.5,opp));if(own>=d.hp/d.maxhp&&speed(a)>=speed(d))v+=.12;if(opp>=a.hp/a.maxhp&&speed(d)>=speed(a))v-=.12}
 return v;
}
function possible(side){let req=side.activeRequest;if(!req||req.wait)return [];let out=[];
 if(req.active)out.push(...req.active[0].moves.flatMap((m,i)=>m.disabled?[]:[{command:'move '+(i+1),type:'move',move:m.id||m.move,slot:i}]));
 if(req.forceSwitch||req.active&&!req.active[0].trapped)out.push(...side.pokemon.flatMap((p,i)=>!p.fainted&&!p.isActive&&p.hp>0?[{command:'switch '+(i+1),type:'switch',slot:i}]:[]));return out;
}
function movePrior(b,att,def,m){
 let dmg=estimate(b,att,def,m),q=att.hp/att.maxhp,tq=def.hp/def.maxhp;let val=dmg+((dmg>=tq)?0.8:0);
 if(m.category!=='Status')return val+((m.priority>0&&dmg>=tq)?0.25:0);
 if(m.heal||['recover','roost','synthesis','slackoff','softboiled','moonlight','milkdrink','morningsun'].includes(m.id))return q<.65?(.7-q)*1.6:-.6;
 if(m.boosts)return q>.35?Object.entries(m.boosts).reduce((s,[k,v])=>s+(v>0&&att.boosts[k]<3?.16*v:0),0):.01;
 if(m.sideCondition)return !def.side.sideConditions[m.sideCondition]&&def.side.pokemonLeft>2?.4:-.4;
 if(m.status)return !def.status?.35:-.5;
 return .03;
}
function predictedActions(b,knownCount){
 let a=b.p1.active[0],d=b.p2.active[0],list=possible(b.p1).filter(x=>x.type!=='switch'||x.slot<knownCount);
 if(!list.length)return [];
 if(!a||a.fainted||!d||d.fainted)return list.slice(0,3).map(x=>({...x,weight:1/list.length}));
 let scored=list.map(x=>{let v;if(x.type==='move')v=movePrior(b,a,d,b.dex.moves.get(x.move));else{let p=b.p1.pokemon[x.slot];v=.65*(bestDamage(b,p,d)-bestDamage(b,d,p))+.45*(bestDamage(b,d,a)-bestDamage(b,a,d))-hazardCost(b.p1,p)-.13;}return {...x,v}});
 scored.sort((x,y)=>y.v-x.v);const top=scored.slice(0,4);let weights=top.map(x=>Math.exp(CLAMP((x.v-top[0].v)*3,-5,0))),sum=weights.reduce((a,b)=>a+b,0);return top.map((x,i)=>({...x,weight:weights[i]/sum}));
}
function copyCondition(x,target){return {...fieldData(x),target};}
function patchMonster(dst,src,own){dst.hp=CLAMP(Math.round((own?src.hp/src.maxhp:src.hp)*dst.maxhp),0,dst.maxhp);dst.fainted=dst.hp===0;dst.status=src.status||'';dst.statusState={id:dst.status,target:dst};if(dst.status==='slp')Object.assign(dst.statusState,{time:2,startTime:2});if(dst.status==='tox')dst.statusState.stage=1;
 Object.assign(dst.boosts,src.boosts||{});if(own){dst.item=src.item;dst.ability=src.ability;dst.itemState={id:dst.item,target:dst};dst.abilityState={id:dst.ability,target:dst};for(const m of dst.moveSlots){let orig=src.moveSlots.find(x=>x.id===m.id);if(orig){m.pp=orig.pp;m.disabled=orig.disabled;}}
 dst.statusState={...dst.statusState,...fieldData(src.statusState)};dst.activeTurns=src.activeTurns;dst.lastMove=src.lastMove?dst.battle.dex.moves.get(src.lastMove.id):null;
 }else{if(src.currentItem!==null){dst.item=ID(src.currentItem);dst.itemState={id:dst.item,target:dst};}if(src.currentAbility){dst.ability=ID(src.currentAbility);dst.abilityState={id:dst.ability,target:dst};}dst.lastMove=src.lastMove?dst.battle.dex.moves.get(src.lastMove):null;for(const m of dst.moveSlots)m.pp=Math.max(0,m.pp-(src.moveCounts[m.id]||0));}
 dst.volatiles={};const entries=own?Object.entries(src.volatiles).filter(([id])=>PUBLIC_VOLATILES.has(id)||['choicelock','lockedmove','truant'].includes(id)):[...src.volatiles].map(id=>[id,{id}]);
 for(const [id,x] of entries){let d={id,target:dst,...fieldData(x)};if(id==='substitute')d.hp=Math.max(1,Math.floor(dst.maxhp/4));if(['confusion','taunt','encore','disable','yawn','perishsong'].includes(id)&&d.duration===undefined)d.duration=2;if(x.move)d.move=x.move;else if(id==='encore'||id==='disable'||id==='lockedmove')d.move=dst.lastMove?.id;
 if(id==='leechseed'||id==='partiallytrapped')d.source=dst.side.foe.active[0];dst.volatiles[id]=d}
 if(!own&&dst.item.startsWith('choice')&&dst.lastMove&&dst.moveSlots.some(m=>m.id===dst.lastMove.id))dst.volatiles.choicelock={id:'choicelock',target:dst,move:dst.lastMove.id};
}
function hypothesis(sim,actual,records,sets,knownCount,preview=false) {
 let own=actual.p2.pokemon;let b=new sim.Battle({formatid:'gen6customgame',seed:[4444,actual.turn%65535,3321,7755]});
 b.setPlayer('p1',{name:'Jugador',team:sets});b.setPlayer('p2',{name:actual.p2.name,team:own.map(p=>({...p.set,moves:[...p.set.moves]}))});
 b.choose('p1','team '+sets.map((_,i)=>i+1).join(''));b.choose('p2','team '+own.map((_,i)=>i+1).join(''));
 for(let i=0;i<records.length;i++)patchMonster(b.p1.pokemon[i],records[i],false);
 for(let i=0;i<own.length;i++)patchMonster(b.p2.pokemon[i],own[i],true);if(preview&&b.p2.active[0].fainted){b.p2.active[0].hp=1;b.p2.active[0].fainted=false;}
 // Unknown placeholders only model how many Poké Balls remain. They are never predicted as switches.
 for(let i=knownCount;i<sets.length;i++)b.p1.pokemon[i].fainted=false;
 for(const [s,t] of [[actual.p1,b.p1],[actual.p2,b.p2]]){t.sideConditions={};for(const id of SIDE_KEYS){if(s.sideConditions[id])t.sideConditions[id]={...copyCondition(s.sideConditions[id],t),source:t.foe.active[0]};}t.pokemonLeft=t.pokemon.filter(p=>!p.fainted).length;}
 b.field.weather=actual.field.weather;b.field.weatherState=copyCondition(actual.field.weatherState,b.field);b.field.terrain=actual.field.terrain;b.field.terrainState=copyCondition(actual.field.terrainState,b.field);b.field.pseudoWeather={};for(const k of ['trickroom','gravity','magicroom','wonderroom'])if(actual.field.pseudoWeather[k])b.field.pseudoWeather[k]=copyCondition(actual.field.pseudoWeather[k],b.field);
 b.turn=actual.turn;b.log=[];b.makeRequest('move');return b;
}
function forcedChoice(sim,actual,available,mem,pool){
 const r=mem.seen.get(mem.active),variants=r&&r.hp>0?candidateSets(actual.dex,pool,r):[];let best=available[0],score=-Infinity;
 if(!variants.length){return [...available].sort((a,b)=>{let p=actual.p2.pokemon[a.slot],q=actual.p2.pokemon[b.slot];return (HP(q)-hazardCost(actual.p2,q))-(HP(p)-hazardCost(actual.p2,p))})[0].command;}
 for(const a of available){let p=actual.p2.pokemon[a.slot],values=[];for(const set of variants){try{let h=hypothesis(sim,actual,[r],[set],1,true);let x=h.p2.pokemon[a.slot],d=h.p1.active[0];values.push(.8*bestDamage(h,x,d)-bestDamage(h,d,x)+.24*HP(x)-hazardCost(h.p2,x)+.08*(speed(x)>=speed(d)));}catch{}}
 let v=values.length?values.reduce((a,b)=>a+b,0)/values.length:HP(p)-hazardCost(actual.p2,p);if(v>score){best=a;score=v}}
 return best.command;
}
export function expertChoice(sim,actual,available,pool) {
 if(!available.length)return null;const mem=remember(actual);if(available.length===1)return available[0].command;
 if(available.every(x=>x.type==='switch'))return forcedChoice(sim,actual,available,mem,pool);
 const current=mem.seen.get(mem.active);if(!current)return available[0].command;
 const records=[current,...[...mem.seen.values()].filter(r=>r!==current&&r.hp>0)];
 const variants=candidateSets(actual.dex,pool,current),others=records.slice(1).map(r=>candidateSets(actual.dex,pool,r));
 const results=new Map(available.map(a=>[a.command,[]]));
 for(let k=0;k<variants.length;k++){let sets=[variants[k],...others.map(v=>v[k%v.length])];let known=sets.length;
 // Maintain six public roster slots, but never discover a hidden species.
 while(sets.length<Math.min(6,actual.p1.pokemonLeft))sets.push({species:'Magikarp',name:'Unknown '+sets.length,level:75,ability:'Swift Swim',item:'',moves:['Splash'],nature:'Hardy'});
 try{
 let base=hypothesis(sim,actual,records,sets,known),pred=predictedActions(base,known);if(!pred.length)continue;
 let json=JSON.stringify(base.toJSON()),baseline=valueBattle(base);
 for(const action of available){let vals=[];for(let i=0;i<pred.length;i++){let p=pred[i];for(let roll=0;roll<2;roll++)try{
 let copy=sim.Battle.fromJSON(json);copy.prng=new sim.PRNG([1231,actual.turn%65535,193*i+17,7711+roll*467]);
 if(!copy.choose('p2',action.command)||!copy.choose('p1',p.command))continue;
 vals.push({v:valueBattle(copy)-baseline,w:p.weight/2});
 }catch{}}
 if(vals.length){let w=vals.reduce((s,x)=>s+x.w,0),mean=vals.reduce((s,x)=>s+x.v*x.w,0)/w,worst=Math.min(...vals.map(x=>x.v));
 let v=mean*.83+worst*.17;if(action.type==='switch')v-=.11;
 results.get(action.command).push(v);
 }}
 }catch{}
 }
 let best=available[0],score=-Infinity;
 for(const a of available){let values=results.get(a.command),v=values.length?values.reduce((s,x)=>s+x,0)/values.length*.86+Math.min(...values)*.14:-100;
 if(v>score){score=v;best=a}}
 if(score===-100){ // Conservative public type-coverage fallback, never call the legacy oracle.
 let own=actual.p2.active[0];return available.filter(a=>a.type==='move').sort((a,b)=>{let f=x=>{let m=actual.dex.moves.get(x.move);return (m.basePower||0)*(own.hasType(m.type)?1.5:1)*current.types.reduce((n,t)=>n*(actual.dex.getImmunity(m,t)?2**actual.dex.getEffectiveness(m,t):0),1)*(typeof m.accuracy==='number'?m.accuracy/100:1)};return f(b)-f(a)})[0]?.command||best.command;
 }
 return best.command;
}

export function publicBeliefs(actual,pool){let mem=remember(actual);return [...mem.seen.values()].map(r=>({name:r.name,sets:candidateSets(actual.dex,pool,r).map(s=>({nature:s.nature,ability:s.ability,item:s.item,moves:s.moves}))}));}
