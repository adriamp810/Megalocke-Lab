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
 const custom={toxic:'Intoxica al rival; el daño aumenta cada turno.',leechseed:'Drena PS del rival cada turno y te cura.',recover:'Recupera la mitad de tus PS.',roost:'Recupera PS y pierde temporalmente el tipo Volador.',synthesis:'Recupera PS según el clima.',protect:'Bloquea los ataques de este turno.',spikes:'Coloca púas que dañan al rival al entrar.',stealthrock:'Coloca rocas que dañan al rival al entrar.',toxicspikes:'Coloca púas que envenenan al rival.',reflect:'Reduce el daño de ataques físicos.',lightscreen:'Reduce el daño de ataques especiales.',substitute:'Crea un sustituto usando parte de tus PS.',willowisp:'Quema al rival.',thunderwave:'Paraliza al rival.',sleeppowder:'Duerme al rival.',hypnosis:'Duerme al rival.',focusenergy:'Aumenta la probabilidad de golpe crítico.',dragondance:'Aumenta Ataque y Velocidad.',swordsdance:'Aumenta mucho el Ataque.',calmmind:'Aumenta Ataque Especial y Defensa Especial.',nastyplot:'Aumenta mucho el Ataque Especial.',uturn:'Ataca y cambia de Pokémon.',voltswitch:'Ataca y cambia de Pokémon.',batonpass:'Cambia conservando los cambios de estadísticas.',rapidspin:'Elimina trampas de tu lado.',defog:'Elimina obstáculos y pantallas.',taunt:'Impide usar movimientos de estado.',rest:'Recupera los PS por completo y duerme al usuario.',transform:'Copia al rival.',struggle:'Ataca cuando no quedan PP; recibe retroceso.',knockoff:'Quita el objeto del rival; hace un 50% más de daño si puede quitárselo.',thief:'Roba el objeto del rival si el usuario no lleva ninguno.',covet:'Roba el objeto del rival si el usuario no lleva ninguno.',trick:'Intercambia los objetos de ambos Pokémon.',switcheroo:'Intercambia los objetos de ambos Pokémon.',incinerate:'Destruye bayas y gemas del objetivo.',fakeout:'Solo funciona en el primer turno tras entrar.',secretpower:'El efecto depende del terreno.',freezedry:'Es supereficaz contra Agua.',scald:'Descongela al objetivo.'};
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
 if(!out.length)out.push(m.category==='Status'?'Movimiento de apoyo o de estado.':m.flags?.contact?'Ataque de contacto.':'Ataque a distancia.');
 return out.join(' ');
}
