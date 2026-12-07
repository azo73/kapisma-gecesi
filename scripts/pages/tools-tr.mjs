// Türkçe ücretsiz araçlar: net hesaplayıcılar (/arac/). Girişsiz çalışır; hesap tarayıcıda yapılır, hiçbir veri gönderilmez.
// Soru sayıları ve yanlış katsayıları ÖSYM/MEB kılavuzlarına göredir (src/lib/netCalc.js). Sınav tarihi YAZILMAZ; her yıl kılavuz kontrol edilmelidir.
// Hesaplayıcının HTML iskeleti burada, davranışı scripts/pages/tool-client.mjs içinde (derlemede netCalc.js ile birleştirilip /arac/net.<özet>.js olur).
import { EXAMS, calcExam, formatNet } from '../../src/lib/netCalc.js';
import { esc } from './template.mjs';

export const TOOL_UPDATED = '5 Aralık 2026';
export const TOOL_MODIFIED = '2026-12-05';

const fx = formatNet;
const ruleText = (denom) => (denom ? `${denom} yanlış 1 doğruyu götürür` : 'yanlış cevap net düşürmez');
const slugOf = { tyt: 'tyt-net-hesaplama', ayt: 'ayt-net-hesaplama', ydt: 'ydt-net-hesaplama', lgs: 'lgs-net-hesaplama', kpss: 'kpss-net-hesaplama', ales: 'ales-net-hesaplama', generic: 'net-hesaplama' };
export const toolPath = (id) => `/arac/${slugOf[id]}/`;

// ---- Hesaplayıcı iskeleti (JavaScript kapalıyken de görünür; <noscript> formülü verir)
function sectionFieldset(exam, s) {
  const id = `${exam.id}-${s.id}`;
  return `<fieldset class="nc-sec" data-sec="${esc(s.id)}" data-count="${s.count}">
<legend>${esc(s.label)} <span>(${s.count} soru)</span></legend>
<div class="nc-row">
<label for="${id}-c">Doğru<input id="${id}-c" type="text" inputmode="numeric" autocomplete="off" maxlength="4" data-f="c" aria-describedby="${id}-e"></label>
<label for="${id}-w">Yanlış<input id="${id}-w" type="text" inputmode="numeric" autocomplete="off" maxlength="4" data-f="w" aria-describedby="${id}-e"></label>
</div>
<p class="nc-res">Boş: <b data-out="blank">–</b> · Net: <b data-out="net">–</b></p>
<p class="nc-err" id="${id}-e" role="alert" hidden></p>
</fieldset>`;
}

function examForm(exam) {
  return `<form class="nc" data-exam="${exam.id}" novalidate aria-labelledby="nc-h-${exam.id}" onsubmit="return false">
<h2 id="nc-h-${exam.id}">${esc(exam.name)} net hesaplayıcı</h2>
<p class="nc-hint">Her ders için doğru ve yanlış sayını yaz; boş sayısı ve net kendiliğinden hesaplanır. Doldurmadığın dersler toplama katılmaz. Girdiğin sayılar yalnızca bu cihazda tutulur.</p>
${exam.sections.map((s) => sectionFieldset(exam, s)).join('\n')}
<div class="nc-total" role="status" aria-live="polite"><span>Toplam net</span><strong data-out="total">0</strong><small data-out="summary">Henüz bir şey girmedin.</small></div>
<button type="button" data-act="clear">Temizle</button>
<noscript><p class="nc-hint">Hesaplayıcının çalışması için JavaScript gerekir. Elle hesap: net = doğru − yanlış ÷ ${exam.denom}.</p></noscript>
</form>`;
}

function genericForm() {
  return `<form class="nc" data-exam="generic" novalidate aria-labelledby="nc-h-generic" onsubmit="return false">
<h2 id="nc-h-generic">Genel net hesaplayıcı</h2>
<p class="nc-hint">Herhangi bir test, deneme ya da okul sınavı için: soru sayısını, doğru ve yanlış sayını gir; yanlışların kaç tanesinin bir doğruyu götürdüğünü seç.</p>
<fieldset class="nc-sec" data-sec="generic">
<legend>Test bilgileri</legend>
<div class="nc-row">
<label for="g-total">Toplam soru sayısı<input id="g-total" type="text" inputmode="numeric" autocomplete="off" maxlength="4" data-f="total" aria-describedby="g-e"></label>
<label for="g-denom">Yanlış kuralı<select id="g-denom" data-f="denom">
<option value="4" selected>4 yanlış 1 doğruyu götürür</option>
<option value="3">3 yanlış 1 doğruyu götürür</option>
<option value="5">5 yanlış 1 doğruyu götürür</option>
<option value="2">2 yanlış 1 doğruyu götürür</option>
<option value="0">Yanlış net düşürmez</option>
</select></label>
<label for="g-c">Doğru<input id="g-c" type="text" inputmode="numeric" autocomplete="off" maxlength="4" data-f="c" aria-describedby="g-e"></label>
<label for="g-w">Yanlış<input id="g-w" type="text" inputmode="numeric" autocomplete="off" maxlength="4" data-f="w" aria-describedby="g-e"></label>
</div>
<p class="nc-res">Boş: <b data-out="blank">–</b> · Başarı oranı: <b data-out="percent">–</b></p>
<p class="nc-err" id="g-e" role="alert" hidden></p>
</fieldset>
<div class="nc-total" role="status" aria-live="polite"><span>Net</span><strong data-out="total">0</strong><small data-out="summary">Henüz bir şey girmedin.</small></div>
<button type="button" data-act="clear">Temizle</button>
<noscript><p class="nc-hint">Hesaplayıcının çalışması için JavaScript gerekir. Elle hesap: net = doğru − yanlış ÷ kural sayısı.</p></noscript>
</form>`;
}

