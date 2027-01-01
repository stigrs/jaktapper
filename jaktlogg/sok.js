/* Skuddplass, ettersøk og bilder på en tur.
   Skudd og ettersøk ligger i turen (t.sok). Bildene ligger i IndexedDB og synkes som en egen samling. */
"use strict";
const UTFALL=["Ikke nødvendig","Funnet","Ikke funnet"];
function sokRens(l){
 const pos=p=>p&&isFinite(p.lat)&&isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180?{lat:+p.lat,lon:+p.lon}:null;
 return (Array.isArray(l)?l:[]).map(s=>({skudd:pos(s?.skudd),funn:pos(s?.funn),reaksjon:String(s?.reaksjon??""),utfall:UTFALL.includes(s?.utfall)?s.utfall:"",merk:String(s?.merk??"")}))
  .filter(s=>s.skudd||s.funn||s.reaksjon||s.utfall||s.merk)}
const meter=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return Math.round(12742000*Math.asin(Math.sqrt(x)))};
const posTekst=p=>p?p.lat.toFixed(5)+", "+p.lon.toFixed(5):"";
const kartlenke=(p,navn)=>p?`<a href="https://maps.apple.com/?ll=${p.lat},${p.lon}&q=${encodeURIComponent(navn)}" target="_blank" rel="noopener">${navn} på kart</a>`:"";
const sokTekst=s=>[s.utfall&&"Ettersøk: "+s.utfall.toLowerCase(),s.reaksjon&&"Reaksjon: "+s.reaksjon,s.skudd&&"Skuddplass "+posTekst(s.skudd),s.funn&&"Funnsted "+posTekst(s.funn),s.skudd&&s.funn&&meter(s.skudd,s.funn)+" m mellom",s.merk].filter(Boolean).join(". ");

/* ---------- bildelageret ---------- */
const bilder=new Map();let bildeDb=null;
const bildeTx=(modus,fn)=>new Promise((ok,no)=>{if(!bildeDb)return no(new Error("Bildelageret er ikke tilgjengelig."));const t=bildeDb.transaction("b",modus);fn(t.objectStore("b"));t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)});
const bildeKlar=new Promise(ok=>{try{const q=indexedDB.open("jaktbilder",1);q.onupgradeneeded=()=>q.result.createObjectStore("b",{keyPath:"id"});q.onerror=()=>ok(false);
 q.onsuccess=()=>{bildeDb=q.result;const r=bildeDb.transaction("b").objectStore("b").getAll();r.onsuccess=()=>{for(const b of r.result)bilder.set(b.id,b);ok(true)};r.onerror=()=>ok(false)}}catch(e){ok(false)}});
const bildeRens=b=>b&&typeof b.id==="string"&&/^b[a-z0-9]+$/.test(b.id)&&typeof b.tur==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.data)?{id:b.id,tur:b.tur,data:b.data,endret:+b.endret||0}:null;
async function bildeSkriv(nye,bort){
 await bildeTx("readwrite",o=>{for(const b of nye)o.put(b);for(const id of bort)o.delete(id)});
 for(const b of nye)bilder.set(b.id,b);for(const id of bort)bilder.delete(id)}
const turBilder=tur=>[...bilder.values()].filter(b=>b.tur===tur).sort((a,b)=>a.id.localeCompare(b.id));
async function bildeSlett(ids){
 if(!ids.length)return;const naa=Date.now();for(const id of ids)(db.bildeSlettet||={})[id]=naa;
 await bildeSkriv([],ids)}
const bildeSlettTur=tur=>bildeSlett(turBilder(tur).map(b=>b.id)).then(()=>lagre()).catch(()=>{});
async function bildeImport(l){
 await bildeKlar;const nye=(Array.isArray(l)?l:[]).map(bildeRens).filter(b=>b&&!bilder.has(b.id)&&!db.bildeSlettet?.[b.id]);
 if(nye.length){await bildeSkriv(nye,[]);window.etterLagring?.()}}
function krymp(fil){return new Promise((ok,no)=>{const url=URL.createObjectURL(fil),i=new Image;
 i.onload=()=>{const s=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL("image/jpeg",.75))};
 i.onerror=()=>{URL.revokeObjectURL(url);no(new Error("Kunne ikke lese bildet."))};i.src=url})}

/* ---------- skjemaet ---------- */
let utkast={sok:[],nye:[],bort:[]};
function sokStart(t){utkast={sok:sokRens(t.sok).map(s=>({...s})),nye:[],bort:[]}}
function sokFelt(){
 const pos=(s,i,k,navn)=>`<label>${navn}</label><div class="sokpos"><input data-sokpos="${k}" data-i="${i}" value="${posTekst(s[k])}" placeholder="60.12345, 10.12345" aria-label="${navn}"><button type="button" data-sokgps="${k}" data-i="${i}">Her jeg står</button></div>`;
 return utkast.sok.map((s,i)=>`<div class="kort">${pos(s,i,"skudd","Skuddplass")}${pos(s,i,"funn","Funnsted")}
 ${s.skudd&&s.funn?`<p class="svak">${meter(s.skudd,s.funn)} m fra skuddplass til funnsted.</p>`:""}
 <label>Reaksjon på viltet<input data-sok="reaksjon" data-i="${i}" value="${h(s.reaksjon)}"></label>
 <label>Ettersøk<select data-sok="utfall" data-i="${i}">${["",...UTFALL].map(u=>`<option value="${u}"${u===s.utfall?" selected":""}>${u||"Ikke angitt"}</option>`).join("")}</select></label>
 <label>Om ettersøket<textarea data-sok="merk" data-i="${i}">${h(s.merk)}</textarea></label>
 <div class="kn"><button type="button" data-sokbort="${i}">Fjern</button></div></div>`).join("")+`<div class="kn"><button type="button" data-sokny>Legg til skudd</button></div>`}
