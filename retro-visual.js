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
// Request names may contain a computed power (Return 102) or a Hidden Power
// type. Resolve the real move id without losing these per-Pokémon details.
export function movePresentation(dex,slot,pokemon){
 const raw=String(slot?.move||slot?.id||'');
 const suffix=raw.match(/^(Return|Frustration)\s+(\d+)$/i);
 let move=dex.moves.get(raw);
 if(suffix)move=dex.moves.get(suffix[1]);
 if(!move.exists)move=dex.moves.get(slot?.id||raw);
 if(move.id==='hiddenpower'&&pokemon?.hpType)move=dex.moves.get('hiddenpower'+pokemon.hpType);
 let power=move.basePower;
 if(move.id==='return'||move.id==='frustration'){
  const happiness=Number.isFinite(pokemon?.happiness)?pokemon.happiness:255;
  power=suffix?Number(suffix[2]):Math.max(1,Math.floor((move.id==='return'?happiness:255-happiness)*2/5));
 }
 const variable=move.id!=='return'&&move.id!=='frustration'&&!!move.basePowerCallback;
 const fixedDamage=!!move.damage||!!move.damageCallback;
 const powerLabel=move.category==='Status'?'':fixedDamage?(move.damage==='level'&&pokemon?.level?'Daño '+pokemon.level:typeof move.damage==='number'?'Daño '+move.damage:'Daño variable'):variable?'Pot. variable':Number.isFinite(power)&&power>0?'Pot. '+power:'Pot. —';
 return {move,name:move.exists?move.name:raw,power,powerLabel,accuracy:typeof move.accuracy==='number'?move.accuracy+'%':'—'};
}
export function moveDescription(m){
 const custom={toxic:'Intoxica al rival; el daño aumenta cada turno.',leechseed:'Drena PS del rival cada turno y te cura.',recover:'Recupera la mitad de tus PS.',roost:'Recupera PS y pierde temporalmente el tipo Volador.',synthesis:'Recupera PS según el clima.',protect:'Bloquea los ataques de este turno.',spikes:'Coloca púas que dañan al rival al entrar.',stealthrock:'Coloca rocas que dañan al rival al entrar.',toxicspikes:'Coloca púas que envenenan al rival.',reflect:'Reduce el daño de ataques físicos.',lightscreen:'Reduce el daño de ataques especiales.',substitute:'Crea un sustituto usando parte de tus PS.',willowisp:'Quema al rival.',thunderwave:'Paraliza al rival.',sleeppowder:'Duerme al rival.',hypnosis:'Duerme al rival.',focusenergy:'Aumenta la probabilidad de golpe crítico.',dragondance:'Aumenta Ataque y Velocidad.',swordsdance:'Aumenta mucho el Ataque.',calmmind:'Aumenta Ataque Especial y Defensa Especial.',nastyplot:'Aumenta mucho el Ataque Especial.',uturn:'Ataca y cambia de Pokémon.',voltswitch:'Ataca y cambia de Pokémon.',batonpass:'Cambia conservando los cambios de estadísticas.',rapidspin:'Elimina trampas de tu lado.',defog:'Elimina obstáculos y pantallas.',taunt:'Impide usar movimientos de estado.',rest:'Recupera los PS por completo y duerme al usuario.',transform:'Copia al rival.',struggle:'Ataca cuando no quedan PP; recibe retroceso.',knockoff:'Quita el objeto del rival; hace un 50% más de daño si puede quitárselo.',thief:'Roba el objeto del rival si el usuario no lleva ninguno.',covet:'Roba el objeto del rival si el usuario no lleva ninguno.',trick:'Intercambia los objetos de ambos Pokémon.',switcheroo:'Intercambia los objetos de ambos Pokémon.',incinerate:'Destruye bayas y gemas del objetivo.',fakeout:'Solo funciona en el primer turno tras entrar.',secretpower:'El efecto depende del terreno.',freezedry:'Es supereficaz contra Agua.',scald:'Puede descongelar al objetivo.',return:'La potencia depende de la amistad; alcanza 102 con amistad máxima.',frustration:'Aumenta su potencia cuanto menor es la amistad.',hiddenpower:'Su tipo depende de los valores individuales del Pokémon.',bellydrum:'Sacrifica la mitad de los PS máximos para subir el Ataque al máximo.',seismictoss:'Causa daño igual al nivel del usuario.',nightshade:'Causa daño igual al nivel del usuario.',superfang:'Reduce a la mitad los PS actuales del rival.',eruption:'Hasta 150 de potencia; disminuye cuando el usuario pierde PS.',waterspout:'Hasta 150 de potencia; disminuye cuando el usuario pierde PS.',acrobatics:'Duplica su potencia si el usuario no lleva objeto.',counter:'Devuelve el doble del daño físico recibido este turno.',mirrorcoat:'Devuelve el doble del daño especial recibido este turno.',gyroball:'Más potente cuanto más lento sea el usuario respecto al rival.',heavyslam:'Más potente cuanto más pesado sea el usuario respecto al rival.',lowkick:'Más potente cuanto más pesado sea el rival.',grassknot:'Más potente cuanto más pesado sea el rival.',pursuit:'Duplica la potencia si el rival intenta cambiar de Pokémon.',hex:'Duplica la potencia si el rival tiene un problema de estado.',wakeupslap:'Duplica la potencia si el rival está dormido y lo despierta.',storedpower:'20 de potencia más 20 por cada nivel de mejora de estadísticas del usuario.',avalanche:'Duplica la potencia si el rival ha dañado al usuario en ese turno.',facade:'Duplica la potencia si el usuario está quemado, envenenado o paralizado.',encore:'Obliga al rival a repetir su último movimiento durante 3 turnos.',healbell:'Cura los problemas de estado del equipo.',aromatherapy:'Cura los problemas de estado del equipo.',morningsun:'Recupera PS según el clima.',moonlight:'Recupera PS según el clima.',sleeptalk:'Usa otro movimiento conocido mientras el usuario duerme.',circlethrow:'Fuerza al rival a cambiar a un Pokémon al azar.',psyshock:'Usa el Ataque Especial del usuario contra la Defensa física rival.',secretsword:'Usa el Ataque Especial del usuario contra la Defensa física rival.',haze:'Elimina los cambios de estadísticas de ambos Pokémon.',brickbreak:'Rompe Reflejo y Pantalla Luz si afecta al rival.',perishsong:'Los Pokémon activos se debilitan tras 3 turnos si no salen del combate.',disable:'Inutiliza el último movimiento del rival durante 4 turnos.',wish:'Al final del siguiente turno, recupera la mitad de los PS máximos del usuario original.',foulplay:'Calcula el daño usando el Ataque del rival.',highjumpkick:'Si falla, el usuario pierde el 50% de sus PS máximos.',jumpkick:'Si falla, el usuario pierde el 50% de sus PS máximos.',painsplit:'Iguala los PS actuales de ambos Pokémon según su promedio.',raindance:'Invoca lluvia durante 5 turnos.',sunnyday:'Invoca sol intenso durante 5 turnos.',curse:'Si es Fantasma, sacrifica PS y maldice; si no, sube Ataque y Defensa y baja Velocidad.',outrage:'Ataca 2–3 turnos seguidos y después confunde al usuario.',petaldance:'Ataca 2–3 turnos seguidos y después confunde al usuario.',futuresight:'Golpea dos turnos después de usar el movimiento.',focuspunch:'Falla si el usuario recibe daño directo antes de atacar.',stickyweb:'Baja la Velocidad de los rivales terrestres al entrar.',destinybond:'Si el rival debilita al usuario con un ataque, también cae.',dragontail:'Fuerza al rival a cambiar de Pokémon.',roar:'Fuerza al rival a cambiar de Pokémon.',whirlwind:'Fuerza al rival a cambiar de Pokémon.',lastresort:'Solo funciona tras usar todos los demás movimientos del usuario.',retaliate:'Duplica la potencia si un aliado se debilitó el turno anterior.',aerialace:'No comprueba la precisión.',shadowpunch:'No comprueba la precisión.',aurasphere:'No comprueba la precisión.',yawn:'Duerme al rival al final del turno siguiente.',bugbite:'Roba y consume la baya del rival.',magmastorm:'Atrapa al rival y le resta PS durante 4–5 turnos.',trickroom:'Durante 5 turnos los Pokémon más lentos actúan antes, dentro de la misma prioridad.',clearsmog:'Elimina los cambios de estadísticas del rival.',recycle:'Recupera el último objeto consumido por el usuario.',magnetrise:'Da inmunidad a Tierra durante 5 turnos.',earthquake:'Golpea con el doble de daño a un objetivo que esté bajo tierra por Excavar.',surf:'Golpea con el doble de daño a un objetivo sumergido por Buceo.',refresh:'Cura la quemadura, el envenenamiento y la parálisis del usuario.',endeavor:'Reduce los PS del rival hasta igualarlos con los del usuario, si son mayores.',tailwind:'Duplica la Velocidad del equipo durante 4 turnos.',weatherball:'Duplica su potencia y cambia de tipo cuando hay clima.',reversal:'A mayor daño recibido por el usuario, mayor potencia.',psystrike:'Calcula el daño usando Ataque Especial contra Defensa física.',safeguard:'Protege al equipo de alteraciones de estado durante 5 turnos.',infestation:'Atrapa al rival y le resta PS durante 4–5 turnos.',foresight:'Permite que Normal y Lucha golpeen a Fantasma e ignora sus cambios de evasión.',aquaring:'Recupera 1/16 de los PS máximos al final de cada turno.',hail:'Invoca granizo durante 5 turnos.',sheercold:'Debilita de un golpe si acierta; falla contra rivales de nivel superior.',frostbreath:'Siempre produce un golpe crítico si acierta y nada lo impide.',attract:'Enamora a un rival de género opuesto.',naturalgift:'Consume la baya del usuario; su tipo y potencia dependen de la baya.',copycat:'Repite el último movimiento utilizado si es posible.',psychoshift:'Transfiere el problema de estado del usuario al objetivo.',sacredsword:'Ignora las modificaciones de Defensa y Evasión del rival.',hyperspacehole:'Atraviesa Protección y movimientos similares.',hyperspacefury:'Atraviesa Protección y movimientos similares y baja la Defensa del usuario.'};
 const out=[],st={atk:'Ataque',def:'Defensa',spa:'Ataque Especial',spd:'Defensa Especial',spe:'Velocidad',accuracy:'Precisión',evasion:'Evasión'},statuses={brn:'quemar',par:'paralizar',frz:'congelar',psn:'envenenar',tox:'intoxicar',slp:'dormir'},volatile={flinch:'hacer retroceder',confusion:'confundir'};
 const upper=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const fraction=x=>Math.round(x[0]/x[1]*100);
 function boostText(boosts,own){
  const entries=Object.entries(boosts||{}).filter(([,v])=>v);
  const groups=new Map();
  const articles={Ataque:'el ',Defensa:'la ',Velocidad:'la ',Precisión:'la ',Evasión:'la ','Ataque Especial':'el ','Defensa Especial':'la '};
  for(const [k,v] of entries){if(!groups.has(v))groups.set(v,[]);groups.get(v).push(st[k]||k)}
  return [...groups].map(([v,names])=>(v>0?'subir ':'bajar ')+Math.abs(v)+(Math.abs(v)===1?' nivel ':' niveles ')+names.map(n=>(articles[n]||'')+n).join(', ')+(own?' del usuario':' del rival')).join(' y ');
 }
 function effectText(sec,own=false){
  const parts=[];
  if(sec.status&&statuses[sec.status])parts.push(statuses[sec.status]+' al '+(own?'usuario':'rival'));
  if(sec.volatileStatus&&volatile[sec.volatileStatus])parts.push(volatile[sec.volatileStatus]+' al '+(own?'usuario':'rival'));
  if(sec.boosts){const text=boostText(sec.boosts,own);if(text)parts.push(text)}
  if(sec.self){const text=effectText(sec.self,true);if(text)parts.push(text)}
  return parts.join(' y ');
 }
 if(custom[m.id])out.push(custom[m.id]);
 else{
  if(m.category==='Status'){
   if(m.status&&statuses[m.status])out.push(upper(statuses[m.status])+' al rival.');
   if(m.volatileStatus&&volatile[m.volatileStatus])out.push(upper(volatile[m.volatileStatus])+' al rival.');
  }
  if(m.heal)out.push('Recupera '+fraction(m.heal)+'% de los PS máximos.');
  if(m.selfSwitch)out.push('Ataca y permite cambiar de Pokémon.');
  if(m.boosts){const t=boostText(m.boosts,m.target==='self');if(t)out.push(upper(t)+'.')}
 }
 if(m.priority>0)out.push('Prioridad +'+m.priority+'.');
 if(m.recoil)out.push('Retroceso: '+fraction(m.recoil)+'% del daño infligido.');
 if(m.drain)out.push('Recupera PS: '+fraction(m.drain)+'% del daño infligido.');
 if(m.multihit)out.push('Golpea '+(Array.isArray(m.multihit)?m.multihit.join('–'):m.multihit)+' veces.');
 if(m.self?.boosts){const t=boostText(m.self.boosts,true);if(t)out.push(upper(t)+'.')}
 if(m.selfdestruct)out.push('El usuario se debilita.');
 if(m.critRatio>1)out.push('Mayor probabilidad de golpe crítico.');
 if(m.flags?.recharge)out.push('Requiere recarga el próximo turno.');
 if(m.flags?.charge)out.push('Normalmente necesita un turno de carga.');
 const secondary=m.secondaries?.length?m.secondaries:m.secondary?[m.secondary]:[];
 for(const sec of secondary){
  const effect=m.id==='triattack'?'quemar, paralizar o congelar al rival':m.id==='secretpower'?'provocar el efecto del terreno':effectText(sec);
  if(effect)out.push((sec.chance??100)+'% de '+effect+'.');
 }
 if(!out.length)out.push(m.category==='Status'?'Movimiento de apoyo o de estado.':'Sin efecto secundario adicional.');
 return out.join(' ');
}
