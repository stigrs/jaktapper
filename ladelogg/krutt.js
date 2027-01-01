/* Interpolering og ekstrapolering av brukerens egne kruttdata. Appen har ingen ladedata selv. */
window.Krutt=(()=>{
"use strict";
const NOKKEL="ll.krutt",FELT=["vekt","min","maks","vmin","vmaks"];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const t=String(v??"").trim().replace(",",".");return /^\d+(\.\d+)?$/.test(t)?+t:null};
const fmt=n=>n==null?"–":n.toFixed(1).replace(".",",");
const ren=r=>{if(!r||typeof r.id!=="string"||!/^[a-z0-9]+$/i.test(r.id))return null;
 return {id:r.id,endret:+r.endret||0,slettet:+r.slettet||0,krutt:String(r.krutt??""),kal:String(r.kal??""),lot:String(r.lot??""),kilde:String(r.kilde??""),
  rader:(Array.isArray(r.rader)?r.rader:[]).map(x=>Object.fromEntries(["kule",...FELT].map(k=>[k,String(x?.[k]??"")])))}};
const les=()=>{try{const a=JSON.parse(localStorage.getItem(NOKKEL));return Array.isArray(a)?a.map(ren).filter(Boolean):[]}catch(e){return[]}};
const skriv=a=>{try{localStorage.setItem(NOKKEL,JSON.stringify(a));return true}catch(e){alert("Kunne ikke lagre kruttdata.");return false}};
const sett=r=>skriv([...les().filter(x=>x.id!==r.id),r]);
const aktive=()=>les().filter(r=>!r.slettet).sort((a,b)=>(a.kal+a.krutt).localeCompare(b.kal+b.krutt,"nb"));
let valgt="",vekt="",red=null,tegnPaaNytt=()=>{};

/* rett linje gjennom de to nærmeste kulevektene; utenfor dataene bare et stykke */
const UTENFOR=20;
function regn(rader,v){
 const a=rader.map(r=>Object.fromEntries(FELT.map(k=>[k,num(r[k])]))).filter(r=>r.vekt&&r.min&&r.maks).sort((x,y)=>x.vekt-y.vekt);
 if(!a.length)return{feil:"Ingen komplette rader."};
 const lik=a.find(r=>Math.abs(r.vekt-v)<1e-9);if(lik)return{...lik,eksakt:true};
 const ute=v<a[0].vekt||v>a.at(-1).vekt,område=`${fmt(a[0].vekt)}–${fmt(a.at(-1).vekt)} grains`;
 if(a.length<2)return{feil:"Det trengs minst to kulevekter for å regne."};
 if(v<a[0].vekt-UTENFOR||v>a.at(-1).vekt+UTENFOR)return{feil:`Kulevekten er mer enn ${UTENFOR} grains utenfor dataene (${område}). Det regnes ikke ut noe.`};
 const i=ute?(v<a[0].vekt?1:a.length-1):a.findIndex(r=>r.vekt>v),l=a[i-1],h=a[i],t=(v-l.vekt)/(h.vekt-l.vekt),mid=k=>l[k]!=null&&h[k]!=null?l[k]+t*(h[k]-l[k]):null;
 const x={vekt:v,min:mid("min"),maks:mid("maks"),vmin:mid("vmin"),vmaks:mid("vmaks"),fra:[l.vekt,h.vekt],ute,område};
 return x.min>0&&x.min<=x.maks?x:{feil:"Linjen gir ingen gyldig ladning for denne vekten."};
}
function svar(){
 const d=aktive().find(r=>r.id===valgt),v=num(vekt);
 if(!d||!v)return '<p class="mu">Skriv inn kulevekten i grains.</p>';
 const x=regn(d.rader,v);if(x.feil)return `<p>${esc(x.feil)}</p>`;
 return `${x.ute?`<p class="kvarsel" role="alert"><b>⚠ Ekstrapolert.</b> Kulevekten er utenfor dataene (${x.område}). Tallene er mer usikre enn ved interpolering, og maks er ikke en trygg øvre grense. Bekreft med ladedata for kulen før du lader.</p>`:""}<div class="tiles"><div class="tile"><small>Start (grs)</small><b>${fmt(x.min)}</b></div><div class="tile"><small>${x.eksakt?"Maks":"Beregnet maks"} (grs)</small><b>${fmt(x.maks)}</b></div>
 <div class="tile"><small>Fart ved start (m/s)</small><b>${fmt(x.vmin)}</b></div><div class="tile"><small>Fart ved maks (m/s)</small><b>${fmt(x.vmaks)}</b></div></div>
 <p class="mu">${x.eksakt?"Tallene står slik i dataene dine for denne vekten.":`Beregnet ${x.ute?"ut fra":"mellom"} ${fmt(x.fra[0])} og ${fmt(x.fra[1])} grains. Dette er ikke testede ladedata.`} Start på startladningen og øk i små trinn. Stopp ved trykktegn. Beregningen tar bare hensyn til vekt. Kobberkuler, annen form eller setedybde kan gi høyere trykk.</p>`;
}
const felt=(k,l,v,e="")=>`<label class="kf">${l}<input data-kf="${k}" value="${esc(v)}"${e}></label>`;
function skjema(){
 const kal=[...new Set([...Vapen.CALS,red.kal].filter(Boolean))];
 return `<h2>${les().some(r=>r.id===red.id)?"Endre":"Nye"} kruttdata</h2>${felt("krutt","Krutt",red.krutt)}
 <label class="kf">Kaliber<select data-kf="kal"><option value="">Velg kaliber</option>${kal.map(c=>`<option${c===red.kal?" selected":""}>${esc(c)}</option>`).join("")}</select></label>
 ${felt("lot","Lot",red.lot)}${felt("kilde","Kilde",red.kilde)}
 ${red.rader.map((r,i)=>`<div class="krad"><b>Kule ${i+1}</b>${[["kule","Navn"],["vekt","Vekt (grs)"],["min","Min (grs)"],["maks","Maks (grs)"],["vmin","Fart min (m/s)"],["vmaks","Fart maks (m/s)"]].map(([k,l])=>`<label class="kf">${l}<input data-rad="${i}" data-kf="${k}" value="${esc(r[k])}"${k==="kule"?"":' inputmode="decimal"'}></label>`).join("")}${red.rader.length>1?`<button class="btn alt" data-kr="fjern" data-i="${i}">Fjern kule ${i+1}</button>`:""}</div>`).join("")}
 <button class="btn alt" data-kr="rad">＋ Kule</button><button class="btn" data-kr="lagre">Lagre kruttdata</button><button class="btn alt" data-kr="avbryt">Avbryt</button>
 ${les().some(r=>r.id===red.id)?'<button class="btn alt" data-kr="slett">Slett kruttdata</button>':""}`;
}
function html(){
 if(red)return skjema();
 const a=aktive();if(!a.some(r=>r.id===valgt))valgt=a[0]?.id||"";
 const d=a.find(r=>r.id===valgt);
 return `<h2>Beregn ladning</h2>${!d?'<p class="mu">Legg inn data for et krutt, med minst to kulevekter.</p>':
 `<select id="kvalg" aria-label="Kruttdata">${a.map(r=>`<option value="${r.id}"${r.id===valgt?" selected":""}>${esc(r.krutt)} · ${esc(r.kal)}</option>`).join("")}</select>
 <p class="mu">${[d.lot&&"Lot "+d.lot,d.kilde].filter(Boolean).map(esc).join(" · ")}</p>
 <label class="kf">Kulevekt (grs)<input id="kvekt" inputmode="decimal" value="${esc(vekt)}"></label><div id="ksvar" aria-live="polite">${svar()}</div>
 <button class="btn alt" data-kr="endre">Endre disse dataene</button>`}<button class="btn alt" data-kr="ny">＋ Nytt krutt</button>`;
}
function lagre(){
 if(!red.krutt.trim()||!red.kal)return alert("Fyll inn krutt og kaliber.");
 const rader=red.rader.filter(r=>FELT.some(k=>r[k].trim())),vekter=new Set();
 if(!rader.length)return alert("Legg inn minst én kule.");
 for(const r of rader){const[v,mi,ma,vi,va]=FELT.map(k=>num(r[k]));
  if(!v||!mi||!ma)return alert("Hver kule må ha vekt, min og maks som tall.");
  if(mi>ma)return alert("Min kan ikke være større enn maks.");
  if((r.vmin.trim()&&!vi)||(r.vmaks.trim()&&!va))return alert("Fart må være et tall.");
  if(vekter.has(v))return alert("To kuler har samme vekt. Lag heller et eget sett for den ene.");vekter.add(v)}
 if(!sett({...red,rader,endret:Date.now()}))return;
 valgt=red.id;red=null;window.Sky&&Sky.endret();tegnPaaNytt();
}
const tom=()=>({kule:"",vekt:"",min:"",maks:"",vmin:"",vmaks:""});
document.addEventListener("click",e=>{const b=e.target.closest("[data-kr]");if(!b)return;const a=b.dataset.kr;
 if(a==="ny"){red={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),krutt:"",kal:"",lot:"",kilde:"",slettet:0,rader:[tom(),tom()]};tegnPaaNytt();scrollTo(0,0)}
 if(a==="endre"){red=aktive().find(r=>r.id===valgt);tegnPaaNytt();scrollTo(0,0)}
 if(a==="rad"){red.rader.push(tom());tegnPaaNytt()}
 if(a==="fjern"){red.rader.splice(+b.dataset.i,1);tegnPaaNytt()}
 if(a==="avbryt"){red=null;tegnPaaNytt()}
 if(a==="lagre")lagre();
 if(a==="slett"&&confirm("Slette disse kruttdataene?")){sett({...red,slettet:Date.now(),endret:Date.now()});red=null;window.Sky&&Sky.endret();tegnPaaNytt()}});
