# Kulebane – teoretisk grunnlag og validering

2\. jan. 2027

## Sammendrag

Kulebane samsvarer godt med produsentenes egne beregninger på jakthold. I fire ammunisjonskataloger og en sammenstilling av Norma-data, regnet med oppgitt BC og uten korreksjon, er medianavviket i fall høyst 0,3 cm ved 300 m.

| Katalog (fall ved ca. 300 m) | Ladninger | Median (cm) | Middel (cm) | Største (cm) |
| --- | --- | --- | --- | --- |
| Barnes | 135 | 0,2 | 0,5 | 23 |
| Hornady | 268 | 0,3 | 0,6 | 14 |
| Federal (274 m) | 154 | 0,1 | 0,2 | 17 |
| Lapua | 65 | 0,3 | 1,3 | 26 |
| Norma (sammenstilling) | 30 | 0,3 | 0,4 | 1,1 |

Avvikene gjelder ladninger med v₀ minst 550 m/s. De største skyldes enkeltladninger: trolige feil i katalogen (Barnes, Lapua), lette småkaliberkuler (Hornady) og .45-70 (Federal). Uten de trolige feilene er største avvik 1,1 cm for Barnes og 7,4 cm for Lapua.

Dette viser at beregningen er riktig, ikke hvor kulen faktisk treffer. Modellen er ikke validert mot egne skyteforsøk.

## Hovedfunn

- **Jakthold:** inndata (BC, v₀ og vind) betyr mer enn forskjellene mellom beregningene.
- **BC-korreksjon:** noen homogene kuler trenger en faktor under 1 for å stemme med produsentens app (TRX 0,93–0,96, TTSX 130 gr 0,90). Andre gjør det ikke (Hornady CX).
- **Lav hastighet:** under ca. 400 m/s gir Kulebane mindre fall enn Hornadys tabell. .22 LR stemmer likevel med både Lapua og Hornady.
- **Vind:** avviket mot Federal er 0,3 cm ved 457 m. Mot Lapua gir Kulebane 3–4 % mer avdrift enn katalogen og ca. 7 % mer enn appen for Scenar 123 gr.
- **Feil i kataloger:** enkelte oppgitte verdier er trolig feil. Kontroller derfor BC mot en annen kilde hvis en patron skiller seg ut.

**Råd ved bruk:** skyt inn, og kontroller treffpunktet på det lengste holdet du vil bruke.

## Validering

### Numerisk kontroll

Løseren er sammenlignet med en uavhengig tredimensjonal Runge–Kutta-løsning (fjerde orden, tidssteg 20 µs) som bruker full relativ fart. Samme motstandstabeller er brukt. Tre BC-verdier (G1 og G7) er testet med 4 m/s sidevind og motvind, uten spinndrift.

| Størrelse | Største avvik, 300 m | Største avvik, 600 m |
| --- | --- | --- |
| Fall | 0,02 cm | 0,53 cm |
| Hastighet | 0,01 m/s | 0,06 m/s |
| Sidevindavdrift | under 0,01 cm | under 0,01 cm |

### Ammunisjonskataloger

Alle ladningene er regnet med oppgitt G1 BC og v₀ og f = 1. Den første tabellen viser median / 90 % innenfor, den andre middelavvik / største avvik. Tallene gjelder v₀ minst 550 m/s.

| Katalog | Fall ca. 200 m (cm) | Fall ca. 300 m (cm) | Fall lengste hold (cm) |
| --- | --- | --- | --- |
| Barnes \[1\] | 0,07 / 0,17 | 0,21 / 0,49 | – |
| Hornady \[2\] | 0,09 / 0,15 | 0,27 / 0,58 | – |
| Federal \[3\] | 0,07 / 0,19 (183 m) | 0,10 / 0,24 (274 m) | 0,23 / 0,93 (457 m) |
| Lapua \[4\] | 0,1 / 0,9 | 0,3 / 0,9 | 1,7 / 6,7 (600 m) |
| Norma \[18\] | 0,08 / 0,14 | 0,30 / 0,43 | – |