// ---- Ortak bölümler (sayılar sınav verisinden hesaplanır; metinle çelişemez)
function formulaSection(exam) {
  const d = exam.denom;
  const rows = [
    { c: exam.sections[0].count, w: 0 },
    { c: Math.floor(exam.sections[0].count * 0.8), w: Math.floor(exam.sections[0].count * 0.1) },
    { c: Math.floor(exam.sections[0].count * 0.6), w: Math.floor(exam.sections[0].count * 0.2) },
    { c: Math.floor(exam.sections[0].count * 0.5), w: Math.floor(exam.sections[0].count * 0.3) }
  ];
  const q = exam.sections[0].count;
  const calc = (r) => calcExam({ ...exam, sections: [{ ...exam.sections[0] }] }, { [exam.sections[0].id]: { c: String(r.c), w: String(r.w) } });
  const ex = calc(rows[1]);
  return `<h2>${esc(exam.name)} neti nasıl hesaplanır?</h2>
<p>${esc(exam.name)}'de ${ruleText(d)}. Bu yüzden her testin neti şu formülle bulunur: <strong>net = doğru − yanlış ÷ ${d}</strong>. Boş bıraktığın sorular nete ne ekler ne de çıkarır. Örnek: ${q} soruluk bir testte ${rows[1].c} doğru, ${rows[1].w} yanlış ve ${q - rows[1].c - rows[1].w} boş yapan aday ${rows[1].c} − ${rows[1].w} ÷ ${d} = <strong>${fx(ex.net)} net</strong> elde eder.</p>
<table>
<thead><tr><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Net</th></tr></thead>
<tbody>
${rows.map((r) => `<tr><td>${r.c}</td><td>${r.w}</td><td>${q - r.c - r.w}</td><td>${fx(calc(r).net)}</td></tr>`).join('\n')}
</tbody>
</table>
<p>Tablo, ${q} soruluk bir test için örnek değerlerdir; kendi sonucunu yukarıdaki hesaplayıcıya yazabilirsin. Toplam net, bütün testlerin netlerinin toplamıdır.</p>`;
}

function structureSection(exam, note) {
  const total = exam.sections.reduce((a, s) => a + s.count, 0);
  return `<h2>${esc(exam.name)} sınav yapısı</h2>
<table>
<thead><tr><th>Bölüm</th><th>Soru sayısı</th></tr></thead>
<tbody>
${exam.sections.map((s) => `<tr><td>${esc(s.label)}</td><td>${s.count}</td></tr>`).join('\n')}
<tr><td><strong>Toplam</strong></td><td><strong>${total}</strong></td></tr>
</tbody>
</table>
${note}`;
}

const SCORE_NOTE = (name, extra) => `<h2>Net ile puan aynı şey değildir</h2>
<p>Hesaplayıcı yalnızca neti bulur. ${esc(name)} puanı ise merkezî olarak, sınava giren bütün adayların sonuçlarına göre standartlaştırılarak hesaplanır; aynı net, testin zorluğuna ve adayların genel başarısına göre farklı puana denk gelebilir. ${extra} Bu nedenle bir önceki yılın net–puan tablosu yalnızca kabaca bir fikir verir; kesin sonuç için açıklanan resmî değerlendirmeye bakmak gerekir.</p>`;

