import {
  sunLon, moonLon, planetLon, isRetro, moonPhase, signOf, natalSunLon, EL_AD,
} from "./astro.js";
import {
  AURA_COLORS, AURA_PALET, AURA_ALAN_NOT, MOTTOS, GUNUN_CUMLESI, MOON_SENT, CAT_HIGH, CAT_RISKY,
} from "../content/metinler.js";

export const KATEGORILER = ["aile", "is", "ask", "para"];

/* Tohumlu rastgelelik — aynı kullanıcı + aynı gün = aynı sonuç */
export function hashStr(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
export function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v) => Math.max(4, Math.min(98, Math.round(v)));
const sec = (r, dizi) => dizi[Math.floor(r() * dizi.length)];

export function elRel(a, b) {
  if (a === b) return "uyumlu";
  const ikili = (x, y) => (a === x && b === y) || (a === y && b === x);
  if (ikili("ates", "hava") || ikili("toprak", "su")) return "uyumlu";
  if (ikili("ates", "su") || ikili("hava", "toprak")) return "gergin";
  return "notr";
}

/* ============================================================
   MOCK ZEKA KATMANI — Claude API sözleşmesiyle aynı JSON şekli
   Faz 2'de bu fonksiyonun gövdesi API çağrısıyla değişecek;
   arayüz tarafında tek satır bile değişmeyecek.
   ============================================================ */
export function mockEngine(profile, date) {
  const dayKey = date.toISOString().slice(0, 10);
  const seed = hashStr(profile.birthDate + "|" + dayKey);
  const r = rng(seed);
  const natal = signOf(natalSunLon(profile.birthDate, profile.time, profile.city));
  const mSign = signOf(moonLon(date));
  const rel = elRel(natal.el, mSign.el);
  const bonus = rel === "uyumlu" ? 9 : rel === "gergin" ? -7 : 0;
  const phase = moonPhase(date);
  const vol =
    Math.abs(180 - phase.e) < 30 || phase.e < 30 || phase.e > 330 ? 8 : 0;

  const skorlar = {};
  for (const k of KATEGORILER) {
    skorlar[k] = {
      sans: clamp(34 + r() * 52 + bonus),
      risk: clamp(18 + r() * 52 + vol - bonus / 2),
    };
  }
  const best = KATEGORILER.reduce((a, b) =>
    skorlar[a].sans >= skorlar[b].sans ? a : b);
  const risky = KATEGORILER.reduce((a, b) =>
    skorlar[a].risk >= skorlar[b].risk ? a : b);

  /* Anti-tekrar rotasyonu: her içerik, havuz uzunluğuyla aralarında asal
     bir adımla döner — kullanıcı tüm havuzu görmeden hiçbir öğe tekrarlanmaz,
     art arda tekrar matematiksel olarak imkânsızdır. */
  const gunNo = Math.floor(date.getTime() / 86400000);
  const rot = (salt, len, step) =>
    (((hashStr(profile.birthDate + salt) + gunNo * step) % len) + len) % len;
  /* AURA RENGİ: günün baskın alanından (en yüksek şans) gelir.
     Ton, o alandaki şans-risk farkına göre belirlenir:
     fark belirginse "parlak" (yol açık), risk yakınsa "derin" (dikkat ister). */
  const bAlan = AURA_PALET[best] ? best : "para"; // güvenlik
  const bSans = skorlar[bAlan].sans, bRisk = skorlar[bAlan].risk;
  const ton = (bSans - bRisk) >= 20 ? "parlak" : "derin";
  const renk = AURA_PALET[bAlan][ton];
  /* Aura notu: renkle AYNI alan ve tondan gelir — böylece renk ve not
     birbirini doğrular. Renk baskın alanı gösterir, not onu somuta bağlar. */
  const notHavuz = AURA_ALAN_NOT[bAlan][ton];
  const auraNotu = notHavuz[rot("auranot", notHavuz.length, 3)];
  const motto = MOTTOS[rot("motto", MOTTOS.length, 7)];
  const havuz = GUNUN_CUMLESI[natal.el];
  /* adım, havuz boyuyla aralarında asal olacak şekilde seçilir → tam döngü:
     kullanıcı havuzdaki her cümleyi görmeden hiçbiri tekrarlanmaz */
  const asalAdim = (havuz.length % 7 === 0) ? 5 : 7;
  const cumleIdx = rot("cumle", havuz.length, asalAdim);

  const yukselen = profile.rising
    ? ` Yükselenin ${profile.rising.ad}; dış dünyaya açılan kapın bugün ${EL_AD[profile.rising.el].toLocaleLowerCase("tr-TR")} elementinden geçiyor.`
    : "";
  const analiz =
    `Güneş'in ${natal.ad} doğası bugün ${phase.ad.toLocaleLowerCase("tr-TR")} evresiyle buluşuyor; Ay ise ${mSign.ad} burcunda ilerliyor. ` +
    sec(r, MOON_SENT[rel]) + yukselen + " " +
    sec(r, CAT_HIGH[best]) + " " + sec(r, CAT_RISKY[risky]);

  /* "Bugün" tekrar kalkanı (anayasa: Sugarman maddesi).
     Analiz zaten "bugün" içeriyorsa, günün cümlesinde ondan kaçınılır.
     Rotasyon sırası korunur: aynı gün + aynı kullanıcı = aynı sonuç. */
  const analizBugun = (analiz.match(/bugün/gi) || []).length;
  let gununCumlesi = havuz[cumleIdx];
  if (analizBugun >= 1 && /bugün/i.test(gununCumlesi)) {
    for (let adim = 1; adim < havuz.length; adim++) {
      const aday = havuz[(cumleIdx + adim * asalAdim) % havuz.length];
      if (!/bugün/i.test(aday)) { gununCumlesi = aday; break; }
    }
  }

  return {
    skorlar,
    aura_rengi: renk.hex,
    aura_adi: renk.ad,
    aura_notu: auraNotu,
    aura_baskin_alan: bAlan,
    motto,
    gunun_cumlesi: gununCumlesi,
    analiz,
    meta: { natal, mSign, phase },
  };
}

