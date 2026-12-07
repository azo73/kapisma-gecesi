# CORE anında bildirim Worker'ı (uygulama kapalıyken bildirim)

Bu klasör, siteyi yayınlayan Worker'dan **ayrı** küçük bir Cloudflare Worker'dır. Her 15 dakikada bir çalışır, bildirimi açmış kullanıcılardan
"şimdi hatırlatma zamanı mı?" diye bakar ve uygulama **kapalıyken** de telefona/bilgisayara bildirim gönderir (Firebase Cloud Messaging ile).
Kuralları uygulamadaki hatırlatıcılarla aynıdır (`src/lib/remind.js`): günlük hatırlatma, 20:00 seri uyarısı, pazar akşamı haftalık özet.

> **Durum:** Kod, sahte Google/FCM sunucusuyla birim testten geçti (gerçek RSA imzası, sayfalama, bütçe, hata durumları).
> **Gerçek Google/FCM üzerinde denenmedi** (geliştirme ortamından Google'a erişilemiyor). İlk kurulumda aşağıdaki "Deneme" adımını mutlaka yapın.

## Nasıl çalışır

1. Kullanıcı İstatistik sekmesinden "Uygulama kapalıyken de bildir" anahtarını açar → tarayıcı bir FCM anahtarı (token) alır →
   `pushSubs/{uid}` belgesine `{token, tz, lang, prefs, slots}` yazılır. `slots`, o kullanıcının hatırlatma saatlerinin UTC karşılığı olan
   15 dakikalık dilimlerdir (ör. `["1600","1615",…]`); sunucu her çalışmada yalnızca **o anki dilimi** içeren abonelikleri sorgular.
2. Worker her 15 dakikada: hizmet hesabıyla OAuth anahtarı alır → o dilimin aboneliklerini okur → `users/{uid}` odak geçmişini toplu okur →
   kural motoru (`src/core.js`) kullanıcının yerel saatine göre karar verir → gerekenlere FCM **veri mesajı** gönderir →
   gönderim kaydını (`sent`) yazar, geçersiz (silinmiş) anahtarları siler.
3. Cihazda `public/sw.js` içindeki `push` işleyicisi bildirimi gösterir; uygulama açık ve odaktaysa göstermez (uygulama zaten kendi hatırlatmasını yapar).

Kullanıcı verisi olarak yalnızca zaten herkese açık olan `users/{uid}` (odak geçmişi) ve kendi `pushSubs/{uid}` belgesi okunur. Bildirim metni cihaza giden
tek şeydir; sunucu kişisel veriyi günlüğe yazmaz (yalnızca sayılar).

## Kurulum (bir kerelik, ~15 dakika)

### 1) Firebase: Web Push anahtarı (VAPID)
Firebase Console → Project settings → **Cloud Messaging** → "Web configuration" → **Generate key pair**. Çıkan *Key pair* değerini kopyalayın.
Site tarafında (Cloudflare → Workers & Pages → `core` → Settings → Build → Variables and secrets) `VITE_FIREBASE_VAPID_KEY` olarak ekleyin ve yeniden derletin.
Bu değişken yokken özellik tamamen kapalıdır (uygulamada kart görünmez).

Aynı sayfada **Firebase Cloud Messaging API (V1)**'in "Enabled" olduğundan emin olun (yeni projelerde varsayılan açıktır).

### 2) Firestore kuralları ve TTL
`docs/firestore.rules.taslak` içindeki `friendLists`, `presence` ve `pushSubs` bölümlerini mevcut kurallarınıza ekleyip **Publish** edin.
Sunucu kuralları dikkate almaz (hizmet hesabıyla yazar), istemci için `pushSubs/{uid}` yalnızca sahibine açıktır.

### 3) Hizmet hesabı anahtarı
Firebase Console → Project settings → **Service accounts** → "Generate new private key" → bir `.json` dosyası iner.
Bu dosya **gizlidir**: depoya koymayın, kimseyle paylaşmayın. Aşağıda Worker'a *secret* olarak verilir.

### 4) Worker'ı yayınlayın
```powershell
cd worker-push
# firebase proje kimliğini wrangler.jsonc içindeki FIREBASE_PROJECT_ID alanına yazın (Project settings > General > Project ID)
npx wrangler login
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON     # indirdiğiniz .json dosyasının TÜM içeriğini yapıştırın
npx wrangler deploy
```
Cron (her 15 dakika) `wrangler.jsonc` içinde tanımlıdır; ayrıca bir şey kurmanız gerekmez.

### 5) Deneme (zorunlu)
1. Siteyi açın, giriş yapın, İstatistik'ten günlük hatırlatmayı açın ve saati **şimdiden 5–10 dakika sonrasına** ayarlayın; sonra "Uygulama kapalıyken de bildir"i açın.
2. Tarayıcı bildirim izni isteyecek; verin. Firestore'da `pushSubs/<uid>` belgesinin oluştuğunu görün (`token`, `slots` dolu olmalı).
3. Uygulamayı **kapatın** (sekmeyi kapatın). Hatırlatma saati gelince en geç 15 dakika içinde bildirim gelmelidir.
4. Gelmezse Cloudflare → Workers → `core-push` → **Logs**: her çalışma bir satır JSON yazar:
   `{"slot":"1615","checked":3,"due":1,"sent":1,"failed":0,"removed":0,"deferred":0,"requests":6,"error":""}`
   - `error` doluysa: `401` → hizmet hesabı anahtarı yanlış; `403` → hizmet hesabının Firestore/FCM yetkisi yok (Firebase Admin SDK hesabı varsayılan olarak yetkilidir);
   - `checked: 0` → o dilimde abonelik yok (`slots` alanını ve cihazın saat dilimini kontrol edin);
   - `due: 0` → kural gereği gönderilmedi (bugün odaklanılmış, saat penceresi dışı, aynı gün zaten gönderilmiş…).

## Sınırlar ve bilinen noktalar (dürüst liste)

- **Ücretsiz Workers planı:** bir çalışmada en çok **50 alt istek** (Firestore + FCM çağrıları) yapılabilir. `MAX_SUBREQUESTS` bunu 45'te tutar:
  yaklaşık 40 bildirim/çalışma. Aynı dilimde daha çok kişi varsa kalanlar `deferred` sayılır ve 15 dakika sonraki çalışmada (kural penceresi sürdüğü sürece) gönderilir.
  Binlerce kullanıcıda ücretli plana (aylık ~5 $) geçip `MAX_SUBREQUESTS`'i 900 yapın.
- **Saat dilimi / yaz saati:** dilimler, anahtar kaydedildiği andaki UTC farkına göre hesaplanır. Yaz/kış saati değişince hatırlatma bir saat kayabilir;
  kullanıcı uygulamayı bir kez açınca dilimler otomatik yenilenir (uygulama açılışta imzayı karşılaştırıp gerekirse yeniden yazar). Hiç açmayan kullanıcıda kayma sürer.
- **Pazartesi haftalık özet kartı için bildirim yok:** haftalık bildirim yalnızca pazar akşamı (mevcut "haftalık özet" hatırlatıcısı).
- **iPhone:** web bildirimi yalnızca uygulama **ana ekrana eklenmişse** (iOS 16.4+) çalışır; uygulama bunu "açılamadı" iletisiyle bildirir.
- **Veri mesajı:** bildirim metnini sunucu hazırlar (kullanıcının dilinde); cihazdaki `sw.js` yalnızca gösterir. Mesaj 1 saat içinde teslim edilmezse düşer (eski hatırlatma yararsız).
- **Gizlilik:** `pushSubs` belgesi (FCM anahtarı, saat dilimi, dil, tercihler) yalnızca sahibine ve sunucuya açıktır; kullanıcı kapatınca ya da çıkış yapınca silinir.
  Gizlilik metni (`src/lib/privacy.js`) bunu anlatır.

## Dosyalar

| Dosya | Görev |
|---|---|
| `src/index.js` | Cron girişi (`scheduled`), günlüğe yalnızca sayılar yazar |
| `src/run.js` | Bir çalışma: sorgu → kural → gönderim → yazma; alt istek bütçesi |
| `src/core.js` | Kural motoru ve bildirim metni (uygulamadaki `remind.js` ve çevirilerle aynı kod) |
| `src/firestore.js` | Firestore REST (sorgu, toplu okuma, toplu yazma) |
| `src/google.js` | Hizmet hesabı → OAuth (RS256, WebCrypto) ve FCM v1 gönderimi |

Worker ve cihazdaki işleyici geliştirme ortamında birim testlerden geçirildi (sahte Google sunucusuyla); test dosyaları depoda bulunmaz.
