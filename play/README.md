# CORE'u Google Play'e koymak (TWA)

TWA (Trusted Web Activity), siteni Android uygulaması gibi, adres çubuğu olmadan Chrome motoruyla açar. Kod ayrı bir Android projesi değildir:
içerik canlı siteden (`corefocus.com.tr`) gelir, site güncellenince uygulama da güncellenmiş olur. Bu klasör, mağaza için gereken her şeyi (metinler,
ekran görüntüleri, doğrulama dosyası aracı, ayar örneği) hazır tutar.

> **Dürüst not:** Burada Play Console'a, gerçek bir Android cihaza veya Bubblewrap/PWABuilder'a erişim yok. Aşağıdaki akış belgelerden ve
> uygulamayı tarayıcıda test ederek hazırlandı; paket üretimi, imzalama, `assetlinks` doğrulaması ve Play incelemesi senin makinende/hesabında ilk kez
> gerçekten denenecek. Takılırsan hata mesajını gönder, birlikte çözelim.

## Önce bilmen gerekenler

1. **Kapalı test şartı.** 13 Kasım 2023'ten sonra açılan **kişisel** geliştirici hesaplarında, üretime çıkmadan önce uygulamayı **en az 12 test kullanıcısıyla,
   14 gün kesintisiz** kapalı testte tutmak gerekir. Organizasyon hesapları bundan muaftır. Bu yüzden Play'e erken başvur: 14 gün beklemek şart.
2. **Hedef API.** 31 Ağustos 2026'dan itibaren yeni uygulama ve güncellemeler **Android 16 (API 36)** hedeflemelidir. Bubblewrap/PWABuilder şablonunun hangi
   sürümü hedeflediği değişebilir; paketi üretince `app/build.gradle` içindeki `targetSdkVersion`/`compileSdkVersion` değerine bak, 36'dan düşükse
   36 yapıp yeniden derle (ya da güncel PWABuilder'ı kullan).
3. **Paket adı kalıcıdır.** Yayından sonra değiştirilemez. Örnekteki `tr.com.corefocus.app` bir öneridir; istediğin adı kullan (harfle başlayan, noktalı, en az 2 parça).
4. **Hesap silme zorunludur.** Hesap açılabilen uygulamalar Play'de hem uygulama içinde silme yolu hem de web adresi göstermek zorundadır. Uygulamada
   Profil > **Hesabımı sil** var; web adresi olarak `https://corefocus.com.tr/hesap-silme/` (adımları ve nelerin silindiğini anlatan sayfa, cila-21) girilir.
5. **Reklam.** AdSense kuralları, uygulama içine yerleştirilen AdSense reklamlarını kısıtlar; bu yüzden Play sürümünde site reklamı kapalıdır (uygulama
   açılış kaynağından anlaşılır), "Rehber" bağlantısı gizlenir, "reklam izle, aurayı dene" (Google Ad Manager ödüllü reklam) düğmesi çıkmaz ve uygulamanın
   içinden açılan rehber/araç sayfalarında AdSense betiği yüklenmez (cila-21). Tarayıcıdaki site aynen devam eder. Play'de "Reklam içeriyor mu" = **Hayır**.
   AdSense'i bir gün Play sürümünde de açmayı düşünürsen bu beyanı değiştirmek zorundasın. Ayrıntı: `data-safety.md`.
6. **Google ile giriş.** Site, Google girişi için açılır pencere (`signInWithPopup`) kullanır. TWA'da açılır pencerelerin davranışı cihaza/Chrome sürümüne göre
   değişebilir ve burada denenemedi. E-posta ve parola girişi bundan etkilenmez. Test ederken Google girişini özellikle dene; çalışmazsa bana yaz
   (yönlendirmeli girişe çevrilir).

7. **Geliştirici doğrulaması.** Android'in geliştirici doğrulaması, uygulamaların Play Console'da kayıtlı geliştiriciye bağlı olmasını ister. Play'e yüklenen
   uygulamalar çoğunlukla otomatik kaydedilir; ilk AAB'yi yükledikten sonra Play Console ana sayfasında (Home) kayıt durumunu kontrol et. Kısıtlar 30 Eylül 2026'dan
   itibaren Brezilya, Endonezya, Singapur ve Tayland'da, 2027'den itibaren dünya genelinde devrede.
8. **Satıcı (trader) beyanı.** Play, bütün hesaplardan satıcı olup olmadığını beyan etmesini ister. Satıcı hesabında kişisel geliştiricinin telefonu ve adresi
   1 Mart 2027'den itibaren mağazada herkese gösterilir. Satıcı olmadığını yanlış beyan etmek yasaktır (AB UCPD / Birleşik Krallık DMCCA). AB ve Birleşik Krallık'ta
   dağıtmıyorsan "satıcı değil" beyanı mümkündür. Karar sana aittir; ben hukuki danışman değilim, emin değilsen bir avukata sor.
9. **Kullanıcı içeriği (UGC).** Oda adı/açıklaması, kullanıcı adı ve hedef metni başkalarına görünür; bu yüzden içerik derecelendirmesinde "kullanıcı etkileşimi" = Evet
   ve uygulamada **Bildir / Engelle** vardır (cila-21): oda listesi, oda başlığı ve üye profil kartı. Bildirimler Firestore `reports` koleksiyonuna yazılır, yalnızca sen
   Firebase Console'dan görürsün. Kuralı yayımla (`docs/firestore.rules.taslak`) ve **TTL ilkesini** ekle: koleksiyon grubu `reports`, alan `exp`. Bildirimleri
   arada kontrol et; uygunsuz oda adını/açıklamasını Console'dan silebilir ya da odayı kaldırabilirsin.
10. **Hedef kitle.** 13-15, 16-17 ve 18+ işaretlenir (13 yaş altı işaretlenirse Aileler politikası devreye girer). Gizlilik bildiriminde "13 yaş ve üzeri" cümlesi vardır.

## Adım adım

### 1. Siteyi hazırla
- cila-18 yayında olsun (hesap silme, gizlilik metni, harici adresler) ve `VITE_CONTACT_EMAIL` tanımlı olsun.
- `https://corefocus.com.tr/manifest.json` ve `icon-512.png`, `icon-maskable-512.png` açılıyor olmalı (şu an var).

### 2. Paketi üret (iki yoldan biri)
**A) PWABuilder (en kolay, tarayıcıdan):** pwabuilder.com > adresi gir > Package for stores > Android > paket adı, ad, sürüm gir > indir.
Zip içinde `.aab`, imza anahtarı (`signing.keystore` + parola dosyası) ve örnek `assetlinks.json` çıkar. **Anahtarı ve parolayı güvenli yerde yedekle**
(kaybedersen yükleme anahtarını sıfırlamak için Play'e başvurman gerekir).

**B) Bubblewrap (komut satırı):**
```
npm i -g @bubblewrap/cli
mkdir core-twa; cd core-twa
bubblewrap init --manifest=https://corefocus.com.tr/manifest.json   # sorulara twa-manifest.example.json'daki değerleri gir
bubblewrap build
```
İlk çalıştırmada JDK ve Android SDK indirilmesini ister (kabul et). Çıktı: `app-release-bundle.aab` ve `app-release-signed.apk`.
`init`, `twa-manifest.json` dosyasını kendisi yazar; `twa-manifest.example.json` yalnızca hangi değerleri gireceğini gösterir (anahtar da ilk derlemede oluşturulur).