export function mockSynastry(pA, pB, relType) {
  const sA = signOf(natalSunLon(pA.birthDate, pA.time, pA.city));
  const sB = signOf(natalSunLon(pB.birthDate));
  const rel = elRel(sA.el, sB.el);
  const base = rel === "uyumlu" ? 78 : rel === "gergin" ? 52 : 64;
  const r = rng(hashStr(pA.birthDate + "&" + pB.birthDate + "&" + relType));
  const skorlar = {};
  for (const k of KATEGORILER) skorlar[k] = clamp(base - 10 + r() * 24);
  const genel = clamp(base - 4 + r() * 12);

  /* [yalın, yönelme, bulunma, belirtme, tamlayan] — ek birleştirmek
     "dostluknı" gibi hatalar ürettiği için biçimler açık yazılır. */
  const RELTXT = {
    partner: ["romantik bağ", "romantik bağa", "romantik bağda", "romantik bağı", "romantik bağın"],
    arkadas: ["dostluk", "dostluğa", "dostlukta", "dostluğu", "dostluğun"],
    aile: ["aile bağı", "aile bağına", "aile bağında", "aile bağını", "aile bağının"],
    is: ["iş birliği", "iş birliğine", "iş birliğinde", "iş birliğini", "iş birliğinin"],
  };
  const [yalin, yonelme, bulunma, belirtme, tamlayan] = RELTXT[relType];
  const RELDICT = {
    uyumlu: [
      `${sA.ad} ile ${sB.ad}, ${EL_AD[sA.el]} ve ${EL_AD[sB.el]} elementlerinin doğal ittifakında buluşuyor. Bu ${yalin}, birbirini tamamlayan iki ritim gibi: biri tempo tutuyor, diğeri melodiyi taşıyor.`,
      `${sA.ad} ve ${sB.ad} arasında akış kolay; ${EL_AD[sA.el]} ile ${EL_AD[sB.el]} birbirini itmiyor, besliyor. Bu ${yalin}, çoğu ikilinin emekle kurduğu uyumu doğuştan taşıyor.`,
      `${sA.ad} ile ${sB.ad}, aynı frekansı yakalayan iki farklı ses gibi. ${EL_AD[sA.el]} ve ${EL_AD[sB.el]} elementleri bu ${yonelme} doğal bir rahatlık veriyor; anlaşmak için çabalamak gerekmiyor.`,
    ],
    gergin: [
      `${sA.ad} ile ${sB.ad}, ${EL_AD[sA.el]} ve ${EL_AD[sB.el]} elementlerinin klasik geriliminde. Bu ${yalin} kolay değil ama sığ da değil: sürtünme, doğru yönetilirse cila görevi görür.`,
      `${sA.ad} ve ${sB.ad} farklı hızlarda ilerliyor; ${EL_AD[sA.el]} ile ${EL_AD[sB.el]} ilk bakışta zıt görünür. Ama bu ${bulunma} fark, doğru bakınca zenginliğe dönüşür.`,
      `${sA.ad} ile ${sB.ad} birbirine kolay teslim olmaz; ${EL_AD[sA.el]} ve ${EL_AD[sB.el]} birbirini zorlar. Bu ${yalin}, konfor değil ama gelişim vaat eder — birbirini büyüten türden.`,
    ],
    notr: [
      `${sA.ad} ile ${sB.ad} arasında ne otomatik uyum ne kalıcı gerilim var; bu ${yalin} büyük ölçüde emeğe yazılmış bir hikâye. Gökyüzü burada kalemi size bırakıyor.`,
      `${sA.ad} ve ${sB.ad} için gökyüzü net bir yön çizmiyor; ${EL_AD[sA.el]} ile ${EL_AD[sB.el]} ne çeker ne iter. Bu ${belirtme} belirleyecek olan yıldızlar değil, sizin emeğiniz.`,
      `${sA.ad} ile ${sB.ad} arasında hikâye henüz yazılmamış; ${EL_AD[sA.el]} ve ${EL_AD[sB.el]} size boş bir sayfa bırakıyor. Bu ${tamlayan} rengi, ikinizin katacağı emekle belirlenecek.`,
    ],
  };
  const relIdx = hashStr(pA.birthDate + pB.birthDate + relType) % 3;
  return { skorlar, genel, analiz: RELDICT[rel][relIdx], sA, sB };
}

