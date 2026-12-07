// Gizlilik bildirimi bölümleri: uygulamadaki pencere ve herkese açık /gizlilik sayfası aynı kaynaktan beslenir.
// AdSense etkinse "Üçüncü taraflar" bölümüne reklam açıklaması eklenir ve son cümle ("başka izleme aracı yok") reklamları da kapsayacak hâle getirilir.
import { TRANSLATIONS } from '../i18n/translations.js';
import { normalizeLang } from '../i18n/lang.js';

const ADS_TEXT = {
  tr: {
    ads:
      'Rehber sayfalarında ve uygulamadaki bazı ekranlarda Google AdSense reklamları gösterilebilir. Google ve iş ortakları reklam göstermek, ölçmek ve kişiselleştirmek için çerez veya benzeri tanımlayıcılar kullanabilir; bulunduğun bölgeye göre Google bir onay penceresi gösterir. Google\'ın bu verileri nasıl kullandığını policies.google.com/technologies/partner-sites adresinde, kişiselleştirilmiş reklamları ise adssettings.google.com adresinde kapatabilirsin. Odak sayacında ve odalarda reklam gösterilmez.',
    noTracking: 'Yukarıdakiler ve reklamlar dışında analitik veya izleme aracı kullanılmıyor.'
  },
  en: {
    ads:
      'Google AdSense ads may be shown on guide pages and on some screens of the app. Google and its partners may use cookies or similar identifiers to serve, measure and personalise ads, and Google shows a consent message where required in your region. You can read how Google uses this data at policies.google.com/technologies/partner-sites and turn off ad personalisation at adssettings.google.com. No ads are shown on the focus timer or in rooms.',
    noTracking: 'Apart from the above and ads, no analytics or tracking tools are used.'
  },
  de: {
    ads:
      'Auf Ratgeberseiten und auf einigen Bildschirmen der App können Google-AdSense-Anzeigen erscheinen. Google und seine Partner können Cookies oder ähnliche Kennungen verwenden, um Anzeigen auszuliefern, zu messen und zu personalisieren, und Google zeigt dort, wo es in deiner Region erforderlich ist, eine Einwilligungsabfrage an. Wie Google diese Daten verwendet, kannst du unter policies.google.com/technologies/partner-sites nachlesen und personalisierte Werbung unter adssettings.google.com ausschalten. Im Fokus-Timer und in Räumen werden keine Anzeigen angezeigt.',
    noTracking: 'Abgesehen vom Obigen und von Werbung werden keine Analyse- oder Tracking-Tools verwendet.'
  },
  ku: {
    ads:
      'Dibe ku di rûpelên rêberan de û li hin ekranên sepanê reklamên Google AdSense werin nîşandan. Google û hevkarên wî dikarin ji bo nîşandan, pîvandin û kesanekirina reklaman cookie an nasnameyên mîna wê bi kar bînin; li gorî herêma te Google paceyeke razîbûnê nîşan dide. Tu dikarî li policies.google.com/technologies/partner-sites bixwînî ka Google van daneyan çawa bi kar tîne, û li adssettings.google.com reklamên kesanekirî bigirî. Di tîmerê fokûsê de û di odeyan de reklam nayê nîşandan.',
    noTracking: 'Ji bilî van û reklaman, tu amûrên analîz an şopandinê nayên bikaranîn.'
  },
  zh: {
    ads:
      '攻略页面和应用中的部分界面可能会展示 Google AdSense 广告。Google 及其合作伙伴可能会使用 Cookie 或类似标识符来投放、衡量和个性化广告；在你所在地区需要时，Google 会显示同意提示。你可以在 policies.google.com/technologies/partner-sites 了解 Google 如何使用这些数据，并在 adssettings.google.com 关闭个性化广告。专注计时器和房间中不会展示广告。',
    noTracking: '除上述内容和广告外，不使用任何分析或跟踪工具。'
  },
  ru: {
    ads:
      'На страницах с руководствами и на некоторых экранах приложения могут показываться объявления Google AdSense. Google и его партнёры могут использовать файлы cookie или похожие идентификаторы, чтобы показывать, измерять и персонализировать рекламу; там, где это требуется в вашем регионе, Google показывает запрос согласия. Как Google использует эти данные, можно прочитать на policies.google.com/technologies/partner-sites, а персонализированную рекламу отключить на adssettings.google.com. На таймере фокуса и в комнатах реклама не показывается.',
    noTracking: 'Помимо перечисленного и рекламы, никакие средства аналитики или отслеживания не используются.'
  }
};

