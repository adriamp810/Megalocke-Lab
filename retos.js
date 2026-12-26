import {spriteSources,eventRows,condition,hpColor,moveDescription,movePresentation,gameName} from './retro-visual.js?build=expert1';
import {nombres} from './maximo-es.js?build=maximo1';
import {LEVEL,PLAYER_LEVEL,catalog,newBattle,getSeed,choices,advance,battleResult,randomTeam,enableTrainerBag,trainerBagRemaining} from './maximo-engine.js?build=expert2';

const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const translate=(cat,x)=>{let key=id(x);if(cat==='moves'&&/^(return|frustration)\d+$/.test(key))key=key.replace(/\d+$/,'');if(cat==='moves'&&key.startsWith('hiddenpower')&&key!=='hiddenpower'){let type=Object.keys(typeEs).find(t=>id(t)===key.slice(11));if(type)return 'Poder Oculto ('+typeEs[type]+')'}return nombres[cat][key]||x;};
// A single formatter for the combat narration and its history.
export function itemMessage(a){
 const t=a[1],who=String(a[2]||'').replace(/^p[12][a-z]?: /,''),item=translate('items',a[3]||''),from=a.find(x=>x.startsWith('[from] '))?.slice(7)||'',source=a.find(x=>x.startsWith('[of] '))?.slice(5).replace(/^p[12][a-z]?: /,'')||'',move=a.find(x=>x.startsWith('[move] '))?.slice(7)||'';
 if(t==='-enditem'){
  if(from==='move: Knock Off')return who+' perdió el objeto '+item+' por '+translate('moves','Knock Off')+'.';
  if(id(a[3])==='airballoon')return '¡Explotó el '+item+' de '+who+'!';
  if(from==='move: Incinerate')return '¡'+item+' de '+who+' se quemó!';
  if(from==='stealeat')return (source||'El rival')+' se comió la '+item+' de '+who+(move?' con '+translate('moves',move):'')+'.';
  // The receiving event names both Pokémon for theft, so do not narrate it twice.
  if(from==='move: Thief'||from==='move: Covet')return '';
  if(from==='move: Trick'||from==='move: Switcheroo')return who+' perdió el objeto '+item+'.';
  if(a.includes('[eat]'))return who+' consumió '+item+'.';
  if(from.startsWith('move: '))return who+' perdió el objeto '+item+' por '+translate('moves',from.slice(6))+'.';
  if(a.includes('[silent]'))return '';
  return who+' usó '+item+'.';
 }
 if(t==='-item'){
  if(from==='move: Thief'||from==='move: Covet'||from==='ability: Magician'||from==='ability: Pickpocket')return who+' robó '+item+(source?' a '+source:'')+'.';
  if(from==='move: Trick'||from==='move: Switcheroo')return who+' recibió '+item+' por '+translate('moves',from.slice(6))+'.';
  if(from==='move: Recycle'||from==='ability: Harvest'||from==='ability: Pickup')return who+' recuperó '+item+'.';
  if(from==='move: Bestow')return who+' recibió '+item+(source?' de '+source:'')+'.';
  if(from==='ability: Frisk')return (source||'El rival')+' descubrió que '+who+' lleva '+item+'.';
  if(a.includes('[silent]'))return '';
  return who+' tiene '+item+'.';
 }
 return '';
}
const typeEs={Normal:'Normal',Fire:'Fuego',Water:'Agua',Electric:'Eléctrico',Grass:'Planta',Ice:'Hielo',Fighting:'Lucha',Poison:'Veneno',Ground:'Tierra',Flying:'Volador',Psychic:'Psíquico',Bug:'Bicho',Rock:'Roca',Ghost:'Fantasma',Dragon:'Dragón',Dark:'Siniestro',Steel:'Acero',Fairy:'Hada'};
const colors={Normal:'#a8a398',Fire:'#ed744b',Water:'#5a97f5',Electric:'#e8c446',Grass:'#68b465',Ice:'#72d5de',Fighting:'#d45b62',Poison:'#bd77cc',Ground:'#d5b16a',Flying:'#9aa9ef',Psychic:'#ef72a5',Bug:'#a8bf50',Rock:'#c3ae63',Ghost:'#9275c9',Dragon:'#8f83f0',Dark:'#74676a',Steel:'#9bb8c7',Fairy:'#ef9fc6'};
const statEs={brn:'Quemado',par:'Paralizado',slp:'Dormido',frz:'Congelado',psn:'Envenenado',tox:'Intoxicado',fnt:'Debilitado'};
const types=ts=>ts.map(t=>'<span class="mx-type" style="--type:'+colors[t]+'">'+e(typeEs[t]||t)+'</span>').join('');
import {CHAMPIONS,BY_ID,LEGACY_BY_ID,dayKey,weekKey,dailySeed,POINTS,seasonByNumber,seasonForDate} from './champions.js?build=level75';
import {cleanChallenges,gameAt,dayPoints,rankData,startAttempt,saveAction,completeAttempt,zeroPoints,seasonPoints} from './challenge-state.js?build=level75';
const humanDate=()=>new Intl.DateTimeFormat('es-ES',{dateStyle:'long',timeZone:'Europe/Madrid'}).format(new Date(dayKey()+'T12:00:00Z'));
const assets='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';

const description=m=>{const desc=moveDescription(m);return desc==='Sin efecto secundario adicional.'||desc==='Movimiento de apoyo o de estado.'?'':desc};
const moveNote=m=>{const desc=description(m);return desc?'<small>'+e(desc)+'</small>':''};
const setName=x=>e(translate('moves',x));
const setInfo=s=>'<div class="mx-set-details"><b>'+e(translate('abilities',s.ability))+' · '+e(translate('items',s.item))+'</b><span>'+s.moves.map(setName).join(' · ')+'</span></div>';
const icon=(name,num,cls='')=>'<div class="mx-art '+cls+'"><span class="mx-fallback">'+e(name.slice(0,2).toUpperCase())+'</span><img src="'+assets+Number(num)+'.png" alt="'+e(name)+'" width="160" height="160" loading="lazy" decoding="async" onerror="this.hidden=true"></div>';
let enginePromise=null;
export async function loadEngine(){
 if(!enginePromise)enginePromise=(async()=>{
   try{const response=await fetch('./maximo-sim.gz?build=maximo1');if(!response.ok||!response.body)throw Error('Motor no disponible');
     const blob=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).blob();
     const url=URL.createObjectURL(new Blob([blob],{type:'text/javascript'}));
     try{return await import(url)}finally{URL.revokeObjectURL(url)}
   }catch{return import('https://esm.sh/@pkmn/sim@0.11.3?bundle')}
 })().catch(err=>{enginePromise=null;throw err});
 return enginePromise;
}