| Katalog | Fall ca. 200 m (cm) | Fall ca. 300 m (cm) | Fall lengste hold (cm) |
| --- | --- | --- | --- |
| Barnes | 0,64 / 64 | 0,49 / 23 | – |
| Barnes uten to trolige feil | 0,11 / 2,0 | 0,28 / 1,1 | – |
| Hornady | 0,18 / 11 | 0,58 / 14 | – |
| Federal | 0,12 / 4,0 | 0,24 / 17 | 0,98 / 83 |
| Lapua | 0,47 / 5,7 | 1,3 / 26 | 14 / 358 |
| Lapua uten tre trolige feil | 0,34 / 4,3 | 0,60 / 7,4 | 2,4 / 14 |
| Norma | 0,10 / 0,3 | 0,36 / 1,1 | – |

Medianavviket i hastighet er ca. 3 m/s ved 300 m for Barnes og Hornady, 0,8 m/s ved 457 m for Federal og 1,6 m/s ved 100 m for Norma. Forutsetninger og enkeltavvik står i vedlegg B.

**Trolige feil i katalogene**

| Patron | Hva som skiller seg ut |
| --- | --- |
| Barnes nr. 21581 | Fallet ved 300 m |
| Barnes nr. 32478 | Fallet ved 150 og 200 m har feil fortegn |
| Barnes nr. 32161 og 32130 | Hastigheten ved 300 m (ca. 37 m/s), mens fallet stemmer |
| Lapua 6,5×55 MaxRT 144 gr | G1 0,201, trolig 0,670 |
| Lapua 6,5×55 Scenar 139 gr | G1 0,424, trolig 0,578 |
| Lapua 8×57 IRS Naturalis 180 gr | G1 0,248, trolig 0,357 |

Med de antatt riktige Lapua-verdiene avviker fallet under 3 cm ved 600 m.

**Uforklarte avvik:** Federal .45-70 300 gr (18 cm ved 274 m) og Lapua 6,5×55 Mega 156 gr (katalogen gir ca. 7 cm mer fall ved 300 m).

### Produsentenes apper

| Kule | Sammenlignet med | f | Største avvik i fall til 400 m (cm) | Avvik 600 m (cm) |
| --- | --- | --- | --- | --- |
| Lapua TRX 120 gr | Lapua-appen | 0,96 | 0,5 | 0,4 |
| Lapua Mega 150 gr | Lapua-appen | 1 | 0,7 | 8,7 |
| Lapua Scenar 123 gr | Lapua-appen | 1 | 0,3 | 1,1 |
| Hornady CX 150 gr | 4DOF | 1 | 0,2 | 3,0 |
| Hornady ELD Match 109 gr | 4DOF | 1 | 1,3 | 6,0 |
| Barnes TTSX BT 130 gr | TrueData \[5\] | 0,90 | ca. 2 | ca. 2 |

Detaljtabellene står i vedlegg B.

### Korreksjonsfaktorer

| Kule | f i biblioteket | Grunnlag | Katalogen sier |
| --- | --- | --- | --- |
| Lapua TRX 120 gr (6,5) | 0,96 | Lapua-appen | Hastigheten stemmer best med 0,96; fallet stemmer også med 1 |
| Lapua TRX 150 gr (.30) | 0,93 | Lapua-appen: fall 600 m 349 mot 347 cm | Hastigheten stemmer best med 0,93; fallet stemmer også med 1 |
| Barnes TTSX BT 130 gr (.30) | 0,90 | TrueData \[5\] | Stemmer med 1: 35,6 mot 35,4 cm ved 300 m (0,90 gir 37,1) |
| Lapua Mega 150 gr (.30) | 1 | Lapua-appen | – |

Faktorene beholdes. For TTSX 130 gr spriker kildene, og skyting må avgjøre.

