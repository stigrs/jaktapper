/* Felles sikkerhetskopi og synk for alle appene. Leser og skriver appenes egne lagre. */
"use strict";
const $=i=>document.getElementById(i);
const LISTER=["felles.vapen","felles.ammo","ll.krutt","stS"],ANDRE=["kbS","jaktlogg.v1"];
const DB={ladelogg:["ladelogg","s"],gruppeanalyse:["gruppeanalyse","res"],bilder:["jaktbilder","b"]};
const les=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const skriv=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const aapne=navn=>new Promise((ok,no)=>{const[db,lager]=DB[navn],q=indexedDB.open(db,1);q.onupgradeneeded=()=>q.result.createObjectStore(lager,navn==="ladelogg"?undefined:{keyPath:"id"});q.onsuccess=()=>ok([q.result,lager]);q.onerror=()=>no(q.error)});
async function idb(navn,modus,fn){const[d,lager]=await aapne(navn);try{return await new Promise((ok,no)=>{const t=d.transaction(lager,modus),r=fn(t.objectStore(lager));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
const gyldig=x=>x&&typeof x.id==="string"&&/^[\w:-]+$/.test(x.id);
/* legger til elementene som ikke finnes fra før */
function flettListe(gammel,ny){const har=new Set(gammel.map(x=>x.id)),til=(Array.isArray(ny)?ny:[]).filter(x=>gyldig(x)&&!har.has(x.id));return[[...gammel,...til],til.length]}

async function lag(){
 const data={};for(const k of[...LISTER,...ANDRE]){const v=les(k);if(v)data[k]=v}
 return{app:"jaktappene",versjon:1,dato:new Date().toISOString(),data,
  ladelogg:await idb("ladelogg","readonly",o=>o.get("state"))||null,
  gruppeanalyse:await idb("gruppeanalyse","readonly",o=>o.getAll()),
  bilder:await idb("bilder","readonly",o=>o.getAll())}}

async function gjenopprett(d){
 if(d?.app!=="jaktappene"||!d.data)throw new Error("Dette er ikke en felles sikkerhetskopi. Eldre filer henter du inne i den enkelte appen.");
 let n=0;const liste=(g,ny)=>{const[l,a]=flettListe(g||[],ny);n+=a;return l};
 for(const k of LISTER)if(d.data[k])skriv(k,liste(les(k),d.data[k]));
 const kb=d.data.kbS;if(kb?.p){const g=les("kbS");if(!g){skriv("kbS",kb);n+=kb.p.length}else{for(const k of["p","r"])g[k]=liste(g[k],kb[k]);g.z={...kb.z,...g.z};skriv("kbS",g)}}
 const j=d.data["jaktlogg.v1"];if(j?.turer){const g=les("jaktlogg.v1")||{turer:[],slettet:{},steder:{},stedSlettet:{}};
  g.turer=liste(g.turer,j.turer);for(const t of j.turer)if(g.slettet)delete g.slettet[t.id];
  g.steder={...j.steder,...g.steder};for(const s in j.steder||{})if(g.stedSlettet)delete g.stedSlettet[s];
  g.sjekk={...j.sjekk,...g.sjekk};skriv("jaktlogg.v1",g)}
 const ll=d.ladelogg;if(ll?.entries){const g=await idb("ladelogg","readonly",o=>o.get("state"));let ny=ll;
  if(g){ny={...g,entries:liste(g.entries,ll.entries),profiles:liste(g.profiles,ll.profiles),teller:{...g.teller}};for(const[a,t]of Object.entries(ll.teller||{}))ny.teller[a]=Math.max(t,ny.teller[a]||0)}else n+=ll.entries.length;
  await idb("ladelogg","readwrite",o=>o.put(ny,"state"))}
 for(const navn of["gruppeanalyse","bilder"]){const har=new Set((await idb(navn,"readonly",o=>o.getAllKeys())));const til=(d[navn]||[]).filter(x=>gyldig(x)&&!har.has(x.id));
  if(til.length)await idb(navn,"readwrite",o=>{for(const x of til)o.put(x)});n+=til.length}
 return n}

/* hver app synker sine egne data når den åpnes: åpne dem etter tur i en skjult ramme */
const APPER=[["jaktlogg","Jaktlogg"],["kulebane","Kulebane"],["ladelogg","Ladelogg"],["skytelogg","Skytelogg"],["gruppeanalyse","Gruppeanalyse"]];
const vent=ms=>new Promise(ok=>setTimeout(ok,ms));
async function synkApp(mappe){
 const f=document.createElement("iframe");f.title=mappe;f.src="../"+mappe+"/";document.body.append(f);
 try{let rolig=0;for(let i=0;i<240;i++){await vent(250);const s=f.contentWindow?.Sky;
   rolig=s?.runder?.()&&s.ledig()?rolig+1:0;if(rolig>=12)return !/^Ikke synkronisert/.test(s.status())}
  return false}finally{f.remove()}}
$("alle").onclick=async()=>{
 const st=t=>$("astat").textContent=t;if(!les("felles.sky"))return st("Logg inn først.");
 $("alle").disabled=true;const feil=[];
 for(const[mappe,navn]of APPER){st("Synkroniserer "+navn+" …");if(!await synkApp(mappe))feil.push(navn)}
 st(feil.length?"Ikke synkronisert: "+feil.join(", ")+". Åpne appen og se feilmeldingen.":"Alle appene er synkronisert.");$("alle").disabled=false};

$("kopi").onclick=async()=>{try{
 const navn="jaktappene-"+new Date().toLocaleDateString("sv")+".json",fil=new File([JSON.stringify(await lag())],navn,{type:"application/json"});
 if(navigator.canShare?.({files:[fil]})){try{await navigator.share({files:[fil]});return}catch(e){if(e.name==="AbortError")return}}
 const a=document.createElement("a");a.href=URL.createObjectURL(fil);a.download=navn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}catch(e){$("kstat").textContent="Kunne ikke lage sikkerhetskopi."}};
$("hent").onchange=async e=>{const fil=e.target.files[0];if(!fil)return;e.target.value="";
 try{const n=await gjenopprett(JSON.parse(await fil.text()));Sky.endret();$("kstat").textContent="Hentet "+n+" oppføringer som manglet. Trykk «Synkroniser alle appene»."}
 catch(x){$("kstat").textContent=x instanceof SyntaxError?"Filen er ikke gyldig.":x.message}};
Sky.tegn($("skyboks"));Sky.start(Ammo.adapter);
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("../sw.js");
