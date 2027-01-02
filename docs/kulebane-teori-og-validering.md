# Kulebane – teoretisk grunnlag og validering

2\. jan. 2027

## Sammendrag

Kulebane er en punktmassemodell for flatbanekyting med G1- og G7-motstandskurver. Den numeriske løsningen avviker under 1 cm i fall og 0,1 m/s i hastighet fra en uavhengig referanseløsning ut til 600 m.

Mot Lapua-appen er avviket i fall høyst 0,5 cm ut til 600 m for Lapua TRX 120 gr, med BC-korreksjon 0,96. For Lapua Mega 150 gr, uten korreksjon, er avviket under 1 cm ut til 400 m.

Mot Hornady 4DOF, uten korreksjon, er avviket i fall høyst 1 cm ut til 500 m og 3 cm ved 600 m for Hornady CX 150 gr.

Mot Barnes’ katalog (135 ladninger, uten korreksjon) er medianavviket i fall 0,2 cm ved 300 m.

Mot Hornadys tabell (268 ladninger, uten korreksjon) er medianavviket i fall 0,3 cm ved 300 m for ladninger over 550 m/s.

Mot Federals katalog (154 ladninger, uten korreksjon) er medianavviket i fall 0,1 cm ved 300 yd (274 m).

Mot Lapuas katalog (65 riflepatroner, uten korreksjon) er medianavviket i fall 0,3 cm ved 300 m.

Valideringen gjelder samsvar med produsentenes beregninger. Modellen er ikke validert mot egne skyteforsøk.

## Teoretisk grunnlag

Kulen behandles som en punktmasse påvirket av luftmotstand og tyngdekraft \[1\]. x måles langs utgangsretningen, y vinkelrett på den, u = dx/dt er farten langs x, og φ er skuddvinkelen.

### Luftmotstand og ballistisk koeffisient

Luftmotstanden hentes fra en standardkurve C\_D(M) for G1 eller G7 \[2, 3\], skalert med ballistisk koeffisient BC og korreksjonsfaktoren f:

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

Startverdiene er u(0) = v₀, y(0) = −h (siktehøyden) og y′(0) = 0, og g = 9,81 m/s². Dette er en flatbanetilnærming \[1\]: u brukes i stedet for total fart.

### Atmosfære

Damptrykket e beregnes fra relativ fuktighet r (0–1) med Magnus-formelen \[6\]. Temperaturen T er i °C, T\_K i kelvin og trykket p i Pa.

```math
e=r\cdot 611{,}2\,\exp\!\left(\frac{17{,}62\,T}{243{,}5+T}\right)
```

```math
\rho=\frac{p-e}{R_d\,T_K}+\frac{e}{R_v\,T_K},\qquad c=\sqrt{\frac{\gamma R_d T_K}{1-0{,}378\,e/p}}
```

Her er R\_d = 287,05 og R\_v = 461,5 J/(kg·K), og γ = 1,4. Koden bruker 243,5 i nevneren der WMOs variant har 243,12 \[6\]; forskjellen er uten praktisk betydning.

## Numerisk løsning og korreksjoner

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

Vind W fra klokkeretning med vinkel α gir w\_h = W cos α og w\_c = −W sin α. Positiv avdrift er mot høyre. Sidevinden følger etterslepsregelen \[1\]:

```math
d_w(x)=w_c\left(t(x)-\frac{x+w_h\,t(x)}{v_0+w_h}\right)
```

### Stabilitet og spinndrift

Gyroskopisk stabilitet S\_g estimeres med Millers formel \[4\], med masse m i grain, diameter d i tommer, stigning τ og lengde ℓ i kalibre og v₀ i fot/s:

```math
S_g=\frac{30\,m}{\tau^2 d^3\,\ell\,(1+\ell^2)}\left(\frac{v_0}{2800}\right)^{1/3}\frac{1{,}225}{\rho}
```

Spinndriften følger Litz’ tilnærming \[2\], i cm med flytid t i sekunder:

```math
d_s(t)=\pm 2{,}54\cdot 1{,}25\,(S_g+1{,}2)\,t^{1{,}83}
```

Spinndriften ved z trekkes fra, siden innskytingen allerede har fjernet den. Uten oppgitt kulelengde beregnes den ikke.

### Aerodynamisk hopp

Som valg (av som standard) beregnes det vertikale utslaget fra sidevind \[2\], i MOA per mph sidevind:

