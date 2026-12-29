// Arabic (Modern Standard), machine-translated for the RTL test. Only the core interface is here; every key that is
// missing falls back to English (see fallbackLocale in ../i18n).

import part1 from './ar/part1'
import part2 from './ar/part2'
import part3 from './ar/part3'
import part4 from './ar/part4'
import part5 from './ar/part5'
import part6 from './ar/part6'
import part7 from './ar/part7'
import part8 from './ar/part8'
import part9 from './ar/part9'
import part10 from './ar/part10'
import part11 from './ar/part11'
import part12 from './ar/part12'
import part13 from './ar/part13'
import part14 from './ar/part14'
import part15 from './ar/part15'
import part16 from './ar/part16'
import part17 from './ar/part17'
import part18 from './ar/part18'
import part19 from './ar/part19'
import part20 from './ar/part20'
import part21 from './ar/part21'
import part22 from './ar/part22'
import part23 from './ar/part23'
import part24 from './ar/part24'
import part25 from './ar/part25'
import part26 from './ar/part26'
import part27 from './ar/part27'
import part28 from './ar/part28'
import part29 from './ar/part29'
import { mergeParts } from './mergeParts'

const base = {
  common: {
    help: 'مساعدة',
    helpPickExample: 'انقر على مثال لوضعه في الحقل.',
    save: 'حفظ',
    undo: 'تراجع',
    redo: 'إعادة',
    download: 'تنزيل',
    delete: 'حذف',
    cancel: 'إلغاء',
    rename: 'إعادة تسمية',
    reset: 'إعادة ضبط',
    close: 'إغلاق',
    loading: 'جارٍ التحميل…',
    secondsUnit: 'ث',
  },
  header: {
    models: 'النماذج والإعدادات',
    editor: 'المحرّر',
    idea: 'من فكرة',
    engines: 'المحرّكات',
    desc: {
      idea: 'المساعد يكتب الوصف',
      ace: 'أغانٍ وأغلفة وإعادة مزج',
      yue: 'أغانٍ كاملة بأصوات غنائية',
      sa3: 'موسيقى بلا غناء وأصوات ومقاطع',
      lora: 'تدريب أسلوب على مقاطعك الخاصة',
      editor: 'المزج والتوزيع',
    },
    navLabel: 'الأقسام',
    engineTitle: '{model}: {desc}. الحالة: {status}',
    engineStart: 'انقر لفتح الصفحة وتشغيل النموذج على وحدة المعالجة الرسومية (سيتوقف النموذج العامل حاليًا).',
    language: 'لغة الواجهة',
    tagline: 'صُنع بالذكاء الاصطناعي. صُنع بيدك.',
    help: 'كيف يعمل',
    helpTitle: 'ما هذا وكيف يعمل',
  },
  artistDialog: {
    title: 'اسم الفنان',
    label: 'من هو فنان مقاطعك؟',
    placeholder: 'اسمك أو لقبك',
    hint: 'يُسأل مرة واحدة. يُضاف الاسم إلى وسوم كل مقطع تنزّله ويُحفظ على هذا الحاسوب. يمكنك تغييره من التذييل.',
    save: 'حفظ',
    skip: 'ليس الآن',
  },
  footer: {
    author: 'نيكولاي تشيركاشين',
    local: 'التوليد يعمل على هذا الحاسوب',
    localHint: 'المقاطع تُنتَج بنماذج تعمل محليًا وليس عبر خدمة سحابية.',
    licenses: 'النماذج والتراخيص',
    licensesIntro: 'Remiqora منسّق: الموسيقى تصنعها نماذج من جهات خارجية تُنزَّل بشكل منفصل. لكل نموذج ترخيصه، والمقطع المولَّد يخضع لترخيص النموذج الذي أنتجه لا لترخيص Remiqora.',
    remiqoraNote: 'التطبيق نفسه (الواجهة والمنسّق). لا يقول شيئًا عن المقاطع التي تولّدها.',
    aceNote: 'الشيفرة والأوزان بترخيص MIT. تحقّق من شروط النموذج الحالية قبل نشر أي مقطع.',
    yueNote: 'الأوزان بترخيص CC BY-NC 4.0 مع إذن للمبدعين الأفراد: يجوز لمن يعمل بصفته الشخصية نشر أغانيه وبيعها وتحقيق الدخل منها، بما في ذلك العمل للعملاء؛ وتحتاج الشركة إلى ترخيص من مؤلفي YuE2. لا يجوز بيع الأوزان نفسها. والمقطوعات بلا غناء التي تُصنع بالمحوّل الاختياري للاستخدام غير التجاري فقط.',
    audiocppNote: 'يشغّل YuE2 وSheetSage2 وMuScriptor (استخراج اللحن وMIDI).',
    demucsNote: 'فصل المسارات (Stems). الشيفرة بترخيص MIT؛ ويقول مؤلفها إن ترخيص الأوزان المدرَّبة غير واضح.',
    ffmpegNote: 'نسخ ثابتة ينزّلها تطبيق سطح المكتب عند أول تشغيل.',
    responsibility: 'أنت المسؤول عمّا تنشره وعن التحقق من ترخيص النموذج الذي أنتجه.',
    artist: 'الفنان',
    artistUnset: 'غير محدد',
    artistEdit: 'تغيير اسم الفنان',
  },
  modelStatus: {
    stopped: 'متوقف',
    starting: 'جارٍ التشغيل…',
    running: 'يعمل',
    stopping: 'جارٍ الإيقاف…',
    error: 'خطأ',
  },
  offlineBanner: {
    starting: 'جارٍ تشغيل {model}… قد يستغرق ذلك بضع دقائق (تحميل النموذج في ذاكرة وحدة المعالجة الرسومية).',
    stopping: 'جارٍ إيقاف {model}…',
    notRunning: '{model} غير مشغَّل حاليًا.',
    start: 'تشغيل {model}',
  },
  jobStatus: {
    queued: 'في الانتظار',
    running: 'قيد التوليد',
    done: 'تم',
    failed: 'فشل',
    cancelled: 'أُلغي',
  },
  filterSort: {
    from: 'من تاريخ',
    to: 'إلى تاريخ',
    newest: 'الأحدث أولًا',
    oldest: 'الأقدم أولًا',
    today: 'اليوم',
    days7: '7 أيام',
    days30: '30 يومًا',
    all: 'الكل',
    shownOf: 'عرض {shown} من {total}',
    total: 'الإجمالي: {total}',
    reset: 'إعادة ضبط',
  },
  pagination: {
    label: 'ترقيم الصفحات',
    range: '{from}-{to} من {total}',
    prev: 'الصفحة السابقة',
    next: 'الصفحة التالية',
    page: 'الصفحة {n}',
    perPage: 'لكل صفحة',
  },
  tagInput: {
    clearAllTitle: 'مسح كل الوسوم',
    clearAll: 'مسح',
  },
  trackCard: {
    downloadTagged: 'تنزيل مع الوسوم',
    moreActions: 'مزيد من الإجراءات',
    expand: 'إظهار التفاصيل',
    collapse: 'إخفاء التفاصيل',
    reuse: 'استخدام هذه الإعدادات مرة أخرى',
    deleteTrack: 'حذف المقطع',
    deleteShort: 'حذف؟',
    confirmDelete: 'انقر مرة أخرى للحذف',
    variant: 'النسخة {n}',
    downloadVariant: 'تنزيل النسخة {n}',
    seed: 'البذرة',
    generation: 'التوليد',
    file: 'الملف',
    model: 'النموذج',
    secondsShort: 'ث',
  },
  trackDetails: {
    style: 'الأسلوب',
    lyrics: 'الكلمات',
    copy: 'نسخ',
    copied: 'تم النسخ',
  },
  aceJob: {
    noDescription: '(بلا وصف)',
    defaultModel: 'النموذج الافتراضي',
    cancel: 'إلغاء',
    delete: 'حذف',
    queued: 'في الانتظار…',
    generating: 'قيد التوليد…',
    cancelled: 'أُلغي',
    download: 'تنزيل',
    copied: '✓ تم النسخ!',
    copyParams: '⎘ نسخ المعاملات إلى النموذج',
    hideDetails: 'إخفاء النص/المعاملات',
    showDetails: 'إظهار النص/المعاملات',
    style: 'الأسلوب:',
    lyrics: 'الكلمات:',
  },
  home: {
    idea: { title: 'من فكرة', text: 'صِف أغنية بالكلمات؛ ويكتب نموذج محلي وصف المحرّك.', go: 'ابدأ' },
    title: 'اختر نموذجًا',
    subtitle: 'اختيار نموذج يشغّله تلقائيًا ويوقف النموذج العامل.',
    descAceStep: 'توليد الموسيقى من النص والأسلوب، أو إعادة مزج/غلاف لمقطع مرجعي.',
    descYue2: 'توليد الموسيقى بتخطيط لحني رمزي (ABC) واستخراج اللحن من الصوت.',
    descStableAudio: 'موسيقى بلا غناء ومؤثرات صوتية في ثوانٍ؛ يملأ الصوت ويكمله ويعيد صنعه في المحرّر.',
    open: 'فتح',
    start: 'تشغيل',
    recentTracks: 'أحدث المقاطع',
    noTracks: 'لا توجد مقاطع بعد: اختر نموذجًا واصنع أول مقطع.',
    recentProjects: 'أحدث مشاريع DAW',
    allProjects: 'كل المشاريع',
  },
  aceGen: {
    submit: 'إنشاء موسيقى',
    submitting: 'جارٍ الإرسال…',
    enterDescription: 'أدخل وصفًا للمقطع.',
    enterStyle: 'حدّد الأسلوب/النوع.',
    presetPlaceholder: 'إعداد مسبق…',
    addPreset: '+ إعداد مسبق',
    savePresetTitle: 'حفظ المعاملات الحالية كإعداد مسبق',
    deletePresetTitle: 'حذف الإعداد المسبق المحدد',
    presetNamePlaceholder: 'اسم الإعداد المسبق',
    save: 'حفظ',
    cancel: 'إلغاء',
    modeSimple: 'بسيط',
    modeCustom: 'مخصص',
    simpleLabel: 'صِف الموسيقى التي تريدها',
    simplePlaceholder: 'مثال: سينث ويف أجواؤه حالمة بصوت أنثوي عن مدينة في الليل',
    styleLabel: 'الأسلوب / النوع',
    stylePlaceholder: 'synthwave, female vocal, melancholic, 80s',
    instrumental: 'موسيقى بلا غناء (بدون كلمات)',
    lyricsLabel: 'الكلمات',
    refAudio: 'مقطع مرجعي / إعادة مزج',
    repaintStart: 'البداية (ث)',
    repaintEnd: 'النهاية (ث)',
    trackPart: 'الجزء',
    trackPartsToAdd: 'الأجزاء المراد إضافتها',
    duration: 'المدة: {value}',
    variantCount: 'عدد النسخ',
    advancedSettings: 'إعدادات متقدمة',
    advancedWhatMeans: 'ماذا تعني هذه المعاملات؟',
    format: 'الصيغة',
    bpm: 'BPM',
    bpmPlaceholder: 'تلقائي',
    keyScale: 'المقام',
    keyScalePlaceholder: 'دو كبير',
    timeSignature: 'الميزان',
    timeSignatureAuto: 'تلقائي',
    vocalLanguage: 'لغة الغناء',
    vocalLanguageAuto: 'تلقائي (من الكلمات)',
    inferenceSteps: 'خطوات الاستدلال',
    inferenceStepsTurbo: '8 (الافتراضي)',
    inferenceStepsNormal: '32 (الافتراضي)',
    guidanceScale: 'مقياس التوجيه',
    guidanceUnused: 'غير مستخدم في Turbo',
    guidanceDefault: '7.0 (الافتراضي)',
    seed: 'البذرة',
    seedPlaceholder: 'عشوائي',
    model: 'النموذج',
    lora: 'LoRA',
    noLora: 'بدون LoRA',
    loraStrength: 'قوة LoRA: {value}',
    loraNamePlaceholder: 'الاسم',
    loraPathPlaceholder: 'مسار المحوّل',
    removeLora: 'إزالة',
    taskTypes: {
      cover: 'غلاف',
      repaint: 'إعادة رسم مقطع',
      extract: 'استخراج جزء',
      lego: 'إضافة جزء',
      complete: 'إكمال المقطوعة',
    },
  },
}

export default mergeParts(base, part1, part2, part3, part4, part5, part6, part7, part8, part9, part10, part11, part12, part13, part14, part15, part16, part17, part18, part19, part20, part21, part22, part23, part24, part25, part26, part27, part28, part29)