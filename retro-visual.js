// Display-only battle animation. The authoritative battle and all actions still use @pkmn/sim.
const rootUrl='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const names={azul:'Rojo Fuego',lance:'HeartGold / SoulSilver',maximo:'Rubí Omega',cintia:'Platino',iris:'Negro 2 / Blanco 2',dianta:'X / Y'};
export const gameName=id=>names[id]||'Liga Pokémon';
export function spriteSources(p,champ,back=false,small=false){
 const n=Number(p?.species?.num||p?.num||0),dir=back?'back/':'',fallback=rootUrl+dir+n+'.png';
 const versions={azul:['generation-iii/firered-leafgreen',386],lance:['generation-iv/heartgold-soulsilver',493],cintia:['generation-iv/platinum',493],iris:['generation-v/black-white',649]};
 const v=versions[champ];
 let src=fallback;
 if(!small&&v&&n>0&&n<=v[1])src=rootUrl+'versions/'+v[0]+'/'+dir+n+'.png';
 // Animated Gen V-style sprites are available for the DS era; static versions keep a reliable fallback.
 if(!small&&champ==='iris'&&n<=649)src=rootUrl+'versions/generation-v/black-white/animated/'+dir+n+'.gif';
 const id=String(p?.species?.id||p?.species?.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return {src,fallback,showdown:'https://play.pokemonshowdown.com/sprites/gen5'+(back?'-back':'')+'/'+id+'.png',mirror:'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/'+dir+n+'.png',art:rootUrl+'other/official-artwork/'+n+'.png'};
}
export function eventRows(lines){
 const out=[];
 for(let i=0;i<lines.length;i++){
  const a=lines[i].split('|');
  if(a[1]==='split'&&i+2<lines.length){out.push(lines[i+1].split('|'));i+=2}
  else if(a[1]&&a[1]!=='t:')out.push(a);
 }
 return out;
}
export function condition(value,prevMax=100,prevHP=0){
 const [hp,status='']=String(value||'').trim().split(' '),p=hp.split('/'),max=Number(p[1])||prevMax||100,current=hp==='0'?0:Number.isFinite(+p[0])?Math.max(0,+p[0]):prevHP;
 return {current,max,percent:Math.min(100,Math.max(0,max?current/max*100:0)),status};
}
export function hpColor(p){return p>50?'#35bf66':p>20?'#f0c84b':'#df4249'}
export function moveDescription(m){
 const custom={toxic:'Intoxica al rival; el daño aumenta cada turno.',leechseed:'Drena PS del rival cada turno y te cura.',recover:'Recupera la mitad de tus PS.',roost:'Recupera PS y pierde temporalmente el tipo Volador.',synthesis:'Recupera PS según el clima.',protect:'Bloquea los ataques de este turno.',spikes:'Coloca púas que dañan al rival al entrar.',stealthrock:'Coloca rocas que dañan al rival al entrar.',toxicspikes:'Coloca púas que envenenan al rival.',reflect:'Reduce el daño de ataques físicos.',lightscreen:'Reduce el daño de ataques especiales.',substitute:'Crea un sustituto usando parte de tus PS.',willowisp:'Quema al rival.',thunderwave:'Paraliza al rival.',sleeppowder:'Duerme al rival.',hypnosis:'Duerme al rival.',focusenergy:'Aumenta la probabilidad de golpe crítico.',dragondance:'Aumenta Ataque y Velocidad.',swordsdance:'Aumenta mucho el Ataque.',calmmind:'Aumenta Ataque Especial y Defensa Especial.',nastyplot:'Aumenta mucho el Ataque Especial.',uturn:'Ataca y cambia de Pokémon.',voltswitch:'Ataca y cambia de Pokémon.',batonpass:'Cambia conservando los cambios de estadísticas.',rapidspin:'Elimina trampas de tu lado.',defog:'Elimina obstáculos y pantallas.',taunt:'Impide usar movimientos de estado.',rest:'Recupera los PS por completo y duerme al usuario.',transform:'Copia al rival.',struggle:'Ataca cuando no quedan PP; recibe retroceso.'};
 if(custom[m.id])return custom[m.id];
 if(m.heal)return 'Recupera PS del usuario.';
 if(m.drain)return 'Recupera parte del daño causado como PS.';
 if(m.recoil)return 'Causa daño y también retroceso.';
 if(m.selfSwitch)return 'Ataca y permite cambiar de Pokémon.';
 if(m.priority>0)return 'Tiene prioridad sobre la mayoría de ataques.';
 if(m.multihit)return 'Puede golpear varias veces.';
 const st={atk:'Ataque',def:'Defensa',spa:'At. Especial',spd:'Def. Especial',spe:'Velocidad',accuracy:'Precisión',evasion:'Evasión'};
 function desc(b){const list=Object.entries(b||{}).filter(x=>x[1]);return list.length?list.map(([k,v])=>(v>0?'sube ':'baja ')+(st[k]||k)).join(' y '):''}
 if(m.boosts){const x=desc(m.boosts);if(x)return x[0].toUpperCase()+x.slice(1)+'.'}
 const sec=m.secondary||m.secondaries?.[0];
 if(sec){const status={brn:'quemar',par:'paralizar',frz:'congelar',psn:'envenenar',tox:'intoxicar',slp:'dormir'},effect=sec.status?status[sec.status]:sec.volatileStatus==='flinch'?'hacer retroceder':sec.boosts?desc(sec.boosts):sec.self?.boosts?desc(sec.self.boosts):'';if(effect)return (sec.chance||100)+'% de '+effect+'.'}
 if(m.category==='Status')return 'Movimiento de apoyo o de estado.';
 return m.flags?.contact?'Ataque de contacto.':'Ataque a distancia.';
}