```math
J=0{,}01\,S_g-0{,}0024\,\ell+0{,}032
```

Med høyrestigning gir vind fra høyre høyere treffpunkt.

### Avledede størrelser

Anslagsenergien er E = ½mu². Antall klikk er avviket delt på klikkverdien ved avstanden. For et treffområde med diameter D settes utgangsvinkelen slik at banen aldri går høyere enn D/2 over siktelinjen:

```math
\theta_p=\min_{x>0}\frac{D/2-y(x)}{x}
```

## Validering

Kulebane løser ligningene riktig og samsvarer godt med produsentappene på jaktholdene. For flere homogene kuler krever samsvaret en BC-korreksjon under 1.

### Numerisk kontroll

Løseren er sammenlignet med en uavhengig tredimensjonal Runge–Kutta-løsning (fjerde orden, tidssteg 20 µs) som bruker full relativ fart. Samme motstandstabeller er brukt. Tre BC-verdier (G1 og G7) er testet med 4 m/s sidevind og motvind, uten spinndrift.

| Størrelse | Største avvik, 300 m | Største avvik, 600 m |
| --- | --- | --- |
| Fall | 0,02 cm | 0,53 cm |
| Hastighet | 0,01 m/s | 0,06 m/s |
| Sidevindavdrift | under 0,01 cm | under 0,01 cm |

### Lapua TRX 120 gr mot Lapua-appen

Betingelser: 6,5×55, G7 0,212, v₀ 843 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m ved 12 °C, 1012 hPa, 85 %. Skuddforhold −2 °C, 968 hPa, 95 % \[7\]. Vind: 4 m/s fra kl. 3, regnet som innskutt i samme vind.

| Hold (m) | Fall app / f = 1 / f = 0,96 (cm) | Hastighet app / f = 1 / f = 0,96 (m/s) | Vind app / f = 1 / f = 0,96 (cm) |
| --- | --- | --- | --- |
| 200 | 11,8 / 11,8 / 11,9 | 699 / 702 / 697 | 4,7 / 4,4 / 4,6 |
| 300 | 43,8 / 43,5 / 44,1 | 630 / 638 / 630 | 14,9 / 13,9 / 14,6 |
| 400 | 100,6 / 99,4 / 101,1 | 565 / 576 / 566 | 31,6 / 29,2 / 30,8 |
| 500 | 188,4 / 185,0 / 188,8 | 505 / 518 / 506 | 55,7 / 51,1 / 54,1 |
| 600 | 314,7 / 307,4 / 315,1 | 450 / 463 / 449 | 88,4 / 80,9 / 85,8 |

### Lapua Mega 150 gr mot Lapua-appen

Betingelser: .308 Win, G1 0,330, v₀ 850 m/s, sikte 46,75 mm, stigning 11″, innskutt 100 m ved 14 °C, 998 hPa, 63 %, samme skuddforhold og vind \[7\]. f = 1.

| Hold (m) | Fall app / Kulebane (cm) | Hastighet app / Kulebane (m/s) | Vind app / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 12,5 / 12,5 | 671 / 672 | 6,0 / 6,2 |
| 300 | 47,0 / 46,9 | 588 / 592 | 19,2 / 19,8 |
| 400 | 110,2 / 109,5 | 509 / 517 | 41,5 / 42,3 |
| 500 | 211,6 / 209,0 | 434 / 451 | 75,0 / 75,3 |
| 600 | 365,8 / 357,1 | 367 / 393 | 123,0 / 120,7 |

Over 400 m avviker hastigheten økende. Trolig beskriver G1-kurven denne kuleformen dårlig ved lav fart.

### Lapua Scenar 123 gr mot Lapua-appen

Betingelser: 6,5×55, G7 0,263, v₀ 920 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m ved 12 °C, 1012 hPa, 85 %. Skuddforhold −2 °C, 968 hPa, 95 % \[7\]. Vind: 4 m/s fra kl. 3, regnet som innskutt i samme vind. f = 1. Uten kulelengde beregner Kulebane ikke spinndrift.

