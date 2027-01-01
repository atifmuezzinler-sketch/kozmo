/* Şehir tablosu — KKTC ilçeleri, Türkiye'nin 81 ili, başlıca dünya şehirleri.
   Satır: "Ad|enlem|boylam". tz, IANA saat dilimi adıdır: yaz/kış saati ve
   geçmişteki saat değişiklikleri tarayıcının saat dilimi veritabanından gelir. */

const grup = (tz, satirlar) =>
  satirlar.split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
    const [ad, lat, lon] = s.split("|");
    return { ad, lat: Number(lat), lon: Number(lon), tz };
  });

/* Kuzey Kıbrıs 2016-17 kışında saatini geri almadı; Asia/Famagusta bunu içerir. */
const KKTC = grup("Asia/Famagusta", `
  Lefkoşa|35.19|33.36; Girne|35.34|33.32; Gazimağusa|35.12|33.94;
  Güzelyurt|35.20|32.99; İskele|35.29|33.89; Lefke|35.11|32.85`);

const TURKIYE = grup("Europe/Istanbul", `
  İstanbul|41.01|28.98; Ankara|39.93|32.86; İzmir|38.42|27.14; Bursa|40.19|29.06;
  Antalya|36.90|30.70; Adana|37.00|35.32; Adıyaman|37.76|38.28; Afyonkarahisar|38.76|30.54;
  Ağrı|39.72|43.05; Aksaray|38.37|34.03; Amasya|40.65|35.83; Ardahan|41.11|42.70;
  Artvin|41.18|41.82; Aydın|37.85|27.84; Balıkesir|39.65|27.88; Bartın|41.64|32.34;
  Batman|37.88|41.13; Bayburt|40.26|40.23; Bilecik|40.14|29.98; Bingöl|38.89|40.50;
  Bitlis|38.40|42.11; Bolu|40.74|31.61; Burdur|37.72|30.29; Çanakkale|40.15|26.41;
  Çankırı|40.60|33.62; Çorum|40.55|34.95; Denizli|37.78|29.09; Diyarbakır|37.91|40.24;
  Düzce|40.84|31.16; Edirne|41.68|26.56; Elazığ|38.68|39.22; Erzincan|39.75|39.49;
  Erzurum|39.90|41.27; Eskişehir|39.78|30.52; Gaziantep|37.07|37.38; Giresun|40.91|38.39;
  Gümüşhane|40.46|39.48; Hakkari|37.58|43.74; Hatay|36.20|36.16; Iğdır|39.92|44.05;
  Isparta|37.76|30.55; Kahramanmaraş|37.58|36.94; Karabük|41.20|32.62; Karaman|37.18|33.22;
  Kars|40.60|43.10; Kastamonu|41.39|33.78; Kayseri|38.72|35.49; Kırıkkale|39.85|33.51;
  Kırklareli|41.74|27.23; Kırşehir|39.15|34.16; Kilis|36.72|37.12; Kocaeli|40.77|29.94;
  Konya|37.87|32.48; Kütahya|39.42|29.98; Malatya|38.36|38.31; Manisa|38.61|27.43;
  Mardin|37.31|40.74; Mersin|36.81|34.63; Muğla|37.22|28.36; Muş|38.73|41.49;
  Nevşehir|38.62|34.71; Niğde|37.97|34.68; Ordu|40.98|37.88; Osmaniye|37.07|36.25;
  Rize|41.02|40.52; Sakarya|40.78|30.40; Samsun|41.29|36.33; Siirt|37.93|41.94;
  Sinop|42.03|35.15; Sivas|39.75|37.02; Şanlıurfa|37.17|38.79; Şırnak|37.52|42.46;
  Tekirdağ|40.98|27.51; Tokat|40.31|36.55; Trabzon|41.00|39.72; Tunceli|39.11|39.55;
  Uşak|38.68|29.41; Van|38.49|43.38; Yalova|40.65|29.27; Yozgat|39.82|34.80;
  Zonguldak|41.45|31.79`);

