# Play Console formları için cevap taslağı

Bu sayfa, Play Console'daki **Veri güvenliği**, **Reklamlar**, **Hedef kitle** ve **İçerik derecelendirmesi** formlarını doldururken
CORE'un gerçek davranışına göre işaretlemen gereken yanıtların özetidir. Hukuki tavsiye değildir; formu sen onaylıyorsun, bu yüzden
her satırı kendi sürümünle karşılaştır. Uygulamayı değiştirirsen (yeni veri, yeni araç) formu da güncelle.

## 1) Veri güvenliği

**Veri topluyor musun?** Evet (yalnızca kullanıcı hesap açarsa; hesapsız kullanımda sunucuya kişisel veri gitmez).
**Tüm veriler aktarım sırasında şifreleniyor mu?** Evet (HTTPS; Firebase ve Cloudflare TLS kullanır).
**Kullanıcı verilerinin silinmesini isteyebilir mi?** Evet. Uygulama içinde: Profil > **Hesabımı sil**; web adresi: `https://corefocus.com.tr/hesap-silme/`
(cila-21: adımları ve nelerin silindiğini anlatan özel sayfa).
**Hesap oluşturma yöntemleri:** "Kullanıcı adı ve şifre" (e-posta ile kayıt) ve "OAuth" (Google ile giriş).

| Play veri türü | Topluyor mu | Ne için | İsteğe bağlı mı | Üçüncü kişiyle paylaşım |
| --- | --- | --- | --- | --- |
| Kişisel bilgiler > **E-posta adresi** | Evet (e-posta/Google ile giriş) | Uygulama işlevi, hesap yönetimi | Evet (hesapsız kullanılabilir) | Hayır* |
| Kişisel bilgiler > **Ad** | Evet (görünen ad, kullanıcı adı) | Uygulama işlevi (liderlik tablosu, odalar, arkadaşlar), hesap yönetimi | Evet | Hayır* |
| Kişisel bilgiler > **Kullanıcı kimlikleri** | Evet (Firebase kullanıcı kimliği; oda/kullanıcı bildirimlerinde bildiren ve bildirilen kimliği) | Uygulama işlevi, hesap yönetimi, **dolandırıcılık önleme, güvenlik ve uyumluluk** (bildirimler, cila-21) | Evet | Hayır* |
| Fotoğraf ve videolar | Hayır (Google ile girişte profil resminin yalnızca adresi saklanır; fotoğraf yüklenmez) | – | – | – |
| Uygulama etkinliği > **Uygulama etkileşimleri** | Evet (odak süreleri, XP, seri, başarımlar, oda katılımı, arkadaş listesi) | Uygulama işlevi; Cloudflare Web Analytics açıksa **Analiz** | Evet | Hayır* |
| Cihaz veya diğer kimlikler | Yalnızca uygulama kapalıyken bildirim açılırsa: bildirim adresi (FCM jetonu), saat dilimi, dil | Uygulama işlevi | Evet | Hayır* |
| Konum, finansal bilgiler, sağlık, kişiler, mesajlar, ses, dosyalar, web gezinme geçmişi | Hayır | – | – | – |

\* Firebase (Google) ve Cloudflare, CORE adına veriyi işleyen hizmet sağlayıcılardır; Play'in tanımında bu "paylaşım" sayılmaz. Liderlik
tablosunda ve arkadaş sıralamasında görünen ad, seri, XP ve odak süreleri diğer kullanıcılara görünür; bu da uygulama içi görünürlüktür,
üçüncü tarafa aktarım değildir. Yine de bu yorumu Play'in "Veri paylaşımı" tanımıyla karşılaştırıp onayla.

"Şu an odakta" sayacı hesapla ilişkilendirilmeyen rastgele bir kimlik ve zaman damgası yazar; kullanıcıya bağlı olmadığı için ayrı bir veri
türü olarak işaretlenmez (24 saat sonra Firestore TTL ile silinir).

## 2) Reklamlar

**Uygulamanda reklam var mı?** Hayır. Play sürümünde (TWA) şunlar kapalıdır: uygulamadaki AdSense reklam alanı (`AdSlot.jsx`), "Rehber" bağlantısı (`SiteLinks.jsx`),
"reklam izle, aurayı dene" ödüllü reklam düğmesi (`rewardedAds.js`, slot tanımlı olsa bile) ve (cila-21) uygulamanın içinde açılan rehber/araç sayfalarındaki AdSense betiği
(sayfanın `<head>` satırındaki yükleyici, `scripts/pages/template.mjs` `adLoader`; açılış kaynağı `android-app://` ise ya da oturumda TWA işareti varsa betik yüklenmez ve
reklam kutusu gizlenir). Bu algılama `src/lib/twa.js` ile aynıdır ve `tools/unit/twa.test.mjs` ile karşılaştırılır. Tarayıcıdaki site etkilenmez.

Kalan küçük risk: TWA'nın ilk yüklemesinde referrer'ı olmayan ve oturum işareti yazılamayan nadir bir cihazda statik sayfada reklam yüklenebilir. Gerçek cihazda
(rehber sayfasına uygulamanın dışından bağlantıyla girerek) bir kez dene.