| Hold (m) | Fall app / Kulebane (cm) | Hastighet app / Kulebane (m/s) | Vind app / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 8,5 / 8,5 | 803 / 800 | 3,0 / 3,2 |
| 300 | 32,3 / 32,4 | 746 / 744 | 9,4 / 10,1 |
| 400 | 73,7 / 74,0 | 691 / 689 | 19,6 / 21,0 |
| 500 | 135,7 / 136,3 | 639 / 637 | 34,0 / 36,4 |
| 600 | 221,8 / 222,9 | 589 / 588 | 53,2 / 56,7 |

Fallet stemmer godt. Vindavdriften er ca. 7 % større i Kulebane enn i appen. Utgangshastigheten er høy for patronen og bør kontrolleres før tallene brukes i praksis.

### Hornady CX 150 gr mot 4DOF

Betingelser: kaliber .308, G1 0,418 \[10\], kulelengde 34,3 mm \[11\], v₀ 820 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m. Skuddforhold 10 °C, 989,48 hPa, 50 %, uten vind; samme vær er forutsatt ved innskyting. f = 1. 4DOF-tallene er fra Hornadys app \[12\].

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

Betingelser: G7 0,295 og kulelengde 1,317″ \[13\], v₀ 820 m/s, sikte 48 mm, stigning 8,7″, innskutt 100 m. Skuddforhold 10 °C, 989,48 hPa, 50 %; samme vær er forutsatt ved innskyting. f = 1. Sidekorreksjon og fall med hopp gjelder 4 m/s vind fra kl. 3, innskutt uten vind \[12\].

| Hold (m) | Fall uten vind 4DOF / Kulebane (cm) | Sidekorreksjon 4DOF / Kulebane (cm) | Fall med vind og hopp 4DOF / Kulebane (cm) |
| --- | --- | --- | --- |
| 200 | 11,9 / 11,8 | 6,5 / 6,3 | 10,7 / 10,3 |
| 300 | 43,0 / 42,6 | 15,1 / 14,3 | 41,2 / 40,2 |
| 400 | 96,3 / 95,0 | 27,9 / 26,1 | 93,8 / 91,9 |
| 500 | 175,3 / 172,4 | 45,2 / 42,0 | 172,3 / 168,5 |
| 600 | 284,5 / 278,5 | 67,7 / 62,5 | 280,8 / 273,9 |

Fallet avviker under 2 cm ut til 400 m og 6 cm ved 600 m. Hoppet ved 100 m er 0,6 cm i 4DOF og 0,8 cm i Kulebane. Stigningen er tregere enn anbefalt 1:8″ for kulen, og Kulebane beregner S\_g til 1,07.

### Barnes’ ammunisjonskatalog

135 fabrikkladninger fra katalogen \[14\] er regnet med oppgitt G1 BC og v₀, sikte 38 mm og innskyting ved 100 m (to revolverladninger ved 50 m). Katalogen oppgir ikke vær; standardatmosfære (15 °C, 1013,25 hPa, tørr luft) er forutsatt. f = 1. Avvikene gjelder ladningene innskutt ved 100 m.

| Hold (m) | Fall, median / 90 % innenfor (cm) | Hastighet, median / 90 % innenfor (m/s) |
| --- | --- | --- |
| 150 | 0,03 / 0,08 | 1,8 / 2,9 |
| 200 | 0,07 / 0,17 | 2,2 / 3,2 |
| 300 | 0,21 / 0,49 | 3,2 / 4,1 |

Fallet ved 300 m avviker under 2 cm for alle unntatt nr. 21581, der katalogtallet trolig er feil. Nr. 32161 og 32130 har avvik på ca. 37 m/s i hastighet ved 300 m, men fallet stemmer. For TTSX 130 gr gir f = 1 et fall på 35,6 cm ved 300 m mot katalogens 35,4, og f = 0,90 gir 37,1 cm. Biblioteket beholder 0,90. BC for LRX 139 og 145 gr (7 mm) er rettet til katalogens 0,470 og 0,486. Katalogtallene er nominelle og viser samsvar i beregning, ikke målte treffpunkter.

### Hornadys ammunisjonstabell

268 riflelaster fra Hornadys metriske tabell \[15\] er regnet med oppgitt G1 BC og v₀, uten korreksjon. Siktehøyden er 5 cm og innskytingen 100 m, slik tabellen viser. Standardatmosfære er forutsatt. Avvikene i tabellen gjelder ladninger med v₀ minst 550 m/s, innskutt ved 100 m.