### 3. Play Console'da uygulamayı oluştur
- Tüm uygulamalar > Uygulama oluştur (ad, dil, ücretsiz). **Play Uygulama İmzalama**'yı açık bırak (önerilen).
- Mağaza girişi: `listing/*.txt` dosyalarındaki başlık/kısa/tam açıklamayı ilgili dile yapıştır (`#TITLE`, `#SHORT`, `#FULL`).
  Sınır denetimi: `node play/check-listing.mjs`. Ekran görüntüleri `graphics/<tr|en>/phone-*.png` (1080×1920), öne çıkan görsel
  `feature-graphic-1024x500.png`, uygulama simgesi `graphics/icon-512.png`. Almanca/Kürtçe/Çince/Rusça girişlere de İngilizce görselleri yükleyebilirsin.
- Formlar: `data-safety.md`. Gizlilik politikası adresi: `https://corefocus.com.tr/gizlilik/` (dile göre `/en/privacy/`, `/de/privacy/`…).
- **Kurulum sürümü:** Test > Kapalı test > yeni sürüm > `.aab`'yi yükle. Test kullanıcılarının e-posta listesini ekle, katılma bağlantısını onlara gönder.

### 4. assetlinks.json (adres çubuğunun kalkması için)
Play Console > Uygulama bütünlüğü > **Uygulama imzalama** sayfasındaki "SHA-256 sertifika parmak izi"ni kopyala (yükleme anahtarının parmak izini de
ekleyebilirsin: `--sha256 "AA:..,BB:.."`). Sonra:
```
node play/make-assetlinks.mjs --package tr.com.corefocus.app --sha256 "AA:BB:CC:...:FF"
```
`public/.well-known/assetlinks.json` oluşur; commit'le, site yeniden yayınlansın, sonra denetle:
```
node play/make-assetlinks.mjs --check https://corefocus.com.tr --package tr.com.corefocus.app --sha256 "AA:BB:CC:...:FF"
```
Boş yer tutucu dosya yayınlama; dosya yalnızca gerçek parmak izi bilindiğinde eklenir.
**Cloudflare notu:** `.well-known` gibi nokta ile başlayan klasörlerin Workers statik varlıklarında sunulup sunulmadığını burada doğrulayamadım.
`--check` 404 ya da HTML dönerse bana bildir (çözüm: dosyayı Worker üzerinden sunmak). Doğrulama olmazsa uygulama yine açılır ama adres çubuğuyla.

### 5. Test ve yayın
- Test kullanıcıları uygulamayı kurup 14 gün boyunca (kişisel hesapta) kullanır; sonra Play Console "Üretim için başvur" açılır.
- Bildirimler: `bubblewrap` ayarında `enableNotifications: true`. Site bildirimleri Chrome üzerinden iletilir; TWA'da gerçekten gelip gelmediğini bir cihazda sına
  (Worker kurulu olmalı, `worker-push/README.md`).
- Yayın sonrası site güncellemeleri için yeni paket gerekmez. Yalnızca paket adı, simge, renk, `startUrl` ya da hedef API değişirse yeni `.aab` yükle
  (`appVersionCode`'u her seferinde 1 artır).

## Dosyalar

| Dosya | Ne işe yarar |
| --- | --- |
| `listing/{tr,en,de,ku,zh,ru}.txt` | Mağaza başlığı, kısa ve tam açıklama, "yenilikler" |
| `check-listing.mjs` | Metinlerin Play sınırlarına (30/80/4000/500) uyduğunu denetler |
| `graphics/{tr,en}/` | 5 telefon ekran görüntüsü (1080×1920) ve öne çıkan görsel (1024×500) |
| `graphics/icon-512.png` | 512×512 mağaza simgesi |
| `make-assetlinks.mjs` | `assetlinks.json` üretir ve yayındakini denetler |
| `twa-manifest.example.json` | Bubblewrap ayar örneği (paket adı, renkler, simgeler) |
| `data-safety.md` | Veri güvenliği, reklam, hedef kitle formları için cevap taslağı |