/* 7 günlük gökyüzü olayları — yapılandırılmış
   Olay tespiti: her takvim gününün başı (00:00) ile sonu karşılaştırılır;
   böylece olay, kullanıcının saatine göre gerçekleştiği güne yazılır. */
export function skyWeek(fromDate) {
  const out = [];
  const gunBasi = (i) =>
    new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + i);
  for (let i = 0; i < 7; i++) {
    const dOnce = gunBasi(i); // günün başı
    const d = gunBasi(i + 1); // günün sonu
    const ev = [];
    const p0 = moonPhase(dOnce).e, p1 = moonPhase(d).e;
    if (p0 < 180 && p1 >= 180)
      ev.push({ ikon: "🌕", metin: "Dolunay", not: "sonuçların görünür olduğu evre" });
    if (p1 < p0)
      ev.push({ ikon: "🌑", metin: "Yeni Ay", not: "yeni başlangıçlar için kapı aralığı" });
    if (isRetro("merkur", dOnce) !== isRetro("merkur", d))
      ev.push(isRetro("merkur", d)
        ? { ikon: "☿", metin: "Merkür retrosu başlıyor", not: "iletişimde çift kontrol zamanı" }
        : { ikon: "☿", metin: "Merkür retrosu bitiyor", not: "iletişim trafiği normale dönüyor" });
    if (signOf(sunLon(dOnce)).ad !== signOf(sunLon(d)).ad)
      ev.push({ ikon: "☀", metin: `Güneş ${signOf(sunLon(d)).ad} burcuna geçiyor`, not: "yeni sezon başlıyor" });
    if (signOf(planetLon("venus", dOnce)).ad !== signOf(planetLon("venus", d)).ad)
      ev.push({ ikon: "♀", metin: `Venüs ${signOf(planetLon("venus", d)).ad} burcuna geçiyor`, not: "aşk göstergeleri hareketleniyor" });
    if (signOf(planetLon("mars", dOnce)).ad !== signOf(planetLon("mars", d)).ad)
      ev.push({ ikon: "♂", metin: `Mars ${signOf(planetLon("mars", d)).ad} burcuna geçiyor`, not: "enerji ve hız göstergeleri değişiyor" });
    out.push({ d: dOnce, ev });
  }
  return out;
}

/* Skor gerekçesi — yalnızca gerçekten hesaplanan etkenleri söyler */
export function skorNasil(profile, daily) {
  const m = daily.meta.mSign;
  const rel = elRel(profile.sign.el, m.el);
  const e = daily.meta.phase.e;
  const vol = Math.abs(180 - e) < 30 || e < 30 || e > 330;
  const relTxt = {
    uyumlu: "uyumlu bir elementte ilerliyor; bu, günün skorlarını yukarı esnetiyor",
    gergin: "gerilimli bir elementte ilerliyor; bu, skorları temkinli tarafa çekiyor",
    notr: "nötr bir konumda; belirleyici olan senin kişisel gün formülün",
  };
  return `Ay bugün ${m.ad} burcunda ve senin ${EL_AD[profile.sign.el]} doğanla ${relTxt[rel]}. ` +
    (vol ? `${daily.meta.phase.ad} yakınlığı gün içi dalgalanmayı artırıyor. ` : "") +
    "Skorlar, doğum tarihin ve günün tarihinden üretilen bir gün formülüne dayanır; Ay'ın burcu sonucu biraz yukarı ya da aşağı çeker. Skorlar henüz doğum haritanın tamamını hesaba katmaz.";
}