const faqHtml = (items) => `<section class="faq"><h2>Sık sorulan sorular</h2>
${items.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${a}</p>`).join('\n')}
</section>`;

// ---- Sınava özgü metinler
const GL = (id, text) => `<a href="/rehber/${id}/">${text}</a>`;
const TOOLS = {
  tyt: {
    title: 'TYT Net Hesaplama: Doğru Yanlış Net Hesaplayıcı',
    description: 'TYT netini ders ders hesapla: Türkçe, Sosyal, Matematik ve Fen için doğru-yanlış gir, 4 yanlış 1 doğruyu götürür kuralıyla toplam neti gör. Giriş gerekmez.',
    summary: 'TYT için ders bazlı ve toplam net hesaplayıcı (4 yanlış 1 doğru).',
    lead: 'TYT\'de her dersin netini ayrı ayrı ve toplamı anında hesapla. Doğru ve yanlış sayılarını yaz; boş sayısı ve net kendiliğinden çıkar. Hesap, dört yanlışın bir doğruyu götürdüğü ÖSYM kuralına göredir ve hesap açman gerekmez.',
    structure: '<p>TYT\'de Türkçe ve Temel Matematik testleri 40\'ar, Sosyal Bilimler ve Fen Bilimleri testleri 20\'şer sorudan oluşur; toplam 120 soru için 165 dakika verilir. Sosyal Bilimler testinde Tarih, Coğrafya, Felsefe ve Din Kültürü\'nden beşer soru bulunur; Fen Bilimleri testi Fizik, Kimya ve Biyoloji sorularını birlikte içerir.</p>',
    scoreExtra: 'TYT puanı, AYT ile birlikte yerleştirme puanlarına katkı verir; ayrıca TYT yüzdelik dilimi bazı programların ön koşuludur.',
    tips: [
      `Deneme sonrası netini yalnızca toplam olarak değil, ders ve konu bazında incele; ${GL('deneme-sinavi-analizi', 'deneme sınavı analizi rehberi')} yanlışları nedenine göre ayırmanı anlatır.`,
      `Matematik ve Türkçe 40\'ar soruyla toplamın yarısından fazlasını oluşturur; bu iki testteki 3 ya da 4 netlik artış, küçük testlerdeki aynı artıştan çoğu zaman daha kolay elde edilir.`,
      `Eleyerek en az bir şıkkı dışarıda bırakabildiğin sorular işaretlemeye değer; rastgele tahminin beklenen neti sıfır civarındadır. Ayrıntı için ${GL('net-artirma-yontemleri', 'net artırma yöntemleri')} rehberine bak.`
    ],
    faq: [
      ['TYT\'de kaç yanlış bir doğruyu götürür?', 'ÖSYM kuralına göre dört yanlış cevap bir doğru cevabı götürür. Yani her yanlış, netten 0,25 düşürür. Boş bırakılan sorular ceza getirmez.'],
      ['TYT neti kaç puan eder?', 'Net, puana doğrudan çevrilmez. Puan, o yıl sınava girenlerin ortalamasına ve dağılımına göre standartlaştırılarak hesaplanır; önceki yılların tabloları yalnızca tahmin içindir.'],
      ['Bir dersi hiç doldurmazsam ne olur?', 'Hesaplayıcı yalnızca doldurduğun dersleri toplama katar. Elinde yalnızca bir dersin sonucu varsa diğerlerini boş bırakabilirsin.']
    ]
  },
  ayt: {
    title: 'AYT Net Hesaplama: Ders Bazlı Net Hesaplayıcı',
    description: 'AYT netini hesapla: Edebiyat-Sosyal-1, Sosyal-2, Matematik ve Fen testleri için doğru-yanlış gir, 4 yanlış 1 doğruyu götürür kuralıyla neti anında gör.',
    summary: 'AYT için bölüm bazlı ve toplam net hesaplayıcı (4 yanlış 1 doğru).',
    lead: 'AYT\'de yalnızca kendi alanındaki testleri doldurman yeterli: Sayısal, Eşit Ağırlık ve Sözel adaylar farklı testlere odaklanır. Doğru ve yanlış sayılarını yaz, net kendiliğinden hesaplansın; kural dört yanlışın bir doğruyu götürmesidir.',
    structure: '<p>AYT\'de dört test vardır ve her biri 40 sorudan oluşur: Türk Dili ve Edebiyatı – Sosyal Bilimler-1, Sosyal Bilimler-2, Matematik ve Fen Bilimleri. Toplam 160 soru için 180 dakika verilir. Puan türlerine göre ağırlıklı testler değişir: Sayısal için Matematik ve Fen, Eşit Ağırlık için Edebiyat–Sosyal-1 ile Matematik, Sözel için Edebiyat–Sosyal-1 ile Sosyal-2 testleri esas alınır.</p>',
    scoreExtra: 'AYT puan türleri (Sayısal, Eşit Ağırlık ve Sözel) farklı testlerin farklı katsayılarla birleşmesiyle oluşur; bu yüzden aynı net, farklı puan türünde farklı karşılık bulur.',
    tips: [
      `Alanın dışındaki testleri doldurmak zorunda değilsin; hesaplayıcıda yalnızca çalıştığın testleri yaz ve toplam netini kendi alanına göre takip et.`,
      `AYT\'de testler uzun ve konular geniştir; ${GL('yks-calisma-programi', 'YKS çalışma programı')} rehberindeki gibi haftalık tekrar turlarını konu bazlı planlamak neti en çok yükselten adımlardan biridir.`,
      `Deneme günü süre yönetimi nete doğrudan yansır; ${GL('sinav-donemi-planlama', 'sınav dönemi planlama')} rehberindeki prova mantığıyla süreyi önceden dene.`
    ],
    faq: [
      ['AYT\'de kaç yanlış bir doğruyu götürür?', 'AYT\'de de dört yanlış bir doğruyu götürür. Her testin neti ayrı hesaplanır: net = doğru − yanlış ÷ 4.'],
      ['AYT\'de bütün testleri doldurmam gerekir mi?', 'Hayır. Hesaplayıcı yalnızca doldurduğun testleri toplar. Sayısal adayı genelde Matematik ve Fen, Eşit Ağırlık adayı Edebiyat–Sosyal-1 ile Matematik, Sözel adayı Edebiyat–Sosyal-1 ile Sosyal-2 testlerini girer.'],
      ['Netim hangi puana denk geliyor?', 'Bu, o yılki sınavın zorluğuna ve adayların genel başarısına bağlıdır. Puan standartlaştırılarak hesaplandığı için bu araç yalnızca neti verir.']
    ]
  },
  ydt: {
    title: 'YDT Net Hesaplama: Yabancı Dil Testi Net Hesaplayıcı',
    description: 'YDT (Yabancı Dil Testi) netini hesapla: 80 soru için doğru ve yanlış sayısını gir, 4 yanlış 1 doğruyu götürür kuralıyla neti ve boş sayısını hemen gör.',
    summary: 'YDT için 80 soruluk net hesaplayıcı (4 yanlış 1 doğru).',
    lead: 'YDT\'de tek bir test vardır; doğru ve yanlış sayını yazman yeterli. Net, dört yanlışın bir doğruyu götürdüğü kurala göre anında hesaplanır, boş sayısı da yanında görünür.',
    structure: '<p>YDT, aday tarafından seçilen yabancı dilde 80 sorudan oluşur ve 120 dakika sürer. Başvuruda seçilen dil (İngilizce, Almanca, Fransızca, Arapça ya da Rusça) sınav boyunca değişmez. Testte kelime ve gramer, cümle tamamlama, çeviri ve paragraf soruları bir arada bulunur.</p>',
    scoreExtra: 'YDT puanı, dil puanı gerektiren programlara yerleşmede kullanılır ve TYT ile birlikte hesaplanır.',
    tips: [
      `Dil testinde süre baskısı yüksektir; paragraf sorularını sona bırakmak yerine, hangi türe kaç dakika ayıracağını denemelerde önceden belirle.`,
      `Kelime bilgisini ${GL('aralikli-tekrar-ve-aktif-hatirlama', 'aralıklı tekrar ve aktif hatırlama')} yöntemiyle çalış; kelimeleri tek başına değil cümle içinde kartlara yazmak kalıcılığı artırır.`,
      `Deneme sonrası yanlışlarını ve boşlarını türüne göre say: gramer mi, kelime mi, paragraf mı? ${GL('deneme-sinavi-analizi', 'Deneme analizi rehberi')} bu ayrımı nasıl yapacağını gösterir.`
    ],
    faq: [
      ['YDT\'de kaç soru var?', '80 soru vardır ve toplam süre 120 dakikadır; bu sayılar her yıl ÖSYM kılavuzundan kontrol edilmelidir.'],
      ['YDT\'de yanlışlar net düşürür mü?', 'Evet. Dört yanlış cevap bir doğruyu götürür; boş sorular ceza getirmez.'],
      ['Hesaplayıcı hangi dil için geçerli?', 'Seçilen dilden bağımsızdır; bütün diller için soru sayısı ve değerlendirme kuralı aynıdır.']
    ]
  },
  lgs: {
    title: 'LGS Net Hesaplama: 3 Yanlış 1 Doğru Net Hesaplayıcı',
    description: 'LGS netini ders ders hesapla: Türkçe, Matematik, Fen, İnkılap, Din ve İngilizce için doğru-yanlış gir; 3 yanlış 1 doğruyu götürür kuralıyla neti gör.',
    summary: 'LGS için 6 ders bazlı net hesaplayıcı (3 yanlış 1 doğru).',
    lead: 'LGS\'de her dersin netini ayrı ayrı hesapla ve toplamı gör. Burada kural farklıdır: üç yanlış cevap bir doğruyu götürür. Doğru ve yanlış sayılarını yaz, boş sayısı ve net kendiliğinden hesaplansın.',
    structure: '<p>LGS merkezî sınavı 90 sorudan oluşur ve iki oturumda yapılır. Sözel bölümde Türkçe (20), T.C. İnkılap Tarihi ve Atatürkçülük (10), Din Kültürü ve Ahlak Bilgisi (10) ve Yabancı Dil (10) soruları; sayısal bölümde Matematik (20) ve Fen Bilimleri (20) soruları bulunur. Puan hesabında Türkçe, Matematik ve Fen Bilimleri dörder, diğer dersler birer katsayıyla ağırlıklandırılır.</p>',
    scoreExtra: 'LGS puanında Türkçe, Matematik ve Fen Bilimleri\'nin katsayısı diğer derslerden yüksektir; bu yüzden yalnızca toplam net değil, hangi dersten kaç net yaptığın da önemlidir.',
    tips: [
      `Katsayısı yüksek üç derste (Türkçe, Matematik, Fen Bilimleri) yapılacak her net puana daha fazla yansır; çalışma saatlerini bu dengeye göre dağıt. Ayrıntılı plan için ${GL('lgs-calisma-programi', 'LGS çalışma programı')} rehberine bak.`,
      `Üç yanlışın bir doğruyu götürdüğü sistemde dört şıklı bir soruyu rastgele işaretlemenin beklenen neti sıfırdır; bir şıkkı eleyebiliyorsan işaretlemek lehine olur.`,
      `Düzenli kısa tekrar, uzun ve seyrek çalışmadan genelde daha kalıcıdır; ${GL('duzenli-calisma-aliskanligi', 'düzenli çalışma alışkanlığı')} rehberindeki küçük adımları dene.`
    ],
    faq: [
      ['LGS\'de kaç yanlış bir doğruyu götürür?', 'MEB sınav kılavuzuna göre üç yanlış cevap bir doğru cevabı götürür. Net = doğru − yanlış ÷ 3. Boş bırakılan sorular ceza getirmez.'],
      ['LGS\'de kaç soru var?', 'Toplam 90 soru vardır: Türkçe 20, Matematik 20, Fen Bilimleri 20, İnkılap Tarihi 10, Din Kültürü 10 ve Yabancı Dil 10.'],
      ['Bu araç puan da hesaplıyor mu?', 'Hayır. LGS puanı merkezî olarak, katsayılar ve standartlaştırma kullanılarak hesaplanır. Bu araç yalnızca net verir; puan için MEB\'in açıklayacağı sonuçlara bak.']
    ]
  },
  kpss: {
    title: 'KPSS Net Hesaplama: Genel Yetenek ve Genel Kültür',
    description: 'KPSS lisans netini hesapla: Genel Yetenek ve Genel Kültür testleri için doğru-yanlış gir, 4 yanlış 1 doğruyu götürür kuralıyla toplam neti anında gör.',
    summary: 'KPSS lisans için Genel Yetenek ve Genel Kültür net hesaplayıcı.',
    lead: 'KPSS lisans sınavında Genel Yetenek ve Genel Kültür testlerinin netini ayrı ayrı hesapla. Doğru ve yanlış sayılarını yaz; dört yanlış bir doğruyu götürür kuralına göre net ve boş sayısı anında çıkar.',
    structure: '<p>KPSS lisans sınavında Genel Yetenek (Türkçe ve Matematik soruları) ve Genel Kültür (Tarih, Coğrafya, Vatandaşlık ve güncel bilgi soruları) testleri 60\'ar sorudan oluşur. Ön lisans ve ortaöğretim düzeyi ile alan bilgisi sınavlarında soru sayıları farklı olabilir; bu durumda ÖSYM kılavuzundaki dağılıma bakıp aşağıdaki Genel net hesaplayıcıyı kullanabilirsin.</p>',
    scoreExtra: 'Lisans düzeyinde genel puan (P3), Genel Yetenek ve Genel Kültür testlerinin eşit ağırlığıyla hesaplanır; yani iki testin neti puana eşit katkı verir.',
    tips: [
      `İki testin ağırlığı eşit olduğu için Genel Kültür\'ü ihmal etmek, Genel Yetenek\'teki başarının değerini düşürür; haftalık planında iki alana da yer ayır. Ayrıntılar için ${GL('kpss-calisma-plani', 'KPSS çalışma planı')} rehberine bak.`,
      `Çalışırken ya da işteyken hazırlananlar için kısa ve düzenli bloklar uzun maratonlardan daha sürdürülebilir; ${GL('pomodoro-teknigi-nedir', 'Pomodoro tekniği')} bunun için uygun bir başlangıçtır.`,
      `Deneme sonuçlarını net yanında konu bazında da kaydet; hangi konularda yanlış yaptığın, boş bıraktığın konulardan farklı bir çalışma gerektirir.`
    ],
    faq: [
      ['KPSS\'de kaç yanlış bir doğruyu götürür?', 'KPSS\'de dört yanlış bir doğruyu götürür. Net = doğru − yanlış ÷ 4. Boş sorular nete ne ekler ne düşürür.'],
      ['Ön lisans için de kullanabilir miyim?', 'Düzey farklı olsa da değerlendirme mantığı aynıdır; ancak soru sayıları farklı olabilir. Kılavuzdaki sayıyı Genel net hesaplayıcıya yazarak kullanabilirsin.'],
      ['Netim kaç puana denk gelir?', 'Puan, o sınavın genel sonuçlarına göre standartlaştırıldığı için net–puan karşılığı her sınavda değişir. Bu araç yalnızca neti hesaplar.']
    ]
  },
  ales: {
    title: 'ALES Net Hesaplama: Sayısal ve Sözel Net Hesaplayıcı',
    description: 'ALES netini hesapla: 50 sayısal ve 50 sözel soru için doğru-yanlış gir, 4 yanlış 1 doğruyu götürür kuralıyla bölüm ve toplam neti hemen gör.',
    summary: 'ALES için sayısal ve sözel bölüm net hesaplayıcı (4 yanlış 1 doğru).',
    lead: 'ALES\'te sayısal ve sözel bölümlerin netini ayrı ayrı hesapla. Doğru ve yanlış sayılarını yaz; kural dört yanlışın bir doğruyu götürmesidir, boş sorular ceza getirmez.',
    structure: '<p>ALES, toplam 100 sorudan oluşur: 50 sayısal ve 50 sözel soru. Sınav 150 dakika sürer. Sayısal bölümde matematik ve sayısal mantık, sözel bölümde sözel yetenek ve sözel mantık soruları yer alır. Sayısal, Sözel ve Eşit Ağırlık puan türleri bu iki bölümün farklı ağırlıklarla birleşmesiyle oluşur.</p>',
    scoreExtra: 'ALES puan türlerinin her biri iki bölümü farklı oranlarda kullanır; bölüm netlerini ayrı ayrı bilmek, hedef puan türüne göre hangi bölüme ağırlık vermen gerektiğini gösterir.',
    tips: [
      `Hedef programın istediği puan türüne göre bölümlerden birine daha çok zaman ayır; ${GL('ales-hazirlik-rehberi', 'ALES hazırlık rehberi')} planı nasıl kuracağını anlatır.`,
      `Sayısal mantık ve sözel mantık soruları, bilgi yerine alışkanlıkla hızlanır; bu soru türlerinde zamanlı kısa setler çözmek işe yarar.`,
      `${GL('aralikli-tekrar-ve-aktif-hatirlama', 'Aralıklı tekrar')} formülleri ve işlem kısayollarını akılda tutmak için, soru çözümü ise hızlanmak için kullanılabilir.`
    ],
    faq: [
      ['ALES\'te kaç yanlış bir doğruyu götürür?', 'ALES\'te dört yanlış cevap bir doğruyu götürür. Net = doğru − yanlış ÷ 4. Boş bırakılan sorular yanlış sayılmaz.'],
      ['ALES\'te kaç soru var?', 'Toplam 100 soru vardır: 50 sayısal ve 50 sözel. Süre 150 dakikadır; sayılar her yıl kılavuzdan doğrulanmalıdır.'],
      ['Bu araç ALES puanını da veriyor mu?', 'Hayır. ALES puanı standartlaştırma ile hesaplanır ve her sınavda farklı olabilir; araç yalnızca bölüm ve toplam neti verir.']
    ]
  }
};

