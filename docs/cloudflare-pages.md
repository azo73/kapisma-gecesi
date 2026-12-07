# CORE'u Cloudflare'de yayınlama ve alan adı bağlama

Neden: AdSense reklamı ticari kullanımdır. Vercel'in ücretsiz Hobby planı ticari olmayan kullanım içindir ve Vercel'in adil kullanım
kuralları reklamı ticari kullanım sayar. Cloudflare'de statik site yayını ücretsiz planda sınırsız istek ve bant genişliği verir ve
GitHub'a her `git push`ta kendiliğinden yeniden yayımlar. Cloudflare'in hizmet şartlarını da bir kez oku; ücretsiz planda ticari
kullanıma getirilmiş bir kısıt bulmadım ama şartlar zamanla değişebilir.

Cloudflare artık yeni projeleri "Workers" akışına yönlendiriyor (eski adıyla Pages değil). Bu proje de öyle kurulur: kökteki
`wrangler.jsonc` dosyası `dist` klasörünü statik site olarak yayınlar, `public/_headers` yanıt başlıklarını belirler.
Dashboard'daki düğme adları zamanla biraz değişebilir. Vercel'e dokunma: Cloudflare'de çalıştığını görene kadar eski site açık kalır.

## 1) Kod

Depoda `wrangler.jsonc` (Worker adı `core`), `public/_headers` ve `.node-version` olmalı; hepsi bu pakette var.
`git add -A`, `git commit`, `git push`.

## 2) Cloudflare projesi (Workers Builds)

