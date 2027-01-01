import React, { useMemo, useState } from "react";
import { TR } from "../i18n/tr";
import { SIGNS, norm } from "../lib/astro";
import { dogumHaritasi, dereceYaz } from "../lib/harita";
import {
  UC_BASLIK, UC_METIN, GEZEGEN_ROL, BURC_TONU, EV_ALANI, ACI_ANLAMI,
} from "../content/harita-metinleri";

/* Semboller emoji yerine yazı karakteri olarak çizilsin */
const yazi = (s) => s + "\uFE0E";
const TON_RENK = { uyumlu: "#7fd6b0", gergin: "#e08aab", notr: "#d4af37" };

/* ---------- ÇARK ---------- */

const M = 170; // merkez
const R_DIS = 160, R_BURC = 134, R_GEZEGEN = 110, R_EV = 76, R_ACI = 64;

/* Üst üste binen sembolleri birbirinden uzaklaştırır (yalnızca çizimde) */
function yayilmis(gezegenler, enAz = 10) {
  const s = gezegenler.map((g) => ({ ...g, cizim: g.lon })).sort((a, b) => a.cizim - b.cizim);
  for (let tur = 0; tur < 60; tur++)
    for (let i = 0; i < s.length; i++) {
      const a = s[i], b = s[(i + 1) % s.length];
      const fark = norm(b.cizim - a.cizim);
      if (fark < enAz) {
        const it = (enAz - fark) / 2;
        a.cizim = norm(a.cizim - it);
        b.cizim = norm(b.cizim + it);
      }
    }
  return s;
}