const natureEs={Hardy:'Fuerte',Lonely:'Huraña',Brave:'Audaz',Adamant:'Firme',Naughty:'Pícara',Bold:'Osada',Docile:'Dócil',Relaxed:'Plácida',Impish:'Agitada',Lax:'Floja',Timid:'Miedosa',Hasty:'Activa',Serious:'Seria',Jolly:'Alegre',Naive:'Ingenua',Modest:'Modesta',Mild:'Afable',Quiet:'Mansa',Bashful:'Tímida',Rash:'Alocada',Calm:'Serena',Gentle:'Amable',Sassy:'Grosera',Careful:'Cauta',Quirky:'Rara'};
const scoreText=n=>n===1?'1 punto':n+' puntos';
const speciesNum={Pidgeot:18,Alakazam:65,Rhyperior:464,Venusaur:3,Gyarados:130,Arcanine:59,Aerodactyl:142,Charizard:6,Kingdra:230,Altaria:334,Salamence:373,Dragonite:149,Skarmory:227,Claydol:344,Aggron:306,Cradily:346,Carbink:703,Metagross:376,Spiritomb:442,Roserade:407,'Porygon-Z':474,Lucario:448,Gastrodon:423,Garchomp:445,Druddigon:621,Hydreigon:635,Excadrill:530,Flygon:330,Lapras:131,Haxorus:612,Hawlucha:701,Tyrantrum:697,Aurorus:699,Gourgeist:711,Goodra:706,Gardevoir:282};
const btn=(action,text,attr='',cls='ghost')=>'<button class="btn '+cls+'" data-mx="'+action+'" '+attr+'>'+text+'</button>';
export function mountRetos(root,ctx){
 let alive=true,sim=null,champ=null,battle=null,attempt=null,gameDay=dayKey(),loading=false,result=null,period='day',seasonSelection=null,scope='general',rank=[],rankMessage='',catalogOpen=false,query='',generation=0,rankStatus='',speed=Number(localStorage.getItem('lockelab-battle-speed')||1),selectedCommand='';if(![1,2,4].includes(speed))speed=1;
 const book=()=>cleanChallenges(ctx.get());
 const activeGame=()=>gameAt(book(),gameDay,champ.id);
 const live=()=>alive&&ctx.valid();
 const render=()=>{if(!live())return;if(battle&&!result)renderBattle();else if(champ)renderChampion();else renderLobby()};
 const notify=t=>{if(live())ctx.toast(t)};
 const dateShort=day=>new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
 const seasonDates=s=>dateShort(s.startDay)+' – '+dateShort(s.endDay)+' · 14:00 h (Madrid)';
 const selectedSeason=()=>{const current=seasonForDate();return current?seasonByNumber(Math.min(current.number,seasonSelection??current.number)):null};
 function countdownText(){
  const now=new Date(),current=seasonForDate(now),next=current?.end||seasonByNumber(1).start,total=Math.max(0,Math.ceil((next-now)/1000));
  const days=Math.floor(total/86400),hours=Math.floor(total%86400/3600),mins=Math.floor(total%3600/60),secs=total%60;
  return (current?'Termina en ':'Comienza en ')+days+' d '+String(hours).padStart(2,'0')+' h '+String(mins).padStart(2,'0')+' m '+String(secs).padStart(2,'0')+' s';
 }
 function seasonBanner(){
  const current=seasonForDate(),s=current||seasonByNumber(1);
  return '<section class="mx-panel mx-season"><div><div class="mx-kicker">'+(current?'TEMPORADA EN CURSO':'PRÓXIMAMENTE')+'</div><h2>Temporada '+s.number+'</h2><p class="mini">'+e(seasonDates(s))+'</p></div><b id="mx-season-countdown" class="mx-season-countdown">'+e(countdownText())+'</b></section>';
 }
 function rankHTML(){let current=rankStatus?'<p class="mx-notice">'+e(rankStatus)+'</p>':'';
 let chosen=selectedSeason(),activeSeason=seasonForDate(),scores=period==='day'?dayPoints(book(),dayKey()):period==='week'?book().weeks[weekKey()]||zeroPoints():period==='season'?seasonPoints(book(),chosen):book().total;
 const seasonNav=period==='season'&&chosen?'<div class="mx-season-nav">'+btn('season-prev','←','aria-label="Temporada anterior" '+(chosen.number<=1?'disabled':''),'ghost')+'<div><b>Temporada '+chosen.number+(chosen.number===activeSeason.number?' · Actual':' · Finalizada')+'</b><small>'+e(seasonDates(chosen))+'</small></div>'+btn('season-next','→','aria-label="Temporada siguiente" '+(chosen.number>=activeSeason.number?'disabled':''),'ghost')+'</div>':'';
 const prelaunch=period==='season'&&!chosen;
 return '<section class="mx-panel mx-ranking" id="mx-ranking"><div class="mx-head"><div><div class="mx-kicker">28 CLASIFICACIONES</div><h2>Ranking mundial</h2></div><b class="mx-my-score">Tú: '+(scores[scope]||0)+' pts</b></div><div class="mx-tabs" role="group" aria-label="Periodo">'+[['day','Diaria'],['week','Semanal'],['season','Temporada'],['all','Histórica']].map(([v,n])=>btn('period',n,'data-value="'+v+'"',period===v?'selected':'ghost')).join('')+'</div>'+seasonNav+'<div class="mx-tabs mx-scopes" role="group" aria-label="Región">'+[['general','General'],...CHAMPIONS.map(c=>[c.id,c.region])].map(([v,n])=>btn('scope',n,'data-value="'+v+'"',scope===v?'selected':'ghost')).join('')+'</div>'+current+(prelaunch?'<p class="mx-notice">La temporada 1 empieza el 1 de enero de 2027 a las 14:00 (hora de Madrid). A partir de entonces, tus puntos contarán también para la clasificación de temporada.</p>':(rankMessage?'<p class="mx-notice">'+e(rankMessage)+'</p>':'')+(rank.length?'<ol class="mx-table">'+rank.map((r,i)=>'<li><span class="mx-rank">'+(rank.findIndex(x=>x.points===r.points)+1)+'</span><b>'+e(r.nickname)+'</b><strong>'+r.points+' pts</strong></li>').join('')+'</ol>':!rankMessage?'<p class="mini">Todavía no hay puntuaciones para esta clasificación.</p>':''))+'<p class="mini">Clasificación amistosa. Los resultados se registran desde el navegador; no se verifican en un servidor de combate.</p></section>';
 }
 function renderLobby(){const d=dayKey(),h=book(),points=dayPoints(h,d);root.innerHTML='<div class="mx"><section class="mx-hero"><div class="mx-hero-copy"><div class="mx-kicker">LOCKELAB · LIGA DE CAMPEONES</div><h1>RETOS <span>DIARIOS</span></h1><p>Seis campeones. Seis equipos sorpresa. Tres oportunidades por región.</p><div class="mx-badges"><span>TÚ NV. 75 · CAMPEÓN NV. 80</span><span>6 VS 6</span><span>IA SUPREMA</span><span>SIN MEGAS</span></div></div><div class="mx-emblem" aria-hidden="true">♛<span>LIGA</span></div></section><div class="mx-stats"><div><b>'+points.general+'/30</b><span>Puntos de hoy</span></div><div><b>'+(h.weeks[weekKey()]?.general||0)+'</b><span>Esta semana</span></div><div><b>'+seasonPoints(h,seasonForDate()).general+'</b><span>Temporada</span></div><div><b>'+h.total.general+'</b><span>Histórico</span></div></div>'+seasonBanner()+'<section class="mx-panel mx-start"><div><h2>Juegas como '+e(ctx.username())+'</h2><p class="mini">Tu nombre de usuario aparece en la clasificación; nunca tu correo ni tus partidas Locke.</p></div><div class="mx-points-rule"><b>Victoria al 1.º <span>5 pts</span></b><b>Victoria al 2.º <span>3 pts</span></b><b>Victoria al 3.º <span>2 pts</span></b><b>3 derrotas completas <span>1 pt</span></b><small class="mini">Si abandonas un combate no optas al punto de consolación.</small></div></section><div class="mx-head"><div><div class="mx-kicker">'+e(humanDate())+'</div><h2>Elige tu campeón</h2></div><span class="mini">Reinicio: 14:00 hora de Madrid</span></div><div class="mx-champion-grid">'+CHAMPIONS.map(c=>{const g=gameAt(h,d,c.id);return '<button class="mx-champion-card" style="--champ:'+c.color+'" data-mx="champ" data-id="'+c.id+'"><div class="mx-champion-top"><span>'+c.region.toUpperCase()+'</span><span>'+c.accent+'</span></div><div class="mx-champion-art"><img class="mx-champion-portrait" src="portraits/'+e(c.id)+'.webp?build=champ1" alt="'+e(c.name)+'" width="180" height="180" decoding="async"></div><h3>Reto '+e(c.name)+'</h3><span class="mx-champion-info">'+(g.won?'✓ Superado · '+scoreText(g.points):g.active?'Combate en curso · intento '+g.attempts:g.attempts>=3?'Intentos agotados · '+scoreText(g.points):(3-g.attempts)+'/3 intentos disponibles')+'</span><span class="mx-champion-button">'+(g.won||g.attempts>=3&&!g.active?'Ver resultado':g.active?'Continuar':'Entrar al reto')+' →</span></button>'}).join('')+'</div>'+rankHTML()+'<section class="mx-panel"><div class="mx-head"><div><div class="mx-kicker">POKÉDEX DEL RETO</div><h2>386 especies · 772 sets</h2></div>'+btn('catalog',catalogOpen?'Ocultar':'Explorar')+'</div>'+(catalogOpen?'<input id="mx-search" placeholder="Busca un Pokémon…" value="'+e(query)+'"><div id="mx-catalog-results"></div>':'<p class="mini">Dos versiones legales por especie, de las generaciones I a VI. Incluye legendarios y los dos Pokémon con Mineral Evolutivo: Dusclops y Vigoroth.</p>')+'</section><p class="mx-foot">Proyecto fan no oficial. Combates de sexta generación gracias a <a href="https://github.com/pkmn/ps" target="_blank" rel="noopener noreferrer">@pkmn/sim</a> (MIT). Inspirado en el concepto de <a href="https://renclot.github.io/reto-cintia/" target="_blank" rel="noopener noreferrer">Reto Cintia</a>.</p></div>';if(catalogOpen)renderCatalog();}
 function renderCatalog(){const el=root.querySelector('#mx-catalog-results');if(!el)return;const list=catalog().filter(s=>s.name.toLowerCase().includes(query.toLowerCase()));el.innerHTML='<p class="mini">'+list.length+' especies'+(list.length>30?' · Se muestran las primeras 30':'')+'</p><div class="mx-catalog-grid">'+list.slice(0,30).map(s=>'<article><h3>'+e(s.name)+'</h3>'+s.sets.map((x,i)=>'<div class="mx-variant"><span>VERSIÓN '+(i+1)+'</span>'+setInfo(x)+'<small>Naturaleza: '+e(natureEs[x.nature]||x.nature)+'</small></div>').join('')+'</article>').join('')+'</div>'}
 function renderChampion(){const h=book(),g=activeGame(),available=3-g.attempts;
 root.innerHTML='<div class="mx" style="--champ:'+champ.color+'"><div class="mx-head">'+btn('lobby','← Todos los retos')+'<span class="mini">'+e(champ.region)+' · '+e(gameDay)+'</span></div><section class="mx-hero"><div class="mx-hero-copy"><div class="mx-kicker">'+e(champ.region.toUpperCase())+' · LIGA POKÉMON</div><h1>RETO <span>'+e(champ.name.toUpperCase())+'</span></h1><p>El equipo que te toque será el mismo que el de todos los jugadores de hoy contra este campeón. No se revela hasta empezar.</p><div class="mx-badges"><span>TÚ NV. 75 · CAMPEÓN NV. 80</span><span>IA SUPREMA</span><span>'+g.attempts+'/3 INTENTOS</span></div></div><div class="mx-emblem mx-champ-emblem"><img src="portraits/'+e(champ.id)+'.webp?build=champ1" alt="'+e(champ.name)+'" width="180" height="180"><span>'+e(champ.region)+'</span></div></section>'+
 (result?'<section class="mx-result '+(result.won?'victory':'defeat')+'"><div class="mx-kicker">RESULTADO DEL COMBATE</div><h2>'+(result.won?'¡Has derrotado a '+e(champ.name)+'!':result.forfeit?'Te has rendido':'Fin del combate')+'</h2><p>'+result.defeated+'/6 derrotados · '+result.remaining+' supervivientes · '+result.turns+' turnos · '+scoreText(result.points)+'</p>'+btn('share','Copiar resultado')+'</section>':'')+
 '<section class="mx-panel mx-start"><div><h2>'+(loading?'Preparando combate…':g.won?'¡Reto completado!':g.active?'Tienes un combate en curso':available?'Siguiente intento':'Intentos agotados')+'</h2><p>'+(g.won?'Has ganado '+scoreText(g.points)+'. Vuelve mañana para otro equipo.':available||g.active?'Máximo tres combates diarios. Si ganas, el reto queda cerrado hasta mañana.':'Has obtenido '+scoreText(g.points)+'. Mañana tendrás tres nuevas oportunidades.')+'</p>'+'</div><div class="mx-start-actions">'+(!g.won&&(available>0||g.active)?btn(g.active?'resume':'start',loading?'Cargando…':g.active?'Continuar combate':'⚔ A por '+e(champ.name),' '+(loading?'disabled':''),'primary mx-play'):'')+'<b>'+scoreText(g.points)+'</b></div></section>'+
 '<section class="mx-panel"><h2>Mis intentos de hoy</h2>'+(g.results.length?'<ul class="mx-history">'+g.results.map(r=>'<li><b>Intento '+r.attempt+' · '+(r.won?'Victoria':r.forfeit?'Abandono':'Derrota')+'</b><span>'+r.defeated+'/6 · '+r.turns+' turnos</span><small>'+scoreText(r.points)+'</small></li>').join('')+'</ul>':'<p class="mini">Todavía no has terminado ningún intento.</p>')+'</section></div>';
 }
 function hp(p,exact){let pc=p.fainted?0:Math.min(100,Math.max(1,Math.round(p.hp/p.maxhp*100)));return '<div class="mx-hp"><div class="mx-hp-track"><i style="width:'+pc+'%;background:'+(pc>50?'#34d399':pc>20?'#fbbf24':'#f87171')+'"></i></div><span>'+(exact?p.hp+'/'+p.maxhp+' PS · ':'')+pc+'%</span></div>'}
 function status(p){return p.status?'<span class="mx-status" data-status="'+e(p.status)+'">'+e(statEs[p.status]||p.status)+'</span>':''}
 function retroSprite(p,back=false,small=false){const a=spriteSources(p,champ.id,back,small);return '<img class="retro-img" src="'+e(a.src)+'" data-fallback="'+e(a.fallback)+'" data-showdown="'+e(a.showdown)+'" data-mirror="'+e(a.mirror)+'" data-art="'+e(a.art)+'" alt="'+e(p.species.name)+'" width="96" height="96" decoding="async" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.fallback}else if(this.dataset.tried==1){this.dataset.tried=2;this.src=this.dataset.showdown}else if(this.dataset.tried==2){this.dataset.tried=3;this.src=this.dataset.mirror}else if(this.dataset.tried==3){this.dataset.tried=4;this.src=this.dataset.art}else{this.hidden=true}">'}
 function boostTags(p){const names={atk:'AT',def:'DF',spa:'A.E.',spd:'D.E.',spe:'VEL',accuracy:'PREC',evasion:'EVAS'};return Object.entries(p.boosts||{}).filter(([k,v])=>v).map(([k,v])=>'<span class="retro-boost '+(v>0?'up':'down')+'" data-stat="'+e(k)+'" data-value="'+v+'">'+names[k]+' '+(v>0?'↑':'↓')+Math.abs(v)+'</span>').join('')}
 function retroHealth(p,own){const pc=p.fainted?0:p.hp/p.maxhp*100;return '<div class="retro-health" data-current="'+p.hp+'" data-max="'+p.maxhp+'" data-own="'+(own?'1':'0')+'"><div class="retro-hp-line"><b>PS</b><div class="retro-bar"><i style="width:'+pc+'%;background:'+hpColor(pc)+'"></i></div></div><div class="retro-life">'+(own?p.hp+'/'+p.maxhp:Math.round(pc)+'%')+'</div></div>'}
 function natureBadge(p){
  const n=sim.Dex.forGen(6).natures.get(p?.set?.nature||p?.nature||'Serious'),title=natureEs[n.name]||n.name||'Neutra',labels={atk:'atq',def:'def',spa:'atq.esp',spd:'def.esp',spe:'vel'};
  if(!n.plus||!n.minus||n.plus===n.minus)return '<span class="retro-nature" title="'+e(title)+'" aria-label="Naturaleza neutra">Neutra</span>';
  return '<span class="retro-nature" title="'+e(title)+'" aria-label="Naturaleza '+e(title)+'"><b class="nature-minus">−'+e(labels[n.minus]||n.minus)+'</b><i>/</i><b class="nature-plus">+'+e(labels[n.plus]||n.plus)+'</b></span>';
 }
 function mon(p,side){if(!p)return '';let own=side==='player';return '<div class="retro-mon '+side+'" data-side="'+(own?'p1':'p2')+'"><div class="retro-sprite '+(p.fainted?'fainted':'')+'">'+retroSprite(p,own)+'<i class="retro-impact" aria-hidden="true"></i></div><div class="retro-hud"><div class="retro-name"><strong>'+e(p.species.name.toUpperCase())+'</strong><span>Nv.'+p.level+'</span></div>'+retroHealth(p,own)+'<div class="retro-tags">'+types(p.getTypes())+status(p)+boostTags(p)+(own?natureBadge(p):'')+'</div></div></div>'}
 function balls(side){return '<div class="mx-balls" aria-label="'+side.pokemonLeft+' Pokémon restantes">'+side.pokemon.map(p=>'<span class="'+(p.fainted?'faint':p.isActive?'active':'')+'"></span>').join('')+'</div>'}
 function seenEnemy(){const seen=[];for(const a of eventRows(battle.log)){if((a[1]==='switch'||a[1]==='drag')&&String(a[2]).startsWith('p2')){const name=whoOf(a[2]);if(!seen.some(x=>x.name===name)){const spec=sim.Dex.forGen(6).species.get(String(a[3]).split(',')[0]);seen.push({name,spec})}}}
 return '<div class="retro-seen" aria-label="Pokémon del rival que han aparecido">'+seen.map(x=>{const mon=battle.p2.pokemon.find(p=>p.name===x.name);const sprite=spriteSources({species:x.spec},champ.id,false,true);return '<img class="'+(mon?.fainted?'faint':'')+'" src="'+e(sprite.src)+'" alt="'+e(x.name)+'" width="18" height="18" onerror="this.hidden=true">'}).join('')+'<i aria-hidden="true"></i>'.repeat(Math.max(0,6-seen.length))+'</div>'}
 function teamCards(side,legal,inspect=false){return '<div class="retro-team '+(inspect?'retro-team-inspect':'')+'">'+side.pokemon.map((p,i)=>{const a=legal.find(a=>a.command==='switch '+(i+1)),pc=p.fainted?0:p.hp/p.maxhp*100,disabled=!inspect&&(!a||loading||p.fainted||p.isActive);return '<button type="button" class="retro-teamcard retro-teaminfo '+(p.isActive?'active ':'')+(p.fainted?'faint':'')+'" '+(inspect?'data-mx="stats" data-slot="'+i+'"':'data-command="switch '+(i+1)+'"')+' aria-label="'+(inspect?'Estadísticas de ':'Cambiar a ')+e(p.species.name)+'" '+(disabled?'disabled':'')+'>'+retroSprite(p,false,true)+'<span class="retro-mini-hp"><i style="width:'+pc+'%;background:'+hpColor(pc)+'"></i></span><b>'+e(p.species.name)+'</b><small>'+(p.fainted?'KO':p.isActive?'Activo':inspect?'Ver ficha':a?'Cambiar':'No disponible')+'</small></button>'}).join('')+'</div>'}
 const statNames={atk:'Ataque',def:'Defensa',spa:'Ataque Especial',spd:'Defensa Especial',spe:'Velocidad',accuracy:'Precisión',evasion:'Evasión'};
 function statChange(a){const who=whoOf(a[2]),n=Number(a[4])||1,up=a[1]==='-boost';return '¡'+who+': '+(statNames[a[3]]||a[3])+' '+(up?'↑':'↓')+n+'!'}
 function statusText(name,code){return '¡'+name+' '+({brn:'se quemó',par:'quedó paralizado',slp:'se durmió',frz:'se congeló',psn:'fue envenenado',tox:'fue gravemente envenenado'}[code]||('sufre '+(statEs[code]||code)))+'!'}
 function logLines(b){const out=[];let last='';for(const a of eventRows(b.log)){const t=a[1],who=(a[2]||'').replace(/^p[12][a-z]?: /,'');let text='';
 if(t==='turn')text='TURNO '+a[2];else if(t==='move')text=who+' usó '+translate('moves',a[3])+'.';else if(t==='faint')text=who+' se debilitó.';else if(t==='switch'||t==='drag')text=(a[2].startsWith('p1')?'Tú':champ.name)+' envió a '+who+'.';else if(t==='-supereffective')text='¡Es supereficaz!';else if(t==='-resisted')text='No es muy eficaz…';else if(t==='-immune')text='No afecta a '+who+'.';else if(t==='-crit')text='¡Golpe crítico!';else if(t==='-miss')text=who+' falló el ataque.';else if(t==='-status')text=statusText(who,a[3]);else if(t==='-boost')text=statChange(a);else if(t==='-unboost')text=statChange(a);else if(t==='traineritem')text=champ.name+' usó Restaurar Todo.';else if(t==='-heal')text=who+' recuperó PS.';else if(t==='-fail')text='El movimiento falló.';else if(t==='cant')text=who+' no pudo moverse.';else if(t==='-sidestart')text='Se activó '+translate('moves',(a[3]||'').replace('move: ',''))+'.';else if(t==='-ability')text=who+': '+translate('abilities',a[3])+'.';else if(t==='-enditem'||t==='-item')text=itemMessage(a);else if(t==='-damage')text=who+' pierde PS.';
 if(text&&text!==last){out.push(text);last=text;}}return out.slice(-32).reverse()}
 function renderBattle(){if(!battle)return;const p=battle.p1.active[0],r=battle.p2.active[0],legal=choices(battle.p1),req=battle.p1.activeRequest,forced=req?.forceSwitch;
 root.innerHTML='<div class="mx mx-battle retro-battle" style="--champ:'+champ.color+'"><div class="retro-top">'+btn('pause','← Salir',' '+(loading?'disabled':''),'ghost small')+'<div class="retro-count"><strong id="retro-ko">'+(6-battle.p2.pokemonLeft)+'/6</strong><span>derrotados<small>'+e(champ.name)+' · turno '+battle.turn+'</small></span></div><button class="retro-speed" data-mx="speed" aria-label="Velocidad de animación">×'+speed+'</button></div><section class="retro-console"><div class="retro-stage arena-'+champ.id+'" aria-label="Arena de '+e(gameName(champ.id))+'"><div class="retro-background-pattern"></div><div class="retro-platform enemy"></div><div class="retro-platform player"></div><div class="retro-balls">'+seenEnemy()+(trainerBagRemaining(battle)!==null?'<span id="retro-potions" class="retro-potions" data-left="'+trainerBagRemaining(battle)+'">Restaurar Todo ×'+trainerBagRemaining(battle)+'</span>':'')+'</div>'+mon(r,'enemy')+mon(p,'player')+'</div><div class="retro-message" role="status" aria-live="polite"><span id="retro-message">'+(loading?'Preparando jugada…':forced?'¡Elige otro Pokémon!':'¿Qué hará '+e(p.species.name.toUpperCase())+'?')+'</span><i aria-hidden="true">▼</i></div></section><div class="retro-controls"><div class="retro-move-heading">'+(forced?'CAMBIA DE POKÉMON':loading?'COMBATE EN CURSO':'ELIGE MOVIMIENTO')+'<span>Intento '+attempt.attempt+'/3</span></div><div class="retro-moves">'+(req?.active?.[0]?.moves||[]).map((m,i)=>{const info=movePresentation(sim.Dex.forGen(6),m,p),move=info.move,disabled=loading||m.disabled||forced;return '<button class="retro-move '+(selectedCommand==='move '+(i+1)?'selected':'')+'" data-command="move '+(i+1)+'" '+(disabled?'disabled':'')+' style="--move:'+colors[move.type]+'"><b>'+e(translate('moves',info.name))+'</b><div class="retro-move-badges"><span>'+e(typeEs[move.type]||move.type)+'</span><span class="retro-category">'+(move.category==='Physical'?'✷ Físico':move.category==='Special'?'◉ Especial':'◌ Estado')+'</span></div><strong>PP '+m.pp+'/'+m.maxpp+' · '+(info.powerLabel?info.powerLabel+' · ':'')+info.accuracy+'</strong>'+moveNote(move)+'</button>'}).join('')+'</div><div class="retro-move-heading">TU EQUIPO '+btn('view-team','Ver equipo',' '+(loading?'disabled':''),'ghost retro-view-team')+'</div>'+teamCards(battle.p1,legal)+'</div><details class="mx-panel mx-logs retro-logs"><summary>Registro del combate</summary><ol>'+logLines(battle).map(s=>'<li class="'+(s.startsWith('TURNO')?'turn':'')+'">'+e(s)+'</li>').join('')+'</ol></details><div class="retro-footer"><span>'+e(gameName(champ.id))+' · Tú Nv. '+p.level+' / Campeón Nv. '+r.level+'</span>'+btn('abandon','Rendirse',' '+(loading?'disabled':''),'ghost small')+'</div><dialog class="mx-dialog" id="mx-stats-dialog"></dialog></div>';
 }
 // Slower reading pace at ×1; ×2 is close to the previous normal speed.
 const tempo=()=>2.2/speed;
 const wait=ms=>new Promise(r=>setTimeout(r,Math.max(25,ms*tempo())));
 function msg(t,kind='normal'){const el=root.querySelector('#retro-message');if(el){el.textContent=t;el.parentElement.dataset.kind=kind}}
 // Every narrated event occupies the same reading slot. Visual effects run inside
 // that slot, rather than shortening it or delaying the next message.
 async function present(text,visual=()=>{},kind='normal'){
  if(!live())return;
  msg(text,kind);
  const slot=tempo();await Promise.all([new Promise(r=>setTimeout(r,920*slot)),Promise.resolve().then(()=>visual(slot))]);
 }
 function part(side){return root.querySelector('.retro-mon[data-side="'+side+'"]')}
 function sideOf(v){return String(v||'').startsWith('p1')?'p1':'p2'}
 function whoOf(v){return String(v||'').replace(/^p[12][a-z]?: /,'')}
 function hpAnimate(side,value,slot=tempo()){const el=part(side)?.querySelector('.retro-health');if(!el)return Promise.resolve();const start=Number(el.dataset.current),oldMax=Number(el.dataset.max),own=el.dataset.own==='1',end=condition(value,oldMax,start),bar=el.querySelector('.retro-bar i'),out=el.querySelector('.retro-life'),prior=oldMax?start/oldMax*100:0,dur=800*slot;
 return new Promise(resolve=>{let ts;function frame(t){if(!live()||!el.isConnected)return resolve();ts??=t;const f=Math.min(1,(t-ts)/dur),percent=prior+(end.percent-prior)*f,cur=Math.round(start+(end.current-start)*f);bar.style.width=percent+'%';bar.style.background=hpColor(percent);out.textContent=own?cur+'/'+end.max:Math.round(percent)+'%';if(f<1)requestAnimationFrame(frame);else{el.dataset.current=end.current;el.dataset.max=end.max;resolve()}}requestAnimationFrame(frame)})
 }
 function shake(side,cls){const sprite=part(side)?.querySelector('.retro-sprite');if(!sprite)return;const current=['attack','hit','heal','withdraw'];for(const c of current)sprite.classList.remove(c);void sprite.offsetWidth;sprite.style.setProperty('--anim-time',Math.round(380*tempo())+'ms');sprite.classList.add(cls);setTimeout(()=>sprite.classList.remove(cls),Math.round(390*tempo()));}
 async function switchDisplay(side,details,value,who){const el=part(side);if(!el)return;const sp=sim.Dex.forGen(6).species.get(String(details||'').split(',')[0].trim());if(!sp.exists)return;
 const known=battle[side]?.pokemon?.find(p=>p.name===who)||battle[side]?.pokemon?.find(p=>p.species.name===sp.name),lv=String(details||'').match(/(?:^|, )L(\d+)/)?.[1]||known?.level||(side==='p1'?PLAYER_LEVEL:LEVEL),own=side==='p1',conditionNow=condition(value);
 const newP={species:sp,level:lv,nature:known?.set?.nature,hp:conditionNow.current,maxhp:conditionNow.max,status:conditionNow.status,boosts:{},getTypes:()=>sp.types};
 el.outerHTML=mon(newP,own?'player':'enemy');await wait(300)
 }
 async function animateTurn(lines){const rows=eventRows(lines);let lastMove=null,ko=Number(root.querySelector('#retro-ko')?.textContent.split('/')[0]||0);
 for(const a of rows){if(!live())return;const t=a[1],side=sideOf(a[2]),who=whoOf(a[2]),name=who;
  if(t==='move'){lastMove=sim.Dex.forGen(6).moves.get(a[3]);await present('¡'+name+' usó '+translate('moves',a[3])+'!',()=>shake(side,'attack'),'attack')}
  else if(t==='-damage'||t==='-heal'){
   if(!part(side))continue;
   const source=a.find(x=>x.startsWith('[from] '))?.slice(7)||'',el=part(side)?.querySelector('.retro-health');
   if(!el)continue;
   const prior=Number(el.dataset.current),max=Number(el.dataset.max),end=condition(a[3],max,prior),delta=side==='p1'?Math.abs(end.current-prior):Math.abs(Math.round(end.percent)-Math.round(prior/max*100));
   if(end.current===prior&&end.max===max)continue;
   const amount=delta?(side==='p1'?delta+' PS':delta+'% de PS'):'PS';
   const message=t==='-heal'?name+' recuperó '+amount+'.':name+' perdió '+amount+(['psn','tox','brn'].includes(source)?' '+(source==='brn'?'por la quemadura':'por el veneno'):'')+'.';
   await present(message,slot=>{if(t==='-damage'){let sprite=part(side)?.querySelector('.retro-sprite');if(sprite)sprite.style.setProperty('--impact',colors[lastMove?.type]||'#fff');shake(side,'hit')}else shake(side,'heal');return hpAnimate(side,a[3],slot)},t==='-heal'?'heal':'damage')

  }
  else if(t==='faint'){await present('¡'+name+' se debilitó!',()=>{if(side==='p2'){ko++;const el=root.querySelector('#retro-ko');if(el)el.textContent=ko+'/6'}const sprite=part(side)?.querySelector('.retro-sprite');if(sprite){sprite.classList.add('withdraw');return wait(550).then(()=>sprite.classList.add('fainted'))}},'damage')}
  else if(t==='switch'||t==='drag'){await present((side==='p1'?'¡Adelante, ':champ.name+' envió a ')+name+'!',()=>switchDisplay(side,a[3],a[4],who))}
  else if(t==='-supereffective'||t==='-resisted'||t==='-crit'||t==='-immune'||t==='-miss'||t==='-fail'||t==='cant'){const messages={'-supereffective':'¡Es supereficaz!','-resisted':'No es muy eficaz…','-crit':'¡Golpe crítico!','-immune':'No afecta a '+name+'.','-miss':name+' falló el ataque.','-fail':'Pero falló.','cant':({par:name+' no puede moverse por la parálisis.',slp:name+' sigue dormido.',frz:name+' sigue congelado.',flinch:name+' retrocedió y no pudo atacar.'}[a[3]]||name+' no pudo moverse.')};await present(messages[t],undefined,t==='-crit'||t==='-supereffective'?'critical':'normal')}
  else if(t==='-status'){await present(statusText(name,a[3]),()=>{const tags=part(side)?.querySelector('.retro-tags');if(tags){tags.querySelector('.mx-status')?.remove();tags.insertAdjacentHTML('beforeend',status({status:a[3]}))}},a[3])}
  else if(t==='-curestatus'){await present(name+' se curó de su estado.',()=>part(side)?.querySelector('.mx-status')?.remove(),'heal')}
  else if(t==='traineritem'){await present(champ.name.toUpperCase()+' usó RESTAURAR TODO en '+whoOf(a[4]).toUpperCase()+'.',()=>{const count=root.querySelector('#retro-potions');if(count){count.dataset.left=String(Math.max(0,Number(count.dataset.left)-1));count.textContent='Restaurar Todo ×'+count.dataset.left}})}
  else if(t==='-boost'||t==='-unboost'){await present(statChange(a),()=>{const tags=part(side)?.querySelector('.retro-tags');if(tags){const k=a[3],prev=tags.querySelector('.retro-boost[data-stat="'+k+'"]'),amount=Number(a[4])||1,v=Math.max(-6,Math.min(6,(Number(prev?.dataset.value)||0)+(t==='-boost'?amount:-amount)));prev?.remove();if(v)tags.insertAdjacentHTML('beforeend',boostTags({boosts:{[k]:v}}))}},t==='-boost'?'heal':'damage')}
  else if(t==='-ability'){await present(name+': '+translate('abilities',a[3])+'.')}
  else if(t==='-item'||t==='-enditem'){const message=itemMessage(a);if(message)await present(message)}
 }
 }
 function showTeam(){
  if(!battle||loading)return;
  const dialog=root.querySelector('#mx-stats-dialog');if(!dialog)return;
  dialog.innerHTML='<div class="mx-head"><h2>Tu equipo</h2>'+btn('close-stats','Cerrar')+'</div><p class="mini">Elige un Pokémon para consultar su ficha. No cambiará el Pokémon activo.</p>'+teamCards(battle.p1,[],true);
  if(!dialog.open)dialog.showModal();
 }
 function showStats(slot){const p=battle?.p1.pokemon[slot],dialog=root.querySelector('#mx-stats-dialog');if(!p||!dialog)return;
 const s=p.storedStats,labels=[['hp','PS',p.maxhp],['atk','Ataque',s.atk],['def','Defensa',s.def],['spa','Ataque Especial',s.spa],['spd','Defensa Especial',s.spd],['spe','Velocidad',s.spe]];
 dialog.innerHTML='<div class="mx-head"><h2>'+e(p.species.name)+' · Nv. '+p.level+'</h2><div class="retro-dialog-actions">'+btn('view-team','← Equipo')+btn('close-stats','Cerrar')+'</div>'+'</div>'+types(p.getTypes())+hp(p,true)+status(p)+'<p class="mini">Habilidad: <b>'+e(translate('abilities',p.ability))+'</b> · Objeto: <b>'+e(translate('items',p.item||'Sin objeto'))+'</b></p><p class="mini">Naturaleza: '+e(natureEs[p.set.nature]||p.set.nature)+' '+natureBadge(p)+'</p><div class="mx-stat-list">'+labels.map(([k,n,v])=>'<div><span>'+n+'</span><b>'+v+(p.boosts[k]?' ('+(p.boosts[k]>0?'+':'')+p.boosts[k]+')':'')+'</b><i style="width:'+Math.min(100,v/450*100)+'%"></i></div>').join('')+'</div><h3>Movimientos</h3><div class="mx-stats-moves">'+p.moveSlots.map(m=>{let info=movePresentation(sim.Dex.forGen(6),m,p),d=info.move;return '<div><b>'+e(translate('moves',info.name))+'</b><small>'+e(typeEs[d.type])+' · '+m.pp+'/'+m.maxpp+' PP · '+(info.powerLabel?info.powerLabel+' · ':'')+'Prec. '+info.accuracy+'</small>'+moveNote(d)+'</div>'}).join('')+'</div>';
 if(!dialog.open)dialog.showModal();
 }
 async function start(resume=false){if(loading||!champ)return;if(!resume&&gameDay!==dayKey()){champ=null;result=null;render();notify('¡Ya están disponibles los retos nuevos!');return}loading=true;result=null;render();
 try{sim=await loadEngine();if(!live())return;const team=randomTeam(sim,dailySeed(gameDay,champ.id));
   if(resume){const g=activeGame();if(!g.active)throw Error('No hay combate pendiente.');attempt=g.active;const saved=attempt.battleConfig,playerTeam=saved?.playerTeam||randomTeam(sim,dailySeed(gameDay,champ.id),LEVEL),boss=saved?.championTeam?{...champ,team:saved.championTeam}:LEGACY_BY_ID[champ.id]||champ;battle=newBattle(sim,attempt.seed,playerTeam,boss,saved?.aiVersion||'legacy');const from=Number.isInteger(attempt.bagFrom)?attempt.bagFrom:attempt.actions.length;for(const [i,command] of attempt.actions.entries()){if(i===from)enableTrainerBag(battle);advance(sim,battle,command);if(battle.ended)break}if(from===attempt.actions.length)enableTrainerBag(battle);if(!Number.isInteger(attempt.bagFrom)){await ctx.mutate(d=>{const x=gameAt(d,gameDay,champ.id);if(x.active?.id===attempt.id)x.active.bagFrom=from});attempt=activeGame().active;}}
   else{const seed=getSeed(),battleConfig=JSON.parse(JSON.stringify({playerTeam:team,championTeam:champ.team,aiVersion:'expert2'}));const prepared=enableTrainerBag(newBattle(sim,seed,team,champ,'expert2'));await ctx.mutate(d=>{startAttempt(d,gameDay,champ.id,seed,battleConfig)});if(!live())return;attempt=activeGame().active;battle=prepared;}
 }catch(err){console.error(err);notify(err.message||'No se pudo iniciar el combate.');battle=null;}
 finally{loading=false;render()}}
 async function play(command){if(!battle||loading||result)return;loading=true;selectedCommand=command;render();await new Promise(r=>setTimeout(r,25));if(!live())return;
 try{const logStart=battle.log.length;advance(sim,battle,command);const lines=battle.log.slice(logStart);let r=battle.ended?battleResult(battle):null;const saving=ctx.mutate(d=>{saveAction(d,gameDay,champ.id,attempt.id,command);if(r)completeAttempt(d,gameDay,champ.id,attempt.id,r);});const settled=saving.then(()=>null,e=>e);await animateTurn(lines);const err=await settled;if(err)throw err;if(!live())return;
 if(r){result={...r,points:activeGame().points};battle=null;attempt=null;ctx.publish(gameDay).catch(()=>{});}
 }catch(err){console.error(err);notify('No se pudo guardar la jugada. Revisa la conexión y continúa desde el reto.');battle=null;attempt=null;}
 finally{loading=false;selectedCommand='';render()}}
 async function forfeit(){if(!battle||loading||!confirm('¿Seguro que quieres rendirte? Gastas un intento y no podrás obtener el punto de consolación por tres derrotas completas.'))return;loading=true;render();try{let r={...battleResult(battle),won:false,forfeit:true};await ctx.mutate(d=>completeAttempt(d,gameDay,champ.id,attempt.id,r));result={...r,points:0};battle=null;attempt=null;}catch(err){notify('No se pudo guardar el resultado.');}finally{loading=false;render()}}
 function redrawRanking(){if(!champ&&live()){let el=root.querySelector('#mx-ranking');if(el)el.outerHTML=rankHTML()}}
 async function refreshRank(sync=false){const gen=++generation;rankMessage='Cargando clasificación…';rank=[];redrawRanking();
 try{if(sync){try{await ctx.publish(dayKey());rankStatus='';}catch{rankStatus='Tus puntos están guardados en tu cuenta. El ranking mundial está pendiente de activar.';}}
 const chosen=selectedSeason();if(period==='season'&&!chosen){if(gen===generation){rankMessage='';redrawRanking()}return}
 const p=period==='day'?'d-'+dayKey():period==='week'?'w-'+weekKey():period==='season'?'s-'+chosen.key:'all';const rows=await ctx.rank(p,scope);if(!live()||gen!==generation)return;rank=rows;rankMessage='';rankStatus='';}
 catch{if(!live()||gen!==generation)return;rankMessage='El ranking mundial todavía no está disponible. Tus puntos se siguen guardando online.';}
 redrawRanking()}
 const handler=async ev=>{if(!live())return;const b=ev.target.closest('[data-mx],[data-command]');if(!b||b.disabled)return;if(b.dataset.command){if(battle&&choices(battle.p1).some(a=>a.command===b.dataset.command))await play(b.dataset.command);return}switch(b.dataset.mx){
 case'champ':if(loading)return;champ=BY_ID[b.dataset.id];gameDay=dayKey();battle=null;result=null;window.scrollTo(0,0);{const g=activeGame();if(g.active)await start(true);else if(!g.won&&g.attempts<3)await start();else render()}break;
 case'lobby':if(loading)return;champ=null;battle=null;result=null;render();refreshRank();window.scrollTo(0,0);break;
 case'start':await start();break;case'resume':await start(true);break;
 case'period':period=b.dataset.value;refreshRank();break;
 case'season-prev':{const chosen=selectedSeason();if(chosen&&chosen.number>1){seasonSelection=chosen.number-1;refreshRank()}}break;
 case'season-next':{const chosen=selectedSeason(),active=seasonForDate();if(chosen&&active&&chosen.number<active.number){seasonSelection=chosen.number+1===active.number?null:chosen.number+1;refreshRank()}}break;
 case'scope':scope=b.dataset.value;refreshRank();break;
 case'catalog':catalogOpen=!catalogOpen;render();break;
 case'speed':speed=speed===1?2:speed===2?4:1;try{localStorage.setItem('lockelab-battle-speed',String(speed))}catch{}b.textContent='×'+speed;break;
 case'view-team':showTeam();break;
 case'stats':if(battle&&!loading)showStats(Number(b.dataset.slot));break;
 case'close-stats':root.querySelector('#mx-stats-dialog')?.close();break;
 case'pause':if(!loading){battle=null;attempt=null;result=null;champ=null;render();refreshRank();window.scrollTo(0,0)}break;
 case'abandon':await forfeit();break;
 case'share':{let text=(result.won?'🏆 ¡He derrotado a '+champ.name+'!':'⚔ Reto '+champ.name)+' · '+result.defeated+'/6 · '+scoreText(result.points)+' · '+result.turns+' turnos\n'+location.origin+location.pathname;try{await navigator.clipboard.writeText(text);notify('Resultado copiado')}catch{notify('No se pudo copiar.')}}break;
 }};
 const input=ev=>{if(ev.target.id==='mx-search'){query=ev.target.value;renderCatalog()}};
 root.addEventListener('click',handler);root.addEventListener('input',input);render();refreshRank(true);
 let currentDay=dayKey();const rollover=setInterval(()=>{if(!live())return;const next=dayKey();if(next!==currentDay){currentDay=next;if(!champ&&!loading){render();refreshRank(true)}}else{const count=root.querySelector('#mx-season-countdown');if(count)count.textContent=countdownText()}},1000);
 return ()=>{alive=false;clearInterval(rollover);root.removeEventListener('click',handler);root.removeEventListener('input',input)};
}