Datablader gir samme bilde: Scenar 123 gr, Mega 150 gr, TRX 120 gr, FMJ 123 gr og nettsidetabellen for TTSX 130 gr \[6\] stemte i hovedsak med f = 1. Vinden for Scenar 123 gr var 4–6 % høyere enn Lapuas. Databladene for TRX 150 og 165 gr viste hastigheter som tilsvarer lavere BC enn oppgitt.

## Begrensninger og videre arbeid

Den største usikkerheten er inndata (BC, v₀ og vind), ikke den numeriske løsningen.

- **Ikke uavhengig validering av f:** faktorene er tilpasset app-tabellene de sammenlignes med, og katalogen kommer fra samme produsent.
- **Sammenligning med beregninger:** apper og kataloger er modeller. Grunnlaget deres er ikke kontrollert her.
- **Spinndrift:** Kulebane ga ca. 2 cm mer enn Lapua-appen ved 600 m for begge TRX-kulene.
- **Kuler med plastspiss:** Millers opprinnelige formel kan undervurdere S\_g \[7\].
- **Ikke modellert:** Coriolis-effekt, kruttemperaturens virkning på v₀, og vind som varierer langs banen.
- **Motstandstabellene:** verdiene i koden er ikke kontrollert mot originalkilden i dette arbeidet.
- **Referanseatmosfære:** noen produsenter oppgir BC mot en annen standardatmosfære enn ICAO. Kulebane justerer ikke for dette.

Neste steg er skyting: mål v₀ med kronograf og treffpunkt ved lengste aktuelle hold. Det gir en uavhengig test av både modell og korreksjonsfaktorer.

## Vedlegg A: Teoretisk grunnlag

Kulen behandles som en punktmasse påvirket av luftmotstand og tyngdekraft \[8\]. x måles langs utgangsretningen, y vinkelrett på den, u = dx/dt er farten langs x, og φ er skuddvinkelen.

### Luftmotstand og ballistisk koeffisient

Luftmotstanden hentes fra en standardkurve C\_D(M) for G1 eller G7 \[9, 10\], skalert med ballistisk koeffisient BC og korreksjonsfaktoren f:

```math
k=\frac{\pi\,\rho}{8\cdot 703{,}07\cdot f\cdot BC}
```

Tallet 703,07 regner BC om fra lb/in² til kg/m². Faktoren f er 1 når produsentens BC brukes uendret.

### Bevegelsesligninger

Med avstanden som uavhengig variabel og motvindkomponent w\_h:

```math
\frac{du}{dx}=-k\,C_D(M)\,\frac{(u+w_h)^2}{u}-\frac{g\sin\varphi}{u},\qquad M=\frac{|u+w_h|}{c}
```

```math
\frac{dt}{dx}=\frac{1}{u},\qquad \frac{d^2y}{dx^2}=-\frac{g\cos\varphi}{u^2}
```

Startverdiene er u(0) = v₀, y(0) = −h (siktehøyden) og y′(0) = 0, og g = 9,81 m/s². Dette er en flatbanetilnærming \[8\]: u brukes i stedet for total fart.

### Atmosfære

Damptrykket e beregnes fra relativ fuktighet r (0–1) med Magnus-formelen \[11\]. Temperaturen T er i °C, T\_K i kelvin og trykket p i Pa.

```math
e=r\cdot 611{,}2\,\exp\!\left(\frac{17{,}62\,T}{243{,}5+T}\right)
```

```math
\rho=\frac{p-e}{R_d\,T_K}+\frac{e}{R_v\,T_K},\qquad c=\sqrt{\frac{\gamma R_d T_K}{1-0{,}378\,e/p}}
```

Her er R\_d = 287,05 og R\_v = 461,5 J/(kg·K), og γ = 1,4. Koden bruker 243,5 i nevneren der WMOs variant har 243,12 \[11\]; forskjellen er uten praktisk betydning.

### Numerisk løsning