1. dash.cloudflare.com adresinde ücretsiz hesap aç. **Workers & Pages** > **Create application** > depodan içe aktar (GitHub'ı
   yetkilendir) > `azo73/CORE`. Proje/Worker adı `core` olsun (`wrangler.jsonc`'deki `name` ile aynı).
2. **Settings > Build**:
   - Build command: `npm run build`
   - Deploy command: varsayılan kalsın (`npx wrangler deploy`)
3. Aynı yerde **Build variables and secrets** bölümüne (üstteki normal "Variables and secrets" değil, o derlemeye görünmez):
   - `SITE_URL` = `https://corefocus.com.tr`
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
     `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (Vercel > core > Settings > Environment Variables'tan kopyala)
   - `VITE_CONTACT_EMAIL` = gerçek e-posta adresin
   - Vercel'de varsa `VITE_GPT_REWARDED_SLOT`
   - `VITE_ADSENSE_CLIENT`'i şimdilik EKLEME (alan adı çalışınca, 5. adımda eklenecek).
   - Node sürümü için bir şey girmen gerekmez, `.node-version` dosyası 22 diyor.
4. Değişkenleri kaydettikten sonra son derlemeyi yeniden çalıştır (Builds/Deployments > Retry build) ya da bir commit gönder.
   Bitince projenin `workers.dev` adresinde uygulamanın açıldığını gör.
5. Firebase > Authentication > Settings > **Authorized domains** listesine o `workers.dev` adresini ekle.

## 3) Alan adının DNS'ini Cloudflare'e taşı

Cloudflare, kök alan adını (`corefocus.com.tr`) ancak alan adının DNS'i Cloudflare'deyse bağlar.

1. Cloudflare ana sayfa > **Add a domain** > `corefocus.com.tr` > Free plan.
2. Cloudflare mevcut kayıtları tarar. Listeden **Vercel'e ait iki kaydı sil**: `A` kaydı `216.198.79.1` ve `www` için `CNAME` kaydı
   (`...vercel-dns-017.com`). `mail`, `ftp`, `MX` kayıtları Turhost'un varsayılanlarıdır; e-posta kullanmıyorsan silebilirsin.
3. Cloudflare sana iki nameserver verir (ör. `xxx.ns.cloudflare.com`). Turhost panel > `corefocus.com.tr` > **İsim Sunucuları / NS**
   bölümünde Turhost'un `dns1.turhost.com` ve `dns2.turhost.com` adreslerini bu ikisiyle değiştir ve kaydet.
4. Cloudflare alan adını "Active" yapınca e-posta gönderir. `.com.tr` için birkaç dakika ile birkaç saat arasında sürebilir.

## 4) Alan adını Worker'a bağla

1. `core` > **Settings > Domains & Routes** > **Add** > **Custom domain** > `corefocus.com.tr`. DNS kaydını Cloudflare kendisi ekler.
2. Aynı ekrandan `www.corefocus.com.tr` adresini de ekle. Sayfalardaki canonical etiketi arama motorlarına tek ana adresi
   (`SITE_URL`) söyler.
3. SSL sertifikası birkaç dakikada kurulur. `https://corefocus.com.tr` açılınca devam et.

## 5) Cloudflare ayarları ve AdSense

1. Cloudflare > alan adı > **SSL/TLS** modu **Full** olsun, **Always Use HTTPS** açık olsun.
2. **Scrape Shield > Email Address Obfuscation** kapalı olsun. Açıkken iletişim sayfasındaki e-posta adresini gizler, AdSense
   incelemesi için İletişim sayfasında gerçek adres görünmeli.
3. **Speed > Optimization > Rocket Loader** kapalı olsun. Reklam betiklerini bozabilir.
4. Cloudflare Web Analytics bu sitede kendiliğinden açık olabilir (sayfalarda `beacon.min.js` ve `/cdn-cgi/rum` isteği görürsün). Gizlilik
   Bildirimi bunu açıkça belirtir ("Üçüncü taraflar" bölümünde Cloudflare maddesi). Ölçümü kapatırsan o maddeyi `src/i18n/translations.js`
   içindeki TR ve EN metinden de sil; ikisi birbirine uymalı.
5. Build variables'a `VITE_ADSENSE_CLIENT` = `ca-pub-…` ekle, son derlemeyi yeniden çalıştır. Sonra AdSense'te siteyi
   `corefocus.com.tr` olarak ekle ve doğrula.

## 6) Firebase ve kontrol

- Firebase **Authorized domains** listesine `corefocus.com.tr` ve `www.corefocus.com.tr` ekle.
- Aç ve bak: `/`, `/rehber/`, `/gizlilik/`, `/iletisim/`, `/sitemap.xml`, `/ads.txt` (AdSense açıkken), `/boyle-bir-sayfa-yok`
  (404 sayfası açılmalı), Google ile giriş, kayıt ol/giriş yap, uçak modunda uygulamanın açılması.

## 7) Vercel'i kapat

Her şey çalışınca Vercel > core > Settings > Domains ekranından `corefocus.com.tr` ve `www` alan adlarını kaldır. Projeyi silmeden
önce bir iki gün bekle; sorun çıkarsa Vercel'e dönmek kolay olsun (DNS'i Vercel'e çevirmen yeter).

## 8) Cila-18 ile gelen isteğe bağlı özellikler (sırayla, hepsi kapalı başlar)

Hiçbiri zorunlu değildir; değişkenleri tanımlamadıkça ilgili özellik hiç görünmez/yüklenmez.

1. **Firestore kuralları + TTL (arkadaşlar, "şu an odakta", push için ön koşul):** `docs/firestore.rules.taslak` içindeki yeni bölümleri
   (`friendLists`, `presence`, `pushSubs`, `sessions` silme izni) kurallarına ekleyip Rules Playground'da dene, sonra **Publish** et. Ardından
   Firestore > **Süre sonu (TTL)** > ilke ekle: koleksiyon grubu `presence`, alan `exp`.
2. **Cloudflare Web Analytics:** Cloudflare > Web Analytics > siteyi ekle > "JS snippet"teki 32 karakterlik `token`'ı Build variables'a
   `VITE_CF_BEACON_TOKEN` olarak ekle, yeniden derlet. (Etiket derlemede eklenir. Cloudflare aynı site için kendiliğinden ölçüm kodu da ekliyorsa (yukarıdaki 4. madde) ikisini birden
   kullanma: panelde otomatik kurulumu kapat ya da bu değişkeni boş bırak; yoksa sayfa görüntülemeleri iki kez sayılabilir. Gizlilik bildirimi
   zaten Cloudflare ölçümünü belirtir.)
3. **Uygulama kapalıyken bildirim:** Firebase'den Web Push anahtarı al → `VITE_FIREBASE_VAPID_KEY`; ayrıca `worker-push/` Worker'ını kur
   (`worker-push/README.md`; ayrı Worker, cron `*/15`, hizmet hesabı anahtarı secret olarak).
4. **Google Play (TWA):** `play/README.md`. `public/.well-known/assetlinks.json` eklendikten sonra `https://corefocus.com.tr/.well-known/assetlinks.json`
   adresinin JSON döndürdüğünü `node play/make-assetlinks.mjs --check …` ile doğrula (Cloudflare'de nokta ile başlayan klasörün sunulduğu ilk
   yayında denenmelidir).
