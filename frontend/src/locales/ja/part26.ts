// Machine-translated (ja). Short interface strings added with the Notes / Score editor work.
export default {
  "create": {
    "menu": {
      "groups": {
        "notes": "テイクの音符"
      },
      "reuseTip": "テイクの歌詞、スタイル、設定がフォームに戻ります。音符は、その音符で歌われたテイクの場合のみ戻ります（「元に戻す」で取り消せます）",
      "viewNotes": "音符を見る",
      "viewNotesTip": "テイクの音符を「ノート」で閲覧専用で表示：聴いて比較できます",
      "singNotes": "この音符で歌う",
      "singNotesTip": "テイクの歌詞とスタイルはフォームに、音符はフォームのカードに入ります",
      "singNotesWith": "この音符で{engine}で歌う",
      "downloadNotes": "音符をダウンロード",
      "notesBy": {
        "own": "あなたの音符で",
        "yue": "YuE2が作成",
        "ace": "ACE Musicが作成"
      },
      "midi": "音をMIDIに認識",
      "midiHint": "テイクの音から — 音符からではありません"
    },
    "notes": {
      "byYueTip": "このテイクの音符はYuE2が作成しました。メニューの「音符を見る」で表示できます",
      "byTake": "音符あり · テイク{n}から",
      "byTakeAny": "テイクの音符で",
      "byTrack": "音符あり · 「{title}」",
      "byAce": "ACE Musicの音符"
    }
  },
  "libraryPage": {
    "score": {
      "open": "音符を見る"
    }
  },
  "score": {
    "chips": {
      "tempoHintAce": "曲はこのテンポで再生されます。ACE Musicは音符から取得します。",
      "usualAce": "ACE Musicの音符では一般的",
      "usualIntroBarsAce": "4～16小節",
      "meterFrom": "{n}小節から{meter}",
      "meterChanges": "曲の途中で拍子が変わります：{list}。ここでの選択は曲全体に設定されます。特定の小節以降だけ変えるには、小節ルーラーを右クリックしてください。",
      "meterFromHint": "曲全体の拍子です。特定の小節以降だけ変えるには、小節ルーラーを右クリックしてください。",
      "other": "その他",
      "otherTitle": "別の旋法",
      "modes": {
        "major": "長調",
        "minor": "短調",
        "dorian": "ドリアン",
        "phrygian": "フリジアン",
        "lydian": "リディアン",
        "mixolydian": "ミクソリディアン",
        "locrian": "ロクリアン"
      },
      "modeHints": {
        "dorian": "第6音を半音上げた短調：ジャズ、ファンク、ケルト",
        "phrygian": "第2音を半音下げた短調：スペイン風、ダークなメタル",
        "lydian": "第4音を半音上げた長調：夢見るような、映画的",
        "mixolydian": "第7音を半音下げた長調：ロック、ブルース、フォーク",
        "locrian": "第2音と第5音を半音下げた短調：緊張感があり、まれ"
      }
    },
    "tools": {
      "snap": "スケール",
      "triplet": "3連符",
      "triplets": "3連符",
      "tripletMark": "T",
      "tripletTip": "2つ分の時間に3音"
    },
    "grid": {
      "keysHelp": "ツール：V 選択、B 鉛筆、E 消しゴム、C 分割。矢印キーで選択した音符を移動（上下はスケール単位、Ctrl：半音、Shift：1オクターブまたは1小節）、Q でグリッドに揃える、G でグリッドスナップの切替、K でスケール、Delete で削除、Ctrl+D で複製、Ctrl+A でパート全選択、Ctrl+Z で元に戻す、Space で再生。"
    },
    "chords": {
      "hintAce": "{key}の三和音"
    },
    "checks": {
      "titleFor": "{engine}向けチェック",
      "ace": {
        "basicsUnread": "ACE Musicは音符から取得しません：{list}",
        "basicsUnreadSub": "キー（旋法はその長調または短調として扱われます）、数字の拍子（4/4）、Q:1/4=95 のようなテンポを読み取ります",
        "unread": {
          "key": "キー",
          "meter": "拍子",
          "tempo": "テンポ"
        },
        "chordsWarnSub": "ACE Musicは自作の音符で、各小節にコードを1つ置きます",
        "emptyVocalSub": "ボーカルのメロディがありません：鉛筆で描くか、「曲から…」で取り込んでください",
        "sparseVocal": "歌詞の音節より音符が少ない",
        "sparseVocalSub": "音符{notes}個、音節{syllables}個。ACE Musicは自作の音符で、音節ごとにおよそ1音を書きます：残りのメロディを描くか、「曲から…」を使ってください",
        "insOkSub": "ACE Musicは自作の音符で、楽器をボーカルの上で鳴らすことはまれです",
        "sectionsSub": "ACE Musicは歌詞を音符とは別に取得し、行の配置は自分で行います",
        "lengthOk": "曲の長さはちょうどよいです",
        "lengthSub": "音符で{time}。ACE Musicは最大10分まで書きます",
        "lengthWarn": "音符では曲が10分より長くなります：{time}",
        "lengthWarnSub": "ACE Musicが書けるのは最大{limit}秒です — 終わりは聞こえません",
        "keyAsPlain": "ACE Musicには{key}が渡されます"
      }
    },
    "midi": {
      "leadAce": "ACE Musicは2つのパートで音符を書きます：ボーカルと楽器",
      "fitOctaveHintAce": "ボーカルパート全体が、選んだ声の音域にオクターブ単位で移動します。"
    },
    "empty": {
      "writeTitleAce": "ACE Musicに書かせる",
      "writeLeadAce": "フォームの歌詞とスタイルから：音符のみ、音声なし。聴いて直してから歌わせてください。",
      "writeOffAce": "ACE Musicがインストールされていません：モデルページでインストールできます。"
    },
    "rollUi": {
      "follow": "追従：再生に合わせてスクロール",
      "metronome": "メトロノーム：拍ごとにクリック",
      "zoomOut": "縮小 · Ctrl + ホイール",
      "zoomIn": "拡大 · Ctrl + ホイール",
      "fit": "曲全体：幅に合わせる",
      "keys": "キーとジェスチャー",
      "mute": "「{voice}」をミュート",
      "solo": "「{voice}」だけを聴く · 他はミュート",
      "grid": "グリッドにスナップ",
      "gridMenu": "グリッドにスナップ · Gキー",
      "gridTip": "グリッドにスナップ：{grid} · Gでオフ/オン",
      "gridOff": "スナップなし",
      "gridOffSub": "1/32刻み",
      "gridOffShort": "オフ",
      "gridDur": "音符の長さと同じ",
      "gridDurSub": "現在 {len}",
      "scale": "スケール {key}",
      "scaleTip": "スケール {key}：鉛筆はスケールの音にのみ置かれます（Shift：任意の音）、↑ ↓ でスケール単位に移動。Kキー",
      "copy": "コピー",
      "pasteHere": "ここに貼り付け",
      "pasteAt": "{bar}小節、{beat}拍",
      "quantize": "{grid}グリッドに揃える",
      "quantizeShort": "揃える",
      "quantizeTip": "開始と終了を{grid}グリッドに揃える · Q",
      "copyTip": "コピー · Ctrl C。Ctrl V でマウス位置に貼り付け",
      "step": "スケール単位",
      "semitone": "半音",
      "octave": "オクターブ",
      "stepUp": "スケール1段上",
      "stepDown": "スケール1段下",
      "zoomSel": "これらの音符にズーム",
      "setStart": "ここから再生を開始",
      "selectLane": "レーン全体を選択",
      "menu": "音符メニュー",
      "divider": "レーンの境界：ドラッグで高さを変更、ダブルクリックでリセット",
      "writeTo": "書き込み先",
      "hold": "押した長さ",
      "holdTip": "長さはキーを押していた時間で、曲のテンポに合わせ、グリッドに揃います",
      "holdNote": "キーを押し続ける：長さは押している時間で、曲のテンポ（{bpm}）に合わせ、{grid}グリッドに揃います。",
      "chordNote": "複数のキーを同時に：レーンには一番上の音が入ります。",
      "holdNow": "現在：{note} · {len}",
      "keysMoveTime": "グリッド1刻みで移動",
      "keysStep": "スケール1段（「スケール」なしでは半音）",
      "keysSemi": "半音1つ",
      "keysScale": "スケール：キーの音のみ",
      "keysGrid": "グリッドスナップのオフ/オン",
      "keysQuantize": "グリッドに揃える",
      "keysPaste": "マウス位置に貼り付け（なければ赤い線に）",
      "keysMenu": "音符メニュー",
      "rightClick": "右クリック",
      "tripletsHint": "3連符は小節線から数えます：1/8T は1拍に3音、1/16T は8分音符に3音です。"
    },
    "layout": {
      "panel": "プロパティ、チェック、ABC",
      "tabProps": "プロパティ",
      "tabChecks": "チェック",
      "tabAbc": "ABC",
      "pasteFallback": "クリップボードからABCを読み取れませんでした：右側のABCテキストに貼り付けてください。",
      "rollOpened": "ピアノロールが開いています：フォームに歌詞がないか、音符にボーカルがありません。",
      "openRoll": "ピアノロールを開く",
      "approx": "約",
      "approxTip": "言葉がおおよそどう配置されるか：音符ごとに1音節、順番に。{engine}は違う歌い方をするかもしれません。",
      "approxLine": "点の下の音節は大まかな配置です：音符ごとに1つ、順番に。{engine}は違う歌い方をするかもしれません。"
    },
    "ruler": {
      "hint": "クリック：ここから再生。ドラッグ：ループする小節。右クリック：この小節からの拍子",
      "meterFrom": "{n}小節から{meter}",
      "meterMenu": "{n}小節からの拍子",
      "meterHint": "次の拍子変更まで。音符はそれぞれの小節に残り、短い小節に収まらないものは削除されます。"
    },
    "abc": {
      "warn": {
        "meterChange": "パート間で小節の拍子が一致しません（最初のものを採用）",
        "tuplet": "3連符以外のグループと、1/32より細かい3連符は丸められます"
      }
    }
  },
  "midiPanel": {
    "recognize": "音をMIDIに認識"
  },
  "aceMusic": {
    "textTooLong": "スタイルと歌詞は合計{n}文字です。ACE Musicが受け付けるのは最大{max}文字です。歌詞かスタイルを短くしてください。",
    "fromNotes": "音符から",
    "lengthFromNotes": "音符で歌わせました：長さは楽譜全体（{score}秒）に終わりの数秒を足したものです。音符を脇に置くと、あなたの長さに戻ります。",
    "lengthFromNotesNone": "音符で歌わせました：完全な小節がないため、モデルが長さを選びます。",
    "frameHintNotes": "曲は音符で歌われます：テンポ、キー、拍子は音符から取られます。音符を脇に置くと、あなたの値に戻ります。",
    "retake": {
      "barTip": "新しいテイクは、カーソルより前でこのテイクの音符を保持し、残りを書き直します",
      "snapTip": "テイクの音符は、すべてのパートが小節を終えた位置でのみ切れます：{want}小節目ではありません。その手前で最も近いのは{n}小節目です。そこまで新しいテイクはこのテイクの音符を保持します。",
      "noCut": "{want}小節目より前に、すべてのパートが小節を終えた位置がありません：カーソルをもっと先に置いてください。"
    },
    "keyModeHint": "音符は{key}です：ACE Musicは長調と短調しか知らないため、{ace}が渡されます。音符自体は変更されません。"
  },
  "notesTaken": {
    "take": "テイク{n}の音符がフォームに入りました — 音符かスタイルを直して「作成」を押してください。",
    "track": "「{title}」の音符がフォームに入りました — 音符かスタイルを直して「作成」を押してください。",
    "open": "音符を開く",
    "undo": "元に戻す"
  },
  "notesFrom": {
    "card": {
      "take": "テイク{n}の音符",
      "takeTitled": "テイク{n}「{title}」の音符",
      "takeNoNumber": "テイクの音符",
      "track": "「{title}」の音符",
      "own": "あなたの音符",
      "yue": "YuE2の音符",
      "ace": "ACE Musicの音符"
    },
    "where": {
      "take": "テイク{n}から",
      "takeNoNumber": "テイクから",
      "track": "「{title}」から",
      "own": "あなたの音符",
      "yue": "YuE2が作成",
      "ace": "ACE Musicが作成"
    }
  },
  "notesCard": {
    "none": "音符はまだありません",
    "where": "音符の取得元",
    "sung": "歌唱あり",
    "aside": "脇に置く",
    "open": "開く",
    "replace": "置き換え",
    "replaceTitle": "別の音符",
    "shared": "音符はYuE2とACE Musicで共通です",
    "fromSong": "曲から…",
    "fromSongHint": "ファイルまたはライブラリのトラック（テイクもここにあります）",
    "midi": "MIDIファイル",
    "rewrite": "モデルで書き直す",
    "clear": "音符を削除",
    "clearTip": "フォームは音符を保持しません。「ノート」の「元に戻す」またはCtrl+Zで戻せます"
  },
  "notesHead": {
    "sung": "次のテイクで歌う",
    "sungTip": "次のテイクはこの音符を歌います。クリックで脇に置きます：モデルがメロディを自分で作ります",
    "asideTip": "音符は脇に置かれています：モデルがメロディを自分で作ります。クリックで次のテイクで歌わせます",
    "create": "音符から作成",
    "createTip": "{engine}は、フォームのスタイルと歌詞でこの音符を歌います",
    "instrumental": "インストゥルメンタルは音符を歌いません：フォームでボーカルをオンにしてください",
    "dotSung": "音符：次のテイクで歌う",
    "dotAside": "音符：脇に置く"
  },
  "notesView": {
    "title": "テイク{n}「{title}」の音符 · 閲覧専用",
    "titleTrack": "「{title}」の音符 · 閲覧専用",
    "leadEmpty": "今、フォームに音符はありません。",
    "leadSame": "フォームにはまさにこの音符が入っています。",
    "leadOther": "今、フォームには別の音符があります — {where}。",
    "badge": "閲覧専用",
    "badgeTip": "テイクの音符：聴いて比較できます。「この音符で歌う」でフォームに取り込めます",
    "sing": "この音符で歌う",
    "singWith": "この音符で{engine}で歌う",
    "singTip": "歌詞とスタイルはフォームに、音符はそのカードに入ります。取り消せます",
    "singHint": "歌詞とスタイルをフォームへ、音符をカードへ"
  },
  "notesAside": {
    "changed": "音符は脇に置かれました：歌詞とスタイルの両方が変わりました",
    "changedWhy": "歌詞とスタイルの両方が変わりました",
    "newSongWhy": "新しい曲がフォームに入りました",
    "rowLabel": "メロディ",
    "rowSung": "音符で",
    "rowAside": "音符は脇に置く",
    "openShort": "開く"
  },
  "notesSung": {
    "take": "テイク{n}の音符で歌唱",
    "takeNoNumber": "テイクの音符で歌唱",
    "track": "「{title}」の音符で歌唱",
    "yue": "YuE2の音符で歌唱",
    "ace": "ACE Musicの音符で歌唱",
    "own": "あなたの音符で歌唱"
  }
}