| Hold (m) | Fall, median / 90 % innenfor (cm) | Hastighet, median / 90 % innenfor (m/s) |
| --- | --- | --- |
| 150 | 0,03 / 0,07 | 2,0 / 4,5 |
| 200 | 0,09 / 0,15 | 2,3 / 6,1 |
| 300 | 0,27 / 0,58 | 2,8 / 9,8 |

Under ca. 400 m/s beholder Kulebane mer fart og gir mindre fall enn Hornady. Det gjelder særlig .17 HMR, .22 WMR, .218 Bee og underlydspatroner; .300 Blackout 208 gr skiller 13 cm ved 200 m. .22 LR stemmer. Årsaken er ikke avklart. Over 1150 m/s skiller hastigheten opptil 30 m/s, men fallet under 2 cm.

### Federals ammunisjonskatalog

154 riflelaster fra Federals katalog for 2026 \[16\] er regnet med oppgitt G1 BC og v₀, uten korreksjon. Sikte 1,5″, sidevind 10 mph, 59 °F og 29,53 inHg, slik katalogen oppgir; tørr luft er forutsatt.

| Hold | Fall, median / 90 % innenfor (cm) |
| --- | --- |
| 200 yd (183 m), innskutt 100 yd | 0,07 / 0,19 |
| 300 yd (274 m), innskutt 100 yd | 0,10 / 0,24 |
| 500 yd (457 m), innskutt 200 yd | 0,23 / 0,93 |

Medianavviket ved 500 yd er 0,8 m/s i hastighet og 0,3 cm i sidevindavdrift. For de 60 ladningene med oppgitt G7 er fallet tilsvarende, mens hastigheten skiller 3,5 m/s (median). .45-70 300 gr skiller tydelig (18 cm ved 300 yd); årsaken er ikke avklart. Ladninger uten oppgitt BC er ikke sammenlignet.

### Lapuas produktkatalog

65 riflepatroner fra Lapuas katalog for 2026 \[17\] er regnet med oppgitt G1 BC og v₀, uten korreksjon. Sikte 40 mm og innskyting ved 100 m. Katalogen oppgir ikke vær; standardatmosfære er forutsatt.

| Hold (m) | Fall, median / 90 % innenfor (cm) |
| --- | --- |
| 200 | 0,1 / 0,9 |
| 300 | 0,3 / 0,9 |
| 600 | 1,7 / 6,7 |

For .22 LR (G1 0,172, innskutt 50 m) avviker fallet under 0,5 cm ved 100 og 200 m, og inntil 1,4 cm for pistolpatroner. Vindavdriften for riflepatronene er 3–4 % større i Kulebane. Med f = 0,96 (TRX 120 gr) og 0,93 (TRX 150 gr) ligger hastigheten nærmere katalogen, og fallet avviker under 1,5 cm ved 300 m.

Tre patroner har trolig feil BC i katalogen: 6,5×55 MaxRT 144 gr (0,201, trolig 0,670), 6,5×55 Scenar 139 gr (0,424, trolig 0,578) og 8×57 IRS Naturalis 180 gr (0,248, trolig 0,357). Med de andre verdiene avviker fallet under 3 cm ved 600 m. For 6,5×55 Mega 156 gr gir katalogen ca. 7 cm mer fall ved 300 m enn Kulebane; årsaken er ikke avklart.

### Korreksjonsfaktorer

| Kule | f i biblioteket | Grunnlag |
| --- | --- | --- |
| Lapua TRX 120 gr (6,5) | 0,96 | Lapua-appen |
| Lapua TRX 150 gr (.30) | 0,93 | Lapua-appen: fall 600 m 349 mot 347 cm |
| Barnes TTSX BT 130 gr (.30) | 0,90 | TrueData \[8\]: ca. 2 cm og 3 m/s ved 200–600 m |
| Lapua Mega 150 gr (.30) | 1 | Lapua-appen |

For TTSX 130 gr stemte også vindavdriften: 25,5 mot 26,3 cm ved 300 m og 125 mot 127 cm ved 600 m.

### Datablad

Databladene for Scenar 123 gr, Mega 150 gr, TRX 120 gr, FMJ 123 gr og nettsidetabellen for TTSX 130 gr \[9\] stemte i hovedsak med f = 1. Vinden for Scenar 123 gr var 4–6 % høyere enn Lapuas. Datablad for TRX 150 og 165 gr viste hastigheter som tilsvarer lavere BC enn oppgitt.

