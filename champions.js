const set=(species,ability,item,moves,nature='Adamant',evs={hp:4,atk:252,spe:252})=>({species,ability,item,moves,nature,evs});
const physical={hp:4,atk:252,spe:252},bulkyPhys={hp:252,atk:252,spd:4},special={hp:4,spa:252,spe:252},bulkySp={hp:252,spa:252,spd:4},wall={hp:252,def:252,spd:4},spwall={hp:252,spd:252,def:4};
export const LEGACY_CHAMPIONS=[
 {id:'azul',name:'Azul',region:'Kanto',color:'#60a5fa',accent:'01',team:[
  set('Pidgeot','Keen Eye','Leftovers',['Brave Bird','U-turn','Roost','Defog'],'Jolly',{hp:252,def:4,spe:252}),
  set('Alakazam','Magic Guard','Focus Sash',['Psyshock','Shadow Ball','Focus Blast','Dazzling Gleam'],'Timid',special),
  set('Rhyperior','Solid Rock','Assault Vest',['Earthquake','Stone Edge','Ice Punch','Megahorn'],'Adamant',bulkyPhys),
  set('Venusaur','Overgrow','Black Sludge',['Giga Drain','Sludge Bomb','Sleep Powder','Synthesis'],'Bold',wall),
  set('Gyarados','Moxie','Lum Berry',['Dragon Dance','Waterfall','Ice Fang','Earthquake'],'Jolly',physical),
  set('Arcanine','Intimidate','Life Orb',['Flare Blitz','Close Combat','Extreme Speed','Wild Charge'],'Adamant',physical)]},
 {id:'lance',name:'Lance',region:'Johto',color:'#f87171',accent:'02',team:[
  set('Aerodactyl','Pressure','Focus Sash',['Stealth Rock','Stone Edge','Earthquake','Taunt'],'Jolly',physical),
  set('Charizard','Blaze','Life Orb',['Flamethrower','Air Slash','Focus Blast','Roost'],'Timid',special),
  set('Kingdra','Sniper','Scope Lens',['Focus Energy','Draco Meteor','Hydro Pump','Ice Beam'],'Modest',special),
  set('Altaria','Natural Cure','Leftovers',['Cotton Guard','Dragon Pulse','Toxic','Roost'],'Calm',spwall),
  set('Salamence','Intimidate','Choice Scarf',['Outrage','Earthquake','Fire Blast','Rock Slide'],'Naive',physical),
  set('Dragonite','Multiscale','Weakness Policy',['Dragon Dance','Dragon Claw','Earthquake','Extreme Speed'],'Adamant',physical)]},
 {id:'maximo',name:'Máximo',region:'Hoenn',color:'#a9bdde',accent:'03',team:[
  set('Skarmory','Weak Armor','Rocky Helmet',['Spikes','Brave Bird','Roost','Toxic'],'Impish',wall),
  set('Claydol','Levitate','Light Clay',['Reflect','Light Screen','Earth Power','Psychic'],'Bold',{hp:252,def:128,spd:128}),
  set('Aggron','Rock Head','Choice Band',['Head Smash','Heavy Slam','Earthquake','Ice Punch'],'Adamant',bulkyPhys),
  set('Cradily','Storm Drain','Leftovers',['Giga Drain','Ancient Power','Recover','Toxic'],'Calm',spwall),
  set('Carbink','Sturdy','Sitrus Berry',['Moonblast','Power Gem','Earth Power','Calm Mind'],'Bold',{hp:252,def:252,spa:4}),
  set('Metagross','Clear Body','Life Orb',['Meteor Mash','Zen Headbutt','Bullet Punch','Earthquake'],'Adamant',bulkyPhys)]},
 {id:'cintia',name:'Cintia',region:'Sinnoh',color:'#fbbf24',accent:'04',team:[
  set('Spiritomb','Infiltrator','Leftovers',['Will-O-Wisp','Foul Play','Pain Split','Shadow Sneak'],'Impish',wall),
  set('Roserade','Natural Cure','Black Sludge',['Toxic Spikes','Giga Drain','Sludge Bomb','Sleep Powder'],'Timid',special),
  set('Porygon-Z','Adaptability','Choice Specs',['Tri Attack','Ice Beam','Thunderbolt','Dark Pulse'],'Timid',special),
  set('Lucario','Justified','Life Orb',['Swords Dance','Close Combat','Extreme Speed','Crunch'],'Jolly',physical),
  set('Gastrodon','Storm Drain','Leftovers',['Scald','Earth Power','Recover','Toxic'],'Calm',spwall),
  set('Garchomp','Rough Skin','Rocky Helmet',['Earthquake','Dragon Claw','Stone Edge','Swords Dance'],'Jolly',physical)]},
 {id:'iris',name:'Iris',region:'Teselia',color:'#a78bfa',accent:'05',team:[
  set('Druddigon','Rough Skin','Rocky Helmet',['Stealth Rock','Glare','Dragon Tail','Fire Punch'],'Impish',wall),
  set('Hydreigon','Levitate','Choice Specs',['Draco Meteor','Dark Pulse','Flamethrower','Flash Cannon'],'Timid',special),
  set('Excadrill','Mold Breaker','Life Orb',['Earthquake','Iron Head','Rock Slide','Rapid Spin'],'Jolly',physical),
  set('Flygon','Levitate','Choice Scarf',['Earthquake','Dragon Claw','U-turn','Fire Punch'],'Jolly',physical),
  set('Lapras','Water Absorb','Assault Vest',['Freeze-Dry','Surf','Thunderbolt','Ice Shard'],'Modest',bulkySp),
  set('Haxorus','Mold Breaker','Lum Berry',['Dragon Dance','Outrage','Earthquake','Poison Jab'],'Jolly',physical)]},
 {id:'dianta',name:'Dianta',region:'Kalos',color:'#f0abfc',accent:'06',team:[
  set('Hawlucha','Unburden','Power Herb',['Sky Attack','Acrobatics','High Jump Kick','Swords Dance'],'Adamant',physical),
  set('Tyrantrum','Rock Head','Choice Band',['Head Smash','Dragon Claw','Earthquake','Crunch'],'Adamant',physical),
  set('Aurorus','Refrigerate','Choice Specs',['Hyper Voice','Freeze-Dry','Earth Power','Ancient Power'],'Modest',special),
  set('Gourgeist','Frisk','Leftovers',['Will-O-Wisp','Leech Seed','Seed Bomb','Synthesis'],'Impish',wall),
  set('Goodra','Sap Sipper','Assault Vest',['Draco Meteor','Flamethrower','Thunderbolt','Sludge Bomb'],'Modest',bulkySp),
  set('Gardevoir','Trace','Life Orb',['Calm Mind','Moonblast','Psyshock','Focus Blast'],'Timid',special)]}
];
// Competitive ORAS champion proposals, validated against Gen 6 without Mega Evolutions.
const EXPERT_TEAMS={"azul":[{"species":"Pidgeot","ability":"Keen Eye","item":"Leftovers","nature":"Jolly","evs":{"atk":252,"spd":4,"spe":252},"moves":["Brave Bird","Steel Wing","Roost","Defog"]},{"species":"Alakazam","ability":"Magic Guard","item":"Life Orb","nature":"Timid","evs":{"def":4,"spa":252,"spe":252},"moves":["Psyshock","Focus Blast","Shadow Ball","Dazzling Gleam"]},{"species":"Rhyperior","ability":"Solid Rock","item":"Leftovers","nature":"Adamant","evs":{"hp":248,"atk":16,"spd":244},"moves":["Stealth Rock","Earthquake","Rock Blast","Ice Punch"]},{"species":"Venusaur","ability":"Overgrow","item":"Black Sludge","nature":"Bold","evs":{"hp":252,"def":252,"spd":4},"moves":["Giga Drain","Sludge Bomb","Synthesis","Sleep Powder"]},{"species":"Gyarados","ability":"Moxie","item":"Lum Berry","nature":"Jolly","evs":{"atk":252,"spd":4,"spe":252},"moves":["Dragon Dance","Waterfall","Earthquake","Ice Fang"]},{"species":"Arcanine","ability":"Intimidate","item":"Life Orb","nature":"Adamant","evs":{"atk":252,"spd":4,"spe":252},"moves":["Flare Blitz","Extreme Speed","Close Combat","Wild Charge"]}],"lance":[{"species":"Aerodactyl","ability":"Unnerve","item":"Focus Sash","nature":"Jolly","evs":{"atk":252,"def":4,"spe":252},"moves":["Stealth Rock","Taunt","Earthquake","Rock Slide"]},{"species":"Charizard","ability":"Blaze","item":"Life Orb","nature":"Timid","evs":{"spa":252,"spd":4,"spe":252},"moves":["Fire Blast","Air Slash","Focus Blast","Roost"]},{"species":"Kingdra","ability":"Sniper","item":"Scope Lens","nature":"Modest","evs":{"spa":252,"spd":4,"spe":252},"moves":["Focus Energy","Draco Meteor","Surf","Flash Cannon"]},{"species":"Altaria","ability":"Natural Cure","item":"Leftovers","nature":"Bold","evs":{"hp":248,"def":232,"spd":28},"moves":["Dragon Pulse","Flamethrower","Roost","Toxic"]},{"species":"Salamence","ability":"Moxie","item":"Choice Scarf","nature":"Naive","evs":{"atk":252,"spa":4,"spe":252},"moves":["Outrage","Earthquake","Fire Blast","Iron Tail"]},{"species":"Dragonite","ability":"Multiscale","item":"Weakness Policy","nature":"Adamant","evs":{"atk":252,"spd":4,"spe":252},"moves":["Dragon Dance","Dragon Claw","Earthquake","Iron Head"]}],"maximo":[{"species":"Skarmory","ability":"Sturdy","item":"Rocky Helmet","nature":"Impish","evs":{"hp":252,"def":252,"spd":4},"moves":["Spikes","Brave Bird","Roost","Rock Slide"]},{"species":"Claydol","ability":"Levitate","item":"Leftovers","nature":"Modest","evs":{"hp":252,"spa":252,"spe":4},"moves":["Rapid Spin","Earth Power","Psychic","Shadow Ball"]},{"species":"Aggron","ability":"Rock Head","item":"Choice Band","nature":"Adamant","evs":{"hp":252,"atk":252,"spd":4},"moves":["Head Smash","Heavy Slam","Earthquake","Ice Punch"]},{"species":"Cradily","ability":"Storm Drain","item":"Leftovers","nature":"Sassy","evs":{"hp":252,"def":4,"spd":252},"moves":["Giga Drain","Rock Slide","Recover","Toxic"]},{"species":"Carbink","ability":"Sturdy","item":"Chesto Berry","nature":"Bold","evs":{"hp":248,"def":252,"spd":8},"moves":["Calm Mind","Rest","Moonblast","Power Gem"]},{"species":"Metagross","ability":"Clear Body","item":"Assault Vest","nature":"Adamant","evs":{"hp":248,"atk":252,"spd":8},"moves":["Meteor Mash","Zen Headbutt","Bullet Punch","Earthquake"]}],"cintia":[{"species":"Spiritomb","ability":"Infiltrator","item":"Leftovers","nature":"Impish","evs":{"hp":248,"def":252,"spd":8},"moves":["Will-O-Wisp","Foul Play","Pain Split","Shadow Sneak"]},{"species":"Roserade","ability":"Natural Cure","item":"Black Sludge","nature":"Timid","evs":{"hp":4,"spa":252,"spe":252},"moves":["Spikes","Giga Drain","Sludge Bomb","Shadow Ball"]},{"species":"Porygon-Z","ability":"Adaptability","item":"Choice Specs","nature":"Timid","evs":{"def":4,"spa":252,"spe":252},"moves":["Tri Attack","Dark Pulse","Ice Beam","Psyshock"]},{"species":"Lucario","ability":"Justified","item":"Life Orb","nature":"Adamant","evs":{"atk":252,"spd":4,"spe":252},"moves":["Swords Dance","Close Combat","Bullet Punch","Earthquake"]},{"species":"Gastrodon","ability":"Storm Drain","item":"Leftovers","nature":"Calm","evs":{"hp":252,"def":4,"spd":252},"moves":["Recover","Scald","Earth Power","Ice Beam"]},{"species":"Garchomp","ability":"Rough Skin","item":"Lum Berry","nature":"Jolly","evs":{"hp":4,"atk":252,"spe":252},"moves":["Swords Dance","Earthquake","Dragon Claw","Fire Fang"]}],"iris":[{"species":"Druddigon","ability":"Rough Skin","item":"Rocky Helmet","nature":"Impish","evs":{"hp":252,"def":252,"spd":4},"moves":["Stealth Rock","Dragon Tail","Glare","Fire Punch"]},{"species":"Hydreigon","ability":"Levitate","item":"Choice Specs","nature":"Timid","evs":{"spa":252,"spd":4,"spe":252},"moves":["Draco Meteor","Dark Pulse","Flamethrower","Flash Cannon"]},{"species":"Excadrill","ability":"Mold Breaker","item":"Air Balloon","nature":"Jolly","evs":{"atk":252,"spd":4,"spe":252},"moves":["Earthquake","Iron Head","Rock Slide","Rapid Spin"]},{"species":"Flygon","ability":"Levitate","item":"Choice Scarf","nature":"Jolly","evs":{"atk":252,"spd":4,"spe":252},"moves":["Earthquake","Dragon Claw","U-turn","Iron Tail"]},{"species":"Lapras","ability":"Water Absorb","item":"Assault Vest","nature":"Modest","evs":{"hp":252,"spa":252,"spd":4},"moves":["Freeze-Dry","Surf","Psychic","Ice Beam"]},{"species":"Haxorus","ability":"Mold Breaker","item":"Lum Berry","nature":"Jolly","evs":{"atk":252,"spd":4,"spe":252},"moves":["Dragon Dance","Dragon Claw","Earthquake","Poison Jab"]}],"dianta":[{"species":"Hawlucha","ability":"Unburden","item":"Power Herb","nature":"Adamant","evs":{"atk":252,"def":4,"spe":252},"moves":["Sky Attack","Acrobatics","High Jump Kick","Swords Dance"]},{"species":"Tyrantrum","ability":"Rock Head","item":"Choice Band","nature":"Adamant","evs":{"atk":252,"def":4,"spe":252},"moves":["Head Smash","Outrage","Earthquake","Superpower"]},{"species":"Aurorus","ability":"Refrigerate","item":"Choice Specs","nature":"Modest","evs":{"hp":208,"spa":252,"spd":24,"spe":24},"moves":["Hyper Voice","Freeze-Dry","Earth Power","Ancient Power"]},{"species":"Gourgeist","ability":"Frisk","item":"Leftovers","nature":"Impish","evs":{"hp":252,"def":252,"spd":4},"moves":["Will-O-Wisp","Leech Seed","Seed Bomb","Synthesis"]},{"species":"Goodra","ability":"Sap Sipper","item":"Assault Vest","nature":"Modest","evs":{"hp":240,"def":8,"spa":252},"moves":["Draco Meteor","Flamethrower","Thunderbolt","Sludge Bomb"]},{"species":"Gardevoir","ability":"Trace","item":"Life Orb","nature":"Timid","evs":{"def":4,"spa":252,"spe":252},"moves":["Moonblast","Psyshock","Focus Blast","Calm Mind"]}]};
export const CHAMPIONS=LEGACY_CHAMPIONS.map(c=>({...c,team:EXPERT_TEAMS[c.id]}));
export const BY_ID=Object.fromEntries(CHAMPIONS.map(c=>[c.id,c]));
export const LEGACY_BY_ID=Object.fromEntries(LEGACY_CHAMPIONS.map(c=>[c.id,c]));
// The challenge period rolls over at 14:00 in mainland Spain, including DST.
export function dayKey(date=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]));
 const d=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));
 if(+parts.hour<14)d.setUTCDate(d.getUTCDate()-1);
 return d.toISOString().slice(0,10)
}
export function weekKey(day=dayKey()){let d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)}
export function dailySeed(day,id){let s=2166136261;for(const c of 'Lockelab-2026-v1:'+day+':'+id){s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;}return Array.from({length:4},(_,i)=>{s=Math.imul(s^(s>>>15),2246822507)>>>0;return s&65535});}
export const POINTS=[0,5,3,2];
export const FIRST_SEASON_DAY='2027-01-01';
// Convert a calendar date at 14:00 in Madrid to an instant, including summertime.
export function madrid14(day){
 const target=new Date(day+'T14:00:00Z');
 const localHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}).format(target));
 return new Date(target.getTime()-(localHour-14)*3600000);
}
export function seasonByNumber(number){
 if(!Number.isInteger(number)||number<1)return null;
 const begin=new Date(Date.UTC(2027,number-1,1)),end=new Date(Date.UTC(2027,number,1));
 const startDay=begin.toISOString().slice(0,10),endDay=end.toISOString().slice(0,10);
 return {number,key:startDay.slice(0,7),startDay,endDay,start:madrid14(startDay),end:madrid14(endDay)};
}
export function seasonForDay(day=dayKey()){
 if(typeof day!=='string'||day<FIRST_SEASON_DAY||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
 const [year,month]=day.split('-').map(Number);
 return seasonByNumber((year-2027)*12+month);
}
export function seasonForDate(date=new Date()){return seasonForDay(dayKey(date))}

