// How to write the style and the words, engine by engine (components/shared/help/PromptHelp.vue). What the engines'
// authors say or show in their examples is stated as such; what nobody has confirmed is called a try or our own check.
export default {
  yue2: {
    style: {
      title: 'YuE2: как писать стиль',
      lead: 'Стиль YuE2 — одна строка через запятую: отдельные слова и короткие фразы по-английски. Авторы советуют назвать в ней язык песни, жанр, голос, инструменты и темп. Строка уходит в модель ровно такой, как вы её написали.',
      sections: [
        {
          id: 'order', title: 'Из чего собрать строку', head: ['Что', 'Как это пишут авторы YuE2'], code: 'second',
          rows: [
            ['Язык песни', 'English, Mandarin'],
            ['Жанр', 'warm piano pop, contemporary pop, jazz-funk, City Pop'],
            ['Голос', 'expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal'],
            ['Манера пения', 'clear diction, natural English phrasing, unhurried phrasing'],
            ['Инструменты', 'acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone'],
            ['Бас и ударные', 'rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums'],
            ['Настроение', 'upbeat, danceable, energetic, joyful, relaxed, neon city night'],
            ['Мелодия и гармония', 'lyrical memorable melody, spacious modern harmony'],
            ['Пространство', 'natural concert hall acoustics'],
            ['Темп', '88 BPM, relaxed 88 BPM, 96 BPM'],
          ],
        },
        {
          id: 'try', title: 'Слова на пробу', intro: 'Этих слов нет в примерах авторов YuE2, но музыкальные модели их обычно понимают. Добавляйте по одному и сравнивайте на слух.', head: ['Что', 'Слова'], code: 'second',
          rows: [
            ['Жанр', 'synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad'],
            ['Настроение', 'melancholic, dreamy, nostalgic, dark, triumphant, intimate'],
            ['Голос', 'male baritone, breathy vocal, raspy vocal, powerful vocal, choir'],
            ['Звучание', '80s, vintage, polished, raw, warm, spacious reverb'],
          ],
        },
        {
          id: 'rules', title: 'Как писать', tone: 'tips',
          items: [
            'Начните с языка песни: для русской это Russian. Так начинается большинство примеров авторов. Русских примеров у них нет, поэтому результат проверяйте на слух.',
            'В примерах авторов обычно от 5 до 9 фраз. Это не правило: можно и длиннее.',
            'Называйте конкретно: «brushed drums» скажет больше, чем «drums», а «warm piano pop» больше, чем «pop».',
            'Лишнее можно исключить словом no: у авторов есть «no guitar». Гарантии, что модель послушается, нет.',
            'Темп пишите числом: 88 BPM. Для модели это пожелание, точнее темп задают ноты.',
            'Если песня поётся по нотам, мелодию она берёт из них, а стиль отвечает за голос и аранжировку.',
          ],
        },
        {
          id: 'limits', title: 'Чего стиль не умеет', tone: 'note',
          items: [
            'Слово instrumental не убирает голос. Для музыки без пения отметьте «Без вокала» над текстом.',
            'Раздать куплеты разным певцам нельзя: голос описывается один раз на всю песню.',
            'Имя певца или группы ничего не гарантирует. Опишите сам голос.',
            'Тональность авторы иногда пишут (G major), но её действие никто не подтвердил. Тональность задают ноты.',
          ],
        },
        {
          id: 'examples', title: 'Примеры',
          examples: [
            { label: 'авторы', text: 'English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM' },
            { label: 'авторы', text: 'English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing' },
            { label: 'авторы', text: 'City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night' },
            { label: 'на пробу', text: 'Russian, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM' },
            { label: 'на пробу', text: 'Russian, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'YuE2: как писать текст песни',
      lead: 'Пишите только те слова, которые должны прозвучать. YuE2 получает текст целиком и без правок, поэтому любое пояснение в нём она может спеть. Всё про звук и манеру пения пишите в «Стиль».',
      sections: [
        {
          id: 'tags', title: 'Метки частей', intro: 'В виде «Блоки» метки ставит форма. В виде «Текст» метка стоит в квадратных скобках на своей строке. Ниже метки из примеров авторов: по-английски, с большой буквы, без номеров.', head: ['Метка', 'Что это'], code: 'first',
          rows: [
            ['[Intro]', 'Вступление. Авторы оставляют метку без слов: слова под ней, скорее всего, прозвучат.'],
            ['[Verse]', 'Куплет: история, каждый раз новые слова.'],
            ['[Pre-Chorus]', 'Подводка к припеву.'],
            ['[Chorus]', 'Припев: главная мысль, повторяется слово в слово.'],
            ['[Interlude]', 'Проигрыш, тоже без слов.'],
            ['[Bridge]', 'Бридж: новый поворот ближе к концу.'],
            ['[Outro]', 'Концовка: несколько коротких строк.'],
          ],
        },
        {
          id: 'layout', title: 'Как расположить текст',
          items: [
            'Метка на своей строке, под ней слова, между частями пустая строка.',
            'В куплете, предприпеве и бридже у авторов по 4 строки. Припев бывает двойным: те же 4 строки ещё раз после пустой строки.',
            'Одна фраза в строке. Строки одной части держите примерно одной длины: в одном из примеров авторов во всех по 7 слогов.',
            'Припев выписывайте каждый раз полностью.',
            'Чем больше строк, тем длиннее песня. Примерная длина видна над текстом.',
          ],
        },
        {
          id: 'rules', title: 'Полезно знать', tone: 'tips',
          items: [
            'Круглые скобки для модели обычный текст. В них записывают подпевку: (да, я смогу). Указания вроде (шёпотом) она может спеть.',
            'Числа и сокращения надёжнее писать словами, как они звучат: «двадцать пять», а не «25».',
            'Русский текст пишите кириллицей и ставьте «ё» там, где она слышна. Это наш совет: авторы о русском не пишут.',
            'Если песня поётся по вашим нотам, слогов должно быть примерно столько же, сколько нот. Иначе слова растянутся или сожмутся.',
            'Не пишите слова в угловых скобках, например <music>: так выглядят служебные знаки модели.',
          ],
        },
        {
          id: 'fix', title: 'Если получилось не то', head: ['Что не так', 'Что попробовать'],
          rows: [
            ['Песня слишком короткая', 'Добавьте строк или задайте длину внизу формы.'],
            ['Песня обрывается', 'Увеличьте длину или сократите текст: стиль, текст, ноты и музыка делят общий объём.'],
            ['Слова скомканы', 'Разбейте длинные строки на две и выровняйте их длину.'],
            ['Модель спела пояснение', 'Уберите его из текста и скажите то же самое в «Стиле».'],
            ['Поёт не на том языке', 'Поставьте язык первым в «Стиле» и сделайте ещё один дубль.'],
          ],
        },
        {
          id: 'example', title: 'Пример',
          examples: [{ text: '[Intro]\n\n[Verse]\nГород засыпает под дождём\nФонари считают этажи\nМы с тобой по улице идём\nНикуда сегодня не спешим\n\n[Chorus]\nОставайся, ночь ещё светла\nОставайся, до утра тепло\nВсе слова, что я не сберегла\nЭтим летним ветром унесло\n\n[Interlude]\n\n[Verse]\nНа мосту растаял твой трамвай\nВ лужах отражается вокзал\nТолько ничего не обещай\nТы и так мне главное сказал\n\n[Chorus]\nОставайся, ночь ещё светла\nОставайся, до утра тепло\nВсе слова, что я не сберегла\nЭтим летним ветром унесло\n\n[Outro]\nОставайся' }],
        },
      ],
    },
  },
  aceStep: {
    style: {
      title: 'ACE-Step: как писать стиль',
      lead: 'ACE-Step понимает и теги через запятую, и обычные предложения: авторы обучали модель на разных форматах. Важнее назвать то, что слышно, и не противоречить себе. Чем подробнее описание, тем больше контроля; чем короче, тем больше модель придумает сама.',
      sections: [
        {
          id: 'dims', title: 'Что можно описать', intro: 'Группы и слова из руководства авторов. Все сразу не нужны: выберите то, что для вас важно.', head: ['Что', 'Слова'], code: 'second',
          rows: [
            ['Жанр', 'pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave'],
            ['Настроение', 'melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate'],
            ['Инструменты', 'acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass'],
            ['Фактура звука', 'warm, bright, crisp, muddy, airy, punchy, lush, raw, polished'],
            ['Эпоха', '80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap'],
            ['Запись и сведение', 'lo-fi, high-fidelity, live recording, studio-polished, bedroom pop'],
            ['Голос', 'female vocal, male vocal, breathy, powerful, falsetto, raspy, choir'],
            ['Движение', 'slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back'],
            ['Развитие песни', 'building intro, catchy chorus, dramatic bridge, fade-out ending'],
          ],
        },
        {
          id: 'rules', title: 'Как писать', tone: 'tips',
          items: [
            'Конкретное лучше общего: «sad piano ballad with female breathy vocal» вместо «a sad song».',
            'Темп числом, тональность и размер в стиль не пишите: для них есть поля в «Настройках». Слова вроде slow tempo или driving подходят, если не спорят с полем темпа.',
            'Не сталкивайте несовместимое. Если нужны и струнные, и метал, опишите, как одно сменяет другое: «starts with soft strings, then heavy metal guitars, ends with strings alone».',
            'Чтобы усилить важное, повторите его другими словами.',
            'Пишите по-английски, даже если песня русская: на английском все примеры авторов.',
            'Ориентир авторов: до 512 знаков. Конец слишком длинного стиля модель не прочитает.',
          ],
        },
        {
          id: 'match', title: 'Стиль и текст должны совпадать', tone: 'note', intro: 'Стиль описывает всю песню, метки в тексте описывают её части. Противоречия между ними модель разрешает плохо.',
          items: [
            'В стиле скрипка, а в тексте [Guitar Solo]: поставьте [Violin Solo].',
            'В стиле спокойная баллада, а в тексте [explosive]: оставьте что-то одно.',
            'В стиле женский голос, а в тексте [Verse - Male]: выберите один голос или назовите в стиле оба.',
          ],
        },
        {
          id: 'fix', title: 'Если получилось не то', head: ['Что не так', 'Что попробовать'],
          rows: [
            ['Звучит слишком обычно', 'Добавьте фактуру и эпоху: warm, raw, 70s live recording.'],
            ['Нет нужного инструмента', 'Опишите его подробнее и повторите в метке части: [Intro - piano].'],
            ['Темп не тот', 'Задайте его полем «Темп» и уберите из стиля слова, которые с ним спорят.'],
            ['Почти то, что нужно', 'Не переписывайте стиль: сделайте несколько дублей и выберите лучший.'],
          ],
        },
        {
          id: 'examples', title: 'Примеры',
          examples: [
            { label: 'авторы', text: 'female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus' },
            { label: 'авторы', text: 'melancholic indie folk with acoustic guitar and soft vocals' },
            { label: 'авторы', text: 'A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge.' },
            { label: 'тегами', text: '80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving' },
            { label: 'тегами', text: 'lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop' },
            { label: 'фразами', text: 'Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished.' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'ACE-Step: как писать текст песни',
      lead: 'Текст для ACE-Step похож на сценарий: в нём слова и метки в квадратных скобках, которые говорят, что происходит в каждой части. В виде «Блоки» основные метки ставит форма, в виде «Текст» можно написать любую.',
      sections: [
        {
          id: 'tags', title: 'Метки частей', intro: 'Метка стоит на своей строке, между частями пустая строка. Метка без слов оставляет место для музыки.', head: ['Метка', 'Что это'], code: 'first',
          rows: [
            ['[Intro]', 'Вступление.'],
            ['[Verse], [Verse 1]', 'Куплет. Номер необязателен.'],
            ['[Pre-Chorus]', 'Подводка к припеву, напряжение растёт.'],
            ['[Chorus], [Final Chorus]', 'Припев и последний, самый сильный припев.'],
            ['[Bridge]', 'Бридж: поворот перед концом.'],
            ['[Build]', 'Нарастание.'],
            ['[Drop]', 'Дроп: разрядка в электронной музыке.'],
            ['[Breakdown]', 'Инструментов меньше, больше воздуха.'],
            ['[Instrumental]', 'Часть без пения.'],
            ['[Guitar Solo], [Piano Interlude]', 'Соло или проигрыш названного инструмента.'],
            ['[Outro], [Fade Out]', 'Концовка и затухание.'],
            ['[Silence]', 'Тишина.'],
          ],
        },
        {
          id: 'voice', title: 'Манера пения и энергия', intro: 'Эти указания тоже пишут в квадратных скобках: отдельной строкой или после тире в метке части, например [Bridge - whispered].', head: ['Пометка', 'Что значит'], code: 'first',
          rows: [
            ['[whispered]', 'шёпотом'],
            ['[raspy vocal]', 'хрипло'],
            ['[falsetto]', 'фальцетом'],
            ['[powerful belting]', 'мощно, в полный голос'],
            ['[spoken word]', 'речью, речитативом'],
            ['[harmonies]', 'многоголосие'],
            ['[call and response]', 'перекличка'],
            ['[ad-lib]', 'вокальная импровизация'],
            ['[low energy], [high energy]', 'спокойно, энергично'],
            ['[building energy], [explosive]', 'нарастает, взрывается'],
          ],
        },
        {
          id: 'signs', title: 'Скобки и буквы', head: ['Запись', 'Что делает'], code: 'first',
          rows: [
            ['[Chorus - anthemic]', 'Одно уточнение после тире. Если нанизать несколько, модель запутается или споёт метку.'],
            ['Мы летим (мы летим)', 'Круглые скобки дают бэк-вокал или эхо. Слова в них поются, поэтому указания вроде (whisper) сюда не пишут.'],
            ['МЫ ЛЕТИМ!', 'Заглавные буквы усиливают, почти до крика. Авторы показывают это на английском, на русском проверяйте на слух.'],
            ['Летииим', 'Растянутая гласная. Работает нестабильно: модель может её пропустить или исказить.'],
          ],
        },
        {
          id: 'rules', title: 'Как писать строки', tone: 'tips',
          items: [
            'Лучше всего 6–10 слогов в строке. Строки на одинаковых местах в куплетах держите одной длины, с разницей в один-два слога.',
            'Строка должна петься на одном дыхании. Длинную разбейте на две.',
            'Возьмите на песню один главный образ и раскрывайте его с разных сторон. Набор красивых слов («неоновое небо, электрическое сердце») звучит пусто.',
            'Припев выписывайте каждый раз там, где он звучит.',
            'Для музыки без пения отметьте «Без вокала» над текстом.',
            'Слова пишите на языке песни, метки по-английски. Русский есть в списке языков модели, но отдельных советов для него авторы не дают.',
          ],
        },
        {
          id: 'length', title: 'Сколько текста нужно', intro: 'Оценки авторов. В медленной песне те же слова занимают больше времени. Если сомневаетесь, берите длину с запасом: иначе песня звучит торопливо.', head: ['Что в песне', 'Длина'],
          rows: [
            ['2 куплета и 2 припева', 'от 2:00–2:30'],
            ['То же и бридж', '3:00–4:00'],
            ['То же, со вступлением и концовкой', '3:30–4:30'],
            ['Вступление или концовка', '5–10 с'],
            ['Соло или проигрыш', '5–15 с'],
          ],
        },
        {
          id: 'example', title: 'Пример',
          examples: [{ text: '[Intro - piano]\n\n[Verse 1]\nСнег ложится на перрон\nПоезд тает вдалеке\nТвой несказанный вопрос\nЯ держу в своей руке\n\n[Pre-Chorus]\nИ пока горят огни\nЯ шагаю в тишине\n\n[Chorus - powerful]\nВозвращайся, я не сплю\nЯ оставлю свет в окне (свет в окне)\nСквозь январь и сквозь метель\nТы найдёшь мой дом во тьме\n\n[Guitar Solo]\n\n[Bridge - whispered]\nТише, тише, слышишь снег\nОн считает до весны\n\n[Final Chorus]\nВозвращайся, я не сплю\nЯ оставлю свет в окне (свет в окне)\nСквозь январь и сквозь метель\nТы найдёшь мой дом во тьме\n\n[Outro - fade out]' }],
        },
      ],
    },
  },
  aceMusic: {
    style: {
      title: 'ACE Music: как писать стиль',
      lead: 'ACE Music одинаково принимает и связное описание, и теги через запятую. Сначала модель составляет план: темп, тональность, размер, длину, язык и свою, более подробную версию вашего стиля. Музыку она делает уже по плану.',
      sections: [
        {
          id: 'dims', title: 'Что описать', intro: 'Слова взяты из двухсот примеров авторов, порядок строк тоже по их совету.', head: ['Что', 'Слова'], code: 'second',
          rows: [
            ['Жанр', 'honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop'],
            ['Голос', 'warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow'],
            ['Инструменты', 'fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion'],
            ['Настроение', 'melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful'],
            ['Сведение', 'clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production'],
            ['Ритм', 'four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick'],
            ['Развитие песни', 'intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus'],
          ],
        },
        {
          id: 'rules', title: 'Как писать', tone: 'tips',
          items: [
            'Точный поджанр лучше общего слова: «honky tonk» вместо «country», «metalcore» вместо «rock».',
            'Описывайте звук, а не исполнителя. Редкий инструмент просто назовите: oud, guzheng, pan flute.',
            'Половина примеров авторов длиннее 350 знаков, но есть и совсем короткие, в 30 знаков.',
            'Темп, тональность и размер задавайте полями в «Настройках». Слова в стиле для модели только подсказка: в наших проверках темп из описания совпал с планом примерно в трети песен.',
            'Не противоречьте себе. «Медленный, энергичный танцевальный трек» план решит в одну сторону, и не всегда в вашу.',
            'Пишите по-английски, а текст песни на её языке. Авторы называют это самым надёжным сочетанием. Другой язык в стиле тоже допустим.',
            'Если почти нравится, сначала попробуйте другое зерно, а потом меняйте слова.',
          ],
        },
        {
          id: 'lock', title: '«Оставить мой стиль как написан»', tone: 'note',
          items: [
            'Без галочки план расширяет ваш стиль и может добавить инструменты и голоса, о которых вы не просили.',
            'С галочкой дальше идут ваши слова без изменений. Это полезно, когда важно каждое из них или нужен скупой состав.',
            'Один инструмент соло галочка не гарантирует: модель всё равно может добавить другие.',
            'Темп и тональность галочка не закрепляет, для них есть поля.',
          ],
        },
        {
          id: 'instrumental', title: 'Музыка без пения',
          items: [
            'Напишите в стиле instrumental и опишите, как развивается музыка: что вступает первым, где тише, где кульминация.',
            'В тексте оставьте только метки частей или ничего. Даже одна строка со словами сделает трек песней.',
          ],
        },
        {
          id: 'examples', title: 'Примеры',
          examples: [
            { label: 'авторы', text: 'Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings' },
            { label: 'авторы', text: 'Modern Musical Theatre, elements of pop, female vocals' },
            { label: 'авторы', text: 'country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish' },
            { label: 'песня', text: 'Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix.' },
            { label: 'без пения', text: 'Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix.' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'ACE Music: как писать текст песни',
      lead: 'Текст управляет песней не меньше, чем стиль: после метки части можно написать, кто поёт и что играет. Так устроены почти все примеры авторов.',
      sections: [
        {
          id: 'tags', title: 'Метки частей', intro: 'Метка стоит на своей строке, между частями пустая строка. Метки пишут по-английски, даже если песня русская.', head: ['Метка', 'Что это'], code: 'first',
          rows: [
            ['[Intro]', 'Вступление, чаще без слов.'],
            ['[Verse 1], [Verse 2]', 'Куплеты. Их нумеруют.'],
            ['[Pre-Chorus]', 'Подводка к припеву.'],
            ['[Chorus]', 'Припев. Его не нумеруют.'],
            ['[Post-Chorus]', 'Короткая часть сразу после припева.'],
            ['[Bridge]', 'Бридж: новый поворот ближе к концу.'],
            ['[Final Chorus]', 'Последний, самый большой припев.'],
            ['[Guitar Solo], [Instrumental Break]', 'Соло и проигрыш, без слов.'],
            ['[Breakdown], [Build]', 'Спад и нарастание.'],
            ['[Outro]', 'Концовка.'],
          ],
        },
        {
          id: 'notes', title: 'Пометка после тире', intro: 'Самый сильный способ управлять частью: [Chorus - Full Band, Stacked Harmonies]. Обычно это одна–три короткие фразы по-английски через запятую.', head: ['О чём', 'Что пишут авторы'], code: 'second',
          rows: [
            ['Кто поёт', 'Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir'],
            ['Манера пения', 'Whispered, Spoken Word, Falsetto, Rap, Ad-libs'],
            ['Что играет', 'Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps'],
            ['Энергия', 'Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade'],
          ],
        },
        {
          id: 'signs', title: 'Что ещё можно записать', head: ['Запись', 'Что делает'], code: 'first',
          rows: [
            ['(О-о-о)', 'Бэк-вокал и подпевки: на своей строке или в конце строки. Всё в круглых скобках поётся, поэтому указания сюда не пишут.'],
            ['На-на-на, эй!', 'Распевы пишут так, как они звучат.'],
            ['[Guitar Solo - Twangy Telecaster Lick]', 'Метка без строк под ней даёт музыку без пения.'],
            ['[Verse 1 - Male Lead], [Verse 2 - Female Lead]', 'Дуэт по частям. Скажите о нём и в стиле. Это просьба, а не настройка: модель может её не выполнить.'],
          ],
        },
        {
          id: 'rules', title: 'Как писать строки', tone: 'tips',
          items: [
            'Одна фраза в строке. Обычная строка у авторов: около 26 знаков в русских песнях и 35 в английских. Слишком длинную модель проговаривает торопливо.',
            'Строки одной части держите похожей длины. Обычно у авторов в куплете около 5 строк, в припеве 6, в предприпеве и бридже 4.',
            'Припев выписывайте каждый раз: записанный однажды, он прозвучит один раз. Пометку у повтора можно менять, чтобы песня росла.',
            'Точки и запятые в конце строк авторы почти не ставят, «?» и «!» оставляют. Целиком заглавными буквами строки не пишут.',
            'Эмодзи, нумерацию строк и ремарки уберите.',
            'Стиль и текст вместе должны уложиться в 4096 знаков.',
          ],
        },
        {
          id: 'length', title: 'Сколько текста нужно', intro: 'Если длина «авто», её выбирает модель. Вот что выходило в наших проверках, разброс большой. Когда вы задаёте длину сами, при нехватке слов появятся долгие проигрыши, а лишние слова могут не уместиться.', head: ['Строк с пением', 'Длина песни'],
          rows: [
            ['4', '30–40 с'],
            ['8', '55–75 с'],
          ],
          items: ['Для песни на 3 минуты авторы советуют два куплета, предприпев, два-три припева и бридж.'],
        },
        {
          id: 'lang', title: 'Песня на русском',
          items: [
            'Слова пишите кириллицей, без транслита: язык модель узнаёт по тексту. Стиль и метки пишите по-английски.',
            'Ставьте «ё»: в русских примерах авторов она есть.',
            'Образцы есть в «Примерах ACE Music», номера 118–124.',
            'Голос звучит металлически? Откройте «?» у «Настройки исполнения»: там есть набор настроек, который стоит попробовать.',
          ],
        },
        {
          id: 'example', title: 'Пример',
          examples: [{ text: '[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nУтро пахнет кофе и дождём\nНа столе раскрытая тетрадь\nМы с тобой по-прежнему вдвоём\nУчимся друг друга понимать\n\n[Pre-Chorus - Build, Snare Roll]\nИ всё ближе, всё ясней\nСвет за гранью этих дней\n\n[Chorus - Full Band, Stacked Harmonies]\nПоднимай меня над облаками\nТам, где ветер знает наши имена\nВсё, что было и что будет с нами\nУмещает эта тишина\n(О-о-о)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nПросто слушай, просто будь\nМы нашли обратный путь\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nПоднимай меня над облаками\nТам, где ветер знает наши имена\nВсё, что было и что будет с нами\nУмещает эта тишина\n(О-о-о)\n\n[Outro - Guitar Alone, Fade]' }],
        },
      ],
    },
  },
  stableAudio: {
    style: {
      title: 'Stable Audio: как писать стиль',
      lead: 'Stable Audio училась на библиотеках сэмплов и музыки, поэтому лучше всего понимает описания в их духе: одно или несколько предложений по-английски о том, что звучит и как записано. Петь разборчиво она не умеет, поэтому поля для текста песни здесь нет.',
      sections: [
        {
          id: 'music', title: 'Музыка', intro: 'Идите от главного к деталям: жанр, инструменты и ритм, настроение, развитие и звучание.', head: ['Что', 'Как сказать'], code: 'second',
          rows: [
            ['Жанр и эпоха', 'UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad'],
            ['Инструменты и их звук', 'close-mic\'d electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads'],
            ['Ритм', 'pumping four-to-the-floor kick, brushed drums, laid-back swing'],
            ['Настроение или сцена', 'the last tune of a DJ set, a long car journey with friends, a 70s TV show theme'],
            ['Развитие', 'long filtered build, synth leads that build to a climax, drums drop out'],
            ['Запись', 'cavernous reverb, live studio, tape saturation, vintage'],
            ['Темп', '124 BPM'],
          ],
        },
        {
          id: 'sfx', title: 'Звуки', intro: 'Ответьте на три вопроса: что звучит, что происходит и как это записано.', head: ['Что', 'Как сказать'], code: 'second',
          rows: [
            ['Источник и материал', 'wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle'],
            ['Действие', 'slamming shut, creaking open slowly, played tightly closed, dropped onto concrete'],
            ['Затухание', 'very fast decay, zero ring, long reverb tail'],
            ['Место', 'in a stone hallway, outdoors, in a dead room, underwater'],
            ['Расстояние и движение', 'close-up, distant, muffled, passing from left to right, approaching then fading away'],
            ['Порядок событий', 'metal hit, then glass break, then wood crack'],
            ['Запись и обработка', 'vintage ribbon mic, natural recording, a touch of analog distortion'],
          ],
        },
        {
          id: 'tags', title: 'Служебные теги', intro: 'Они необязательны, но авторы советуют их: результат выходит осмысленнее. Тег TrackType форма добавляет сама, если вы его не написали (настройка «Добавлять служебные теги»).', head: ['Тег', 'Зачем'], code: 'first',
          rows: [
            ['TrackType: Music, VocalType: Instrumental', 'Целый трек без голоса.'],
            ['TrackType: Instrument', 'Один инструмент или отдельная партия. Ставьте в начало.'],
            ['TrackType: SFX', 'Звук или сэмпл.'],
            ['Genre: Funk, Genre: Jazz', 'Жанр. Можно несколько, даже далёких друг от друга.'],
            ['Instruments: Guitar, Bass, Piano', 'Состав.'],
            ['Format: Duo', 'Несколько инструментов вместе, например дуэт.'],
          ],
        },
        {
          id: 'length', title: 'Какую длину выбрать', intro: 'Длину задавайте полем, а не словами. Лучше получается, когда она подходит описанному: удару двери минута не нужна. Модель Medium делает до 6:20, малые модели до 2:00.', head: ['Что делаете', 'Длина'],
          rows: [
            ['Удар, щелчок', '1–3 с'],
            ['Действие: шаги, дверь', '3–6 с'],
            ['Фон: дождь, улица', '6–15 с и дольше'],
            ['Петля', '6–20 с'],
            ['Партия одного инструмента', '20–180 с'],
          ],
        },
        {
          id: 'rules', title: 'Как писать', tone: 'tips',
          items: [
            'Только по-английски: другие языки модель понимает хуже. Можно описать идею по-русски в окне «Написать с помощником», английское описание он составит сам.',
            'Главное ставьте в начало. Модель читает 256 токенов, это около 150 слов, а остальное молча отбрасывает.',
            'К инструменту добавляйте, как он звучит и как записан: «delicate finger picking, cavernous reverb» вместо просто «guitar».',
            'Описывайте то, что хотите услышать. Поле «Чего избегать» действует, только если «Следование описанию» не равно 1.',
            'Темп пишите числом, но проверяйте на слух: точности авторы не обещают. О тональности они не говорят ничего.',
            'Слова singer, vocals и строки песни не помогут: выйдет разве что неразборчивое подобие голоса.',
            'Бесшовную петлю модель не гарантирует: стык, возможно, придётся подрезать.',
          ],
        },
        {
          id: 'examples', title: 'Примеры',
          examples: [
            { label: 'музыка', text: 'House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM' },
            { label: 'музыка', text: 'A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM' },
            { label: 'партия', text: 'TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking.' },
            { label: 'партия', text: 'TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track.' },
            { label: 'звук', text: 'A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay.' },
            { label: 'звук', text: 'Wooden door creaking open slowly in an old house, echoing interior, eerie tone.' },
            { label: 'фон', text: 'Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience.' },
          ],
        },
      ],
    },
  },
}
