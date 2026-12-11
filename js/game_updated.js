import {cities} from '../data/cities.js';
const $=s=>document.querySelector(s), form=$('#guessForm'), input=$('#cityInput'), list=$('#cityList'), rows=$('#rows'), msg=$('#message'), remain=$('#remaining');
let target,attempts,ended,used;
let guesses=[];
const tr=s=>s.toLocaleLowerCase('tr-TR').trim();
const byName=new Map(cities.map(c=>[tr(c.name),c]));
cities.forEach(c=>{const o=document.createElement('option');o.value=c.name;list.appendChild(o)});
function distance(a,b){const R=6371,r=Math.PI/180,dLat=(b.lat-a.lat)*r,dLon=(b.lon-a.lon)*r;const h=Math.sin(dLat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLon/2)**2;return Math.round(R*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h)))}
function bearing(a,b){const r=Math.PI/180,y=Math.sin((b.lon-a.lon)*r)*Math.cos(b.lat*r),x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lon-a.lon)*r);return(Math.atan2(y,x)/r+360)%360}
function arrow(deg){return ['↑','↗','→','↘','↓','↙','←','↖'][Math.round(deg/45)%8]}
function proximity(km){return Math.max(0,Math.round(100*(1-Math.min(km,1700)/1700)))}
function start(){target=cities[Math.floor(Math.random()*cities.length)];guesses=[];attempts=0;ended=false;used=new Set;rows.innerHTML='';msg.textContent='';msg.className='';input.value='';$('#sil1').src=target.svg;const rs=document.getElementById('resultSection');if(rs)rs.style.display='none';update();input.focus()}
function update(){remain.textContent=`${6-attempts} hak kaldı`;input.disabled=ended;form.querySelector('button').disabled=ended}
form.addEventListener('submit',e=>{e.preventDefault();if(ended)return;const city=byName.get(tr(input.value));if(!city){msg.textContent='Listeden geçerli bir il seç.';msg.className='bad';return}if(used.has(city.plate)){msg.textContent='Bu ili zaten tahmin ettin.';msg.className='bad';return}used.add(city.plate);guesses.push(city);attempts++;const d=distance(city,target),correct=city.plate===target.plate,row=document.createElement('div');row.className='row'+(correct?' good':'');row.innerHTML=`<span><b>${city.name}</b></span><span>${d} km</span><span class="arrow">${correct?'✓':arrow(bearing(city,target))}</span><span class="pct">%${correct?100:proximity(d)}</span>`;rows.appendChild(row);input.value='';if(correct){ended=true;msg.textContent=`Tebrikler! ${attempts}. tahminde ${target.name}.`;msg.className='ok';showMap()}else if(attempts===6){ended=true;msg.textContent=`Hakların bitti. Doğru cevap: ${target.name}.`;msg.className='bad';showMap()}else{msg.textContent='';msg.className=''}update()});
$('#newGame').addEventListener('click',start);
function showMap(){

    const section =
        document.getElementById(
            "resultSection"
        );

    if(!section)
        return;

    section.style.display =
        "block";

    const svg =
        document.getElementById(
            "resultMap"
        );

    fetch(
        "data/provinces.json"
    )
    .then(r=>r.json())
    .then(data=>{

        const SCALE = 42;
        const OFFSET_X = 25;
        const OFFSET_Y = 35;

        let html = "";

        function project(
            lon,
            lat
        ){
            return {
                x:
                    (lon - OFFSET_X)
                    * SCALE,

                y:
                    520 -
                    (
                        (lat - OFFSET_Y)
                        * SCALE
                    )
            };
        }

        /* Türkiye */

        data.features.forEach(f=>{

            const geom =
                f.geometry;

            const polygons =
                geom.type ===
                "Polygon"
                ? [geom.coordinates]
                : geom.coordinates;

            polygons.forEach(poly=>{

                poly.forEach(ring=>{

                    const points =
                        ring.map(p=>{

                            const pt =
                                project(
                                    p[0],
                                    p[1]
                                );

                            return
                            `${pt.x},${pt.y}`;

                        });

                    html += `

                    <polygon
                        points="${points.join(' ')}"
                        fill="#18233d"
                        stroke="#32415f"
                        stroke-width="0.7">
                    </polygon>

                    `;

                });

            });

        });

        /* Tahminler */

        guesses.forEach(
        (city,index)=>{

            const pt =
                project(
                    city.lon,
                    city.lat
                );

            html += `

            <circle
                cx="${pt.x}"
                cy="${pt.y}"
                r="8"
                fill="#3b82f6">
            </circle>

            <text
                x="${pt.x+10}"
                y="${pt.y+5}"
                fill="white"
                font-size="14"
                font-weight="bold">

                ${index+1}

            </text>

            `;

        });

        /* Doğru il */

        const correct =
            project(
                target.lon,
                target.lat
            );

        html += `

        <circle
            cx="${correct.x}"
            cy="${correct.y}"
            r="13"
            fill="#22c55e"
            stroke="white"
            stroke-width="2">
        </circle>

        <text
            x="${correct.x+16}"
            y="${correct.y+5}"
            fill="#22c55e"
            font-size="16"
            font-weight="bold">

            ${target.name}

        </text>

        `;

        /* Son tahminden cevaba çizgi */

        if(
            guesses.length > 0
        ){

            const last =
                guesses[
                    guesses.length - 1
                ];

            const lastPt =
                project(
                    last.lon,
                    last.lat
                );

            html += `

            <line
                x1="${lastPt.x}"
                y1="${lastPt.y}"
                x2="${correct.x}"
                y2="${correct.y}"
                stroke="#fbbf24"
                stroke-width="2"
                stroke-dasharray="6 4">
            </line>

            `;

        }

        svg.innerHTML =
            html;

    });

}
start();
