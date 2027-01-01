/* ============================================================
   DOĞUM HARİTASI — gezegen konumları, evler ve açılar
   Burçlar tropikal zodyağa, evler "bütün burç" yöntemine göredir:
   yükselenin bulunduğu burç 1. evdir, sonraki her burç sıradaki ev.
   ============================================================ */
import { Body, GeoVector, Ecliptic } from "astronomy-engine";
import {
  norm, signOf, sunLon, moonLon, yereldenUtc, yukselenBoylam, tepeBoylam,
} from "./astro.js";

const dis = (body) => (d) => norm(Ecliptic(GeoVector(body, d, true)).elon);

export const GEZEGENLER = [
  { k: "gunes", ad: "Güneş", sembol: "☉", kisisel: true, boylam: sunLon },
  { k: "ay", ad: "Ay", sembol: "☽", kisisel: true, boylam: moonLon },
  { k: "merkur", ad: "Merkür", sembol: "☿", kisisel: true, boylam: dis(Body.Mercury) },
  { k: "venus", ad: "Venüs", sembol: "♀", kisisel: true, boylam: dis(Body.Venus) },
  { k: "mars", ad: "Mars", sembol: "♂", kisisel: true, boylam: dis(Body.Mars) },
  { k: "jupiter", ad: "Jüpiter", sembol: "♃", boylam: dis(Body.Jupiter) },
  { k: "saturn", ad: "Satürn", sembol: "♄", boylam: dis(Body.Saturn) },
  { k: "uranus", ad: "Uranüs", sembol: "♅", boylam: dis(Body.Uranus) },
  { k: "neptun", ad: "Neptün", sembol: "♆", boylam: dis(Body.Neptune) },
  { k: "pluton", ad: "Plüton", sembol: "♇", boylam: dis(Body.Pluto) },
];

/* tolerans: açının kaç derece sapmaya kadar sayıldığı */
export const ACILAR = [
  { k: "kavusum", ad: "Kavuşum", sembol: "☌", derece: 0, tolerans: 8, ton: "notr" },
  { k: "altmislik", ad: "Altmışlık", sembol: "⚹", derece: 60, tolerans: 4, ton: "uyumlu" },
  { k: "kare", ad: "Kare", sembol: "□", derece: 90, tolerans: 6, ton: "gergin" },
  { k: "ucgen", ad: "Üçgen", sembol: "△", derece: 120, tolerans: 6, ton: "uyumlu" },
  { k: "karsit", ad: "Karşıt", sembol: "☍", derece: 180, tolerans: 8, ton: "gergin" },
];

/* İki boylam arasındaki en kısa ayrım (0-180) */
export const ayrim = (a, b) => Math.abs(norm(a - b + 180) - 180);

function geriMi(g, an) {
  if (g.k === "gunes" || g.k === "ay") return false;
  const yarin = new Date(an.getTime() + 86400000);
  return norm(g.boylam(yarin) - g.boylam(an) + 180) - 180 < 0;
}

export function dogumHaritasi({ birthDate, time, city }) {
  const saatli = !!(time && city);
  const anla = (saat) =>
    city ? yereldenUtc(birthDate, saat, city) : new Date(`${birthDate}T${saat}:00Z`);
  const an = anla(saatli ? time : "12:00");

  const asc = saatli ? yukselenBoylam(an, city) : null;
  const mc = saatli ? tepeBoylam(an, city) : null;
  const evNo = (lon) =>
    asc === null ? null : ((Math.floor(lon / 30) - Math.floor(asc / 30) + 12) % 12) + 1;

  const gezegenler = GEZEGENLER.map((g) => {
    const lon = g.boylam(an);
    /* Saat bilinmiyorsa gezegen gün içinde burç değiştirmiş olabilir */
    let olasi = null;
    if (!saatli) {
      const bas = signOf(g.boylam(anla("00:00")));
      const son = signOf(g.boylam(anla("23:59")));
      if (bas.ad !== son.ad) olasi = [bas.ad, son.ad];
    }
    return {
      k: g.k, ad: g.ad, sembol: g.sembol, kisisel: !!g.kisisel,
      lon, burc: signOf(lon), derece: norm(lon) % 30,
      ev: evNo(lon), geri: geriMi(g, an), olasi,
    };
  });

  const nokta = (k, ad, sembol, lon) => ({
    k, ad, sembol, kisisel: true, lon, burc: signOf(lon), derece: lon % 30, ev: evNo(lon),
  });
  const yukselen = saatli ? nokta("asc", "Yükselen", "AC", asc) : null;
  const tepe = saatli ? nokta("mc", "Tepe Noktası", "MC", mc) : null;

  /* Açılar: en az bir ucu kişisel olanlar (dış gezegenlerin kendi aralarındaki
     açılar bir kuşağın ortak özelliğidir). Saat yoksa Ay ±7° belirsizdir. */
  const uclar = [...gezegenler.filter((g) => saatli || g.k !== "ay")];
  if (saatli) uclar.push(yukselen, tepe);
  const acilar = [];
  for (let i = 0; i < uclar.length; i++)
    for (let j = i + 1; j < uclar.length; j++) {
      const a = uclar[i], b = uclar[j];
      if (!a.kisisel && !b.kisisel) continue;
      if ((a.k === "asc" && b.k === "mc") || (a.k === "mc" && b.k === "asc")) continue;
      const s = ayrim(a.lon, b.lon);
      const aci = ACILAR.find((x) => Math.abs(s - x.derece) <= x.tolerans);
      if (aci) acilar.push({ a, b, aci, sapma: Math.abs(s - aci.derece) });
    }
  acilar.sort((x, y) => x.sapma - y.sapma);

  return { saatli, an, gezegenler, yukselen, tepe, acilar };
}

/* "12° 05′" */
export function dereceYaz(d) {
  const toplam = Math.floor(d * 60);
  return `${Math.floor(toplam / 60)}° ${String(toplam % 60).padStart(2, "0")}′`;
}