// Hesabı silme (Google Play: uygulama içi yol + web bağlantısı): "Saklama ve silme" bölümüne eklenir.
const DELETE_TEXT = {
  tr: [
    'Hesabını ve buluttaki verilerini istediğin zaman uygulamadan silebilirsin: Profil penceresinde "Hesabımı sil" bağlantısını aç, kimliğini doğrula ve onayla. Profilin, XP ve odak geçmişin, arkadaş listen, kullanıcı adı rezervasyonun, oturum kayıtların ve (açıksa) bildirim aboneliğin kalıcı olarak silinir; giriş hesabın da kaldırılır. Bu işlem geri alınamaz.',
    'Uygulamaya giremiyorsan, bu bildirimin sonundaki iletişim adresine yazarak hesabının silinmesini isteyebilirsin.'
  ],
  en: [
    'You can delete your account and your cloud data at any time from the app: open the "Delete my account" link in the Profile window, confirm your identity and confirm. Your profile, XP and focus history, friends list, username reservation, session records and (if on) your notification subscription are permanently deleted, and your sign-in account is removed. This cannot be undone.',
    'If you cannot sign in, you can ask for your account to be deleted by writing to the contact address at the end of this notice.'
  ],
  de: [
    'Du kannst dein Konto und deine Cloud-Daten jederzeit in der App löschen: Öffne im Profilfenster den Link „Mein Konto löschen“, bestätige deine Identität und bestätige die Löschung. Dein Profil, XP und Fokusverlauf, deine Freundesliste, die Reservierung deines Nutzernamens, deine Sitzungsdaten und (falls aktiv) dein Benachrichtigungsabo werden dauerhaft gelöscht; auch dein Anmeldekonto wird entfernt. Das lässt sich nicht rückgängig machen.',
    'Wenn du dich nicht anmelden kannst, kannst du die Löschung deines Kontos über die Kontaktadresse am Ende dieser Erklärung beantragen.'
  ],
  ku: [
    'Tu dikarî her dem ji sepanê hesab û daneyên xwe yên li ewrê jê bibî: di paceya Profîlê de girêdana "Hesabê min jê bibe" veke, nasnameya xwe bipejirîne û erê bike. Profîl, XP û dîroka fokûsê, lîsteya hevalan, parastina navê bikarhêner, tomarên rûniştinan û (heke vekirî be) abonetiya agahdariyê bi awayekî mayînde tên jêbirin; hesabê têketinê jî tê rakirin. Ev kar nayê paşvekişandin.',
    'Heke nikaribî têkevî, tu dikarî bi nivîsandina li navnîşana têkiliyê ya di dawiya vê agahdariyê de jêbirina hesabê xwe bixwazî.'
  ],
  zh: [
    '你可以随时在应用内删除账号及云端数据：在“个人资料”窗口中打开“删除我的账号”链接，验证身份并确认。你的个人资料、XP 和专注历史、好友列表、用户名占用、专注记录以及（若已开启）通知订阅都会被永久删除，登录账号也会被移除。此操作无法撤销。',
    '如果你无法登录，可以通过本声明末尾的联系地址申请删除账号。'
  ],
  ru: [
    'Вы можете в любой момент удалить аккаунт и облачные данные прямо в приложении: откройте в окне профиля ссылку «Удалить мой аккаунт», подтвердите личность и подтвердите удаление. Профиль, XP и история фокуса, список друзей, закреплённое имя пользователя, записи сессий и (если включена) подписка на уведомления удаляются безвозвратно, учётная запись для входа тоже удаляется. Это действие нельзя отменить.',
    'Если войти не получается, попросите удалить аккаунт, написав на контактный адрес в конце этого уведомления.'
  ]
};