const miniatyr=(b,fjern)=>`<figure><img src="${b.data}" alt="Bilde av turen" data-stor="${b.id}">${fjern?`<button type="button" data-bildebort="${b.id}">Fjern</button>`:""}</figure>`;
const bildeFelt=tur=>`<div class="bilder">${[...turBilder(tur).filter(b=>!utkast.bort.includes(b.id)),...utkast.nye].map(b=>miniatyr(b,true)).join("")}</div><label>Legg til bilde<input type="file" id="bildefil" accept="image/*" multiple></label>`;
function sokSkjema(t){
 sokStart(t);const ant=utkast.sok.length,bant=turBilder(t.id).length;
 return `<details class="meny"${ant?" open":""}><summary>Skuddplass og ettersøk</summary><div id="sokfelt">${sokFelt()}</div></details>
 <details class="meny"${bant?" open":""}><summary>Bilder</summary><div id="bildefelt" data-tur="${h(t.id||"")}">${bildeFelt(t.id)}</div></details>`}
const sokTegn=()=>document.getElementById("sokfelt").innerHTML=sokFelt();
const bildeTegn=()=>{const f=document.getElementById("bildefelt");f.innerHTML=bildeFelt(f.dataset.tur)};
async function sokLagre(tur){
 const nye=utkast.nye.map(b=>({...b,tur})),bort=utkast.bort;utkast={sok:[],nye:[],bort:[]};
 try{if(nye.length)await bildeSkriv(nye,[]);await bildeSlett(bort);if(nye.length||bort.length){db.ulagret=true;lagre()}}
 catch(e){alert("Kunne ikke lagre bildene. Sjekk ledig plass.")}}
function sokKort(t){
 const s=sokRens(t.sok),b=turBilder(t.id);
 return (s.length?`<dl>${s.map(x=>`<dt>Skudd og ettersøk</dt><dd>${h(sokTekst(x))}<br>${[kartlenke(x.skudd,"Skuddplass"),kartlenke(x.funn,"Funnsted")].filter(Boolean).join(" · ")}</dd>`).join("")}</dl>`:"")+(b.length?`<div class="bilder">${b.map(x=>miniatyr(x)).join("")}</div>`:"")}

function settPosisjon(i,k,p){utkast.sok[i][k]=p;endretSkjema=true;sokTegn()}
document.addEventListener("click",e=>{
 const d=e.target.dataset;if(!d)return;
 if(d.stor){const o=document.createElement("div");o.className="stor";const i=new Image;i.src=bilder.get(d.stor)?.data||utkast.nye.find(b=>b.id===d.stor)?.data;i.alt="Bilde av turen";o.append(i);o.onclick=()=>o.remove();document.body.append(o)}
 if("sokny" in d){utkast.sok.push({skudd:null,funn:null,reaksjon:"",utfall:"",merk:""});sokTegn()}
 if("sokbort" in d&&confirm("Fjerne skuddet?")){utkast.sok.splice(+d.sokbort,1);endretSkjema=true;sokTegn()}
 if(d.sokgps){const s=utkast.sok[+d.i];e.target.textContent="Henter …";
  navigator.geolocation.getCurrentPosition(p=>{const i=utkast.sok.indexOf(s);if(i>=0&&document.getElementById("sokfelt"))settPosisjon(i,d.sokgps,{lat:+p.coords.latitude.toFixed(5),lon:+p.coords.longitude.toFixed(5)})},
  ()=>{alert("Fikk ikke posisjon. Skriv inn koordinatene.");if(document.getElementById("sokfelt"))sokTegn()},{enableHighAccuracy:true,timeout:20000})}
 if(d.bildebort&&confirm("Fjerne bildet?")){const n=utkast.nye.findIndex(b=>b.id===d.bildebort);n<0?utkast.bort.push(d.bildebort):utkast.nye.splice(n,1);endretSkjema=true;bildeTegn()}});
document.addEventListener("input",e=>{const d=e.target.dataset;if(d?.sok)utkast.sok[+d.i][d.sok]=e.target.value});
document.addEventListener("change",async e=>{
 const d=e.target.dataset;
 if(d?.sokpos){const v=e.target.value.trim(),x=v.match(/^(-?\d+(?:\.\d+)?)[\s,;]+(-?\d+(?:\.\d+)?)$/);
  if(!v)settPosisjon(+d.i,d.sokpos,null);else if(x&&Math.abs(x[1])<=90&&Math.abs(x[2])<=180)settPosisjon(+d.i,d.sokpos,{lat:+x[1],lon:+x[2]});else{alert("Skriv som 60.12345, 10.12345 (punktum som desimaltegn).");sokTegn()}}
 if(e.target.id==="bildefil"){const u=utkast,filer=[...e.target.files];
  for(const [n,f] of filer.entries()){try{const data=await krymp(f);if(u!==utkast)return;u.nye.push({id:"b"+Date.now().toString(36)+n+Math.random().toString(36).slice(2,6),tur:"",data,endret:Date.now()});endretSkjema=true}catch(x){alert(x.message)}}
  if(u===utkast&&document.getElementById("bildefelt"))bildeTegn()}});