const DUNYA = [
  ...grup("Europe/London", "Londra|51.51|-0.13; Manchester|53.48|-2.24"),
  ...grup("Europe/Dublin", "Dublin|53.35|-6.26"),
  ...grup("Europe/Lisbon", "Lizbon|38.72|-9.14"),
  ...grup("Europe/Paris", "Paris|48.86|2.35; Lyon|45.76|4.84; Marsilya|43.30|5.37; Strazburg|48.58|7.75"),
  ...grup("Europe/Berlin", `Berlin|52.52|13.40; Hamburg|53.55|9.99; Münih|48.14|11.58;
    Köln|50.94|6.96; Frankfurt|50.11|8.68; Stuttgart|48.78|9.18; Düsseldorf|51.23|6.78;
    Hannover|52.38|9.73; Nürnberg|49.45|11.08`),
  ...grup("Europe/Amsterdam", "Amsterdam|52.37|4.90; Rotterdam|51.92|4.48; Lahey|52.08|4.30"),
  ...grup("Europe/Brussels", "Brüksel|50.85|4.35; Anvers|51.22|4.40"),
  ...grup("Europe/Vienna", "Viyana|48.21|16.37"),
  ...grup("Europe/Zurich", "Zürih|47.38|8.54; Cenevre|46.20|6.14; Basel|47.56|7.59"),
  ...grup("Europe/Rome", "Roma|41.90|12.50; Milano|45.46|9.19"),
  ...grup("Europe/Madrid", "Madrid|40.42|-3.70; Barselona|41.39|2.17"),
  ...grup("Europe/Athens", "Atina|37.98|23.73; Selanik|40.64|22.94; Gümülcine|41.12|25.41"),
  ...grup("Europe/Sofia", "Sofya|42.70|23.32; Filibe|42.14|24.75; Şumnu|43.27|26.92"),
  ...grup("Europe/Bucharest", "Bükreş|44.43|26.10"),
  ...grup("Europe/Belgrade", "Belgrad|44.79|20.45; Priştine|42.66|21.17"),
  ...grup("Europe/Skopje", "Üsküp|41.99|21.43"),
  ...grup("Europe/Sarajevo", "Saraybosna|43.86|18.41"),
  ...grup("Europe/Tirane", "Tiran|41.33|19.82"),
  ...grup("Europe/Stockholm", "Stockholm|59.33|18.07"),
  ...grup("Europe/Oslo", "Oslo|59.91|10.75"),
  ...grup("Europe/Copenhagen", "Kopenhag|55.68|12.57"),
  ...grup("Europe/Helsinki", "Helsinki|60.17|24.94"),
  ...grup("Europe/Warsaw", "Varşova|52.23|21.01"),
  ...grup("Europe/Prague", "Prag|50.08|14.44"),
  ...grup("Europe/Budapest", "Budapeşte|47.50|19.04"),
  ...grup("Europe/Kiev", "Kiev|50.45|30.52"),
  ...grup("Europe/Moscow", "Moskova|55.76|37.62"),
  ...grup("Asia/Baku", "Bakü|40.41|49.87"),
  ...grup("Asia/Tbilisi", "Tiflis|41.72|44.79"),
  ...grup("Asia/Yerevan", "Erivan|40.18|44.51"),
  ...grup("Asia/Tehran", "Tahran|35.69|51.39; Tebriz|38.08|46.29"),
  ...grup("Asia/Baghdad", "Bağdat|33.31|44.36; Erbil|36.19|44.01"),
  ...grup("Asia/Damascus", "Şam|33.51|36.29; Halep|36.20|37.13"),
  ...grup("Asia/Beirut", "Beyrut|33.89|35.50"),
  ...grup("Asia/Amman", "Amman|31.95|35.93"),
  ...grup("Africa/Cairo", "Kahire|30.04|31.24"),
  ...grup("Africa/Tripoli", "Trablus|32.89|13.19"),
  ...grup("Africa/Tunis", "Tunus|36.81|10.18"),
  ...grup("Africa/Algiers", "Cezayir|36.75|3.06"),
  ...grup("Africa/Casablanca", "Kazablanka|33.57|-7.59"),
  ...grup("Africa/Johannesburg", "Johannesburg|-26.20|28.05"),
  ...grup("Asia/Riyadh", "Riyad|24.71|46.68; Cidde|21.49|39.19"),
  ...grup("Asia/Qatar", "Doha|25.29|51.53"),
  ...grup("Asia/Kuwait", "Kuveyt|29.38|47.99"),
  ...grup("Asia/Dubai", "Dubai|25.20|55.27; Abu Dabi|24.45|54.38"),
  ...grup("Asia/Tashkent", "Taşkent|41.30|69.24"),
  ...grup("Asia/Samarkand", "Semerkant|39.65|66.96"),
  ...grup("Asia/Almaty", "Almatı|43.24|76.89; Astana|51.17|71.43"),
  ...grup("Asia/Bishkek", "Bişkek|42.87|74.59"),
  ...grup("Asia/Ashgabat", "Aşkabat|37.96|58.33"),
  ...grup("Asia/Karachi", "Karaçi|24.86|67.01"),
  ...grup("Asia/Kolkata", "Yeni Delhi|28.61|77.21; Mumbai|19.08|72.88"),
  ...grup("Asia/Bangkok", "Bangkok|13.76|100.50"),
  ...grup("Asia/Singapore", "Singapur|1.35|103.82"),
  ...grup("Asia/Shanghai", "Pekin|39.90|116.41; Şanghay|31.23|121.47"),
  ...grup("Asia/Hong_Kong", "Hong Kong|22.32|114.17"),
  ...grup("Asia/Seoul", "Seul|37.57|126.98"),
  ...grup("Asia/Tokyo", "Tokyo|35.68|139.69"),
  ...grup("Australia/Sydney", "Sidney|-33.87|151.21"),
  ...grup("Australia/Melbourne", "Melbourne|-37.81|144.96"),
  ...grup("America/New_York", "New York|40.71|-74.01; Washington|38.91|-77.04; Boston|42.36|-71.06; Miami|25.76|-80.19"),
  ...grup("America/Chicago", "Chicago|41.88|-87.63; Houston|29.76|-95.37"),
  ...grup("America/Los_Angeles", "Los Angeles|34.05|-118.24; San Francisco|37.77|-122.42"),
  ...grup("America/Toronto", "Toronto|43.65|-79.38; Montreal|45.50|-73.57"),
  ...grup("America/Vancouver", "Vancouver|49.28|-123.12"),
  ...grup("America/Mexico_City", "Mexico City|19.43|-99.13"),
  ...grup("America/Sao_Paulo", "São Paulo|-23.55|-46.63"),
  ...grup("America/Argentina/Buenos_Aires", "Buenos Aires|-34.60|-58.38"),
];

export const CITIES = [...KKTC, ...TURKIYE, ...DUNYA];
export const IL_SAYISI = TURKIYE.length;

/* Halk arasındaki adlar → tablodaki ad */
export const TAKMA_ADLAR = {
  Antakya: "Hatay", İzmit: "Kocaeli", Adapazarı: "Sakarya", Urfa: "Şanlıurfa",
  Maraş: "Kahramanmaraş", Antep: "Gaziantep", Afyon: "Afyonkarahisar",
  İçel: "Mersin", Magosa: "Gazimağusa", Mağusa: "Gazimağusa",
};
