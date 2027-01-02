/* Pakkeliste for jakt. Bare det som er endret eller krysset av lagres, i felles.sjekk, og tas med i sikkerhetskopi og synk. */
"use strict";
const SJEKK=[
 ["v","Våpen",["Rifle, magasin og ammunisjon","Hagle og ammunisjon"]],
 ["k","Påkledning",["Solbriller (hvis sol)","Ullsokker (to par)","Ullundertøy","Jaktklær etter vær (lydløse klær)","Jakthansker","Jaktstøvler","Jegercaps eller lue (oransje)","Jaktkniv"]],
 ["s","I sekken og lommer",["Jakttillatelse, storviltprøve, ettersøksavtale og våpenkort i vanntett pose","Mobil","Pose med turmiks, energibarer, pulverkaffe, skje og snyltekopp","Knivsliper","Vindsjekker","Engangshansker til slakting (2–4 par)","Strips (4 stk) og klyper til slakting","Viltnett og plastposer","Paracord med karabinkrok","Toalettpapir i vanntett pose","Førstehjelpspakke","Kompass","Fyrstikker, tennstål og knusk (vanntett pose)","Jervenduk","Sitteunderlag","Hodelykt","Batterier til hodelykt og kikkertsikte","Pusseklut til optikk","Klesskift i vanntett pose (ullsokker, undertrøye, lue, votter, buff)"]],
 ["e","Ekstra (avhengig av tur og årstid)",["Kart og kartmappe","Matpakke/turmat","Termos med varmt vann/kaffe","Tripodstol for postjakt","Skytestokk","Kikkert","Avstandsmåler","Termisk spotter","Jaktradio","Powerbank","GPS","Bålkjele","Gassbrenner og gass","Viltdrag (for hjort eller elg)","Viltsag (for større vilt enn rådyr)","Samekniv","Leatherman","Telt/tarp, sovepose og liggeunderlag","Reparasjonssaker (gaffateip, nål og tråd, smeltelim, skolisse)","Drikkeflaske"]],
 ["b","I bilen",["Ammunisjonsboks","Lader til jaktradio","Våpenfutteral","Pussesnor, våpenolje og pussefille","Tørkefille til våpen","Viltsekk","Våtservietter","Søppelsekk"]]];
let sjekkRediger=false;const sjekkLukket=new Set();
/* standardpunktene, overstyrt av det som er lagret */
function sjekkPunkter(){
 const alle=new Map;
 for(const[sek,,l]of SJEKK)l.forEach((tekst,i)=>alle.set(sek+i,{sek,tekst,nr:i}));
 for(const[id,v]of Object.entries(db.sjekk||{}))alle.set(id,v);
 return [...alle].filter(([,v])=>!v.borte).sort((a,b)=>a[1].nr-b[1].nr)}
function sjekkEndre(id,felt){
 const gammel=(db.sjekk||={})[id]||Object.fromEntries(sjekkPunkter())[id]||{};
 db.sjekk[id]={...gammel,...felt,endret:Date.now()};lagre()}
function sjekkRens(v){return v&&SJEKK.some(s=>s[0]===v.sek)&&typeof v.tekst==="string"?{sek:v.sek,tekst:v.tekst,nr:+v.nr||0,av:!!v.av,borte:!!v.borte,endret:+v.endret||0}:null}
function sjekkVis(){
 const p=sjekkPunkter(),fast=p.filter(([,v])=>v.sek!=="e");
 const rad=([id,v])=>sjekkRediger
  ?`<div class="sj"><input data-sjtekst="${h(id)}" value="${h(v.tekst)}" aria-label="Punkt"><button data-sjbort="${h(id)}">Fjern</button></div>`
  :`<label class="sj"><input type="checkbox" data-sjav="${h(id)}"${v.av?" checked":""}><span>${h(v.tekst)}</span></label>`;
 m.innerHTML=`<div class="kn"><button data-v="hjem">‹ Verktøy</button></div><h1>Pakkeliste</h1><p class="svak">${fast.filter(([,v])=>v.av).length} av ${fast.length} pakket, uten «Ekstra».</p>
 ${SJEKK.map(([sek,navn])=>{const l=p.filter(([,v])=>v.sek===sek);
  return `<details class="gr" data-sjsek="${sek}"${sjekkLukket.has(sek)?"":" open"}><summary><span>${navn}</span><span class="svak">${l.filter(([,v])=>v.av).length}/${l.length}</span></summary>${l.map(rad).join("")}${sjekkRediger?`<div class="sj"><input data-sjny="${sek}" placeholder="Nytt punkt" aria-label="Nytt punkt i ${navn}"><button data-sjleggtil="${sek}">Legg til</button></div>`:""}</details>`}).join("")}
 <div class="kn">${sjekkRediger?'<button class="prim" data-sj="ferdig">Ferdig</button>':'<button class="prim" data-sj="null">Nullstill avkryssing</button><button data-sj="rediger">Endre lista</button>'}</div>`}
function sjekkTegn(){const y=scrollY;sjekkVis();scrollTo(0,y)}
function sjekkLeggTil(sek){
 const felt=document.querySelector(`[data-sjny="${sek}"]`),tekst=felt.value.trim();if(!tekst)return;
 const nr=Math.max(-1,...sjekkPunkter().filter(([,v])=>v.sek===sek).map(([,v])=>v.nr))+1;
 sjekkEndre("n"+Date.now().toString(36),{sek,tekst,nr});sjekkTegn()}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.sj==="rediger"||d.sj==="ferdig"){sjekkRediger=d.sj==="rediger";sjekkTegn()}
 if(d.sj==="null"&&confirm("Fjerne alle kryss?")){for(const[id,v]of sjekkPunkter())if(v.av)sjekkEndre(id,{av:false});sjekkTegn()}
 if(d.sjbort&&confirm("Fjerne punktet fra lista?")){sjekkEndre(d.sjbort,{borte:true});sjekkTegn()}
 if(d.sjleggtil)sjekkLeggTil(d.sjleggtil)});
document.addEventListener("change",e=>{const d=e.target.dataset;
 if(d.sjav){sjekkEndre(d.sjav,{av:e.target.checked});sjekkTegn()}
 if(d.sjtekst){const t=e.target.value.trim();if(t)sjekkEndre(d.sjtekst,{tekst:t});else e.target.value=Object.fromEntries(sjekkPunkter())[d.sjtekst].tekst}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset?.sjny)sjekkLeggTil(e.target.dataset.sjny)});
document.addEventListener("toggle",e=>{const s=e.target.dataset?.sjsek;if(s)e.target.open?sjekkLukket.delete(s):sjekkLukket.add(s)},true);