function Cark({ harita }) {
  /* Yükselen solda (saat 9 yönünde), burçlar saat yönünün tersine ilerler */
  const taban = harita.yukselen ? harita.yukselen.lon : 0;
  const nokta = (lon, r) => {
    const t = ((180 + lon - taban) * Math.PI) / 180;
    return [M + r * Math.cos(t), M - r * Math.sin(t)];
  };
  const cizgi = (lon, r1, r2, props) => {
    const [x1, y1] = nokta(lon, r1), [x2, y2] = nokta(lon, r2);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} {...props} />;
  };
  const ilkEv = harita.yukselen ? Math.floor(harita.yukselen.lon / 30) : null;

  return (
    <svg viewBox="0 0 340 340" role="img" aria-label={TR.haritaCarkAd}
      style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }}>
      {[R_DIS, R_BURC, R_ACI].map((r) => (
        <circle key={r} cx={M} cy={M} r={r} fill="none" stroke="rgba(255,255,255,0.18)" />
      ))}
      {SIGNS.map((b, i) => {
        const [x, y] = nokta(i * 30 + 15, (R_DIS + R_BURC) / 2);
        return (
          <g key={b.ad}>
            {cizgi(i * 30, R_ACI, R_DIS, { stroke: "rgba(255,255,255,0.10)" })}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
              fontSize="15" fill="#d4af37">{yazi(b.sembol)}</text>
          </g>
        );
      })}
      {ilkEv !== null && SIGNS.map((_, i) => {
        const [x, y] = nokta(((ilkEv + i) % 12) * 30 + 15, R_EV);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central"
            fontSize="9" fill="#8f83b3">{i + 1}</text>
        );
      })}
      {harita.acilar.filter((x) => x.aci.derece > 0).map((x) => {
        const [x1, y1] = nokta(x.a.lon, R_ACI), [x2, y2] = nokta(x.b.lon, R_ACI);
        return (
          <line key={x.a.k + x.b.k} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={TON_RENK[x.aci.ton]} strokeOpacity="0.5" />
        );
      })}
      {[harita.yukselen, harita.tepe].filter(Boolean).map((n) => {
        const [x, y] = nokta(n.lon, R_DIS + 2);
        return (
          <g key={n.k}>
            {cizgi(n.lon, R_ACI, R_BURC, { stroke: "#d4af37", strokeWidth: 1.6 })}
            <text x={Math.min(332, Math.max(8, x))} y={Math.min(334, Math.max(8, y))}
              textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700"
              fill="#ece6f5" stroke="#1a0b2e" strokeWidth="3" paintOrder="stroke">{n.sembol}</text>
          </g>
        );
      })}
      {yayilmis(harita.gezegenler).map((g) => {
        const [x, y] = nokta(g.cizim, R_GEZEGEN);
        return (
          <g key={g.k}>
            {cizgi(g.lon, R_BURC - 6, R_BURC, { stroke: "#ece6f5" })}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
              fontSize="15" fill="#ece6f5">{yazi(g.sembol)}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- LİSTE SATIRI ---------- */

function Satir({ n, acik, onTik }) {
  return (
    <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
      <button onClick={onTik} aria-expanded={acik} className="w-full flex items-center gap-3 text-left"
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer",
          padding: "12px 0", fontFamily: "inherit", minHeight: 44 }}>
        <span className="kz-gold text-center" style={{ width: 24, fontSize: n.sembol.length > 1 ? 11 : 17 }}>
          {yazi(n.sembol)}
        </span>
        <span className="text-sm font-semibold" style={{ width: 104 }}>{n.ad}</span>
        <span className="text-sm flex-1">
          {n.olasi ? n.olasi.join(" / ") : `${n.burc.ad} ${dereceYaz(n.derece)}`}
          {n.geri && <span style={{ color: "#e08aab" }} title={TR.haritaGeri}> ℞</span>}
        </span>
        {n.ev && <span className="text-xs kz-dim">{n.ev}. ev</span>}
      </button>
      {acik && (
        <p className="text-sm kz-dim kz-fade pb-3" style={{ paddingLeft: 36, lineHeight: 1.7 }}>
          {GEZEGEN_ROL[n.k]}{" "}
          {n.olasi
            ? TR.haritaOlasi
            : <>Sende tonu {BURC_TONU[n.burc.ad]}.</>}
          {n.ev && <> {n.ev}. evde: {EV_ALANI[n.ev - 1]}.</>}
          {n.geri && <> {TR.haritaGeriAciklama}</>}
        </p>
      )}
    </div>
  );
}

/* ---------- GÖRÜNÜM ---------- */

export default function HaritaView({ profile, onDuzenle }) {
  const harita = useMemo(() => dogumHaritasi(profile), [profile]);
  const [acik, setAcik] = useState("");
  const [tumAcilar, setTumAcilar] = useState(false);

  const [gunes, ay] = harita.gezegenler;
  const ucTas = [
    { k: "gunes", n: gunes },
    { k: "ay", n: ay },
    ...(harita.yukselen ? [{ k: "asc", n: harita.yukselen }] : []),
  ];
  const satirlar = [...(harita.yukselen ? [harita.yukselen, harita.tepe] : []), ...harita.gezegenler];
  const acilar = tumAcilar ? harita.acilar : harita.acilar.slice(0, 6);

  return (
    <div className="kz-fade">
      {!harita.saatli && (
        <div className="kz-glass p-4 mb-5" style={{ border: "1px solid rgba(212,175,55,0.3)" }}>
          <p className="text-sm mb-3" style={{ lineHeight: 1.7 }}>
            {profile.time ? TR.haritaSehirYok : TR.haritaSaatYok}
          </p>
          <button className="kz-chip" onClick={onDuzenle}>{TR.haritaTamamla}</button>
        </div>
      )}

      <div className="kz-glass p-4 mb-5">
        <Cark harita={harita} />
      </div>

      {ucTas.map(({ k, n }) => (
        <div key={k} className="kz-glass p-5 mb-4">
          <p className="kz-eyebrow mb-2">{UC_BASLIK[k]}</p>
          <p className="text-lg font-light mb-2">
            <span className="kz-gold mr-2">{yazi(n.burc.sembol)}</span>
            {n.olasi ? n.olasi.join(" / ") : n.burc.ad}
          </p>
          <p className="text-sm" style={{ lineHeight: 1.8 }}>
            {n.olasi ? TR.haritaOlasi : UC_METIN[k][n.burc.ad]}
          </p>
        </div>
      ))}

      <div className="kz-glass p-5 mb-4">
        <p className="kz-eyebrow mb-1">{TR.haritaKonumlar}</p>
        <p className="text-xs kz-dim mb-3">{TR.haritaDokun}</p>
        {satirlar.map((n) => (
          <Satir key={n.k} n={n} acik={acik === n.k} onTik={() => setAcik(acik === n.k ? "" : n.k)} />
        ))}
      </div>

      {acilar.length > 0 && (
        <div className="kz-glass p-5 mb-4">
          <p className="kz-eyebrow mb-3">{TR.haritaAcilar}</p>
          {acilar.map((x) => (
            <div key={x.a.k + x.b.k} className="py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
              <p className="text-sm font-semibold">
                {x.a.ad} <span style={{ color: TON_RENK[x.aci.ton] }}>{yazi(x.aci.sembol)}</span> {x.b.ad}
                <span className="text-xs kz-dim font-normal"> · {x.aci.ad} · {TR.haritaSapma} {dereceYaz(x.sapma)}</span>
              </p>
              <p className="text-xs kz-dim mt-1" style={{ lineHeight: 1.6 }}>
                {ACI_ANLAMI[x.aci.k]}.
              </p>
            </div>
          ))}
          {harita.acilar.length > 6 && (
            <button className="kz-chip mt-3" onClick={() => setTumAcilar(!tumAcilar)}>
              {tumAcilar ? TR.haritaAzGoster : `${TR.haritaTumu} (${harita.acilar.length})`}
            </button>
          )}
        </div>
      )}

      <p className="text-xs kz-dim text-center" style={{ lineHeight: 1.7 }}>{TR.haritaYontem}</p>
    </div>
  );
}
