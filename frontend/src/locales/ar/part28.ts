// Machine-translated (ar). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "آلة",
      "drums": "طبول",
      "loop": "لوب",
      "melody": "لحن",
      "chords": "أكوردات",
      "channel": "القناة {n}",
      "list": "المسارات",
      "add": "إضافة مسار",
      "full": "الحد الأقصى اثنا عشر مسارًا.",
      "instrumentHint": "نوتات تُعزف بصوت",
      "drumsHint": "ضربات على شبكة، من طقم",
      "loopHint": "لوب من المكتبة على عدد من الموازير",
      "rename": "اسم المسار",
      "renameTip": "انقر مرتين لإعادة التسمية",
      "removed": "حُذف المسار «{name}». Ctrl+Z يعيده.",
      "mute": "كتم",
      "solo": "Solo",
      "delete": "حذف المسار",
      "deleteNamed": "حذف المسار {name}",
      "volumeOf": "مستوى صوت {name}"
    },
    "roll": {
      "label": "البيانو رول",
      "rulerTip": "انقر لنقل مؤشر التشغيل. اسحب مع Shift لتحديد الموازير المكرَّرة.",
      "keysTip": "انقر على مفتاح لتسمعه",
      "velocity": "الشدة",
      "velTip": "اسحب لأعلى أو لأسفل فوق النوتات لضبط قوة عزفها",
      "tool": "الأداة",
      "draw": "رسم",
      "drawTip": "ارسم النوتات: انقر، أو اسحب لتحديد الطول (النقر بالزر الأيمن يحذف)",
      "select": "تحديد",
      "selectTip": "حدّد النوتات: انقر، أو انقر مع Shift، أو اسحب إطارًا",
      "grid": "الشبكة",
      "triplet": "ثلاثي {n}",
      "ghosts": "المسارات الأخرى",
      "ghostsTip": "إظهار نوتات مسارات الآلات الأخرى بشكل خافت",
      "zoomIn": "تكبير",
      "zoomOut": "تصغير"
    },
    "drums": {
      "label": "شبكة الطبول",
      "bar": "المازورة",
      "repeat": "تكرار هذا المازورة حتى النهاية",
      "copyTo": "نسخ إلى المازورة",
      "copy": "نسخ",
      "clearBar": "مسح هذا المازورة",
      "padTip": "انقر لتسمع هذا الباد"
    },
    "pads": {
      "kick": "Kick",
      "snare": "Snare",
      "closedHat": "Hi-hat مغلق",
      "openHat": "Hi-hat مفتوح",
      "clap": "Clap",
      "lowTom": "Tom منخفض",
      "rim": "Rim",
      "crash": "Crash"
    },
    "synth": {
      "piano": "بيانو",
      "softKeys": "مفاتيح ناعمة",
      "analogBass": "باص أنالوغ",
      "squareLead": "ليد مربّع",
      "warmPad": "Pad دافئ",
      "kit": "طقم مدمج"
    },
    "sound": {
      "builtInHead": "مدمج",
      "fromClip": "من كليب",
      "fromSource": "من {name}",
      "title": "صوت المسار",
      "kitTitle": "طقم الطبول",
      "untitled": "صوت بلا اسم",
      "range": "{from}–{to}، {n} نوتة | {from}–{to}، {n} نوتات",
      "pads": "{n} ضربات",
      "oneShot": "صوت واحد",
      "oneShotAt": "صوت واحد، يُسمع كـ {note}",
      "loading": "جارٍ تحميل الصوت…",
      "loadFailed": "تعذّر تحميل هذا الصوت.",
      "library": "أصواتك",
      "libraryFailed": "تعذّر تحميل المكتبة.",
      "delete": "حذف {name}",
      "deleteTip": "نقل إلى سلة المحذوفات",
      "deleteConfirm": "هل تريد نقل «{name}» إلى سلة المحذوفات؟ يمكنك استعادته من سلة محذوفات المكتبة.",
      "deleteFailed": "تعذّر الحذف: {error}",
      "extend": "إضافة نوتة ناقصة {n} | إضافة {n} نوتات ناقصة",
      "clean": "نقي: {range}",
      "stretched": "ممدود: {range}",
      "trackNotes": "نوتات المسار: {range}",
      "extendNoGain": "لا يعطي هذا الصوت نوتات أخرى في هذا الاتجاه، لذا يبقى النطاق كما هو.",
      "describe": "وصف الصوت",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "إنشاء",
      "ideas": "أفكار",
      "variantOf": "النسخة {n} من {total}…",
      "noteOf": "النوتة {n} من {total}…",
      "hitOf": "الضربة {n} من {total}…",
      "saving": "جارٍ الحفظ في المكتبة…",
      "cancelled": "تم الإيقاف.",
      "pick": "استمع إلى النسخ واحتفظ بواحدة.",
      "variant": "النسخة {n}",
      "close": "إغلاق",
      "needWords": "صِف الصوت أولًا.",
      "noResults": "لم يُرجع Stable Audio شيئًا. حاول مرة أخرى.",
      "unclearWords": "هذا الوصف لا يعطي نوتات واضحة. جرّب وصفًا أبسط، مثل «بيانو ناعم» أو «Pad وتريات».",
      "engine": {
        "stopped": "صنع صوت يحتاج إلى Stable Audio. الأصوات المصنوعة سابقًا تعمل بدونه.",
        "starting": "Stable Audio قيد التشغيل. حاول مرة أخرى بعد قليل.",
        "notInstalled": "Stable Audio غير مثبّت، لذا لا يمكن صنع أصوات جديدة هنا.",
        "noModel": "صنع النوتات يحتاج إلى نموذج «medium» من Stable Audio، وهو غير منزّل."
      },
      "engineStarting": "جارٍ تشغيل Stable Audio…",
      "unloads": "سيؤدي هذا إلى إلغاء تحميل {engine}.",
      "modelsPage": "فتح النماذج",
      "varyTitle": "صنع صوت مشابه",
      "vary": {
        "brighter": "أكثر سطوعًا",
        "softer": "أنعم",
        "shorter": "أقصر",
        "darker": "أكثر عتمة"
      },
      "varyName": {
        "brighter": "أكثر سطوعًا",
        "softer": "أنعم",
        "shorter": "أقصر",
        "darker": "أكثر عتمة"
      },
      "usedFor": {
        "piano": "للأكوردات والألحان",
        "softKeys": "طبقة ناعمة تحت الصوت",
        "analogBass": "للباص: يمسك الطبقة المنخفضة والإيقاع",
        "squareLead": "للحن ساطع فوق البقية",
        "warmPad": "أكوردات طويلة في الخلفية",
        "kit": "Kick وSnare وHi-hat وCrash لأي إيقاع"
      },
      "usedShort": {
        "piano": "الأكوردات والألحان",
        "softKeys": "تحت الصوت",
        "analogBass": "الطبقة المنخفضة والإيقاع",
        "squareLead": "لحن ساطع",
        "warmPad": "أكوردات طويلة",
        "kit": "لأي إيقاع"
      },
      "hearOwn": "اسمعه على نوتاتك",
      "hear": "استمع",
      "hearStop": "إيقاف",
      "own": "اصنع صوتك الخاص",
      "ownShort": "اصنع صوتك",
      "ownKit": "اصنع طقمك الخاص",
      "backToList": "العودة إلى الصوت المختار",
      "ideasHint": "الوصف القصير والبسيط أفضل: الآلة وطابعها.",
      "idea": {
        "epiano": "بيانو كهربائي",
        "strings": "آلات وترية",
        "flute": "ناي",
        "guitar": "غيتار",
        "bells": "أجراس",
        "choir": "جوقة",
        "acoustic": "أكوستيك",
        "tr808": "808",
        "lofi": "لو-فاي",
        "techno": "تكنو",
        "brushes": "فُرَش",
        "metal": "معدن"
      },
      "variantsResult": "تحصل على ثلاث نسخ من نوتة واحدة وتحتفظ بما يعجبك.",
      "kitResult": "تحصل على ثماني ضربات: Kick وSnare وHi-hat مرتين وClap وTom وRim وCrash.",
      "variantsReady": "النسخ جاهزة، اختر واحدة",
      "keep": "الاحتفاظ بالنسخة {n}",
      "keepHint": "تصبح نوتات للمسار كله.",
      "threeMore": "ثلاث أخرى",
      "rewrite": "تغيير الوصف",
      "canClose": "يمكنك إغلاق هذه القائمة: العمل مستمر.",
      "startsFirst": "يبدأ Stable Audio أولًا.",
      "startsInstead": "يبدأ Stable Audio ويتوقف {engine}."
    },
    "shape": {
      "title": "التشكيل",
      "reset": "إعادة ضبط",
      "wave": "شكل الموجة",
      "waves": {
        "sine": "جيبية",
        "triangle": "مثلثة",
        "sawtooth": "منشارية",
        "square": "مربعة"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Tri",
        "sawtooth": "Saw",
        "square": "Sq"
      },
      "detune": "إزاحة النغمة",
      "cents": "{n} ct",
      "centsTip": "السنتات: أجزاء من مئة من نصف النغمة",
      "attack": "البدء",
      "release": "ذيل النوتة",
      "releaseTip": "كم تستمر النوتة بالصدور بعد رفع اليد عنها",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "إمساك النوتات الطويلة",
      "holdHint": "يكرّر الجزء الثابت من العينة تحت نوتة أطول من العينة. قد تظهر نقرات في بعض الأصوات.",
      "holdSome": "يمكن إمساك بعض النوتات فقط: الباقي يتلاشى كما سُجّل.",
      "holdNone": "لم يُعثر في هذا الصوت على جزء ثابت يمكن إمساكه.",
      "tone": "اللون الصوتي",
      "open": "مفتوح",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "الرنين",
      "echo": "صدى",
      "echoTime": "زمن الصدى",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "المساحة",
      "octave": "الأوكتاف",
      "octaveDown": "أوكتاف أخفض",
      "octaveUp": "أوكتاف أعلى",
      "fine": "ضبط دقيق",
      "glide": "الانزلاق",
      "off": "متوقف"
    },
    "top": {
      "title": "عنوان المشروع",
      "toStart": "العودة إلى البداية",
      "play": "تشغيل",
      "stop": "إيقاف",
      "loop": "تكرار الموازير",
      "loopFrom": "أول مازورة مكرَّر",
      "loopTo": "آخر مازورة مكرَّر",
      "metronome": "المترونوم",
      "tempo": "الإيقاع",
      "meter": "الميزان",
      "key": "المقام",
      "minor": "{tonic} صغير",
      "major": "{tonic} كبير",
      "bars": "الطول بالموازير",
      "barsUnit": "موازير",
      "undo": "تراجع",
      "redo": "إعادة",
      "master": "مستوى الماستر",
      "meterLabel": "مستوى الماستر",
      "meterTip": "مستوى الماستر. الأحمر: بلغت قمة الحد الأقصى (والمسار المحفوظ يبقى دونه). انقر للمسح."
    },
    "project": {
      "notesEmpty": "لا توجد نوتات في «النوتات» بعد.",
      "midiEmpty": "لا توجد نوتات في ملف MIDI هذا.",
      "midiFailed": "تعذّرت قراءة ملف MIDI: {error}"
    },
    "panel": {
      "label": "صوت المسار",
      "sound": "الصوت",
      "working": "جارٍ صنع الصوت. يمكنك متابعة العمل في هذه الأثناء.",
      "volume": "مستوى الصوت",
      "db": "{n} dB",
      "pan": "البانوراما",
      "centre": "المركز",
      "pads": "Pads",
      "playPad": "تشغيل {name}",
      "padVolume": "مستوى صوت {name}",
      "remake": "صنع هذه الضربة مرة أخرى",
      "remakeNamed": "صنع {name} مرة أخرى",
      "loopHint": "يُشغَّل اللوب بإيقاع المشروع على الموازير التي تحددها؛ اسحب طرفيه في المسار."
    },
    "comforts": {
      "tools": "أدوات النوتات",
      "chord": "أكورد",
      "chordTip": "بناء أكورد على كل نوتة محددة، من مقام الأغنية",
      "triad": "ثلاثي",
      "seventh": "أكورد سابع",
      "inKey": "من المقام {key}",
      "arp": "أربيجيو",
      "arpTip": "يعزف الأكورد المحدد نوتة بعد نوتة، بخطوة الشبكة",
      "arpHint": "النوتات التي تبدأ معًا تُعزف واحدة تلو الأخرى، مرارًا، حتى ينتهي الأكورد.",
      "arpUp": "صعودًا",
      "arpDown": "هبوطًا",
      "arpUpDown": "صعودًا وهبوطًا",
      "humanize": "أنسنة",
      "humanizeTip": "يُرخي التوقيت والشدة قليلًا (كل النوتات إذا لم يُحدد شيء)",
      "quantize": "محاذاة",
      "quantizeTip": "ينقل بدايات النوتات إلى الشبكة (كل النوتات إذا لم يُحدد شيء)",
      "selectFirst": "حدّد بعض النوتات أولًا.",
      "more": "المقام ولوحات المفاتيح",
      "key": "المقام",
      "keyTonic": "نوتة المقام",
      "keyMode": "المقام",
      "auto": "تلقائي ({key})",
      "modes": {
        "major": "كبير",
        "minor": "صغير",
        "dorian": "دوري",
        "phrygian": "فريجي",
        "lydian": "ليدي",
        "mixolydian": "ميكسوليدي",
        "locrian": "لوكري"
      },
      "keepInKey": "إبقاء النوتات في المقام",
      "playKeyboard": "العزف من لوحة المفاتيح",
      "keyboardHint": "المفاتيح A S D F G H J K هي المفاتيح البيضاء، وW E T Y U السوداء، وZ وX أوكتاف أخفض وأعلى. انقر على الرول أولًا.",
      "keyboardPadsHint": "المفاتيح A S D F G H J K تعزف الـ Pads الثمانية. انقر على الشبكة أولًا.",
      "octaveTip": "تعزف لوحة مفاتيح الكمبيوتر من هنا (Z وX تغيّران الأوكتاف)",
      "pads": "pads",
      "midi": "لوحة مفاتيح MIDI",
      "midiOn": "لوحة مفاتيح MIDI: {name}",
      "midiAsking": "جارٍ طلب الإذن من المتصفح…",
      "midiNone": "لا توجد لوحة مفاتيح MIDI متصلة. وصّل واحدة: يُعثر عليها تلقائيًا.",
      "midiDenied": "لم يُسمح للمتصفح باستخدام أجهزة MIDI. اسمح بذلك في إعدادات الموقع ثم شغّل هذا الخيار مرة أخرى.",
      "midiUnsupported": "هذا المتصفح لا يدعم لوحات مفاتيح MIDI. Chrome وEdge يدعمانها.",
      "record": "تسجيل",
      "stop": "إيقاف",
      "recordTip": "مازورة من النقرات، ثم تُشغَّل الأغنية وما تعزفه يُكتب في هذا الكليب عند مؤشر التشغيل",
      "recordNeedsInput": "فعّل «العزف من لوحة المفاتيح» أو لوحة مفاتيح MIDI (⋯) للتسجيل",
      "click": "نقرة",
      "clickTip": "المترونوم: نقرة عند كل نبضة أثناء التشغيل (ولا يُضاف أبدًا إلى التصدير)"
    },
    "editor": {
      "rollTitle": "البيانو رول",
      "clipBars": "{n} مازورة | {n} موازير",
      "rollEmpty": "انقر مرتين على كليب نوتات لتعديله هنا، أو انقر مرتين على مكان فارغ في مسار آلة أو طبول لإنشاء واحد.",
      "ghostsTip": "إظهار نوتات مسارات الآلات الأخرى في هذا الوقت بشكل خافت",
      "bars": "الموازير",
      "barsTip": "طول الكليب؛ والنوتة المرسومة بعد نهايته تجعله أطول",
      "barsLess": "أقصر بمازورة",
      "barsMore": "أطول بمازورة",
      "soundMissing": "الصوت مفقود",
      "soundMissingHint": "المسار الذي جاء منه هذا الصوت لم يعد موجودًا. يُشغَّل صوت مدمج بدلًا منه؛ اختر صوتًا آخر.",
      "addBeat": "إيقاع",
      "addBeatTip": "إيقاع من 4 موازير عند مؤشر التشغيل (أو انقر مرتين في أي مكان من المسار)",
      "addNotes": "نوتات",
      "addNotesTip": "كليب نوتات من 4 موازير عند مؤشر التشغيل (أو انقر مرتين في أي مكان من المسار)",
      "noAudioHere": "مسار الآلة أو الطبول يحمل نوتات لا ملفات صوتية. أفلت الملف على مسار صوتي.",
      "moveRoll": "انقل البيانو رول: اسحب، أو انقر لفتح قائمة",
      "freeze": {
        "action": "تجميد إلى صوت",
        "clipAction": "تجميد المسار إلى صوت",
        "tip": "يعزف النوتات كملف صوتي واحد لتخفيف الحمل عن حاسوبك. النوتات محفوظة: «إلغاء التجميد» يعيدها.",
        "badge": "مجمَّد",
        "unfreeze": "إلغاء التجميد",
        "unfreezeTrack": "إلغاء تجميد المسار",
        "unfreezeTip": "تعود النوتات مكان الصوت (وتنتقل معه إن نقلته)",
        "running": "جارٍ التجميد إلى صوت…",
        "failedShort": "تعذّر التجميد",
        "failed": "تعذّر تجميد المسار: {error}. لم يتغير شيء.",
        "empty": "لا توجد نوتات لتجميدها في هذا المسار.",
        "soundMissing": "صوت هذا المسار مفقود: اختر صوتًا آخر قبل التجميد.",
        "changed": "عُدّل المسار أثناء تجميده",
        "clipLabel": "{name} (مجمَّد)"
      },
      "fromAudio": {
        "hint": "يستخدم النطاق المكرَّر إن كان على هذا الكليب، وإلا فالكليب كله.",
        "scope": "المأخوذ من: {what}.",
        "scopeClip": "الكليب كله، {len}",
        "scopeBar": "التكرار، المازورة {n}",
        "scopeBars": "التكرار، الموازير {a}–{b}",
        "markBar": "تعليم المازورة عند مؤشر التشغيل",
        "markBarHint": "يمتد التكرار على هذا المازورة؛ وعندها يأخذ التقطيع هذا المازورة وحده",
        "noAudio": "لم يُحمَّل صوت هذا الكليب، لذا لا يمكن صنع صوت منه.",
        "instrument": "صنع آلة منه",
        "instrumentHint": "صوت واحد يُعزف على أي نوتة، على مسار جديد أدناه",
        "onNewLane": "على مسار جديد أدناه",
        "onLane": "على المسار «{name}»",
        "pad": "صنع Pad طبول منه",
        "padHint": "يضعه على Pad واحد من الطقم؛ وتبقى بقية الـ Pads",
        "padLane": "مسار طبول",
        "newLane": "مسار جديد",
        "padN": "Pad {n}: {name}",
        "slice": "تقطيع إلى أجزاء",
        "sliceHint": "حتى 8 أجزاء تصبح طقمًا، وأكثر من ذلك Slicer؛ يعيد كليب عزفها ويُكتم هذا الكليب للمقارنة",
        "byHits": "حسب الضربات",
        "byGrid": "حسب الشبكة",
        "step": "الخطوة",
        "steps": {
          "beat": "نبضة",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "جارٍ صنع الصوت وحفظه في أصواتك…",
        "failed": "تعذّر صنع الصوت: {error}",
        "noHits": "لم يُعثر على ضربات فيه. جرّب «حسب الشبكة».",
        "instrumentName": "{name} (صوت)",
        "kitName": "{name} + Pad",
        "padLaneName": "{name} (Pad)",
        "slicesName": "{name} (أجزاء)",
        "slicePad": "الجزء {n}",
        "instrumentDone": "صُنع صوت عند {note} على مسار جديد أدناه. ارسم نوتات لعزفه.",
        "unclear": "النوتة غير واضحة: تُعزف كـ C4.",
        "padDone": "وُضع على الـ Pad «{pad}» في المسار «{lane}»",
        "padDoneNew": "وُضع على الـ Pad «{pad}» في مسار طبول جديد أدناه",
        "slicedKit": "قُطّع إلى {n} Pad على مسار طبول جديد أدناه؛ والكليب الأصلي مكتوم. | قُطّع إلى {n} Pads على مسار طبول جديد أدناه؛ والكليب الأصلي مكتوم.",
        "slicedSlicer": "قُطّع إلى {n} جزء على مسار آلة جديد أدناه (نوتة لكل جزء، من C2)؛ والكليب الأصلي مكتوم. | قُطّع إلى {n} أجزاء على مسار آلة جديد أدناه (نوتة لكل جزء، من C2)؛ والكليب الأصلي مكتوم.",
        "sliceCut": "بقي أول {n} جزء فقط. | بقيت أول {n} أجزاء فقط."
      },
      "audioNotes": {
        "menu": "نوتات من هذا الصوت",
        "fromStem": "من Stem ‏{stem}، إلى مسار جديد أدناه",
        "fromMix": "من الأغنية كلها. قسّمها إلى Stems أولًا للحصول على نوتات أفضل.",
        "accurate": "دقيق (على بطاقة الرسوميات، ويشغّل YuE2)",
        "accurateHint": "يكتب MuScriptor النوتات. يوقف المحرك الذي يعمل الآن ويشغّل YuE2.",
        "quick": "سريع (صوت واحد، في المتصفح)",
        "quickHint": "يسمع الوضع السريع نوتة واحدة في كل مرة: تخرج الأكوردات والطبول خاطئة.",
        "quickDrums": "سريع (ضربات، في المتصفح)",
        "quickDrumsHint": "يجد الضربات ويصنّفها تقريبًا إلى Kick وSnare وHi-hat.",
        "splitFirst": "قسّم إلى Stems أولًا",
        "splitFirstHint": "نوتات أفضل: كل Stem يحمل آلة واحدة",
        "noYue": "النوتات الدقيقة تحتاج إلى YuE2، وهو غير مثبّت.",
        "noTrack": "هذا الكليب ليس مقطعًا من المكتبة، لذا لا يقرأه إلا الوضع السريع.",
        "noAudio": "لم يُحمَّل صوت هذا الكليب بعد.",
        "listening": "جارٍ الاستماع إلى النوتات… {pct}%",
        "starting": "جارٍ تشغيل YuE2 من أجل MuScriptor… (يستغرق وقتًا في المرة الأولى)",
        "queued": "بانتظار بطاقة الرسوميات…",
        "running": "يكتب MuScriptor النوتات…",
        "reading": "جارٍ قراءة النوتات…",
        "busy": "بطاقة الرسوميات مشغولة: تُصنع نسخة، أو تُكتب نوتات من أغنية. حاول مرة أخرى عند انتهائها.",
        "startFailed": "لم يبدأ YuE2، لذا لم تُكتب نوتات.",
        "failed": "تعذّرت كتابة نوتات من هذا الصوت: {error}",
        "none": "لم تُسمع نوتات في هذا الكليب.",
        "done": "أُضيفت {n} نوتة على مسار جديد أدناه. | أُضيفت {n} نوتات على مسار جديد أدناه.",
        "doneDrums": "أُضيفت {n} ضربة على مسار طبول جديد أدناه. | أُضيفت {n} ضربات على مسار طبول جديد أدناه.",
        "snapped": "ضُبطت على الشبكة لأن «محاذاة» مفعّلة.",
        "cancel": "إلغاء",
        "cancelled": "تم الإيقاف: لم تُضف أي نوتة.",
        "laneName": "{name} (نوتات)",
        "drumLaneName": "{name} (ضربات)"
      },
      "writePart": {
        "title": "كتابة مقطع",
        "open": "كتابة مقطع",
        "openTip": "اكتب مقطعًا على هذا المسار: من الأكوردات، أو إيقاع، أو بمساعدة المساعد",
        "where": "على «{name}» من المازورة {bar}",
        "ready": "فورًا، بدون نموذج",
        "bass": "باص من الأكوردات",
        "bassStyles": {
          "roots": "الجذور",
          "octaves": "الأوكتافات",
          "walk": "Walking"
        },
        "drums": {
          "house": "طبول: هاوس",
          "rock": "طبول: روك",
          "hiphop": "طبول: هيب هوب",
          "halftime": "طبول: half-time"
        },
        "voice": "صوت ثانٍ",
        "voiceStyles": {
          "thirdBelow": "ثالثة أدنى",
          "sixthBelow": "سادسة أدنى"
        },
        "chordsFrom": "أكوردات من المسارات الأخرى: {chords}",
        "noChords": "لا تعزف المسارات الأخرى نوتات هنا، فلا توجد أكوردات يمكن اتباعها: يُستخدم أكورد المقام {chord}.",
        "noMelody": "لا يعزف أي مسار آخر لحنًا هنا، فلا شيء يُضاف إليه صوت ثانٍ.",
        "melodyFrom": "تحت لحن «{name}»",
        "bars": "الموازير",
        "barsLess": "أقل بمازورة",
        "barsMore": "أكثر بمازورة",
        "assistant": "بمساعدة المساعد",
        "assistantTrial": "بمساعدة المساعد (ميزة تجريبية)",
        "trial": "ميزة تجريبية",
        "trialHint": "يكتب هذه نموذج صغير، وكثيرًا ما لا يجيد ذلك. المقاطع الجاهزة تعمل دائمًا.",
        "placeholder": "مثلًا: خط باص لهذه الأكوردات",
        "role": "المقطع",
        "roles": {
          "bass": "باص",
          "melody": "لحن",
          "chords": "أكوردات"
        },
        "write": "كتابة",
        "another": "نسخة أخرى",
        "anotherTip": "يكتبه المساعد من جديد (ببذرة أخرى) بدلًا من الأخير",
        "unreadable": "كتب المساعد نوتات تعذّرت قراءتها. حاول مرة أخرى.",
        "failed": "تعذّر على المساعد كتابة هذا المقطع. حاول مرة أخرى، أو صِغ الطلب بشكل آخر.",
        "maxBars": "يكتب المساعد حتى {n} موازير في المرة الواحدة.",
        "frozen": "هذا المسار مجمَّد. ألغِ تجميده لإضافة نوتات.",
        "done": "أُضيف مقطع من {n} موازير عند المازورة {bar}.",
        "moved": "مازورة مؤشر التشغيل مشغول، فيبدأ من أول مازورة حر.",
        "shorter": "كتب المساعد {n} مازورة. | كتب المساعد {n} موازير.",
        "replaced": "نسخة أخرى بدلًا من الأخيرة. Ctrl+Z يعيد الأخيرة."
      },
      "add": {
        "midi": "ملف MIDI"
      },
      "hotkeys": {
        "title": "البيانو رول",
        "newClip": "كليب نوتات جديد (في مكان فارغ من مسار آلة أو طبول) أو فتح كليب",
        "delete": "حذف النوتات المحددة",
        "copy": "نسخ النوتات ولصقها",
        "duplicate": "تكرار النوتات المحددة",
        "all": "تحديد كل النوتات",
        "transpose": "النوتات المحددة لأعلى أو لأسفل (Shift: أوكتاف)",
        "nudge": "النوتات المحددة على امتداد الشبكة (Shift: مازورة)",
        "space": "تشغيل المحرر وإيقافه مؤقتًا",
        "play": "العزف على النوتات من لوحة مفاتيح الكمبيوتر («العزف من لوحة المفاتيح» مفعّل، والرول في البؤرة)",
        "octave": "لوحة المفاتيح أوكتافًا أخفض أو أعلى",
        "inKey": "مع «إبقاء النوتات في المقام»: خطوة واحدة من المقام",
        "record": "تسجيل: مازورة من النقرات، ثم يُكتب ما تعزفه عند مؤشر التشغيل؛ Stop أو Space ينهيه"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2: كيف تكتب الأسلوب",
        "lead": "أسلوب YuE2 سطر واحد من كلمات وعبارات قصيرة بالإنجليزية تفصل بينها فواصل. ينصح مؤلفوه بذكر لغة الأغنية والنوع والصوت والآلات والإيقاع. يصل السطر إلى النموذج كما كتبته تمامًا.",
        "sections": [
          {
            "id": "order",
            "title": "مم يتكوّن السطر",
            "head": [
              "ماذا",
              "كيف يكتبه مؤلفو YuE2"
            ],
            "code": "second",
            "rows": [
              [
                "لغة الأغنية",
                "English, Mandarin"
              ],
              [
                "النوع",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "الصوت",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "طريقة الغناء",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "الآلات",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "الباص والطبول",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "المزاج",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "اللحن والهارموني",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "المساحة",
                "natural concert hall acoustics"
              ],
              [
                "الإيقاع",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "كلمات تستحق التجربة",
            "intro": "هذه ليست في أمثلة مؤلفي YuE2، لكن نماذج الموسيقى تفهمها عادةً. أضف كلمة واحدة في كل مرة وقارن بالأذن.",
            "head": [
              "ماذا",
              "الكلمات"
            ],
            "code": "second",
            "rows": [
              [
                "النوع",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "المزاج",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "الصوت",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "الصوت",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتبه",
            "tone": "tips",
            "items": [
              "ابدأ بلغة الأغنية، مثل English أو Spanish. معظم أمثلة المؤلفين تبدأ هكذا. وهي تعرض الإنجليزية والصينية فقط، فتحقق من اللغات الأخرى بالأذن.",
              "تحتوي أمثلة المؤلفين عادةً على 5 إلى 9 عبارات. هذه ليست قاعدة: السطر الأطول مقبول.",
              "كن محددًا: «brushed drums» تقول أكثر من «drums»، و«warm piano pop» أكثر من «pop».",
              "يمكنك استبعاد شيء بكلمة «no»: يكتب المؤلفون «no guitar». لا ضمان بأن يطيع النموذج.",
              "اكتب الإيقاع رقمًا: 88 BPM. هو بالنسبة للنموذج أمنية؛ والنوتات تحدد الإيقاع بدقة أكبر.",
              "عندما تُغنّى الأغنية من نوتات، يأتي اللحن منها، ويحدد الأسلوب الصوت والتوزيع."
            ]
          },
          {
            "id": "limits",
            "title": "ما لا يستطيعه الأسلوب",
            "tone": "note",
            "items": [
              "كلمة «instrumental» لا تزيل الصوت. للموسيقى بلا غناء، فعّل «بلا غناء» فوق الكلمات.",
              "لا يمكن إسناد المقاطع إلى مغنّين مختلفين: يوصف الصوت مرة واحدة للأغنية كلها.",
              "اسم المغني أو الفرقة لا يضمن شيئًا. صِف الصوت نفسه.",
              "يكتب المؤلفون أحيانًا المقام (G major)، لكن لم يؤكد أحد أنه يعمل. النوتات هي التي تحدد المقام."
            ]
          },
          {
            "id": "examples",
            "title": "أمثلة",
            "examples": [
              {
                "label": "المؤلفون",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "المؤلفون",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "المؤلفون",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "للتجربة",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "للتجربة",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2: كيف تكتب الكلمات",
        "lead": "اكتب الكلمات التي يجب أن تُسمع فقط. يتلقى YuE2 النص كاملًا دون تعديل، فقد يغنّي أي ملاحظة تتركها فيه. كل ما يخص الصوت وطريقة الغناء مكانه «الأسلوب».",
        "sections": [
          {
            "id": "tags",
            "title": "وسوم الأقسام",
            "intro": "في عرض «كتل» تكتب الاستمارة الوسوم. وفي عرض «نص» يقف الوسم بين قوسين مربعين في سطر مستقل. هذه هي الوسوم في أمثلة المؤلفين: بالإنجليزية، بحرف كبير في أولها، بلا أرقام.",
            "head": [
              "الوسم",
              "ما هو"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "المقدمة. يترك المؤلفون هذا الوسم بلا كلمات: الكلمات تحته على الأرجح ستُغنّى."
              ],
              [
                "[Verse]",
                "مقطع: القصة، بكلمات جديدة في كل مرة."
              ],
              [
                "[Pre-Chorus]",
                "الخطوة التمهيدية نحو الكورس."
              ],
              [
                "[Chorus]",
                "الكورس: الفكرة الرئيسية، تتكرر بالكلمات نفسها."
              ],
              [
                "[Interlude]",
                "مقطع موسيقي، وهو أيضًا بلا كلمات."
              ],
              [
                "[Bridge]",
                "الجسر: منعطف جديد قرب النهاية."
              ],
              [
                "[Outro]",
                "الخاتمة: بضعة أسطر قصيرة."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "كيف تنسّق النص",
            "items": [
              "الوسم في سطر مستقل، والكلمات تحته، وسطر فارغ بين الأقسام.",
              "يستخدم المؤلفون 4 أسطر في المقطع وما قبل الكورس والجسر. ويمكن أن يكون الكورس مزدوجًا: الأسطر الأربعة نفسها مرة أخرى بعد سطر فارغ.",
              "عبارة واحدة في كل سطر. اجعل أسطر القسم متقاربة الطول: في أحد أمثلة المؤلفين لكل سطر 7 مقاطع لفظية.",
              "اكتب الكورس كاملًا في كل مرة.",
              "كلما زادت الأسطر طالت الأغنية. المدة المقدّرة معروضة فوق الكلمات."
            ]
          },
          {
            "id": "rules",
            "title": "من المفيد أن تعرف",
            "tone": "tips",
            "items": [
              "القوسان الدائريان نص عادي بالنسبة إلى النموذج. استخدمهما لسطر الدعم: (yes, I can). وقد يغنّي توجيهًا مثل (whisper).",
              "الأرقام والاختصارات أكثر أمانًا إذا كُتبت كلمات كما تُنطق: «twenty-five» لا «25».",
              "اكتب كل لغة بحروفها.",
              "عندما تُغنّى الأغنية من نوتاتك، اجعل عدد المقاطع اللفظية قريبًا من عدد النوتات. وإلا فستُمدّ الكلمات أو تُضغط.",
              "تجنّب الكلمات بين أقواس زاوية، مثل <music>: هكذا تبدو العلامات الخاصة بالنموذج."
            ]
          },
          {
            "id": "fix",
            "title": "إذا خرجت النتيجة خطأ",
            "head": [
              "ما الخطأ",
              "ما الذي تجربه"
            ],
            "rows": [
              [
                "الأغنية قصيرة جدًا",
                "أضف أسطرًا أو اضبط الطول أسفل الاستمارة."
              ],
              [
                "الأغنية تنقطع",
                "زد الطول أو قصّر النص: الأسلوب والكلمات والنوتات والموسيقى تتقاسم ميزانية واحدة."
              ],
              [
                "الكلمات مزدحمة",
                "قسّم الأسطر الطويلة إلى سطرين وساوِ أطوالها."
              ],
              [
                "غنّى النموذج ملاحظة",
                "أخرجها من الكلمات وقلها في «الأسلوب»."
              ],
              [
                "يغنّي بلغة خاطئة",
                "ضع اللغة أولًا في «الأسلوب» وأنشئ نسخة أخرى."
              ]
            ]
          },
          {
            "id": "example",
            "title": "مثال",
            "examples": [
              {
                "text": "[Intro]\n\n[Verse]\nRain is falling on the town\nStreet lights count the empty floors\nWe are slowly walking down\nPast the shuttered corner stores\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Interlude]\n\n[Verse]\nOn the bridge your tram is gone\nStations shimmer in the rain\nLet the quiet carry on\nNothing needs to be explained\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Outro]\nStay with me"
              }
            ]
          }
        ]
      }
    },
    "aceStep": {
      "style": {
        "title": "ACE-Step: كيف تكتب الأسلوب",
        "lead": "يفهم ACE-Step الوسوم المفصولة بفواصل والجمل العادية معًا: فقد درّبه مؤلفوه على صيغ مختلفة. الأهم أن تسمّي ما يُسمع وألا تناقض نفسك. كلما زادت التفاصيل زادت السيطرة؛ وكلما قلّت زاد ما يخترعه النموذج.",
        "sections": [
          {
            "id": "dims",
            "title": "ما يمكنك وصفه",
            "intro": "مجموعات وكلمات من دليل المؤلفين. لا تحتاج إليها كلها: اختر ما يهمك.",
            "head": [
              "ماذا",
              "الكلمات"
            ],
            "code": "second",
            "rows": [
              [
                "النوع",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "المزاج",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "الآلات",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "الملمس",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "الحقبة",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "التسجيل والمكساج",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "الصوت",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "الحركة",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "بنية الأغنية",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتبه",
            "tone": "tips",
            "items": [
              "المحدد أفضل من العام: «sad piano ballad with female breathy vocal» بدلًا من «أغنية حزينة».",
              "اترك رقم BPM والمقام والميزان خارج الأسلوب: لها حقولها في «الإعدادات». كلمات مثل «slow tempo» أو «driving» لا بأس بها ما دامت تتفق مع حقل الإيقاع.",
              "لا تجعل الأضداد تتصادم. إن أردت الأوتار والميتال معًا فقل كيف يتحول أحدهما إلى الآخر: «starts with soft strings, then heavy metal guitars, ends with strings alone».",
              "لتقوية شيء ما كرّره بكلمات أخرى.",
              "اكتب بالإنجليزية حتى لو كانت الأغنية بلغة أخرى: كل أمثلة المؤلفين بالإنجليزية.",
              "الرقم المذكور في دليل المؤلفين هو حتى 512 حرفًا. لا يقرأ النموذج نهاية الأسلوب الطويل جدًا."
            ]
          },
          {
            "id": "match",
            "title": "يجب أن يتفق الأسلوب والكلمات",
            "tone": "note",
            "intro": "يصف الأسلوب الأغنية كلها، وتصف الوسوم في الكلمات أجزاءها. النموذج ضعيف في حسم التناقضات بينهما.",
            "items": [
              "كمان في الأسلوب و[Guitar Solo] في الكلمات: استخدم [Violin Solo].",
              "أغنية هادئة في الأسلوب و[explosive] في الكلمات: أبقِ واحدًا منهما.",
              "صوت نسائي في الأسلوب و[Verse - Male] في الكلمات: اختر صوتًا واحدًا، أو اذكر الاثنين في الأسلوب."
            ]
          },
          {
            "id": "fix",
            "title": "إذا خرجت النتيجة خطأ",
            "head": [
              "ما الخطأ",
              "ما الذي تجربه"
            ],
            "rows": [
              [
                "يبدو عاديًا جدًا",
                "أضف ملمسًا وحقبة: warm, raw, 70s live recording."
              ],
              [
                "آلة مفقودة",
                "صِفها بتفصيل أكبر وكرّرها في وسم القسم: [Intro - piano]."
              ],
              [
                "الإيقاع خاطئ",
                "اضبطه في حقل «الإيقاع» واحذف الكلمات في الأسلوب التي تخالفه."
              ],
              [
                "قريب جدًا من المطلوب",
                "أبقِ الأسلوب كما هو: أنشئ عدة نسخ واختر أفضلها."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "أمثلة",
            "examples": [
              {
                "label": "المؤلفون",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "المؤلفون",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "المؤلفون",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "وسوم",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "وسوم",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "جملة",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step: كيف تكتب الكلمات",
        "lead": "الكلمات في ACE-Step أشبه بسيناريو: الكلمات، ووسوم بين قوسين مربعين تقول ما يحدث في كل جزء. في عرض «كتل» تكتب الاستمارة الوسوم الرئيسية؛ وفي عرض «نص» يمكنك كتابة أي وسم.",
        "sections": [
          {
            "id": "tags",
            "title": "وسوم الأقسام",
            "intro": "يقف الوسم في سطر مستقل، وبين الأقسام سطر فارغ. الوسم بلا كلمات يترك مجالًا للموسيقى.",
            "head": [
              "الوسم",
              "ما هو"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "المقدمة."
              ],
              [
                "[Verse], [Verse 1]",
                "مقطع. الرقم اختياري."
              ],
              [
                "[Pre-Chorus]",
                "الخطوة التمهيدية نحو الكورس، والتوتر يزداد."
              ],
              [
                "[Chorus], [Final Chorus]",
                "الكورس، والأخير والأقوى."
              ],
              [
                "[Bridge]",
                "الجسر: منعطف قبل النهاية."
              ],
              [
                "[Build]",
                "ترتفع الطاقة."
              ],
              [
                "[Drop]",
                "الـ Drop: الانفراج في الموسيقى الإلكترونية."
              ],
              [
                "[Breakdown]",
                "آلات أقل، وهواء أكثر."
              ],
              [
                "[Instrumental]",
                "جزء بلا غناء."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "سولو أو مقطع وسيط بالآلة المذكورة."
              ],
              [
                "[Outro], [Fade Out]",
                "الخاتمة والتلاشي."
              ],
              [
                "[Silence]",
                "صمت."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "طريقة الغناء والطاقة",
            "intro": "هذه التوجيهات أيضًا بين قوسين مربعين: في سطر مستقل، أو بعد شرطة داخل وسم القسم، مثل [Bridge - whispered].",
            "head": [
              "العلامة",
              "معناها"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "بهمس"
              ],
              [
                "[raspy vocal]",
                "ببحّة"
              ],
              [
                "[falsetto]",
                "بصوت الفالسيتو"
              ],
              [
                "[powerful belting]",
                "بكامل الصوت"
              ],
              [
                "[spoken word]",
                "كلام منطوق أو مُلقى"
              ],
              [
                "[harmonies]",
                "عدة أصوات في تناغم"
              ],
              [
                "[call and response]",
                "أصوات يجيب بعضها بعضًا"
              ],
              [
                "[ad-lib]",
                "ارتجال صوتي"
              ],
              [
                "[low energy], [high energy]",
                "هادئ، نشيط"
              ],
              [
                "[building energy], [explosive]",
                "متصاعد، منفجر"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "الأقواس والحروف",
            "head": [
              "ما تكتبه",
              "ما يفعله"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "تفصيل واحد بعد الشرطة. إن وُضعت عدة تفاصيل متتالية ارتبك النموذج أو غنّى الوسم."
              ],
              [
                "We rise again (again)",
                "القوسان الدائريان يعطيان صوتًا داعمًا أو صدى. الكلمات داخلهما تُغنّى، فلا تصلح فيهما توجيهات مثل (whisper)."
              ],
              [
                "WE RISE AGAIN!",
                "الأحرف الكبيرة تقوّي الأداء، قريبًا من الصراخ."
              ],
              [
                "Aliiive",
                "حرف علة ممدود. لا يُعتمد عليه: قد يتخطاه النموذج أو ينطقه خطأ."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتب الأسطر",
            "tone": "tips",
            "items": [
              "من 6 إلى 10 مقاطع لفظية في السطر هو الأفضل. اجعل الأسطر في المكان نفسه من كل مقطع متساوية الطول، بفارق مقطع أو اثنين.",
              "يجب أن يتسع السطر لنَفَس واحد. قسّم الطويل إلى سطرين.",
              "خذ صورة رئيسية واحدة للأغنية وانظر إليها من عدة جهات. كومة من الكلمات الجميلة («neon skies, electric hearts») تبدو فارغة.",
              "اكتب الكورس في كل مرة يُغنّى فيها.",
              "للموسيقى بلا غناء، فعّل «بلا غناء» فوق الكلمات.",
              "اكتب الكلمات بلغة الأغنية والوسوم بالإنجليزية."
            ]
          },
          {
            "id": "length",
            "title": "كم من النص تحتاج",
            "intro": "تقديرات المؤلفين. في الأغنية البطيئة تستغرق الكلمات نفسها وقتًا أطول. عند الشك اختر طولًا أكبر: وإلا بدت الأغنية مستعجلة.",
            "head": [
              "ما في الأغنية",
              "الطول"
            ],
            "rows": [
              [
                "مقطعان وكورسان",
                "من 2:00–2:30"
              ],
              [
                "الشيء نفسه مع جسر",
                "3:00–4:00"
              ],
              [
                "الشيء نفسه مع مقدمة وخاتمة",
                "3:30–4:30"
              ],
              [
                "مقدمة أو خاتمة",
                "5–10 s"
              ],
              [
                "سولو أو مقطع وسيط",
                "5–15 s"
              ]
            ]
          },
          {
            "id": "example",
            "title": "مثال",
            "examples": [
              {
                "text": "[Intro - piano]\n\n[Verse 1]\nSnow is settling on the line\nTrains are fading out of view\nStill I hold this hand of mine\nOpen for a word from you\n\n[Pre-Chorus]\nWhile the signal lights still glow\nI walk on through falling snow\n\n[Chorus - powerful]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Guitar Solo]\n\n[Bridge - whispered]\nHush now, listen to the snow\nCounting down the days to spring\n\n[Final Chorus]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Outro - fade out]"
              }
            ]
          }
        ]
      }
    },
    "aceMusic": {
      "style": {
        "title": "ACE Music: كيف تكتب الأسلوب",
        "lead": "يقبل ACE Music وصفًا بالجمل والوسوم المفصولة بفواصل على حد سواء. يكتب النموذج أولًا خطة: الإيقاع والمقام والميزان والطول واللغة، ونسخته الأكثر تفصيلًا من أسلوبك. ثم تُصنع الموسيقى من الخطة.",
        "sections": [
          {
            "id": "dims",
            "title": "ما الذي تصفه",
            "intro": "الكلمات مأخوذة من مئتي مثال للمؤلفين، وترتيب الصفوف يتبع نصيحتهم.",
            "head": [
              "ماذا",
              "الكلمات"
            ],
            "code": "second",
            "rows": [
              [
                "النوع",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "الصوت",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "الآلات",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "المزاج",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "المكساج",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "النمط الإيقاعي",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "بنية الأغنية",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتبه",
            "tone": "tips",
            "items": [
              "النوع الفرعي الدقيق أفضل من الكلمة العامة: «honky tonk» بدلًا من «country»، و«metalcore» بدلًا من «rock».",
              "صِف الصوت لا الفنان. ويكفي أن تسمّي آلة نادرة: oud, guzheng, pan flute.",
              "نصف أمثلة المؤلفين أطول من 350 حرفًا، وبعضها لا يتجاوز 30.",
              "اضبط الإيقاع والمقام والميزان في حقولها في «الإعدادات». في الأسلوب هي مجرد تلميح: في اختباراتنا أبقت الخطة الإيقاع المكتوب في نحو ثلث الأغاني.",
              "لا تناقض نفسك. تحسم الخطة «a slow, high-energy dance track» بطريقة ما، وليست دائمًا طريقتك.",
              "اكتب الأسلوب بالإنجليزية والكلمات بلغة الأغنية. يسمّي المؤلفون هذا أكثر المزيج أمانًا. ويُسمح بلغة أخرى في الأسلوب أيضًا.",
              "إن كاد يعجبك، جرّب بذرة أخرى أولًا ثم غيّر الكلمات بعد ذلك."
            ]
          },
          {
            "id": "lock",
            "title": "«أبقِ أسلوبي كما كتبته»",
            "tone": "note",
            "items": [
              "بدون العلامة، توسّع الخطة أسلوبك وقد تضيف آلات وأصواتًا لم تطلبها.",
              "معها، تمضي كلماتك دون تغيير. وهذا يفيد حين تهمّك كل كلمة منها أو حين تريد تشكيلة قليلة الآلات.",
              "لا يضمن آلة منفردة واحدة: قد يضيف النموذج غيرها.",
              "لا يثبّت الإيقاع ولا المقام؛ فلهما حقلاهما."
            ]
          },
          {
            "id": "instrumental",
            "title": "موسيقى بلا غناء",
            "items": [
              "اكتب «instrumental» في الأسلوب وصف كيف تتطور الموسيقى: ما الذي يدخل أولًا، وأين تهدأ، وأين الذروة.",
              "اترك في الكلمات وسوم الأقسام فقط، أو لا تترك شيئًا. حتى سطر واحد من الكلمات يحوّل المقطوعة إلى أغنية."
            ]
          },
          {
            "id": "examples",
            "title": "أمثلة",
            "examples": [
              {
                "label": "المؤلفون",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "المؤلفون",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "المؤلفون",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "أغنية",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "بلا غناء",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music: كيف تكتب الكلمات",
        "lead": "توجّه الكلمات الأغنية بقدر ما يفعل الأسلوب: بعد وسم القسم يمكنك أن تقول من يغنّي وما الذي يُعزف. تقريبًا كل أمثلة المؤلفين مكتوبة هكذا.",
        "sections": [
          {
            "id": "tags",
            "title": "وسوم الأقسام",
            "intro": "يقف الوسم في سطر مستقل، وبين الأقسام سطر فارغ. تُكتب الوسوم بالإنجليزية أيًا كانت لغة الأغنية.",
            "head": [
              "الوسم",
              "ما هو"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "المقدمة، وعادةً بلا كلمات."
              ],
              [
                "[Verse 1], [Verse 2]",
                "مقاطع. وهي مرقّمة."
              ],
              [
                "[Pre-Chorus]",
                "الخطوة التمهيدية نحو الكورس."
              ],
              [
                "[Chorus]",
                "الكورس. وهو غير مرقّم."
              ],
              [
                "[Post-Chorus]",
                "جزء قصير بعد الكورس مباشرة."
              ],
              [
                "[Bridge]",
                "الجسر: منعطف جديد قرب النهاية."
              ],
              [
                "[Final Chorus]",
                "آخر كورس وأكبره."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "سولو واستراحة، بلا كلمات."
              ],
              [
                "[Breakdown], [Build]",
                "هبوط في الطاقة ثم صعود."
              ],
              [
                "[Outro]",
                "الخاتمة."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "ملاحظة بعد الشرطة",
            "intro": "أقوى وسيلة لتوجيه القسم: [Chorus - Full Band, Stacked Harmonies]. عادةً من عبارة إلى ثلاث عبارات قصيرة بالإنجليزية تفصل بينها فواصل.",
            "head": [
              "عن ماذا",
              "ماذا يكتب المؤلفون"
            ],
            "code": "second",
            "rows": [
              [
                "من يغنّي",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "طريقة الغناء",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "ما الذي يُعزف",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "الطاقة",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "ماذا يمكنك أن تكتب أيضًا",
            "head": [
              "ما تكتبه",
              "ما يفعله"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "الأصوات الداعمة والارتجالات: في سطر مستقل أو في آخر السطر. كل ما بين القوسين الدائريين يُغنّى، فلا مكان للتوجيهات هناك."
              ],
              [
                "Na na na, hey!",
                "تُكتب الأصوات بلا كلمات كما تُسمع."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "وسم بلا أسطر تحته يعطي موسيقى بلا غناء."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "ثنائي حسب الأقسام. اذكره في الأسلوب أيضًا. هذا طلب لا إعداد: قد لا يتبعه النموذج."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتب الأسطر",
            "tone": "tips",
            "items": [
              "عبارة واحدة في كل سطر. السطر المعتاد في أغاني المؤلفين الإنجليزية نحو 35 حرفًا. يتعجل النموذج في السطر الطويل جدًا.",
              "اجعل أسطر القسم متقاربة الطول. عند المؤلفين عادةً نحو 5 أسطر في المقطع، و6 في الكورس، و4 في ما قبل الكورس أو الجسر.",
              "اكتب الكورس في كل مرة: ما كُتب مرة يُغنّى مرة. يمكنك تغيير الملاحظة عند كل تكرار لتنمو الأغنية.",
              "نادرًا ما ينهي المؤلفون الأسطر بنقطة أو فاصلة، لكنهم يُبقون «?» و«!». ولا يكتبون أسطرًا كاملة بأحرف كبيرة.",
              "احذف الرموز التعبيرية وأرقام الأسطر والملاحظات.",
              "يجب أن يتسع الأسلوب والكلمات معًا في 4096 حرفًا."
            ]
          },
          {
            "id": "length",
            "title": "كم من النص تحتاج",
            "intro": "حين يكون الطول على «تلقائي» يختاره النموذج. هذا ما خرج في اختباراتنا، وهو يتفاوت كثيرًا. وحين تحدد الطول بنفسك، فقلة الكلمات تترك مقاطع موسيقية طويلة، وقد لا تتسع الكلمات الزائدة.",
            "head": [
              "الأسطر المغنّاة",
              "طول الأغنية"
            ],
            "rows": [
              [
                "4",
                "30–40 s"
              ],
              [
                "8",
                "55–75 s"
              ]
            ],
            "items": [
              "لأغنية من 3 دقائق يقترح المؤلفون مقطعين، وما قبل الكورس، وكورسين أو ثلاثة، وجسرًا."
            ]
          },
          {
            "id": "lang",
            "title": "أغانٍ بلغات أخرى",
            "items": [
              "اكتب الكلمات بحروف اللغة نفسها لا بالحروف اللاتينية: يعرف النموذج اللغة من النص. وأبقِ الأسلوب والوسوم بالإنجليزية.",
              "توجد عيّنات بـ 30 لغة في «أمثلة ACE Music».",
              "هل يبدو الصوت معدنيًا؟ افتح «؟» بجانب «إعدادات الأداء»: فيها مجموعة قيم تستحق التجربة."
            ]
          },
          {
            "id": "example",
            "title": "مثال",
            "examples": [
              {
                "text": "[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nCoffee and the sound of rain\nOpen notebook on the floor\nYou and I are here again\nLearning what we came here for\n\n[Pre-Chorus - Build, Snare Roll]\nAnd it all comes into view\nMorning light is breaking through\n\n[Chorus - Full Band, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nOnly listen, only stay\nWe have found another way\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Outro - Guitar Alone, Fade]"
              }
            ]
          }
        ]
      }
    },
    "stableAudio": {
      "style": {
        "title": "Stable Audio: كيف تكتب الأسلوب",
        "lead": "تعلّم Stable Audio من مكتبات عينات وموسيقى، لذا يفهم الأوصاف بأسلوبها خير فهم: جملة أو عدة جمل بالإنجليزية عمّا يُسمع وكيف سُجّل. لا يستطيع الغناء بوضوح، فلا يوجد هنا حقل للكلمات.",
        "sections": [
          {
            "id": "music",
            "title": "الموسيقى",
            "intro": "امضِ من الأهم إلى التفاصيل: النوع، ثم الآلات والإيقاع، ثم المزاج، ثم التطور والصوت.",
            "head": [
              "ماذا",
              "كيف تقولها"
            ],
            "code": "second",
            "rows": [
              [
                "النوع والحقبة",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "الآلات وصوتها",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "النمط الإيقاعي",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "المزاج أو المشهد",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "التطور",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "التسجيل",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "الإيقاع",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "الأصوات",
            "intro": "أجب عن ثلاثة أسئلة: ما الذي يصنع الصوت، وماذا يحدث، وكيف سُجّل.",
            "head": [
              "ماذا",
              "كيف تقولها"
            ],
            "code": "second",
            "rows": [
              [
                "المصدر والمادة",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "الفعل",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "التلاشي",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "المكان",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "المسافة والحركة",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "ترتيب الأحداث",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "التسجيل والمعالجة",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "الوسوم الخدمية",
            "intro": "هي اختيارية، لكن المؤلفين يوصون بها: تصبح النتيجة أكثر تماسكًا. تضيف الاستمارة وسم TrackType بنفسها إن لم تكتب واحدًا (الإعداد «إضافة وسوم الخدمة»).",
            "head": [
              "الوسم",
              "لماذا"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "مقطوعة كاملة بلا صوت."
              ],
              [
                "TrackType: Instrument",
                "آلة واحدة أو مقطع واحد. ضعه أولًا."
              ],
              [
                "TrackType: SFX",
                "صوت أو عيّنة."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "النوع. يجوز عدة أنواع، حتى غير المتصلة."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "تشكيلة الآلات."
              ],
              [
                "Format: Duo",
                "عدة آلات معًا، مثل الثنائي."
              ]
            ]
          },
          {
            "id": "length",
            "title": "أي طول تختار",
            "intro": "اضبط الطول في حقله لا بالكلمات. تكون النتائج أفضل حين يناسب ما تصفه: صفقة باب لا تحتاج إلى دقيقة. يصل نموذج Medium إلى 6:20، والنماذج الصغيرة إلى 2:00.",
            "head": [
              "ما الذي تصنعه",
              "الطول"
            ],
            "rows": [
              [
                "ضربة، نقرة",
                "1–3 s"
              ],
              [
                "فعل: خطوات، باب",
                "3–6 s"
              ],
              [
                "خلفية: مطر، شارع",
                "6–15 ث وأكثر"
              ],
              [
                "لوب",
                "6–20 s"
              ],
              [
                "مقطع آلة واحدة",
                "20–180 s"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "كيف تكتبه",
            "tone": "tips",
            "items": [
              "بالإنجليزية فقط: يفهم النموذج اللغات الأخرى أسوأ. يمكنك وصف الفكرة بلغتك في نافذة «الكتابة بالمساعد» فيكتب الوصف بالإنجليزية.",
              "ضع الأهم أولًا. يقرأ النموذج 256 رمزًا، أي نحو 150 كلمة، ويُسقط الباقي بصمت.",
              "قل كيف تبدو الآلة وكيف سُجّلت: «delicate finger picking, cavernous reverb» بدلًا من «guitar» وحدها.",
              "صِف ما تريد سماعه. حقل «ما يجب تجنبه» يعمل فقط حين لا يكون «القرب من الوصف» يساوي 1.",
              "اكتب الإيقاع رقمًا، لكن تحقق منه بالأذن: لا يعد المؤلفون بدقة. ولا يقولون شيئًا عن المقام.",
              "كلمات مثل «singer» أو «vocals» وأسطر الكلمات لا تفيد: أقصى ما تحصل عليه شبه غير مفهوم لصوت.",
              "لا يضمن النموذج لوبًا سلسًا تمامًا: قد تضطر إلى قصّ موضع الوصل."
            ]
          },
          {
            "id": "examples",
            "title": "أمثلة",
            "examples": [
              {
                "label": "موسيقى",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "موسيقى",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "مقطع",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "مقطع",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "صوت",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "صوت",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "خلفية",
                "text": "Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience."
              }
            ]
          }
        ]
      }
    }
  },
  "header": {
    "guide": {
      "steps": [
        {
          "title": "اختر محركًا",
          "text": "افتح «إنشاء»: المحركات على اليسار، وهي YuE2 وACE-Step وStable Audio وACE Music. لأول أغنية بصوت مغنٍّ اختر YuE2. وما دام متوقفًا يظهر على الزر الرئيسي في الاستمارة «تشغيل YuE2-3B وإنشاء»: فهو يشغّل المحرك بنفسه. يستغرق التشغيل الأول بضع دقائق."
        },
        {
          "title": "صِف الأغنية",
          "text": "اكتب الكلمات والأسلوب في الاستمارة. أو انقر «الكتابة بالمساعد» في رأس الاستمارة وصِف الفكرة بعبارة واحدة: يملأ المساعد الحقول. اختر الطول وعدد النسخ وانقر الزر الرئيسي."
        },
        {
          "title": "استمع إلى النسخ",
          "text": "تظهر النسخ في الجلسة بجانب الاستمارة (وتحتها على الهاتف). أثناء الانتظار يعرض صف النسخة ما يجري: أولًا تشغيل المحرك، ثم صنع الأغنية. كل ما يُصنع يُحفظ في المكتبة تلقائيًا."
        },
        {
          "title": "قسّم إلى Stems",
          "text": "الغناء والطبول والباص والباقي بنقرة واحدة: «تقسيم إلى Stems» في قائمة النسخة، أو تبويب «Stems والنوتات» في المكتبة، أو مباشرة في المحرر."
        },
        {
          "title": "ابنِ الأغنية في المحرر",
          "text": "رتّب الـ Stems على المسارات، وأضف مقاطع بمنسّق الذكاء الاصطناعي، واضبط المؤثرات."
        },
        {
          "title": "التصدير",
          "text": "اعمل مكساجًا إلى WAV أو MP3، أو صدّر المسارات مع مشروع Reaper أو DAWproject."
        }
      ],
      "compare": [
        {
          "label": "الأنسب لـ",
          "ace": "أغانٍ ومقطوعات آلية سريعة، وكثير من النسخ المتتالية",
          "yue": "أغنية كاملة بصوت مغنٍّ دفعة واحدة",
          "sa3": "مقطوعات آلية ومؤثرات صوتية وعيّنات؛ ويُكمل الصوت ويواصله في المحرر",
          "am": "أغانٍ بصوت مغنٍّ حتى 10 دقائق بتردد 48 kHz، مع نوتات تراها وتعدّلها"
        },
        {
          "label": "العمل انطلاقًا من مقطع",
          "ace": "Cover، وإعادة رسم قسم، وإضافة مقطع، واستخراج مقطع، ومواصلة",
          "yue": "أغنية على لحن مقطع آخر: «اللحن» ثم «لحني» في الاستمارة، مع SheetSage2 أو ملف MIDI",
          "sa3": "إعادة رسم نطاق، ومواصلة، وCover بأسلوب آخر (صوت إلى صوت)؛ ولا مقاطع فوق المكساج",
          "am": "Cover لأي مقطع في المكتبة (يُتّبع لحنه وأكورداته)؛ وإعادة توليد نسخة من نقطة معينة؛ ونوتات من أغنية"
        },
        {
          "label": "أسلوبك الخاص",
          "ace": "LoRA مُدرَّب على مقاطعك",
          "yue": "لا",
          "sa3": "لا (دعم LoRA مخطّط له)",
          "am": "لا (الأسلوب هو الوصف؛ و«أبقِ أسلوبي كما كتبته» يثبّته كما هو)"
        },
        {
          "label": "الطول",
          "ace": "من 10 إلى 300 ثانية، ونسخة أو 2 أو 4 في كل تشغيل",
          "yue": "بقدر ما تستغرق الكلمات، أو من دقيقة إلى 8 دقائق؛ ومن نسخة إلى 4 في كل تشغيل",
          "sa3": "حتى 6 دقائق (medium) أو دقيقتين (small)؛ ونسخة أو 2 أو 4 في كل تشغيل، والثواني لكل تشغيل",
          "am": "حتى 10 دقائق (فارغ: تحدده الكلمات، 30 ثانية على الأقل)؛ ومن نسخة إلى 4 في كل تشغيل"
        },
        {
          "label": "MIDI",
          "ace": "لا",
          "yue": "مقطع أو Stem إلى MIDI (MuScriptor)",
          "sa3": "لا",
          "am": "تُصدَّر النوتات كـ MIDI وإلى DAW"
        },
        {
          "label": "الترخيص",
          "ace": "MIT: الاستخدام التجاري مسموح؛ تحقق من الشروط الحالية قبل النشر",
          "yue": "CC BY-NC 4.0 مع إذن من المبدع: يجوز للأفراد بيع أغانيهم وتحقيق الدخل منها؛ وتحتاج الشركة إلى ترخيص",
          "sa3": "Stability AI Community License: مجاني حتى مليون دولار في السنة؛ للمقطوعات الآلية فقط، بلا غناء",
          "am": "ACE Music v1 Flash Community License: المخرجات حرة الاستخدام، تجاريًا أيضًا؛ اذكر ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "في الصفحة الرئيسية، صِف أغنية أو مقطوعة آلية أو صوتًا بجملة أو جملتين واختر المحرك؛ ولغة الكلمات ومن يكتب الوصف تحت «المزيد». عند «اكتب الكلمات والأسلوب» («اكتب الأسلوب» لمقطوعة ACE-Step الآلية) يكتب مساعد الأوصاف، وهو نموذج Qwen3.5 محلي، الوصف بصيغة المحرك: وسوم الأسلوب، والكلمات في أقسام، والإيقاع والمقام. عدّله، وولّد، أو افتحه في استمارة المحرك. وللصوت يكتب المساعد وصفًا لـ Stable Audio؛ وبدون نموذج المساعد تنتقل العبارة إلى استمارته كما هي. في صفحة «إنشاء» يفعل ذلك زر «الكتابة بالمساعد» في رأس استمارتي YuE2 وACE Music وفي «كلمات خاصة» في ACE-Step، وفي وضع «من وصف» في ACE-Step وفي Stable Audio هو الزر ✦ داخل الحقل. نموذج المساعد وجهازه يُضبطان في «النماذج والإعدادات»."
      },
      "local": {
        "text": "يعمل التوليد على هذا الحاسوب دون أي خدمة سحابية؛ وتُنزَّل النماذج مرة واحدة عند أول تشغيل. للنماذج تراخيصها الخاصة، ويتبع المقطع المولَّد ترخيص النموذج الذي أنتجه: راجع «النماذج والتراخيص» في التذييل. YuE2-3B مجاني لمن يعمل بصفته الشخصية، بما في ذلك للأغراض التجارية؛ وتحتاج الشركة إلى ترخيص من مؤلفيه."
      }
    }
  },
  "footer": {
    "yueNote": "الأوزان بترخيص CC BY-NC 4.0 مع إذن للمبدعين الأفراد: يجوز لمن يعمل بصفته الشخصية نشر أغانيه وبيعها وتحقيق الدخل منها، بما في ذلك العمل للعملاء؛ وتحتاج الشركة إلى ترخيص من مؤلفي YuE2. لا يجوز بيع الأوزان نفسها. والمقطوعات بلا غناء التي تُصنع بالمحوّل الاختياري للاستخدام غير التجاري فقط.",
    "demucsNote": "فصل المسارات (Stems). الشيفرة بترخيص MIT؛ ويقول مؤلفها إن ترخيص الأوزان المدرَّبة غير واضح."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "فتح الاستمارة",
    "openFormTitle": "استمارة {engine} في «إنشاء»؛ وتنتقل العبارة والنوع معها",
    "reuseFailed": "تعذّر العثور على إعدادات هذا المقطع.",
    "recentSongs": "أحدث الأغاني",
    "takes": "{n} نسخة | {n} نسخ",
    "byNotes": "حسب النوتات",
    "byNotesTip": "تُغنّى على النوتات المحددة",
    "takesGroup": "النسخ",
    "takePlaying": "قيد التشغيل",
    "takeFavorite": "المفضلة",
    "moreTakes": "{n} نسخة أخرى | {n} نسخ أخرى",
    "fewerTakes": "إظهار نسخ أقل"
  },
  "aceGen": {
    "modeDescribeShort": "الوصف",
    "modeOwnShort": "الكلمات",
    "lengthOwn": "طولك الخاص الآن: {v}. يُضبط بالمنزلقة في نافذة «كل المعاملات».",
    "manual": {
      "bpm": "الإيقاع، BPM"
    },
    "bySimpleLead": "يكتب ACE-Step الكلمات بنفسه حين ينشئ الأغنية من الأسلوب أعلاه. لقراءتها وتصحيحها قبل ذلك، اطلب كتابتها الآن.",
    "bySimpleWrite": "اكتب الكلمات الآن",
    "bySimpleOwn": "سأكتب كلماتي",
    "styleHintFull": "وسوم مفصولة بفواصل، أو جمل، والأفضل بالإنجليزية: كل أمثلة مؤلفي النموذج بالإنجليزية."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "غناء",
      "instrumentalShort": "بلا كلمات"
    },
    "styleNonLatin": "يفهم {engine} وسوم الأسلوب بالإنجليزية. إن لم تكن متأكدًا من تسمية الأسلوب، انقر «الكتابة بالمساعد» في رأس الاستمارة وصِف الفكرة بعبارة واحدة: سيختار المساعد الوسوم.",
    "manual": {
      "params": {
        "steps": "الخطوات"
      }
    },
    "help": {
      "cot": {
        "lead": "الخطة هي ما يكتبه YuE2 قبل الصوت: اللحن ومعه الأكوردات. عادةً تختارها الاستمارة لك من سؤالين في لوحة اللحن: «فكّر في اللحن والأوتار أولًا» حين يؤلّف YuE2 بنفسه، و«غنِّ بأوتار النوتات» حين تحتوي الاستمارة على نوتات. لضبط الخطة بنفسك استخدم صف «الخطة» في نافذة «كل المعاملات»، مجموعة «اللحن»؛ وهي افتراضيًا على «تلقائي». وخانة «فكّر في اللحن والأوتار أولًا» مفعّلة افتراضيًا."
      },
      "advanced": {
        "rules": [
          "الوسوم والكلمات أولًا: إذا كانت الأغنية «ليست عن ذلك»، فهما المسؤولان لا هذه الإعدادات. المعاملات تصقل النتيجة ولا تغيّر طابعها.",
          "حقل واحد في كل مرة وبـ seed نفسه — هكذا تسمع أثر التغيير. وإذا غيّرت seed تغيّر كل شيء.",
          "المحاولات المتعددة تتفوق على الضبط الدقيق: 3–4 نسخ بقيم seed مختلفة تعطي عادةً أكثر من ساعة من تعديل الأرقام."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "أمثلة على الأوصاف",
      "hint": "النقر يضع الوصف في «الأسلوب»؛ و«أعد ما كان» يتراجع عنه.",
      "items": {
        "lofi": "Lo-fi hip hop للمذاكرة",
        "synthwave": "Synthwave ليلي",
        "ambient": "Pad هادئ بأجواء Ambient",
        "drums": "لوب طبول Funk",
        "orchestra": "تصاعد أوركسترالي ملحمي",
        "rain": "مطر على نافذة",
        "forest": "غابة عند الفجر",
        "door": "صفقة باب ثقيلة",
        "whoosh": "Whoosh سريع",
        "coins": "عملات على طاولة"
      }
    },
    "manual": {
      "perVariant": "وصف لكل نسخة",
      "needTwo": "مع نسختين أو أكثر"
    },
    "translateHint": "يفهم Stable Audio الإنجليزية أفضل: يمكن للمساعد أن يكتب وصفًا بالإنجليزية من نصك، أو أن يترجمه فقط.",
    "perVariant": "وصف لكل نسخة",
    "perVariantHint": "تحصل كل نسخة على نصها الخاص، وتُولَّد في تشغيل واحد: مقارنة A/B بين وصفين بالإعدادات نفسها.",
    "variantPrompt": "النسخة {n}",
    "needPrompts": "صِف كل نسخة أولًا."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "النوتات",
        "mixer": "الميكسر",
        "sfx": "العينات"
      }
    },
    "addTrack": "إضافة مسار",
    "start": {
      "title": "من أين نبدأ؟",
      "library": "مقطع من المكتبة",
      "libraryHint": "أغنية جاهزة: قصّها وامزجها وقسّمها إلى صوت وآلات.",
      "instrumentHint": "لحن أو باص أو أكوردات: ارسم النوتات واختر الصوت الذي يعزفها.",
      "drumsHint": "إيقاع للأغنية: ضع الضربات على شبكة، ويعزفها طقم طبول.",
      "file": "ملف من الحاسوب",
      "fileHint": "أغنية أو تسجيل أو MIDI. يمكن تقسيم الأغنية إلى Stems وكتابة نوتاتها دفعة واحدة.",
      "drop": "يمكنك إسقاط ملف صوتي أو MIDI هنا مباشرة. يمكن تقسيم الأغنية إلى Stems وكتابة نوتاتها دفعة واحدة.",
      "adding": "جارٍ الإضافة…",
      "notes": "نوتات من «إنشاء»",
      "notesHint": "اللحن والآلة والأكوردات تصبح مسارًا لكل منها.",
      "notesNone": "لحالة أن تكون قد كتبت نوتات في صفحة «إنشاء». لا توجد الآن.",
      "midiHint": "نوتات من برنامج آخر: يصبح كل جزء مسارًا."
    },
    "import": {
      "title": "ماذا يجب أن يحدث لهذا الملف؟",
      "notes": "قسّم إلى Stems واكتب النوتات",
      "notesHint": "الغناء والطبول والباص والباقي، لكل منها نوتاته أدناه. غيّرها أو شغّلها بصوت آخر.",
      "notesEngine": "يكتب YuE2 النوتات. إن كان نموذج آخر يعمل فإنه يتوقف.",
      "stems": "قسّم إلى Stems",
      "stemsHint": "أربعة مسارات صوتية: الغناء والطبول والباص والباقي.",
      "asIs": "أضِف كما هو",
      "asIsHint": "مسار واحد. يمكنك تقسيمه لاحقًا.",
      "asIsOnly": "مسار واحد بصوت الملف.",
      "noYue": "النوتات تحتاج إلى YuE2، وهو غير مثبّت.",
      "noDemucs": "هذا يحتاج إلى Demucs، وهو غير مثبّت.",
      "progress": "جارٍ استيراد «{name}»",
      "step": {
        "add": "الملف",
        "stems": "Stems",
        "notes": "النوتات"
      },
      "count": "{n} من {total}",
      "now": {
        "add": "جارٍ إضافة الملف…",
        "stems": "جارٍ التقسيم إلى Stems…",
        "starting": "جارٍ تشغيل YuE2…",
        "queued": "بانتظار بطاقة الرسوميات…",
        "notes": "جارٍ كتابة النوتات: {stem}. الـ Stems على مساراتها، ويمكنك العمل بها."
      },
      "notesLane": "نوتات: {name}",
      "stop": "إيقاف",
      "retry": "حاول مرة أخرى",
      "stopped": "تم الإيقاف. ما كان جاهزًا يبقى على المسارات.",
      "stoppedAdd": "تم الإيقاف: لم يُضف الملف إلى المسارات.",
      "busy": "انتظر حتى ينتهي «{name}»، أو أوقفه أولًا.",
      "stemsFailed": "تعذّر التقسيم إلى Stems: {error}",
      "notesFailed": "تعذّرت كتابة النوتات ({stems}): {error}",
      "doneStems": "قُسّم الملف إلى Stems.",
      "doneNotes": "تم: قُسّم الملف إلى Stems، وتحتها {n} نوتة. مسارات النوتات مكتومة الآن: أوقف M على مسار لتسمعه. | تم: قُسّم الملف إلى Stems، وتحتها {n} نوتات. مسارات النوتات مكتومة الآن: أوقف M على مسار لتسمعه.",
      "noNotes": "قُسّم الملف إلى Stems، لكن لم تُسمع فيه أي نوتات."
    },
    "emptyHint": "أضف مسارًا من المكتبة أو آلة أو طبولًا — أو أسقط ملفًا صوتيًا على مسار",
    "exportedAsNewTrack": "نُزّل الملف وأُضيف إلى المكتبة.",
    "exportedNoDownload": "حُفظ في المكتبة (دون تنزيل).",
    "exportedFileOnly": "نُزّل الملف.",
    "exportToLibrary": "إضافته إلى المكتبة أيضًا",
    "exportToLibraryTitle": "احفظ WAV أو MP3 في المكتبة كمقطع جديد أيضًا",
    "exportMissing": "توقّف التصدير: لم يُحمَّل صوت الكليب {names}. استعد المسار أو احذف الكليب. | توقّف التصدير: لم يُحمَّل صوت الكليبات {names}. استعد المسارات أو احذف الكليبات.",
    "exportSilent": "لن يُسمع شيء: كل كليب أو مسار مكتوم. ألغِ كتم شيء وصدّر مرة أخرى.",
    "exportUntitled": "بلا عنوان",
    "exportNothing": "لا شيء للتصدير: كل مسار فارغ أو مكتوم.",
    "exportPacking": "جارٍ حزم الملف…",
    "soundInTrash": "في سلة المحذوفات — استعده من المكتبة",
    "soundInTrashHint": "مقطع المكتبة الذي جاء منه هذا الصوت في سلة المحذوفات. لا يزال يُشغَّل؛ استعد المقطع من المكتبة، وإلا حُذف نهائيًا بعد 30 يومًا.",
    "clipMenu": {
      "label": "كليب",
      "open": "قائمة الكليب",
      "split": "تقسيم عند مؤشر التشغيل",
      "duplicate": "تكرار",
      "linked": "نسخة مرتبطة",
      "linkedHint": "تعديل نوتات إحداها يغيّر كل نسخها",
      "linkedTip": "مرتبط: تعديل واحدة يغيّر كل نسخها",
      "unlink": "تعديل منفصل من الآن",
      "unlinkHint": "يتوقف هذا الكليب عن متابعة نسخه؛ وتبقى النوتات كما هي",
      "repeatTip": "يكرّر موازيره: إذا مُدّ، عزفها مرة أخرى",
      "repeat": "تكرار المحتوى",
      "repeatHint": "إذا مُدّ الكليب أطول، عزف موازيره مرارًا",
      "openNotes": "فتح النوتات",
      "openBeat": "فتح الإيقاع",
      "delete": "حذف",
      "song": "صنع أغنية من هذا اللحن",
      "songHint": "تذهب النوتات إلى «إنشاء»؛ وتضيف هناك الكلمات والأسلوب",
      "songScope": "ما الذي يؤخذ",
      "scopeClip": "هذا الكليب",
      "scopeLane": "المسار كله",
      "withChords": "مع أكوردات المسارات الأخرى",
      "singYue": "غنِّ بـ YuE2",
      "singAce": "غنِّ بـ ACE Music",
      "noEngine": "ثبّت YuE2 أو ACE Music من صفحة «النماذج» لتغنّي لحنًا.",
      "noNotes": "لا توجد في هذا الكليب نوتات للغناء.",
      "replaceNotes": "يحتوي «إنشاء» على نوتات بالفعل. هل تستبدلها؟ يمكنك إعادتها هناك.",
      "rollPattern": "يكرّر الكليب هذه الموازير: التغيير هنا يُسمع في كل تكرار."
    },
    "confirmLeave": "المغادرة دون حفظ؟",
    "recovery": {
      "found": "عُثر على تغييرات غير محفوظة من {time}.",
      "restore": "استعادة",
      "discard": "تجاهل"
    },
    "snapTitle": "محاذاة: تقع الكليبات على الشبكة وتلتصق حوافها بحواف الكليبات المجاورة. اضغط Alt أثناء السحب لعكس ذلك",
    "snapResolution": "خطوة شبكة المحاذاة",
    "snapRes": {
      "auto": "تلقائي",
      "bar": "مازورة",
      "beat": "نبضة",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "ثوانٍ",
    "rulerBars": "موازير",
    "barBeatTitle": "المازورة والنبضة (4/4)",
    "guide": {
      "steps": [
        {
          "title": "أضف مسارات",
          "text": "زر «إضافة مسار» يفتح قائمة: مقطع من المكتبة (كاملًا أو كـ Stems)، أو آلة، أو طبول، أو نوتات، أو MIDI. ويمكن إسقاط ملف من حاسوبك مباشرة على مسار."
        },
        {
          "title": "رتّب الكليبات",
          "text": "اسحب الكليبات وقصّها من حوافها. السكين (C) تقطع الكليب حيث تنقر، والممحاة (E) تزيل القطعة التي تسحب فوقها. يُضبط التلاشي من المقابض عند حواف الكليب."
        },
        {
          "title": "ضبط الإيقاع",
          "text": "حقل BPM يضبط إيقاع المشروع، وزر W على الكليب يلائمه مع ذلك الإيقاع. «محاذاة» تضع الكليبات على الشبكة، ومفتاح «ثوانٍ | موازير» يحدد ما تعدّه المسطرة والشبكة."
        },
        {
          "title": "المكساج",
          "text": "مستوى صوت المسار والبانوراما، وثمانية مؤثرات على كل مسار وعلى الماستر. زر «الميكسر» يُظهر الميكسر."
        },
        {
          "title": "الحفظ",
          "text": "«حفظ» أو Ctrl+S. إذا غادرت الصفحة وفيها تغييرات غير محفوظة، يحذّرك المحرر، وتبقى نسخة احتياطية منها في هذا المتصفح."
        },
        {
          "title": "التصدير",
          "text": "WAV أو MP3 (يُنزَّل، ويُضاف إلى المكتبة إن حُددت الخانة)، أو Stems مع مشروع Reaper أو DAWproject لتُكمل في DAW الخاص بك."
        }
      ],
      "clip": [
        "السحب يحرّك الكليب، وحوافه تقصّه. لا تُضغط الموجة أثناء القص: ترى بالضبط الصوت الباقي. الملف الأصلي لا يتغير أبدًا.",
        "أزرار الكليب تقع فوق الموجة وتظهر عند التمرير أو عند تحديد الكليب؛ والمفعّلة منها ظاهرة دائمًا. M يكتم الكليب، وS يُبقي صوته وحده، وW يلائمه مع إيقاع المشروع، والصليب يحذفه.",
        "مقابض الحواف تضبط التلاشي؛ ومجموعهما لا يزيد على طول الكليب أبدًا. وبدونها تأخذ كل حافة تلاشيًا دقيقًا مدته 15 ms حتى لا يُسمع نقر عند القص. وحيث يتابع كليب مقصوص إلى قطعته التالية مباشرة لا يوجد تلاشٍ، فلا يُسمع القص.",
        "الأدوات في شريط التحكم: التحديد (V) يحرّك الكليبات ويقصّها، والسكين (C) تقطع الكليب حيث تنقر، والممحاة (E) تزيل القطعة التي تسحب فوقها، أو الكليب كله عند النقر. السكين والممحاة تلتصقان بالشبكة وبحواف الكليبات؛ وEsc يعود إلى التحديد.",
        "S يقطع الكليب المحدد عند مؤشر التشغيل، أو كل كليب تحت المؤشر عند عدم تحديد شيء. وCtrl+D يضع نسخة بعد الكليب مباشرة.",
        "الكليبات شفافة قليلًا: تظهر شبكة الخط الزمني من خلالها."
      ],
      "tempo": [
        "يُكتشف إيقاع الكليب عند إضافته، من أول 30 ثانية منه. الكاشف بسيط وقد يخطئ في المواد المعقدة.",
        "W يمدّ الكليب إلى BPM المشروع دون تغيير نغمته.",
        "مع تفعيل «محاذاة» يقع الكليب المسحوب على خط من الشبكة، وبجانب كليب آخر يلتصق بحافته؛ ومع إيقافها تتحرك الكليبات بحرية. اضغط Alt أثناء السحب لعكس ذلك. تُختار خطوة الشبكة بجانب «محاذاة»: تلقائي (تتبع التكبير)، أو مازورة، أو نبضة، أو 1/8، أو 1/16. ومفتاح «ثوانٍ | موازير» يحدد ما تعدّه المسطرة (الموازير والنبضات بحسب BPM المشروع، 4/4).",
        "«تكرار» يكرّر المنطقة على المسطرة: انقلها كاملة أو اسحب حافتيها؛ ومع تفعيل «محاذاة» تقع الحافتان على الشبكة. المنطقة نفسها هي التحديد لمنسّق الذكاء الاصطناعي. انقر على المسطرة خارجها للانتقال."
      ],
      "save": [
        "تُخزَّن المشاريع على هذا الحاسوب؛ و«العودة إلى المشاريع» يفتح القائمة.",
        "يُنتج WAV وMP3 دون اتصال عبر مخطط الصوت نفسه الذي يعزف به المحرر، ثم يُنزَّلان، ويُضافان إلى المكتبة إن حُددت «إضافته إلى المكتبة أيضًا».",
        "«Stems + Reaper (.zip)»: كل مسار كملف WAV مستقل من بداية المشروع، بمستوى صوته وبانورامته ومؤثراته، مع مشروع Reaper بالإيقاع.",
        "DAWproject: المجموعة نفسها بالصيغة المفتوحة لـ Bitwig Studio وStudio One وCubase."
      ],
      "tips": [
        "أسرع بداية: في «مقطع من المكتبة» انقر «كـ Stems» فيصل المقطع كأربعة مسارات.",
        "فعّل «محاذاة»، واضبط BPM، وحوّل المسطرة إلى موازير: فتقع القصّات والتحريكات على النبضات.",
        "Ctrl+Z يتراجع عن أي شيء، بما فيه التقسيم إلى Stems واختيار نسخ المنسّق.",
        "المساحة ضيقة؟ اطوِ الميكسر بزر «الميكسر» أو اسحب اللوحات من مقبضها ⋮⋮."
      ],
      "limits": [
        "لا يُحفظ المشروع إلا بـ «حفظ» أو Ctrl+S. يحتفظ هذا المتصفح بنسخة احتياطية من التغييرات غير المحفوظة ويعرضها عليك في المرة التالية التي يُفتح فيها المشروع.",
        "يتذكر التراجع آخر 30 خطوة.",
        "كاشف الإيقاع بسيط: في المواد المعقدة تحقق من BPM بالأذن.",
        "يتبع ملف DAWproject مواصفات الصيغة، لكنه لم يُجرَّب في كل DAW."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "تشغيل وإيقاف مؤقت"
        },
        {
          "keys": "S",
          "action": "قصّ الكليب المحدد عند مؤشر التشغيل، أو كل كليب تحته عند عدم تحديد شيء"
        },
        {
          "keys": "V / C / E",
          "action": "الأداة: تحديد، سكين، ممحاة"
        },
        {
          "keys": "Del / Backspace",
          "action": "حذف الكليب المحدد"
        },
        {
          "keys": "Ctrl+D",
          "action": "تكرار الكليب المحدد"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "نسخة مرتبطة من الكليب المحدد: تبقى نوتاته واحدة في الاثنين"
        },
        {
          "keys": "Ctrl+Z",
          "action": "تراجع، حتى 30 خطوة"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "إعادة"
        },
        {
          "keys": "Ctrl+S",
          "action": "حفظ المشروع"
        },
        {
          "keys": "Esc",
          "action": "مسح التحديد والعودة إلى أداة التحديد"
        },
        {
          "keys": "← →",
          "action": "مؤشر التشغيل بخطوة شبكة واحدة، وأربع مع Shift"
        },
        {
          "keys": "Home / End",
          "action": "إلى البداية أو النهاية"
        },
        {
          "keys": "+ / −",
          "action": "تكبير وتصغير"
        },
        {
          "keys": "?",
          "action": "هذه الورقة"
        },
        {
          "keys": "Tab",
          "action": "الكليب أو المسار أو المقبض التالي"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "نقل بخطوة شبكة أو 0.1 s؛ وبـ 0.01 s مع Alt"
        },
        {
          "keys": "Shift+← →",
          "action": "تقصير الكليب أو إطالته"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "الدخول إلى الكليب: أزراره وتلاشيه وقصّه (Esc للخروج)"
        },
        {
          "keys": "Tab, ← →",
          "action": "نقل حافة التكرار"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl + العجلة",
          "action": "تكبير وتصغير"
        },
        {
          "keys": "Alt + العجلة",
          "action": "ارتفاع المسار"
        },
        {
          "keys": "نقرة السكين",
          "action": "قصّ الكليب في ذلك الموضع"
        },
        {
          "keys": "سحب الممحاة",
          "action": "إزالة تلك القطعة من الكليب؛ والنقر يزيل الكليب كله"
        },
        {
          "keys": "Alt + السحب",
          "action": "كليب أو حافة أو منطقة التكرار: المغناطيس بالعكس"
        },
        {
          "keys": "Shift + السحب",
          "action": "تمرير الخط الزمني؛ وزر الوسط يعمل أيضًا"
        },
        {
          "keys": "النقر على المسطرة",
          "action": "الانتقال (خارج منطقة التكرار)"
        },
        {
          "keys": "ملف على مسار",
          "action": "إضافة كليب من حاسوبك في ذلك الموضع"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "الأسهم تحرّكه. Enter: أزراره ومقابضه (أعلى وأسفل بينها، وEsc للخروج). Shift+F10: قائمته.",
    "trackColor": "لون المسار: {color}. انقر للتغيير",
    "trackColorTitle": "لون المسار",
    "colors": {
      "purple": "بنفسجي",
      "blue": "أزرق",
      "cyan": "سماوي",
      "emerald": "زمردي",
      "green": "أخضر",
      "yellow": "أصفر",
      "orange": "برتقالي",
      "red": "أحمر",
      "pink": "وردي",
      "slate": "رمادي أردوازي"
    },
    "volume": "مستوى الصوت",
    "warpClip": "ملاءمة مع إيقاع المشروع",
    "warpClipBpm": "ملاءمة مع إيقاع المشروع (إيقاع الكليب: {bpm} BPM)"
  },
  "library": {
    "title": "مقطع من المكتبة",
    "filterAllTip": "الأغاني والمقاطع؛ ونسخ الذكاء الاصطناعي والعينات لها تبويباتها الخاصة",
    "filters": {
      "all": "المقاطع"
    }
  },
  "create": {
    "startAndCreateByNotes": "تشغيل {name} وإنشاء من النوتات",
    "assistant": {
      "open": "الكتابة بالمساعد",
      "openShort": "المساعد",
      "title": "المساعد",
      "subtitle": "يكتب الكلمات والأسلوب في استمارة {engine}",
      "subtitleStyle": "يكتب الأسلوب في استمارة {engine}",
      "idea": "الفكرة",
      "placeholder": {
        "song": "مثلًا: synth-pop عن مدينة ليلية تحت المطر",
        "music": "مثلًا: lo-fi دافئ للمذاكرة في أمسية ماطرة"
      },
      "what": "ماذا يكتب",
      "field": {
        "style": "الأسلوب",
        "lyrics": "الكلمات",
        "tempo": "الإيقاع والمقام"
      },
      "keepHint": "ما لم تحدده يبقى في الاستمارة كما هو.",
      "gpu": "يكتب {model} على بطاقة الرسوميات: يُفرَّغ {engine} في هذه الأثناء.",
      "noun": {
        "style": "الأسلوب",
        "description": "الوصف",
        "lyrics": "الكلمات",
        "tempo": "الإيقاع مع المقام"
      },
      "and": " و ",
      "replaceOne": {
        "style": "في الاستمارة أسلوب بالفعل: سيُستبدل.",
        "description": "في الاستمارة وصف بالفعل: سيُستبدل.",
        "lyrics": "في الاستمارة كلمات بالفعل: ستُستبدل.",
        "tempo": "في الاستمارة إيقاع ومقام بالفعل: سيُستبدلان."
      },
      "replaceMany": "في الاستمارة بالفعل {list}: ستُستبدل.",
      "replaceUndo": "زر واحد يعيدها.",
      "enter": "كتابة",
      "cancel": "إلغاء",
      "write": "كتابة في الاستمارة",
      "replace": "استبدال في الاستمارة",
      "close": "إغلاق",
      "needIdea": "اكتب الفكرة أولًا",
      "needField": "حدّد ما يُكتب",
      "busy": "يكتب المساعد الآن في استمارة {engine}. انتظره أو أوقفه.",
      "missingLead": "يكتب المساعد الكلمات والأسلوب من عبارة واحدة. ويحتاج إلى نموذجه (من {size})، يُنزَّل مرة واحدة.",
      "missingHint": "إلى ذلك الحين، املأ الاستمارة بنفسك.",
      "missingHintExamples": "إلى ذلك الحين، املأ الاستمارة بنفسك أو خذ أحد الأمثلة.",
      "download": "تنزيل في «النماذج»",
      "stage": {
        "unloading": "جارٍ تفريغ المحرك…",
        "starting": "جارٍ البدء…",
        "queued": "في الانتظار…",
        "loading": "جارٍ تحميل النموذج…",
        "classifying": "جارٍ قراءة الفكرة…",
        "writing": "جارٍ كتابة الوصف",
        "retrying": "جارٍ الكتابة من جديد",
        "done": "تم"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "إيقاف",
      "stopping": "جارٍ الإيقاف…",
      "progress": "يكتب المساعد في الاستمارة",
      "filled": "ملأ المساعد: {list}",
      "preset": "غيّر القالب «{name}» الاستمارة",
      "failed": "تعذّر على المساعد الكتابة: {error}",
      "openAgain": "فتح مرة أخرى",
      "dismiss": "إخفاء"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "كل تشغيل صف من النسخ. يمكنك الاستماع بينما تُصنع التالية.",
    "takesRail": {
      "waiting": "بالانتظار: {n}"
    },
    "phone": {
      "tabs": "الأغنية والجلسة",
      "song": "الأغنية",
      "session": "الجلسة {n}",
      "engine": "المحرك"
    },
    "notes": {
      "byChords": "أكوردات من النوتات",
      "byChordsTip": "لم يكن في النوتات لحن للآلة، فدخلت النسخةَ الأكوردات والإيقاع والمقام فقط"
    },
    "takeMenu": "إجراءات النسخة {n}"
  },
  "libraryPage": {
    "yueLicence": "YuE2: مجاني للمبدعين الأفراد، تجاريًا أيضًا",
    "yueLicenceHint": "يجوز لمن يعمل بصفته الشخصية نشر أغاني YuE2 وبيعها وتحقيق الدخل منها؛ وتحتاج الشركة إلى ترخيص من مؤلفي YuE2. المقطوعات بلا غناء المصنوعة بالمحوّل للاستخدام غير التجاري. التفاصيل: «النماذج والتراخيص»."
  },
  "sheet": {
    "inspector": "الإعدادات",
    "inspHide": "إخفاء",
    "inspHideTip": "إخفاء الإعدادات",
    "inspShow": "الإعدادات",
    "inspShowTip": "إظهار كل الإعدادات",
    "changedN": "تغيّر: {n}",
    "changedTip": "تُرسَل الإعدادات المتغيرة أيضًا: افتح الضبط الدقيق",
    "done": "تم",
    "newSong": "أغنية جديدة",
    "soundEdit": "{label}: تعديل، {n} وسوم",
    "soundFold": "{label}: طيّ",
    "style": "الأسلوب",
    "styleEdit": "{label}: تعديل",
    "styleHint": {
      "yue2": "وسوم مفصولة بفواصل · بالإنجليزية، ولغة الأغنية أولًا",
      "ace_step": "وسوم أو جمل · بالإنجليزية",
      "ace_step_simple": "الأغنية في عبارة · بأي لغة",
      "ace_music": "وصف بعبارات · بالإنجليزية",
      "stable_audio": "وصف بعبارات · الإنجليزية أفضل"
    },
    "styleKept": "كما كُتب",
    "melody": "اللحن",
    "length": "الطول",
    "params": "المعاملات",
    "fine": "الضبط الدقيق",
    "quality": "الجودة",
    "seed": "Seed",
    "tempo": "الإيقاع",
    "steps": "الخطوات",
    "model": "النموذج",
    "byEngine": "يكتبه {engine}",
    "was": "كان {v}",
    "less": "{name}: أقل",
    "more": "{name}: أكثر",
    "preset": "القالب",
    "modelSub": "الدقة والخطوات",
    "after": "بعد الأغنية",
    "sections": "الأقسام",
    "rangeHint": "تقريبًا، من أغانيك السابقة: كم ثانية يستغرقها السطر عادةً",
    "byEngineMelody": "يكتب {engine} اللحن",
    "drawInNotes": "ارسمه في «النوتات»",
    "changedLines": "تغيّر النص بعد النوتات ({n} أسطر): تقع الكلمات الجديدة على اللحن القديم، وليس لها شريط نوتات.",
    "lineNotes": "لحن السطر \"{line}\": افتح في «النوتات»",
    "withMelody": "مع لحن",
    "textOnly": "النص فقط",
    "melodyView": "اللحن بجانب الكلمات",
    "byDefault": "الافتراضي",
    "description": "الوصف",
    "start": {
      "title": "من أين نبدأ",
      "lead": "لا كلمات بعد؟ صِف الأغنية بعبارة واحدة، فيكتب المساعد الكلمات والأسلوب.",
      "describe": "صِف الفكرة",
      "verseShort": "مقطع",
      "chorus": "كورس",
      "examples": [
        "تهويدة لابنتي، غيتار هادئ",
        "نشيد روك عن الجبال، صوت رجالي",
        "Synth-pop عن مدينة ليلية تحت المطر"
      ],
      "example": "مثال",
      "paste": "الصق نصك",
      "verse": "ابدأ بمقطع"
    }
  },
  "formMode": {
    "groups": {
      "sound": "الصوت",
      "melodyLength": "اللحن والطول",
      "modelLength": "النموذج والطول"
    },
    "params": {
      "title": "المعاملات",
      "changed": "تغيّر: {n}",
      "resetAll": "إعادة ضبط الكل",
      "random": "عشوائي",
      "stepsTitle": "خطوات فك الترميز: كلما زادت كان الناتج أنقى لكنه أبطأ",
      "main": "الرئيسية"
    },
    "ownHint": "تغيّرت القيم يدويًا في الإعدادات."
  },
  "score": {
    "chords": {
      "singLockedTip": "الخطة مضبوطة يدويًا في الاستمارة: نافذة «كل المعاملات»، صف «الخطة». لتترك القرار لهذه الخانة أعدها إلى «تلقائي» هناك."
    },
    "workspace": {
      "close": "إغلاق النوتات",
      "closeTip": "أغلق النوتات؛ تبقى في الاستمارة"
    }
  },
  "aiPart": {
    "noModelShort": "المقاطع تحتاج إلى النموذج الأساسي لـ ACE-Step (نموذج turbo لا يضيف مقاطع). نزّله من صفحة «النماذج»، ثم أعد تشغيل ACE-Step.",
    "openModels": "فتح النماذج",
    "why": {
      "engine": "شغّل {engine} أولًا (أعلاه).",
      "starting": "{engine} قيد التشغيل…",
      "model": "لا يوجد نموذج منزَّل لهذا النوع."
    },
    "lyricsHelp": {
      "tips": [
        "«لغة الغناء» على «تلقائي» تقرأ الحروف: الكيريلية تُغنّى روسية (وأوكرانية إن وُجدت і أو ї أو є أو ґ)، واللاتينية إنجليزية. للإسبانية والألمانية وغيرها اختر اللغة يدويًا.",
        "اجعل كمية النص تناسب الطول: مقطعان وكورسان يناسبان نحو دقيقتين، وسطران لنطاق من 15 ثانية. الكلمات الكثيرة على الوقت تُضغط.",
        "الغناء الداعم: اكتب فقط ما يغنّيه المغنون الداعمون، مثل ثيمة الكورس أو أصداء المغني الرئيسي، لا نص المغني الرئيسي كله.",
        "Repaint وContinue وCover: اكتب الكلمات التي يجب أن تُغنّى في النطاق. وإن لم يكن فيه غناء فاترك الحقل فارغًا.",
        "كلمات الكورس نفسها في كل مرة تساعد النموذج على إبقاء لحن الكورس نفسه.",
        "الأسطر القصيرة من 6 إلى 10 مقاطع لفظية تلائم اللحن بشكل أكثر قابلية للتوقع من الطويلة."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "يصنع Stable Audio 3 مقطوعات آلية ومؤثرات صوتية، وعليه تقوم إعادة الرسم والمواصلة وCover في المحرر. والسامبلر في المحرر يحتاج إلى نموذجه medium لصنع آلاتك وأطقم طبولك ولوباتك الخاصة. يتم ذلك في خطوتين: ثبّت المحرك أولًا، ثم نزّل نموذجًا؛ والنماذج الرئيسية الثلاثة تحتاج إلى تسجيل الدخول إلى Hugging Face."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "مساعد الوصف نموذج لغوي محلي هو Qwen3.5. يلتزم بالفكرة ويكتب الكلمات بلغة الفكرة أو باللغة التي تختارها. يُنزَّل نموذجه من صفحة «النماذج».",
        "في ACE-Step يمكن لنموذج ACE-Step اللغوي نفسه أن يكتب الوصف أيضًا أثناء عمل المحرك. وهو أسرع، عادةً 5–20 ثانية، لكنه يحيد عن الفكرة أكثر.",
        "تُؤخذ لغة الكلمات افتراضيًا من حروف الفكرة؛ ويمكنك اختيارها تحت «المزيد»، وكذلك من يكتب الوصف. وفي صفحة «إنشاء» هي في نافذة المساعد."
      ],
      "after": [
        "نسخة أخرى تكتب الوصف من جديد من الفكرة نفسها.",
        "«فتح في الاستمارة» يضع الوصف في استمارة المحرك في صفحة «إنشاء» بكل إعداداتها.",
        "تبقى الفكرة والوصف عند مغادرة الصفحة أو إعادة تحميلها. بعد «توليد» تُمسحان لفكرة أخرى؛ و«إعادة تعيين» تمسحهما يدويًا.",
        "في صفحة «إنشاء» تذهب الفكرة نفسها إلى نافذة المساعد (زر «الكتابة بالمساعد» في رأس استمارتي YuE2 وACE Music وفي «كلمات خاصة» في ACE-Step): حدّد ما يُكتب، و«كتابة في الاستمارة» يضعه مباشرة في الاستمارة، و«أعد ما كان» يستعيد الاستمارة. وحيث تطلب الاستمارة وصفًا بنفسها («من وصف» في ACE-Step، وStable Audio) يقع الزر ✦ في زاوية الحقل ويكتب مما فيه."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "يتيح لـ YuE2 صنع مقطوعات آلية، أغانٍ بلا غناء. LoRA من Mothersuperior بترخيص CC BY-NC 4.0؛ وبطاقة نموذجه تسمح بالاستخدام غير التجاري فقط."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "بالإنجليزية، مثلًا: female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "بلا كلمات تعني مقطوعة آلية.",
    "chordsOnlyNotice": "بلا كلمات تحمل الآلة اللحن، وليس للنوتات جزء لها: ستدخل النسخةَ الأكوردات فقط.",
    "examples": {
      "short": "أمثلة"
    },
    "autoModel": "تلقائي",
    "metre": "الميزان"
  },
  "notesHelp": {
    "openTipAce": "بكلمات بسيطة: كيف ترسم لحنًا وكيف يغنّيه ACE Music",
    "sections": {
      "what": {
        "expertIntro": "خلف الخانات «خطة اللحن». يمكنك اختيارها يدويًا أيضًا: نافذة «كل المعاملات»، صف «الخطة». وهي على «تلقائي» افتراضيًا، فتختار الخانات الخطة. الخطة المختارة يدويًا هي الأقوى: تبقى الخانات في مكانها لكن لا يمكن تغييرها حتى تعيد الصف إلى «تلقائي». تُعلَّم الخطة الحالية في الجدول."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "ما النوتات ولماذا يحتاجها ACE Music",
        "p": [
          "النوتات هي لحن الأغنية مرسومًا كأشرطة: أي صوت يُغنّى ومتى يبدأ وكم يمتد. لا تحتاج إلى قراءة النوتة الموسيقية — يكفي أن تسمع أي الأصوات أعلى وأيها أخفض.",
          "<b>بدون نوتات</b> يؤلف ACE Music اللحن بنفسه. يكتب أولًا خطة الأغنية: الإيقاع والمقام والميزان والطول. ومع تفعيل «اكتب النوتات أولاً» يكتب بعدها نوتات، ثم الموسيقى. كل نسخة مختلفة.",
          "<b>مع النوتات</b> لا يكتب ACE Music نوتات من عنده: يأخذ نوتاتك ويصنع الموسيقى منها. يأخذ الإيقاع والمقام والميزان من النوتات، وتحسب الاستمارة منها طول النسخة أيضًا. لم نقِس بعد مدى دقة إصابة النموذج لكل نوتة: اصنع نسختين أو ثلاثًا واختر الأفضل.",
          "في الاستمارة تُحفظ النوتات كنص ABC — النوتات نفسها مكتوبة بحروف. يكتبه المحرر عنك؛ ولا حاجة إلى لمسه."
        ],
        "choiceTitle": "اللحن في استمارة ACE Music",
        "choice": [
          "<b>«ACE Music يبتكره»</b> — يؤلف النموذج اللحن بنفسه. ومع «اكتب النوتات أولاً» يكتب نوتات ثم يغنّي عليها: أبطأ، لكن النوتات تُحفظ مع النسخة وتُفتح هنا.",
          "<b>«ACE Music يكتب وأنا أصحّح»</b> — النوتات فقط، بلا صوت. تُفتح هنا: استمع وصحّح وانقر «إنشاء من النوتات». «اكتب النوتات» على شاشة «النوتات» الفارغة يفعل الشيء نفسه.",
          "<b>«لحني»</b> — تُغنّى الأغنية على النوتات من هنا: مرسومة أو مستوردة أو مكتوبة بالنموذج أو مأخوذة من نسخة.",
          "<b>«كوفر لمقطوعة»</b> — أغنية بأسلوب آخر على لحن مقطع وأكورداته. المقطع بلا نوتات تُكتب نوتاته أولًا.",
          "ACE Music ليس فيه خانة «غنِّ بأوتار النوتات»: يأخذ النوتات كاملة، اللحن والأكوردات."
        ]
      },
      "lanes": {
        "p": [
          "للنوتات مساران. <b>Vocal</b> (نوتات وردية-أرجوانية) ما يغنّيه المغني. <b>Instrument</b> (فيروزية) خط لحني واحد لآلة: المقدمة والفواصل والخاتمة.",
          "يكتب القلم في المسار النشط — انقر الآخر للتبديل. «كتم» و«هذا المسار فقط» يغيّران ما تسمعه هنا فقط؛ ولا يؤثران في الأغنية.",
          "<b>لماذا تكون الآلة صامتة عادةً أثناء الغناء.</b> هكذا يكتب ACE Music النوتات بنفسه: في نوتاته تعزف الآلة تقريبًا دائمًا حيث لا يوجد صوت. يشير الفحص إلى الموازير التي يصدح فيها الاثنان. هذه ملاحظة لا خطأ.",
          "الطبول والباص والمرافقة لا تحتاج إلى رسم: يعزفها ACE Music بنفسه من الأسلوب والأكوردات."
        ],
        "voice": [
          "مفتاح رجل / امرأة على مسار Vocal يحدد نطاقًا مريحًا للمغني. النوتات خارجه تأخذ إطارًا أحمر، ويعرض الفحص إعادتها. إذا كان الأسلوب يقول female أو female vocals يضبط المفتاح نفسه.",
          "<b>هذه النطاقات تناسب ACE Music أيضًا.</b> في النوتات التي يكتبها بنفسه تقع تقريبًا كل نوتات الغناء داخلها: 95 من 100 للصوت الرجالي، و98 من 100 للنسائي.",
          "عند استيراد MIDI يحرّك «ملاءمة الأوكتاف مع الصوت» جزء الغناء بأوكتافات كاملة إلى هذا النطاق."
        ]
      },
      "key": {
        "tempo": [
          "<b>الإيقاع</b> هو عدد النبضات في الدقيقة (BPM). 70–90 هادئ، و95–120 متوسط، و130 فما فوق سريع. يأخذ ACE Music الإيقاع من النوتات ويكتبه في خطة الأغنية.",
          "<b>الميزان</b> هو عدد النبضات في المازورة. 4/4 هو أغلب البوب والروك، و3/4 الفالس، و6/8 إحساس متمايل، والأغاني الهادئة. لست متأكدًا؟ أبقِ 4/4.",
          "<b>الطول</b> هو عدد موازير الأغنية. تحسب استمارة ACE Music طول النسخة من النوتات وتضيف ثانيتين للخاتمة. لا يكتب ACE Music أغاني أطول من 10 دقائق."
        ]
      },
      "chords": {
        "p": [
          "<b>الأكورد</b> عدة أصوات تُعزف معًا. وتقوم عليه المرافقة: الغيتار والمفاتيح والباص. تقف الأكوردات في صف فوق النوتات، عادةً أكورد في كل مازورة.",
          "انقر أكورد المازورة (أو موضعًا فارغًا في الصف) لاختيار غيره. تأتي <b>الملائمة</b> أولًا: أكوردات مقامك. وتحتها «شائعة في الصغير» أو «شائعة في الكبير» و«المزيد» للتجريب. «استماع» يعزف الأكورد، و«اثنان في المازورة» يقسم المازورة إلى أكوردين.",
          "لست متأكدًا مما تختار؟ أبقِ ما يضعه «الرسم من الصفر»: تتابع مجرَّب من أربعة أكوردات.",
          "<b>للموسيقيين</b> — المفتاح تحت الشبكة يعرض الأرقام الرومانية عند الأكوردات (I وIV وV وvi…): درجة الأكورد في المقام. هذا لمن يعرف النظرية؛ ولا يحتاجه غيرهم."
        ],
        "singNote": "يأخذ ACE Music النوتات كاملة، بأكورداتها: ليس فيه خانة «غنِّ بأوتار النوتات». وفي نوتاته الخاصة يضع أكوردًا في كل مازورة أيضًا."
      },
      "parts": {
        "p": [
          "تتألف الأغنية من أجزاء: مقدمة، مقطع، ما قبل الكورس، كورس، جسر، فاصل، خاتمة. وهي في المحرر الشريط الملوّن فوق الموازير.",
          "ترتبط الأجزاء بالوسوم في الكلمات: [Verse] مقطع، [Chorus] كورس، [Bridge] جسر وهكذا. يتلقى ACE Music الكلمات منفصلة عن النوتات ويوزّع الأسطر على النوتات بنفسه. تساعدك الأجزاء في النوتات على رؤية هل لكل جزء موازير كافية، ويقارنها الفحص بوسوم الكلمات.",
          "النقر على جزء يفتح قائمته: النوع والاسم و«تكرار القسم» (كورس ثانٍ في ثانية)، و«إضافة قسم بعده»، و«عرض القسم كاملًا»، و«احذف مع موازيره». ويمكن سحب حافة الجزء.",
          "<b>«وسم الأقسام بحسب الكلمات».</b> بعد استيراد MIDI لا توجد أجزاء عادةً. إن كان في الكلمات وسوم يعرض المحرر تعليم النوتات بها بزر واحد: تُقسَّم الموازير بوسوم الكلمات بالترتيب."
        ],
        "tip": "المعتاد في نوتات ACE Music: المقدمة والجسر 4–16 مازورة، والمقطع والكورس 8–16."
      },
      "start": {
        "ways": [
          {
            "title": "الرسم من الصفر",
            "text": "اختر مقامًا وإيقاعًا وميزانًا، فيبني المحرر هيكلًا من الكلمات: أجزاء حسب وسوم [Verse] و[Chorus]، وعددًا مناسبًا من الموازير، وأكوردات مؤقتة. يبقى فقط رسم لحن الغناء بالقلم. أفضل طريقة حين يكون اللحن في رأسك."
          },
          {
            "title": "من أغنية…",
            "text": "اختر ملفًا صوتيًا فيدوّن SheetSage2 لحنه وأكورداته وأجزاءه. يستغرق دقيقة أو دقيقتين. يحتاج إلى YuE2 مثبّتًا: يعمل SheetSage2 داخله. الأفضل على مقطع بصوت واضح، بلا جوقة ولا ضجيج."
          },
          {
            "title": "استيراد MIDI",
            "text": "أسقط ملف .mid من DAW أو برنامج تدوين أو موقع. في نافذة الاختيار حدّد أي جزء يصبح Vocal وأيّه Instrument؛ تُحذف الطبول وغيرها، ومن الأكوردات تؤخذ أعلى نوتة. «ملاءمة الأوكتاف مع الصوت» تنقل اللحن إلى نطاق الصوت. حقل الإيقاع: كثيرًا ما تُحفظ التدوينات عند 120 BPM مع أن الأغنية أسرع أو أبطأ — أدخل الإيقاع الحقيقي فتقع النوتات حيث تُسمع."
          }
        ],
        "sparse": "في نوتاته الخاصة يكتب ACE Music نحو نوتة واحدة لكل مقطع لفظي. إذا كان في تدوين MIDI نوتات أقل بكثير من مقاطع الكلمات (وهذا يحدث كثيرًا في التدوين الآلي) فلن تكفي النوتات الكلمات. ينبّه الفحص إلى ذلك. أكمل اللحن في البيانو رول أو عرض «حسب الكلمات» — أو خذ النوتات «من أغنية…».",
        "also": [
          "<b>اعزف على البيانو</b> — على لوحة المفاتيح التي على الشاشة أو لوحة MIDI: تُكتب النوتات واحدة بعد أخرى من المؤشر.",
          "<b>الصق ABC</b> — إن كان اللحن موجودًا أصلًا كـ ABC (قائمة الاستيراد).",
          "<b>دع ACE Music يكتبه</b> — «اكتب النوتات» على شاشة «النوتات» الفارغة: يكتب النموذج النوتات فقط، بلا صوت، من الكلمات والأسلوب في الاستمارة.",
          "<b>نوتات نسخة</b> — لنسخة ACE Music فيها نوتات زر «فتح النوتات»: تُفتح للعرض فقط. «غنِّ على هذه النوتات» يأخذها إلى الاستمارة. و«أعد من المازورة N» يصنع نسخة جديدة: تبقى النوتات حتى تلك المازورة ويكتب النموذج الباقي من جديد."
        ]
      },
      "checks": {
        "toc": "فحص لـ ACE Music",
        "title": "فحص لـ ACE Music",
        "rows": [
          {
            "check": "لا مقام أو إيقاع؛ لن يأخذهما ACE Music من النوتات…",
            "means": "يأخذ ACE Music المقام والميزان والإيقاع من ترويسة النوتات. يقرأ المقام كبيرًا أو صغيرًا فقط، والميزان بالأرقام (4/4)، والإيقاع مثل Q:1/4=95.",
            "fix": "اختر المقام والإيقاع من الشرائح في الأعلى: يكتبها المحرر بالشكل الصحيح."
          },
          {
            "check": "موازير بلا أكورد",
            "means": "في نوتاته الخاصة يضع ACE Music أكوردًا في كل مازورة.",
            "fix": "انقر «إصلاح» دون قلق: ينتقل الأكورد السابق إلى الموازير الفارغة."
          },
          {
            "check": "لا نوتات في Vocal",
            "means": "لا يوجد لحن للصوت.",
            "fix": "ارسم اللحن بالقلم أو استخدم إحدى البدايات السريعة."
          },
          {
            "check": "نوتات أقل من المقاطع اللفظية في الكلمات",
            "means": "في نوتاته الخاصة يكتب ACE Music نحو نوتة لكل مقطع لفظي، وهنا لن تكفي النوتات الكلمات.",
            "fix": "أضف نوتات (في عرض «حسب الكلمات»، زر «إضافة») أو استخدم «من أغنية…»."
          },
          {
            "check": "نوتات فوق الصوت أو تحته",
            "means": "صعب على المغني. في نوتات ACE Music الخاصة تقع تقريبًا كل نوتات الغناء في هذا النطاق.",
            "fix": "تحقق أولًا من اختيار الصوت الصحيح، رجل أو امرأة. ثم انقر «إصلاح»: ينتقل اللحن بالأوكتافات إلى النطاق."
          },
          {
            "check": "الأقسام لا تطابق الكلمات",
            "means": "ملاحظة: أجزاء في النوتات أكثر أو أقل من وسوم الكلمات. يوزّع ACE Music الأسطر بنفسه، لكن قد ينقص جزءًا موازير.",
            "fix": "«إصلاح» يضيف الأجزاء الناقصة في النهاية — ثم تحقق من الترتيب. احذف الأجزاء الزائدة بنفسك أو عدّل الوسوم في الكلمات."
          },
          {
            "check": "الآلة تعزف مع الصوت",
            "means": "ملاحظة لا خطأ: في نوتاته الخاصة نادرًا ما يترك ACE Music الآلة تعزف فوق الصوت.",
            "fix": "لا شيء، إن كان مقصودًا. وإلا امسح نوتات الآلة في تلك الموازير."
          },
          {
            "check": "الأغنية أطول من 10 دقائق حسب النوتات",
            "means": "يكتب ACE Music أغنية من 600 ثانية على الأكثر: ما بعدها لن يُسمع.",
            "fix": "قصّر الأغنية: احذف موازير أو جزءًا مكررًا."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "أريد الكورس أعلى",
            "steps": [
              "أظهر الكورس: انقر جزء Chorus ← «عرض القسم كاملًا».",
              "بأداة «تحديد» ارسم إطارًا حول نوتات الكورس في مسار Vocal.",
              "اضغط ↑: كل ضغطة نصف نغمة لأعلى. 3–5 أنصاف نغمات تُسمع بوضوح؛ وShift + ↑ يقفز أوكتافًا.",
              "أو في عرض «حسب الكلمات»: أزرار «السطر درجة سلّم للأعلى» عند كل سطر من الكورس.",
              "انظر إلى الفحص: يجب ألا تخرج النوتات من نطاق الصوت."
            ]
          },
          {
            "title": "الأغنية لا تتبع النوتات",
            "steps": [
              "تحقق من اختيار «اللحن» في الاستمارة: يجب أن يكون «لحني» لا «ACE Music يبتكره».",
              "افتح الفحص. من الأسباب الشائعة «نوتات أقل من المقاطع اللفظية» و«الأقسام لا تطابق الكلمات».",
              "نوتة لكل مقطع لفظي: في عرض «حسب الكلمات» يجب أن يطابق عدّاد كل سطر.",
              "اصنع 2–3 نسخ: لا يزال النموذج يرتجل قليلًا، وعادةً تكون إحدى النسخ أقرب."
            ]
          },
          {
            "title": "اللحن ممل",
            "steps": [
              "ارفع الكورس 3–5 أنصاف نغمات فوق المقطع — هذا ما يجعله «يقلع».",
              "امزج نوتات طويلة وقصيرة: بضع نوتات قصيرة ثم نوتة طويلة في نهاية السطر.",
              "أضف قفزة: نوتة أعلى بوضوح من جاراتها، على أهم كلمة.",
              "كرّر عبارة جيدة بـ Ctrl+C وCtrl+V. التكرار يجعل اللحن عالقًا في الذهن.",
              "أنهِ السطر بنوتة من المقام (صف مضاء) — فتبدو العبارة تامة."
            ]
          },
          {
            "title": "الكلمات لا تتسع",
            "steps": [
              "افتح «حسب الكلمات»: السطر المزدحم يعرض «نوتات ناقصة».",
              "انقر «إضافة» — تُقسَّم أطول النوتات.",
              "أو قسّم النوتات الطويلة بنفسك بأداة القص (C).",
              "إن بقي السطر مزدحمًا فامنحه مساحة أكبر: اسحب حافة الجزء أو استخدم «إضافة قسم بعده». أو قصّر سطر الكلمات."
            ]
          },
          {
            "title": "أريد لحن أغنية أخرى",
            "steps": [
              "لديك ملف صوتي — «من أغنية…»: يدوّن SheetSage2 اللحن والأكوردات.",
              "لديك MIDI — «استيراد MIDI»: اختر جزء الغناء كـ Vocal، وفعّل «ملاءمة الأوكتاف مع الصوت» وأدخل الإيقاع الحقيقي للأغنية.",
              "هي نسخة أصلًا — «فتح النوتات» على النسخة، ثم «غنِّ على هذه النوتات».",
              "أو «كوفر لمقطوعة» في الاستمارة: تتبع الأغنية الجديدة لحن المقطع وأكورداته.",
              "بعد الاستيراد: «وسم الأقسام بحسب الكلمات»، ثم الفحص.",
              "على الأرجح ستقع كلماتك بشكل مختلف عن الأصل — عدّلها في عرض «حسب الكلمات»."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "هل أحتاج إلى قراءة النوتة الموسيقية؟",
            "a": "لا. يكفي أن تسمع «أعلى — أخفض» و«أطول — أقصر». فعّل «السلّم» ولن تكون هناك نوتات خاطئة."
          },
          {
            "q": "هل تُحفظ النوتات في مكان ما؟",
            "a": "نعم، هي نوتات الاستمارة: كل تغيير يذهب مباشرة إلى الاستمارة، وCtrl+Z يتراجع عنه. لا حفظ منفصل — انقر «إنشاء من النوتات» فيأخذها ACE Music."
          },
          {
            "q": "كم ستطول الأغنية؟",
            "a": "بقدر موازيرها، مع ثانيتين للخاتمة. عند إيقاع 95 في 4/4 تستغرق المازورة نحو 2.5 ثانية: 16 مازورة نحو 40 ثانية، و64 مازورة نحو 2.7 دقيقة. يكتب ACE Music 10 دقائق على الأكثر."
          },
          {
            "q": "لماذا لم يغنِّ ACE Music نوتاتي بالضبط؟",
            "a": "يتبع النموذج النوتات، لكنه ليس سينثسايزر: قد يزخرف اللحن أو يزيح مقطعًا. إن اختلف كثيرًا فانظر وصفة «الأغنية لا تتبع النوتات»."
          },
          {
            "q": "هل أحتاج إلى رسم الطبول والباص؟",
            "a": "لا. الصوت فقط، وإن شئت خط آلة في المقدمة والفواصل. يعزف ACE Music الباقي من الأسلوب."
          },
          {
            "q": "ما نص ABC في اللوحة الجانبية؟",
            "a": "النوتات نفسها مكتوبة بحروف — وهذا ما يتلقاه ACE Music. يكتب نوتاته الخاصة بالصيغة نفسها. يكتبه المحرر بنفسه؛ عدّله يدويًا فقط إن كنت تعرف الصيغة."
          },
          {
            "q": "كيف أستمع دون صنع أغنية؟",
            "a": "Play (Space) يعزف النوتات على البيانو. المترونوم ينقر النبضات، وLoop يكرّر الموازير المعلَّمة."
          },
          {
            "q": "هل يمكنني أخذ نوتات نسخة منتهية؟",
            "a": "نعم: «فتح النوتات» على نسخة يفتحها للعرض فقط. «غنِّ على هذه النوتات» يأخذها إلى الاستمارة، ولنسخة ACE Music أيضًا «أعد من المازورة N»."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "يشغّل النوتات للنسخة التالية ويصنعها: يغنّيها {engine} بالأسلوب والكلمات من استمارته"
  },
  "notesWrite": {
    "unreachable": "تعذّرت كتابة النوتات: {engine} لا يستجيب. تحقق من أن المحرك يعمل (الزر أعلى اليمين) وحاول مرة أخرى.",
    "failed": "تعذّرت كتابة النوتات.",
    "retry": "حاول مرة أخرى؛ وإن فشلت ثانية فأعد تشغيل المحرك."
  },
  "notesAside": {
    "byCreate": "النوتات مؤجَّلة: سيكتب {engine} اللحن"
  }
}
