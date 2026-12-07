// Bildir / Engelle metinleri (altı dil): [tr, en, de, ku, zh, ru]
import { tx } from './lang.js';

const T = {
  reportRoom: ['Odayı bildir', 'Report room', 'Raum melden', 'Odeyê ragihîne', '举报房间', 'Пожаловаться на комнату'],
  reportUser: ['Kullanıcıyı bildir', 'Report user', 'Nutzer melden', 'Bikarhêner ragihîne', '举报用户', 'Пожаловаться на пользователя'],
  reportWhy: [
    'Neden bildiriyorsun? Bildirimler incelenir; bildirdiğin kişi senin kim olduğunu görmez.',
    'Why are you reporting this? Reports are reviewed; the person does not see who reported them.',
    'Warum meldest du das? Meldungen werden geprüft; die Person sieht nicht, wer sie gemeldet hat.',
    'Tu çima vê dibêjî? Ragihandin têne nirxandin; kesê hatî ragihandin nabîne ku te ragihandiye.',
    '你为什么要举报？举报会被审核，对方看不到是谁举报的。',
    'Почему вы жалуетесь? Жалобы рассматриваются; человек не видит, кто на него пожаловался.'
  ],
  reasonSpam: ['Spam veya reklam', 'Spam or advertising', 'Spam oder Werbung', 'Spam an reklam', '垃圾信息或广告', 'Спам или реклама'],
  reasonOffensive: ['Rahatsız edici veya uygunsuz içerik', 'Offensive or inappropriate content', 'Anstößige oder unangemessene Inhalte', 'Naveroka aciz an nerast', '冒犯或不当内容', 'Оскорбительное или неуместное содержимое'],
  reasonHarassment: ['Taciz veya zorbalık', 'Harassment or bullying', 'Belästigung oder Mobbing', 'Tacîz an zordestî', '骚扰或欺凌', 'Травля или домогательства'],
  reasonOther: ['Diğer', 'Other', 'Sonstiges', 'Yên din', '其他', 'Другое'],
  send: ['Bildir', 'Report', 'Melden', 'Ragihîne', '举报', 'Пожаловаться'],
  sending: ['Gönderiliyor…', 'Sending…', 'Wird gesendet…', 'Tê şandin…', '发送中…', 'Отправка…'],
  cancel: ['Vazgeç', 'Cancel', 'Abbrechen', 'Betal bike', '取消', 'Отмена'],
  sent: ['Bildirimin alındı. Teşekkürler.', 'Report received. Thank you.', 'Meldung erhalten. Danke.', 'Ragihandin hat girtin. Spas.', '已收到举报，谢谢。', 'Жалоба получена. Спасибо.'],
  already: ['Bunu zaten bildirdin.', 'You already reported this.', 'Das hast du bereits gemeldet.', 'We te berê ev ragihandibû.', '你已经举报过了。', 'Вы уже сообщали об этом.'],
  failed: [
    'Bildirim gönderilemedi. Biraz sonra tekrar dene.',
    'Could not send the report. Please try again shortly.',
    'Die Meldung konnte nicht gesendet werden. Bitte versuch es gleich noch einmal.',
    'Ragihandin nehat şandin. Ji kerema xwe piştî demekê dîsa biceribîne.',
    '举报发送失败，请稍后再试。',
    'Не удалось отправить жалобу. Повторите попытку чуть позже.'
  ],
  block: ['Engelle', 'Block', 'Blockieren', 'Asteng bike', '屏蔽', 'Заблокировать'],
  unblock: ['Engeli kaldır', 'Unblock', 'Blockierung aufheben', 'Astengiyê rake', '取消屏蔽', 'Разблокировать'],
  blockedToast: [
    'Kullanıcı engellendi. Adı ve profili bu cihazda gizlenir.',
    'User blocked. Their name and profile are hidden on this device.',
    'Nutzer blockiert. Name und Profil werden auf diesem Gerät ausgeblendet.',
    'Bikarhêner hat astengkirin. Nav û profîl li ser vê cîhazê tên veşartin.',
    '已屏蔽该用户。其名称和资料将在此设备上隐藏。',
    'Пользователь заблокирован. Его имя и профиль скрыты на этом устройстве.'
  ],
  unblockedToast: ['Engel kaldırıldı.', 'Unblocked.', 'Blockierung aufgehoben.', 'Astengî hat rakirin.', '已取消屏蔽。', 'Блокировка снята.'],
  blockedUser: ['Engellenen kullanıcı', 'Blocked user', 'Blockierter Nutzer', 'Bikarhênerê astengkirî', '已屏蔽的用户', 'Заблокированный пользователь']
};

export const MOD_KEYS = Object.keys(T);
export const mt = (lang, key) => tx(lang, ...T[key]);
export const MOD_TEXT = T;
