/* Doğum haritası metinleri — anayasaya uygun: ikinci tekil şahıs,
   somut, kehanetsiz. "uc" anahtarları üç temel taşın burç yorumlarıdır. */

export const UC_BASLIK = {
  gunes: "Güneş · özün",
  ay: "Ay · duyguların",
  asc: "Yükselen · ilk izlenimin",
};

export const UC_METIN = {
  gunes: {
    "Koç": "Başlamak senin doğal hâlin; beklemek ise en zor ödevin. Fikrini denemeden rafa kaldıramazsın.",
    "Boğa": "Acele etmeden, sağlam kurmayı seversin. Rahatın bozulunca inadın uyanır; sabrın ise en büyük sermayen.",
    "İkizler": "Merakın seni ayakta tutar. Bir konuyu konuşarak anlarsın; sıkıldığında yeni bir soru bulursun.",
    "Yengeç": "Güvendiğin yerde açılırsın. Hatırlama gücün yüksek; sevdiklerini korumak sende refleks.",
    "Aslan": "Yaptığın işe imzanı atmak istersin. Görülünce parlar, cömertliğinle ortamı ısıtırsın.",
    "Başak": "Ayrıntıyı herkesten önce görürsün. İşe yaramak sana iyi gelir; kendine de aynı anlayışı göster.",
    "Terazi": "İki tarafı birden duyarsın. Uyum ve incelik ararsın; kendi tercihini söylemek bazen emek ister.",
    "Akrep": "Yüzeyle yetinmezsin. Az kişiye derin bağlanır, bir işin aslını öğrenene kadar bırakmazsın.",
    "Yay": "Ufuk genişledikçe canlanırsın. Açık sözlüsün; anlam bulamadığın yerde uzun kalmazsın.",
    "Oğlak": "Uzun yolu göze alırsın. Sorumluluk sana yakışır; dinlenmeyi de plana yazmayı unutma.",
    "Kova": "Kalıbın dışından bakarsın. Özgürlüğün kadar dostluğa ve ortak fikre de değer verirsin.",
    "Balık": "Söylenmeyeni de sezersin. Hayal gücün geniş; sınır çizdiğinde hem sen hem sevdiklerin rahatlar.",
  },
  ay: {
    "Koç": "Duygun hızlı yükselir, hızlı söner. İçinde tutmaktansa söyleyip yola devam etmek sana iyi gelir.",
    "Boğa": "Sakinlik, iyi bir sofra, tanıdık bir köşe seni toparlar. Ani değişiklik içini huzursuz eder.",
    "İkizler": "Hissettiğini adlandırınca rahatlarsın. Bir dostla konuşmak sana molanın en iyi hâli.",
    "Yengeç": "Duyguların derin ve hafızalı. Ev hissi veren insanlar ve alışkanlıklar seni besler.",
    "Aslan": "Takdir edilmek içini ısıtır. Neşeni paylaşacak birini bulunca yorgunluğun hafifler.",
    "Başak": "Kaygını düzenle yatıştırırsın. Küçük bir işi bitirmek sana uzun bir teselliden iyi gelir.",
    "Terazi": "Gerginlik sürerken dinlenemezsin. Adil bir konuşma ve güzel bir ortam dengeni geri getirir.",
    "Akrep": "Hislerin yoğun, dışarıya ise ölçülü. Güven oluşmadan kapıyı açmaz, açınca tam açarsın.",
    "Yay": "İçin daralınca yol, yürüyüş, yeni bir konu ararsın. İyimserliğin kendi ilacın.",
    "Oğlak": "Duygunu önce toparlar, sonra gösterirsin. Destek istemek zayıflık değil; listene ekle.",
    "Kova": "Hislerine biraz uzaktan bakarsın. Alan tanıyan yakınlık sana en sıcak gelenidir.",
    "Balık": "Ortamın havasını sünger gibi çekersin. Yalnız kaldığın sessiz bir saat seni arındırır.",
  },
  asc: {
    "Koç": "İnsanlar seni önce hızınla tanır: doğrudan, canlı, ilk adımı atan.",
    "Boğa": "İlk izlenimin sakin ve güven veren. Aceleye gelmeyeceğin uzaktan belli.",
    "İkizler": "Seni sohbetinle tanırlar: meraklı, çevik, her konuya bir sorun var.",
    "Yengeç": "Önce ölçer, sonra yaklaşırsın. İnsanlar sende korunaklı bir sıcaklık bulur.",
    "Aslan": "Odaya girişin fark edilir. Duruşun açık, cömert ve kendinden emin görünür.",
    "Başak": "İlk bakışta derli toplu ve dikkatlisin. Yardım edecek bir şey hemen gözüne çarpar.",
    "Terazi": "Nezaketin önden gider. İnsanlar yanında kendilerini dinlenmiş hisseder.",
    "Akrep": "Az söyler, çok fark edersin. Bakışın merak uyandırır.",
    "Yay": "Rahat ve açık görünürsün. Gülüşün ve açık sözün buzu hızlı kırar.",
    "Oğlak": "Ciddi ve güvenilir bir izlenim bırakırsın; espri sonradan gelir, isabetli gelir.",
    "Kova": "Kendine has bir hâlin var. Dostça ama mesafesini bilen biri gibi görünürsün.",
    "Balık": "Yumuşak ve uyumlu bir giriş yaparsın. İnsanlar sana kolayca içini açar.",
  },
};

