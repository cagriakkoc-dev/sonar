"""Şirket sitelerinde yatırımcı sunumu sayfası keşfi (tek seferlik araç). Kök IR sayfasından "sunum/presentation"
bağlantılarını izler (2 düzey), PDF sunum bağlantısı bulunan sayfaları raporlar → bekci/istek/sunum_kesif.log"""
import html as H, json, re, sys, urllib.parse, urllib.request, ssl

UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
      "Accept-Language": "tr-TR,tr;q=0.9", "Accept": "text/html,*/*"}
KOK = json.load(open(sys.argv[1]))
CTX = ssl.create_default_context(); CTX2 = ssl._create_unverified_context()
ANAHTAR = re.compile(r"sunum|presentation|sunumlar|yatirimci-sunum|investor-pres", re.I)
PDF = re.compile(r"\.pdf|download|/documents?/|getfile|dosya", re.I)


def al(u):
    for c in (CTX, CTX2):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25, context=c) as r:
                return r.geturl(), r.read(3_000_000).decode("utf-8", "ignore")
        except ssl.SSLError:
            continue
        except Exception as e:
            return u, "HATA " + repr(e)[:80]
    return u, "HATA ssl"


def linkler(base, h):
    out = []
    for m in re.finditer(r"<a\b[^>]*href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", h, re.S | re.I):
        u = urllib.parse.urljoin(base, H.unescape(m.group(1).strip())); t = re.sub(r"<[^>]+>|\s+", " ", m.group(2)).strip()
        out.append((u, H.unescape(t)[:90]))
    return out


for t, kokler in KOK.items():
  for kok in (kokler if isinstance(kokler, list) else [kokler]):
    print(f"=== {t} {kok}")
    u0, h0 = al(kok)
    if h0.startswith("HATA"):
        print("  kök:", h0); continue
    L0 = linkler(u0, h0)
    aday = [u0] + list(dict.fromkeys(u for u, x in L0 if ANAHTAR.search(u + " " + x) and not PDF.search(u)))[:8]
    gor = set()
    for u in aday:
        if u in gor: continue
        gor.add(u)
        b, h = al(u) if u != u0 else (u0, h0)
        if h.startswith("HATA"):
            print("  ", u, h); continue
        L = linkler(b, h)
        pdf = [(x, y) for x, y in L if PDF.search(x) and ANAHTAR.search(x + " " + y)]
        alt = [x for x, y in L if ANAHTAR.search(x + " " + y) and not PDF.search(x) and x not in gor][:4]
        print(f"  sayfa {b} · {len(h)//1024} KB · sunum pdf {len(pdf)}")
        for x, y in pdf[:4]: print("     ", y, "|", x[:160])
        for x in alt:
            if len(gor) > 14: break
            gor.add(x); b2, h2 = al(x)
            if h2.startswith("HATA"): continue
            p2 = [(a, c) for a, c in linkler(b2, h2) if PDF.search(a) and ANAHTAR.search(a + " " + c)]
            if p2:
                print(f"    alt {b2} · sunum pdf {len(p2)}")
                for a, c in p2[:3]: print("       ", c, "|", a[:160])