document.addEventListener("input",e=>{const t=e.target;
 if(red&&t.dataset.kf){(t.dataset.rad!=null?red.rader[t.dataset.rad]:red)[t.dataset.kf]=t.value}
 if(t.id==="kvekt"){vekt=t.value;document.getElementById("ksvar").innerHTML=svar()}
 if(t.id==="kvalg"){valgt=t.value;tegnPaaNytt()}});

const st=document.createElement("style");st.textContent=".kvarsel{border:2px solid var(--acc);border-radius:10px;padding:10px 12px;margin:10px 0}label.kf{display:block;margin:8px 0 0;font-size:14px;width:auto}label.kf input,label.kf select{display:block;width:100%;box-sizing:border-box;margin-top:4px;font-size:16px}.krad{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:10px 0;background:var(--card)}";document.head.append(st);
window.Sky&&Sky.ogsaa&&Sky.ogsaa({app:"krutt",klar:()=>true,aldriSlett:true,
 hent:()=>new Map(les().map(r=>[r.id,r])),tid:r=>r.endret||0,
 bruk(ny){for(const[id,v]of ny){const r=ren(v);if(r&&r.id===id)sett(r)}if(!red)tegnPaaNytt()}});
return{html,regn,alle:les,redigerer:()=>!!red,avbryt:()=>{red=null},
 /* fra sikkerhetskopi: legger til og oppdaterer, sletter ingenting */
 hentInn(a){if(!Array.isArray(a))return;for(const r of a){const x=ren(r);if(x)sett({...x,endret:Date.now()})}window.Sky&&Sky.endret()},
 vedTegning:f=>tegnPaaNytt=f};
})();
