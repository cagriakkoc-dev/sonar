"""Geçmiş KAP sunumları (son N gün, varsayılan 365) → bekci/sunumlar.json. Bir kez çalıştırılır; sonrası bekci.py (kap_isle).
KAP'a şirket filtresiz, günlük pencerelerle sorulur (yanıt 2.000 kayıtla sınırlı) (429'a karşı bekleme)."""
import datetime, json, os, sys, time, urllib.request

B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, B)
import sunum

GUN = int(sys.argv[1]) if len(sys.argv) > 1 else 365
# sitede sayfası olan şirketler (Yol B, 9 Ara 2026: public/sirket yerine yayının yazdığı küçük liste)
SITE = {c["t"] for c in json.load(open(os.path.join(B, "..", "public", "veri", "sirketler.json"), encoding="utf-8"))["sirketler"]}


def kap(f, t):
    body = {"fromDate": f.isoformat(), "toDate": t.isoformat(), "memberType": "IGS", "mkkMemberOidList": [], "inactiveCompanies": "N",
            "bdkMemberOidList": [], "subjectList": [], "srcCategory": "", "index": "", "market": "", "isLate": "", "term": "",
            "ruleType": "", "period": "", "year": "", "disclosureClass": ""}
    req = urllib.request.Request("https://www.kap.org.tr/tr/api/disclosure/members/byCriteria", json.dumps(body).encode(),
                                 {"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "Mozilla/5.0 Sonar-Bekci"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    bugun = datetime.date.today(); bas = bugun - datetime.timedelta(days=GUN); bul = []; toplam = 0
    f = bas
    while f <= bugun:
        t = f   # KAP yanıtı 2.000 kayıtla sınırlı: günlük pencere
        for den in range(4):
            try:
                R = kap(f, t); break
            except Exception as e:
                R = None; print("KAP hatası", f, t, repr(e)[:120]); time.sleep(30 * (den + 1))
        if R is None: f = t + datetime.timedelta(days=1); continue
        toplam += len(R)
        for d in R:
            kods = [k.strip() for k in (d.get("stockCodes") or "").split(",") if k.strip()]
            if not kods or not sunum.kap_sunum_mu(d): continue
            k = next((x for x in kods if x.upper() in SITE), None)
            if k: bul.append((k, d))
        print(f, len(R), "bildirim;", len(bul), "aday" + (" · UYARI: 2.000 sınırı" if len(R) >= 2000 else ""))
        f = t + datetime.timedelta(days=1); time.sleep(1.5)
    n = sunum.kap_isle(bul)
    print(f"toplam {toplam} bildirim, {len(bul)} sunum adayı, {n} kayıt eklendi; şirket: {len({k for k, _ in bul})}")
    for k, d in bul[:40]: print(" ", k, d.get("publishDate"), (d.get("summary") or d.get("subject") or "")[:90])


if __name__ == "__main__":
    main()
