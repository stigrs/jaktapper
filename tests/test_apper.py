"""Tester appene i Chromium mot en etterlignet Firebase. Kjør: python3 tests/test_apper.py
Krever Playwright (pip install playwright && playwright install chromium). Bruker bare oppdiktede data."""
import functools, http.server, json, pathlib, re, socketserver, sys, tempfile, threading, traceback
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright

ROT = pathlib.Path(__file__).resolve().parent.parent
APPER = ["jaktlogg", "kulebane", "ladelogg", "gruppeanalyse", "skytelogg"]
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
    g.click("[data-tab=oppsett]")
    g.set_input_files("#imp", fil)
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


def test_ammunisjonsliste(v):
    g = v.enhet()
    v.aapne(g, "skytelogg")
    hent_inn(g, skytefil())
    g.click("[data-tab=logg]")
    g.click("[data-a=ny]")
    assert g.input_value("[name=akt]") == "Trening", "aktivitet fra forrige skyting"
    g.fill("[name=skudd]", "5")
    g.select_option("[name=ammo]", "*")
    g.fill("[name=ammony]", "Testladning")
    g.select_option("[name=bruk]", "jakt")
    g.select_option("[name=lad]", "hjemme")
    g.click("#f .btn.pri")
    g.click("[data-a=ny]")
    assert g.input_value("[name=ammo]") == "", "ammunisjon velges selv"
    g.select_option("[name=ammo]", "Testladning")
    g.fill("[name=skudd]", "3")
    g.click("#f .btn.pri")
    g.click("[data-tab=vapen]")
    g.click("details summary")
    assert "8 skudd" in g.inner_text(".ammo")
    g.select_option("[data-am=bruk]", "match")
    g.wait_for_timeout(300)
    assert g.input_value("[data-am=bruk]") == "match" and g.input_value("[data-am=lad]") == "hjemme"
    assert g.evaluate("document.documentElement.scrollWidth") <= 390
    g.screenshot(path="/tmp/rv/ammo.png", full_page=True)
    g.wait_for_timeout(2500)
    v.synk(g)
    b = v.enhet()
    v.aapne(b, "skytelogg")
    v.synk(b)
    l = b.evaluate("JSON.parse(localStorage.getItem('stS'))")
    a = [p for p in l if p["type"] == "ammo"]
    assert len(a) == 1 and a[0]["bruk"] == "match" and a[0]["lad"] == "hjemme", a
    assert sum(int(p["skudd"]) for p in l) == 28


def test_22_og_hagle_er_alltid_fabrikk(v):
    g = v.enhet()
    v.aapne(g, "skytelogg")
    g.evaluate("Vapen.leggTil({id:'r22',navn:'Salong',cal:'.22 LR'})")
    v.aapne(g, "skytelogg")
    g.click("[data-a=ny]")
    g.fill("[name=skudd]", "50")
    g.select_option("[name=akt]", "Trening")
    g.select_option("[name=ammo]", "*")
    assert g.locator("[name=lad]").count() == 0 and g.locator("[name=bruk]").count() == 0
    g.fill("[name=ammony]", "Testpatron")
    g.click("#f .btn.pri")
    a = [p for p in g.evaluate("JSON.parse(localStorage.getItem('stS'))") if p["type"] == "ammo"]
    assert a[0]["lad"] == "fabrikk", a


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
