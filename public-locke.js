// Public copies are explicit, read-only snapshots, never the owner's private account document.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=(v,max=120)=>String(v??'').trim().slice(0,max);
export const searchKey=v=>str(v,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const validCode=v=>typeof v==='string'&&/^[A-Z2-9]{12}$/.test(v);
export function createPublicCode(){
 const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',bytes=crypto.getRandomValues(new Uint8Array(12));
 return [...bytes].map(n=>chars[n%chars.length]).join('');
}
export function publicLink(code){const url=new URL(location.pathname,location.origin);url.searchParams.set('locke',code);return url.href}
export function makePublicRecord(c,g,owner){
 if(!validCode(c?.publicCode)||!c.state)return null;
 const s=c.state,name=str(s.name,70)||'Mi aventura',game=str(g?.label,80)||'Juego sin asignar';
 const summary={mode:str(s.mode,20),region:str(g?.region,40),completed:!!c.completed,maxLives:s.maxLives,goal:s.goal,stages:c.history?.length||0,
  players:s.players.map((p,i)=>({name:str(p.name,70)||'Jugador '+(i+1),medals:p.medals,lives:p.lives,captures:p.captures.map(x=>({name:str(x.name,100),route:str(x.route,140),level:x.level,status:x.status}))}))};
 owner=str(owner,40);if(!owner||owner.includes('@'))owner='Jugador';
 return {code:c.publicCode,name,nameKey:searchKey(name),owner,ownerKey:searchKey(owner),game,gameKey:searchKey(game),summaryJson:JSON.stringify(summary)};
}
function readSummary(r){
 try{const s=JSON.parse(r.summaryJson);if(!s||!Array.isArray(s.players)||!Number.isInteger(s.goal))throw Error();return s}catch{return null}
}
function stats(s,p){
 const captures=Array.isArray(p.captures)?p.captures:[],live=captures.filter(x=>['team','box'].includes(x.status)),dead=captures.filter(x=>x.status==='dead'),missed=captures.filter(x=>x.status==='missed');
 const tables=(rows,empty)=>rows.length?'<div class="public-table"><table><thead><tr><th>Pokémon</th><th>Zona</th><th>Nv.</th><th>Estado</th></tr></thead><tbody>'+rows.map(c=>'<tr><td>'+esc(c.name||'—')+'</td><td>'+esc(c.route)+'</td><td>'+esc(c.level)+'</td><td><span class="badge '+esc(['team','box','dead','missed'].includes(c.status)?c.status:'box')+'">'+esc(({team:'Equipo',box:'Caja',dead:'Debilitado',missed:'Fallida'})[c.status]||'—')+'</span></td></tr>').join('')+'</tbody></table></div>':'<p class="mini">'+empty+'</p>';
 const medal=Number(p.medals)||0,goal=Math.max(1,Number(s.goal)||1);
 return '<article class="public-player"><h3>'+esc(p.name)+'</h3><div class="public-stats"><div><strong>'+esc(medal)+'/'+esc(goal)+'</strong><span>Desafíos</span></div><div><strong>'+esc(s.mode==='Normal'?'∞':p.lives+'/'+s.maxLives)+'</strong><span>Vidas</span></div><div><strong>'+live.length+'</strong><span>Vivos</span></div><div><strong>'+dead.length+'</strong><span>Caídos</span></div></div><div class="public-progress"><i style="width:'+Math.min(100,Math.max(0,100*medal/goal))+'%"></i></div><h4>Equipo activo</h4>'+tables(live.filter(x=>x.status==='team'),'Todavía sin equipo.')+'<h4>Pokémon en caja</h4>'+tables(live.filter(x=>x.status==='box'),'No hay Pokémon en caja.')+'<h4>Cementerio</h4>'+tables(dead,'No hay bajas.')+'<h4>Capturas fallidas</h4>'+tables(missed,'No hay capturas fallidas.')+'</article>';
}
export function mountPublicViewer(cloud){
 const dialog=document.createElement('dialog');dialog.id='public-locke-dialog';dialog.className='public-dialog';dialog.innerHTML='<header class="public-head"><div><span class="eyebrow">PALOMELLI3 · COMUNIDAD</span><h2>Lockes públicos</h2></div><button class="btn ghost small" data-public-close aria-label="Cerrar">Cerrar ✕</button></header><main id="public-content"></main>';document.body.append(dialog);
 const content=dialog.querySelector('#public-content');let token=0,lastSearch='';
 const message=(text)=>{content.innerHTML='<p class="public-notice" role="status">'+esc(text)+'</p>'};
 const open=()=>{if(!dialog.open)dialog.showModal()};
 const errorText='No se pueden consultar las partidas públicas. Comprueba tu conexión. Si acabamos de activar esta opción, puede faltar publicar las reglas de Firebase.';
 function listHTML(results){return results.length?'<div class="public-list">'+results.map(r=>'<button class="public-card" data-public-code="'+esc(r.code)+'"><strong>'+esc(r.name)+'</strong><span>'+esc(r.owner)+' · '+esc(r.game)+'</span><small>Código: '+esc(r.code)+'</small></button>').join('')+'</div>':'<p class="public-notice">No se han encontrado partidas públicas.</p>'}
 async function search(q=''){
  lastSearch=q;open();const t=++token;
  content.innerHTML='<p class="mini">Consulta aventuras compartidas por su creador. No necesitas una cuenta para verlas.</p><form class="public-search" id="public-search"><input type="search" name="query" placeholder="Nombre, jugador, juego o código" aria-label="Buscar partida pública" maxlength="120" value="'+esc(q)+'"><button class="btn primary" type="submit">Buscar</button></form><div id="public-results" aria-live="polite"><p class="mini">Buscando partidas…</p></div>';
  try{const results=await cloud.searchPublicLockes(q);if(t===token&&dialog.open)content.querySelector('#public-results').innerHTML=listHTML(results)}catch{if(t===token&&dialog.open)content.querySelector('#public-results').innerHTML='<p class="public-notice">'+esc(errorText)+'</p>'}
 }
 async function view(code){
  code=String(code||'').trim().toUpperCase();open();const t=++token;
  const back='<button class="btn ghost small" data-public-back>← Buscar partidas</button>';
  if(!validCode(code)){content.innerHTML=back+'<p class="public-notice">El código no es válido.</p>';return}
  content.innerHTML=back+'<p class="mini">Cargando partida…</p>';
  try{
   const r=await cloud.getPublicLocke(code);if(t!==token||!dialog.open)return;
   if(!r){content.innerHTML=back+'<p class="public-notice">No hay una partida pública con este código. Puede que su creador la haya ocultado.</p>';return}
   const s=readSummary(r);if(!s){content.innerHTML=back+'<p class="public-notice">No se puede leer esta aventura.</p>';return}
   content.innerHTML=back+'<section class="public-cover"><span class="tag">'+esc(s.mode)+' · '+(s.completed?'Finalizada':'En curso')+'</span><h2>'+esc(r.name)+'</h2><p>'+esc(r.owner)+' · '+esc(r.game)+(s.region?' · '+esc(s.region):'')+'</p><p class="mini">Código '+esc(r.code)+' · Solo lectura'+(s.stages?' · '+esc(s.stages)+' etapas anteriores':'')+'</p><button class="btn primary small" data-public-share="'+esc(r.code)+'">Copiar enlace</button> <button class="btn ghost small" data-public-code="'+esc(r.code)+'">Actualizar</button></section>'+s.players.map(p=>stats(s,p)).join('');
  }catch{if(t===token&&dialog.open)content.innerHTML=back+'<p class="public-notice">'+esc(errorText)+'</p>'}
 }
 dialog.addEventListener('submit',e=>{if(e.target.id!=='public-search')return;e.preventDefault();search(String(new FormData(e.target).get('query')||'').trim())});
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-public-explore],[data-public-code],[data-public-share],[data-public-close],[data-public-back]');if(!b)return;
  if(b.hasAttribute('data-public-close')){dialog.close();return}
  if(b.hasAttribute('data-public-back')){search(lastSearch);return}
  if(b.hasAttribute('data-public-explore')){search('');return}
  if(b.hasAttribute('data-public-code')){view(b.dataset.publicCode);return}
  const link=publicLink(b.dataset.publicShare);
  try{await navigator.clipboard.writeText(link);b.textContent='¡Enlace copiado!'}catch{window.prompt('Copia este enlace público:',link)}
 });
 dialog.addEventListener('close',()=>{++token;const url=new URL(location.href);if(url.searchParams.has('locke')){url.searchParams.delete('locke');history.replaceState(null,'',url.pathname+url.search+url.hash)}});
 const direct=new URL(location.href).searchParams.get('locke');if(direct)view(direct);
 return {search,view};
}