const GENERIC = {
  title: 'Net Hesaplama: Doğru Yanlış Net Hesaplayıcı',
  description: 'Herhangi bir test ya da deneme için net hesapla: soru sayısı, doğru ve yanlış gir; 2, 3, 4 ya da 5 yanlışın 1 doğruyu götürdüğü kuralı seç. Giriş gerekmez.',
  summary: 'Her test için serbest net hesaplayıcı: soru sayısı ve yanlış kuralı seçilir.'
};

const OTHER_TOOLS = ['tyt', 'ayt', 'ydt', 'lgs', 'kpss', 'ales', 'generic'];
const toolName = (id) => (id === 'generic' ? 'Genel net hesaplama' : `${EXAMS[id].name} net hesaplama`);
const siblings = (self) => `<section class="related"><h2>Diğer hesaplayıcılar</h2><ul>${OTHER_TOOLS.filter((x) => x !== self).map((x) => `<li><a href="${toolPath(x)}">${esc(toolName(x))}</a></li>`).join('')}</ul></section>`;

function toolBody(id, cta, script) {
  if (id === 'generic') {
    return `<p class="meta">Güncelleme: ${TOOL_UPDATED}</p>
<p class="lead">Okul sınavı, deneme ya da herhangi bir test için neti hesapla. Toplam soru sayısını yaz, yanlış kuralını seç (örneğin 4 yanlış 1 doğruyu götürür), doğru ve yanlış sayılarını gir; net, boş sayısı ve başarı oranı anında görünür. Giriş yapman gerekmez.</p>
${genericForm()}
<!--CORE-AD-->
<h2>Net nedir, neden hesaplanır?</h2>
<p>Net, çoktan seçmeli bir testte doğru sayısından yanlışların götürdüğü kısmın çıkarılmasıyla bulunan sayıdır. Amaç, rastgele işaretlemeyi caydırmak ve gerçek başarıyı daha adil ölçmektir. Birçok merkezî sınavda dört yanlış bir doğruyu götürür; bazı sınavlarda bu oran üç yanlıştır; bazı testlerde ise yanlış ceza getirmez. Kuralı her zaman sınavın resmî kılavuzundan kontrol et; yukarıdaki seçenek bu farkı hesaba katar.</p>
<h2>Formül</h2>
<p><strong>net = doğru − yanlış ÷ k</strong>, burada k "kaç yanlış bir doğruyu götürür" sayısıdır. Örneğin 50 soruluk bir testte 35 doğru, 9 yanlış ve 6 boş yapan kişi, dörtlü kuralda 35 − 9 ÷ 4 = <strong>32,75 net</strong> elde eder; başarı oranı ise netin soru sayısına bölünmesiyle yüzde 65,5 çıkar. Kural "yanlış net düşürmez" seçilirse net doğru sayısına eşit olur.</p>
<table>
<thead><tr><th>Kural</th><th>Net formülü</th><th>Her yanlışın bedeli</th></tr></thead>
<tbody>
<tr><td>4 yanlış 1 doğruyu götürür</td><td>doğru − yanlış ÷ 4</td><td>0,25 net</td></tr>
<tr><td>3 yanlış 1 doğruyu götürür</td><td>doğru − yanlış ÷ 3</td><td>0,33 net</td></tr>
<tr><td>5 yanlış 1 doğruyu götürür</td><td>doğru − yanlış ÷ 5</td><td>0,2 net</td></tr>
<tr><td>Yanlış net düşürmez</td><td>doğru</td><td>0 net</td></tr>
</tbody>
</table>
<h2>Boş mu bırakmalı, işaretlemeli mi?</h2>
<p>Beş seçenekli bir soruda, dört yanlışın bir doğruyu götürdüğü sistemde rastgele işaretlemenin beklenen neti yaklaşık sıfırdır: beşte bir ihtimalle 1 net kazanırsın, beşte dört ihtimalle 0,25 net kaybedersin. Bir şıkkı bile güvenle eleyebiliyorsan, beklenen getiri pozitif olur. Dört seçenekli ve üç yanlışlı sistemde de durum benzerdir. Bu yüzden eleme yapabildiğin sorulara cevap vermek, hiçbir fikrin olmayan sorularda ise boş bırakmak makul bir stratejidir.</p>
<!--CORE-AD-->
<h2>Neti yükseltmek için</h2>
<ul>
<li>Deneme sonrası netini yalnızca toplam olarak değil, konu bazında da incele: ${GL('deneme-sinavi-analizi', 'deneme sınavı analizi rehberi')} yanlışları nedenine göre ayırmanı anlatır.</li>
<li>Yanlış yapılan soruları bilgi eksiği, dikkat hatası ve süre sorunu olarak etiketle; her türün çözümü farklıdır. ${GL('net-artirma-yontemleri', 'Net artırma yöntemleri')} rehberinde örnekler var.</li>
<li>Çalışmayı kısa ve düzenli bloklara böl: ${GL('pomodoro-teknigi-nedir', 'Pomodoro tekniği')} ya da ${GL('duzenli-calisma-aliskanligi', 'düzenli çalışma alışkanlığı')} rehberi ile başla.</li>
</ul>
${faqHtml([
  ['Boş sorular neti düşürür mü?', 'Hayır. Boş bırakılan sorular ne doğru ne yanlış sayılır, nete etkisi sıfırdır. Hesaplayıcıda boş sayısı otomatik olarak toplam soru sayısından doğru ve yanlış çıkarılarak bulunur.'],
  ['Net negatif olabilir mi?', 'Evet. Yanlış sayısı doğru sayısının kuraldaki katından fazlaysa net sıfırın altına düşebilir; örneğin 0 doğru 8 yanlış dörtlü kuralda −2 nettir.'],
  ['Girdiğim sayılar bir yere gönderiliyor mu?', 'Hayır. Hesap tarayıcında yapılır. Son girdiğin değerler yalnızca bu cihazda, kolaylık olsun diye saklanır; Temizle düğmesi bunları siler.']
])}
${cta('Sınav sonuçlarını takip etmek ve düzenli çalışmak için CORE\'u kullanabilirsin: zamanlayıcıyla odak oturumları yap, günlük hedefini ve serini izle, sınav geri sayımını ekle.')}
${siblings('generic')}`;
  }
  const exam = EXAMS[id];
  const T = TOOLS[id];
  return `<p class="meta">Güncelleme: ${TOOL_UPDATED}</p>
<p class="lead">${T.lead}</p>
${examForm(exam)}
<!--CORE-AD-->
${formulaSection(exam)}
${structureSection(exam, T.structure)}
${SCORE_NOTE(exam.name, T.scoreExtra)}
<!--CORE-AD-->
<h2>Neti yükseltmek için</h2>
<ul>
${T.tips.map((x) => `<li>${x}</li>`).join('\n')}
</ul>
${faqHtml(T.faq)}
<p>Soru sayıları ve değerlendirme kuralı her yıl değişebilir; sınav öncesinde ${id === 'lgs' ? 'MEB' : 'ÖSYM'} kılavuzunu mutlaka kontrol et.</p>
${cta(`${exam.name} hazırlığında düzenli çalışmak için CORE'u kullanabilirsin: zamanlayıcıyla odak oturumları yap, günlük hedefini ve serini takip et, sınav geri sayımını ekle.`)}
${siblings(id)}`;
}

export function toolPages(ctx, cta) {
  const pages = [];
  const mk = (id, meta, body) => ({
    id: slugOf[id], pair: `tool-${id}`, lang: 'tr', kind: 'tool', path: toolPath(id), navKey: '/arac/', ads: true,
    title: `${meta.title} | CORE`, h1: meta.title, description: meta.description, summary: meta.summary, body,
    script: ctx.toolScript || '', modified: TOOL_MODIFIED, sectionPath: '/arac/', sectionName: 'Araçlar'
  });
  for (const id of OTHER_TOOLS) pages.push(mk(id, id === 'generic' ? GENERIC : TOOLS[id], toolBody(id, cta)));

  pages.unshift({
    id: 'tools-index', pair: 'tools-index', lang: 'tr', kind: 'index', path: '/arac/', navKey: '/arac/', ads: false, modified: TOOL_MODIFIED,
    title: 'Ücretsiz Araçlar: Net Hesaplama (TYT, AYT, LGS, KPSS) | CORE',
    h1: 'Ücretsiz araçlar', description: 'TYT, AYT, YDT, LGS, KPSS ve ALES için ücretsiz net hesaplayıcılar. Giriş gerekmez; hesap tarayıcında yapılır, verin hiçbir yere gönderilmez.',
    body: `<p class="lead">Sınav hazırlığında işine yarayacak ücretsiz araçlar. Hesap tarayıcında yapılır; giriş yapman ya da bilgi vermen gerekmez.</p>
<div class="cards">${OTHER_TOOLS.map((id) => `<a class="card" href="${toolPath(id)}"><strong>${esc(toolName(id))}</strong><span>${esc((id === 'generic' ? GENERIC : TOOLS[id]).summary)}</span></a>`).join('')}</div>
<h2>Net hesaplama araçları hakkında</h2>
<p>Net, bir testte doğru sayısından yanlışların götürdüğü kısmın çıkarılmasıyla bulunur. Sınavlara göre kural değişir: TYT, AYT, YDT, KPSS ve ALES'te dört yanlış bir doğruyu götürür, LGS'de ise üç yanlış bir doğruyu götürür. Her araç, ilgili sınavın bölümlerini ve soru sayılarını içerir; doğru ve yanlış sayılarını yazman yeterlidir.</p>
<p>Araçlar yalnızca neti hesaplar, puanı değil. Puan, sınava giren bütün adayların sonuçlarına göre standartlaştırılarak ÖSYM ya da MEB tarafından hesaplanır. Soru sayıları ve kurallar her yıl değişebileceği için sınav öncesinde resmî kılavuza bakmayı unutma. Düzenli çalışma planı için <a href="/rehber/">çalışma rehberlerine</a> göz atabilirsin.</p>`
  });
  return pages;
}

// Hesaplayıcı davranışı (tarayıcı betiği) kaynağı: derlemede netCalc.js ile birleştirilir
export const TOOL_CLIENT_PATH = new URL('./tool-client.js', import.meta.url);