Ligningene løses med midtpunktmetoden (andre orden) i steg på Δx = 1 m, opp til 1000 m. F(u) er høyresiden i ligningen for du/dx.

```math
u_{i+1/2}=u_i+\tfrac{\Delta x}{2}F(u_i),\qquad u_{i+1}=u_i+\Delta x\,F(u_{i+1/2})
```

C\_D interpoleres lineært mellom tabellpunktene.

### Innskyting

Sikteinnstillingen finnes under forholdene ved innskyting (temperatur, trykk, fukt) uten vind. Med innskytingsavstand z og liten vinkel:

```math
\theta=-\frac{y_0(z)}{z},\qquad y_{\text{sikt}}(x)=y(x)+\theta x
```

Et målt treffpunktavvik ved z legges til lineært med x/z. Utgangshastigheten er den samme ved innskyting og skudd.

### Vindavdrift

Vind W fra klokkeretning med vinkel α gir w\_h = W cos α og w\_c = −W sin α. Positiv avdrift er mot høyre. Sidevinden følger etterslepsregelen \[8\]:

```math
d_w(x)=w_c\left(t(x)-\frac{x+w_h\,t(x)}{v_0+w_h}\right)
```

### Stabilitet og spinndrift

Gyroskopisk stabilitet S\_g estimeres med Millers formel \[12\], med masse m i grain, diameter d i tommer, stigning τ og lengde ℓ i kalibre og v₀ i fot/s:

```math
S_g=\frac{30\,m}{\tau^2 d^3\,\ell\,(1+\ell^2)}\left(\frac{v_0}{2800}\right)^{1/3}\frac{1{,}225}{\rho}
```

Spinndriften følger Litz’ tilnærming \[9\], i cm med flytid t i sekunder:

```math
d_s(t)=\pm 2{,}54\cdot 1{,}25\,(S_g+1{,}2)\,t^{1{,}83}
```

Spinndriften ved z trekkes fra, siden innskytingen allerede har fjernet den. Uten oppgitt kulelengde beregnes den ikke.

### Aerodynamisk hopp

Som valg (av som standard) beregnes det vertikale utslaget fra sidevind \[9\], i MOA per mph sidevind:

```math
J=0{,}01\,S_g-0{,}0024\,\ell+0{,}032
```

Med høyrestigning gir vind fra høyre høyere treffpunkt.

### Avledede størrelser

Anslagsenergien er E = ½mu². Antall klikk er avviket delt på klikkverdien ved avstanden. For et treffområde med diameter D settes utgangsvinkelen slik at banen aldri går høyere enn D/2 over siktelinjen:

```math
\theta_p=\min_{x>0}\frac{D/2-y(x)}{x}
```

## Vedlegg B: Detaljer per kilde

### Kataloger: forutsetninger og detaljer

**Barnes:** 135 fabrikkladninger, sikte 38 mm, innskutt 100 m (to revolverladninger ved 50 m, ikke med i tallene). Vær er ikke oppgitt; 15 °C, 1013,25 hPa og tørr luft er forutsatt. Ved 150 m er avviket 0,03 / 0,08 cm. Merknad: Katalogen gjelder fabrikkammunisjon, og Barnes er kjent for å bruke andre kuler i den enn i ladekomponentene. Katalogverdiene brukes derfor ikke til å oppdatere biblioteket. For LRX 139 og 145 gr (7 mm) beholder biblioteket 0,434 og 0,449 fra Barnes’ ladedata, selv om katalogen oppgir 0,470 og 0,486.

**Hornady:** 268 riflelaster, sikte 5 cm, innskutt 100 m, standardatmosfære forutsatt. Tallene gjelder v₀ minst 550 m/s. Ved 150 m er avviket 0,03 / 0,07 cm. Lavhastighetsavvikene gjelder særlig .17 HMR, .22 WMR, .218 Bee og underlydspatroner; .300 Blackout 208 gr skiller 13 cm ved 200 m. Årsaken er ikke avklart. Over 1150 m/s skiller hastigheten opptil 30 m/s, men fallet under 2 cm.

