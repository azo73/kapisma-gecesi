// Resmî odaların ek çevirileri: Çince ve Rusça (dört YKS/YDT odası için), Almanca/Kürtçe/Çince/Rusça (dört yeni uluslararası oda için).
// dataNames.js bunları ROOM tablosuna birleştirir. Şekil: dil → oda kodu → { name?, desc, bios[10], tasks[8] }.
// `name` yoksa odanın sabit adı (YKS Sayısal gibi) her dilde aynen gösterilir.

export const ROOM_EXTRA = {
  de: {
    'YKS-SAY': { desc: 'YKS (türkische Uni-Aufnahmeprüfung) · TYT + AYT Mathe, Physik, Chemie, Biologie. 50 Min. Fokus, 10 Min. Pause.' },
    'YKS-SOZ': { desc: 'YKS (türkische Uni-Aufnahmeprüfung) · Literatur, Geschichte, Geografie, Philosophie. 50 Min. Fokus, 10 Min. Pause.' },
    'YKS-EA': { desc: 'YKS (türkische Uni-Aufnahmeprüfung) · Mathe + Literatur + Geschichte + Geografie. 50 Min. Fokus, 10 Min. Pause.' },
    YDT: { desc: 'YDT (türkische Fremdsprachenprüfung fürs Studium) · Vokabeln, Grammatik, Lesen, Übersetzen. 50 Min. Fokus, 10 Min. Pause.' },
    GLOBAL: {
      name: 'Globaler Fokus',
      desc: 'Offen für alle, überall. Lernen, arbeiten oder erschaffen: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Lerne für die Klausuren', 'Schreibe an meiner Abschlussarbeit', 'Homeoffice, ruhige Ecke', 'Lerne programmieren', 'Leseliste: 12 Bücher', 'Bereite mich aufs Vorstellungsgespräch vor', 'Fokus in der Nachtschicht', 'Baue ein Nebenprojekt', 'Prüfungswochen-Modus', 'Eine Sitzung nach der anderen'],
      tasks: ['Abschlussarbeit · Kapitel 3', 'Übungsaufgaben', 'Lesen · Artikel', 'Projektplanung', 'Zusammenfassungen', 'Programmierübung', 'Konzentriertes Schreiben', 'Karteikarten']
    },
    DEEPWORK: {
      name: 'Deep Work',
      desc: 'Für Schreibende, Macher und Forschende. Handy weg, eine Aufgabe nach der anderen: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Schreibe einen Roman', 'Promotion · Literaturübersicht', 'Freiberuflicher Designer', 'Softwareentwickler', 'Forscherin', 'Übersetzer', 'Studiere in Teilzeit', 'Handy im anderen Zimmer', 'Erst Morgenseiten, dann Arbeit', 'Bringe ein Nebenprojekt an den Start'],
      tasks: ['Entwurf · Kapitel', 'Literaturübersicht', 'Design · Wireframes', 'Code-Review', 'Konzentriertes Lesen', 'Gliederung', 'Überarbeitungsrunde', 'Woche planen']
    },
    LANGUAGE: {
      name: 'Sprachlernende',
      desc: 'Vokabeln, Grammatik, Hören und Sprechen in jeder Sprache. 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Lerne Spanisch', 'Japanisch · Ziel N4', 'Deutsch B1', 'Französisch für die Reise', 'Koreanisch von Grund auf', 'IELTS-Vorbereitung', 'Tägliche Vokabelserie', 'Italienisch mit Podcasts', 'Lerne Mandarin', 'Polyglott in Ausbildung'],
      tasks: ['Vokabeln wiederholen', 'Grammatikübungen', 'Hörverstehen', 'Lesen · Kurzgeschichten', 'Sprechübung', 'Tagebucheintrag', 'Karteikarten', 'Podcast + Notizen']
    },
    HEALTH: {
      name: 'Gesundheitswissenschaften',
      desc: 'Für Studierende der Medizin, Pflege, Pharmazie und Biologie. Lange Lerntage, gleichmäßiger Rhythmus: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Medizinstudium · 3. Jahr', 'Pflege · Prüfungswoche', 'Pharmaziestudent', 'Anatomie-Karteikarten', 'Lerne fürs Staatsexamen', 'Biologie im Hauptfach', 'Bald Klinikrotation', 'Physiotherapie-Studentin', 'Zahnmedizin', 'Kaffee und Pharmakologie'],
      tasks: ['Anatomie · obere Extremität', 'Pharmakologie · Wirkstoffklassen', 'Physiologie · das Herz', 'Biochemie · Stoffwechsel', 'Übungsfragen', 'Pathologie · Wiederholung', 'Mikrobiologie · Bakterien', 'Karteikarten']
    }
  },
  ku: {
    GLOBAL: {
      name: 'Fokûsa Gerdûnî',
      desc: 'Ji bo hemûyan li her derê vekirî ye. Bixwîne, bixebite an biafirîne: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Ji bo azmûnên dawî dixwînim', 'Teza xwe dinivîsim', 'Ji dûr ve dixebitim, quncikeke bêdeng', 'Kodkirinê fêr dibim', 'Lîsteya xwendinê: 12 pirtûk', 'Ji bo hevpeyivînê amade dibim', 'Fokûsa şevê', 'Projeyeke alîgir ava dikim', 'Moda hefteya azmûnê', 'Her car seansek'],
      tasks: ['Tez · beşa 3', 'Komeke pirsan', 'Xwendin · gotar', 'Plansaziya projeyê', 'Têbiniyên dubarekirinê', 'Pratîka kodkirinê', 'Nivîsandina bi fokûs', 'Kartên zanyariyê']
    },
    DEEPWORK: {
      name: 'Xebata Kûr',
      desc: 'Ji bo nivîskar, çêker û lêkolîneran. Telefon dûr, yek kar bi yek car: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Romanekê dinivîsim', 'Doktora · rapirsîna wêjeyê', 'Sêwirandera serbixwe', 'Endezyarê nermalavê', 'Lêkolîner', 'Wergêr', 'Beşdarî dixwînim', 'Telefon di jûreke din de ye', 'Pêşî rûpelên sibehê, paşê kar', 'Projeyeke alîgir diweşînim'],
      tasks: ['Pêşnivîs · beş', 'Rapirsîna wêjeyê', 'Sêwiran · wireframe', 'Vekolîna kodê', 'Xwendina kûr', 'Çarçoveya nivîsê', 'Gera sererastkirinê', 'Plansaziya hefteyê']
    },
    LANGUAGE: {
      name: 'Fêrbûna Zimanan',
      desc: 'Peyv, rêziman, guhdarî û axaftin bi her zimanî. 50 xulek fokûs, 10 xulek navber.',
      bios: ['Îspanyolî fêr dibim', 'Japonî · armanca N4', 'Almanî B1', 'Fransî ji bo rêwîtiyê', 'Koreyî ji sifirê', 'Amadekariya IELTS', 'Rêza peyvên rojane', 'Îtalî bi podcastan', 'Çînî fêr dibim', 'Poliglot di perwerdeyê de'],
      tasks: ['Dubarekirina peyvan', 'Xebatên rêzimanê', 'Pratîka guhdarîkirinê', 'Xwendin · çîrokên kurt', 'Pratîka axaftinê', 'Nivîsa rojane', 'Kartên zanyariyê', 'Podcast + not']
    },
    HEALTH: {
      name: 'Zanistên Tenduristiyê',
      desc: 'Ji bo xwendekarên bijîşkî, hemşîretî, dermanzanî û bîyolojiyê. Rojên dirêj ên xwendinê, rîtmeke rêkûpêk: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Bijîşkî · salê 3', 'Hemşîretî · hefteya azmûnê', 'Xwendekarê dermanzaniyê', 'Kartên anatomiyê', 'Ji bo azmûna lîsansê dixwînim', 'Bîyolojî dixwînim', 'Zû rotasyona klînîkî', 'Xwendekarê fîzyoterapiyê', 'Fakulteya diranan', 'Qehwe û farmakolojî'],
      tasks: ['Anatomî · endama jorîn', 'Farmakolojî · çînên dermanan', 'Fîzyolojî · dil', 'Bîyokîmya · metabolîzm', 'Çareserkirina pirsan', 'Patolojî · dubarekirin', 'Mîkrobîyolojî · bakterî', 'Kartên zanyariyê']
    }
  },
  zh: {
    'YKS-SAY': {
      desc: 'YKS（土耳其大学入学考试）· TYT + AYT 数学、物理、化学、生物。50 分钟专注，10 分钟休息。',
      bios: ['目标：医学', '目标：计算机工程', '目标：电气工程', '目标：口腔医学', '目标：机械工程', '2026 · 冲进前 1 万名', '数学爱好者', '每天 6 小时，绝不偷懒', '每周六模拟考', '正在和物理和解'],
      tasks: ['TYT 数学 · 应用题', 'AYT 数学 · 导数', '物理 · 向量', '化学 · 物质的量', '生物 · 细胞', '几何 · 三角形', '模拟考复盘', '物理 · 电学']
    },
    'YKS-SOZ': {
      desc: 'YKS（土耳其大学入学考试）· 文学、历史、地理、哲学。50 分钟专注，10 分钟休息。',
      bios: ['目标：法学', '目标：心理学', '目标：师范教育', '目标：新闻学', '目标：历史学', '2026 · 阅读理解猎手', '热爱文学', '每天 5 小时', '每周日模拟考', '目标：政治学'],
      tasks: ['文学 · 宫廷诗（Divan）', '历史 · 奥斯曼的崛起', '地理 · 气候', '哲学 · 认识论', '土耳其语 · 阅读理解', '宗教文化 · 复习', '模拟考', '文学 · 语法']
    },
    'YKS-EA': {
      desc: 'YKS（土耳其大学入学考试）· 数学 + 文学 + 历史 + 地理。50 分钟专注，10 分钟休息。',
      bios: ['目标：工商管理', '目标：法学', '目标：经济学', '目标：心理学', '目标：国际关系', '2026 · 走在 EA 路线上', '数学和文学都不落下', '每天 6 小时', '目标：师范教育', '目标：公共管理'],
      tasks: ['数学 · 函数', '文学 · 坦齐马特时期', '历史 · 独立战争', '地理 · 人口', '土耳其语 · 阅读理解', '几何 · 圆', '模拟考', 'TYT 数学 · 应用题']
    },
    YDT: {
      desc: 'YDT（土耳其大学外语考试）· 词汇、语法、阅读、翻译。50 分钟专注，10 分钟休息。',
      bios: ['目标：英语教育', '目标：翻译专业', '目标：国际关系', '目标：英国语言文学', '目标：旅游管理', '每天 30 个单词', '阅读是我的强项', '每天 4 小时', '2026 · YDT 净分 80+', '靠美剧学英语'],
      tasks: ['背单词', '阅读 · 短文', '语法 · 时态', '完形填空', '翻译练习', '模拟考', '短语动词', '补全对话']
    },
    GLOBAL: {
      name: '全球专注',
      desc: '向世界各地的所有人开放。学习、工作或创作：50 分钟专注，10 分钟休息。',
      bios: ['备战期末考试', '正在写毕业论文', '远程办公，安静的角落', '学编程中', '阅读清单：12 本书', '准备面试', '夜班专注模式', '在做一个副业项目', '考试周模式', '一次一个专注'],
      tasks: ['论文 · 第三章', '习题集', '阅读 · 文章', '项目规划', '复习笔记', '编程练习', '专注写作', '记忆卡片']
    },
    DEEPWORK: {
      name: '深度工作',
      desc: '为写作者、创作者和研究者而设。手机放远，一次只做一件事：50 分钟专注，10 分钟休息。',
      bios: ['正在写小说', '博士 · 文献综述', '自由设计师', '软件工程师', '研究员', '译者', '在职进修', '手机放在另一个房间', '先写晨间笔记，再开工', '正在发布副业项目'],
      tasks: ['初稿 · 章节', '文献综述', '设计 · 线框图', '代码审查', '精读', '列提纲', '修改润色', '规划本周']
    },
    LANGUAGE: {
      name: '语言学习者',
      desc: '任何语言的词汇、语法、听力和口语练习。50 分钟专注，10 分钟休息。',
      bios: ['在学西班牙语', '日语 · 目标 N4', '德语 B1', '旅行用法语', '从零开始学韩语', '备考雅思', '每日背单词连续打卡', '用播客学意大利语', '在学中文', '立志成为多语者'],
      tasks: ['复习词汇', '语法练习', '听力练习', '阅读 · 短篇故事', '口语练习', '写日记', '记忆卡片', '播客 + 笔记']
    },
    HEALTH: {
      name: '健康科学',
      desc: '为医学、护理、药学和生物专业的学生而设。漫长的学习日，稳定的节奏：50 分钟专注，10 分钟休息。',
      bios: ['医学院 · 三年级', '护理 · 考试周', '药学专业学生', '解剖学记忆卡', '备考执业资格考试', '生物学专业', '即将进入临床轮转', '物理治疗专业学生', '口腔医学院', '咖啡与药理学'],
      tasks: ['解剖学 · 上肢', '药理学 · 药物分类', '生理学 · 心脏', '生物化学 · 代谢', '做题练习', '病理学 · 复习', '微生物学 · 细菌', '记忆卡片']
    }
  },
  ru: {
    'YKS-SAY': {
      desc: 'YKS (вступительный экзамен в вузы Турции) · TYT + AYT: математика, физика, химия, биология. 50 мин фокуса, 10 мин перерыва.',
      bios: ['Цель: медицина', 'Цель: информатика', 'Цель: электротехника', 'Цель: стоматология', 'Цель: машиностроение', '2026 · в первые 10 тысяч', 'Люблю математику', '6 часов в день, без отговорок', 'Каждую субботу пробный экзамен', 'Мирюсь с физикой'],
      tasks: ['TYT математика · текстовые задачи', 'AYT математика · производные', 'Физика · векторы', 'Химия · моль', 'Биология · клетка', 'Геометрия · треугольники', 'Разбор пробного экзамена', 'Физика · электричество']
    },
    'YKS-SOZ': {
      desc: 'YKS (вступительный экзамен в вузы Турции) · литература, история, география, философия. 50 мин фокуса, 10 мин перерыва.',
      bios: ['Цель: юриспруденция', 'Цель: психология', 'Цель: педагогика', 'Цель: журналистика', 'Цель: история', '2026 · охотник за текстами', 'Люблю литературу', '5 часов в день', 'Пробный экзамен по воскресеньям', 'Цель: политология'],
      tasks: ['Литература · диванная поэзия', 'История · становление Османской империи', 'География · климат', 'Философия · теория познания', 'Турецкий · чтение', 'Религиоведение · повторение', 'Пробный экзамен', 'Литература · грамматика']
    },
    'YKS-EA': {
      desc: 'YKS (вступительный экзамен в вузы Турции) · математика + литература + история + география. 50 мин фокуса, 10 мин перерыва.',
      bios: ['Цель: бизнес', 'Цель: юриспруденция', 'Цель: экономика', 'Цель: психология', 'Цель: международные отношения', '2026 · на пути EA', 'И математика, и литература', '6 часов в день', 'Цель: педагогика', 'Цель: госуправление'],
      tasks: ['Математика · функции', 'Литература · эпоха Танзимата', 'История · война за независимость', 'География · население', 'Турецкий · чтение', 'Геометрия · окружности', 'Пробный экзамен', 'TYT математика · текстовые задачи']
    },
    YDT: {
      desc: 'YDT (экзамен по иностранному языку для поступления в вузы Турции) · слова, грамматика, чтение, перевод. 50 мин фокуса, 10 мин перерыва.',
      bios: ['Цель: преподавание английского', 'Цель: переводоведение', 'Цель: международные отношения', 'Цель: английская филология', 'Цель: туризм', '30 слов каждый день', 'Чтение — моя сильная сторона', '4 часа в день', '2026 · YDT 80+ чистых', 'Учу английский по сериалам'],
      tasks: ['Тренировка слов', 'Чтение · тексты', 'Грамматика · времена', 'Задание на пропуски (cloze)', 'Практика перевода', 'Пробный экзамен', 'Фразовые глаголы', 'Дополнение диалогов']
    },
    GLOBAL: {
      name: 'Глобальный фокус',
      desc: 'Открыта для всех и повсюду. Учитесь, работайте или творите: 50 мин фокуса, 10 мин перерыва.',
      bios: ['Готовлюсь к сессии', 'Пишу диссертацию', 'Удалённая работа, тихий уголок', 'Учусь программировать', 'Список чтения: 12 книг', 'Готовлюсь к собеседованию', 'Фокус в ночную смену', 'Делаю сторонний проект', 'Режим экзаменационной недели', 'По одной сессии за раз'],
      tasks: ['Диссертация · глава 3', 'Набор задач', 'Чтение · статьи', 'Планирование проекта', 'Конспекты для повторения', 'Практика программирования', 'Сосредоточенное письмо', 'Карточки']
    },
    DEEPWORK: {
      name: 'Глубокая работа',
      desc: 'Для авторов, мастеров и исследователей. Телефон подальше, одна задача за раз: 50 мин фокуса, 10 мин перерыва.',
      bios: ['Пишу роман', 'Аспирантура · обзор литературы', 'Фриланс-дизайнер', 'Программист', 'Исследователь', 'Переводчик', 'Учусь вечерами', 'Телефон в другой комнате', 'Сначала утренние страницы, потом работа', 'Выпускаю сторонний проект'],
      tasks: ['Черновик · глава', 'Обзор литературы', 'Дизайн · вайрфреймы', 'Код-ревью', 'Вдумчивое чтение', 'План текста', 'Правка', 'Планирование недели']
    },
    LANGUAGE: {
      name: 'Изучающие языки',
      desc: 'Слова, грамматика, аудирование и говорение на любом языке. 50 мин фокуса, 10 мин перерыва.',
      bios: ['Учу испанский', 'Японский · цель N4', 'Немецкий B1', 'Французский для путешествий', 'Корейский с нуля', 'Готовлюсь к IELTS', 'Серия ежедневных слов', 'Итальянский по подкастам', 'Учу китайский', 'Будущий полиглот'],
      tasks: ['Повторение слов', 'Упражнения по грамматике', 'Практика аудирования', 'Чтение · короткие рассказы', 'Практика говорения', 'Запись в дневнике', 'Карточки', 'Подкаст + заметки']
    },
    HEALTH: {
      name: 'Науки о здоровье',
      desc: 'Для студентов-медиков, медсестёр, фармацевтов и биологов. Долгие учебные дни, ровный ритм: 50 мин фокуса, 10 мин перерыва.',
      bios: ['Мед · 3-й курс', 'Сестринское дело · сессия', 'Студент-фармацевт', 'Карточки по анатомии', 'Готовлюсь к лицензионному экзамену', 'Учусь на биолога', 'Скоро клиническая практика', 'Студент-физиотерапевт', 'Стоматологический факультет', 'Кофе и фармакология'],
      tasks: ['Анатомия · верхняя конечность', 'Фармакология · классы препаратов', 'Физиология · сердце', 'Биохимия · обмен веществ', 'Решение тестов', 'Патология · повторение', 'Микробиология · бактерии', 'Карточки']
    }
  }
};
