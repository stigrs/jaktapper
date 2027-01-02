/* Felles skylagring (Firebase REST) for jaktappene. Passordet lagres aldri. */
window.Sky=(()=>{
"use strict";
const NOKKEL="felles.sky",DEL=300000;
const ekstra=[];let runder=0,a=null,status="",synker=false,igjen=false,timer,boks=null;
const les=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const skriv=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const konto=()=>les(NOKKEL);
const metanokkel=(a,k)=>"sky.meta."+a.app+"."+k.projectId+"."+k.uid;
const stabil=v=>Array.isArray(v)?"["+v.map(x=>stabil(x===undefined?null:x)).join(",")+"]":v&&typeof v==="object"?"{"+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+stabil(v[k])).join(",")+"}":JSON.stringify(typeof v==="number"&&!isFinite(v)?null:v);
const hash=s=>{let x=2166136261,y=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);x=Math.imul(x^c,16777619);y=Math.imul(y,33)^c}return (x>>>0).toString(36)+"-"+(y>>>0).toString(36)+"-"+s.length.toString(36)};

/* Appene melder fra om det brukeren sletter. Bare meldte slettinger går videre til skyen. */
const slettenokkel=a=>"sky.slettet."+a.app;
function slettet(ids){if(!a||!ids.length)return;const l=les(slettenokkel(a))||{},naa=Date.now();for(const id of ids)l[id]=naa;skriv(slettenokkel(a),l)}

/* Noterer hva som er endret eller slettet på denne enheten, og når. */
function merk(a){
 const k=konto();if(!k||!a||!a.klar())return null;
 const mk=metanokkel(a,k);let m=les(mk)||{alt:{},synket:false};
 const lokal=a.hent(),naa=Date.now();
 for(const[id,v]of lokal){const h=hash(stabil(v)),x=m.alt[id];if(!x||x.s||x.h!==h)m.alt[id]={h,t:x||m.synket?naa:a.tid?a.tid(v):0}}
 const borte=new Map(a.aldriSlett?[]:[...Object.entries(les(slettenokkel(a))||{}),...(a.slettede?a.slettede():[])]);
 for(const[id,t]of borte)if(!lokal.has(id)&&!m.alt[id]?.s)m.alt[id]={s:1,t};
 // Mangler noe uten at det er slettet av brukeren (tømt lager), hentes det ned igjen fra skyen
 for(const id in m.alt)if(!m.alt[id].s&&!lokal.has(id))delete m.alt[id];
 skriv(mk,m);return{m,lokal,mk};
}

