/* Egne ammunisjonsnavn i våpenskapet. Å fjerne ammunisjon skjuler bare navnet; ingenting slettes i appene den kommer fra. */
window.Ammo=(()=>{
"use strict";
const NOKKEL="felles.ammo",lyttere=[];
const rens=a=>{if(!a||typeof a.id!=="string"||!/^a[a-z0-9]+$/i.test(a.id)||!a.navn)return null;
 const x={id:a.id,navn:String(a.navn),cal:String(a.cal||""),lot:String(a.lot||""),slettet:+a.slettet||0,endret:+a.endret||0};
 if(a.skjult)x.skjult=1;
 if(a.fra==="ladelogg"){x.fra="ladelogg";for(const k of["vekt","v0"])if(+a[k]>0)x[k]=+a[k]}return x};
const tall=v=>{const n=parseFloat(String(v??"").replace(",","."));return n>0?n:0};
/* en ladning fra Ladelogg slik den står i våpenskapet. Vekt i gram, V0 i m/s. */
function fraLadning(e,cal){
 const vekt=tall(e.ku_vekt)*(e.ku_vekt_u==="g"?1:.06479891),v0=tall(e.pa_v0)*(e.pa_v0_u==="fps"?.3048:1);
 return rens({id:"al"+String(e.id).replace(/[^a-z0-9]/gi,""),fra:"ladelogg",cal:e.ku_kal||cal||"",lot:e.nr||"",vekt:Math.round(vekt*100)/100,v0:Math.round(v0),
  navn:[e.nr&&"Lot "+e.nr,e.ku_prod,e.ku_type,e.ku_vekt&&e.ku_vekt+" "+(e.ku_vekt_u||"grs")].filter(Boolean).join(" ")||"Ladning"})}
const uten=a=>JSON.stringify({...a,endret:0});
const nk=cal=>cal==="6,5x55 SE"?"6,5x55":String(cal||"");
/* samme navn og kaliber gir samme merke på alle enheter */
function merkeId(cal,navn){let a=5381,b=52711;for(const c of nk(cal)+"|"+navn){const k=c.codePointAt(0);a=(a*33^k)>>>0;b=(b*31+k)>>>0}return "ax"+a.toString(36)+"x"+b.toString(36)}
const les=()=>{try{return (JSON.parse(localStorage.getItem(NOKKEL))||[]).map(rens).filter(Boolean)}catch(e){return[]}};
const skriv=l=>{try{localStorage.setItem(NOKKEL,JSON.stringify(l))}catch(e){alert("Kunne ikke lagre ammunisjonen.")}};
const sett=a=>skriv([...les().filter(x=>x.id!==a.id),a]);
const endret=()=>window.Sky&&Sky.endret();
return{
 alle(){const l=les(),bort=new Set(l.filter(a=>a.skjult&&!a.slettet).map(a=>a.id));return l.filter(a=>!a.skjult&&!a.slettet&&!bort.has(merkeId(a.cal,a.navn)))},
 fjernede:()=>les().filter(a=>a.skjult&&!a.slettet),
 erSkjult:(cal,navn)=>les().some(a=>a.id===merkeId(cal,navn)&&!a.slettet),
 skjul(cal,navn){const x=rens({id:merkeId(cal,navn),navn,cal:nk(cal),skjult:1,endret:Date.now()});if(x){sett(x);endret()}},
 vis(cal,navn){this.slett(merkeId(cal,navn))},
 leggTil(a){const x=rens({...a,id:"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),endret:Date.now()});if(x){sett(x);this.vis(x.cal,x.navn);endret()}},
 slett(id){const a=les().find(x=>x.id===id);if(a&&!a.slettet){sett({...a,slettet:Date.now(),endret:Date.now()});endret()}},
 rens,vedEndring:f=>lyttere.push(f),
 /* Ladelogg holder sine merkede ladninger oppdatert her. Bare et uttrykkelig fjernet kryss (false) tar dem ut,
    så et tomt eller gammelt lager i Ladelogg ikke tømmer våpenskapet. */
 publiser(ladninger,kaliber){const l=les();let nytt=false;
  for(const e of ladninger){const ny=fraLadning(e,kaliber(e));if(!ny)continue;const i=l.findIndex(x=>x.id===ny.id),gml=l[i];
   if(e.skap===true){if(gml?.slettet)this.vis(ny.cal,ny.navn);
    if(!gml||uten(gml)!==uten(ny)){const x={...ny,endret:Date.now()};i<0?l.push(x):l[i]=x;nytt=true}}
   else if(e.skap===false&&gml&&!gml.slettet){l[i]={...gml,slettet:Date.now(),endret:Date.now()};nytt=true}}
  if(nytt){skriv(l);endret()}},
 fjernLadning(id){this.slett("al"+String(id).replace(/[^a-z0-9]/gi,""))},
 adapter:{app:"ammo",klar:()=>true,aldriSlett:true,hent:()=>new Map(les().map(a=>[a.id,a])),tid:a=>a.endret||0,
  bruk(ny){for(const[,a]of ny){const x=rens(a);if(x)sett(x)}lyttere.forEach(f=>f())}}};
})();