export const GEZEGEN_ROL = {
  gunes: "Özün ve hayatta neyle parladığın.",
  ay: "Duyguların ve neyle rahatladığın.",
  merkur: "Düşünme, öğrenme ve konuşma biçimin.",
  venus: "Sevme, beğenme ve değer verme biçimin.",
  mars: "Harekete geçme ve mücadele biçimin.",
  jupiter: "Büyüdüğün, cömertleştiğin alan.",
  saturn: "Emek ve sabır isteyen dersin.",
  uranus: "Alışılmışı bozduğun yer; kuşağınla paylaştığın bir tavır.",
  neptun: "Hayal kurduğun yer; kuşağınla paylaştığın bir ton.",
  pluton: "Köklü dönüşüm alanın; kuşağınla paylaştığın bir derinlik.",
  asc: "Dışarıya açılan kapın, ilk izlenimin.",
  mc: "Görünür olmak istediğin yön: iş, hedef, itibar.",
};

export const BURC_TONU = {
  "Koç": "atak ve doğrudan", "Boğa": "sabırlı ve somut", "İkizler": "meraklı ve konuşkan",
  "Yengeç": "koruyucu ve sezgili", "Aslan": "cömert ve görünür", "Başak": "titiz ve işe yarar",
  "Terazi": "dengeli ve ince", "Akrep": "derin ve kararlı", "Yay": "açık ve özgür",
  "Oğlak": "disiplinli ve uzun soluklu", "Kova": "bağımsız ve yenilikçi", "Balık": "hayalci ve şefkatli",
};

export const EV_ALANI = [
  "kendin, bedenin ve görünüşün", "para, emek ve değerlerin", "konuşma, öğrenme ve yakın çevre",
  "ev, aile ve kökler", "aşk, oyun ve yaratıcılık", "gündelik iş ve alışkanlıklar",
  "birebir ilişkiler ve ortaklık", "paylaşılan kaynaklar, güven ve dönüşüm",
  "yolculuk, inanç ve yüksek öğrenim", "meslek, hedef ve itibar",
  "dostlar, topluluk ve umutlar", "iç dünya, dinlenme ve geri çekilme",
];

export const ACI_ANLAMI = {
  kavusum: "iki tema iç içe çalışır, biri diğerinin sesini yükseltir",
  altmislik: "kullanırsan açılan bir kolaylık var",
  kare: "sürtünme var; seni harekete geçiren de bu",
  ucgen: "kendiliğinden akan bir yetenek",
  karsit: "iki uç arasında denge arayışı",
};