**Federal:** 154 riflelaster, sikte 1,5″, sidevind 10 mph, 59 °F og 29,53 inHg, tørr luft forutsatt. Innskutt 100 yd, unntatt det lengste holdet (200 yd). Medianavviket ved 457 m er 0,8 m/s i hastighet og 0,3 cm i sidevindavdrift. For de 60 ladningene med G7 er fallet tilsvarende, mens hastigheten skiller 3,5 m/s (median). Ladninger uten oppgitt BC er ikke sammenlignet.

**Lapua:** 65 riflepatroner, sikte 40 mm, innskutt 100 m, standardatmosfære forutsatt. Vindavdriften er 3–4 % større i Kulebane. For .22 LR (G1 0,172, innskutt 50 m) avviker fallet under 0,5 cm ved 100 og 200 m, og inntil 1,4 cm for pistolpatroner.

**Norma:** 30 riflepatroner, sikte 40 mm, ICAO-atmosfære, innskutt 100 m og 150 m. Kilden er en sammenstilling av Normas spesifikasjoner, ikke en original katalog. Største avvik i fall ved 300 m er 1,1 cm. Median hastighetsavvik ved 100 m er 1,6 m/s, høyst 10 m/s. For .30 Oryx 200 gr har biblioteket G1 0,338, mens sammenstillingen oppgir 0,390 for .300 Win Mag-patronen; det er ikke avklart.

### Lapua TRX 120 gr mot Lapua-appen

Betingelser: 6,5×55, G7 0,212, v₀ 843 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m ved 12 °C, 1012 hPa, 85 %. Skuddforhold −2 °C, 968 hPa, 95 % \[13\]. Vind: 4 m/s fra kl. 3, regnet som innskutt i samme vind.

| Hold (m) | Fall app / f = 1 / f = 0,96 (cm) | Hastighet app / f = 1 / f = 0,96 (m/s) | Vind app / f = 1 / f = 0,96 (cm) |
| --- | --- | --- | --- |
| 200 | 11,8 / 11,8 / 11,9 | 699 / 702 / 697 | 4,7 / 4,4 / 4,6 |
| 300 | 43,8 / 43,5 / 44,1 | 630 / 638 / 630 | 14,9 / 13,9 / 14,6 |
| 400 | 100,6 / 99,4 / 101,1 | 565 / 576 / 566 | 31,6 / 29,2 / 30,8 |
| 500 | 188,4 / 185,0 / 188,8 | 505 / 518 / 506 | 55,7 / 51,1 / 54,1 |
| 600 | 314,7 / 307,4 / 315,1 | 450 / 463 / 449 | 88,4 / 80,9 / 85,8 |

### Lapua Mega 150 gr mot Lapua-appen

Betingelser: .308 Win, G1 0,330, v₀ 850 m/s, sikte 46,75 mm, stigning 11″, innskutt 100 m ved 14 °C, 998 hPa, 63 %, samme skuddforhold og vind \[13\]. f = 1.

| Hold (m) | Fall app / Kulebane (cm) | Hastighet app / Kulebane (m/s) | Vind app / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 12,5 / 12,5 | 671 / 672 | 6,0 / 6,2 |
| 300 | 47,0 / 46,9 | 588 / 592 | 19,2 / 19,8 |
| 400 | 110,2 / 109,5 | 509 / 517 | 41,5 / 42,3 |
| 500 | 211,6 / 209,0 | 434 / 451 | 75,0 / 75,3 |
| 600 | 365,8 / 357,1 | 367 / 393 | 123,0 / 120,7 |

Over 400 m avviker hastigheten økende. Trolig beskriver G1-kurven denne kuleformen dårlig ved lav fart.

### Lapua Scenar 123 gr mot Lapua-appen