// cila-18: arkadaşlar, "şu an odakta" sayacı ve (yapılandırıldıysa) anında bildirim açıklamaları.
// data → "Hangi verileri işliyoruz", seen → "Kimler görür", push* yalnızca anında bildirim etkinse eklenir.
const EXTRA_TEXT = {
  tr: {
    friends: 'Arkadaş listen (eklediğin kişilerin kullanıcı kimlikleri) yalnızca senin okuyabildiğin ayrı bir belgede saklanır. Eklediğin kişiye bildirim gitmez.',
    presence:
      'Odak oturumun sürerken "şu an odakta" sayacına katkı verirsin: hesabına bağlı olmayan, rastgele kimlikli ve yalnızca zaman damgası içeren kısa ömürlü bir kayıt yazılır. Profil ayarlarından kapatabilirsin.',
    pushData:
      'Uygulama kapalıyken bildirim almayı açarsan cihazının bildirim adresi, saat dilin, dilin ve seçtiğin hatırlatma saatleri hesabına bağlı olarak saklanır; kapattığında silinir.',
    seen: 'Arkadaşlarının sıralamasındaki haftalık odak süreleri, onların herkese açık profil verilerinden hesaplanır.',
    league: "Haftalık ligde kullanıcı adın, fotoğrafın, unvanın ve o haftaki toplam odak süren herkese açık gösterilir; bu süre profil belgene yazılır.",
    pushThird: 'Uygulama kapalıyken gelen bildirimler Google Firebase Cloud Messaging üzerinden iletilir; bildirimleri gönderen sunucumuz Cloudflare Workers üzerinde çalışır.',
    age: "CORE 13 yaş ve üzeri kullanıcılar içindir. 13 yaşından küçük biri hesap açmamalıdır; böyle bir hesabı fark edersek sileriz.",
    reports: "Bir oda veya kullanıcıyı bildirirsen kullanıcı kimliğin, bildirdiğin oda kodu veya kullanıcı kimliği, seçtiğin neden ve zaman kaydedilir; e-posta adresin ve adın bununla birlikte saklanmaz. Bildirimleri yalnızca CORE okur, bildirilen kişi göremez. Bildirim kayıtları en fazla 90 gün saklanır. Birini engellersen engel listesi yalnızca bu cihazda tutulur, buluta yazılmaz.",
    noOther: 'Yukarıda sayılanlar dışında analitik veya izleme aracı kullanılmıyor.'
  },
  en: {
    friends: 'Your friend list (the user IDs of the people you add) is stored in a separate document that only you can read. The person you add is not notified.',
    presence:
      'While your focus session runs you add to the "focusing now" counter: a short-lived record with a random ID and only a timestamp is written, not linked to your account. You can turn this off in your profile settings.',
    pushData:
      'If you turn on notifications for when the app is closed, your device\'s notification address, time zone, language and chosen reminder times are stored with your account and deleted when you turn it off.',
    seen: "The weekly focus times in your friends ranking are calculated from their public profile data.",
    league: "In the weekly league, your username, photo, title and total focus time for the week are shown publicly; that time is written to your profile document.",
    pushThird: 'Notifications that arrive while the app is closed are delivered through Google Firebase Cloud Messaging; the server that sends them runs on Cloudflare Workers.',
    age: "CORE is for people aged 13 and over. Anyone under 13 should not create an account; if we find such an account we delete it.",
    reports: "If you report a room or a user, we store your user ID, the room code or user ID you reported, the reason you chose and the time; your email address and name are not stored with it. Only CORE reads reports, and the person you report cannot see them. Report records are kept for at most 90 days. If you block someone, the block list stays only on this device and is not written to the cloud.",
    noOther: 'Apart from the above, no analytics or tracking tools are used.'
  },
  de: {
    friends: 'Deine Freundesliste (die Nutzer-IDs der Personen, die du hinzufügst) wird in einem separaten Dokument gespeichert, das nur du lesen kannst. Die hinzugefügte Person wird nicht benachrichtigt.',
    presence:
      'Während deine Fokus-Sitzung läuft, erhöhst du den Zähler „fokussieren gerade“: Es wird ein kurzlebiger Eintrag mit zufälliger ID und nur einem Zeitstempel geschrieben, der nicht mit deinem Konto verknüpft ist. Du kannst das in den Profileinstellungen ausschalten.',
    pushData:
      'Wenn du Benachrichtigungen für den Fall einschaltest, dass die App geschlossen ist, werden die Benachrichtigungsadresse deines Geräts, deine Zeitzone, deine Sprache und die gewählten Erinnerungszeiten mit deinem Konto gespeichert und beim Ausschalten gelöscht.',
    seen: 'Die wöchentlichen Fokuszeiten in deiner Freunde-Rangliste werden aus deren öffentlichen Profildaten berechnet.',
    league: "In der Wochenliga werden dein Benutzername, dein Foto, dein Titel und deine gesamte Fokuszeit der Woche öffentlich angezeigt; diese Zeit wird in dein Profildokument geschrieben.",
    pushThird: 'Benachrichtigungen bei geschlossener App werden über Google Firebase Cloud Messaging zugestellt; der Server, der sie sendet, läuft auf Cloudflare Workers.',
    age: "CORE richtet sich an Personen ab 13 Jahren. Wer jünger als 13 ist, sollte kein Konto anlegen; ein solches Konto löschen wir, sobald wir es bemerken.",
    reports: "Wenn du einen Raum oder Nutzer meldest, speichern wir deine Nutzer-ID, den Raumcode oder die Nutzer-ID der gemeldeten Person, den gewählten Grund und die Uhrzeit; deine E-Mail-Adresse und dein Name werden dabei nicht gespeichert. Meldungen liest nur CORE, die gemeldete Person kann sie nicht sehen. Meldungen werden höchstens 90 Tage aufbewahrt. Wenn du jemanden blockierst, bleibt die Blockierliste nur auf diesem Gerät und wird nicht in die Cloud geschrieben.",
    noOther: 'Abgesehen vom Obigen werden keine Analyse- oder Tracking-Tools verwendet.'
  },
  ku: {
    friends: 'Lîsteya hevalên te (nasnameyên bikarhênerên kesên ku tu zêde dikî) di belgeyeke cuda de tê tomarkirin ku tenê tu dikarî bixwînî. Ji kesê ku tu zêde dikî re agahdarî nayê şandin.',
    presence:
      'Heta rûniştina te ya fokûsê dewam dike, tu beşdarî jimarê "niha fokûs dikin" dibî: tomarek kurtdem a bi nasnameya tesadufî û tenê mohra demê tê nivîsandin, ku bi hesabê te ve ne girêdayî ye. Tu dikarî ji mîhengên profîlê bigirî.',
    pushData:
      'Ger tu agahdariyan ji bo dema sepan girtî be vekî, navnîşana agahdariyê ya cîhaza te, herêma demê, ziman û demên bîrhatinê yên te bi hesabê te re tên tomarkirin û gava tu bigirî tên jêbirin.',
    seen: 'Demên fokûsê yên hefteyî di rêzkirina hevalan de ji daneyên profîla wan ên giştî têne hesibandin.',
    league: "Di lîga hefteyî de navê bikarhêner, wêne, sernav û dema te ya fokûsê ya giştî ya wê hefteyê ji bo hemûyan tê nîşandan; ev dem di belgeya profîla te de tê tomarkirin.",
    pushThird: 'Agahdariyên ku dema sepan girtî be tên, bi Google Firebase Cloud Messaging têne gihandin; serverê ku wan dişîne li ser Cloudflare Workers dixebite.',
    age: "CORE ji bo bikarhênerên 13 salî û jortir e. Kesê ji 13 salî biçûktir divê hesab venekira; ger em hesabeke weha bibînin, em jê dibin.",
    reports: "Ger tu odeyek an bikarhênerek ragihînî, nasnameya te ya bikarhêner, koda odeyê an nasnameya bikarhênerê hatî ragihandin, sedema te hilbijartî û dem tên tomarkirin; navnîşana e-peyamê û navê te nayên tomarkirin. Ragihandinan tenê CORE dixwîne, kesê hatî ragihandin nikare bibîne. Tomarên ragihandinê herî zêde 90 rojan tên girtin. Ger tu kesekî asteng bikî, lîsteya astengkirinê tenê li ser vê cîhazê dimîne û nayê nivîsandin ber bi ewrê.",
    noOther: 'Ji bilî yên jorîn, tu amûrên analîz an şopandinê nayên bikaranîn.'
  },
  zh: {
    friends: '你的好友列表（你添加的用户的用户 ID）保存在一份只有你能读取的单独文档中。被添加的人不会收到通知。',
    presence:
      '专注会话进行期间，你会计入“正在专注”人数：系统会写入一条与账号无关、只含随机 ID 和时间戳的短期记录。你可以在个人资料设置中关闭。',
    pushData: '如果你开启应用关闭时的通知，你设备的通知地址、时区、语言和所选提醒时间会随账号保存，关闭后即删除。',
    seen: '好友排行榜中的每周专注时长，由对方的公开资料数据计算得出。',
    league: "在每周联赛中，你的用户名、头像、称号以及当周的总专注时长会公开显示；该时长会写入你的个人资料文档。",
    pushThird: '应用关闭时收到的通知通过 Google Firebase Cloud Messaging 送达；发送通知的服务器运行在 Cloudflare Workers 上。',
    age: "CORE 面向 13 岁及以上的用户。未满 13 岁的人不应创建账号；如果我们发现此类账号，会将其删除。",
    reports: "如果你举报某个房间或用户，我们会保存你的用户 ID、被举报的房间码或用户 ID、你选择的原因和时间；不会保存你的电子邮件地址和名称。举报只有 CORE 会查看，被举报的人看不到。举报记录最多保存 90 天。如果你屏蔽某人，屏蔽名单只保存在此设备上，不会写入云端。",
    noOther: '除上述内容外，不使用任何分析或跟踪工具。'
  },
  ru: {
    friends: 'Список друзей (идентификаторы добавленных вами пользователей) хранится в отдельном документе, который можете читать только вы. Добавленный человек уведомление не получает.',
    presence:
      'Пока идёт ваша сессия фокуса, вы входите в счётчик «сейчас в фокусе»: записывается недолговечная запись со случайным идентификатором и только меткой времени, не связанная с вашим аккаунтом. Это можно отключить в настройках профиля.',
    pushData:
      'Если вы включите уведомления для закрытого приложения, адрес уведомлений вашего устройства, часовой пояс, язык и выбранное время напоминаний хранятся в вашем аккаунте и удаляются при отключении.',
    seen: 'Недельное время фокуса в рейтинге друзей рассчитывается по их публичным данным профиля.',
    league: "В недельной лиге публично показываются ваше имя пользователя, фото, титул и общее время фокуса за неделю; это время записывается в документ вашего профиля.",
    pushThird: 'Уведомления при закрытом приложении доставляются через Google Firebase Cloud Messaging; отправляющий их сервер работает на Cloudflare Workers.',
    age: "CORE предназначен для пользователей от 13 лет. Тем, кому нет 13, не следует создавать аккаунт; если мы обнаружим такой аккаунт, мы его удалим.",
    reports: "Если вы пожалуетесь на комнату или пользователя, мы сохраняем ваш идентификатор пользователя, код комнаты или идентификатор пользователя, на которого вы пожаловались, выбранную причину и время; адрес электронной почты и имя не сохраняются. Жалобы читает только CORE, пользователь, на которого пожаловались, их не видит. Записи о жалобах хранятся не дольше 90 дней. Если вы блокируете человека, список блокировок хранится только на этом устройстве и не записывается в облако.",
    noOther: 'Помимо перечисленного, никакие средства аналитики или отслеживания не используются.'
  }
};

