# CORE – Odaklanma Platformu

Oyunlaştırılmış, Forest benzeri bir odaklanma ve üretkenlik web uygulaması. Odaklan, XP kazan, **orman** ya da **galaksi** büyüt; arkadaşlarınla canlı **odak odalarında** çalış.

## Özellikler

- **Dairesel zamanlayıcı** (0–250 dk) ve **kronometre** modu. Halka parmağı kare kare, takılmadan izler; sayı 5 dk'lık adımlara oturur (titreyen parmakta sekmez), tepede (0 / 250) durur, sarmaz. Tutamaç ve 25 dk'lık işaretler yol gösterir; Android'de adım başına hafif titreşim verir. Fare tekerleği ±5 dk, klavye: oklar ±5 (Shift ile ±1), PgUp/PgDn ±25, Home/End uçlar
- **Koleksiyon:** her tamamlanan oturum bir ağaç ya da yıldız olur; yarıda bırakılanlar solar
- **XP, ligler ve seri (streak)**
- **Alışkanlık döngüsü:** günlük/haftalık hedef (ve haftalık hedef ödülü), dönüşümlü günlük + haftalık görevler,
  **seri koruma** hakkı (her 7 günlük seride 1 hak kazanılır, en fazla 2; 200 XP'ye de alınır; kaçırılan günü otomatik kurtarır)
  ve **sınav geri sayımı** (YKS/KPSS/vize)
- **Ödül ve koleksiyon:** 27 **başarım** (nadirlik: Yaygın/Nadir/Epik/Efsanevi; açılınca XP ödülü), başarımla açılan
  **unvanlar** (liderlik tablosunda ve profilde görünür) ve 11 **aura** (nadirlikli; ucuz bir ilk aura, başarımla açılan
  auralar). XP iki parçadır: **toplam XP** (hiç düşmez; seviye, lig ve liderlik bunu kullanır) ve **harcanan XP**;
  harcanabilir bakiye = toplam − harcanan. Aura almak seviyeni/ligini düşürmez
- **İçgörüler ve bildirim (İstatistik sekmesi):** haftalık özet (geçen haftanın *aynı günleriyle* kıyas), 15 haftalık **çalışma haritası**,
  **en verimli saatler** (bu cihazda tamamlanan oturumlardan; en az 5 oturum ve 90 dk gerekir), ders (etiket) dağılımı ve kişiselleştirilmiş
  kısa öneriler. İsteğe bağlı **oturum/mola bildirimi**: izin yalnızca anahtara dokununca istenir, bildirim yalnızca sekme arka plandayken
  ya da pencere odakta değilken gönderilir
- **Odak hatırlatıcıları (İstatistik sekmesi):** günlük hatırlatma (seçtiğin saatten sonraki 3 saat içinde, o gün hiç odaklanmadıysan), seri
  uyarısı (seri ≥ 2 ve saat 20:00'den sonra) ve pazar akşamı haftalık özet; her biri ayrı açılır, izin anahtara dokununca istenir. **Sınır:**
  hatırlatmalar uygulama bir sekmede ya da ana ekrana eklenmiş uygulama olarak çalışırken (arka plan dahil) gönderilir; uygulama tamamen
  kapalıyken bildirim için aşağıdaki **uygulama kapalıyken bildirim (push)** özelliği ve `worker-push/` gerekir (isteğe bağlı, kurulmazsa
  özellik görünmez). Tercihler cihazdadır (`core_remind_v1`)
- **Kendi ders etiketlerin:** hazır etiketlere en fazla 8 özel etiket eklenir (en çok 16 karakter; ders dağılımı ve koleksiyonda görünür).
  Etiketler yalnızca cihazda saklanır (`customTags`); odaya ve Firestore'a yalnızca genel "Ders" etiketi gönderilir
- **Oda davet bağlantısı:** oda ekranındaki davet düğmesi `https://…/?room=KOD` bağlantısı üretir (telefonda paylaşma menüsü, bilgisayarda
  panoya kopyalama). Bağlantıyı açan kişi giriş yapmamışsa kod 30 dakika saklanır, giriş sonrası odaya otomatik katılır
- **Arka planda çalışma:** sayaç başlangıç saatinden hesaplanır (sekme arkada kalsa da sapmaz). Ortam sesleri gizli bir `<audio>` öğesinden
  çalınır ve Media Session (kilit ekranı kontrolü) ile `audioSession` ayarlanır; böylece mobil tarayıcılar sesi sekme arkaya geçince kesmez.
  **Ekran açık kalsın** (Screen Wake Lock, varsayılan açık, Ses sekmesinden kapatılır) oturum/mola sürerken telefon ekranının kapanmasını
  önler. Desteklenmeyen tarayıcıda her ikisi de sessizce eski davranışa döner
- **Haftalık özet kartı:** hafta (Pazartesi–Pazar) bitince, yeni haftanın ilk açılışında bir kez kendiliğinden açılır (önceki hafta en az 10 dk
  odak varsa); toplam süre, en iyi gün, seri ve günlük çubuklar. 1080×1920 resim olarak paylaşılır/indirilir. İstatistik sekmesinden
  geçmiş haftalar yeniden açılabilir (`src/lib/recap.js`, `recapCard.js`, `components/RecapModal.jsx`; görüldü işareti `core_recap_v1`)
- **Arkadaşlar:** davet bağlantısı (`?friend=UID`) ya da kod ile ekle; arkadaşlarla yalnızca **bu haftanın** odak süresi sıralanır. Liste
  `friendLists/{uid}` belgesinde (yalnızca sahibi okur, en fazla 50); arkadaşın haftalık süresi onun herkese açık `users/{uid}` belgesinden
  hesaplanır. Kişi eklendiğinde bildirilmez (`lib/friends.js`, `useFriends.js`, `components/FriendsPanel.jsx`)
- **"Şu an odakta" sayacı:** odak ekranında, giriş yapmış ve oturum çalışırken `presence/{rastgele}` belgesine (kullanıcıya bağlı olmayan rastgele
  kimlik + zaman damgası + `exp`) 45 sn'de bir yazılır; sayı son 90 sn'deki belgelerin sayısıdır (`getCountFromServer`). 3'ün altında gösterilmez.
  Profilden kapatılabilir. **Firestore TTL ilkesi `presence` koleksiyon grubunda `exp` alanı için açılmalıdır** (24 saat sonra siler). Bu sayı
  doğrulanamayan bir sayaçtır (gösteriş amaçlı), her sayım okuma kotasından düşer (`lib/presence.js`, `usePresence.js`)
- **Cloudflare Web Analytics:** `VITE_CF_BEACON_TOKEN` tanımlıysa uygulama ve herkese açık sayfalara çerezsiz ölçüm kodu eklenir; gizlilik
  bildirimine işlenir (`lib/analytics.js`)
- **Uygulama kapalıyken bildirim (push):** `VITE_FIREBASE_VAPID_KEY` tanımlıysa İstatistik sekmesinde anahtar görünür. Açılınca cihazın FCM adresi,
  saat dilimi, dil ve seçilen hatırlatıcılar `pushSubs/{uid}` belgesine yazılır; `worker-push/` içindeki Cloudflare Worker her 15 dakikada
  bu belgeleri okuyup FCM ile bildirim gönderir (`public/sw.js` `push` olayı gösterir). Kurulum: `worker-push/README.md`
- **Hesabı silme:** Profil > "Hesabımı sil". Kimlik doğrulaması istenir; profil, oturum kayıtları, arkadaş listesi, kullanıcı adı rezervasyonu ve
  push aboneliği silinir, ardından giriş hesabı kaldırılır (`services/accountDeletion.js`, `coreSync.deleteAccountData`). Google Play için zorunludur
- **Google Play (TWA):** `play/` klasörü (mağaza metinleri 6 dilde, ekran görüntüleri, `assetlinks.json` aracı, veri güvenliği taslağı, adım adım
  rehber). Play sürümünde site reklamı kapalıdır (`lib/twa.js`)
- **Ödüllü reklam denemesi** (12 saatlik aura denemesi) yalnızca gerçek bir reklam alanı tanımlıysa görünür
  (`VITE_GPT_REWARDED_SLOT`); geliştirirken `VITE_ADS_DEMO=1` ile sahte reklam akışı açılır
- **Herkese açık sayfalar:** `/rehber/` (çalışma rehberleri), `/hakkinda/`, `/gizlilik/`, `/iletisim/` ve İngilizce, Almanca, Çince, Rusça
  karşılıkları (`/en/guides/`, `/de/guides/`, `/zh/guides/`, `/ru/guides/`, `/…/about/`, `/…/privacy/`, `/…/contact/`). Derlemede
  `scripts/pages/` tarafından düz HTML olarak üretilir (54 sayfa; taranabilir, hızlı). Türkçe sayfalarda 10, diğer dört dilde 6'şar rehber
  vardır; karşılıklı sayfalar `hreflang` ile birbirine bağlanır (YKS programı, deneme analizi, sınav kaygısı ve düzenli çalışma rehberleri
  yalnızca Türkçedir). Metinler `scripts/pages/content-tr.mjs`, `content-en.mjs`, `content-intl.mjs` ve `guides-*.mjs` içindedir.
  Gizlilik sayfası uygulamadaki pencereyle aynı kaynaktan beslenir
- **Google AdSense (hazırlık):** `VITE_ADSENSE_CLIENT` boşken siteye AdSense ile ilgili hiçbir şey yüklenmez. Doldurulunca derleme
  `ads.txt` yazar, doğrulama etiketi ekler, rehber sayfalarına AdSense betiğini koyar (`VITE_ADSENSE_SLOT_ARTICLE` varsa reklam
  birimleriyle) ve gizlilik metnine reklam açıklamasını ekler. Uygulama içinde tek reklam alanı vardır (İstatistik ekranının altı,
  `VITE_ADSENSE_SLOT_APP`); odak sayacı, odalar, mağaza ve liderlik ekranında reklam yoktur
- **Canlı odak odaları:** ortak sayaç, mola döngüsü, haftalık süre kuralları
- **Resmî odalar:** sekiz oda var. Türkiye'ye özgü dört oda (YKS Sayısal, YKS Sözel, YKS Eşit Ağırlık, YDT) ve dünya çapına açık dört
  oda (Küresel Odak, Derin Çalışma, Dil Öğrenenler, Sağlık Bilimleri; kodları GLOBAL, DEEPWORK, LANGUAGE, HEALTH). Türkçe ve Kürtçe
  arayüzde YKS/YDT odaları, diğer dillerde uluslararası odalar listenin başında durur; uluslararası odaların adları dile göre çevrilir.
  Her saat 50 dk odak +
  10 dk mola ritmiyle ilerler. Odalarda "CORE" rozetli otomatik çalışma arkadaşları vardır: saatten hesaplanır (sunucu ve Firestore
  yazımı gerektirmez), gün içinde gelip gider, gerçek kişilerle birlikte ve takma adlarıyla görünür. Otomatik üyeler gerçek üye
  sayılmaz: grup XP bonusu yalnızca iki ya da daha fazla gerçek kişi aynı odadayken verilir. Liste altındaki not ve profil kartındaki
  "otomatik hesap" satırı bunu açıkça söyler; bu açıklama kapatılamaz. Takma adlar, hedef metinleri ve görevler
  `src/lib/officialRooms.js` içindedir
- **Üye profil kartı:** oda listesinde bir üyeye dokununca açılır (fotoğraf ya da renkli baş harf, takma ad, unvan, hedef metni,
  seviye / XP / lig / seri, bugün ve bu hafta süresi, şu anki görev). Gerçek üyelerde yalnızca gizlilik bildiriminde herkese açık
  denen alanlar (`users/{uid}`: kullanıcı adı, fotoğraf, hedef, XP, seri, unvan) okunur; aura, e-posta, harcama ve geçmiş gösterilmez
- **Liderlik tablosu** ve hesaplar (e-posta/şifre, Google) – Firebase Auth + Firestore
- **Odak sesleri:** Web Audio ile üretilen pembe gürültü, yağmur, drone (dosya gerektirmez)
- **PWA:** ana ekrana eklenir, çevrimdışı açılır
- **Diller:** Türkçe, İngilizce, Almanca (Deutsch, "du" hitabı), Kürtçe (Kurmancî, Latin alfabesi), Çince (简体中文, "你" hitabı) ve
  Rusça («вы» hitabı). Dil, sağ üstteki dünya
  simgesinden seçilir ve cihazda saklanır. **İlk ziyarette dil tarayıcı ayarından seçilir** (`navigator.languages`; Kurmancî için `ku`/`kmr`,
  Çince için yalnızca Basitleştirilmiş: `zh-TW`/`zh-HK`/`zh-Hant` atlanır; desteklenmeyen dillerde İngilizce, liste boşsa Türkçe) ve kısa bir
  bilgi mesajı gösterilir; kayıtlı bir seçim her zaman önceliklidir. Arayüz, başarımlar, resmî odalar,
  görevler, aura/etiket adları ve gizlilik bildirimi altı dilde de çevrilidir. Herkese açık rehber/hakkında/gizlilik/iletişim
  sayfaları Türkçe, İngilizce, Almanca, Çince ve Rusçadır: uygulamadaki alt bağlantılar kullanılan dilin kendi sayfalarına gider,
  Kürtçe arayüzdekiler Türkçe sayfalara (bağlantılarda `lang` özniteliği bunu belirtir). Çevrilmemiş bir metin için yedek zinciri:
  Almanca/Çince/Rusça → İngilizce, Kürtçe → Türkçe. Çince için `<html lang>` değeri `zh-CN`'dir; Inter yazı tipi yalnızca Latin ve Türkçe harfleri kapsar,
  Kiril ve Çince harfler cihazın sistem yazı tipiyle çizilir.
  **Çeviriler yazar tarafından hazırlandı; özellikle Kürtçe, Çince, Rusça, Almanca rehber metinleri ve gizlilik metni anadili konuşan biri tarafından gözden geçirilmeli.**
  Bağlayıcı sürüm Türkçe/İngilizce gizlilik bildirimidir
- **Sınav günlük önerisi (cila-19):** sınav geri sayımına isteğe bağlı hedef saat girilirse (`exam.hours`, başlangıç günü `exam.from`)
  İstatistik ekranı "günde ≈ X" önerisini gösterir; hedef yoksa son 7 günün temposundan tahmin üretir (`lib/examPlan.js`)
- **Veri yedeği (cila-19):** İstatistik ekranındaki "Verilerin ve yedek" kartı JSON yedeği ve CSV (tarih; dakika) indirir, JSON'dan geri yükler.
  Geri yükleme **birleştirir, hiçbir şeyi azaltmaz** (gün/etiket sayaçlarında büyük olan, aura ve başarımlarda birleşim; mevcut özel
  etiketlere dokunmaz). Dosya `app:'core'`, `v:1` ve 2 MB sınırıyla doğrulanır. Hesaplı kullanıcılarda XP bulutta kalır
  (`lib/backup.js`, `components/DataCard.jsx`)
- **Katı mod (cila-19, isteğe bağlı, varsayılan KAPALI):** açıkken tek başına yürüttüğün odak seansında uygulamadan/sekmeden
  15 saniyeden uzun ayrılırsan seans geçersiz sayılır (XP yok). Ölçüt yalnızca tarayıcının `visibilitychange` olayıdır;
  mola ve odaya bağlı ortak sayaç etkilenmez (`lib/strict.js`)
- **Paylaşım kartları (cila-19):** seri (3, 7, 14… gün), toplam odak saati ve seviye için 1080×1920 PNG kart; basamak ilk kez
  aşılınca bir kez haber verilir, kart açılınca "YENİ" işareti kalkar (`lib/milestones.js`, `lib/milestoneCard.js`)
- **Haftalık lig (cila-19):** Sıralama sekmesinde "Haftalık" görünümü; her Pazartesi sıfırlanır, "Bu hafta" canlı, "Geçen hafta"
  kesinleşmiş tablodur. Birinci olana "Hafta Birincisi", ilk 3'e girene "Podyum" başarımı (en az 3 katılımcı ve 60 dk odak şartıyla).
  Skor tek alanda tutulur (`weekScore = haftaNo × 100000 + dakika`), bu yüzden **ek Firestore indeksi gerekmez**
  (`lib/weeklyLeague.js`, `components/LeaguePanel.jsx`)
- **Net hesaplayıcılar (cila-20):** girişsiz çalışan, tarayıcıda hesaplayan sayfalar: `/arac/` (TYT, AYT, YDT, LGS, KPSS, ALES ve serbest "Genel net").
  Soru sayıları ve yanlış kuralı (YKS/KPSS/ALES'te 4 yanlış 1 doğru, LGS'de 3 yanlış 1 doğru) `src/lib/netCalc.js` içindedir; aynı dosya birim testlenir ve
  derlemede `dist/assets/tools-<özet>.js` olarak sayfalara gömülür (`scripts/pages/tools-tr.mjs`, `tool-client.js`). **Puan hesaplamaz** (ÖSYM/MEB standartlaştırır).
  Soru sayıları her yıl kılavuzdan doğrulanmalıdır (Aralık 2026'da kontrol edildi).
- **Tanıtım ana sayfası (cila-20):** ilk kez gelen, kayıtlı verisi olmayan **tarayıcı** ziyaretçisi uygulamadan önce tanıtım sayfasını görür ("Hemen başla" /
  "Giriş yap"). Geri dönen kullanıcı, kurulu uygulama (standalone), Google Play (TWA) ve oda/arkadaş davet bağlantıları doğrudan uygulamaya gider.
  Kapatmak için derleme değişkeni `VITE_LANDING=0` (`lib/landing.js`, `components/Landing.jsx`, `main.jsx`).
- **Canlı sayaç (cila-20):** "şu an N kişi odakta" artık tanıtım sayfasında da, girişsiz görünür (3 ve üstü kişi varsa; okunamazsa hiç görünmez). Bunun için `presence`
  **okuma** kuralı herkese açıldı; belgelerde kullanıcı kimliği yoktur (yalnızca rastgele kimlik + zaman damgası). Yazma hâlâ girişli kullanıcıya özeldir.
- **Yeni sürüm uyarısı (cila-20):** kurulu uygulama günlerce açık kalırsa ve yeni sürüm yayınlanmışsa küçük bir "Yeni sürüm hazır · YENİLE" uyarısı çıkar. Sayfa zaten
  yeni yüklendiyse çıkmaz (sw.js sürümü ile `<meta name="core-build">` karşılaştırılır; `lib/swUpdate.js`). Yenileme otomatik değildir.
- **Açılış gözcüsü (cila-20):** uygulama 12 sn içinde açılmazsa (ağ kesintisi, yarım inen dosya) "CORE açılamadı" ekranı ve **YENİLE** düğmesi çıkar; düğme servis
  çalışanını ve önbelleği temizleyip yeniden yükler, yerel kayıtlı ilerlemeye dokunmaz (`index.html`).
- **Site güçlendirme (cila-20):** schema.org JSON-LD (kök: WebSite + WebApplication; rehberler: Article + BreadcrumbList; araçlar: WebApplication), görünür ekmek kırıntısı,
  sitemap `lastmod`, `noscript` içinde gerçek içerik ve bağlantılar, `X-Frame-Options` / `Permissions-Policy` başlıkları, simge önbelleği, düşük kontrastlı renklerin düzeltilmesi (WCAG AA).
  5 yeni Türkçe rehber: ders çalışma programı, net artırma, KPSS, LGS, ALES.
- **Bildir / Engelle (cila-21):** başkalarının yazdığı metin (oda adı/açıklaması, kullanıcı adı, hedef metni) için Google Play kullanıcı içeriği politikası gereği: oda listesinde,
  oda başlığında ve üye profil kartında **Bildir** (neden seçilir; `reports/{bildiren}_{tür}_{hedef}` belgesi, yalnızca oluşturulur, 90 gün TTL) ve üye kartında **Engelle** (yalnızca
  bu cihazda; engellenenin satırı ve odaları gizlenir). Kural taslağı ve TTL ilkesi: `docs/firestore.rules.taslak`.
- **Hesap silme sayfası ve yaş sınırı (cila-21):** `/hesap-silme/` (Play hesap silme adresi) ve gizlilik metninde 13+ yaş ile bildirim kayıtları açıklaması; gizlilik güncelleme tarihi 7 Aralık 2026.
- **Play sürümünde reklam yok (cila-21):** TWA'da ödüllü reklam düğmesi (slot tanımlı olsa bile) ve uygulama içinden açılan rehber/araç sayfalarındaki AdSense betiği de kapalıdır.

## Teknolojiler

React 18 · Vite 5 · Tailwind CSS 3 · Firebase (Auth, Firestore) · lucide-react

## Kurulum

```bash
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
# .env içindeki Firebase değerlerini doldur
npm run dev               # http://localhost:5173
```

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi (`dist/`) |
| `npm run preview` | Derlemeyi yerelde önizle |

## Ortam değişkenleri

Tüm değişkenler `.env.example` içinde listelenir (yeni: `VITE_CF_BEACON_TOKEN`, `VITE_FIREBASE_VAPID_KEY`, `VITE_LANDING`). `.env` dosyası **asla** git'e eklenmez. Yayınladığın serviste (Cloudflare Pages, Vercel vb.) aynı değişkenleri panelden tanımla.

## Yayınlama (Cloudflare)

Reklam (AdSense) geliri olan bir site için barındırıcının ticari kullanıma izin vermesi gerekir. Vercel'in ücretsiz "Hobby" planı
kişisel, ticari olmayan kullanım içindir ve Vercel'in adil kullanım kuralları reklamı ticari kullanım sayar; bu yüzden yayın
Cloudflare'dedir (Workers Builds, statik varlıklar). Adım adım kurulum ve alan adı bağlama: `docs/cloudflare-pages.md`.

Özet: Cloudflare > Workers & Pages > Create > depodan içe aktar > bu depo (Worker adı `core`). Settings > Build: Build command
`npm run build`, Deploy command varsayılan (`npx wrangler deploy`). **Build variables and secrets** bölümüne `SITE_URL`,
`VITE_FIREBASE_*` değerlerini gir. İsteğe bağlı: `VITE_CONTACT_EMAIL`, AdSense için `VITE_ADSENSE_CLIENT` (`ca-pub-…`),
`VITE_ADSENSE_SLOT_ARTICLE`, `VITE_ADSENSE_SLOT_APP`. Firebase Authentication > Settings > **Authorized domains** listesine
yayın alan adını ekle.

`npm run build` önce `vite build`, sonra `scripts/postbuild.mjs` çalıştırır. Bu betik (a) `dist/sw.js` sürümüne her derlemede
değişen bir ek koyar, böylece servis worker önbelleği elle sürüm artırmadan yenilenir; (b) site adresi biliniyorsa (`SITE_URL`)
`index.html`'e canonical ve paylaşım görseli etiketlerini ekler; (c) herkese açık sayfaları, `404.html`'i, `sitemap.xml`'i
(`robots.txt`'ye Sitemap satırı eklenir) ve AdSense açıksa `ads.txt` ile doğrulama etiketini yazar. Betik `SITE_URL` ve `VITE_*`
değerlerini ortamdan, yoksa `.env` dosyalarından okur.

Barındırıcı ayarları: `wrangler.jsonc` (Cloudflare; `dist` klasörünü yayınlar, `/rehber` adresini `/rehber/` adresine yönlendirir,
olmayan adreslerde `404.html`'i 404 koduyla gösterir), `public/_headers` (Cloudflare; `sw.js` için önbelleği kapatır, yazı tiplerini
ve derleme çıktılarını uzun süre önbelleğe aldırır) ve `vercel.json` (Vercel'e dönülürse; `trailingSlash: true`). Yerelde (`npm run dev`) herkese açık sayfalar yoktur; `npm run build` sonrası `npm run preview` ile
görülür (preview, `/rehber/` gibi dizin adreslerini gösterir).

## Yayın öncesi kontrol listesi

- [ ] `.env` değerleri barındırıcıda (Cloudflare "Build variables and secrets") tanımlı, yayın alan adı Firebase "Authorized domains" listesinde
- [ ] `docs/firestore.rules.taslak` incelendi, Rules Playground'da denendi, sonra Firestore kuralları olarak yayınlandı
- [ ] Gizlilik Bildirimi (`src/components/PrivacyModal.jsx` ve `src/i18n/translations.js`) projenin gerçek durumuna göre
      gözden geçirildi; reklam veya analitik eklenirse güncellendi
- [ ] `VITE_CONTACT_EMAIL` tanımlandı (silme/düzeltme talepleri ve İletişim sayfası için; AdSense başvurusunda İletişim sayfasında
      gerçek bir adres olmalı)
- [ ] AdSense'i açmadan önce: alan adı yayında, `SITE_URL` doğru, Gizlilik ve İletişim sayfaları açılıyor, `VITE_ADSENSE_CLIENT`
      girildi, AdSense panelinde "Otomatik reklamlar" uygulamada kapalı (yalnızca rehber sayfalarında istenirse açık)
- [ ] Telefonda (iOS ve Android) kayıt, sayaç, çevrimdışı açılış ve "Ana ekrana ekle" denendi

## Klasör yapısı

```
src/
  App.jsx                 Ana ekran, sekmeler, sayaç mantığı
  components/             AuthModal, ProfileModal, PrivacyModal, RoomsTab, ErrorBoundary
  features/collection/    Koleksiyon sekmesi ve ağaç/yıldız çizimleri
  services/               Firebase hizmetleri (profil, odalar, reklam, bildirimler)
  lib/                    Yardımcılar (depolama, tarih, koleksiyon, kimlik hataları)
  lib/habits.js           Seri / seri koruma / hedef / sınav hesapları (saf fonksiyonlar, tarayıcıdan bağımsız)
  lib/quests.js           Günlük ve haftalık görev havuzları (tarihe göre belirlenimci seçim)
  lib/wallet.js           Toplam XP / harcanan XP / bakiye / seviye hesapları
  lib/officialRooms.js    Resmî odalar, otomatik üyelerin simülasyonu ve profilleri, oda ritmi (saf fonksiyonlar)
  lib/avatar.js           Fotoğrafı olmayan üyeler için kimlikten türetilen avatar rengi
  components/MemberProfileCard.jsx  Oda üyesi profil kartı
  lib/achievements.js     30 başarımın tanımı, ilerleme ve açılış hesapları, unvanlar (saf fonksiyonlar)
  components/AchievementsPanel.jsx  Başarım kartı, başarım penceresi, nadirlik rozeti
  lib/insights.js         Isı haritası, en verimli saat, ders dağılımı, haftalık özet, öneri cümleleri (saf fonksiyonlar, birim testli)
  lib/notify.js           Bildirim izni/tercihi ve gönderimi (Notification API + service worker)
  lib/remind.js           Hatırlatıcı kuralları (günlük, seri uyarısı, haftalık özet; saf fonksiyonlar, birim testli)
  lib/tags.js             Kendi ders etiketlerin: temizleme, ekleme/silme, kimlik üretimi (saf fonksiyonlar, birim testli)
  lib/invite.js           Oda davet bağlantısı: kod temizleme, adres üretme, giriş öncesi saklama (30 dk)
  lib/keepAwake.js        Ekran açık kalsın (Screen Wake Lock) yönetimi
  lib/dial.js            Dairesel süre çubuğunun saf hesapları (açı, tepe dikişi, 5 dk yuvarlama + histerezis, işaretler; birim testli)
  lib/mediaAudio.js       Sesi <audio> öğesine yönlendirme, Media Session, audioSession
  components/InsightsPanel.jsx  İstatistik sekmesindeki içgörü kartları ve bildirim anahtarı
  i18n/translations.js    TR / EN metinleri (+ de.js, ku.js, zh.js, ru.js'i bir araya getirir)
  i18n/lang.js            Dil listesi, tx() satır içi seçici, tarih/sayı biçimleri (Kürtçe gün/ay adları dahil)
  i18n/de.js, ku.js, zh.js, ru.js   Almanca, Kürtçe, Çince ve Rusça metin tabloları (tr ile aynı anahtarlar; birim testi eşitliği denetler)
  i18n/dataNames.js       Aura, etiket, nadirlik, başarım ve resmî oda metinlerinin Almanca/Kürtçe/Çince/Rusça karşılıkları (kimliğe göre)
  i18n/roomTexts.js       Resmî odaların ek çevirileri (oda adı, açıklama, biyografi, görev listeleri)
  data/auras.js           Aura listesi (nadirlik, fiyat, başarımla açılma)
  data/rarity.js          Nadirlik düzeyleri ve etiketleri
public/                   manifest, service worker, ikonlar, og-image, fonts/ (Inter, OFL lisanslı)
scripts/postbuild.mjs     Derleme sonrası: sw sürümü damgası, paylaşım etiketleri, herkese açık sayfalar, sitemap, ads.txt
scripts/pages/            Herkese açık sayfaların kalıbı (template.mjs), diller (langs.mjs), üretici (build-pages.mjs) ve metinler
                          (content-tr/en/intl.mjs; rehberler guides-*.mjs: en-2/3, tr-2/3/4, de-1/2/3, zh-1/2/3, ru-1/2/3);
                          cila-20: tools-tr.mjs (net araçları sayfaları), tool-client.js (hesaplayıcı betiği)
src/lib/adsense.js        AdSense kimlik/birim doğrulama, ads.txt satırı (saf fonksiyonlar)
src/lib/privacy.js        Gizlilik bölümleri (AdSense açıksa reklam maddesi eklenir)
src/components/AdSlot.jsx, SiteLinks.jsx  Uygulama içi reklam alanı ve herkese açık sayfa bağlantıları
docs/firestore.rules.taslak  Firestore güvenlik kuralları taslağı (test edilmeden yayınlanmamalı)
worker-push/              Uygulama kapalıyken bildirim gönderen Cloudflare Worker (cron */15; FCM HTTP v1); README.md kurulumu anlatır
play/                     Google Play (TWA) paketi: listing/ (6 dil), graphics/, make-assetlinks.mjs, check-listing.mjs, data-safety.md, README.md
src/lib/examPlan.js, backup.js, strict.js, milestones.js, milestoneCard.js, weeklyLeague.js; components/DataCard.jsx, LeaguePanel.jsx
                          cila-19: sınav önerisi, veri yedeği, sıkı mod, paylaşım kartları, haftalık lig
src/lib/netCalc.js, landing.js, swUpdate.js; components/Landing.jsx
                          cila-20: net hesaplama çekirdeği (sayfa betiğiyle ortak), tanıtım sayfası kararı, yeni sürüm uyarısı
src/lib/moderation.js, useBlocked.js; components/ReportDialog.jsx; services/reportService.js; i18n/moderationText.js
                          cila-21: Bildir / Engelle (engel listesi yerel, bildirimler Firestore)
src/lib/recap.js, recapCard.js, friends.js, useFriends.js, presence.js, usePresence.js, analytics.js, pushConfig.js, pushSlots.js, push.js, twa.js, wipe.js
                          Haftalık özet, arkadaşlar, "şu an odakta", Cloudflare Analytics, push (istemci), Play (TWA) ve hesap silme yardımcıları
```

## Güvenlik notları

- Firebase web API anahtarı gizli değildir ama **Firestore Güvenlik Kuralları** zorunludur: kullanıcı yalnızca kendi `users/{uid}` belgesini yazabilmeli, `usernames` ve `rooms` yazımları doğrulanmalıdır.
- Alışkanlık verileri (`streakFreezes`, `frozenDays`, `freezeMilestone`, `dailyGoal`, `weeklyGoal`, `exam`) `users/{uid}` belgesine
  ek alan olarak yazılır; yeni koleksiyon gerekmez. Taslak kurallar bu alanlara izin verir.
- İçgörüler yeni bir Firestore alanı gerektirmez: harita `focusHistory`'den, saatler bu cihazdaki koleksiyon kayıtlarından
  (`core_collection_v1`, yeni kayıtlara ders etiketi `tag` eklenir), ders dağılımı `tagHistory`'den hesaplanır. Bildirim tercihi
  yalnızca tarayıcıda (`core_notify_v1`) saklanır; hiçbir yere gönderilmez.
- Ödül alanları (`spent`, `unlocked`, `activeTitle`, `bestStreak`, `lifetime`) da `users/{uid}` belgesine ek alan olarak yazılır;
  yeni koleksiyon gerekmez. Mevcut hesaplarda `spent` yoktur ve 0 sayılır; eski kullanıcıların geçmişi başarım olarak
  geriye dönük açılır ve bir kerelik ödül XP'si verilir. Başarımlar ve harcama istemcide hesaplanır; XP ile aynı sınıftadır.
- Resmî odalar Firestore'da oda belgesi olarak yoktur; yalnızca odaya giren gerçek kullanıcının üye belgesi
  (`rooms/{kod}/members/{uid}`) yazılır. Kurallarda `members` alt koleksiyonu için `isSelf` izni yeterlidir. Yazma reddedilirse
  kullanıcı yine de odayı (otomatik üyelerle) izleyebilir, yalnızca diğer gerçek üyelere görünmez.
- Alınan görev ödüllerinin kaydı (`claimedQuests`) şimdilik yalnızca cihazda tutulur: aynı hesapla başka cihazdan girip ödülü
  yeniden almak mümkündür. XP istemcide hesaplandığı için bu, aşağıdaki sınırın bir parçasıdır.
- Haftalık lig skoru (`weekScore`, `lastWeekScore`) ve sınav hedefi (`exam.hours`, `exam.from`) `users/{uid}` belgesine ek alan olarak
  yazılır. Mevcut kurallar bilinmeyen alanlara izin verdiği için kurallar güncellenmese de uygulama çalışır; ama **taslaktaki yeni satırlar
  (`validWeekScore`, `validExam`) yayınlanmazsa bu alanların biçimi doğrulanmaz** (örneğin sahte bir dev skor tablonun üst sırasını
  doldurabilir). Cila-19'u yayınlarken kuralları da yayınla. Skor istemciden yazıldığı için XP gibi hile yapılabilir: kurallar yalnızca
  biçimi sınırlar (dakika ≤ 10080). Hafta sınırı her kullanıcının kendi yerel saatine göredir (Pazartesi 00:00).
- **Cila-20 kural değişikliği:** `presence` koleksiyonunun **okuması** herkese açıldı (`allow read: if true`; taslakta işaretli). Böylece girişsiz tanıtım sayfası sayacı
  gösterebilir. Belgelerde kullanıcı kimliği/ad yoktur; yazma/silme kuralları aynı. Kuralı yayınlamazsan sayaç yalnızca girişli kullanıcılarda çalışmaya devam eder,
  tanıtım sayfasında görünmez (okuma reddedilir, sayfa bundan etkilenmez).
- Güvenlik başlıkları `public/_headers` içindedir. **İçerik Güvenlik Politikası (CSP) bilerek eklenmedi:** Firebase Auth açılır penceresi, AdSense ve Cloudflare Analytics
  birden çok alan adı ve satır içi betik kullanır; CSP'yi canlı ortamda deneme olmadan eklemek girişi ya da reklamları kırabilir. Eklenecekse önce `Content-Security-Policy-Report-Only`
  ile günlüğe bakılarak denenmelidir. `Cross-Origin-Opener-Policy` de aynı nedenle (Google ile giriş penceresi) eklenmedi.
- XP şu an istemci tarafında hesaplanıyor; ciddi bir liderlik tablosu için doğrulama (Cloud Functions) önerilir.
- Cila-18 ile gelen koleksiyonlar: `friendLists/{uid}` (yalnızca sahibi), `presence/{rastgele}` (giriş yapmış herkes oluşturur/günceller, silinmez;
  TTL ile kendiliğinden silinir), `pushSubs/{uid}` (yalnızca sahibi; Worker servis hesabıyla okur, `sent` alanını Worker yazar) ve `users/{uid}/sessions`
  altında sahibi silebilsin diye `delete` izni. Taslak kurallar `docs/firestore.rules.taslak` içindedir; **yeni kuralları yayınlamadan bu özellikler çalışmaz**
  (yayınlamazsan arkadaşlar/sayaç/push sessizce devre dışı kalır, uygulamanın geri kalanı etkilenmez).
- Firestore'da `presence` koleksiyon grubunda `exp` alanı için **TTL ilkesi** aç (Firebase > Firestore > Süre sonu/TTL). Açılmazsa belgeler birikir;
  sayım yalnızca son 90 saniyeye baktığı için görünür bir sorun olmaz ama depolama büyür.
- Hesabı silme istemciden yapılır; kullanıcı bunu yapamazsa (ör. yakın zamanda giriş yapmadıysa kimlik doğrulaması istenir) hesap silinmez. E-postayla gelen
  silme talepleri elle işlenir.