Betingelser: 6,5×55, G7 0,263, v₀ 920 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m ved 12 °C, 1012 hPa, 85 %. Skuddforhold −2 °C, 968 hPa, 95 % \[13\]. Vind: 4 m/s fra kl. 3, regnet som innskutt i samme vind. f = 1. Uten kulelengde beregner Kulebane ikke spinndrift.

| Hold (m) | Fall app / Kulebane (cm) | Hastighet app / Kulebane (m/s) | Vind app / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 8,5 / 8,5 | 803 / 800 | 3,0 / 3,2 |
| 300 | 32,3 / 32,4 | 746 / 744 | 9,4 / 10,1 |
| 400 | 73,7 / 74,0 | 691 / 689 | 19,6 / 21,0 |
| 500 | 135,7 / 136,3 | 639 / 637 | 34,0 / 36,4 |
| 600 | 221,8 / 222,9 | 589 / 588 | 53,2 / 56,7 |

Fallet stemmer godt. Vindavdriften er ca. 7 % større i Kulebane enn i appen. Utgangshastigheten er høy for patronen og bør kontrolleres før tallene brukes i praksis.

### Hornady CX 150 gr mot 4DOF

Betingelser: kaliber .308, G1 0,418 \[14\], kulelengde 34,3 mm \[15\], v₀ 820 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m. Skuddforhold 10 °C, 989,48 hPa, 50 %, uten vind; samme vær er forutsatt ved innskyting. f = 1. 4DOF-tallene er fra Hornadys app \[16\].

| Hold (m) | Fall 4DOF / Kulebane (cm) | Spinndrift 4DOF / Kulebane (cm) |
| --- | --- | --- |
| 200 | 12,7 / 12,7 | 0,5 / 0,5 |
| 300 | 46,7 / 46,6 | 1,5 / 1,5 |
| 400 | 106,5 / 106,3 | 3,1 / 3,2 |
| 500 | 198,5 / 197,5 | 5,7 / 5,6 |
| 600 | 330,7 / 327,7 | 9,4 / 9,2 |

Spinndriften er regnet fra siktelinjen ved 100 m. Ingen faktor er tilpasset disse tallene. CX er en homogen kule, så homogene kuler trenger ikke alltid korreksjon.

Med 4 m/s vind fra kl. 3, ellers samme oppsett og innskutt uten vind, er aerodynamisk hopp slått på i Kulebane. Sidekorreksjonen er summen av vindavdrift og spinndrift.

| Hold (m) | Sidekorreksjon 4DOF / Kulebane (cm) | Fall 4DOF / Kulebane (cm) |
| --- | --- | --- |
| 200 | 8,6 / 9,0 | 10,3 / 10,5 |
| 300 | 20,4 / 20,8 | 43,1 / 43,3 |
| 400 | 38,2 / 38,4 | 101,7 / 101,8 |
| 500 | 63,1 / 62,7 | 192,5 / 191,9 |
| 600 | 96,4 / 94,5 | 323,5 / 321,0 |

Uten hopp er fallet i Kulebane 2–7 cm større enn i 4DOF fra 200 til 600 m. Hopp er av som standard.

### Hornady ELD Match 109 gr (6 mm) mot 4DOF

Betingelser: G7 0,295 og kulelengde 1,317″ \[17\], v₀ 820 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m. Skuddforhold 10 °C, 989,48 hPa, 50 %; samme vær er forutsatt ved innskyting. f = 1. Sidekorreksjon og fall med hopp gjelder 4 m/s vind fra kl. 3, innskutt uten vind \[16\].

| Hold (m) | Fall uten vind 4DOF / Kulebane (cm) | Sidekorreksjon 4DOF / Kulebane (cm) | Fall med vind og hopp 4DOF / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 11,9 / 11,8 | 6,5 / 6,3 | 10,7 / 10,3 |
| 300 | 43,0 / 42,6 | 15,1 / 14,3 | 41,2 / 40,2 |
| 400 | 96,3 / 95,0 | 27,9 / 26,1 | 93,8 / 91,9 |
| 500 | 175,3 / 172,4 | 45,2 / 42,0 | 172,3 / 168,5 |
| 600 | 284,5 / 278,5 | 67,7 / 62,5 | 280,8 / 273,9 |