export const THIRD_PARTY_SECTION = 4;
export const RETENTION_SECTION = 5; // "Saklama ve silme" / "Retention and deletion" // privacySections içindeki "Üçüncü taraflar" / "Third parties" bölümü

// push: anında bildirim yapılandırıldıysa (VITE_FIREBASE_VAPID_KEY) ilgili açıklamalar eklenir.
export function privacySectionsFor(lang = 'tr', { adsense = false, push = false } = {}) {
  const l = normalizeLang(lang);
  const x = EXTRA_TEXT[l];
  const base = TRANSLATIONS[l].privacySections;
  return base.map((sec, i) => {
    if (i === 0) return { ...sec, items: [...sec.items, x.age] };
    if (i === 1) return { ...sec, items: [...sec.items, x.friends, x.presence, x.reports, ...(push ? [x.pushData] : [])] };
    if (i === 2) return { ...sec, items: [...sec.items, x.seen, x.league] };
    if (i === RETENTION_SECTION) return { ...sec, items: [...sec.items, ...DELETE_TEXT[l]] };
    if (i !== THIRD_PARTY_SECTION) return sec;
    // Son madde "analitik veya izleme aracı kullanılmıyor" cümlesidir; yeni açıklamalar ondan önce eklenir
    const last = sec.items[sec.items.length - 1];
    const head = sec.items.slice(0, -1);
    const extra = push ? [x.pushThird] : [];
    if (adsense) return { ...sec, items: [...head, ...extra, ADS_TEXT[l].ads, ADS_TEXT[l].noTracking] };
    return { ...sec, items: [...head, ...extra, push ? x.noOther : last] };
  });
}
