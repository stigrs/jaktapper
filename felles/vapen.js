/* Felles våpenregister for Ladelogg og Kulebane. Sletting skjuler bare våpenet, så gamle oppføringer beholder navnet. */
window.Vapen=(()=>{
"use strict";
const NOKKEL="felles.vapen",TALL=["tw","sh","click"],TEKST=["navn","type","cal","cal2","dir","lop","demper","sikte","kammer","magasin","headspace"];
const CALS=[".22 LR",".222 Rem",".223 Rem","5,6x52R",".22-250 Rem",".243 Win",".25-06 Rem","6,5x47 Lapua","6,5 Creedmoor","6,5x55","6,5x65 RWS",".270 Win",".270 WSM","7x57","7x64","7x65R","7 mm-08 Rem","7 mm PRC","7 mm Rem Mag",".308 Win",".30-06 Sprg",".30 R Blaser",".300 WSM",".300 Win Mag",".300 PRC","8x57 JS","8x57 JRS",".338 Win Mag",".338 Lapua Mag","9,3x57","9,3x62","9,3x74R",".375 H&H Mag"];
const HAGLE=["12/70","12/76","12/89","16/70","20/70","20/76","28/70",".410/76"];
const kal=c=>c==="6,5x55 SE"?"6,5x55":c||"";
const hagle=w=>/^(10|12|16|20|28|36|\.410)\//.test(w?.cal||"");
/* hagle og randtenning lades ikke om */
const kanLades=w=>!hagle(w)&&!/^\.(17|22 (LR|WMR|Short))/.test(w?.cal||"");
const les=()=>{try{const a=JSON.parse(localStorage.getItem(NOKKEL));return Array.isArray(a)?a:[]}catch(e){return[]}};
const skriv=a=>{try{localStorage.setItem(NOKKEL,JSON.stringify(a))}catch(e){alert("Kunne ikke lagre våpenet.")}};
const gyldig=w=>!!w&&typeof w.id==="string"&&/^[a-z0-9]+$/i.test(w.id);
/* ft holder tidspunktet hvert felt sist ble endret; "_" gjelder felt som aldri er endret */
const FELT=[...TEKST,...TALL,"slettet"];
const tid=(w,k)=>w.ft?w.ft[k]??w.ft._??0:w.endret||0;
function merket(gml,ny,naa){const ft={...(gml.ft||{_:gml.endret||0})};for(const k of FELT)if((gml[k]??"")!==(ny[k]??""))ft[k]=naa;return{...ny,ft,endret:naa}}
/* to versjoner av samme våpen: nyeste verdi vinner for hvert felt */
function flett(a,b){const x={id:a.id,endret:Math.max(a.endret||0,b.endret||0),ft:{_:0}};
 for(const k of FELT){const v=tid(a,k)>tid(b,k)?a:b;if(v[k]!=null&&v[k]!=="")x[k]=v[k];x.ft[k]=tid(v,k)}
 return rens(x)}
function rens(w){const x={id:w.id,endret:+w.endret||0};
 for(const k of TEKST)if(w[k]!=null&&w[k]!=="")x[k]=String(w[k]);
 for(const k of TALL)if(w[k]!=null&&w[k]!==""&&isFinite(w[k]))x[k]=+w[k];
 if(w.ft&&typeof w.ft==="object")x.ft=Object.fromEntries(Object.entries(w.ft).filter(([k,t])=>(k==="_"||FELT.includes(k))&&isFinite(t)).map(([k,t])=>[k,+t]));
 if(x.cal)x.cal=kal(x.cal);if(x.navn)x.navn=x.navn.replace("6,5x55 SE","6,5x55");if(w.slettet)x.slettet=+w.slettet;return x}
const finn=id=>les().find(w=>w.id===id);
const alle=medSlettede=>les().filter(w=>medSlettede||!w.slettet);
function sett(w){const a=les(),i=a.findIndex(x=>x.id===w.id),x=rens(w);i<0?a.push(x):a[i]=x;skriv(a)}
const varsle=()=>window.Sky&&Sky.endret();
/* nytt våpen, hvis det ikke finnes fra før */
function leggTil(w){if(!gyldig(w)||finn(w.id))return;sett(w);varsle()}
/* endrer bare feltene som er oppgitt */
function oppdater(id,felt){const w=finn(id);if(!w)return;const n=rens({...w,...felt,endret:w.endret});
 if(JSON.stringify(n)===JSON.stringify(rens(w)))return;sett(merket(w,n,Date.now()));varsle()}
/* fra sikkerhetskopi: tar også tilbake slettede våpen */
function gjenopprett(w){if(!gyldig(w))return;const gml=finn(w.id),ny=rens({...gml,...rens(w),ft:undefined,slettet:0});sett(merket(gml||{},ny,Date.now()));varsle()}
function slett(id){oppdater(id,{slettet:Date.now()})}

const lyttere=[];
window.Sky&&Sky.ogsaa&&Sky.ogsaa({app:"vapen",klar:()=>true,aldriSlett:true,
 hent:()=>new Map(les().map(w=>[w.id,w])),tid:w=>w.endret||0,flett,
 bruk(ny){for(const[id,w]of ny)if(gyldig(w)&&w.id===id)sett(w);lyttere.forEach(f=>f())}});

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const STIL=`dialog.vapen{margin:auto;width:min(92vw,480px);max-height:90vh;overflow:auto;background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:10px;padding:16px;text-align:left}
dialog.vapen h2{font-size:16px;margin:0 0 4px}dialog.vapen h3{font-size:15px;color:var(--acc);margin:16px 0 0}dialog.vapen label{display:block;margin:10px 0 0;font-size:14px}dialog.vapen label[hidden],dialog.vapen div[hidden]{display:none}
dialog.vapen input,dialog.vapen select{display:block;width:100%;box-sizing:border-box;margin-top:4px;font-size:16px;padding:8px;text-align:left;border:1px solid var(--line)}
dialog.vapen button{display:block;width:100%;min-height:46px;margin:10px 0 0;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:600 16px -apple-system,system-ui,sans-serif}
dialog.vapen button.pri{background:var(--acc);border-color:var(--acc);color:var(--card)}`;
const vis=v=>v==null?"":String(v).replace(".",",");
const felt=(w,k,l,tall)=>`<label>${l}<input name="${k}" value="${esc(tall?vis(w[k]):w[k])}"${tall?' inputmode="decimal"':""}${k==="navn"?" required":""}></label>`;
/* Våpenkortet. w mangler id for nytt våpen. */
function dialog(w,ferdig){
 if(!document.getElementById("vapenstil")){const s=document.createElement("style");s.id="vapenstil";s.textContent=STIL;document.head.append(s)}
 const d=document.createElement("dialog");d.className="vapen";
 const type=w.type||(hagle(w)?"hagle":w.cal2?"kombi":"rifle");
 const egne=[...new Set([...les().map(x=>x.cal),w.cal].filter(c=>c&&!CALS.includes(c)&&!HAGLE.includes(c)))];
 const valg=(liste,valgt)=>`<option value="">Velg kaliber</option>${liste.map(c=>`<option${c===valgt?" selected":""}>${esc(c)}</option>`).join("")}<option value="*">Annet …</option>`;
 const liste=(t,valgt)=>valg([...new Set([...(t==="hagle"?[...HAGLE,...egne.filter(c=>hagle({cal:c}))]:[...CALS,...egne.filter(c=>!hagle({cal:c}))]),...(valgt?[valgt]:[])])],valgt);
 d.innerHTML=`<form><h2>${w.id?"Endre våpen":"Nytt våpen"}</h2>${felt(w,"navn","Våpen (merke, modell)")}
 <label>Type<select name="type">${[["rifle","Rifle"],["hagle","Hagle"],["kombi","Kombivåpen"]].map(([v,n])=>`<option value="${v}"${v===type?" selected":""}>${n}</option>`).join("")}</select></label>
 <label><span data-calnavn></span><select name="cal">${liste(type,w.cal)}</select></label><label hidden>Skriv kaliberet<input name="eget"></label>
 <label data-kombi>Haglekaliber<select name="cal2">${valg([...new Set([...HAGLE,...(w.cal2?[w.cal2]:[])])],w.cal2).replace('<option value="*">Annet …</option>','')}</select></label>
 <h3>Løp og utstyr</h3>${felt(w,"lop","Løpslengde (mm)",1)}<div data-rifle>${felt(w,"tw","Stigning (tommer)",1)}<label>Dreieretning<select name="dir"><option value="">Ikke angitt</option>${["Høyre","Venstre"].map(v=>`<option${v===w.dir?" selected":""}>${v}</option>`).join("")}</select></label></div>
 <div data-demper>${felt(w,"demper","Lyddemper")}</div>${felt(w,"sikte","Sikte")}<div data-rifle>${felt(w,"sh","Siktehøyde (cm)",1)}${felt(w,"click","Klikk (cm per 100 m)",1)}
 <h3>Patronmål</h3>${felt(w,"kammer","Maks patronlengde i kammer (mm)",1)}${felt(w,"magasin","Maks patronlengde i magasin (mm)",1)}${felt(w,"headspace","Headspace (mm)",1)}</div>
 <button class="pri">Lagre</button><button type="button" data-avbryt>Avbryt</button></form>`;
 document.body.append(d);const f=d.querySelector("form"),e=f.elements;
 e.cal.onchange=()=>{e.eget.parentNode.hidden=e.cal.value!=="*"};
 const vistype=()=>{const t=e.type.value;d.querySelector("[data-calnavn]").textContent=t==="kombi"?"Riflekaliber":"Kaliber";
  d.querySelector("[data-kombi]").hidden=t!=="kombi";d.querySelectorAll("[data-rifle]").forEach(x=>x.hidden=t==="hagle");d.querySelector("[data-demper]").hidden=t!=="rifle"};
 /* kaliberlisten følger typen; et valg som ikke passer, nullstilles */
 e.type.onchange=()=>{const v=e.cal.value,passer=v&&v!=="*"&&hagle({cal:v})===(e.type.value==="hagle");e.cal.innerHTML=liste(e.type.value,passer?v:"");e.cal.onchange();vistype()};
 vistype();
 d.querySelector("[data-avbryt]").onclick=()=>d.close();d.onclose=()=>d.remove();
 f.onsubmit=ev=>{ev.preventDefault();const x={};
  for(const k of TEKST)if(e[k])x[k]=e[k].value.trim();
  if(x.cal==="*")x.cal=e.eget.value.trim();
  if(x.type!=="kombi")x.cal2="";
  if(x.type!=="rifle")x.demper="";
  for(const k of TALL){const v=e[k].value.trim().replace(",",".");if(v&&!(+v>0))return alert("Siktehøyde, stigning og klikk må være tall over 0.");x[k]=v?+v:""}
  if(!x.navn)return;
  const id=w.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(finn(id))oppdater(id,x);else leggTil({...x,id,endret:Date.now()});
  d.close();ferdig&&ferdig(finn(id))};
 d.showModal()}
return{CALS,HAGLE,kal,hagle,kanLades,alle,finn,leggTil,oppdater,gjenopprett,slett,dialog,vedEndring:f=>lyttere.push(f)};
})();