Fallet avviker under 2 cm ut til 400 m og 6 cm ved 600 m. Hoppet ved 100 m er 0,6 cm i 4DOF og 0,8 cm i Kulebane. Stigningen er tregere enn anbefalt 1:8″ for kulen, og Kulebane beregner S\_g til 1,07.

For TTSX 130 gr mot TrueData stemte også vindavdriften: 25,5 mot 26,3 cm ved 300 m og 125 mot 127 cm ved 600 m.

## Referanser

1. Barnes. *Centerfire Rifle Ballistics*, metrisk katalogtabell (PDF). Innhentet av forfatteren.
2. Hornady. *Metric Ballistics Chart 2022* (PDF). Innhentet av forfatteren.
3. Federal. *2026 Federal Catalog* (PDF). Innhentet av forfatteren.
4. Lapua. *Product Catalog 2026* (PDF). Innhentet av forfatteren.
5. Barnes TrueData-appen. Skjermbilder innhentet av forfatteren.
6. Barnes’ nettside, balistikktabell for VOR-TX .308 Win 130 gr. Skjermbilder innhentet av forfatteren.
7. Courtney, M. og Miller, D. [A Stability Formula for Plastic-Tipped Bullets, del 1](https://arxiv.org/pdf/1410.5340). 2012.
8. McCoy, R. L. *Modern Exterior Ballistics*, 2. utg. Schiffer, ISBN 978-0-7643-3825-0. [Forlagets side](https://schifferbooks.com/products/modern-ext-ballistics-2)
9. Litz, B. *Applied Ballistics for Long Range Shooting*, 3. utg. Applied Ballistics, 2015. [Omtale](https://kestrelballistics.com/applied-ballistics-long-range-shooting-3rd-edition-by-bryan-litz)
10. Litz, B. [Aerodynamic Drag Modeling for Ballistics](https://appliedballisticsllc.com/wp-content/uploads/2021/06/ABDOC130_CDM-2021-Copyright.pdf). Applied Ballistics, 2021.
11. Vömel, H. [Saturation vapor pressure formulations](https://cires1.colorado.edu/~voemel/vp.html) (gjengir WMO-veiledning nr. 8).
12. Miller, D. [A New Rule for Estimating Rifling Twist](https://danwessonforum.com/wp-content/forum-resources/forum-file-uploads/rwsem/2015/09/miller_stability_1.pdf). *Precision Shooting*, mars 2005, s. 43–48.
13. Lapua Ballistics-appen og Lapuas datablad. Skjermbilder og PDF-er innhentet av forfatteren.
14. [Produktdata for Hornady 30 Cal .308 150 gr CX (BC)](https://www.grafs.com/catalog/product/productId/99786), Graf & Sons.
15. [Kulelengde for Hornady CX 150 gr](https://xxlreloading.com/bullets/.308-%7C-150gr-hornady-cx), XXL Reloading.
16. Hornady 4DOF-appen. Skjermbilder innhentet av forfatteren.
17. [Hornady 6mm 109 gr ELD-M, produktdata (G7 og lengde)](https://www.gaprecision.net/hornady-6mm-109-gr-eld-m-bullets.html), GA Precision.
18. *Norma Ammunisjon – kulebane- og ballistikktabell*, sammenstilling av Normas spesifikasjoner (PDF). Innhentet av forfatteren.

Bøkene \[8\] og \[9\] er ikke lest i forbindelse med denne rapporten. Formlene for spinndrift og hopp er gjengitt slik de står i koden, og samsvarer med [uavhengige implementasjoner](https://docs.rs/crate/ballistics-engine/0.31.0/source/src/aerodynamic_jump.rs) som viser til Litz.
