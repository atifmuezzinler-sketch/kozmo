import {
  SunPosition, EclipticGeoMoon, GeoVector, Ecliptic, SiderealTime, Body,
} from "astronomy-engine";
import { CITIES, TAKMA_ADLAR } from "./sehirler.js";

export { CITIES };

/* Burç verisi */
export const SIGNS = [
  { ad: "Koç", sembol: "♈", el: "ates" },
  { ad: "Boğa", sembol: "♉", el: "toprak" },
  { ad: "İkizler", sembol: "♊", el: "hava" },
  { ad: "Yengeç", sembol: "♋", el: "su" },
  { ad: "Aslan", sembol: "♌", el: "ates" },
  { ad: "Başak", sembol: "♍", el: "toprak" },
  { ad: "Terazi", sembol: "♎", el: "hava" },
  { ad: "Akrep", sembol: "♏", el: "su" },
  { ad: "Yay", sembol: "♐", el: "ates" },
  { ad: "Oğlak", sembol: "♑", el: "toprak" },
  { ad: "Kova", sembol: "♒", el: "hava" },
  { ad: "Balık", sembol: "♓", el: "su" },
];
export const EL_AD = { ates: "Ateş", toprak: "Toprak", hava: "Hava", su: "Su" };

const D2R = Math.PI / 180;
export const norm = (d) => ((d % 360) + 360) % 360;
export const signOf = (lon) => {
  const l = Number(lon);
  if (!Number.isFinite(l)) return SIGNS[0]; // geçersiz girdi güvenlik kalkanı
  return SIGNS[Math.floor(norm(l) / 30)];
};

/* Geosantrik ekliptik boylamlar — hassas efemeris (astronomy-engine) */
export function sunLon(date) {
  return norm(SunPosition(date).elon);
}
export function moonLon(date) {
  return norm(EclipticGeoMoon(date).lon);
}
const BODY = {
  merkur: Body.Mercury, venus: Body.Venus, mars: Body.Mars,
  jupiter: Body.Jupiter, saturn: Body.Saturn,
};
export function planetLon(p, date) {
  const v = GeoVector(BODY[p], date, true);
  return norm(Ecliptic(v).elon);
}
export function isRetro(p, date) {
  const yarin = new Date(date.getTime() + 86400000);
  let d = planetLon(p, yarin) - planetLon(p, date);
  d = ((d + 540) % 360) - 180;
  return d < 0;
}

/* Ay evresi (Güneş-Ay uzanımından) */
export function moonPhase(date) {
  const e = norm(moonLon(date) - sunLon(date));
  const evreler = [
    [22.5, "Yeni Ay", "🌑"], [67.5, "Büyüyen Hilal", "🌒"],
    [112.5, "İlk Dördün", "🌓"], [157.5, "Şişkin Ay", "🌔"],
    [202.5, "Dolunay", "🌕"], [247.5, "Küçülen Şişkin", "🌖"],
    [292.5, "Son Dördün", "🌗"], [337.5, "Balzamik Hilal", "🌘"],
  ];
  for (const [lim, ad, ikon] of evreler) if (e < lim) return { ad, ikon, e };
  return { ad: "Yeni Ay", ikon: "🌑", e };
}

/* Verilen anda o saat diliminin UTC'den farkı (dakika) — yaz/kış saati dahil */
function ofsetDk(an, tz) {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric",
    day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
  }).formatToParts(new Date(an))) p[x.type] = Number(x.value);
  return Math.round(
    (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - an) / 60000
  );
}

/* Doğum yerinin duvar saatini UTC anına çevirir; o TARİHTE geçerli olan
   saat farkı kullanılır (ör. Türkiye 2016 öncesi kışın UTC+2). */
export function yereldenUtc(birthDate, timeStr, city) {
  const [y, m, g] = birthDate.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const duvar = Date.UTC(y, m - 1, g, hh, mm);
  const tahmin = duvar - ofsetDk(duvar, city.tz) * 60000;
  return new Date(duvar - ofsetDk(tahmin, city.tz) * 60000);
}

/* Doğum anındaki Güneş boylamı. Saat ve yer biliniyorsa gerçek doğum anı,
   bilinmiyorsa öğle (UTC) esas alınır. */
export function natalSunLon(birthDate, timeStr, city) {
  const d = timeStr && city
    ? yereldenUtc(birthDate, timeStr, city)
    : new Date(birthDate + "T12:00:00Z");
  if (isNaN(d.getTime())) return 0; // geçersiz tarih güvenlik kalkanı
  return sunLon(d);
}

/* Yükselen burç — hassas yıldız zamanı + klasik ASC formülü */
export function ascendant(birthDate, timeStr, city) {
  return signOf(yukselenBoylam(yereldenUtc(birthDate, timeStr, city), city));
}

/* Yükselen noktanın ekliptik boylamı (derece) */
export function yukselenBoylam(utc, city) {
  const gast = SiderealTime(utc); // saat cinsinden
  const lst = norm(gast * 15 + city.lon) * D2R;
  const eps = 23.4367 * D2R;
  const phi = city.lat * D2R;
  const a = Math.atan2(
    Math.cos(lst),
    -(Math.sin(lst) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))
  ) / D2R;
  return norm(a);
}

/* Tepe noktası (MC) boylamı */
export function tepeBoylam(utc, city) {
  const lst = norm(SiderealTime(utc) * 15 + city.lon) * D2R;
  const eps = 23.4367 * D2R;
  return norm(Math.atan2(Math.sin(lst), Math.cos(lst) * Math.cos(eps)) / D2R);
}

export function foldTr(s) {
  return s.trim().toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
export function findCity(text) {
  if (!text) return null;
  let f = foldTr(text);
  const takma = Object.entries(TAKMA_ADLAR).find(([k]) => foldTr(k) === f);
  if (takma) f = foldTr(takma[1]);
  return CITIES.find((c) => foldTr(c.ad) === f) || null;
}

/* Takvim günü — cihazın yerel saatine göre (UTC değil: gün gece yarısı döner) */
export function gunAnahtari(d) {
  const iki = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}
