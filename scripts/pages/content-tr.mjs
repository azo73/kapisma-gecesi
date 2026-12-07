// Türkçe herkese açık sayfalar. Rehberler genel çalışma önerileridir; sınav takvimi ve kılavuz bilgileri için
// her zaman ÖSYM / MEB duyurularına bakılmalıdır (rehberlerde sayı ve tarih verilmez).
import { TRANSLATIONS } from '../../src/i18n/translations.js';
import { privacySectionsFor } from '../../src/lib/privacy.js';
import { esc } from './template.mjs';
import { moreGuidesTr } from './guides-tr-2.mjs';
import { guidesTr3 } from './guides-tr-3.mjs';
import { guidesTr4 } from './guides-tr-4.mjs';
import { toolPages } from './tools-tr.mjs';

const cta = (text) => `<aside class="cta"><p>${text}</p><a class="btn" href="/">CORE'u aç</a></aside>`;

const BASE_GUIDES = [
  {
    id: 'pomodoro-teknigi-nedir',
    pair: 'guide-pomodoro',
    title: 'Pomodoro Tekniği Nedir? Nasıl Uygulanır?',
    description: 'Pomodoro tekniğinin ne olduğunu, adım adım nasıl uygulandığını ve YKS, KPSS ya da üniversite çalışmasında hangi süreleri deneyebileceğini öğren.',
    summary: 'Çalışmayı kısa odak turlarına bölen yöntem: adımlar, süre seçimi, sık yapılan hatalar.',
    body: `
<p class="lead">Pomodoro tekniği, çalışmayı kısa ve net odak turlarına bölen bir zaman yönetimi yöntemidir. Klasik hâlinde 25 dakika kesintisiz çalışır, 5 dakika dinlenirsin. Basit olduğu için sınava hazırlanan öğrenciler arasında en çok bilinen yöntemlerden biridir.</p>

<h2>Pomodoro tekniği nedir?</h2>
<p>Yöntemi 1980'lerin sonunda, öğrencilik yıllarında Francesco Cirillo geliştirdi. Adı, Cirillo'nun kullandığı domates şeklindeki mutfak sayacından gelir; "pomodoro" İtalyanca'da domates demektir. Fikir şu: Çalışmayı "tur" denen küçük birimlere böl, her tur boyunca tek bir işle ilgilen ve tur bitince gerçekten dinlen.</p>

<!--CORE-AD-->

<h2>Adım adım nasıl uygulanır?</h2>
<ol>
<li><strong>Tek bir görev seç.</strong> "Matematik çalış" yerine "Türev: 20 soru çöz" gibi bitişi belli bir iş yaz.</li>
<li><strong>Zamanlayıcıyı 25 dakikaya kur.</strong> Telefonu görüş alanından çıkar, gereksiz sekmeleri kapat.</li>
<li><strong>Süre dolana kadar yalnızca o işle ilgilen.</strong> Aklına başka bir iş ya da merak ettiğin bir şey gelirse bir kâğıda not al ve devam et.</li>
<li><strong>5 dakika mola ver.</strong> Ayağa kalk, su iç, pencereden dışarı bak. Mola, bir sonraki turun hazırlığıdır.</li>
<li><strong>Dört turdan sonra uzun mola ver.</strong> 15 ile 30 dakika arası bir ara, hem zihnin hem gözlerin için iyi olur.</li>
</ol>

<h2>Neden işe yarar?</h2>
<p>Pomodoro herkes için sihirli bir çözüm değil, ama birçok kişide şu nedenlerle işe yarıyor:</p>
<ul>
<li><strong>Başlamayı kolaylaştırır.</strong> "Bugün 6 saat çalışacağım" yerine "bir tur çalışayım" demek, ilk adımı atmayı çok kolaylaştırır.</li>
<li><strong>Net bir bitiş çizgisi verir.</strong> Süre bellidir; dikkatin dağılmak istediğinde "şu turu bitireyim" demek kolaylaşır.</li>
<li><strong>İlerlemeyi sayılabilir yapar.</strong> Günü "8 tur" gibi somut bir sayıyla değerlendirebilirsin.</li>
<li><strong>Molayı meşrulaştırır.</strong> Planlı mola vicdan azabı yaratmaz, dinlenmeyi ertelemeni de önler.</li>
</ul>

<h2>YKS, KPSS ve üniversite çalışmasında hangi süre?</h2>
<p>Kesin doğru bir süre yok. Aşağıdaki tablo bir başlangıç noktasıdır; bir hafta dene, tur sonunda hâlâ verimli hissediyorsan uzat, tur ortasında dağılıyorsan kısalt.</p>
<table>
<thead><tr><th>Durum</th><th>Önerilen ritim</th></tr></thead>
<tbody>
<tr><td>Yeni başlıyorsan ya da odaklanmakta zorlanıyorsan</td><td>25 dakika çalışma, 5 dakika mola</td></tr>
<tr><td>Konu çalışma ve soru çözümü</td><td>40 ya da 50 dakika çalışma, 10 dakika mola</td></tr>
<tr><td>Ezber ve tekrar</td><td>25 dakikalık kısa turlar</td></tr>
<tr><td>Deneme sınavı</td><td>Gerçek sınav süresi, molasız. Denemeyi tur tur bölme</td></tr>
</tbody>
</table>

<h2>Sık yapılan hatalar</h2>
<ul>
<li><strong>Molada telefona bakmak.</strong> 5 dakika kolayca 25'e dönüşür. Molayı telefonsuz geçir.</li>
<li><strong>Turu yarıda bırakmak.</strong> Bir tur başladıysa bitir; bölünen turu sayma, yeniden başla.</li>
<li><strong>Molayı atlamak.</strong> "Akıştayım, devam edeyim" bir kere olabilir, ama alışkanlık olursa gün sonunda yorgunluk birikir.</li>
<li><strong>Görevi belirsiz bırakmak.</strong> Ne yapacağına tur başlamadan karar ver; ilk 5 dakikayı karar vermekle harcama.</li>
<li><strong>Tur içinde birden çok işe bakmak.</strong> Mesaj, sosyal medya ve "bir şey bakayım" sekmeleri turu böler.</li>
</ul>

<h2>Molada ne yapmalı?</h2>
<ul>
<li>Ayağa kalk, biraz yürü ya da esne.</li>
<li>Su iç, bir şeyler atıştır.</li>
<li>Gözlerini ekrandan ve kitaptan uzağa, pencereye çevir.</li>
<li>Kısa bir nefes egzersizi yap.</li>
<li>Mesajlara ve sosyal medyaya turun dışında, uzun molaya sakla.</li>
</ul>

<!--CORE-AD-->

${cta("CORE'da zamanlayıcıyı istediğin süreye kurabilir, odak oturumlarını tamamladıkça XP kazanabilirsin. Resmî odalar (YKS Sayısal, Sözel, Eşit Ağırlık, YDT ve dünya çapına açık Küresel Odak, Derin Çalışma, Dil Öğrenenler, Sağlık Bilimleri) her saat 50 dakika odak + 10 dakika mola ritmiyle ilerler; katılıp aynı ritimde çalışabilirsin.")}
`
  },
  {
    id: 'yks-calisma-programi',
    pair: 'guide-yks',
    title: 'YKS Çalışma Programı Nasıl Hazırlanır?',
    description: 'YKS için gerçekçi bir çalışma programı hazırlamanın adımları: deneme analizi, haftalık iskelet, tekrar döngüsü ve planı düzenli güncelleme.',
    summary: 'Deneme analizinden haftalık plana, tekrar döngüsünden revizyona adım adım program hazırlama.',
    body: `
<p class="lead">İyi bir çalışma programı, en çok çalışmayı değil, doğru şeyi doğru zamanda çalışmayı sağlar. Hazır programları kopyalamak yerine kendi durumundan yola çıkan sade bir plan, çoğu zaman daha uzun süre uygulanır.</p>
<p>Aşağıdaki adımlar genel bir çerçevedir. Sınav tarihleri, kılavuz ve değişiklikler için her zaman ÖSYM'nin güncel duyurularına bak.</p>

<h2>1. Başlangıç noktanı bul</h2>
<p>Program yazmadan önce nerede olduğunu bilmen gerekir. Son iki üç denemeni ders ve konu bazında incele: Hangi derste kaç net yaptın? Hangi konularda yanlışların yoğunlaşıyor? Hangi sorularda süre yetmedi? Bu bilgi, programın "neyi çalışacağım" kısmını belirler.</p>

<h2>2. Hedefini somutlaştır</h2>
<p>"İyi bir sıralama" yerine hedef bölümünü seç, önceki yılların taban sıralamasına YÖK Atlas gibi resmî veri kaynaklarından bak ve bunu tahmini bir net hedefine çevir. Tahmin kesin değildir ama "her derste kaç net eksiğim var?" sorusuna cevap verir.</p>

<!--CORE-AD-->

<h2>3. Haftalık iskeleti kur</h2>
<p>Önce sabit blokları yerleştir: okul, ders, uyku, yemek. Kalan boşluklara çalışma bloklarını koy. Bir haftalık iskelet şunları içermeli:</p>
<ul>
<li>Her gün farklı derslere dağıtılmış 2 ile 4 çalışma bloğu (blok başına 50 ile 90 dakika).</li>
<li>Haftada bir gün deneme ve deneme analizi.</li>
<li>Haftada yarım gün boşluk: geri kalan işleri toparlamak ve dinlenmek için.</li>
</ul>
<p>Planladığın toplam süreyi bir miktar azaltarak yaz. Çoğu kişi bir günde planladığının tamamını yapamaz; plan gerçekçi olursa yetişemediğin gün moralin bozulmaz.</p>

<h2>4. Günü doğru yapılandır</h2>
<ul>
<li><strong>Zor konuyu zihnin taze olduğu saate koy.</strong> Senin için en verimli saatin sabah mı, akşam mı? Birkaç günlük gözlem sana gösterir.</li>
<li><strong>Her blokta üç parçayı birleştir:</strong> konu çalışma, o konudan soru çözümü, yanlışların analizi.</li>
<li><strong>Aynı derste uzun süre kalma.</strong> Bir günde iki üç farklı ders, odaklanmayı canlı tutar.</li>
</ul>

<h2>5. Tekrarı programa yaz</h2>
<p>Bir konuyu bir kez çalışmak, onu öğrenmek demek değildir. Tekrarı gönüllülüğe bırakma; takvime yaz. Basit bir düzen: konudan bir gün, bir hafta ve bir ay sonra kısa bir tekrar. Ayrıntılar için <a href="/rehber/aralikli-tekrar-ve-aktif-hatirlama/">aralıklı tekrar rehberine</a> bak.</p>

<h2>6. Yanlış defteri tut</h2>
<p>Yanlış yaptığın soruyu şu üç başlıkla not et: Neden yanlış yaptım (bilgi eksiği, dikkatsizlik, süre)? Doğru çözüm nedir? Bir dahaki sefere ne yapacağım? Yanlış defterini haftada bir gözden geçirmek, tekrar için en verimli malzemedir.</p>

<h2>7. Planı haftalık gözden geçir</h2>
<p>Hafta sonunda kısa bir değerlendirme yap: Neyi yetiştirdim, neyi yetiştiremedim, neden? Aksayan bloğu küçült, işleyen düzeni koru. Program, uygulayarak düzeltilen bir taslaktır.</p>

<h2>8. Uyku ve molayı programın parçası yap</h2>
<p>Uykuyu kısarak kazandığın saatler, ertesi günün veriminden geri gider. Çalışma bloklarının arasına mola koy, haftada bir kısa bir gezinti ya da spor için yer aç. Sınava yaklaştıkça çalışma miktarını değil, çalışmanın kalitesini ve deneme düzenini koru.</p>

<!--CORE-AD-->

${cta("CORE'da günlük hedef koyabilir, sınav geri sayımı ekleyebilir ve çalışma bloklarını zamanlayıcıyla ölçebilirsin. Etiketlerine göre ne kadar çalıştığını istatistik ekranında görürsün.")}
`
  },
  {
    id: 'derse-odaklanma-yontemleri',
    pair: 'guide-focus',
    title: 'Derse Odaklanma Yöntemleri: 8 Pratik Öneri',
    description: 'Ders çalışırken dikkatin dağılıyorsa: ortamı hazırlama, tek göreve odaklanma, başlama eşiğini düşürme ve mola düzeni için sekiz uygulanabilir öneri.',
    summary: 'Ortam, tek görev, başlama eşiği ve mola düzeni için sekiz uygulanabilir öneri.',
    body: `
<p class="lead">Odaklanamamak çoğu zaman bir irade sorunu değildir; ortam ve düzen sorunudur. Aşağıdaki sekiz öneri, ders çalışırken dikkatini korumana yardım edecek küçük ve uygulanabilir değişikliklerdir.</p>

<h2>1. Telefonu görüş alanından çıkar</h2>
<p>Ekranı kapalı da olsa masadaki telefon dikkatini çekebilir. Çalışma turu boyunca başka bir odada ya da çantanda tut. Aranma ihtimaline karşı yalnızca önemli kişilerin çalmasına izin veren bir mod kullanabilirsin.</p>

<h2>2. Tek bir görev tanımla</h2>
<p>"Biraz çalışayım" belirsizdir, belirsizlik de oyalanmayı kolaylaştırır. Başlamadan önce görevini net yaz: "Paragraf: 25 soru", "Fizik: Newton yasalarının özeti". Bitişi belli olan iş, yapılması daha kolay olan iştir.</p>

<!--CORE-AD-->

<h2>3. Başlama eşiğini düşür</h2>
<p>En zor kısım başlamaktır. Kendine "sadece iki dakika" de: kitabı aç, ilk soruyu oku. Çoğu zaman başladıktan sonra devam etmek kolaylaşır. Başlamayı kolaylaştırmak için bir gün önceden masayı ve ilk görevi hazırla.</p>

<h2>4. Dikkat dağıtıcı defteri tut</h2>
<p>Çalışırken aklına gelen "şunu aramalıyım", "ona yazmalıyım" gibi düşünceleri hemen yapma; yanındaki bir kâğıda yaz. Düşünceyi kaydettiğinde zihin onu bırakır, sen de turun sonunda listeye bakarsın.</p>

<h2>5. Zamanı sınırla</h2>
<p>Sınırsız süre, dikkati dağıtır; sınırlı süre toplar. 25 ile 50 dakikalık turlar ve aralarındaki kısa molalar, odağı yenilemenin basit ve yaygın bir yoludur. Ayrıntılar için <a href="/rehber/pomodoro-teknigi-nedir/">Pomodoro rehberine</a> bak.</p>

<h2>6. Ortam sesini bilinçli seç</h2>
<p>Sözlü müzik çoğu kişide okuma ve yazma işlerini bölüyor. Sessizlik, sakin enstrümantal müzik ya da yağmur gibi düz bir ses daha çok işe yarar. Bu kişiden kişiye değişir; bir hafta farklı seçenekleri dene ve kendi verimini gözlemle.</p>

<h2>7. Bedenine bak</h2>
<p>Uyku, su ve hareket odağın temelidir. Uykusuz geçen bir gecenin ertesinde en iyi yöntem bile yetmez. Her turun arasında ayağa kalkıp biraz hareket etmeyi alışkanlık yap.</p>

<h2>8. Tek başına zorlanıyorsan birlikte çalış</h2>
<p>Başkalarıyla aynı anda çalışmak, kendini sorumlu hissetmeni kolaylaştırır. Bir arkadaşınla ya da çevrimiçi bir çalışma odasında aynı saatlerde çalışmak, "şimdi telefona bakayım" dürtüsünü azaltabilir.</p>

<h2>Odağın dağıldığında ne yapmalı?</h2>
<p>Ne kadar hazırlanırsan hazırlan dikkatin zaman zaman dağılacak. Bu normaldir; önemli olan hızlıca toparlanmaktır.</p>
<ul>
<li><strong>Fark et, kendine kızma.</strong> "Yine dağıldım" diye kızmak enerji harcatır. Dağıldığını fark ettiğin an, toparlanma anındır.</li>
<li><strong>Görevi küçült.</strong> Önündeki iş büyük geliyorsa ilk adımı böl: "Üç soru çöz" gibi küçük bir hedefle yeniden başla.</li>
<li><strong>Ayağa kalk, bir bardak su iç.</strong> İki dakikalık bir ara, çoğu zaman yarım saatlik inatlaşmadan daha verimlidir.</li>
<li><strong>Yeni bir tur başlat.</strong> Turu kaçırdıysan telafi etmeye çalışma; zamanlayıcıyı yeniden kurmak yeter.</li>
</ul>

<h2>Bir haftalık deneme planı</h2>
<p>Bütün önerileri bir anda uygulamaya çalışma. Haftanın her günü yalnızca birini dene ve nasıl hissettirdiğini not et:</p>
<ol>
<li>Pazartesi: telefon çalışma turunda başka odada.</li>
<li>Salı: her tur için tek cümlelik görev yaz.</li>
<li>Çarşamba: "sadece iki dakika" kuralıyla başla.</li>
<li>Perşembe: dikkat dağıtıcı defterini kullan.</li>
<li>Cuma: farklı bir ortam sesi dene.</li>
<li>Cumartesi: turların arasında hareket et, su iç.</li>
<li>Pazar: hangisi işe yaradıysa onları haftalık düzenine al.</li>
</ol>

<!--CORE-AD-->

${cta("CORE'da zamanlayıcıyı kurup odak oturumu başlatabilir, odak seslerinden birini seçebilir ve odalarda başkalarıyla aynı anda çalışabilirsin.")}
`
  },
  {
    id: 'aralikli-tekrar-ve-aktif-hatirlama',
    pair: 'guide-recall',
    title: 'Aralıklı Tekrar ve Aktif Hatırlama Nedir?',
    description: 'Öğrendiklerini unutmamak için iki temel yöntem: aralıklı tekrar ve aktif hatırlama. Nasıl uygulanır, hangi hatalardan kaçınılır?',
    summary: 'Öğrenileni kalıcı yapan iki temel yöntem ve gündelik çalışmaya nasıl uyarlanacağı.',
    body: `
<p class="lead">Konuyu bir kez güzelce anlamak yeterli değildir; birkaç gün sonra çoğu şeyin silindiğini fark edersin. Öğrenme araştırmalarında iyi desteklenen iki yöntem bu sorunu azaltır: aralıklı tekrar ve aktif hatırlama.</p>

<h2>Unutma neden olur?</h2>
<p>Hermann Ebbinghaus 19. yüzyılın sonlarında, yeni öğrenilen bilginin zamanla hızla azaldığını, tekrarla yeniden güçlendiğini gösterdi. Bu "unutma eğrisi", bugün de çalışmaların temelindeki fikirlerden biridir: Unutmak normaldir; mesele, doğru zamanda tekrar etmektir.</p>

<h2>Aralıklı tekrar</h2>
<p>Aynı konuyu tek bir oturuma yığmak yerine zamana yaymaktır. Örneğin bir konuyu çalıştıktan sonra:</p>
<ul>
<li>ertesi gün kısa bir tekrar,</li>
<li>bir hafta sonra ikinci tekrar,</li>
<li>bir ay sonra üçüncü tekrar yap.</li>
</ul>
<p>Aralıkları kendi sınav takvimine göre ayarla. Her tekrar bir öncekinden daha kısa sürer, çünkü bilgi her seferinde biraz daha yerleşir.</p>

<!--CORE-AD-->

<h2>Aktif hatırlama</h2>
<p>Bilgiyi tekrar okumak yerine, kaynağı kapatıp hatırlamaya çalışmaktır. Zorlayıcıdır, ama öğrenmeyi en çok güçlendiren budur. Uygulamanın birkaç yolu:</p>
<ul>
<li>Konuyu bitirince kitabı kapat, hatırladıklarını boş bir kâğıda yaz. Sonra kitapla karşılaştır.</li>
<li>Soru-cevap kartları hazırla. Önüne soruyu, arkasına cevabı yaz; cevaba bakmadan önce kendin cevapla.</li>
<li>Soru çöz. Test çözmek, bilgiyi hatırlama pratiğidir; genellikle konu anlatımını ikinci kez okumaktan daha etkilidir.</li>
<li>Konuyu birine anlatır gibi sesli özetle.</li>
</ul>

<h2>Sık yapılan hata: yalnızca tekrar okumak</h2>
<p>Altını çizmek, notları yeniden okumak ve videoyu ikinci kez izlemek tanıdık hissettirir; bu his "biliyorum" duygusunu yaratır ama gerçekten hatırlayabildiğini göstermez. Kendini sına: kapat ve hatırla. Hatırlayamadığın yer, çalışman gereken yerdir.</p>

<h2>Derslere göre nasıl uygulanır?</h2>
<ul>
<li><strong>Matematik ve fen:</strong> Formül ezberlemek yerine her konu için "soru tipi kartı" hazırla: soru tipi, çözüm yolu, dikkat edilecek nokta. Kartı çevirmeden önce çözümü kendin kurmaya çalış.</li>
<li><strong>Tarih ve coğrafya:</strong> Olayları zaman çizelgesine, kavramları şemaya dök; çizelgeyi kapatıp sıfırdan yeniden çizmeyi dene.</li>
<li><strong>Edebiyat ve dil bilgisi:</strong> Eser, yazar ve dönem eşleştirmelerini kartlarla sor; kuralları kendi örnek cümlelerinle anlat.</li>
<li><strong>Yabancı dil:</strong> Kelimeleri tek başına değil cümle içinde çalış; kartta yalnızca anlamı değil, cümleyi tamamlamayı iste.</li>
</ul>

<h2>Basit bir uygulama düzeni</h2>
<ol>
<li>Konuyu çalış ve ilgili soruları çöz.</li>
<li>Aynı gün, 10 dakika ayır: kitabı kapat ve konunun özetini yaz.</li>
<li>Yanlış yaptığın soruları ve hatırlayamadığın noktaları not defterine ya da kartlara ekle.</li>
<li>Takvime bir gün, bir hafta ve bir ay sonrası için kısa tekrar bloğu yaz.</li>
<li>Tekrarda önce kapat-hatırla yap, sonra kaynağa bak.</li>
</ol>

<h2>Bir konu için örnek takvim</h2>
<table>
<thead><tr><th>Ne zaman</th><th>Ne yaparsın</th></tr></thead>
<tbody>
<tr><td>1. gün</td><td>Konuyu çalış, soru çöz, 10 dakikalık kapat-hatırla özetini yaz</td></tr>
<tr><td>2. gün</td><td>10 ile 15 dakika: özeti kapat-hatırla ile yeniden yaz, eksikleri kartlara ekle</td></tr>
<tr><td>8. gün</td><td>Kartlardan ve yanlış defterinden tekrar, ardından o konudan 10 soru</td></tr>
<tr><td>30. gün</td><td>Karışık bir denemenin içinde konuyu yeniden sına, zorlandığın yeri takvime ekle</td></tr>
</tbody>
</table>

<!--CORE-AD-->

${cta("CORE'da kısa tekrar bloklarını zamanlayıcıyla ölç, günlük hedefini takip et ve serini koru. Düzenli ve kısa çalışma çoğu zaman uzun ve seyrek çalışmadan daha kalıcı sonuç verir.")}
`
  }
];
const GUIDES = [...BASE_GUIDES, ...moreGuidesTr(cta), ...guidesTr3(cta), ...guidesTr4(cta)];

