/* Henter ladninger fra Ladelogg: fra samme nettleser og fra skylagringen. Skriver aldri til Ladelogg. */
(()=>{
"use strict";
const NOKKEL="ga.ladninger",$=i=>document.getElementById(i);
let cache={};try{cache=JSON.parse(localStorage.getItem(NOKKEL))||{}}catch(e){}
const slank=v=>{const x={...v};delete x.photos;return x};
const dato=s=>s?String(s).split("-").reverse().map(Number).join("."):"";
const full=(e,x)=>[e[x+"_prod"],e[x+"_type"]].filter(Boolean).join(" ");
const kule=e=>[full(e,"ku"),e.ku_vekt&&e.ku_vekt+" "+(e.ku_vekt_u||"grs")].filter(Boolean).join(" ");
const krutt=e=>[e.kr_ladn&&e.kr_ladn+" "+(e.kr_ladn_u||"grs"),full(e,"kr")].filter(Boolean).join(" ");
const DIAM=[[/^\.(22|223)/,"5,7"],[/^(6,5|\.264)/,"6,7"],[/^(7[ x]|\.270|\.284)/,"7,2"],[/^(\.30|\.300|\.308)/,"7,8"],[/^8x/,"8,2"],[/^(9,3)/,"9,3"],[/^\.338/,"8,6"]];
const deler=p=>Object.entries(cache).filter(([id])=>id.startsWith(p)).map(([,x])=>x.v).filter(Boolean);
const vaapen=id=>deler("p:").find(p=>p.id===id)?.name||"";
const liste=()=>deler("e:").sort((a,b)=>String(b.date).localeCompare(String(a.date)));
function tegn(){const s=$("ladning"),a=liste(),v=s.value;s.textContent="";
 s.add(new Option(a.length?"Velg ladning":"Ingen ladninger hentet",""));
 for(const e of a)s.add(new Option([e.nr&&"Lot "+e.nr,dato(e.date),full(e,"ku")+" "+(e.ku_vekt||""),krutt(e)].filter(x=>x&&x.trim()).join(" · "),e.id));
 s.value=v}
const husk=()=>{try{localStorage.setItem(NOKKEL,JSON.stringify(cache))}catch(e){}};
/* samme nettleser: les Ladeloggens lager uten å opprette det hvis det mangler */
const lokalt=()=>new Promise(ok=>{const q=indexedDB.open("ladelogg",1);q.onupgradeneeded=()=>q.transaction.abort();q.onerror=e=>{e.preventDefault();ok(null)};
 q.onsuccess=()=>{const db=q.result;try{const r=db.transaction("s").objectStore("s").get("state");r.onsuccess=()=>{db.close();ok(r.result||null)};r.onerror=()=>{db.close();ok(null)}}catch(e){db.close();ok(null)}}});
async function hent(meld){
 const st=t=>{if(meld)$("lstat").textContent=t};st("Henter …");
 try{
  const sky=await Sky.hentSamling("ladelogg",cache),S=await lokalt(),ny={...(sky||cache)};
  for(const p of S?.profiles||[])ny["p:"+p.id]={v:p};
  for(const e of S?.entries||[])ny["e:"+e.id]={h:ny["e:"+e.id]?.h,v:slank(e)};
  for(const x of Object.values(ny))if(x.v)x.v=slank(x.v);
  cache=ny;husk();tegn();
  st(liste().length?liste().length+" ladninger hentet.":sky?"Fant ingen ladninger i skylagringen. Logg inn i Ladelogg med samme bruker og synkroniser.":"Logg inn på skylagring under Lagrede resultater for å hente fra Ladelogg.")
 }catch(e){tegn();st("Kunne ikke hente. Sjekk nettet og prøv igjen.")}
}
$("hentl").onclick=()=>hent(true);
$("ladning").onchange=()=>{const e=liste().find(x=>x.id===$("ladning").value);if(!e)return;
 const sett=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event("input"))};
 sett("name",[e.ku_kal,kule(e)].filter(Boolean).join(" "));sett("dist","100");
 const d=DIAM.find(([m])=>m.test(e.ku_kal||""));if(d)sett("cal",d[1]);
 sett("info",[["Ladelot",e.nr],["Våpen",vaapen(e.profile)],["Kule",kule(e)],["Krutt",krutt(e)],["Patronlengde",e.pa_col&&e.pa_col+" "+(e.pa_col_u||"mm")],
  ["Tennhette",full(e,"te")],["Hylse",[e.hy_prod,e.hy_ladet&&"ladet "+e.hy_ladet+" ganger",e.hy_len&&"lengde "+e.hy_len+" "+(e.hy_len_u||"mm")].filter(Boolean).join(", ")],["Ladet",dato(e.date)]]
  .filter(x=>x[1]).map(x=>x[0]+": "+x[1]).join("\n"))};
tegn();hent(false);
})();
