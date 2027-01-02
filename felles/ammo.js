/* Egne ammunisjonsnavn i våpenskapet. Sletting skjuler bare oppføringen. */
window.Ammo=(()=>{
"use strict";
const NOKKEL="felles.ammo",lyttere=[];
const rens=a=>a&&typeof a.id==="string"&&/^a[a-z0-9]+$/.test(a.id)&&a.navn?{id:a.id,navn:String(a.navn),cal:String(a.cal||""),lot:String(a.lot||""),slettet:+a.slettet||0,endret:+a.endret||0}:null;
const les=()=>{try{return (JSON.parse(localStorage.getItem(NOKKEL))||[]).map(rens).filter(Boolean)}catch(e){return[]}};
const skriv=l=>{try{localStorage.setItem(NOKKEL,JSON.stringify(l))}catch(e){alert("Kunne ikke lagre ammunisjonen.")}};
const sett=a=>skriv([...les().filter(x=>x.id!==a.id),a]);
const endret=()=>window.Sky&&Sky.endret();
return{
 alle:()=>les().filter(a=>!a.slettet),
 leggTil(a){const x=rens({...a,id:"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),endret:Date.now()});if(x){sett(x);endret()}},
 slett(id){const a=les().find(x=>x.id===id);if(a){sett({...a,slettet:Date.now(),endret:Date.now()});endret()}},
 rens,vedEndring:f=>lyttere.push(f),
 adapter:{app:"ammo",klar:()=>true,aldriSlett:true,hent:()=>new Map(les().map(a=>[a.id,a])),tid:a=>a.endret||0,
  bruk(ny){for(const[,a]of ny){const x=rens(a);if(x)sett(x)}lyttere.forEach(f=>f())}}};
})();