const rot=k=>`https://firestore.googleapis.com/v1/projects/${k.projectId}/databases/(default)/documents/users/${k.uid}`;
async function token(k){
 const r=await fetch("https://securetoken.googleapis.com/v1/token?key="+k.apiKey,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"refresh_token",refresh_token:k.refresh})});
 if(!r.ok)throw new Error(r.status<500?"Innloggingen er utløpt. Logg ut og inn igjen.":"Firebase svarer ikke. Prøv igjen senere.");
 const j=await r.json();const n=konto();if(n&&n.uid===k.uid){n.refresh=j.refresh_token;skriv(NOKKEL,n)}return j.id_token;
}
async function kall(t,url,valg={}){
 const r=await fetch(url,{...valg,headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"}});
 if(r.status===403)throw new Error("Ingen tilgang. Sjekk reglene og UID i Firebase.");
 if(r.status===404&&(!valg.method||valg.method==="DELETE"))return null;
 if(!r.ok)throw new Error("Firebase svarte "+r.status+". Sjekk at databasen er opprettet.");
 return valg.method==="DELETE"?null:r.json();
}
const S=s=>({stringValue:s}),I=n=>({integerValue:String(n)});
const pakk=id=>id.replace(/%/g,"%25").replace(/\//g,"%2F"),utpakk=n=>n.replace(/%2F/g,"/").replace(/%25/g,"%");
const url=(k,samling,id)=>rot(k)+"/"+samling+"/"+encodeURIComponent(pakk(id));
async function liste(t,k,a){
 const ut=new Map;let side="";
 do{const j=await kall(t,rot(k)+"/"+a.app+"?pageSize=300&mask.fieldPaths=t&mask.fieldPaths=s&mask.fieldPaths=h&mask.fieldPaths=n"+(side?"&pageToken="+encodeURIComponent(side):""));
  for(const d of j?.documents||[]){const f=d.fields;ut.set(utpakk(d.name.split("/").pop()),{t:+f.t.integerValue,s:f.s?1:0,h:f.h?.stringValue,n:+(f.n?.integerValue||1)})}side=j?.nextPageToken}while(side);
 return ut;
}
async function hentVerdi(t,k,id,r,a){
 let tekst=(await kall(t,url(k,a.app,id))).fields.j.stringValue;
 for(let i=1;i<r.n;i++){const d=await kall(t,url(k,a.app+"_deler",id+"~"+r.h+"~"+i));if(!d)throw new Error("En del mangler i skyen. Prøv igjen fra den andre enheten.");tekst+=d.fields.j.stringValue}
 return JSON.parse(tekst);
}
async function lagreVerdi(t,k,id,x,v,gammel,a){
 const f={t:I(x.t)};let n=0;
 if(x.s)f.s={booleanValue:true};
 else{const tekst=stabil(v);n=Math.max(1,Math.ceil(tekst.length/DEL));
  for(let i=1;i<n;i++)await kall(t,url(k,a.app+"_deler",id+"~"+x.h+"~"+i),{method:"PATCH",body:JSON.stringify({fields:{j:S(tekst.slice(i*DEL,(i+1)*DEL))}})});
  f.h=S(x.h);f.n=I(n);f.j=S(tekst.slice(0,DEL))}
 await kall(t,url(k,a.app,id),{method:"PATCH",body:JSON.stringify({fields:f})});
 if(gammel&&!gammel.s&&gammel.h!==x.h)for(let i=1;i<gammel.n;i++)await kall(t,url(k,a.app+"_deler",id+"~"+gammel.h+"~"+i),{method:"DELETE"});
}

const opptatt=()=>/^(TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||(document.activeElement?.tagName==="INPUT"&&!/^(button|submit|checkbox|file)$/.test(document.activeElement.type));
function sett(s){status=s;const e=boks&&boks.querySelector("[data-status]");if(e)e.textContent=s;if(!boks)varsle(s)}
/* appene har ingen skyboks: feil vises øverst, med lenke til siden der man logger inn */
function varsle(s){let v=document.getElementById("skyvarsel");
 if(/^Ikke synkronisert/.test(s)){if(!v){v=document.createElement("a");v.id="skyvarsel";v.href="../sikkerhet/";v.setAttribute("role","status");v.style.cssText="display:block;margin:8px 0;padding:10px 12px;border:1px solid var(--acc);border-radius:8px;color:var(--acc);font:600 14px -apple-system,system-ui,sans-serif;text-decoration:none";document.body.prepend(v)}v.textContent="⚠ "+s+" ›"}
 else if(/^Synkronisert/.test(s))v?.remove()}

async function synk(){
 const k=konto();if(!k||!a||!a.klar())return;
 if(synker){igjen=true;return}
 synker=true;sett("Synkroniserer …");
 try{
  const t=await token(k);
  for(const samling of [...ekstra,a])if(!await synkEn(t,k,samling))return;
  const nk=konto();if(nk){nk.sist=Date.now();skriv(NOKKEL,nk)}
  sett("Synkronisert "+new Date().toLocaleString("nb",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}));
 }catch(e){sett(navigator.onLine===false||e instanceof TypeError?"Ikke synkronisert: ingen nettforbindelse.":"Ikke synkronisert: "+e.message)}
 finally{runder++;synker=false;if(igjen){igjen=false;planlegg(200)}}
}
async function synkEn(t,k,a){
  if(a.flytt)await a.flytt(k.uid,sti=>kall(t,rot(k)+sti));
  const fjern=await liste(t,k,a),hentet=new Map;
  let s=merk(a);if(!s)return false;
  for(const[id,r]of fjern){const l=s.m.alt[id],ulik=!r.s&&!(l&&!l.s&&l.h===r.h);if(ulik&&(!l||r.t>l.t||(a.flett&&!l.s)))hentet.set(id,await hentVerdi(t,k,id,r,a))}
  // Herfra og til data er lagret: ingen await, så endringer underveis ikke går tapt
  s=merk(a);if(!s||konto()?.uid!==k.uid)return false;
  const{m,lokal,mk}=s,sett_=new Map,slett=[],opp=[];
  if(!m.synket&&a.urort)for(const id of a.urort(fjern,lokal)){lokal.delete(id);delete m.alt[id];slett.push(id)}
  for(const id of new Set([...Object.keys(m.alt),...fjern.keys()])){
   const l=m.alt[id],r=fjern.get(id);
   if(!r){if(l)opp.push(id);continue}
   // Endret begge steder: slå sammen felt for felt
   if(a.flett&&hentet.has(id)&&lokal.has(id)&&l&&!l.s&&!r.s&&l.h!==r.h){
    const v=a.flett(lokal.get(id),hentet.get(id)),h=hash(stabil(v));
    if(h!==l.h)sett_.set(id,v);
    if(h!==r.h){opp.push(id);m.alt[id]={h,t:Math.max(Date.now(),r.t+1)}}else m.alt[id]={h,t:r.t};
    continue}
   if(l&&((l.s&&r.s)||(!l.s&&!r.s&&l.h===r.h))){l.t=Math.max(l.t,r.t);continue}
   if(l&&l.t>=r.t){opp.push(id);continue}
   if(r.s){if(lokal.has(id))slett.push(id);m.alt[id]={s:1,t:r.t}}
   else if(hentet.has(id)){sett_.set(id,hentet.get(id));m.alt[id]={h:r.h,t:r.t}}
  }
  if((sett_.size||slett.length)&&opptatt()){sett("Venter til du er ferdig med å skrive …");planlegg(5000);return false}
  if(sett_.size||slett.length){
   await a.bruk(sett_,slett);
   const etter=a.hent();for(const id of sett_.keys())if(etter.has(id))m.alt[id].h=hash(stabil(etter.get(id)));
  }
  skriv(mk,m);
  const verdier=a.hent();
  for(const id of opp){const x=m.alt[id];if(!x.s&&!verdier.has(id))continue;await lagreVerdi(t,k,id,x,verdier.get(id),fjern.get(id),a)}
  const n=les(mk);if(n){n.synket=true;skriv(mk,n)}
  return true;
}
function planlegg(ms=1500){clearTimeout(timer);timer=setTimeout(synk,ms)}
function endret(){skriv("felles.kopi.endret",Date.now());if(!a||!konto())return;for(const samling of [...ekstra,a])merk(samling);planlegg()}

const REGLER=uid=>`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null
        && request.auth.uid == uid
        && uid == '${uid}';
    }
  }
}`;
async function loggInn(oppsett,epost,passord){
 const f=n=>oppsett.match(new RegExp(n+"[\"']?\\s*:\\s*[\"']([^\"']+)[\"']"))?.[1],apiKey=f("apiKey"),projectId=f("projectId");
 if(!/^[\w-]+$/.test(apiKey||"")||!/^[a-z0-9-]+$/.test(projectId||""))throw new Error("Fant ikke apiKey og projectId. Lim inn hele firebaseConfig.");
 const r=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key="+apiKey,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:epost,password:passord,returnSecureToken:true})});
 const j=await r.json();
 if(!r.ok)throw new Error("Innlogging feilet. Sjekk e-post, passord og oppsett. ("+(j.error?.message||r.status)+")");
 skriv(NOKKEL,{apiKey,projectId,epost,uid:j.localId,refresh:j.refreshToken});
}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CSS=`.sky{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px;margin:10px 0;text-align:left;font-size:14px}
.sky h2{font-size:16px;margin:0 0 8px}.sky p{margin:8px 0}.sky ol{padding-left:20px;margin:8px 0}.sky li{margin:6px 0;list-style:decimal}
.sky label{display:block;margin:10px 0 4px}.sky input,.sky textarea{display:block;width:100%;box-sizing:border-box;min-height:44px;font:16px -apple-system,system-ui,sans-serif;color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:8px;text-align:left}
.sky textarea{min-height:90px}.sky button{display:block;width:100%;min-height:44px;margin:10px 0 0;font:600 16px -apple-system,system-ui,sans-serif;color:var(--fg);background:var(--card);border:1px solid var(--line);border-radius:8px}
.sky button.pri{background:var(--acc);border-color:var(--acc);color:var(--card)}.sky details{border:0;padding:0;background:none}.sky summary{display:list-item;font-weight:600;min-height:32px;cursor:pointer}`;
function tegn(el){
 boks=el;if(!el)return;const k=konto();
 el.innerHTML=`<div class="sky"><h2>Skylagring (Firebase)</h2>${k?`<p>Innlogget som ${esc(k.epost)} i prosjektet ${esc(k.projectId)}.</p><p data-status role="status">${esc(status)}</p><button type="button" class="pri" data-sky="synk">Synkroniser nå</button><button type="button" data-sky="ut">Logg ut</button>`:
 `<p>Valgfritt. Hver person bruker sitt eget Firebase-prosjekt. Samme prosjekt og bruker virker i alle jaktappene.</p>
 <details><summary>Slik setter du opp</summary><ol><li>Opprett et prosjekt på console.firebase.google.com.</li><li>Under Security &gt; Authentication: slå på Email/Password og legg til en bruker. Kopier User UID.</li><li>Under Databases &amp; Storage &gt; Firestore: opprett database i Europa, i production mode.</li><li>Lim UID inn her, trykk «Kopier regler», lim inn under Rules og trykk Publish.<input data-uid aria-label="User UID"><button type="button" data-sky="regler">Kopier regler</button></li><li>Legg til en web-app i prosjektinnstillingene og kopier firebaseConfig.</li></ol><p data-svar></p></details>
 <form><label>firebaseConfig<textarea name="oppsett" required></textarea></label><label>E-post<input name="epost" type="email" autocomplete="username" required></label><label>Passord<input name="passord" type="password" autocomplete="current-password" required></label><button class="pri">Logg inn og synkroniser</button></form><p data-status role="alert">${esc(status)}</p>`}</div>`;
 const f=el.querySelector("form");
 if(f)f.onsubmit=async e=>{e.preventDefault();const v=n=>f.elements[n].value;sett("Logger inn …");
  try{await loggInn(v("oppsett"),v("epost").trim(),v("passord"));status="";tegn(el);synk()}catch(x){sett(x.message)}};
 el.onclick=async e=>{const b=e.target.closest("[data-sky]");if(!b)return;const h=b.dataset.sky;
  if(h==="synk")synk();
  if(h==="ut"){skriv(NOKKEL,null);status="";tegn(el)}
  if(h==="regler"){const uid=el.querySelector("[data-uid]").value.trim(),ut=el.querySelector("[data-svar]");
   if(!/^[A-Za-z0-9]{10,128}$/.test(uid)){ut.textContent="Lim inn en gyldig User UID først.";return}
   try{await navigator.clipboard.writeText(REGLER(uid));ut.textContent="Reglene er kopiert."}catch(x){ut.textContent=REGLER(uid)}}};
}
function start(adapter){
 a=adapter;const st=document.createElement("style");st.textContent=CSS;document.head.append(st);
 addEventListener("online",synk);document.addEventListener("visibilitychange",()=>{if(!document.hidden)synk()});
 synk();
}
/* leser en annen apps samling fra skyen uten å endre noe. cache: {id:{h,v}}. null når man ikke er logget inn */
async function hentSamling(app,cache={}){const k=konto();if(!k)return null;const t=await token(k),x={app},ut={};
 for(const[id,r]of await liste(t,k,x))if(!r.s)ut[id]=cache[id]&&cache[id].h===r.h?cache[id]:{h:r.h,v:await hentVerdi(t,k,id,r,x)};
 return ut}
return{start,synk,endret,tegn,hentSamling,slettet,runder:()=>runder,ledig:()=>!synker&&!igjen,status:()=>status,ogsaa:x=>ekstra.push(x)};
})();
