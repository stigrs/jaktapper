import json
"""Tester appene i Chromium mot en etterlignet Firebase. Kjør: python3 tests/test_apper.py
Krever Playwright (pip install playwright && playwright install chromium). Bruker bare oppdiktede data."""
import base64, functools, http.server, json, pathlib, re, socketserver, sys, tempfile, threading, traceback
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright

ROT = pathlib.Path(__file__).resolve().parent.parent
APPER = ["jaktlogg", "kulebane", "ladelogg", "gruppeanalyse", "skytelogg", "verktoy"]
LOGIN = "if(!localStorage.getItem('felles.sky'))localStorage.setItem('felles.sky',JSON.stringify({apiKey:'k',projectId:'p',uid:'u',refresh:'r',epost:'test@example.com'}))"


class Stille(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Stille, directory=str(ROT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f"http://127.0.0.1:{s.server_address[1]}/"


class Verden:
    """Én sky og så mange enheter (hver med sitt eget lager) som testen trenger."""

    def __init__(self, nettleser, url):
        self.b, self.url, self.sky, self.feil, self.ctx = nettleser, url, {}, [], []

    def _fake(self, route):
        r = route.request
        u = urlparse(r.url)
        svar = lambda o, st=200: route.fulfill(status=st, content_type="application/json", body=json.dumps(o), headers={"Access-Control-Allow-Origin": "*"})
        if "securetoken" in u.netloc:
            return svar({"id_token": "x", "refresh_token": "r"})
        sti = unquote(u.path.split("/documents/users/u/")[1])
        if r.method == "PATCH":
            self.sky[sti] = json.loads(r.post_data)["fields"]
            return svar({})
        if r.method == "DELETE":
            self.sky.pop(sti, None)
            return svar({})
        if "/" not in sti:
            return svar({"documents": [{"name": "x/" + k.split("/", 1)[1], "fields": f} for k, f in self.sky.items() if k.startswith(sti + "/")]})
        return svar({"fields": self.sky[sti]}) if sti in self.sky else svar({}, 404)

    def enhet(self):
        c = self.b.new_context(service_workers="block", viewport={"width": 390, "height": 844})
        c.route(re.compile(r".*googleapis\.com.*"), self._fake)
        c.add_init_script(LOGIN)
        self.ctx.append(c)
        g = c.new_page()
        g.on("pageerror", lambda e: self.feil.append(str(e)))
        g.on("dialog", lambda d: d.accept())
        return g

    def aapne(self, g, app):
        g.goto(self.url + app + "/")
        g.wait_for_timeout(1200)

    def synk(self, g):
        g.evaluate("Sky.synk()")
        g.wait_for_timeout(1200)

    def levende(self, samling):
        return sorted(k.split("/", 1)[1] for k, f in self.sky.items() if k.startswith(samling + "/") and not f.get("s"))

    def lukk(self):
        for c in self.ctx:
            c.close()


def skytefil():
    d = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False)
    json.dump({"vapen": [{"id": "v1", "navn": "Testrifle", "cal": "6,5x55"}],
               "skytelogg": [{"id": f"s{i}", "type": "okt", "vapen": "v1", "dato": "2026-01-0%d" % i, "akt": "Trening", "skudd": "10"} for i in (1, 2)]}, d)
    d.close()
    return d.name


def hent_inn(g, fil):
    tilbake = g.url
    g.goto(tilbake.split("skytelogg/")[0] + "sikkerhet/")
    g.wait_for_timeout(800)
    g.set_input_files("#hent", fil)
    g.wait_for_timeout(800)
    g.goto(tilbake)
    g.wait_for_timeout(1500)


def slett_okt(g):
    g.click("[data-tab=logg]")
    for nivaa in ("details.aar", "details.aar > details"):
        if g.locator(nivaa).first.get_attribute("open") is None:
            g.locator(nivaa).first.locator("> summary").click()
    g.click("details.aar > details[open] .card >> nth=0")
    g.click("[data-a=slett]")
    g.wait_for_timeout(2500)


def test_alle_apper_starter_uten_feil(v):
    g = v.enhet()
    for a in APPER:
        v.aapne(g, a)
    assert not v.feil, v.feil


def test_tomt_lager_sletter_ikke_i_skyen(v):
    g = v.enhet()
    v.aapne(g, "skytelogg")
    hent_inn(g, skytefil())
    slett_okt(g)
    v.synk(g)
    assert len(v.levende("skytelogg")) == 1
    g.evaluate("localStorage.removeItem('stS')")
    v.aapne(g, "skytelogg")
    v.synk(g)
    assert len(v.levende("skytelogg")) == 1, "ett tømt lager skal ikke slette i skyen"
    assert g.evaluate("JSON.parse(localStorage.getItem('stS')).length") == 1


def test_sletting_av_alt_blir_staaende(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "skytelogg")
    hent_inn(a, skytefil())
    v.synk(a)
    v.aapne(b, "skytelogg")
    v.synk(b)
    slett_okt(a)
    slett_okt(a)
    v.synk(a)
    v.synk(b)
    v.synk(a)
    assert v.levende("skytelogg") == []
    for g in (a, b):
        assert g.evaluate("JSON.parse(localStorage.getItem('stS')||'[]').length") == 0


def test_vapenkort_flettes_felt_for_felt(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "skytelogg")
    a.evaluate("Vapen.leggTil({id:'v1',navn:'Rifle',cal:'6,5x55',endret:1})")
    v.synk(a)
    v.aapne(b, "kulebane")
    v.synk(b)
    for g in (a, b):
        g.context.set_offline(True)
    a.evaluate("Vapen.oppdater('v1',{navn:'Nytt navn'})")
    a.wait_for_timeout(50)
    b.evaluate("Vapen.oppdater('v1',{demper:'Demper'})")
    for g in (a, b, a):
        g.context.set_offline(False)
        v.synk(g)
    for g in (a, b):
        w = g.evaluate("Vapen.finn('v1')")
        assert (w.get("navn"), w.get("demper")) == ("Nytt navn", "Demper"), w


def test_ladelogg_deler_data_med_gruppeanalyse(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "ladelogg")
    a.click("[data-a=new]")
    a.click("[data-a=save]")
    a.wait_for_timeout(2500)
    v.aapne(b, "gruppeanalyse")
    b.click("#hentl")
    b.wait_for_timeout(2000)
    assert b.locator("#ladning option").count() == 2


def test_slettet_ladning_kommer_ikke_tilbake(v):
    a = v.enhet()
    v.aapne(a, "ladelogg")
    a.click("[data-a=new]")
    a.click("[data-a=save]")
    a.wait_for_timeout(2500)
    assert len(v.levende("ladelogg")) == 1
    a.click("[data-tab=notat]")
    if not a.locator("details.gr[open]").count() and a.locator("details.gr").count() > 1:
        a.click("details.gr >> nth=0 >> summary")
    a.click("[data-a=edit] >> nth=0")
    a.click("[data-a=del]")
    a.wait_for_timeout(2500)
    v.synk(a)
    assert v.levende("ladelogg") == []


def test_slettet_patron_kommer_ikke_tilbake(v):
    g = v.enhet()
    v.aapne(g, "kulebane")
    g.evaluate("document.getElementById('new_p').click()")
    g.wait_for_timeout(2500)
    v.synk(g)
    foer = [k for k in v.levende("kulebane") if k.startswith(("p%3A", "p:"))]
    assert len(foer) == 2, v.sky.keys()
    g.evaluate("for(let i=0;i<2;i++)document.getElementById('del_p').click()")
    g.wait_for_timeout(2500)
    v.synk(g)
    assert len([k for k in v.levende("kulebane") if k.startswith(("p%3A", "p:"))]) == 1, v.levende("kulebane")
    assert g.evaluate("JSON.parse(localStorage.getItem('kbS')).p.length") == 1


def test_ammunisjon_velges_fra_kulebane_og_tidligere(v):
    g = v.enhet()
    v.aapne(g, "skytelogg")
    hent_inn(g, skytefil())
    g.evaluate("localStorage.setItem('kbS',JSON.stringify({p:[{id:'p1',name:'Testpatron',cal:'6,5x55'},{id:'p2',name:'Feil kaliber',cal:'.308 Win'}]}))")
    g.evaluate("const l=JSON.parse(localStorage.getItem('stS'));l.push({id:'ammo-x',type:'ammo',vapen:'v1',dato:'2026-01-01',ammo:'Gammel',skudd:'0'});localStorage.setItem('stS',JSON.stringify(l))")
    v.aapne(g, "skytelogg")
    assert not [p for p in g.evaluate("JSON.parse(localStorage.getItem('stS'))") if p["type"] == "ammo"]
    g.click("[data-a=ny]")
    assert g.locator("[name=ammo] option").all_inner_texts() == ["Velg ammunisjon", "Testpatron", "Annen …"]
    assert g.locator("[name=merk]").is_visible() and g.locator("[name=bruk], [name=lad]").count() == 0
    g.select_option("[name=ammo]", "*")
    g.fill("[name=ammony]", "Egen")
    g.fill("[name=skudd]", "5")
    g.click("#f .btn.pri")
    g.click("[data-a=ny]")
    assert "Egen" in g.locator("[name=ammo] option").all_inner_texts()


def test_ladenotat_faar_nummer(v):
    g = v.enhet()
    v.aapne(g, "ladelogg")

    def nytt():
        g.click("[data-a=new]")
        g.fill("[data-k=date]", "2027-01-02")
        g.click("[data-a=save]")
        g.wait_for_timeout(700)

    def nummer():
        return g.evaluate("new Promise(ok=>{const q=indexedDB.open('ladelogg',1);q.onsuccess=()=>{const r=q.result.transaction('s').objectStore('s').get('state');r.onsuccess=()=>ok(r.result.entries.map(e=>e.nr).sort())}})")

    nytt()
    nytt()
    assert nummer() == ["27-01", "27-02"]
    g.click("[data-a=edit] >> nth=0") if g.locator("[data-a=edit] >> nth=0").is_visible() else (g.click("details.gr >> nth=0 >> summary"), g.click("[data-a=edit] >> nth=0"))
    slettet = g.inner_text("#m").split("Ladelot ")[1][:5]
    g.click("[data-a=del]")
    g.wait_for_timeout(700)
    nytt()
    assert slettet not in nummer() and "27-03" in nummer(), nummer()


def test_sjekkliste_lagres_og_synkes(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "verktoy")
    a.click("[data-v=liste]")
    a.check("[data-sjav=v0]")
    a.click("[data-sj=rediger]")
    a.fill("[data-sjny=b]", "Testpunkt")
    a.click("[data-sjleggtil=b]")
    a.click("[data-sjbort=v1]")
    a.click("[data-sj=ferdig]")
    assert a.evaluate("document.documentElement.scrollWidth") <= 390
    a.screenshot(path="/tmp/rv/sjekk.png")
    a.wait_for_timeout(2500)
    v.synk(a)
    v.aapne(b, "verktoy")
    v.synk(b)
    b.click("[data-v=liste]")
    assert b.is_checked("[data-sjav=v0]") and b.locator("[data-sjav=v1]").count() == 0 and "Testpunkt" in b.inner_text("#m")
    b.click("[data-sj=null]")
    assert not b.is_checked("[data-sjav=v0]")


def test_pakkelisten_flyttes_fra_jaktlogg_og_verktoy_regner(v):
    g = v.enhet()
    v.aapne(g, "jaktlogg")
    g.evaluate("localStorage.setItem('jaktlogg.v1',JSON.stringify({turer:[],steder:{},slettet:{},sjekk:{v0:{sek:'v',tekst:'Rifle',nr:0,av:true,endret:5}}}))")
    v.aapne(g, "verktoy")
    g.fill("[aria-label=grain]", "100")
    assert g.input_value("[aria-label=gram]") == "6,48"
    g.fill("[aria-label=yards]", "100")
    assert g.input_value("[aria-label=meter]") == "91,44"
    g.fill("[aria-label='ft·lb']", "2000")
    assert g.input_value("[aria-label=joule]") == "2711,636"
    g.fill("#g", "29,1")
    g.fill("#d", "100")
    assert g.locator("#moa").text_content() == "1 MOA"
    g.screenshot(path="/tmp/rv/verktoy.png")
    g.click("[data-v=liste]")
    assert g.is_checked("[data-sjav=v0]")
    v.aapne(g, "")
    g.screenshot(path="/tmp/rv/startside.png")


def test_bc_korreksjon(v):
    g = v.enhet()
    v.aapne(g, "kulebane")
    assert g.input_value("#i_bck") == "1"
    valg = g.evaluate("[...document.querySelector('#lib').options].find(o=>o.text.includes('TRX N585')).value")
    # kulevalget ligger i et panel som bare vises fra patronmenyen
    g.evaluate("v=>{const e=document.querySelector('#lib');e.value=v;e.onchange()}", valg)
    assert g.input_value("#i_bc7") == "0,19" and g.input_value("#i_bck") == "0,93"
    ttsx = g.evaluate("[...document.querySelector('#lib').options].find(o=>o.text.includes('TTSX BT 130')).value")
    g.evaluate("v=>{const e=document.querySelector('#lib');e.value=v;e.onchange()}", ttsx)
    assert g.input_value("#i_bc1") == "0,35" and g.input_value("#i_bck") == "0,9"
    g.evaluate("v=>{const e=document.querySelector('#lib');e.value=v;e.onchange()}", valg)
    g.wait_for_timeout(300)
    v.aapne(g, "kulebane")
    assert g.input_value("#i_bck") == "0,93"


def test_skuddplass_og_bilde_synkes(v):
    a, b = v.enhet(), v.enhet()
    a.context.grant_permissions(["geolocation"])
    a.context.set_geolocation({"latitude": 60.0, "longitude": 10.0})
    v.aapne(a, "jaktlogg")
    a.click("nav [data-v=ny]")
    a.fill("#type", "Post")
    a.fill("#terreng", "Testskogen")
    a.click("summary:has-text('Skuddplass')")
    a.click("[data-sokny]")
    a.click("[data-sokgps=skudd]")
    a.wait_for_timeout(700)
    a.fill("[data-sokpos=funn]", "60.001, 10.0")
    a.locator("[data-sokpos=funn]").press("Tab")
    a.select_option("[data-sok=utfall]", "Funnet")
    a.click("summary:has-text('Bilder')")
    # stort bilde med mye støy, så det må deles i flere deler i skyen
    png = a.evaluate("(()=>{const c=document.createElement('canvas');c.width=2000;c.height=1500;const x=c.getContext('2d'),d=x.createImageData(2000,1500);for(let i=0;i<d.data.length;i++)d.data[i]=i%4==3?255:Math.random()*256;x.putImageData(d,0,0);return c.toDataURL('image/png').split(',')[1]})()")
    a.set_input_files("#bildefil", {"name": "x.png", "mimeType": "image/png", "buffer": base64.b64decode(png)})
    a.wait_for_selector("#bildefelt img")
    assert a.evaluate("document.documentElement.scrollWidth") <= 390
    a.screenshot(path="/tmp/rv/sok.png", full_page=True)
    a.click("#sk .prim")
    a.wait_for_timeout(4000)
    v.synk(a)
    assert len(v.levende("jaktbilder")) == 1, v.sky.keys()
    v.aapne(b, "jaktlogg")
    v.synk(b)
    b.wait_for_timeout(1500)
    t = b.evaluate("JSON.parse(localStorage.getItem('jaktlogg.v1')).turer[0]")
    assert t["sok"][0]["utfall"] == "Funnet" and t["sok"][0]["skudd"]["lat"] == 60, t
    b.click("details.tur > summary")
    assert "111 m" in b.inner_text("details.tur") and b.locator("details.tur .bilder img").count() == 1
    b.click("[data-slett]")
    b.wait_for_timeout(4000)
    v.synk(b)
    v.synk(a)
    a.wait_for_timeout(1500)
    assert v.levende("jaktbilder") == []
    assert a.evaluate("bilder.size") == 0


def test_startside_og_vapenskap(v):
    g = v.enhet()
    g.goto(v.url)
    assert g.locator(".fliser a").count() == 6 and g.locator("a.rad[href='sikkerhet/']:not(#paaminn)").count() == 1
    g.screenshot(path="/tmp/rv/start.png")
    g.click("a[href='vapenskap/']")
    g.wait_for_timeout(800)
    g.click("[data-nytt]")
    g.fill("dialog [name=navn]", "Testrifle")
    g.select_option("dialog [name=cal]", "6,5x55")
    g.click("dialog .pri")
    g.click("summary:has-text('Legg til ammunisjon')")
    g.fill("#ny [name=navn]", "Testpatron")
    g.select_option("#ny [name=cal]", "6,5x55")
    g.click("#ny button")
    assert "Testpatron" in g.inner_text("#m")
    assert g.evaluate("document.documentElement.scrollWidth") <= 390
    g.screenshot(path="/tmp/rv/vapenskap.png", full_page=True)
    g.click("a.hjem")
    g.click("a[href='skytelogg/']")
    g.wait_for_timeout(800)
    g.click("[data-a=ny]")
    assert "Testpatron" in g.locator("[name=ammo] option").all_inner_texts()


def test_felles_sikkerhetskopi(v):
    a = v.enhet()
    v.aapne(a, "skytelogg")
    hent_inn(a, skytefil())
    v.aapne(a, "ladelogg")
    a.click("[data-a=new]")
    a.click("[data-a=save]")
    a.wait_for_timeout(1500)
    v.aapne(a, "sikkerhet")
    kopi = a.evaluate("lag()")
    assert len(kopi["data"]["stS"]) == 2 and len(kopi["ladelogg"]["entries"]) == 1
    b = v.b.new_context(service_workers="block", viewport={"width": 390, "height": 844})
    v.ctx.append(b)
    g = b.new_page()
    g.on("pageerror", lambda e: v.feil.append(str(e)))
    v.aapne(g, "sikkerhet")
    g.screenshot(path="/tmp/rv/sikkerhet.png", full_page=True)
    assert g.evaluate("d=>gjenopprett(d)", kopi) >= 3
    assert g.evaluate("d=>gjenopprett(d)", kopi) == 0, "ingenting legges til to ganger"
    v.aapne(g, "skytelogg")
    assert len(g.evaluate("JSON.parse(localStorage.getItem('stS'))")) == 2
    v.aapne(g, "ladelogg")
    assert g.locator("[data-a=edit]").count() >= 1


def test_synkroniser_alle(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "skytelogg")
    hent_inn(a, skytefil())
    v.synk(a)
    v.aapne(b, "sikkerhet")
    b.click("#alle")
    b.wait_for_function("document.getElementById('astat').textContent.startsWith('Alle')||document.getElementById('astat').textContent.startsWith('Ikke')", timeout=90000)
    assert b.inner_text("#astat").startswith("Alle"), b.inner_text("#astat")
    assert len(b.evaluate("JSON.parse(localStorage.getItem('stS'))")) == 2


def test_ladning_i_vaapenskapet_brukes_i_kulebane_og_jaktlogg(v):
    a, b = v.enhet(), v.enhet()
    v.aapne(a, "ladelogg")
    a.click("[data-a=new]")
    a.select_option("#kaliber", "6,5x55")
    a.fill("[data-k=ku_vekt]", "120")
    a.check("#skap")
    a.click("[data-a=save]")
    a.wait_for_timeout(2500)
    v.synk(a)
    assert len(v.levende("ammo")) == 1, v.sky.keys()
    assert "I våpenskapet" in a.locator("#m").text_content()
    v.aapne(b, "kulebane")
    v.synk(b)
    b.click("#tabs [data-t=utstyr]")
    b.wait_for_timeout(500)
    navn = b.locator("#skap option").all_inner_texts()[1]
    assert navn.startswith("Lot "), navn
    b.select_option("#skap", label=navn)
    assert b.input_value("#pn_p") == navn and abs(float(b.input_value("#i_m").replace(",", ".")) - 7.8) < .1
    antall = b.evaluate("JSON.parse(localStorage.getItem('kbS')).p.length")
    b.select_option("#skap", label=navn)
    assert b.evaluate("JSON.parse(localStorage.getItem('kbS')).p.length") == antall, "samme ladning lager ikke to patroner"
    b.locator("#skapw").scroll_into_view_if_needed()
    b.screenshot(path="/tmp/rv/skap-kulebane.png")
    v.aapne(b, "jaktlogg")
    v.synk(b)
    b.click("nav [data-v=ny]")
    b.fill("#type", "Post")
    b.fill("#terreng", "Testskogen")
    b.select_option("#ammovalg", label=navn)
    b.click("#sk .prim")
    b.wait_for_timeout(500)
    assert b.evaluate("JSON.parse(localStorage.getItem('jaktlogg.v1')).turer[0].ammo") == navn
    # krysset fjernes: ladningen går ut av våpenskapet, men turen beholder navnet
    a.click("[data-a=edit] >> nth=0") if a.locator("[data-a=edit] >> nth=0").is_visible() else (a.click("details.gr >> nth=0 >> summary"), a.click("[data-a=edit] >> nth=0"))
    a.uncheck("#skap")
    a.click("[data-a=save]")
    a.wait_for_timeout(2500)
    v.synk(a)
    v.synk(b)
    assert b.evaluate("Ammo.alle().length") == 0


def test_fjerne_fra_vaapenskapet_beholder_loggene(v):
    a = v.enhet()
    v.aapne(a, "vapenskap")
    a.evaluate("""()=>{Vapen.leggTil({id:'r1',navn:'Sauer',cal:'6,5x55',endret:1});Vapen.leggTil({id:'h1',navn:'Khan',cal:'12/76',endret:1});
      localStorage.setItem('stS',JSON.stringify([{id:'s1',dato:'2026-12-01',vapen:'r1',type:'okt',skudd:'10',ammo:'Lapua TRX',endret:1}]))}""")
    a.reload()
    a.wait_for_timeout(800)
    a.click("summary:has-text('Legg til ammunisjon')")
    a.fill("#ny [name=navn]", "Hagle US5")
    a.select_option("#ny [name=cal]", "12/70")
    a.click("#ny button")
    a.wait_for_timeout(300)
    # fjern ammunisjon fra loggen og et våpen: skyteloggen er urørt
    a.click("summary:has-text('6,5x55')")
    a.click("[data-skjul='Lapua TRX']")
    assert a.locator("[data-skjul='Lapua TRX']").count() == 0
    a.click("[data-fjern=r1]")
    assert a.locator("[data-fjern=r1]").count() == 0
    assert a.evaluate("JSON.parse(localStorage.getItem('stS'))[0].ammo") == "Lapua TRX"
    a.screenshot(path="/tmp/rv/vapenskap-fjern.png", full_page=True)
    v.aapne(a, "skytelogg")
    assert "Lapua TRX" in a.locator("body").text_content()
    assert a.evaluate("Ammo.alle().map(x=>x.navn)") == ["Hagle US5"]
    # haglepatroner vises ikke i Kulebane, selv uten valgt riflekaliber
    v.aapne(a, "kulebane")
    assert a.locator("#skap option", has_text="Hagle").count() == 0
    # legg tilbake
    v.aapne(a, "vapenskap")
    a.click("summary:has-text('Fjernet')")
    a.click("[data-vtilbake=r1]")
    a.click("[data-vis='Lapua TRX']")
    assert a.locator("[data-fjern=r1]").count() == 1
    assert a.evaluate("Ammo.fjernede().length") == 0


def test_paaminnelse_om_sikkerhetskopi(v):
    g = v.enhet()
    v.aapne(g, "")
    vis = lambda: g.locator("#paaminn").is_visible()
    sett = lambda endret, sist: (g.evaluate("([e,s])=>{localStorage.setItem('felles.kopi.endret',e);localStorage.setItem('felles.kopi.sist',s)}", [endret, sist]), g.reload())
    naa = g.evaluate("Date.now()")
    dag = 86400000
    assert not vis(), "ingen påminnelse uten endringer"
    sett(naa, 0)
    assert vis()
    sett(naa, naa - 10 * dag)
    assert not vis()
    sett(naa - 50 * dag, naa - 40 * dag)
    assert not vis(), "ingenting endret siden kopien"
    sett(naa, naa - 40 * dag)
    assert vis()
    g.screenshot(path="/tmp/rv/paaminn.png")
    v.aapne(g, "sikkerhet")
    g.evaluate("navigator.canShare=undefined")
    with g.expect_download():
        g.click("#kopi")
    assert "Siste kopi" in g.inner_text("#ksist")
    v.aapne(g, "")
    assert not vis()
    v.aapne(g, "verktoy")
    g.evaluate("localStorage.removeItem('felles.kopi.endret');localStorage.removeItem('felles.sky');Sky.endret()")
    assert g.evaluate("!!localStorage.getItem('felles.kopi.endret')"), "merkes også uten skylagring"


def test_eldre_sikkerhetskopier_hentes_paa_fellessiden(v):
    g = v.enhet()
    v.aapne(g, "sikkerhet")
    for fil in [
        {"app": "jaktlogg", "versjon": 1, "turer": [{"id": "t1", "dato": "2026-10-01", "type": "Post", "terreng": "A", "endret": 1}], "slettet": {}},
        {"skytelogg": [{"id": "s1", "dato": "2026-10-01", "type": "okt", "vapen": "r1", "skudd": "5", "endret": 1}], "vapen": [{"id": "r1", "navn": "Sauer", "cal": "6,5x55"}]},
        {"profiles": [{"id": "r1", "name": "Sauer", "cal": "6,5x55"}], "entries": [{"id": "e1", "profile": "r1", "date": "2026-10-01", "res": []}]},
    ]:
        g.set_input_files("#hent", files=[{"name": "k.json", "mimeType": "application/json", "buffer": json.dumps(fil).encode()}])
        g.wait_for_timeout(600)
        assert "Hentet" in g.locator("#kstat").text_content(), g.locator("#kstat").text_content()
    v.aapne(g, "jaktlogg")
    assert g.evaluate("JSON.parse(localStorage.getItem('jaktlogg.v1')).turer.length") == 1
    assert "Post" in g.locator("body").text_content(), g.locator("body").text_content()[:600]
    v.aapne(g, "skytelogg")
    assert "Sauer" in g.locator("body").text_content()
    v.aapne(g, "ladelogg")
    assert g.locator("[data-a=edit]").count() == 1
    for app in ["jaktlogg", "kulebane", "ladelogg", "skytelogg", "gruppeanalyse"]:
        v.aapne(g, app)
        assert g.locator("input[type=file][accept*=json]").count() == 0, app


def test_skyboksen_finnes_bare_paa_fellessiden(v):
    g = v.enhet()
    for app in ["jaktlogg", "kulebane", "ladelogg", "skytelogg", "gruppeanalyse", "vapenskap"]:
        v.aapne(g, app)
        assert g.locator("#skyboks, .sky").count() == 0, app
        assert g.locator("#skyvarsel").count() == 0, app
    # utløpt innlogging skal synes i appen
    g.route("**/securetoken.googleapis.com/**", lambda r: r.fulfill(status=400, body="{}", headers={"Access-Control-Allow-Origin": "*"}))
    v.aapne(g, "skytelogg")
    assert "Ikke synkronisert" in g.locator("#skyvarsel").text_content()
    g.click("#skyvarsel")
    g.wait_for_timeout(800)
    assert g.locator(".sky").count() == 1


def test_nytt_vaapen_skiller_paa_rifle_hagle_og_kombi(v):
    g = v.enhet()
    v.aapne(g, "vapenskap")
    def nytt(navn, type_, cal, cal2=None):
        g.click("button:has-text('Nytt våpen')")
        g.fill("dialog [name=navn]", navn)
        g.select_option("dialog [name=type]", type_)
        assert g.locator("dialog [name=tw]").is_visible() == (type_ != "hagle")
        assert g.locator("dialog [name=demper]").is_visible() == (type_ == "rifle")
        assert g.locator("dialog [name=cal2]").is_visible() == (type_ == "kombi")
        g.select_option("dialog [name=cal]", cal)
        if cal2:
            g.select_option("dialog [name=cal2]", cal2)
            g.screenshot(path="/tmp/rv/kombi.png")
        g.click("dialog .pri")
        g.wait_for_timeout(300)
    nytt("Sauer", "rifle", "6,5x55")
    nytt("Khan", "hagle", "12/76")
    nytt("Blaser", "kombi", ".308 Win", "12/70")
    assert "12/76" not in g.evaluate("Vapen.CALS.join()")
    alle = g.evaluate("Vapen.alle().map(w=>[w.navn,w.type,w.cal,w.cal2||''])")
    assert sorted(alle) == [["Blaser", "kombi", ".308 Win", "12/70"], ["Khan", "hagle", "12/76", ""], ["Sauer", "rifle", "6,5x55", ""]], alle
    assert ".308 Win + 12/70" in g.locator("body").text_content()
    g.evaluate("Ammo.leggTil({navn:'Hagl US5',cal:'12/70'})")
    # kombivåpenet får haglepatroner i skyteloggen og rifla i Kulebane, hagla holdes utenfor
    v.aapne(g, "kulebane")
    rifler = g.evaluate("JSON.parse(localStorage.getItem('kbS')||'{\"r\":[]}').r.map(r=>r.name)")
    assert "Khan" not in rifler, rifler
    v.aapne(g, "skytelogg")
    kombi = g.evaluate("Vapen.alle().find(w=>w.navn==='Blaser').id")
    g.select_option("#vv", kombi)
    g.click("[data-a=ny]")
    assert "Hagl US5" in g.locator("form").inner_html()


if __name__ == "__main__":
    server, url = start_server()
    brutt = 0
    with sync_playwright() as p:
        nettleser = p.chromium.launch()
        for navn, test in list(globals().items()):
            if not navn.startswith("test_"):
                continue
            v = Verden(nettleser, url)
            try:
                test(v)
                assert not v.feil, v.feil
                print("ok   ", navn)
            except Exception:
                brutt += 1
                print("FEIL ", navn)
                traceback.print_exc()
            finally:
                v.lukk()
        nettleser.close()
    server.shutdown()
    sys.exit(1 if brutt else 0)