Appene og databladene er ikke alltid enige: TRX 120 gr stemmer med f = 1 mot databladet, men trenger 0,96 mot appen.

## Begrensninger og videre arbeid

Den største usikkerheten er inndata (BC, v₀ og vind), ikke den numeriske løsningen.

- **Ikke uavhengig validering av f:** faktorene er tilpasset de samme app-tabellene de sammenlignes med.
- **Sammenligning med beregninger:** produsentenes apper er modeller. Grunnlaget deres er ikke kontrollert her.
- **Spinndrift:** Kulebane ga ca. 2 cm mer enn Lapua-appen ved 600 m for begge TRX-kulene.
- **Kuler med plastspiss:** Millers opprinnelige formel kan undervurdere S\_g \[5\].
- **Ikke modellert:** Coriolis-effekt, kruttemperaturens virkning på v₀, og vind som varierer langs banen.
- **Motstandstabellene:** verdiene i koden er ikke kontrollert mot originalkilden i dette arbeidet.
- **Referanseatmosfære:** noen produsenter oppgir BC mot en annen standardatmosfære enn ICAO. Kulebane justerer ikke for dette.

Neste steg er skyting: mål v₀ med kronograf og treffpunkt ved lengste aktuelle hold. Det gir en uavhengig test av både modell og korreksjonsfaktorer.

## Referanser

1. McCoy, R. L. *Modern Exterior Ballistics*, 2. utg. Schiffer, ISBN 978-0-7643-3825-0. [Forlagets side](https://schifferbooks.com/products/modern-ext-ballistics-2)
2. Litz, B. *Applied Ballistics for Long Range Shooting*, 3. utg. Applied Ballistics, 2015. [Omtale](https://kestrelballistics.com/applied-ballistics-long-range-shooting-3rd-edition-by-bryan-litz)
3. Litz, B. [Aerodynamic Drag Modeling for Ballistics](https://appliedballisticsllc.com/wp-content/uploads/2021/06/ABDOC130_CDM-2021-Copyright.pdf). Applied Ballistics, 2021.
4. Miller, D. [A New Rule for Estimating Rifling Twist](https://danwessonforum.com/wp-content/forum-resources/forum-file-uploads/rwsem/2015/09/miller_stability_1.pdf). *Precision Shooting*, mars 2005, s. 43–48.
5. Courtney, M. og Miller, D. [A Stability Formula for Plastic-Tipped Bullets, del 1](https://arxiv.org/pdf/1410.5340). 2012.
6. Vömel, H. [Saturation vapor pressure formulations](https://cires1.colorado.edu/~voemel/vp.html) (gjengir WMO-veiledning nr. 8).
7. Lapua Ballistics-appen og Lapuas datablad. Skjermbilder og PDF-er innhentet av forfatteren.
8. Barnes TrueData-appen. Skjermbilder innhentet av forfatteren.
9. Barnes’ nettside, balistikktabell for VOR-TX .308 Win 130 gr. Skjermbilder innhentet av forfatteren.
10. [Produktdata for Hornady 30 Cal .308 150 gr CX (BC)](https://www.grafs.com/catalog/product/productId/99786), Graf & Sons.
11. [Kulelengde for Hornady CX 150 gr](https://xxlreloading.com/bullets/.308-%7C-150gr-hornady-cx), XXL Reloading.
12. Hornady 4DOF-appen. Skjermbilder innhentet av forfatteren.
13. [Hornady 6mm 109 gr ELD-M, produktdata (G7 og lengde)](https://www.gaprecision.net/hornady-6mm-109-gr-eld-m-bullets.html), GA Precision.
14. Barnes. *Centerfire Rifle Ballistics*, metrisk katalogtabell (PDF). Innhentet av forfatteren.
15. Hornady. *Metric Ballistics Chart 2022* (PDF). Innhentet av forfatteren.
16. Federal. *2026 Federal Catalog* (PDF). Innhentet av forfatteren.
17. Lapua. *Product Catalog 2026* (PDF). Innhentet av forfatteren.

Bøkene \[1\] og \[2\] er ikke lest i forbindelse med denne rapporten. Formlene for spinndrift og hopp er gjengitt slik de står i koden, og samsvarer med [uavhengige implementasjoner](https://docs.rs/crate/ballistics-engine/0.31.0/source/src/aerodynamic_jump.rs) som viser til Litz.
