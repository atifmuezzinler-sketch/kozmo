/* ============================================================
   GÜNLÜK SKORLAR — gökyüzündeki gezegenlerin doğum haritasıyla
   yaptığı açılardan (transit) ve bulunduğu evlerden hesaplanır.
   Rastgelelik yoktur: aynı harita + aynı gün = aynı sonuç.
   Hangi noktanın hangi alanı temsil ettiği astroloji geleneğine
   dayanan bir yorum tercihidir; ağırlıklar aşağıda açıkça yazılı.
   ============================================================ */
import { norm } from "./astro.js";
import { GEZEGENLER, ACILAR, ayrim, dogumHaritasi } from "./harita.js";

/* Her alanın doğum haritasındaki temsilcileri ve evleri */
const ALANLAR = {
  aile: { noktalar: { ay: 1, ic: 0.8, gunes: 0.5, venus: 0.4 }, evler: [4] },
  is: { noktalar: { mc: 1, gunes: 0.8, saturn: 0.6, merkur: 0.6, mars: 0.4 }, evler: [10, 6] },
  ask: { noktalar: { venus: 1, ds: 0.8, mars: 0.7, ay: 0.5 }, evler: [7, 5] },
  para: { noktalar: { jupiter: 0.9, venus: 0.7, saturn: 0.5, merkur: 0.4, gunes: 0.3 }, evler: [2, 8] },
};

/* agirlik: gökteki gezegenin etkisi · tolerans: açının sayıldığı sapma
   kavusum: kavuşumda destek (+) ya da zorlama (-) payı
   ev: alanın evinden geçerken destek / zorlama payı */
const TRANSIT = {
  ay: { agirlik: 1, tolerans: 7, kavusum: 0.5, ev: [0.7, 0] },
  gunes: { agirlik: 0.8, tolerans: 4, kavusum: 0.6, ev: [0.4, 0] },
  merkur: { agirlik: 0.6, tolerans: 3, kavusum: 0.3, ev: [0.2, 0] },
  venus: { agirlik: 0.8, tolerans: 4, kavusum: 1, ev: [0.5, 0] },
  mars: { agirlik: 0.8, tolerans: 4, kavusum: -0.8, ev: [0.1, 0.5] },
  jupiter: { agirlik: 0.7, tolerans: 4, kavusum: 1, ev: [0.4, 0] },
  saturn: { agirlik: 0.7, tolerans: 3, kavusum: -0.8, ev: [0, 0.35] },
  uranus: { agirlik: 0.5, tolerans: 2, kavusum: -0.6, ev: [0, 0.15] },
  neptun: { agirlik: 0.4, tolerans: 2, kavusum: -0.3, ev: [0, 0] },
  pluton: { agirlik: 0.5, tolerans: 2, kavusum: -0.6, ev: [0, 0] },
};

/* Açı türünün payı: + destek, - zorlama */
const ACI_PAYI = { altmislik: 0.6, kare: -0.85, ucgen: 0.9, karsit: -0.75 };

const onbellek = new Map();
function natalNoktalar(profile) {
  const anahtar = `${profile.birthDate}|${profile.time || ""}|${profile.city?.ad || ""}`;
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);
  const h = dogumHaritasi(profile);
  /* Saat bilinmiyorsa Ay ±7° belirsizdir; hesaba katılmaz */
  const noktalar = {};
  for (const g of h.gezegenler)
    if (h.saatli || g.k !== "ay") noktalar[g.k] = { ad: g.ad, lon: g.lon };
  if (h.saatli) {
    noktalar.mc = { ad: "Tepe Noktası", lon: h.tepe.lon };
    noktalar.ic = { ad: "Dip Noktası", lon: norm(h.tepe.lon + 180) };
    noktalar.ds = { ad: "Alçalan", lon: norm(h.yukselen.lon + 180) };
  }
  const sonuc = {
    saatli: h.saatli,
    noktalar,
    ilkBurc: h.saatli ? Math.floor(h.yukselen.lon / 30) : null,
  };
  onbellek.set(anahtar, sonuc);
  return sonuc;
}

const gokOnbellek = new Map();
function gokyuzu(an) {
  const k = an.getTime();
  if (!gokOnbellek.has(k))
    gokOnbellek.set(k, GEZEGENLER.map((g) => ({ k: g.k, ad: g.ad, lon: g.boylam(an) })));
  return gokOnbellek.get(k);
}

const sinirla = (v) => Math.max(8, Math.min(95, Math.round(v)));

/* Gün boyu sabit kalsın diye her zaman o günün öğle vakti kullanılır */
export function transitSkorlari(profile, tarih) {
  const natal = natalNoktalar(profile);
  const an = new Date(tarih.getFullYear(), tarih.getMonth(), tarih.getDate(), 12);
  const gok = gokyuzu(an);
  const skorlar = {};
  const etkenler = [];

  for (const [alan, { noktalar, evler }] of Object.entries(ALANLAR)) {
    let destek = 0, zorlama = 0, toplam = 0;
    const ekle = (pay) => { if (pay > 0) destek += pay; else zorlama -= pay; };

    for (const [nk, nAgirlik] of Object.entries(noktalar)) {
      const n = natal.noktalar[nk];
      if (!n) continue;
      toplam += nAgirlik;
      for (const t of gok) {
        const tr = TRANSIT[t.k];
        const s = ayrim(t.lon, n.lon);
        const aci = ACILAR.find((a) => Math.abs(s - a.derece) <= tr.tolerans);
        if (!aci) continue;
        const yakinlik = 1 - Math.abs(s - aci.derece) / (tr.tolerans + 1);
        const pay = (aci.k === "kavusum" ? tr.kavusum : ACI_PAYI[aci.k]) *
          tr.agirlik * nAgirlik * yakinlik;
        ekle(pay);
        etkenler.push({ alan, t: t.ad, n: n.ad, aci: aci.ad, pay });
      }
    }
    /* Temsilci sayısı az olan alan (saatsiz harita) sönük kalmasın */
    const olcek = 2.2 / Math.max(1.2, toplam);
    destek *= olcek;
    zorlama *= olcek;

    if (natal.ilkBurc !== null)
      for (const t of gok) {
        const ev = ((Math.floor(t.lon / 30) - natal.ilkBurc + 12) % 12) + 1;
        if (!evler.includes(ev)) continue;
        const [d, z] = TRANSIT[t.k].ev;
        destek += d;
        zorlama += z;
        if (d || z) etkenler.push({ alan, t: t.ad, ev, pay: d - z });
      }

    skorlar[alan] = {
      sans: sinirla(43 + 21 * destek - 9 * zorlama),
      risk: sinirla(30 + 25 * zorlama - 6 * destek),
    };
  }
  etkenler.sort((a, b) => Math.abs(b.pay) - Math.abs(a.pay));
  return { skorlar, etkenler, saatli: natal.saatli };
}
