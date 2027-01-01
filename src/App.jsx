import React, { useState, useMemo, useEffect } from "react";
import { Compass, Orbit, Users } from "lucide-react";
import { TR } from "./i18n/tr";
import { findCity, natalSunLon, signOf, ascendant } from "./lib/astro";
import { StarField, FontToggle } from "./components/Common";
import Onboarding from "./components/Onboarding";
import { WeatherBanner, SkyStrip } from "./components/Sky";
import { PusulaView, UyumView } from "./components/Views";
import HaritaView from "./components/Harita";

const SAKLA = "kozmo_profil";

/* Kayıtlı profildeki hesaplanmış alanları güncel hesapla yeniler: eski
   sürümde kaydedilen yükselen (sabit saat farkı) yanlış olabilir. */
function tazele(p) {
  const city = findCity(p.cityName);
  const rising = p.time && city ? ascendant(p.birthDate, p.time, city) : null;
  const sign = signOf(natalSunLon(p.birthDate, p.time, city));
  return { ...p, city, rising, sign };
}

export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const p = JSON.parse(localStorage.getItem(SAKLA));
      // Yapı doğrulaması: eksik/eski format profili reddet (güncelleme sonrası çökme kalkanı)
      if (p && p.birthDate && p.sign && p.sign.sembol && p.sign.el) return tazele(p);
      return null;
    } catch { return null; }
  });
  const [mode, setMode] = useState("pusula");
  const [firstReading, setFirstReading] = useState(!profile);
  const [duzenle, setDuzenle] = useState(false);
  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    if (mode !== "pusula") setFirstReading(false);
  }, [mode]);

  const kaydet = (p) => {
    setProfile(p);
    setDuzenle(false);
    setFirstReading(true);
    // Yalnızca üye olan cihaza kaydedilir; "sadece bakayım" diyen geçicidir.
    if (p.uye) {
      try { localStorage.setItem(SAKLA, JSON.stringify(p)); } catch { /* özel mod */ }
    } else {
      try { localStorage.removeItem(SAKLA); } catch { /* özel mod */ }
    }
  };
  /* "Sadece bakayım" diyen kullanıcı sonradan üye olmak isterse:
     mevcut profili üyeye çevirip cihaza kaydeder. */
  const uyeOl = () => {
    if (!profile) return;
    const uyeProfil = { ...profile, uye: true };
    setProfile(uyeProfil);
    try { localStorage.setItem(SAKLA, JSON.stringify(uyeProfil)); } catch { /* özel mod */ }
  };
  /* Silme yalnızca düzenleme ekranından, onayla yapılır. */
  const sil = () => {
    if (!window.confirm(TR.silOnay)) return;
    setProfile(null);
    setDuzenle(false);
    setFirstReading(true);
    setMode("pusula");
    try {
      localStorage.removeItem(SAKLA);
      localStorage.removeItem("kozmo_icerik"); // bu profile üretilmiş metinler
    } catch { /* özel mod */ }
  };

  return (
    <div className="kz-root relative" lang="tr">
      <StarField />
      {!profile || duzenle ? (
        <Onboarding onDone={kaydet} initial={profile}
          onCancel={() => setDuzenle(false)} onSil={sil} />
      ) : (
        <div className="max-w-2xl mx-auto px-4 py-8 relative" style={{ zIndex: 1 }}>
          <div className="flex items-center justify-between mb-5 gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <img src="/icons/icon-192.png" alt="Kozmo" width="26" height="26"
                style={{ borderRadius: 7, display: "block" }} />
              <span className="font-extrabold tracking-widest">KOZMO</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <FontToggle />
              <span className="text-sm kz-dim">
                {profile.sign.sembol} {profile.sign.ad}
                {profile.rising && <span> · Yük. {profile.rising.ad}</span>}
              </span>
              {!profile.uye && (
                <button className="kz-chip" style={{ fontSize: 11, padding: "4px 10px", color: "#d4af37" }}
                  onClick={uyeOl}>
                  {TR.becomeMemberShort}
                </button>
              )}
              <button className="kz-chip" style={{ fontSize: 11, padding: "4px 10px" }}
                onClick={() => setDuzenle(true)}>
                {TR.edit}
              </button>
            </div>
          </div>

          <WeatherBanner today={today} />

          <div className="flex gap-2 mb-5 flex-wrap">
            <button className={"kz-tab" + (mode === "pusula" ? " on" : "")}
              onClick={() => setMode("pusula")}>
              <Compass size={13} className="inline mr-1" /> {TR.modePusula}
            </button>
            <button className={"kz-tab" + (mode === "harita" ? " on" : "")}
              onClick={() => setMode("harita")}>
              <Orbit size={13} className="inline mr-1" /> {TR.modeHarita}
            </button>
            <button className={"kz-tab" + (mode === "uyum" ? " on" : "")}
              onClick={() => setMode("uyum")}>
              <Users size={13} className="inline mr-1" /> {TR.modeUyum}
            </button>
          </div>

          {/* Haritam'da takvim gösterilmez: çark ilk ekranda görünsün */}
          {mode !== "harita" && <SkyStrip today={today} />}
          {mode === "pusula" && (
            <PusulaView profile={profile} today={today} firstReading={firstReading} onUyeOl={uyeOl} />
          )}
          {mode === "harita" && (
            <HaritaView profile={profile} onDuzenle={() => setDuzenle(true)} />
          )}
          {mode === "uyum" && <UyumView profile={profile} />}

          <p className="text-center text-xs kz-dim mt-8 mb-1">{TR.disclaimer}</p>
          <p className="text-center kz-dim mb-6" style={{ fontSize: 12 }}>{TR.privacyNote}</p>
        </div>
      )}
    </div>
  );
}
