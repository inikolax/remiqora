// Machine-translated (he). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "כלי",
      "drums": "תופים",
      "loop": "לופ",
      "melody": "מנגינה",
      "chords": "אקורדים",
      "channel": "ערוץ {n}",
      "list": "רצועות",
      "add": "הוספת רצועה",
      "full": "שתים עשרה רצועות הן המקסימום.",
      "instrumentHint": "תווים שמנגן צליל",
      "drumsHint": "הקשות על רשת, מתוך ערכה",
      "loopHint": "לופ מהספרייה על כמה תיבות",
      "rename": "שם הרצועה",
      "renameTip": "לחיצה כפולה לשינוי שם",
      "removed": "הרצועה ״{name}״ נמחקה. Ctrl+Z מחזיר אותה.",
      "mute": "השתקה",
      "solo": "סולו",
      "delete": "מחיקת הרצועה",
      "deleteNamed": "מחיקת הרצועה {name}",
      "volumeOf": "עוצמה של {name}"
    },
    "roll": {
      "label": "פסנתרון",
      "rulerTip": "לחיצה מזיזה את הסמן. גרירה עם Shift קובעת את התיבות בלופ.",
      "keysTip": "לחצו על קליד כדי לשמוע אותו",
      "velocity": "עוצמת הקשה",
      "velTip": "גררו מעלה או מטה על התווים כדי לקבוע כמה חזק הם מנוגנים",
      "tool": "כלי",
      "draw": "ציור",
      "drawTip": "ציור תווים: לחיצה, או גרירה לקביעת האורך (לחיצה ימנית מוחקת)",
      "select": "בחירה",
      "selectTip": "בחירת תווים: לחיצה, Shift+לחיצה או גרירת מסגרת",
      "grid": "רשת",
      "triplet": "שלישיית {n}",
      "ghosts": "רצועות אחרות",
      "ghostsTip": "הצגה עמומה של התווים של שאר רצועות הכלים",
      "zoomIn": "הגדלה",
      "zoomOut": "הקטנה"
    },
    "drums": {
      "label": "רשת תופים",
      "bar": "תיבה",
      "repeat": "חזרה על התיבה הזו עד הסוף",
      "copyTo": "העתקה לתיבה",
      "copy": "העתקה",
      "clearBar": "ניקוי התיבה הזו",
      "padTip": "לחצו כדי לשמוע את הפד הזה"
    },
    "pads": {
      "kick": "בס דראם",
      "snare": "סנר",
      "closedHat": "היי-האט סגור",
      "openHat": "היי-האט פתוח",
      "clap": "מחיאת כף",
      "lowTom": "טום נמוך",
      "rim": "רים",
      "crash": "קראש"
    },
    "synth": {
      "piano": "פסנתר",
      "softKeys": "קלידים רכים",
      "analogBass": "בס אנלוגי",
      "squareLead": "ליד מרובע",
      "warmPad": "פד חם",
      "kit": "ערכה מובנית"
    },
    "sound": {
      "builtInHead": "מובנים",
      "fromClip": "מקליפ",
      "fromSource": "מ-{name}",
      "title": "צליל הרצועה",
      "kitTitle": "ערכת תופים",
      "untitled": "צליל ללא שם",
      "range": "{from}–{to}, {n} תו | {from}–{to}, {n} תווים",
      "pads": "{n} הקשות",
      "oneShot": "צליל אחד",
      "oneShotAt": "צליל אחד, נשמע כ-{note}",
      "loading": "טוען את הצליל…",
      "loadFailed": "לא ניתן היה לטעון את הצליל הזה.",
      "library": "שלכם",
      "libraryFailed": "לא ניתן היה לטעון את הספרייה.",
      "delete": "מחיקת {name}",
      "deleteTip": "העברה לפח",
      "deleteConfirm": "להעביר את ״{name}״ לפח? אפשר לשחזר מהפח של הספרייה.",
      "deleteFailed": "לא ניתן היה למחוק: {error}",
      "extend": "הוספת {n} תו חסר | הוספת {n} תווים חסרים",
      "clean": "נקי: {range}",
      "stretched": "מתוח: {range}",
      "trackNotes": "התווים של הרצועה: {range}",
      "extendNoGain": "הצליל הזה לא נותן עוד תווים בכיוון הזה, ולכן הטווח נשאר כמו שהוא.",
      "describe": "תיאור הצליל",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "יצירה",
      "ideas": "רעיונות",
      "variantOf": "וריאנט {n} מתוך {total}…",
      "noteOf": "תו {n} מתוך {total}…",
      "hitOf": "הקשה {n} מתוך {total}…",
      "saving": "שומר בספרייה…",
      "cancelled": "נעצר.",
      "pick": "האזינו לוריאנטים ושמרו אחד.",
      "variant": "וריאנט {n}",
      "close": "סגירה",
      "needWords": "קודם יש לתאר את הצליל.",
      "noResults": "Stable Audio לא החזיר דבר. נסו שוב.",
      "unclearWords": "התיאור הזה לא נותן תווים ברורים. נסו תיאור פשוט יותר, כמו ״soft piano״ או ״string pad״.",
      "engine": {
        "stopped": "יצירת צליל דורשת Stable Audio. צלילים שכבר נוצרו מתנגנים גם בלעדיו.",
        "starting": "Stable Audio עולה. נסו שוב בעוד רגע.",
        "notInstalled": "Stable Audio לא מותקן, ולכן אי אפשר ליצור כאן צלילים חדשים.",
        "noModel": "יצירת תווים דורשת את המודל ״medium״ של Stable Audio, והוא לא הורד."
      },
      "engineStarting": "מפעיל את Stable Audio…",
      "unloads": "זה פורק את {engine}.",
      "modelsPage": "פתיחת ״מודלים והגדרות״",
      "varyTitle": "יצירת דומה",
      "vary": {
        "brighter": "בהיר יותר",
        "softer": "רך יותר",
        "shorter": "קצר יותר",
        "darker": "כהה יותר"
      },
      "varyName": {
        "brighter": "בהיר יותר",
        "softer": "רך יותר",
        "shorter": "קצר יותר",
        "darker": "כהה יותר"
      },
      "usedFor": {
        "piano": "לאקורדים ולמנגינות",
        "softKeys": "שכבה רכה מתחת לקול",
        "analogBass": "לבס: מחזיק את התחתית ואת הקצב",
        "squareLead": "למנגינה בהירה מעל השאר",
        "warmPad": "אקורדים ארוכים ברקע",
        "kit": "בס דראם, סנר, היי-האט וקראש לכל ביט"
      },
      "usedShort": {
        "piano": "אקורדים ומנגינות",
        "softKeys": "מתחת לקול",
        "analogBass": "תחתית וקצב",
        "squareLead": "מנגינה בהירה",
        "warmPad": "אקורדים ארוכים",
        "kit": "לכל ביט"
      },
      "hearOwn": "לשמוע אותו על התווים שלכם",
      "hear": "לשמוע",
      "hearStop": "עצירה",
      "own": "יצירת צליל משלכם",
      "ownShort": "יצירה משלכם",
      "ownKit": "יצירת ערכה משלכם",
      "backToList": "חזרה לצליל שנבחר",
      "ideasHint": "קצר ופשוט עובד הכי טוב: הכלי והאופי שלו.",
      "idea": {
        "epiano": "פסנתר חשמלי",
        "strings": "כלי מיתר",
        "flute": "חליל",
        "guitar": "גיטרה",
        "bells": "פעמונים",
        "choir": "מקהלה",
        "acoustic": "אקוסטי",
        "tr808": "808",
        "lofi": "לו-פיי",
        "techno": "טכנו",
        "brushes": "מברשות",
        "metal": "מתכתי"
      },
      "variantsResult": "מקבלים שלושה וריאנטים של תו אחד ושומרים את זה שאהבתם.",
      "kitResult": "מקבלים שמונה הקשות: בס דראם, סנר, שני היי-האט, מחיאת כף, טום, רים וקראש.",
      "variantsReady": "הוריאנטים מוכנים, בחרו אחד",
      "keep": "שמירת וריאנט {n}",
      "keepHint": "הוא הופך לתווים של כל הרצועה.",
      "threeMore": "עוד שלושה",
      "rewrite": "שינוי התיאור",
      "canClose": "אפשר לסגור את התפריט הזה: העבודה נמשכת.",
      "startsFirst": "Stable Audio עולה קודם.",
      "startsInstead": "Stable Audio עולה, {engine} נעצר."
    },
    "shape": {
      "title": "עיצוב",
      "reset": "איפוס",
      "wave": "צורת גל",
      "waves": {
        "sine": "סינוס",
        "triangle": "משולש",
        "sawtooth": "שן משור",
        "square": "ריבוע"
      },
      "wavesShort": {
        "sine": "סינ׳",
        "triangle": "משל׳",
        "sawtooth": "שן",
        "square": "ריב׳"
      },
      "detune": "דה-טיון",
      "cents": "{n} סנט",
      "centsTip": "סנט: מאית של חצי טון",
      "attack": "אטאק",
      "release": "זנב התו",
      "releaseTip": "כמה זמן תו נשמע אחרי שמרפים ממנו",
      "ms": "{n} ms",
      "sec": "{n} שנ׳",
      "hold": "החזקת תווים ארוכים",
      "holdHint": "מחזיר בלולאה את החלק היציב של הדגימה מתחת לתו ארוך מהדגימה. בצלילים מסוימים הוא עלול להקליק.",
      "holdSome": "אפשר להחזיק רק חלק מהתווים: האחרים דועכים כפי שהוקלטו.",
      "holdNone": "לא נמצא בצליל הזה חלק יציב להחזקה.",
      "tone": "גוון",
      "open": "פתוח",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "רזוננס",
      "echo": "הד",
      "echoTime": "זמן ההד",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "מרחב",
      "octave": "אוקטבה",
      "octaveDown": "אוקטבה נמוכה יותר",
      "octaveUp": "אוקטבה גבוהה יותר",
      "fine": "כוונון עדין",
      "glide": "גלישה",
      "off": "כבוי"
    },
    "top": {
      "title": "שם הפרויקט",
      "toStart": "חזרה להתחלה",
      "play": "הפעלה",
      "stop": "עצירה",
      "loop": "לופ של התיבות",
      "loopFrom": "התיבה הראשונה בלופ",
      "loopTo": "התיבה האחרונה בלופ",
      "metronome": "מטרונום",
      "tempo": "טמפו",
      "meter": "משקל",
      "key": "סולם",
      "minor": "{tonic} מינור",
      "major": "{tonic} מז׳ור",
      "bars": "אורך בתיבות",
      "barsUnit": "תיבות",
      "undo": "ביטול",
      "redo": "ביצוע חוזר",
      "master": "עוצמת המאסטר",
      "meterLabel": "רמת המאסטר",
      "meterTip": "רמת המאסטר. אדום: שיא הגיע לקצה הסקאלה (הרצועה השמורה נשמרת מתחתיו). לחצו לניקוי."
    },
    "project": {
      "notesEmpty": "עדיין אין תווים ב״תווים״.",
      "midiEmpty": "בקובץ ה-MIDI הזה אין תווים.",
      "midiFailed": "לא ניתן היה לקרוא את קובץ ה-MIDI: {error}"
    },
    "panel": {
      "label": "צליל הרצועה",
      "sound": "צליל",
      "working": "יוצר את הצליל. אפשר להמשיך לעבוד בינתיים.",
      "volume": "עוצמה",
      "db": "{n} dB",
      "pan": "פאן",
      "centre": "מרכז",
      "pads": "פדים",
      "playPad": "ניגון {name}",
      "padVolume": "עוצמה של {name}",
      "remake": "יצירת ההקשה הזו מחדש",
      "remakeNamed": "יצירת {name} מחדש",
      "loopHint": "הלופ מתנגן בטמפו הפרויקט על התיבות שקבעתם; גררו את קצותיו ברצועה."
    },
    "comforts": {
      "tools": "כלי תווים",
      "chord": "אקורד",
      "chordTip": "בניית אקורד על כל תו נבחר, מסולם השיר",
      "triad": "טריאדה",
      "seventh": "אקורד ספטימה",
      "inKey": "מהסולם {key}",
      "arp": "ארפג׳יו",
      "arpTip": "נגינת האקורד הנבחר תו אחרי תו, בצעד הרשת",
      "arpHint": "תווים שמתחילים יחד מנוגנים בזה אחר זה, שוב ושוב, עד סוף האקורד.",
      "arpUp": "למעלה",
      "arpDown": "למטה",
      "arpUpDown": "למעלה ולמטה",
      "humanize": "הומניזציה",
      "humanizeTip": "הרפיית התזמון ועוצמת ההקשה קצת (כל התווים כשלא נבחר דבר)",
      "quantize": "קוונטיזציה",
      "quantizeTip": "הזזת תחילות התווים לרשת (כל התווים כשלא נבחר דבר)",
      "selectFirst": "קודם יש לבחור כמה תווים.",
      "more": "סולם ומקלדות",
      "key": "סולם",
      "keyTonic": "תו הסולם",
      "keyMode": "מודוס",
      "auto": "אוטומטי ({key})",
      "modes": {
        "major": "מז׳ור",
        "minor": "מינור",
        "dorian": "דורי",
        "phrygian": "פריגי",
        "lydian": "לידי",
        "mixolydian": "מיקסולידי",
        "locrian": "לוקרי"
      },
      "keepInKey": "שמירת התווים בסולם",
      "playKeyboard": "נגינה מהמקלדת",
      "keyboardHint": "A S D F G H J K הם הקלידים הלבנים, W E T Y U השחורים, Z ו-X אוקטבה למטה ולמעלה. קודם לחצו על הפסנתרון.",
      "keyboardPadsHint": "A S D F G H J K מנגנים את שמונת הפדים. קודם לחצו על הרשת.",
      "octaveTip": "מקלדת המחשב מנגנת מכאן (Z ו-X משנים אוקטבה)",
      "pads": "פדים",
      "midi": "מקלדת MIDI",
      "midiOn": "מקלדת MIDI: {name}",
      "midiAsking": "מבקש מהדפדפן גישה…",
      "midiNone": "אין מקלדת MIDI מחוברת. חברו אחת: היא נמצאת מעצמה.",
      "midiDenied": "לדפדפן לא ניתנה הרשאה להשתמש בהתקני MIDI. אפשרו זאת בהגדרות האתר והפעילו שוב.",
      "midiUnsupported": "הדפדפן הזה לא יכול להשתמש במקלדות MIDI. Chrome ו-Edge יכולים.",
      "record": "הקלטה",
      "stop": "עצירה",
      "recordTip": "תיבה אחת של קליקים, ואז השיר מתנגן ומה שאתם מנגנים נכתב בקליפ הזה במיקום הסמן",
      "recordNeedsInput": "הפעילו ״נגינה מהמקלדת״ או מקלדת MIDI (⋯) כדי להקליט",
      "click": "קליק",
      "clickTip": "מטרונום: קליק בכל פעמה בזמן ניגון (אף פעם לא בייצוא)"
    },
    "editor": {
      "rollTitle": "פסנתרון",
      "clipBars": "{n} תיבה | {n} תיבות",
      "rollEmpty": "לחצו פעמיים על קליפ תווים כדי לערוך אותו כאן, או לחצו פעמיים על מקום ריק ברצועת כלי או תופים כדי ליצור אחד.",
      "ghostsTip": "הצגה עמומה של התווים של שאר רצועות הכלים בזמן הזה",
      "bars": "תיבות",
      "barsTip": "אורך הקליפ; תו שמצוירים אחרי סופו מאריך אותו",
      "barsLess": "תיבה אחת פחות",
      "barsMore": "תיבה אחת יותר",
      "soundMissing": "הצליל חסר",
      "soundMissingHint": "הרצועה שממנה בא הצליל הזה נעלמה. במקומו מתנגן צליל מובנה; בחרו אחר.",
      "addBeat": "ביט",
      "addBeatTip": "ביט של 4 תיבות במיקום הסמן (או לחיצה כפולה בכל מקום ברצועה)",
      "addNotes": "תווים",
      "addNotesTip": "קליפ תווים של 4 תיבות במיקום הסמן (או לחיצה כפולה בכל מקום ברצועה)",
      "noAudioHere": "רצועת כלי או תופים מחזיקה תווים, לא קובצי אודיו. שחררו את הקובץ על רצועת אודיו.",
      "moveRoll": "הזזת הפסנתרון: גרירה, או לחיצה לתפריט",
      "freeze": {
        "action": "הקפאה לאודיו",
        "clipAction": "הקפאת הרצועה לאודיו",
        "tip": "מנגן את התווים כקובץ אודיו אחד כדי להקל על המחשב. התווים נשמרים: ״ביטול ההקפאה״ מחזיר אותם.",
        "badge": "מוקפא",
        "unfreeze": "ביטול הקפאה",
        "unfreezeTrack": "ביטול הקפאת הרצועה",
        "unfreezeTip": "התווים חוזרים במקום האודיו (מוזזים איתו אם הזזתם אותו)",
        "running": "מקפיא לאודיו…",
        "failedShort": "לא ניתן היה להקפיא",
        "failed": "לא ניתן היה להקפיא את הרצועה: {error}. דבר לא שונה.",
        "empty": "אין ברצועה הזו תווים להקפאה.",
        "soundMissing": "צליל הרצועה הזו חסר: בחרו אחר לפני ההקפאה.",
        "changed": "הרצועה נערכה בזמן שהוקפאה",
        "clipLabel": "{name} (מוקפא)"
      },
      "fromAudio": {
        "hint": "משתמש בטווח הלופ אם הוא על הקליפ הזה, אחרת בכל הקליפ.",
        "scope": "נלקח מ: {what}.",
        "scopeClip": "כל הקליפ, {len}",
        "scopeBar": "הלופ, תיבה {n}",
        "scopeBars": "הלופ, תיבות {a}–{b}",
        "markBar": "סימון התיבה במיקום הסמן",
        "markBarHint": "הלופ עובר על התיבה הזו; חיתוך יקח אז רק אותה",
        "noAudio": "האודיו של הקליפ הזה לא נטען, ולכן אי אפשר ליצור ממנו צליל.",
        "instrument": "יצירת כלי ממנו",
        "instrumentHint": "צליל אחד, מנוגן בכל תו, ברצועה חדשה מתחת",
        "onNewLane": "ברצועה חדשה מתחת",
        "onLane": "ברצועה ״{name}״",
        "pad": "יצירת פד תופים ממנו",
        "padHint": "מניח אותו על פד אחד בערכה; שאר הפדים נשארים",
        "padLane": "רצועת תופים",
        "newLane": "רצועה חדשה",
        "padN": "פד {n}: {name}",
        "slice": "חיתוך לחלקים",
        "sliceHint": "עד 8 חלקים הופכים לערכה, יותר מזה לסלייסר; קליפ מנגן אותם מחדש והקליפ הזה מושתק להשוואה",
        "byHits": "לפי הקשות",
        "byGrid": "לפי הרשת",
        "step": "צעד",
        "steps": {
          "beat": "פעמה",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "יוצר את הצליל ושומר אותו בצלילים שלכם…",
        "failed": "לא ניתן היה ליצור את הצליל: {error}",
        "noHits": "לא נמצאו בו הקשות. נסו ״לפי הרשת״.",
        "instrumentName": "{name} (צליל)",
        "kitName": "{name} + פד",
        "padLaneName": "{name} (פד)",
        "slicesName": "{name} (חלקים)",
        "slicePad": "חלק {n}",
        "instrumentDone": "נוצר צליל ב-{note} ברצועה חדשה מתחת. ציירו תווים כדי לנגן אותו.",
        "unclear": "התו לא ברור: הוא מנוגן כ-C4.",
        "padDone": "הונח על הפד ״{pad}״ ברצועה ״{lane}״.",
        "padDoneNew": "הונח על הפד ״{pad}״ ברצועת תופים חדשה מתחת.",
        "slicedKit": "נחתך ל-{n} פד ברצועת תופים חדשה מתחת; הקליפ המקורי מושתק. | נחתך ל-{n} פדים ברצועת תופים חדשה מתחת; הקליפ המקורי מושתק.",
        "slicedSlicer": "נחתך ל-{n} חלק ברצועת כלי חדשה מתחת (תו לכל חלק, מ-C2); הקליפ המקורי מושתק. | נחתך ל-{n} חלקים ברצועת כלי חדשה מתחת (תו לכל חלק, מ-C2); הקליפ המקורי מושתק.",
        "sliceCut": "נשמר רק {n} החלק הראשון. | נשמרו רק {n} החלקים הראשונים."
      },
      "audioNotes": {
        "menu": "תווים מהאודיו הזה",
        "fromStem": "מהסטם {stem}, אל רצועה חדשה מתחת",
        "fromMix": "מכל השיר. פצלו אותו קודם לסטמים לתווים טובים יותר.",
        "accurate": "מדויק (בכרטיס המסך, מפעיל את YuE2)",
        "accurateHint": "MuScriptor כותב את התווים. הוא עוצר את המנוע שרץ עכשיו ומפעיל את YuE2.",
        "quick": "מהיר (קול אחד, בדפדפן)",
        "quickHint": "מצב מהיר שומע תו אחד בכל פעם: אקורדים ותופים יוצאים שגויים.",
        "quickDrums": "מהיר (הקשות, בדפדפן)",
        "quickDrumsHint": "מוצא את ההקשות וממיין אותן בערך לבס דראם, סנר והיי-האט.",
        "splitFirst": "פיצול לסטמים קודם",
        "splitFirstHint": "תווים טובים יותר: כל סטם מחזיק כלי אחד",
        "noYue": "תווים מדויקים דורשים YuE2, שאינו מותקן.",
        "noTrack": "הקליפ הזה אינו רצועה מהספרייה, ולכן רק הדרך המהירה יכולה לקרוא אותו.",
        "noAudio": "האודיו של הקליפ הזה עדיין לא נטען.",
        "listening": "מקשיב לתווים… {pct}%",
        "starting": "מפעיל את YuE2 בשביל MuScriptor… (בפעם הראשונה זה לוקח זמן)",
        "queued": "ממתין לכרטיס המסך…",
        "running": "MuScriptor כותב את התווים…",
        "reading": "קורא את התווים…",
        "busy": "כרטיס המסך עסוק: נוצר טייק, או שנכתבים תווים משיר. נסו שוב כשזה יסתיים.",
        "startFailed": "YuE2 לא עלה, ולכן לא נכתבו תווים.",
        "failed": "לא ניתן היה לכתוב תווים מהאודיו הזה: {error}",
        "none": "לא נשמעו תווים בקליפ הזה.",
        "done": "נוסף {n} תו ברצועה חדשה מתחת. | נוספו {n} תווים ברצועה חדשה מתחת.",
        "doneDrums": "נוספה {n} הקשה ברצועת תופים חדשה מתחת. | נוספו {n} הקשות ברצועת תופים חדשה מתחת.",
        "snapped": "הם מוצמדים לרשת כי המגנט פועל.",
        "cancel": "ביטול",
        "cancelled": "נעצר: דבר לא נוסף.",
        "laneName": "{name} (תווים)",
        "drumLaneName": "{name} (הקשות)"
      },
      "writePart": {
        "title": "כתיבת קטע",
        "open": "כתיבת קטע",
        "openTip": "כתיבת קטע ברצועה הזו: מהאקורדים, מביט, או עם העוזר",
        "where": "ב״{name}״ מתיבה {bar}",
        "ready": "מיד, בלי מודל",
        "bass": "בס מהאקורדים",
        "bassStyles": {
          "roots": "תווי יסוד",
          "octaves": "אוקטבות",
          "walk": "הליכה"
        },
        "drums": {
          "house": "תופים: האוס",
          "rock": "תופים: רוק",
          "hiphop": "תופים: היפ-הופ",
          "halftime": "תופים: האף-טיים"
        },
        "voice": "קול שני",
        "voiceStyles": {
          "thirdBelow": "טרצה למטה",
          "sixthBelow": "סקסטה למטה"
        },
        "chordsFrom": "אקורדים מהרצועות האחרות: {chords}",
        "noChords": "הרצועות האחרות לא מנגנות כאן תווים, ולכן אין אקורדים לעקוב אחריהם: משתמשים באקורד הסולם {chord}.",
        "noMelody": "אף רצועה אחרת לא מנגנת כאן מנגינה, ולכן אין למה להוסיף קול שני.",
        "melodyFrom": "מתחת למנגינה של ״{name}״",
        "bars": "תיבות",
        "barsLess": "תיבה אחת פחות",
        "barsMore": "תיבה אחת יותר",
        "assistant": "עם העוזר",
        "assistantTrial": "עם העוזר (תכונת ניסיון)",
        "trial": "תכונת ניסיון",
        "trialHint": "מודל קטן כותב אותם, ולעתים קרובות לא טוב. הקטעים המוכנים תמיד עובדים.",
        "placeholder": "לדוגמה: קו בס לאקורדים האלה",
        "role": "קטע",
        "roles": {
          "bass": "בס",
          "melody": "מנגינה",
          "chords": "אקורדים"
        },
        "write": "כתיבה",
        "another": "גרסה אחרת",
        "anotherTip": "העוזר כותב אותו שוב (seed אחר) במקום הקודם",
        "unreadable": "העוזר כתב תווים שאי אפשר היה לקרוא. נסו שוב.",
        "failed": "העוזר לא הצליח לכתוב את הקטע הזה. נסו שוב, או נסחו את הבקשה אחרת.",
        "maxBars": "העוזר כותב עד {n} תיבות בכל פעם.",
        "frozen": "הרצועה הזו מוקפאת. בטלו את ההקפאה כדי להוסיף תווים.",
        "done": "נוסף קטע של {n} תיבות בתיבה {bar}.",
        "moved": "תיבת הסמן הייתה תפוסה, ולכן זה מתחיל בתיבה הפנויה הראשונה.",
        "shorter": "העוזר כתב {n} תיבה. | העוזר כתב {n} תיבות.",
        "replaced": "גרסה אחרת במקום הקודמת. Ctrl+Z מחזיר את הקודמת."
      },
      "add": {
        "midi": "קובץ MIDI"
      },
      "hotkeys": {
        "title": "פסנתרון",
        "newClip": "קליפ תווים חדש (במקום ריק ברצועת כלי או תופים) או פתיחת קליפ",
        "delete": "מחיקת התווים הנבחרים",
        "copy": "העתקה והדבקה של תווים",
        "duplicate": "שכפול התווים הנבחרים",
        "all": "בחירת כל התווים",
        "transpose": "התווים הנבחרים למעלה או למטה (Shift: אוקטבה)",
        "nudge": "התווים הנבחרים לאורך הרשת (Shift: תיבה)",
        "space": "הפעלה והשהיה של העורך",
        "play": "נגינת תווים ממקלדת המחשב (״נגינה מהמקלדת״ פועלת, הפסנתרון בפוקוס)",
        "octave": "המקלדת אוקטבה למטה או למעלה",
        "inKey": "עם ״שמירת התווים בסולם״: צעד אחד של הסולם",
        "record": "הקלטה: תיבה של קליקים, ואז מה שמנגנים נכתב במיקום הסמן; עצירה או Space מסיימים"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2: איך כותבים את הסגנון",
        "lead": "סגנון YuE2 הוא שורה אחת מופרדת בפסיקים של מילים וביטויים קצרים באנגלית. המחברים ממליצים לציין את שפת השיר, את הז׳אנר, את הקול, את הכלים ואת הטמפו. השורה מגיעה למודל בדיוק כפי שכתבתם אותה.",
        "sections": [
          {
            "id": "order",
            "title": "ממה מורכבת השורה",
            "head": [
              "מה",
              "איך מחברי YuE2 כותבים"
            ],
            "code": "second",
            "rows": [
              [
                "שפת השיר",
                "English, Mandarin"
              ],
              [
                "ז׳אנר",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "קול",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "אופן השירה",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "כלים",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "בס ותופים",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "מצב רוח",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "מנגינה והרמוניה",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "מרחב",
                "natural concert hall acoustics"
              ],
              [
                "טמפו",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "מילים שכדאי לנסות",
            "intro": "אלה לא בדוגמאות של מחברי YuE2, אבל מודלי מוזיקה בדרך כלל מבינים אותם. הוסיפו אחת בכל פעם והשוו באוזן.",
            "head": [
              "מה",
              "מילים"
            ],
            "code": "second",
            "rows": [
              [
                "ז׳אנר",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "מצב רוח",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "קול",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "צליל",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים",
            "tone": "tips",
            "items": [
              "התחילו בשפת השיר, למשל English או Spanish. רוב הדוגמאות של המחברים מתחילות כך. הן מראות רק אנגלית ומנדרינית, ולכן שפות אחרות כדאי לבדוק באוזן.",
              "הדוגמאות של המחברים מכילות בדרך כלל 5 עד 9 ביטויים. זה לא כלל: שורה ארוכה יותר בסדר גמור.",
              "היו ספציפיים: ״brushed drums״ אומר יותר מ-״drums״, ו-״warm piano pop״ יותר מ-״pop״.",
              "אפשר לשלול משהו עם ״no״: המחברים כותבים ״no guitar״. אין ערובה שהמודל יציית.",
              "כתבו את הטמפו כמספר: 88 BPM. עבור המודל זו משאלה; תווים קובעים את הטמפו בדיוק רב יותר.",
              "כשהשיר מושר מתווים, המנגינה באה מהם, והסגנון קובע את הקול ואת העיבוד."
            ]
          },
          {
            "id": "limits",
            "title": "מה הסגנון לא יכול",
            "tone": "note",
            "items": [
              "המילה ״instrumental״ לא מסירה את הקול. למוזיקה בלי שירה סמנו ״בלי שירה״ מעל המילים.",
              "אי אפשר לתת בתים לזמרים שונים: הקול מתואר פעם אחת לכל השיר.",
              "שם של זמר או של להקה לא מבטיח דבר. תארו את הקול עצמו.",
              "המחברים לפעמים כותבים סולם (G major), אבל איש לא אישר שזה עובד. תווים קובעים את הסולם."
            ]
          },
          {
            "id": "examples",
            "title": "דוגמאות",
            "examples": [
              {
                "label": "המחברים",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "המחברים",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "המחברים",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "לניסיון",
                "text": "Hebrew, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "לניסיון",
                "text": "Hebrew, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2: איך כותבים את המילים",
        "lead": "כתבו רק את המילים שצריכות להישמע. YuE2 מקבל את הטקסט שלם וללא עריכה, ולכן הוא עלול לשיר כל הערה שהשארתם בו. כל מה שקשור לצליל ולאופן השירה שייך ל״סגנון״.",
        "sections": [
          {
            "id": "tags",
            "title": "תגיות קטעים",
            "intro": "בתצוגה ״בלוקים״ הטופס כותב את התגיות. בתצוגה ״טקסט״ תגית עומדת בסוגריים מרובעים בשורה משלה. אלה התגיות בדוגמאות של המחברים: באנגלית, באות גדולה, בלי מספרים.",
            "head": [
              "תגית",
              "מה זה"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "הפתיחה. המחברים משאירים את התגית הזו בלי מילים: מילים תחתיה סביר שיושרו."
              ],
              [
                "[Verse]",
                "בית: הסיפור, עם מילים חדשות בכל פעם."
              ],
              [
                "[Pre-Chorus]",
                "המדרגה לפזמון."
              ],
              [
                "[Chorus]",
                "הפזמון: הרעיון המרכזי, חוזר מילה במילה."
              ],
              [
                "[Interlude]",
                "קטע אינסטרומנטלי, גם הוא בלי מילים."
              ],
              [
                "[Bridge]",
                "הגשר: תפנית חדשה לקראת הסוף."
              ],
              [
                "[Outro]",
                "הסיום: כמה שורות קצרות."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "איך מסדרים את הטקסט",
            "items": [
              "התגית בשורה משלה, המילים תחתיה, שורה ריקה בין קטעים.",
              "המחברים משתמשים ב-4 שורות בבית, בפרה-פזמון ובגשר. פזמון יכול להיות כפול: אותן 4 שורות שוב אחרי שורה ריקה.",
              "ביטוי אחד בשורה. שמרו על אורך דומה לשורות של קטע: באחת מדוגמאות המחברים בכל שורה 7 הברות.",
              "כתבו את הפזמון במלואו בכל פעם.",
              "יותר שורות נותנות שיר ארוך יותר. האורך המוערך מוצג מעל המילים."
            ]
          },
          {
            "id": "rules",
            "title": "טוב לדעת",
            "tone": "tips",
            "items": [
              "סוגריים עגולים הם טקסט רגיל עבור המודל. השתמשו בהם לשורת ליווי: (yes, I can). הוא עלול לשיר הוראה כמו (whisper).",
              "מספרים וקיצורים בטוחים יותר כשהם כתובים במילים, כפי שהם נשמעים: ״twenty-five״ ולא ״25״.",
              "כתבו כל שפה בכתב שלה.",
              "כשהשיר מושר מהתווים שלכם, שמרו על בערך אותו מספר הברות כמו תווים. אחרת המילים נמתחות או נדחסות.",
              "הימנעו ממילים בסוגריים משולשים, כמו <music>: סימני השירות של המודל נראים כך."
            ]
          },
          {
            "id": "fix",
            "title": "אם יצא לא טוב",
            "head": [
              "מה לא בסדר",
              "מה לנסות"
            ],
            "rows": [
              [
                "השיר קצר מדי",
                "הוסיפו שורות או קבעו את האורך בתחתית הטופס."
              ],
              [
                "השיר נקטע",
                "הגדילו את האורך או קצרו את הטקסט: הסגנון, המילים, התווים והמוזיקה חולקים תקציב אחד."
              ],
              [
                "המילים דחוסות",
                "פצלו שורות ארוכות לשתיים ואזנו את אורכן."
              ],
              [
                "המודל שר הערה",
                "הוציאו אותה מהמילים ואמרו את אותו דבר ב״סגנון״."
              ],
              [
                "הוא שר בשפה הלא נכונה",
                "שימו את השפה ראשונה ב״סגנון״ וצרו טייק נוסף."
              ]
            ]
          },
          {
            "id": "example",
            "title": "דוגמה",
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
        "title": "ACE-Step: איך כותבים את הסגנון",
        "lead": "ACE-Step מבין גם תגיות מופרדות בפסיקים וגם משפטים רגילים: המחברים אימנו אותו על פורמטים שונים. החשוב יותר הוא לנקוב במה שאפשר לשמוע ולא לסתור את עצמכם. ככל שיש יותר פרטים יש יותר שליטה; ככל שפחות, המודל ממציא יותר.",
        "sections": [
          {
            "id": "dims",
            "title": "מה אפשר לתאר",
            "intro": "הקבוצות והמילים ממדריך המחברים. אין צורך בכולן: בחרו מה שחשוב לכם.",
            "head": [
              "מה",
              "מילים"
            ],
            "code": "second",
            "rows": [
              [
                "ז׳אנר",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "מצב רוח",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "כלים",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "מרקם",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "תקופה",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "הקלטה ומיקס",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "קול",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "תנועה",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "מבנה השיר",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים",
            "tone": "tips",
            "items": [
              "ספציפי עדיף על כללי: ״sad piano ballad with female breathy vocal״ במקום ״a sad song״.",
              "השאירו את מספר ה-BPM, את הסולם ואת המשקל מחוץ לסגנון: יש להם שדות משלהם ב״הגדרות״. מילים כמו ״slow tempo״ או ״driving״ בסדר כל עוד הן מסכימות עם שדה הטמפו.",
              "אל תתנגשו בניגודים. אם רוצים גם כלי מיתר וגם מטאל, אמרו איך האחד הופך לשני: ״starts with soft strings, then heavy metal guitars, ends with strings alone״.",
              "כדי להחזיק משהו חזק יותר, חזרו עליו במילים אחרות.",
              "כתבו באנגלית, גם כשהשיר בשפה אחרת: כל הדוגמאות של המחברים באנגלית.",
              "הנתון במדריך המחברים הוא עד 512 תווים. המודל לא קורא את סוף הסגנון אם הוא ארוך מדי."
            ]
          },
          {
            "id": "match",
            "title": "הסגנון והמילים חייבים להתאים",
            "tone": "note",
            "intro": "הסגנון מתאר את כל השיר, התגיות במילים מתארות את החלקים. המודל גרוע ביישוב סתירות ביניהם.",
            "items": [
              "כינור בסגנון ו-[Guitar Solo] במילים: השתמשו ב-[Violin Solo].",
              "בלדה רגועה בסגנון ו-[explosive] במילים: השאירו אחד מהם.",
              "קול נשי בסגנון ו-[Verse - Male] במילים: בחרו קול אחד, או ציינו את שניהם בסגנון."
            ]
          },
          {
            "id": "fix",
            "title": "אם יצא לא טוב",
            "head": [
              "מה לא בסדר",
              "מה לנסות"
            ],
            "rows": [
              [
                "זה נשמע רגיל מדי",
                "הוסיפו מרקם ותקופה: warm, raw, 70s live recording."
              ],
              [
                "חסר כלי",
                "תארו אותו ביתר פירוט וחזרו עליו בתגית קטע: [Intro - piano]."
              ],
              [
                "הטמפו לא נכון",
                "קבעו אותו בשדה ״טמפו״ והסירו מהסגנון מילים שסותרות אותו."
              ],
              [
                "זה כמעט נכון",
                "השאירו את הסגנון כמו שהוא: צרו כמה טייקים ובחרו את הטוב."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "דוגמאות",
            "examples": [
              {
                "label": "המחברים",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "המחברים",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "המחברים",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "תגיות",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "תגיות",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "משפט",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step: איך כותבים את המילים",
        "lead": "מילים ל-ACE-Step הן כמו תסריט: המילים, ותגיות בסוגריים מרובעים שאומרות מה קורה בכל קטע. בתצוגה ״בלוקים״ הטופס כותב את התגיות העיקריות; בתצוגה ״טקסט״ אפשר לכתוב כל תגית.",
        "sections": [
          {
            "id": "tags",
            "title": "תגיות קטעים",
            "intro": "תגית עומדת בשורה משלה, עם שורה ריקה בין קטעים. תגית בלי מילים משאירה מקום למוזיקה.",
            "head": [
              "תגית",
              "מה זה"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "הפתיחה."
              ],
              [
                "[Verse], [Verse 1]",
                "בית. המספר אופציונלי."
              ],
              [
                "[Pre-Chorus]",
                "המדרגה לפזמון, המתח עולה."
              ],
              [
                "[Chorus], [Final Chorus]",
                "הפזמון, והאחרון והחזק ביותר."
              ],
              [
                "[Bridge]",
                "הגשר: תפנית לפני הסוף."
              ],
              [
                "[Build]",
                "האנרגיה עולה."
              ],
              [
                "[Drop]",
                "הדרופ: השחרור במוזיקה אלקטרונית."
              ],
              [
                "[Breakdown]",
                "פחות כלים, יותר אוויר."
              ],
              [
                "[Instrumental]",
                "קטע בלי שירה."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "סולו או אינטרלוד של הכלי הנקוב."
              ],
              [
                "[Outro], [Fade Out]",
                "הסיום והדעיכה."
              ],
              [
                "[Silence]",
                "שקט."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "אופן השירה ואנרגיה",
            "intro": "גם ההוראות האלה נכתבות בסוגריים מרובעים: בשורה משלהן, או אחרי מקף בתגית קטע, כמו [Bridge - whispered].",
            "head": [
              "סימן",
              "מה הוא אומר"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "בלחישה"
              ],
              [
                "[raspy vocal]",
                "בצרידות"
              ],
              [
                "[falsetto]",
                "בפלסטו"
              ],
              [
                "[powerful belting]",
                "בקול מלא"
              ],
              [
                "[spoken word]",
                "דיבור או דקלום"
              ],
              [
                "[harmonies]",
                "כמה קולות בהרמוניה"
              ],
              [
                "[call and response]",
                "קולות שעונים זה לזה"
              ],
              [
                "[ad-lib]",
                "אלתור קולי"
              ],
              [
                "[low energy], [high energy]",
                "רגוע, נמרץ"
              ],
              [
                "[building energy], [explosive]",
                "גדל, פורץ"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "סוגריים ואותיות",
            "head": [
              "אתם כותבים",
              "מה זה עושה"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "פרט אחד אחרי המקף. עם כמה ברצף המודל מתבלבל או שר את התגית."
              ],
              [
                "We rise again (again)",
                "סוגריים עגולים נותנים קול ליווי או הד. המילים שבהם מושרות, ולכן הוראות כמו (whisper) לא שייכות לשם."
              ],
              [
                "WE RISE AGAIN!",
                "אותיות גדולות מחזקות, קרוב לצעקה."
              ],
              [
                "Aliiive",
                "תנועה מתוחה. היא לא אמינה: המודל עלול לדלג עליה או לבטא אותה לא נכון."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים את השורות",
            "tone": "tips",
            "items": [
              "6 עד 10 הברות בשורה עובדות הכי טוב. שמרו על אורך שווה לשורות באותו מקום בכל בית, בהפרש של הברה או שתיים.",
              "שורה צריכה להיכנס בנשימה אחת. פצלו ארוכה לשתיים.",
              "קחו דימוי מרכזי אחד לשיר והסתכלו עליו מכמה צדדים. ערימת מילים יפות (״neon skies, electric hearts״) נשמעת ריקה.",
              "כתבו את הפזמון בכל פעם שהוא מושר.",
              "למוזיקה בלי שירה סמנו ״בלי שירה״ מעל המילים.",
              "כתבו את המילים בשפת השיר ואת התגיות באנגלית."
            ]
          },
          {
            "id": "length",
            "title": "כמה טקסט צריך",
            "intro": "ההערכות של המחברים. בשיר איטי אותן מילים לוקחות יותר זמן. כשיש ספק, בחרו אורך ארוך יותר: אחרת השיר מרגיש ממהר.",
            "head": [
              "מה יש בשיר",
              "אורך"
            ],
            "rows": [
              [
                "2 בתים ו-2 פזמונים",
                "מ-2:00–2:30"
              ],
              [
                "אותו דבר וגשר",
                "3:00–4:00"
              ],
              [
                "אותו דבר עם פתיחה וסיום",
                "3:30–4:30"
              ],
              [
                "פתיחה או סיום",
                "5–10 שנ׳"
              ],
              [
                "סולו או אינטרלוד",
                "5–15 שנ׳"
              ]
            ]
          },
          {
            "id": "example",
            "title": "דוגמה",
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
        "title": "ACE Music: איך כותבים את הסגנון",
        "lead": "ACE Music מקבל תיאור במשפטים ותגיות מופרדות בפסיקים באותה מידה. קודם המודל כותב תוכנית: הטמפו, הסולם, המשקל, האורך, השפה וגרסה משלו, מפורטת יותר, של הסגנון שלכם. אחר כך המוזיקה נוצרת מהתוכנית.",
        "sections": [
          {
            "id": "dims",
            "title": "מה לתאר",
            "intro": "המילים לקוחות ממאתיים הדוגמאות של המחברים, וסדר השורות עוקב אחרי עצתם.",
            "head": [
              "מה",
              "מילים"
            ],
            "code": "second",
            "rows": [
              [
                "ז׳אנר",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "קול",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "כלים",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "מצב רוח",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "מיקס",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "קצב",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "מבנה השיר",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים",
            "tone": "tips",
            "items": [
              "תת-ז׳אנר מדויק עדיף על מילה כללית: ״honky tonk״ במקום ״country״, ״metalcore״ במקום ״rock״.",
              "תארו את הצליל, לא אמן. פשוט נקבו בכלי נדיר: oud, guzheng, pan flute.",
              "מחצית מהדוגמאות של המחברים ארוכות מ-350 תווים, אבל יש גם קצרות עד 30.",
              "קבעו את הטמפו, הסולם והמשקל בשדות שלהם ב״הגדרות״. בסגנון הם רק רמז: בבדיקות שלנו התוכנית שמרה על הטמפו הכתוב בכשליש מהשירים.",
              "אל תסתרו את עצמכם. התוכנית מכריעה ב״a slow, high-energy dance track״ לכיוון אחד, ולא תמיד שלכם.",
              "כתבו את הסגנון באנגלית ואת המילים בשפת השיר. המחברים קוראים לזה השילוב הבטוח ביותר. מותר גם שפה אחרת בסגנון.",
              "אם כמעט אהבתם, נסו קודם seed אחר ושנו את המילים אחר כך."
            ]
          },
          {
            "id": "lock",
            "title": "״שמור את הסגנון שלי כפי שכתבתי״",
            "tone": "note",
            "items": [
              "בלי הסימון, התוכנית מרחיבה את הסגנון שלכם ועלולה להוסיף כלים וקולות שלא ביקשתם.",
              "עם הסימון, המילים שלכם עוברות ללא שינוי. זה עוזר כשכל אחת מהן חשובה או כשרוצים הרכב דליל.",
              "זה לא מבטיח כלי סולו יחיד: המודל עדיין עלול להוסיף אחרים.",
              "זה לא קובע את הטמפו או את הסולם; יש להם שדות משלהם."
            ]
          },
          {
            "id": "instrumental",
            "title": "מוזיקה בלי שירה",
            "items": [
              "כתבו ״instrumental״ בסגנון ותארו איך המוזיקה מתפתחת: מה נכנס ראשון, איפה נהיה שקט, איפה השיא.",
              "השאירו במילים רק תגיות קטעים, או כלום. אפילו שורה אחת של מילים הופכת את הקטע לשיר."
            ]
          },
          {
            "id": "examples",
            "title": "דוגמאות",
            "examples": [
              {
                "label": "המחברים",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "המחברים",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "המחברים",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "שיר",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "בלי שירה",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music: איך כותבים את המילים",
        "lead": "המילים מנחות את השיר באותה מידה כמו הסגנון: אחרי תגית קטע אפשר לומר מי שר ומה מנגן. כמעט כל הדוגמאות של המחברים כתובות כך.",
        "sections": [
          {
            "id": "tags",
            "title": "תגיות קטעים",
            "intro": "תגית עומדת בשורה משלה, עם שורה ריקה בין קטעים. תגיות נכתבות באנגלית, בכל שפה שהשיר בה.",
            "head": [
              "תגית",
              "מה זה"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "הפתיחה, בדרך כלל בלי מילים."
              ],
              [
                "[Verse 1], [Verse 2]",
                "בתים. הם ממוספרים."
              ],
              [
                "[Pre-Chorus]",
                "המדרגה לפזמון."
              ],
              [
                "[Chorus]",
                "הפזמון. הוא לא ממוספר."
              ],
              [
                "[Post-Chorus]",
                "קטע קצר מיד אחרי הפזמון."
              ],
              [
                "[Bridge]",
                "הגשר: תפנית חדשה לקראת הסוף."
              ],
              [
                "[Final Chorus]",
                "הפזמון האחרון והגדול ביותר."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "סולו והפסקה, בלי מילים."
              ],
              [
                "[Breakdown], [Build]",
                "ירידה באנרגיה ועלייה."
              ],
              [
                "[Outro]",
                "הסיום."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "הערה אחרי המקף",
            "intro": "הדרך החזקה ביותר להנחות קטע: [Chorus - Full Band, Stacked Harmonies]. בדרך כלל אחד עד שלושה ביטויים קצרים באנגלית, מופרדים בפסיקים.",
            "head": [
              "על מה",
              "מה המחברים כותבים"
            ],
            "code": "second",
            "rows": [
              [
                "מי שר",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "אופן השירה",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "מה מנגן",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "אנרגיה",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "מה עוד אפשר לכתוב",
            "head": [
              "אתם כותבים",
              "מה זה עושה"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "שירת ליווי ואד-ליבים: בשורה משלהם או בסוף שורה. כל מה שבסוגריים עגולים מושר, ולכן הוראות לא שייכות לשם."
              ],
              [
                "Na na na, hey!",
                "ווקאליזות נכתבות כפי שהן נשמעות."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "תגית בלי שורות תחתיה נותנת מוזיקה בלי שירה."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "דואט לפי קטעים. ציינו אותו גם בסגנון. זו בקשה, לא הגדרה: המודל עלול לא לעקוב אחריה."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים את השורות",
            "tone": "tips",
            "items": [
              "ביטוי אחד בשורה. שורה רגילה בשירים האנגליים של המחברים היא כ-35 תווים. המודל ממהר דרך שורה ארוכה מדי.",
              "שמרו על שורות הקטע דומות באורכן. אצל המחברים בדרך כלל כ-5 שורות בבית, 6 בפזמון ו-4 בפרה-פזמון או בגשר.",
              "כתבו את הפזמון בכל פעם: כתוב פעם אחת, הוא מושר פעם אחת. אפשר לשנות את ההערה בכל חזרה כדי שהשיר יגדל.",
              "המחברים לא מסיימים שורות לעתים קרובות בנקודה או בפסיק, אבל שומרים על ״?״ ו-״!״. הם לא כותבים שורות שלמות באותיות גדולות.",
              "השמיטו אימוג׳י, מספרי שורות והערות.",
              "הסגנון והמילים יחד חייבים להיכנס ב-4096 תווים."
            ]
          },
          {
            "id": "length",
            "title": "כמה טקסט צריך",
            "intro": "כשהאורך על ״אוטומטי״ המודל בוחר אותו. זה מה שיצא בבדיקות שלנו, והוא משתנה מאוד. כשקובעים אורך בעצמכם, מעט מדי מילים משאירות קטעים אינסטרומנטליים ארוכים, ומילים עודפות עלולות לא להיכנס.",
            "head": [
              "שורות מושרות",
              "אורך השיר"
            ],
            "rows": [
              [
                "4",
                "30–40 שנ׳"
              ],
              [
                "8",
                "55–75 שנ׳"
              ]
            ],
            "items": [
              "לשיר של 3 דקות המחברים מציעים שני בתים, פרה-פזמון, שניים או שלושה פזמונים וגשר."
            ]
          },
          {
            "id": "lang",
            "title": "שירים בשפות אחרות",
            "items": [
              "כתבו את המילים בכתב של השפה, לא באותיות לטיניות: המודל מזהה את השפה מהטקסט. השאירו את הסגנון והתגיות באנגלית.",
              "דוגמאות ב-30 שפות נמצאות ב״דוגמאות של ACE Music״.",
              "הקול נשמע מתכתי? פתחו את ה-״?״ ליד ״הגדרות ביצועים״: יש שם מערך ערכים שכדאי לנסות."
            ]
          },
          {
            "id": "example",
            "title": "דוגמה",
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
        "title": "Stable Audio: איך כותבים את הסגנון",
        "lead": "Stable Audio למד מספריות של סמפלים ומוזיקה, ולכן הוא מבין הכי טוב תיאורים בסגנונן: משפט אחד או יותר באנגלית על מה ששומעים ואיך הוקלט. הוא לא יכול לשיר בצורה מובנת, ולכן אין כאן שדה למילים.",
        "sections": [
          {
            "id": "music",
            "title": "מוזיקה",
            "intro": "עברו מהעיקר לפרטים: הז׳אנר, הכלים והקצב, מצב הרוח, ואז ההתפתחות והצליל.",
            "head": [
              "מה",
              "איך אומרים"
            ],
            "code": "second",
            "rows": [
              [
                "ז׳אנר ותקופה",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "כלים והצליל שלהם",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "קצב",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "מצב רוח או סצנה",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "התפתחות",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "הקלטה",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "טמפו",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "צלילים",
            "intro": "ענו על שלוש שאלות: מה יוצר את הצליל, מה קורה, ואיך הוא הוקלט.",
            "head": [
              "מה",
              "איך אומרים"
            ],
            "code": "second",
            "rows": [
              [
                "מקור וחומר",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "פעולה",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "דעיכה",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "מקום",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "מרחק ותנועה",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "סדר האירועים",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "הקלטה ועיבוד",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "תגיות שירות",
            "intro": "הן אופציונליות, אבל המחברים ממליצים עליהן: התוצאה קוהרנטית יותר. הטופס מוסיף תגית TrackType בעצמו אם לא כתבתם אחת (ההגדרה ״הוספת תגיות שירות״).",
            "head": [
              "תגית",
              "למה"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "רצועה שלמה בלי קול."
              ],
              [
                "TrackType: Instrument",
                "כלי או חלק בודד. שימו אותו ראשון."
              ],
              [
                "TrackType: SFX",
                "צליל או סמפל."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "הז׳אנר. כמה בסדר, גם לא קשורים."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "ההרכב."
              ],
              [
                "Format: Duo",
                "כמה כלים יחד, כמו דואו."
              ]
            ]
          },
          {
            "id": "length",
            "title": "איזה אורך לבחור",
            "intro": "קבעו את האורך בשדה שלו, לא במילים. התוצאות טובות יותר כשהוא מתאים למה שמתארים: טריקת דלת לא צריכה דקה. מודל Medium מגיע עד 6:20, הקטנים עד 2:00.",
            "head": [
              "מה יוצרים",
              "אורך"
            ],
            "rows": [
              [
                "הקשה, קליק",
                "1–3 שנ׳"
              ],
              [
                "פעולה: צעדים, דלת",
                "3–6 שנ׳"
              ],
              [
                "רקע: גשם, רחוב",
                "6–15 שנ׳ ויותר"
              ],
              [
                "לופ",
                "6–20 שנ׳"
              ],
              [
                "חלק של כלי אחד",
                "20–180 שנ׳"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "איך כותבים",
            "tone": "tips",
            "items": [
              "רק באנגלית: המודל מבין שפות אחרות פחות טוב. אפשר לתאר את הרעיון בשפה שלכם בחלון ״כתיבה עם העוזר״, והעוזר כותב את התיאור באנגלית.",
              "שימו את העיקר ראשון. המודל קורא 256 טוקנים, בערך 150 מילים, ומשמיט בשקט את השאר.",
              "אמרו איך כלי נשמע ואיך הוקלט: ״delicate finger picking, cavernous reverb״ ולא רק ״guitar״.",
              "תארו מה שרוצים לשמוע. השדה ״ממה להימנע״ עובד רק כש״קרבה לתיאור״ אינה 1.",
              "כתבו את הטמפו כמספר, אבל בדקו אותו באוזן: המחברים לא מבטיחים דיוק. הם לא אומרים דבר על הסולם.",
              "מילים כמו ״singer״ או ״vocals״ ושורות מילים לא עוזרות: במקרה הטוב מקבלים דמיון לא מובן של קול.",
              "המודל לא מבטיח לופ חלק: ייתכן שתצטרכו לקצץ את החיבור."
            ]
          },
          {
            "id": "examples",
            "title": "דוגמאות",
            "examples": [
              {
                "label": "מוזיקה",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "מוזיקה",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "חלק",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "חלק",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "צליל",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "צליל",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "רקע",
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
          "title": "בחירת מנוע",
          "text": "פתחו את ״יצירה״: המנועים בסרגל בצד — YuE2, ACE-Step, Stable Audio ו-ACE Music. לשיר ראשון עם שירה בחרו ב-YuE2. כשהוא כבוי, הכפתור הראשי בטופס נקרא ״הפעלת YuE2-3B ויצירה״: הוא מפעיל את המנוע בעצמו. ההפעלה הראשונה אורכת כמה דקות."
        },
        {
          "title": "תיאור השיר",
          "text": "הקלידו בטופס את המילים ואת הסגנון. או לחצו על ״כתיבה עם העוזר״ בכותרת הטופס ותארו את הרעיון במשפט אחד: העוזר ימלא את השדות. בחרו את האורך ואת מספר הטייקים ולחצו על הכפתור הראשי."
        },
        {
          "title": "האזנה לטייקים",
          "text": "הטייקים מופיעים בסשן ליד הטופס (מתחתיו בטלפון). בזמן ההמתנה השורה של הטייק מראה מה קורה: קודם המנוע עולה, ואז השיר נוצר. כל מה שנוצר נשמר בספרייה מעצמו."
        },
        {
          "title": "פיצול לסטמים",
          "text": "שירה, תופים, בס ושאר הכלים בלחיצה אחת: ״פיצול לסטמים״ בתפריט של טייק, הלשונית ״סטמים ותווים״ בספרייה, או ישירות בעורך."
        },
        {
          "title": "בנייה בעורך",
          "text": "מסדרים את הסטמים על הרצועות, מוסיפים קטעים עם מעבד ה-AI ומגדירים אפקטים."
        },
        {
          "title": "ייצוא",
          "text": "מיקס ל-WAV או ל-MP3, או ייצוא של הרצועות עם פרויקט Reaper או DAWproject."
        }
      ],
      "compare": [
        {
          "label": "הכי מתאים ל",
          "ace": "שירים ואינסטרומנטלים מהירים, הרבה וריאנטים ברצף",
          "yue": "שיר שלם עם שירה בבת אחת",
          "sa3": "אינסטרומנטלים, אפקטי סאונד וסמפלים; משלים וממשיך אודיו בעורך",
          "am": "שירים עם שירה עד 10 דקות ב-48 kHz, עם תווים שאפשר לראות ולערוך"
        },
        {
          "label": "עבודה מרצועה קיימת",
          "ace": "קאבר, ציור מחדש של קטע, הוספת חלק, חילוץ חלק, המשך",
          "yue": "שיר על המנגינה של רצועה אחרת: ״מנגינה״ ואז ״שלי״ בטופס, עם SheetSage2 או קובץ MIDI",
          "sa3": "ציור מחדש של טווח, המשך, קאבר בסגנון אחר (אודיו לאודיו); בלי חלקים מעל מיקס",
          "am": "קאבר לכל רצועה בספרייה (המנגינה והאקורדים שלה נשמרים); יצירה מחדש של טייק מנקודה מסוימת; תווים מתוך שיר"
        },
        {
          "label": "סגנון משלכם",
          "ace": "LoRA שאומן על הרצועות שלכם",
          "yue": "לא",
          "sa3": "לא (תמיכה ב-LoRA בתכנון)",
          "am": "לא (הסגנון הוא התיאור; ״שמור את הסגנון שלי כפי שכתבתי״ שומר אותו במדויק)"
        },
        {
          "label": "אורך",
          "ace": "10 עד 300 שניות, 1, 2 או 4 טייקים בהרצה",
          "yue": "כמה שהמילים דורשות, או 1 עד 8 דקות; 1 עד 4 טייקים בהרצה",
          "sa3": "עד 6 דקות (medium) או 2 דקות (small); 1, 2 או 4 טייקים בהרצה, שניות בהרצה",
          "am": "עד 10 דקות (ריק: המילים קובעות, 30 שניות לפחות); 1 עד 4 טייקים בהרצה"
        },
        {
          "label": "MIDI",
          "ace": "לא",
          "yue": "רצועה או סטם ל-MIDI (MuScriptor)",
          "sa3": "לא",
          "am": "התווים מיוצאים כ-MIDI ול-DAW"
        },
        {
          "label": "רישיון",
          "ace": "MIT: מותר שימוש מסחרי; כדאי לבדוק את התנאים העדכניים לפני פרסום",
          "yue": "CC BY-NC 4.0 עם אישור היוצרים: יחידים רשאים למכור את השירים שלהם ולהרוויח מהם; חברה צריכה רישיון",
          "sa3": "Stability AI Community License: חינם מתחת ל-1M USD בשנה; אינסטרומנטלי בלבד, בלי שירה",
          "am": "ACE Music v1 Flash Community License: התוצרים חופשיים לשימוש, גם מסחרי; יש לציין את ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "בדף הבית מתארים שיר, קטע אינסטרומנטלי או צליל במשפט או שניים ובוחרים מנוע; שפת המילים ומי כותב את הפרומפט נמצאים תחת ״עוד״. ב״כתיבת המילים והסגנון״ (״כתיבת הסגנון״ לקטע אינסטרומנטלי של ACE-Step) עוזר הפרומפט, מודל Qwen3.5 מקומי, כותב את הפרומפט בפורמט של המנוע: תגיות סגנון, מילים בחלקים, טמפו וסולם. ערכו אותו, צרו, או פתחו אותו בטופס של המנוע. לצליל העוזר כותב תיאור ל-Stable Audio; בלי המודל של העוזר המשפט עובר לטופס שלו כמו שהוא. בדף היצירה כפתור ״כתיבה עם העוזר״ בכותרת הטופסים של YuE2 ושל ACE Music ושל ״מילים משלי״ ב-ACE-Step ממלא את אותו תפקיד, ובמצב ״מתיאור״ של ACE-Step וב-Stable Audio זה כפתור ✦ בתוך השדה. המודל והמכשיר של העוזר נקבעים ב״מודלים והגדרות״."
      },
      "local": {
        "text": "היצירה רצה על המחשב הזה, בלי שירות ענן; המודלים יורדים פעם אחת, בהפעלה הראשונה. לכל מודל יש רישיון משלו, ורצועה שנוצרה כפופה לרישיון של המודל שיצר אותה: ראו ״מודלים ורישיונות״ בתחתית העמוד. YuE2-3B חינמי לאנשים הפועלים בעצמם, גם לשימוש מסחרי; חברה צריכה רישיון מהיוצרים."
      }
    }
  },
  "footer": {
    "yueNote": "המשקולות מורשות ב-CC BY-NC 4.0 עם אישור פרטני מהיוצרים: אנשים הפועלים בעצמם רשאים לפרסם, למכור ולהרוויח משירים שלהם, כולל עבודה ללקוחות; חברה צריכה רישיון מיוצרי YuE2. אסור למכור את המשקולות עצמן. קטעים אינסטרומנטליים שנוצרו עם האדפטר האופציונלי מיועדים לשימוש לא מסחרי בלבד.",
    "demucsNote": "פיצול לסטמים. הקוד ברישיון MIT; המחבר אומר שהרישיון של המשקולות המאומנות אינו ברור."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "פתיחת הטופס",
    "openFormTitle": "הטופס של {engine} ב״יצירה״; המשפט והסוג עוברים איתו",
    "reuseFailed": "לא נמצאו הגדרות הרצועה הזו.",
    "recentSongs": "שירים אחרונים",
    "takes": "{n} טייק | {n} טייקים",
    "byNotes": "לפי תווים",
    "byNotesTip": "מושר על התווים הנתונים",
    "takesGroup": "טייקים",
    "takePlaying": "מתנגן",
    "takeFavorite": "מועדף",
    "moreTakes": "עוד {n} טייק | עוד {n} טייקים",
    "fewerTakes": "הצגת פחות טייקים"
  },
  "aceGen": {
    "modeDescribeShort": "תיאור",
    "modeOwnShort": "מילים",
    "lengthOwn": "האורך שלכם עכשיו: {v}. הוא נקבע במחוון שבחלון ״כל הפרמטרים״.",
    "manual": {
      "bpm": "טמפו, BPM"
    },
    "bySimpleLead": "ACE-Step כותב את המילים בעצמו כשהוא יוצר את השיר מהסגנון שלמעלה. כדי לקרוא ולתקן אותן לפני כן, בקשו לכתוב אותן עכשיו.",
    "bySimpleWrite": "כתיבת המילים עכשיו",
    "bySimpleOwn": "אכתוב בעצמי",
    "styleHintFull": "תגיות מופרדות בפסיקים, או משפטים, עדיף באנגלית: כל הדוגמאות של מחברי המודל הן באנגלית."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "שירה",
      "instrumentalShort": "בלי מילים"
    },
    "styleNonLatin": "{engine} מבין תגיות סגנון באנגלית. אם אתם לא בטוחים איך לקרוא לסגנון, לחצו על ״כתיבה עם העוזר״ בכותרת הטופס ותארו את הרעיון במשפט אחד: העוזר יבחר את התגיות.",
    "manual": {
      "params": {
        "steps": "צעדים"
      }
    },
    "help": {
      "cot": {
        "lead": "התוכנית היא מה ש-YuE2 כותב לפני הצליל: המנגינה, ואיתה האקורדים. בדרך כלל הטופס בוחר אותה בשבילכם לפי שתי שאלות בלוח המנגינה: ״לחשוב קודם על המנגינה והאקורדים״ כש-YuE2 מלחין בעצמו, ו״לשיר עם האקורדים מהתווים״ כשבטופס יש תווים. כדי לקבוע את התוכנית בעצמכם, השתמשו בשורה ״תוכנית״ בחלון ״כל הפרמטרים״, בקבוצה ״מנגינה״; כברירת מחדל היא על אוטומטי. התיבה ״לחשוב קודם על המנגינה והאקורדים״ מסומנת כברירת מחדל."
      },
      "advanced": {
        "rules": [
          "קודם תגיות ומילים: אם השיר ״לא על זה״, הן האשמות, לא ההגדרות האלה. הפרמטרים מלטשים את התוצאה; הם לא משנים את אופייה.",
          "שדה אחד בכל פעם, עם אותו seed: כך שומעים מה השינוי עשה. משנים seed והכול משתנה.",
          "טייקים עדיפים על כוונון עדין: 3–4 טייקים עם seed שונה נותנים בדרך כלל יותר משעה של שינוי מספרים."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "תיאורים לדוגמה",
      "hint": "לחיצה מכניסה את התיאור לשדה ״סגנון״; ״להחזיר מה שהיה״ מבטלת זאת.",
      "items": {
        "lofi": "Lo-fi hip hop ללימודים",
        "synthwave": "סינת׳ווייב של לילה",
        "ambient": "פד אמביינט רגוע",
        "drums": "לופ תופים של פאנק",
        "orchestra": "בנייה אורקסטרלית אפית",
        "rain": "גשם על חלון",
        "forest": "יער עם שחר",
        "door": "טריקת דלת כבדה",
        "whoosh": "וואוש מהיר",
        "coins": "מטבעות על שולחן"
      }
    },
    "manual": {
      "perVariant": "תיאור לכל טייק",
      "needTwo": "עם שני טייקים או יותר"
    },
    "translateHint": "Stable Audio מבין הכי טוב אנגלית: העוזר יכול לכתוב פרומפט באנגלית מהטקסט שלכם, או רק לתרגם אותו.",
    "perVariant": "תיאור לכל טייק",
    "perVariantHint": "כל טייק מקבל טקסט משלו, ונוצר בהרצה אחת: A/B של שני תיאורים באותן הגדרות.",
    "variantPrompt": "טייק {n}",
    "needPrompts": "קודם יש לתאר כל טייק."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "תווים",
        "mixer": "מיקסר",
        "sfx": "סמפלים"
      }
    },
    "addTrack": "הוספת רצועה",
    "start": {
      "title": "מאיפה מתחילים?",
      "library": "רצועה מהספרייה",
      "libraryHint": "שיר גמור: לחתוך אותו, למקס אותו, לפצל אותו לשירה ולכלים.",
      "instrumentHint": "מנגינה, בס או אקורדים: מציירים את התווים ובוחרים את הצליל שינגן אותם.",
      "drumsHint": "ביט לשיר: מניחים הקשות על רשת, ותופים מנגנים אותן.",
      "file": "קובץ מהמחשב",
      "fileHint": "שיר, הקלטה או MIDI. אפשר לפצל שיר לסטמים ולכתוב את התווים שלו בבת אחת.",
      "drop": "אפשר לשחרר כאן אודיו או MIDI. אפשר לפצל שיר לסטמים ולכתוב את התווים שלו בבת אחת.",
      "adding": "מוסיף…",
      "notes": "תווים מ״יצירה״",
      "notesHint": "המנגינה, הכלי והאקורדים הופכים כל אחד לרצועה.",
      "notesNone": "למקרה שכתבתם תווים בדף היצירה. כרגע אין.",
      "midiHint": "תווים מתוכנה אחרת: כל חלק הופך לרצועה."
    },
    "import": {
      "title": "מה לעשות עם הקובץ הזה?",
      "notes": "פיצול לסטמים וכתיבת התווים",
      "notesHint": "שירה, תופים, בס ושאר הכלים, לכל אחד התווים שלו מתחתיו. אפשר לשנות אותם או לנגן אותם בצליל אחר.",
      "notesEngine": "YuE2 כותב את התווים. אם רץ מודל אחר, הוא נעצר.",
      "stems": "פיצול לסטמים",
      "stemsHint": "ארבע רצועות אודיו: שירה, תופים, בס ושאר הכלים.",
      "asIs": "הוספה כמו שהוא",
      "asIsHint": "רצועה אחת. אפשר לפצל אותה אחר כך.",
      "asIsOnly": "רצועה אחת עם האודיו של הקובץ.",
      "noYue": "כדי לכתוב תווים צריך YuE2, שאינו מותקן.",
      "noDemucs": "זה דורש Demucs, שאינו מותקן.",
      "progress": "מייבא את ״{name}״",
      "step": {
        "add": "קובץ",
        "stems": "סטמים",
        "notes": "תווים"
      },
      "count": "{n} מתוך {total}",
      "now": {
        "add": "מוסיף את הקובץ…",
        "stems": "מפצל לסטמים…",
        "starting": "מפעיל את YuE2…",
        "queued": "ממתין לכרטיס המסך…",
        "notes": "כותב את התווים: {stem}. הסטמים כבר על הרצועות, אפשר לעבוד איתם."
      },
      "notesLane": "תווים: {name}",
      "stop": "עצירה",
      "retry": "ניסיון נוסף",
      "stopped": "נעצר. מה שהיה מוכן נשאר על הרצועות.",
      "stoppedAdd": "נעצר: הקובץ לא נוסף לרצועות.",
      "busy": "יש להמתין עד ש״{name}״ יסתיים, או לעצור אותו קודם.",
      "stemsFailed": "לא ניתן היה לפצל לסטמים: {error}",
      "notesFailed": "לא ניתן היה לכתוב את התווים ({stems}): {error}",
      "doneStems": "הקובץ פוצל לסטמים.",
      "doneNotes": "הושלם: הקובץ פוצל לסטמים, עם {n} תו מתחתיהם. רצועות התווים מושתקות בינתיים: כבו את M ברצועה כדי לשמוע אותה. | הושלם: הקובץ פוצל לסטמים, עם {n} תווים מתחתיהם. רצועות התווים מושתקות בינתיים: כבו את M ברצועה כדי לשמוע אותה.",
      "noNotes": "הקובץ פוצל לסטמים, אבל לא נשמעו בו תווים."
    },
    "emptyHint": "הוסיפו רצועה מהספרייה, כלי או תופים — או שחררו קובץ אודיו על רצועה",
    "exportedAsNewTrack": "הקובץ הורד ונוסף לספרייה.",
    "exportedNoDownload": "נשמר בספרייה (בלי הורדה).",
    "exportedFileOnly": "הקובץ הורד.",
    "exportToLibrary": "להוסיף גם לספרייה",
    "exportToLibraryTitle": "שמירת ה-WAV או ה-MP3 בספרייה גם כרצועה חדשה",
    "exportMissing": "הייצוא נעצר: האודיו של הקליפ {names} לא נטען. יש לשחזר את הרצועה או למחוק את הקליפ. | הייצוא נעצר: האודיו של הקליפים {names} לא נטען. יש לשחזר את הרצועות או למחוק את הקליפים.",
    "exportSilent": "לא היה נשמע דבר: כל קליפ או רצועה מושתקים. בטלו השתקה למשהו וייצאו שוב.",
    "exportUntitled": "ללא שם",
    "exportNothing": "אין מה לייצא: כל הרצועות ריקות או מושתקות.",
    "exportPacking": "אורז את הקובץ…",
    "soundInTrash": "בפח — אפשר לשחזר בספרייה",
    "soundInTrashHint": "רצועת הספרייה שממנה בא הצליל הזה נמצאת בפח. הוא עדיין מתנגן; שחזרו את הרצועה בספרייה, אחרת היא תימחק לצמיתות אחרי 30 יום.",
    "clipMenu": {
      "label": "קליפ",
      "open": "תפריט הקליפ",
      "split": "פיצול במיקום הסמן",
      "duplicate": "שכפול",
      "linked": "עותק מקושר",
      "linkedHint": "עריכת התווים של אחד משנה את כל העותקים שלו",
      "linkedTip": "מקושר: עריכת אחד משנה את כל העותקים שלו",
      "unlink": "עריכה נפרדת מעכשיו",
      "unlinkHint": "הקליפ הזה מפסיק לעקוב אחרי העותקים שלו; התווים נשארים כפי שהם",
      "repeatTip": "חוזר על התיבות שלו: אם מותחים אותו, הוא מנגן אותן שוב",
      "repeat": "חזרה על התוכן",
      "repeatHint": "כשמותחים את הקליפ לאורך, הוא מנגן את התיבות שלו שוב ושוב",
      "openNotes": "פתיחת התווים",
      "openBeat": "פתיחת הביט",
      "delete": "מחיקה",
      "song": "יצירת שיר מהמנגינה הזו",
      "songHint": "התווים עוברים ל״יצירה״; שם מוסיפים את המילים ואת הסגנון",
      "songScope": "מה לקחת",
      "scopeClip": "הקליפ הזה",
      "scopeLane": "כל הרצועה",
      "withChords": "עם האקורדים של הרצועות האחרות",
      "singYue": "שירה עם YuE2",
      "singAce": "שירה עם ACE Music",
      "noEngine": "כדי להשמיע מנגינה בשירה יש להתקין את YuE2 או את ACE Music בדף ״מודלים והגדרות״.",
      "noNotes": "אין בקליפ הזה תווים לשירה.",
      "replaceNotes": "ב״יצירה״ כבר יש תווים. להחליף אותם? אפשר להחזיר אותם שם.",
      "rollPattern": "הקליפ חוזר על התיבות האלה: שינוי כאן נשמע בכל חזרה."
    },
    "confirmLeave": "לצאת בלי לשמור?",
    "recovery": {
      "found": "נמצאו שינויים שלא נשמרו מ-{time}.",
      "restore": "שחזור",
      "discard": "התעלמות"
    },
    "snapTitle": "מגנט: קליפים נוחתים על הרשת וקצותיהם נצמדים לקליפים שכנים. החזיקו Alt בזמן הגרירה כדי לעשות את ההפך",
    "snapResolution": "צעד הרשת של המגנט",
    "snapRes": {
      "auto": "אוטומטי",
      "bar": "תיבה",
      "beat": "פעמה",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "שניות",
    "rulerBars": "תיבות",
    "barBeatTitle": "תיבה ופעמה (4/4)",
    "guide": {
      "steps": [
        {
          "title": "הוספת רצועות",
          "text": "הכפתור ״הוספת רצועה״ פותח תפריט: רצועה מהספרייה (שלמה או כסטמים), כלי, תופים, תווים או MIDI. אפשר לשחרר קובץ מהמחשב ישירות על רצועה."
        },
        {
          "title": "סידור הקליפים",
          "text": "גררו קליפים וקצצו אותם בקצוות. הסכין (C) חותכת קליפ איפה שלוחצים, המחק (E) מסיר את החלק שגוררים מעליו. פייד נמשך מהידיות בקצוות הקליפ."
        },
        {
          "title": "התאמת הטמפו",
          "text": "שדה ה-BPM קובע את הטמפו של הפרויקט, והכפתור W בקליפ מתאים אותו לטמפו הזה. ״מגנט״ מניח קליפים על הרשת, והמתג ״שניות | תיבות״ בוחר מה הסרגל והרשת סופרים."
        },
        {
          "title": "מיקס",
          "text": "עוצמה ופאן לכל רצועה, שמונה אפקטים בכל רצועה ובמאסטר. הכפתור ״מיקסר״ מציג את המיקסר."
        },
        {
          "title": "שמירה",
          "text": "״שמירה״ או Ctrl+S. אם עוזבים את הדף עם שינויים שלא נשמרו, העורך מזהיר, ועותק גיבוי שלהם נשאר בדפדפן הזה."
        },
        {
          "title": "ייצוא",
          "text": "WAV או MP3 (מורדים ו, אם סימנתם, נוספים לספרייה), או סטמים עם פרויקט Reaper או DAWproject לסיום ב-DAW שלכם."
        }
      ],
      "clip": [
        "גרירה מזיזה קליפ, וקצותיו קוצצים אותו. צורת הגל לא נדחסת בזמן הקיצוץ: רואים בדיוק את האודיו שנשאר. קובץ המקור אף פעם לא משתנה.",
        "הכפתורים בקליפ מונחים מעל צורת הגל ומופיעים במעבר עכבר או כשהקליפ נבחר; אלה שפועלים תמיד גלויים. M משתיק את הקליפ, S משאיר רק אותו נשמע, W מתאים אותו לטמפו הפרויקט, ה-X מוחק אותו.",
        "ידיות הקצוות קובעות פיידים; יחד הם לעולם לא ארוכים מהקליפ. בלעדיהם בכל קצה יש מיקרו-פייד של 15 ms כדי שחיתוך לא יקליק. איפה שקליפ חתוך ממשיך ישר לחלק הבא שלו אין פייד, כך שהחיתוך לא נשמע.",
        "כלים בסרגל הנגינה: בחירה (V) מזיזה וקוצצת קליפים, הסכין (C) חותכת קליפ איפה שלוחצים, המחק (E) מסיר את החלק שגוררים מעליו, או את כל הקליפ בלחיצה. הסכין והמחק נצמדים לרשת ולקצוות קליפים; Esc חוזר לבחירה.",
        "S חותך את הקליפ הנבחר במיקום הסמן, או כל קליפ שתחת הסמן כשלא נבחר דבר. Ctrl+D מניח עותק מיד אחרי הקליפ.",
        "הקליפים שקופים למחצה: רשת ציר הזמן נראית דרכם."
      ],
      "tempo": [
        "טמפו של קליפ מזוהה בהוספתו, מ-30 השניות הראשונות שלו. המזהה פשוט ועלול לטעות בחומר מורכב.",
        "W מותח את הקליפ ל-BPM של הפרויקט בלי לשנות את גובה הצליל.",
        "כש״מגנט״ פועל, קליפ שנגרר נוחת על קו רשת, וליד קליפ אחר הוא נצמד לקצה שלו; כשהוא כבוי, קליפים זזים חופשי. החזיקו Alt בזמן הגרירה כדי לעשות את ההפך. צעד הרשת נבחר ליד ״מגנט״: אוטומטי (לפי הזום), תיבה, פעמה, 1/8 או 1/16. המתג ״שניות | תיבות״ בוחר מה הסרגל סופר (תיבות ופעמות לפי ה-BPM של הפרויקט, 4/4).",
        "״לופ״ חוזר על האזור בסרגל: הזיזו אותו כולו או גררו את קצותיו; כש״מגנט״ פועל, הקצוות נוחתים על הרשת. אותו אזור הוא הבחירה עבור מעבד ה-AI. לחיצה על הסרגל מחוץ לאזור מזיזה לשם את הסמן."
      ],
      "save": [
        "פרויקטים נשמרים במחשב הזה; ״חזרה לפרויקטים״ פותח את הרשימה.",
        "WAV ו-MP3 מרונדרים לא מקוון דרך אותו גרף אודיו שהעורך מנגן, מורדים, ואם סימנתם ״להוסיף גם לספרייה״, נוספים לספרייה.",
        "״סטמים + Reaper (‎.zip)״: כל רצועה כ-WAV נפרד מתחילת הפרויקט, עם העוצמה, הפאן והאפקטים שלה, ובנוסף פרויקט Reaper עם הטמפו.",
        "DAWproject: אותה חבילה בפורמט הפתוח ל-Bitwig Studio, Studio One ו-Cubase."
      ],
      "tips": [
        "ההתחלה המהירה ביותר: ב״רצועה מהספרייה״ לוחצים על ״כסטמים״, והרצועה נוחתת כארבע רצועות.",
        "הפעילו ״מגנט״, קבעו את ה-BPM והעבירו את הסרגל לתיבות: חיתוכים והזזות ייפלו אז על הפעמות.",
        "Ctrl+Z מבטל הכול, כולל פיצול לסטמים ובחירת וריאנטים של המעבד.",
        "חסר מקום? קפלו את המיקסר בכפתור ״מיקסר״ או גררו את הלוחות בידית ⋮⋮ שלהם."
      ],
      "limits": [
        "הפרויקט נשמר רק ב״שמירה״ או ב-Ctrl+S. הדפדפן הזה שומר עותק גיבוי של שינויים שלא נשמרו ומציע אותו שוב בפתיחה הבאה של הפרויקט.",
        "ביטול זוכר את 30 הצעדים האחרונים.",
        "מזהה הטמפו פשוט: בחומר מורכב כדאי לבדוק את ה-BPM באוזן.",
        "קובץ ה-DAWproject עומד במפרט הפורמט אך לא נבדק בכל DAW."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "הפעלה והשהיה"
        },
        {
          "keys": "S",
          "action": "חיתוך הקליפ הנבחר במיקום הסמן, או כל קליפ שמתחתיו כשלא נבחר דבר"
        },
        {
          "keys": "V / C / E",
          "action": "כלי: בחירה, סכין, מחק"
        },
        {
          "keys": "Del / Backspace",
          "action": "מחיקת הקליפ הנבחר"
        },
        {
          "keys": "Ctrl+D",
          "action": "שכפול הקליפ הנבחר"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "עותק מקושר של הקליפ הנבחר: התווים שלו נשארים אחד בשניהם"
        },
        {
          "keys": "Ctrl+Z",
          "action": "ביטול, עד 30 צעדים"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "ביצוע חוזר"
        },
        {
          "keys": "Ctrl+S",
          "action": "שמירת הפרויקט"
        },
        {
          "keys": "Esc",
          "action": "ניקוי הבחירה וחזרה לכלי הבחירה"
        },
        {
          "keys": "← →",
          "action": "הסמן בצעד רשת אחד, ארבעה עם Shift"
        },
        {
          "keys": "Home / End",
          "action": "להתחלה או לסוף"
        },
        {
          "keys": "+ / −",
          "action": "זום"
        },
        {
          "keys": "?",
          "action": "הגיליון הזה"
        },
        {
          "keys": "Tab",
          "action": "הקליפ, הרצועה או הידית הבאים"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "הזזה בצעד רשת או 0.1 שנ׳; ב-0.01 שנ׳ עם Alt"
        },
        {
          "keys": "Shift+← →",
          "action": "קיצור או הארכה של הקליפ"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "לתוך הקליפ: הכפתורים, הפיידים והקצוות שלו (Esc יוצא)"
        },
        {
          "keys": "Tab, ← →",
          "action": "הזזת קצה של לופ"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+גלגלת",
          "action": "זום"
        },
        {
          "keys": "Alt+גלגלת",
          "action": "גובה הרצועה"
        },
        {
          "keys": "לחיצה עם הסכין",
          "action": "חיתוך הקליפ במקום הזה"
        },
        {
          "keys": "גרירה עם המחק",
          "action": "הסרת החלק הזה של הקליפ; לחיצה מסירה את כל הקליפ"
        },
        {
          "keys": "Alt+גרירה",
          "action": "קליפ, קצה או לופ: המגנט בכיוון ההפוך"
        },
        {
          "keys": "Shift+גרירה",
          "action": "גלילת ציר הזמן; גם הלחצן האמצעי עובד"
        },
        {
          "keys": "לחיצה על הסרגל",
          "action": "הזזת הסמן (מחוץ לאזור הלופ)"
        },
        {
          "keys": "קובץ על רצועה",
          "action": "הוספת קליפ מהמחשב במקום הזה"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "החיצים מזיזים אותו. Enter: הכפתורים והידיות שלו (למעלה ולמטה ביניהם, Esc חוזר). Shift+F10: התפריט שלו.",
    "trackColor": "צבע הרצועה: {color}. לחצו כדי לשנות",
    "trackColorTitle": "צבע הרצועה",
    "colors": {
      "purple": "סגול",
      "blue": "כחול",
      "cyan": "ציאן",
      "emerald": "אזמרגד",
      "green": "ירוק",
      "yellow": "צהוב",
      "orange": "כתום",
      "red": "אדום",
      "pink": "ורוד",
      "slate": "אפור פצצה"
    },
    "volume": "עוצמה",
    "warpClip": "התאמה לטמפו הפרויקט",
    "warpClipBpm": "התאמה לטמפו הפרויקט (טמפו הקליפ: {bpm} BPM)"
  },
  "library": {
    "title": "רצועה מהספרייה",
    "filterAllTip": "שירים ורצועות; לווריאנטים של ה-AI ולסמפלים יש לשוניות משלהם",
    "filters": {
      "all": "רצועות"
    }
  },
  "create": {
    "startAndCreateByNotes": "הפעלת {name} ויצירה לפי התווים",
    "assistant": {
      "open": "כתיבה עם העוזר",
      "openShort": "עוזר",
      "title": "עוזר",
      "subtitle": "כותב את המילים והסגנון בטופס של {engine}",
      "subtitleStyle": "כותב את הסגנון בטופס של {engine}",
      "idea": "רעיון",
      "placeholder": {
        "song": "לדוגמה: סינת׳-פופ על עיר בלילה בגשם",
        "music": "לדוגמה: לו-פיי חם ללימודים בערב גשום"
      },
      "what": "מה לכתוב",
      "field": {
        "style": "סגנון",
        "lyrics": "מילים",
        "tempo": "טמפו וסולם"
      },
      "keepHint": "מה שלא מסומן נשאר בטופס כמו שהוא.",
      "gpu": "{model} כותב על כרטיס המסך: {engine} נפרק בינתיים.",
      "noun": {
        "style": "הסגנון",
        "description": "התיאור",
        "lyrics": "המילים",
        "tempo": "הטמפו עם הסולם"
      },
      "and": " ו",
      "replaceOne": {
        "style": "בטופס כבר יש סגנון: הוא יוחלף.",
        "description": "בטופס כבר יש תיאור: הוא יוחלף.",
        "lyrics": "בטופס כבר יש מילים: הן יוחלפו.",
        "tempo": "בטופס כבר יש טמפו וסולם: הם יוחלפו."
      },
      "replaceMany": "בטופס כבר יש {list}: הם יוחלפו.",
      "replaceUndo": "כפתור אחד יחזיר אותם.",
      "enter": "כתיבה",
      "cancel": "ביטול",
      "write": "כתיבה לטופס",
      "replace": "החלפה בטופס",
      "close": "סגירה",
      "needIdea": "קודם יש לכתוב את הרעיון",
      "needField": "יש לסמן מה לכתוב",
      "busy": "העוזר כותב עכשיו לטופס של {engine}. המתינו לו או עצרו אותו.",
      "missingLead": "העוזר כותב את המילים והסגנון ממשפט אחד. הוא צריך את המודל שלו (מ-{size}), שיורד פעם אחת.",
      "missingHint": "עד אז מלאו את הטופס בעצמכם.",
      "missingHintExamples": "עד אז מלאו את הטופס בעצמכם או קחו אחת מהדוגמאות.",
      "download": "הורדה ב״מודלים והגדרות״",
      "stage": {
        "unloading": "מפרק את המנוע…",
        "starting": "מתחיל…",
        "queued": "בתור…",
        "loading": "טוען את המודל…",
        "classifying": "קורא את הרעיון…",
        "writing": "כותב את הפרומפט",
        "retrying": "כותב שוב",
        "done": "הושלם"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "עצירה",
      "stopping": "עוצר…",
      "progress": "העוזר כותב בטופס",
      "filled": "העוזר מילא: {list}",
      "preset": "הטופס שונה על ידי ההגדרה המוכנה ״{name}״",
      "failed": "העוזר לא הצליח לכתוב: {error}",
      "openAgain": "פתיחה מחדש",
      "dismiss": "סגירה"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "כל הרצה היא שורה של טייקים. אפשר להאזין בזמן שהבאים נוצרים.",
    "takesRail": {
      "waiting": "ממתינים: {n}"
    },
    "phone": {
      "tabs": "שיר וסשן",
      "song": "שיר",
      "session": "סשן {n}",
      "engine": "מנוע"
    },
    "notes": {
      "byChords": "אקורדים מהתווים",
      "byChordsTip": "בתווים לא הייתה מנגינה לכלי, ולכן רק האקורדים, הטמפו והסולם נכנסו לטייק"
    },
    "takeMenu": "פעולות של טייק {n}"
  },
  "libraryPage": {
    "yueLicence": "YuE2: חינמי ליוצרים בודדים, גם לשימוש מסחרי",
    "yueLicenceHint": "אנשים הפועלים בעצמם רשאים לפרסם, למכור ולהרוויח משירי YuE2; חברה צריכה רישיון מיוצרי YuE2. קטעים אינסטרומנטליים שנוצרו עם האדפטר מיועדים לשימוש לא מסחרי בלבד. פרטים: ״מודלים ורישיונות״."
  },
  "sheet": {
    "inspector": "הגדרות",
    "inspHide": "הסתרה",
    "inspHideTip": "הסתרת ההגדרות",
    "inspShow": "הגדרות",
    "inspShowTip": "הצגת כל ההגדרות",
    "changedN": "שונו: {n}",
    "changedTip": "הגדרות ששונו נשלחות גם הן: פתחו את הכוונון העדין",
    "done": "הושלם",
    "newSong": "שיר חדש",
    "soundEdit": "{label}: עריכה, {n} תגיות",
    "soundFold": "{label}: קיפול",
    "style": "סגנון",
    "styleEdit": "{label}: עריכה",
    "styleHint": {
      "yue2": "תגיות מופרדות בפסיקים · באנגלית, שפת השיר קודם",
      "ace_step": "תגיות או משפטים · באנגלית",
      "ace_step_simple": "השיר במשפט · בכל שפה",
      "ace_music": "תיאור בביטויים · באנגלית",
      "stable_audio": "תיאור בביטויים · אנגלית עובדת הכי טוב"
    },
    "styleKept": "נשמר כפי שנכתב",
    "melody": "מנגינה",
    "length": "אורך",
    "params": "פרמטרים",
    "fine": "כוונון עדין",
    "quality": "איכות",
    "seed": "Seed",
    "tempo": "טמפו",
    "steps": "צעדים",
    "model": "מודל",
    "byEngine": "{engine} כותב אותו",
    "was": "היה {v}",
    "less": "{name}: פחות",
    "more": "{name}: יותר",
    "preset": "הגדרה מוכנה",
    "modelSub": "דיוק וצעדים",
    "after": "אחרי השיר",
    "sections": "קטעים",
    "rangeHint": "בערך, לפי השירים הקודמים שלכם: כמה שניות לוקחת שורה בדרך כלל",
    "byEngineMelody": "{engine} כותב את המנגינה",
    "drawInNotes": "לצייר ב״תווים״",
    "changedLines": "הטקסט השתנה אחרי התווים ({n} שורות): המילים החדשות עוברות על המנגינה הישנה, ואין להן פס תווים.",
    "lineNotes": "המנגינה של השורה ״{line}״: פתיחה ב״תווים״",
    "withMelody": "עם מנגינה",
    "textOnly": "טקסט בלבד",
    "melodyView": "מנגינה ליד המילים",
    "byDefault": "ברירות מחדל",
    "description": "תיאור",
    "start": {
      "title": "מאיפה מתחילים",
      "lead": "עדיין אין מילים? תארו את השיר במשפט אחד, והעוזר יכתוב את המילים והסגנון.",
      "describe": "תיאור הרעיון",
      "verseShort": "בית",
      "chorus": "פזמון",
      "examples": [
        "שיר ערש לבת שלי, גיטרה שקטה",
        "המנון רוק על הרים, שירה גברית",
        "סינת׳-פופ על עיר בלילה בגשם"
      ],
      "example": "דוגמה",
      "paste": "הדבקת הטקסט שלכם",
      "verse": "להתחיל מבית"
    }
  },
  "formMode": {
    "groups": {
      "sound": "צליל",
      "melodyLength": "מנגינה ואורך",
      "modelLength": "מודל ואורך"
    },
    "params": {
      "title": "פרמטרים",
      "changed": "שונו: {n}",
      "resetAll": "איפוס הכול",
      "random": "אקראי",
      "stepsTitle": "צעדי פענוח: יותר צעדים נותנים צליל נקי יותר אבל איטי יותר",
      "main": "עיקריים"
    },
    "ownHint": "הערכים שונו ביד בהגדרות."
  },
  "score": {
    "chords": {
      "singLockedTip": "התוכנית נקבעה ביד בטופס: חלון ״כל הפרמטרים״, השורה ״תוכנית״. כדי שהתיבה הזו תחליט, החזירו אותה שם לאוטומטי."
    },
    "workspace": {
      "close": "סגירת התווים",
      "closeTip": "סגירת התווים; הם נשארים בטופס"
    }
  },
  "aiPart": {
    "noModelShort": "לחלקים צריך את מודל הבסיס של ACE-Step (turbo לא יכול להוסיף חלקים). הורידו אותו בדף ״מודלים והגדרות״ והפעילו מחדש את ACE-Step.",
    "openModels": "פתיחת ״מודלים והגדרות״",
    "why": {
      "engine": "קודם יש להפעיל את {engine} (למעלה).",
      "starting": "{engine} עולה…",
      "model": "לא הורד מודל לסוג הזה."
    },
    "lyricsHelp": {
      "tips": [
        "״שפת השירה״ באוטומטי קוראת את האותיות: קירילית מושרת כרוסית (כאוקראינית אם יש і, ї, є או ґ), לטינית כאנגלית. לספרדית, גרמנית ושפות אחרות יש לבחור את השפה ביד.",
        "התאימו את כמות הטקסט לאורך: שני בתים ושני פזמונים מתאימים בערך ל-2 דקות, כמה שורות לטווח של 15 שניות. מילים רבות מדי לזמן נדחסות.",
        "שירת ליווי: כתבו רק מה ששרים זמרי הליווי, כמו הוק הפזמון או הדהודים של השירה הראשית, ולא את כל הטקסט של השירה הראשית.",
        "ציור מחדש, המשך וקאבר: כתבו את המילים שצריכות להישמע בטווח. אם אין בו שירה, השאירו את השדה ריק.",
        "אותן מילות פזמון בכל פעם עוזרות למודל לשמור על אותה מנגינת פזמון.",
        "שורות קצרות של 6 עד 10 הברות מתאימות למנגינה בצורה צפויה יותר משורות ארוכות."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 יוצר קטעים אינסטרומנטליים ואפקטי סאונד ומפעיל את הציור מחדש, ההמשך והקאבר בעורך. הסמפלר של העורך צריך את מודל ה-medium שלו כדי ליצור כלים, ערכות תופים ולופים משלכם. זה בשני שלבים: קודם מתקינים את המנוע, ואז מורידים מודל; שלושת המודלים הראשיים דורשים התחברות ל-Hugging Face."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "עוזר הפרומפט הוא מודל שפה מקומי, Qwen3.5. הוא נצמד לרעיון וכותב את המילים בשפת הרעיון או בשפה שבחרתם. המודל שלו יורד בדף ״מודלים והגדרות״.",
        "ב-ACE-Step אפשר גם שמודל השפה של ACE-Step עצמו יכתוב את הפרומפט בזמן שהמנוע רץ. זה מהיר יותר, בדרך כלל 5–20 שניות, אבל סוטה מהרעיון לעתים קרובות יותר.",
        "שפת המילים נקבעת כברירת מחדל לפי אותיות הרעיון; אפשר לבחור אותה תחת ״עוד״, וגם מי כותב את הפרומפט. בדף היצירה היא בחלון העוזר."
      ],
      "after": [
        "טייק נוסף כותב את הפרומפט שוב מאותו רעיון.",
        "״פתיחה בטופס״ מכניס את הפרומפט לטופס של המנוע בדף היצירה, עם כל ההגדרות שלו.",
        "הרעיון והפרומפט נשארים כשעוזבים את הדף או טוענים אותו מחדש. אחרי ״יצירה״ הם מתנקים לקראת הרעיון הבא; ״איפוס״ מנקה אותם ידנית.",
        "בדף היצירה אותו רעיון עובר לחלון העוזר (הכפתור ״כתיבה עם העוזר״ בכותרת הטפסים של YuE2 ושל ACE Music ושל ״מילים משלי״ ב-ACE-Step): מסמנים מה לכתוב, ״כתיבה לטופס״ מכניס את זה ישר לטופס, ו״להחזיר מה שהיה״ משחזר את הטופס. איפה שהטופס עצמו מבקש תיאור (״מתיאור״ ב-ACE-Step, Stable Audio), כפתור ✦ נמצא בפינת השדה וכותב ממה שבו."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "מאפשר ל-YuE2 ליצור קטעים אינסטרומנטליים, שירים בלי שירה. LoRA של Mothersuperior ברישיון CC BY-NC 4.0; כרטיס המודל שלו מתיר שימוש לא מסחרי בלבד."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "באנגלית, למשל female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "בלי מילים פירושו קטע אינסטרומנטלי.",
    "chordsOnlyNotice": "בלי מילים הכלי נושא את המנגינה, ובתווים אין לו חלק: רק האקורדים ייכנסו לטייק.",
    "examples": {
      "short": "דוגמאות"
    },
    "autoModel": "אוטומטי",
    "metre": "משקל"
  },
  "notesHelp": {
    "openTipAce": "במילים פשוטות: איך מציירים מנגינה ואיך ACE Music שר אותה",
    "sections": {
      "what": {
        "expertIntro": "מאחורי התיבות עומדת ״תוכנית המנגינה״. אפשר גם לבחור אותה ביד: חלון ״כל הפרמטרים״, השורה ״תוכנית״. היא מוגדרת כברירת מחדל על אוטומטי, כך שהתיבות בוחרות את התוכנית. תוכנית שנבחרה ביד גוברת: התיבות נשארות במקומן אבל אי אפשר לשנות אותן עד שמחזירים את השורה לאוטומטי. התוכנית הנוכחית מסומנת בטבלה."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "מה הם התווים ולמה ACE Music צריך אותם",
        "p": [
          "תווים הם המנגינה של השיר מצוירת כפסים: איזה צליל לשיר, מתי להתחיל וכמה זמן להחזיק. אין צורך לקרוא תווים — מספיק לשמוע איזה צליל גבוה ואיזה נמוך.",
          "<b>בלי תווים</b> ACE Music ממציא את המנגינה בעצמו. קודם הוא כותב תוכנית לשיר: טמפו, סולם, משקל ואורך. כש״לכתוב קודם את התווים״ מסומן, הוא כותב אחר כך תווים, ואז את המוזיקה. כל טייק שונה.",
          "<b>עם תווים</b> ACE Music לא כותב תווים משלו: הוא לוקח את שלכם ויוצר מהם את המוזיקה. הוא לוקח את הטמפו, הסולם והמשקל מהתווים, והטופס סופר מהם גם את אורך הטייק. עדיין לא מדדנו עד כמה המודל פוגע בכל תו: צרו שניים או שלושה טייקים ובחרו את הטוב.",
          "בטופס התווים נשמרים כטקסט ABC — אותם תווים כתובים באותיות. העורך כותב אותו בשבילכם; אין צורך לגעת בו."
        ],
        "choiceTitle": "מנגינה בטופס של ACE Music",
        "choice": [
          "<b>״ACE Music ממציא״</b> — המודל ממציא את המנגינה בעצמו. עם ״לכתוב קודם את התווים״ הוא כותב קודם תווים ואז שר אותם: לאט יותר, אבל התווים נשמרים עם הטייק ונפתחים כאן.",
          "<b>״ACE Music כותב, אני מתקן״</b> — רק תווים, בלי אודיו. הם נפתחים כאן: האזינו, תקנו אותם ולחצו על ״צור מהתווים״. ״כתיבת התווים״ במסך התווים הריק עושה אותו דבר.",
          "<b>״שלי״</b> — השיר מושר על התווים מכאן: מצוירים, מיובאים, כתובים על ידי המודל או לקוחים מטייק.",
          "<b>״קאבר לקטע״</b> — שיר בסגנון אחר על המנגינה והאקורדים של רצועה. לרצועה בלי תווים כותבים קודם תווים.",
          "ב-ACE Music אין תיבת ״לשיר עם האקורדים מהתווים״: הוא לוקח את התווים כמות שהם, את המנגינה ואת האקורדים."
        ]
      },
      "lanes": {
        "p": [
          "בתווים יש שני נתיבים. <b>שירה</b> (תווים סגולים-ורודים) היא מה שהזמר שר. <b>כלי</b> (טורקיז) הוא קו מנגינה אחד של כלי: הפתיחה, ההפסקות, הסיום.",
          "העיפרון כותב בנתיב הפעיל — לחצו על השני כדי לעבור. ״השתקה״ ו״רק הנתיב הזה״ משנים רק מה שנשמע כאן; הם לא משפיעים על השיר.",
          "<b>למה הכלי בדרך כלל שותק כשהקול שר.</b> כך ACE Music כותב תווים בעצמו: בתווים שלו הכלי מנגן כמעט תמיד איפה שאין קול. הבדיקה מצביעה על תיבות שבהן שניהם נשמעים. זו הערה, לא שגיאה.",
          "תופים, בס והליווי לא צריך לצייר: ACE Music מנגן אותם בעצמו לפי הסגנון והאקורדים."
        ],
        "voice": [
          "המתג גבר / אישה בנתיב השירה קובע טווח נוח לזמר. תווים מחוץ לו מקבלים מסגרת אדומה, והבדיקה מציעה להחזיר אותם. אם הסגנון אומר female או female vocals, המתג קובע את עצמו.",
          "<b>הטווחים האלה מתאימים גם ל-ACE Music.</b> בתווים שהוא כותב בעצמו כמעט כל תווי השירה נמצאים בפנים: 95 מתוך 100 בקול גברי, 98 מתוך 100 בקול נשי.",
          "בייבוא MIDI ״התאמת האוקטבה לקול״ מזיזה את חלק השירה באוקטבות שלמות לטווח הזה."
        ]
      },
      "key": {
        "tempo": [
          "<b>טמפו</b> הוא פעמות לדקה (BPM). 70–90 רגוע, 95–120 בינוני, 130 ומעלה מהיר. ACE Music לוקח את הטמפו מהתווים וכותב אותו בתוכנית השיר.",
          "<b>משקל</b> הוא כמה פעמות יש בתיבה. 4/4 הוא כמעט כל הפופ והרוק, 3/4 ואלס, 6/8 תחושה מתנדנדת, בלדות. לא בטוחים? השאירו 4/4.",
          "<b>אורך</b> הוא כמה תיבות יש בשיר. הטופס של ACE Music סופר את אורך הטייק מהתווים ומוסיף כמה שניות לסיום. ACE Music לא כותב שירים ארוכים מ-10 דקות."
        ]
      },
      "chords": {
        "p": [
          "<b>אקורד</b> הוא כמה צלילים שמנגנים יחד. הליווי נשען עליו: גיטרה, קלידים, בס. האקורדים יושבים בשורה מעל התווים, בדרך כלל אחד בתיבה.",
          "לחצו על האקורד של תיבה (או על מקום ריק בשורה) כדי לבחור אחר. האקורדים <b>המתאימים</b> באים קודם: אקורדים של הסולם שלכם. מתחת יש ״נפוצים במינור״ או ״נפוצים במז׳ור״ ו״עוד״ לניסויים. ״האזנה״ מנגנת את האקורד, ״שניים בתיבה״ מפצל את התיבה לשני אקורדים.",
          "לא בטוחים מה לבחור? השאירו מה ש״ציור מאפס״ מכניס: מהלך מוכח של ארבעה אקורדים.",
          "<b>למוזיקאים</b> — המתג מתחת לרשת מציג ספרות רומיות באקורדים (I, IV, V, vi…): דרגת האקורד בסולם. זה למי שמכיר תיאוריה; אף אחד אחר לא צריך אותו."
        ],
        "singNote": "ACE Music לוקח את התווים כמות שהם, כולל אקורדים: אין בו תיבת ״לשיר עם האקורדים מהתווים״. בתווים שהוא כותב בעצמו הוא שם אקורד בכל תיבה."
      },
      "parts": {
        "p": [
          "שיר בנוי מחלקים: פתיחה, בית, פרה-פזמון, פזמון, גשר, אינטרלוד, סיום. בעורך הם הסרט הצבעוני מעל התיבות.",
          "החלקים קשורים לתגיות במילים: [Verse] הוא בית, [Chorus] פזמון, [Bridge] גשר וכן הלאה. ACE Music מקבל את המילים בנפרד מהתווים ומניח את השורות על התווים בעצמו. החלקים בתווים עוזרים לראות אם בכל חלק יש מספיק תיבות, והבדיקה משווה אותם לתגיות במילים.",
          "לחיצה על חלק פותחת את התפריט שלו: סוג, שם, ״חזרה על המקטע״ (פזמון שני בשנייה), ״הוספת מקטע אחריו״, ״הצגת המקטע כולו״, ״מחיקה יחד עם התיבות״. אפשר לגרור קצה של חלק.",
          "<b>״סימון המקטעים לפי המילים״.</b> אחרי ייבוא MIDI בדרך כלל אין חלקים. אם במילים יש תגיות, העורך מציע לסמן לפיהן את התווים בלחיצה אחת: התיבות מחולקות לפי תגיות המילים בסדר."
        ],
        "tip": "נפוץ בתווים של ACE Music: פתיחה וגשר 4–16 תיבות, בית ופזמון 8–16."
      },
      "start": {
        "ways": [
          {
            "title": "ציור מאפס",
            "text": "בחרו סולם, טמפו ומשקל, והעורך בונה שלד מהמילים: חלקים לפי התגיות [Verse] ו-[Chorus], מספר תיבות מתאים ואקורדים זמניים. נשאר רק לצייר את מנגינת השירה בעיפרון. הדרך הטובה כשהמנגינה בראש שלכם."
          },
          {
            "title": "משיר…",
            "text": "בחרו קובץ אודיו ו-SheetSage2 ירשום את המנגינה, האקורדים והחלקים שלו. זה לוקח דקה או שתיים. צריך YuE2 מותקן: SheetSage2 רץ בתוכו. עובד הכי טוב על רצועה עם שירה ברורה, בלי מקהלה או רעש."
          },
          {
            "title": "ייבוא MIDI",
            "text": "שחררו קובץ ‎.mid מ-DAW, מתוכנת תווים או מאתר. בבורר בחרו איזה חלק יהיה שירה ואיזה כלי; תופים והשאר נזרקים, ומאקורדים נלקח התו העליון. ״התאמת האוקטבה לקול״ מזיזה את המנגינה לטווח הקול. שדה הטמפו: תמלולים נשמרים לעתים קרובות ב-120 BPM אף שהשיר מהיר או איטי יותר — הזינו את הטמפו האמיתי והתווים ייפלו איפה שהם נשמעים."
          }
        ],
        "sparse": "בתווים שלו ACE Music כותב בערך תו אחד להברה. אם בתמלול MIDI יש הרבה פחות תווים מהברות במילים (תמלולים אוטומטיים לעתים קרובות כאלה), לא יהיו למילים מספיק תווים. הבדיקה מזהירה על כך. מלאו את המנגינה בפסנתרון או בתצוגה ״לפי מילים״ — או קחו את התווים ״משיר…״.",
        "also": [
          "<b>לנגן בפסנתר</b> — במקלדת שעל המסך או במקלדת MIDI: התווים נכתבים בזה אחר זה מהסמן.",
          "<b>הדבקת ABC</b> — אם המנגינה כבר קיימת כ-ABC (תפריט הייבוא).",
          "<b>לתת ל-ACE Music לכתוב</b> — ״כתיבת התווים״ במסך התווים הריק: המודל כותב רק תווים, בלי אודיו, מהמילים והסגנון שבטופס.",
          "<b>תווים של טייק</b> — בטייק של ACE Music עם תווים יש ״פתיחת התווים״: הם נפתחים לצפייה בלבד. ״שיר לפי התווים האלה״ לוקח אותם לטופס. ״עשייה מחדש מתיבה N״ יוצר טייק חדש: התווים עד אותה תיבה נשארים, והמודל כותב את השאר שוב."
        ]
      },
      "checks": {
        "toc": "בדיקה ל-ACE Music",
        "title": "בדיקה ל-ACE Music",
        "rows": [
          {
            "check": "אין סולם או טמפו; ACE Music לא יקח מהתווים…",
            "means": "ACE Music לוקח את הסולם, המשקל והטמפו מכותרת התווים. הוא קורא את הסולם רק כמז׳ור או מינור, את המשקל במספרים (4/4), את הטמפו כמו Q:1/4=95.",
            "fix": "בחרו את הסולם והטמפו בצ׳יפים שלמעלה: העורך כותב אותם בצורה הנכונה."
          },
          {
            "check": "תיבות בלי אקורד",
            "means": "בתווים שלו ACE Music שם אקורד בכל תיבה.",
            "fix": "לחצו על ״תיקון״ בלי חשש: האקורד הקודם עובר לתיבות הריקות."
          },
          {
            "check": "אין תווים בשירה",
            "means": "אין מנגינה לקול.",
            "fix": "ציירו את המנגינה בעיפרון או השתמשו באחת מההתחלות המהירות."
          },
          {
            "check": "פחות תווים מהברות במילים",
            "means": "בתווים שלו ACE Music כותב בערך תו אחד להברה, וכאן לא יהיו למילים מספיק תווים.",
            "fix": "מלאו תווים (בתצוגה ״לפי מילים״, הכפתור ״הוספה״) או השתמשו ב״משיר…״."
          },
          {
            "check": "תווים מעל או מתחת לקול",
            "means": "קשה לזמר. בתווים של ACE Music עצמו כמעט כל תווי השירה נמצאים בטווח הזה.",
            "fix": "קודם בדקו שנבחר הקול הנכון, גבר או אישה. אחר כך לחצו על ״תיקון״: המנגינה עוברת באוקטבות לטווח."
          },
          {
            "check": "החלקים לא תואמים למילים",
            "means": "הערה: בתווים יותר או פחות חלקים מתגיות במילים. ACE Music מניח את השורות בעצמו, אבל ייתכן שלחלק חסרות תיבות.",
            "fix": "״תיקון״ מוסיף את החלקים החסרים בסוף — אחר כך בדקו את הסדר. את החלקים העודפים מסירים בעצמכם, או מתאימים את התגיות במילים."
          },
          {
            "check": "הכלי מנגן יחד עם הקול",
            "means": "הערה, לא שגיאה: בתווים שלו ACE Music כמעט לא נותן לכלי לנגן מעל הקול.",
            "fix": "כלום, אם זה מכוון. אחרת מחקו את תווי הכלי בתיבות האלה."
          },
          {
            "check": "השיר ארוך מ-10 דקות לפי התווים",
            "means": "ACE Music כותב שיר של 600 שניות לכל היותר: מה שאחר כך לא יישמע.",
            "fix": "קצרו את השיר: הסירו תיבות או חלק שחוזר."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "אני רוצה את הפזמון גבוה יותר",
            "steps": [
              "הציגו את הפזמון: לחצו על חלק הפזמון ← ״הצגת המקטע כולו״.",
              "בכלי הבחירה ציירו מסגרת סביב תווי הפזמון בנתיב השירה.",
              "לחצו ↑: כל לחיצה היא חצי טון למעלה. 3–5 חצאי טון נשמעים בבירור; Shift + ↑ קופץ אוקטבה.",
              "או בתצוגה ״לפי מילים״: הכפתורים ״השורה דרגה אחת למעלה״ ליד כל שורת פזמון.",
              "הסתכלו בבדיקה: התווים לא צריכים לצאת מטווח הקול."
            ]
          },
          {
            "title": "השיר לא עוקב אחרי התווים",
            "steps": [
              "בדקו את בחירת המנגינה בטופס: צריך להיות ״שלי״, לא ״ACE Music ממציא״.",
              "פתחו את הבדיקה. סיבות נפוצות הן ״פחות תווים מהברות״ ו״החלקים לא תואמים למילים״.",
              "תו אחד להברה: בתצוגה ״לפי מילים״ המונה של כל שורה צריך להתאים.",
              "צרו 2–3 טייקים: המודל עדיין מאלתר קצת, ובדרך כלל טייק אחד קרוב יותר."
            ]
          },
          {
            "title": "המנגינה משעממת",
            "steps": [
              "הרימו את הפזמון 3–5 חצאי טון מעל הבית — זה מה ש״מרים״ אותו.",
              "ערבבו תווים ארוכים וקצרים: כמה קצרים, ואז תו ארוך בסוף השורה.",
              "הוסיפו קפיצה: תו אחד גבוה בבירור משכניו, על המילה החשובה ביותר.",
              "חזרו על קטע טוב עם Ctrl+C ו-Ctrl+V. חזרה הופכת מנגינה לקליטה.",
              "סיימו שורה בתו של הסולם (שורה מודגשת) — אז הקטע נשמע גמור."
            ]
          },
          {
            "title": "המילים לא נכנסות",
            "steps": [
              "פתחו ״לפי מילים״: שורה צפופה מציגה ״חסרים תווים״.",
              "לחצו ״הוספה״ — התווים הארוכים ביותר מתפצלים.",
              "או פצלו תווים ארוכים בעצמכם בכלי החיתוך (C).",
              "אם השורה עדיין צפופה, תנו לה יותר מקום: גררו את קצה החלק או השתמשו ב״הוספת מקטע אחריו״. או קצרו את שורת המילים."
            ]
          },
          {
            "title": "אני רוצה את המנגינה של שיר אחר",
            "steps": [
              "יש קובץ אודיו — ״משיר…״: SheetSage2 רושם את המנגינה והאקורדים.",
              "יש MIDI — ״ייבוא MIDI״: בחרו את חלק השירה כשירה, הפעילו ״התאמת האוקטבה לקול״ והזינו את הטמפו האמיתי של השיר.",
              "זה כבר טייק — ״פתיחת התווים״ בטייק, ואז ״שיר לפי התווים האלה״.",
              "או ״קאבר לקטע״ בטופס: השיר החדש עוקב אחרי המנגינה והאקורדים של הרצועה.",
              "אחרי הייבוא: ״סימון המקטעים לפי המילים״, ואז הבדיקה.",
              "המילים שלכם כנראה ייפלו אחרת מאשר במקור — כוונו אותן בתצוגה ״לפי מילים״."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "האם צריך לקרוא תווים?",
            "a": "לא. מספיק לשמוע ״גבוה — נמוך״ ו״ארוך — קצר״. הפעילו ״סולם״ ולא יהיו תווים שגויים."
          },
          {
            "q": "האם התווים נשמרים באיפשהו?",
            "a": "כן, הם התווים של הטופס: כל שינוי עובר ישר לטופס, ו-Ctrl+Z מבטל אותו. אין שמירה נפרדת — לוחצים ״צור מהתווים״ ו-ACE Music לוקח אותם."
          },
          {
            "q": "כמה זמן יהיה השיר?",
            "a": "כמו התיבות שלו, ועוד כמה שניות לסיום. בטמפו 95 ב-4/4 תיבה נמשכת בערך 2.5 שניות: 16 תיבות הן כ-40 שניות, 64 תיבות כ-2.7 דקות. ACE Music כותב 10 דקות לכל היותר."
          },
          {
            "q": "למה ACE Music לא שר בדיוק את התווים שלי?",
            "a": "המודל עוקב אחרי התווים, אבל הוא לא סינתיסייזר: הוא עשוי לקשט את המנגינה או להזיז הברה. אם ההבדל גדול, ראו את המתכון ״השיר לא עוקב אחרי התווים״."
          },
          {
            "q": "האם צריך לצייר תופים ובס?",
            "a": "לא. רק את הקול ואם רוצים קו כלי בפתיחה ובהפסקות. ACE Music מנגן את השאר לפי הסגנון."
          },
          {
            "q": "מה זה טקסט ה-ABC בלוח הצדדי?",
            "a": "אותם תווים כתובים באותיות — זה מה ש-ACE Music מקבל. הוא כותב את התווים שלו באותה צורה. העורך כותב אותו בעצמו; ערכו אותו ביד רק אם אתם מכירים את הפורמט."
          },
          {
            "q": "איך מאזינים בלי ליצור שיר?",
            "a": "״הפעלה״ (Space) מנגנת את התווים בפסנתר. ״מטרונום״ מקליק את הפעמות, ״לופ״ חוזר על התיבות המסומנות."
          },
          {
            "q": "אפשר לקחת את התווים של טייק גמור?",
            "a": "כן: ״פתיחת התווים״ בטייק פותחת אותם לצפייה בלבד. ״שיר לפי התווים האלה״ לוקח אותם לטופס, ובטייק של ACE Music יש גם ״עשייה מחדש מתיבה N״."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "מפעיל את התווים לטייק הבא ויוצר אותו: {engine} שר אותם עם הסגנון והמילים מהטופס שלו"
  },
  "notesWrite": {
    "unreachable": "לא ניתן היה לכתוב את התווים: {engine} לא עונה. בדקו שהמנוע פועל (הכפתור למעלה בצד) ונסו שוב.",
    "failed": "לא ניתן היה לכתוב את התווים.",
    "retry": "נסו שוב; אם זה נכשל שוב, הפעילו את המנוע מחדש."
  },
  "notesAside": {
    "byCreate": "התווים הוזזו הצידה: {engine} יכתוב את המנגינה"
  }
}
