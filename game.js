import {cities} from '../data/cities.js';
const $=s=>document.querySelector(s), form=$('#guessForm'), input=$('#cityInput'), list=$('#cityList'), rows=$('#rows'), msg=$('#message'), remain=$('#remaining');
let target,attempts,ended,used;
const tr=s=>s.toLocaleLowerCase('tr-TR').trim();
const byName=new Map(cities.map(c=>[tr(c.name),c]));
cities.forEach(c=>{const o=document.createElement('option');o.value=c.name;list.appendChild(o)});
function distance(a,b){const R=6371,r=Math.PI/180,dLat=(b.lat-a.lat)*r,dLon=(b.lon-a.lon)*r;const h=Math.sin(dLat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLon/2)**2;return Math.round(R*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h)))}
function bearing(a,b){const r=Math.PI/180,y=Math.sin((b.lon-a.lon)*r)*Math.cos(b.lat*r),x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lon-a.lon)*r);return(Math.atan2(y,x)/r+360)%360}
function arrow(deg){return ['↑','↗','→','↘','↓','↙','←','↖'][Math.round(deg/45)%8]}
function proximity(km){return Math.max(0,Math.round(100*(1-Math.min(km,1700)/1700)))}
function start(){target=cities[Math.floor(Math.random()*cities.length)];attempts=0;ended=false;used=new Set;rows.innerHTML='';msg.textContent='';msg.className='';input.value='';$('#sil1').src=target.svg;update();input.focus()}
function update(){remain.textContent=`${6-attempts} hak kaldı`;input.disabled=ended;form.querySelector('button').disabled=ended}
form.addEventListener('submit',e=>{e.preventDefault();if(ended)return;const city=byName.get(tr(input.value));if(!city){msg.textContent='Listeden geçerli bir il seç.';msg.className='bad';return}if(used.has(city.plate)){msg.textContent='Bu ili zaten tahmin ettin.';msg.className='bad';return}used.add(city.plate);attempts++;const d=distance(city,target), correct=city.plate===target.plate, row=document.createElement('div');row.className='row'+(correct?' good':'');row.innerHTML=`<span><b>${city.name}</b></span><span>${d} km</span><span class="arrow">${correct?'✓':arrow(bearing(city,target))}</span><span class="pct">%${correct?100:proximity(d)}</span>`;rows.appendChild(row);input.value='';if(correct){ended=true;msg.textContent=`Tebrikler! ${attempts}. tahminde ${target.name}.`;msg.className='ok';showMap()}else if(attempts===6{ended=true;msg.textContent=`Hakların bitti. Doğru cevap: ${target.name}.`;msg.className='bad';showMap()}else{msg.textContent='';msg.className=''}update()});
$('#newGame').addEventListener('click',start);start();
let guesses=[];
const oldAdd=used.add;
function showMap(){const sec=document.getElementById('resultSection'); if(!sec) return; sec.style.display='block'; const svg=document.getElementById('resultMap'); fetch('data/provinces.json').then(r=>r.json()).then(g=>{let out=''; g.features.forEach(f=>{const pts=(f.geometry.coordinates[0]||[]).map(p=>((p[0]-26)*55)+','+(500-(p[1]-36)*55)).join(' L '); if(pts) out+=`<path d="M ${pts} Z" fill="#1b2540" stroke="#334"/>`;}); svg.innerHTML=out;});}