export function trPages(ctx) {
  const pages = [];

  pages.push({
    id: 'guides-index', pair: 'guides-index', lang: 'tr', kind: 'index', path: '/rehber/', navKey: '/rehber/', ads: false, modified: '2026-12-05',
    title: 'Çalışma Rehberi: Odaklanma, Program ve Tekrar | CORE',
    h1: 'Çalışma rehberi',
    description: 'YKS, KPSS ve üniversite çalışması için sade rehberler: Pomodoro, çalışma programı, odaklanma, aralıklı tekrar, not alma, erteleme, uyku ve deneme analizi.',
    body: `<p class="lead">Sınava hazırlanırken işine yarayacak, uygulaması kolay rehberler. Her biri bir konuyu sade bir dille anlatır.</p>
<div class="cards">${GUIDES.map((g) => `<a class="card" href="/rehber/${g.id}/"><strong>${esc(g.title)}</strong><span>${esc(g.summary)}</span></a>`).join('')}</div>
<p>Net hesaplamak için ücretsiz <a href="/arac/">TYT, AYT, LGS, KPSS ve ALES hesaplayıcılarını</a> kullanabilirsin.</p>
<p>Rehberlerdeki öneriler genel bilgidir; herkese uymayabilir. Sınav tarihleri ve kılavuz için ÖSYM ve MEB duyurularını takip et.</p>`
  });

  for (const g of GUIDES) {
    pages.push({
      id: g.id, pair: g.pair, lang: 'tr', kind: 'guide', path: `/rehber/${g.id}/`, navKey: '/rehber/', ads: true,
      title: `${g.title} | CORE`, h1: g.title, description: g.description, summary: g.summary, modified: g.modified,
      body: `<p class="meta">Güncelleme: ${g.updatedText || '2 Aralık 2026'}</p>${g.body}`
    });
  }

  pages.push(...toolPages(ctx, cta));

  pages.push({
    id: 'about', pair: 'about', lang: 'tr', kind: 'info', path: '/hakkinda/', navKey: '/hakkinda/', ads: false,
    title: 'Hakkında | CORE', h1: "CORE hakkında",
    description: 'CORE, öğrenciler için geliştirilmiş ücretsiz bir odaklanma uygulaması: zamanlayıcı, XP, koleksiyon, odak odaları ve liderlik tablosu.',
    body: `<p class="lead">CORE, öğrenciler için geliştirilmiş ücretsiz bir odaklanma uygulamasıdır. Zamanlayıcı ya da kronometreyle çalışır, oturumlarını tamamladıkça XP kazanır, bir orman ya da galaksi büyütürsün.</p>
<h2>Neler var?</h2>
<ul>
<li>Zamanlayıcı ve kronometre, mola düzeni, günlük hedef ve sınav geri sayımı</li>
<li>XP, seviye, lig, seri ve başarımlar</li>
<li>Orman ya da galaksi koleksiyonu, aura mağazası</li>
<li>Arkadaşlarınla ya da herkese açık odalarda ortak odak; YKS/YDT ve dünya çapına açık konular için resmî odalar</li>
<li>Liderlik tablosu ve haftalık lig</li>
<li>Girişsiz kullanılabilen <a href="/arac/">net hesaplayıcılar</a> (TYT, AYT, YDT, LGS, KPSS, ALES)</li>
<li>Pembe gürültü, yağmur ve drone gibi odak sesleri</li>
<li>Kendi ders etiketlerin, odaklanma hatırlatıcıları ve odalar için davet linki</li>
<li>Türkçe, İngilizce, Almanca, Kürtçe (Kurmancî), Çince ve Rusça arayüz; ana ekrana eklenebilir, internet olmadan da açılır</li>
</ul>
<h2>Kimin için?</h2>
<p>YKS, KPSS ve üniversite sınavlarına hazırlananlar başta olmak üzere, düzenli çalışma alışkanlığı kazanmak isteyen herkes için. Hesap açmadan da kullanabilirsin; ilerlemen o zaman yalnızca bu cihazda saklanır.</p>
<h2>Odalardaki otomatik üyeler</h2>
<p>Resmî odalarda, odaların boş görünmemesi için "CORE" rozetli otomatik çalışma arkadaşları bulunur. Bunlar gerçek kullanıcı değildir; rozetle ve profil kartlarındaki "otomatik hesap" notuyla açıkça işaretlenir. Grup XP bonusu yalnızca gerçek üyeler için geçerlidir.</p>
${ctx.adsenseClient ? `<h2>Reklamlar</h2>\n<p>CORE ücretsizdir ve geliştirilmesi reklamlarla desteklenir. Reklamlar rehber sayfalarında ve uygulamadaki bazı sakin ekranlarda gösterilir; odak sayacında ve odalarda reklam yoktur. Ayrıntılar için <a href="/gizlilik/">Gizlilik Bildirimi</a>'ne bak.</p>` : ''}
<h2>Verilerin</h2>
<p>Hangi verilerin saklandığını ve kimlerin görebildiğini <a href="/gizlilik/">Gizlilik Bildirimi</a>'nde anlattık.</p>
<h2>Bize ulaş</h2>
<p>Öneri, hata bildirimi ya da soruların için <a href="/iletisim/">İletişim</a> sayfasına bak.</p>`
  });

  const sections = privacySectionsFor('tr', { adsense: Boolean(ctx.adsenseClient), push: Boolean(ctx.push) });
  const contactLine = ctx.contact
    ? `<p>${esc(TRANSLATIONS.tr.privacyContact.split('{email}')[0])}<a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>`
    : '';
  pages.push({
    id: 'privacy', pair: 'privacy', lang: 'tr', kind: 'legal', path: '/gizlilik/', navKey: '/gizlilik/', ads: false,
    title: 'Gizlilik Bildirimi | CORE', h1: 'Gizlilik Bildirimi',
    description: 'CORE hangi verileri saklar, kimler görebilir, üçüncü taraflar ve silme talebi: Gizlilik Bildirimi.',
    body: `<p class="meta">${esc(TRANSLATIONS.tr.privacyUpdated)}</p>
${sections.map((s) => `<h2>${esc(s.h)}</h2>\n${s.items.map((p) => `<p>${esc(p)}</p>`).join('\n')}`).join('\n')}
<p>Adım adım anlatım için <a href="/hesap-silme/">Hesabını ve verilerini silme</a> sayfasına bak.</p>
${contactLine}`
  });

  pages.push({
    id: 'contact', pair: 'contact', lang: 'tr', kind: 'info', path: '/iletisim/', navKey: '/iletisim/', ads: false,
    title: 'İletişim | CORE', h1: 'İletişim',
    description: 'CORE ekibine öneri, hata bildirimi, destek ve veri silme talepleri için nasıl ulaşabilirsin.',
    body: `<p class="lead">Öneri, hata bildirimi, destek ve veri silme talepleri için bize yazabilirsin.</p>
${ctx.contact ? `<p><strong>E-posta:</strong> <a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>` : '<p>İletişim adresi şu an tanımlı değil.</p>'}
<h2>Bize yazarken</h2>
<ul>
<li><strong>Hata bildirimi:</strong> Ne yapmaya çalıştığını, ne olduğunu ve hangi cihaz ile tarayıcıyı kullandığını yaz; mümkünse ekran görüntüsü ekle.</li>
<li><strong>Veri düzeltme ve silme:</strong> Hesabını uygulamadan kendin silebilirsin (<a href="/hesap-silme/">adımlar</a>). Giriş yapamıyorsan hesabında kullandığın kullanıcı adını yaz ve talebini bu adrese gönder.</li>
<li><strong>Reklam şikâyeti:</strong> Gördüğün reklamın nerede çıktığını ve ne olduğunu belirt.</li>
</ul>
<p>Mesajlara en kısa sürede dönmeye çalışıyoruz.</p>`
  });

  pages.push({
    id: 'delete-account', pair: 'delete-account', lang: 'tr', kind: 'legal', path: '/hesap-silme/', navKey: '/hesap-silme/', ads: false, modified: '2026-12-07',
    title: 'Hesabını ve Verilerini Silme | CORE', h1: 'Hesabını ve verilerini silme',
    description: 'CORE hesabını ve buluttaki verilerini uygulamadan nasıl silersin, nelerin silindiği ve uygulamaya giremiyorsan ne yapacağın.',
    body: `<p class="lead">CORE hesabını ve buluttaki tüm verilerini istediğin zaman kendin silebilirsin. Aşağıda adımlar ve nelerin silindiği yazıyor.</p>
<h2>Uygulamadan silme</h2>
<ol>
<li>CORE'u aç (Google Play uygulaması ya da corefocus.com.tr) ve hesabınla giriş yap.</li>
<li>Profil simgesine dokunarak Profil penceresini aç.</li>
<li>"Hesabımı sil" bağlantısına dokun.</li>
<li>Kimliğini doğrula: e-posta ile giriş yaptıysan parolanı yaz; Google ile giriş yaptıysan açılan pencerede Google ile yeniden giriş yap.</li>
<li>"KALICI OLARAK SİL" düğmesiyle onayla. Bu işlem geri alınamaz.</li>
</ol>
<h2>Nelerin silindiği</h2>
<ul>
<li>Profilin: kullanıcı adın, fotoğrafın, hedef metnin, XP, seri, odak geçmişin, auraların, hedeflerin, başarımların ve unvanın.</li>
<li>Kullanıcı adı rezervasyonun, arkadaş listen ve oturum kayıtların.</li>
<li>Açıksa bildirim aboneliğin (cihaz bildirim adresi, saat dilimi, hatırlatma saatleri).</li>
<li>Giriş hesabın (e-posta ya da Google bağlantısı) ve bu cihazdaki yerel veriler.</li>
</ul>
<h2>Silme sonrası kalanlar</h2>
<p>Bir oda veya kullanıcıyı bildirdiysen bildirim kaydı (kimliğin, hedef, neden ve zaman; e-posta ve ad yok) en fazla 90 gün sonra kendiliğinden silinir.</p>
<h2>Uygulamaya giremiyorsan</h2>
<p>${ctx.contact ? `Hesabında kullandığın kullanıcı adını yazarak <a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a> adresinden hesabının silinmesini isteyebilirsin.` : 'Hesabında kullandığın kullanıcı adını yazarak <a href="/iletisim/">İletişim</a> sayfasındaki adrese hesabının silinmesini isteyebilirsin.'}</p>
<p>Hangi verilerin saklandığını <a href="/gizlilik/">Gizlilik Bildirimi</a>'nde anlattık.</p>`
  });

  return pages;
}
