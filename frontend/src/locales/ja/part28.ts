// Machine-translated (ja). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "楽器",
      "drums": "ドラム",
      "loop": "ループ",
      "melody": "メロディー",
      "chords": "コード",
      "channel": "チャンネル {n}",
      "list": "トラック",
      "add": "トラックを追加",
      "full": "トラックは12本までです。",
      "instrumentHint": "音色で鳴らすノート",
      "drumsHint": "キットのヒットをグリッドに置く",
      "loopHint": "ライブラリのループを数小節にわたって再生",
      "rename": "トラック名",
      "renameTip": "ダブルクリックで名前を変更",
      "removed": "トラック「{name}」を削除しました。Ctrl+Z で元に戻せます。",
      "mute": "ミュート",
      "solo": "ソロ",
      "delete": "トラックを削除",
      "deleteNamed": "トラック {name} を削除",
      "volumeOf": "{name} の音量"
    },
    "roll": {
      "label": "ピアノロール",
      "rulerTip": "クリックで再生位置を移動。Shift+ドラッグでループする小節を設定。",
      "keysTip": "鍵盤をクリックすると音が聞こえます",
      "velocity": "ベロシティ",
      "velTip": "ノートの上で上下にドラッグして、打鍵の強さを設定",
      "tool": "ツール",
      "draw": "描く",
      "drawTip": "ノートを描く：クリックするか、ドラッグして長さを設定（右クリックで削除）",
      "select": "選択",
      "selectTip": "ノートを選択：クリック、Shift+クリック、または枠をドラッグ",
      "grid": "グリッド",
      "triplet": "{n} 連符",
      "ghosts": "ほかのトラック",
      "ghostsTip": "ほかの楽器トラックのノートを薄く表示",
      "zoomIn": "拡大",
      "zoomOut": "縮小"
    },
    "drums": {
      "label": "ドラムグリッド",
      "bar": "小節",
      "repeat": "この小節を最後まで繰り返す",
      "copyTo": "コピー先の小節",
      "copy": "コピー",
      "clearBar": "この小節をクリア",
      "padTip": "クリックでこのパッドを試聴"
    },
    "pads": {
      "kick": "キック",
      "snare": "スネア",
      "closedHat": "クローズドハット",
      "openHat": "オープンハット",
      "clap": "クラップ",
      "lowTom": "ロータム",
      "rim": "リム",
      "crash": "クラッシュ"
    },
    "synth": {
      "piano": "ピアノ",
      "softKeys": "ソフトキー",
      "analogBass": "アナログベース",
      "squareLead": "スクエアリード",
      "warmPad": "ウォームパッド",
      "kit": "内蔵キット"
    },
    "sound": {
      "builtInHead": "内蔵",
      "fromClip": "クリップから",
      "fromSource": "{name} から",
      "title": "トラックの音色",
      "kitTitle": "ドラムキット",
      "untitled": "無題の音色",
      "range": "{from}–{to}、{n} ノート | {from}–{to}、{n} ノート",
      "pads": "{n} ヒット",
      "oneShot": "単音",
      "oneShotAt": "単音（{note} として再生）",
      "loading": "音色を読み込み中…",
      "loadFailed": "この音色を読み込めませんでした。",
      "library": "マイ音色",
      "libraryFailed": "ライブラリを読み込めませんでした。",
      "delete": "{name} を削除",
      "deleteTip": "ゴミ箱へ移動",
      "deleteConfirm": "「{name}」をゴミ箱に移動しますか？ライブラリのゴミ箱から元に戻せます。",
      "deleteFailed": "削除できませんでした：{error}",
      "extend": "足りない {n} ノートを追加 | 足りない {n} ノートを追加",
      "clean": "クリーン：{range}",
      "stretched": "引き伸ばし：{range}",
      "trackNotes": "トラックのノート：{range}",
      "extendNoGain": "この音色では、その方向にこれ以上ノートを作れないため、範囲はそのままです。",
      "describe": "音色の説明",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "作成",
      "ideas": "アイデア",
      "variantOf": "バリエーション {n}/{total}…",
      "noteOf": "ノート {n}/{total}…",
      "hitOf": "ヒット {n}/{total}…",
      "saving": "ライブラリに保存中…",
      "cancelled": "停止しました。",
      "pick": "バリエーションを聴いて、1つ選んでください。",
      "variant": "バリエーション {n}",
      "close": "閉じる",
      "needWords": "先に音色の説明を入力してください。",
      "noResults": "Stable Audio から結果が返りませんでした。もう一度お試しください。",
      "unclearWords": "この説明では、はっきりしたノートになりません。「soft piano」や「string pad」のような、もっと簡単な説明をお試しください。",
      "engine": {
        "stopped": "音色を作るには Stable Audio が必要です。作成済みの音色は Stable Audio なしで再生できます。",
        "starting": "Stable Audio を起動しています。しばらくしてからもう一度お試しください。",
        "notInstalled": "Stable Audio がインストールされていないため、ここでは新しい音色を作れません。",
        "noModel": "ノートを作るには Stable Audio の「medium」モデルが必要ですが、ダウンロードされていません。"
      },
      "engineStarting": "Stable Audio を起動中…",
      "unloads": "{engine} をアンロードします。",
      "modelsPage": "モデルを開く",
      "varyTitle": "似た音色を作る",
      "vary": {
        "brighter": "明るく",
        "softer": "やわらかく",
        "shorter": "短く",
        "darker": "暗く"
      },
      "varyName": {
        "brighter": "明るめ",
        "softer": "やわらかめ",
        "shorter": "短め",
        "darker": "暗め"
      },
      "usedFor": {
        "piano": "コードやメロディー向け",
        "softKeys": "ボーカルの下に敷くやわらかい音",
        "analogBass": "ベース向け：低音とビートを支えます",
        "squareLead": "ほかの音の上で目立つ明るいメロディー向け",
        "warmPad": "背景で鳴る長いコード",
        "kit": "どんなビートにも使えるキック、スネア、ハット、クラッシュ"
      },
      "usedShort": {
        "piano": "コードとメロディー",
        "softKeys": "ボーカルの下に",
        "analogBass": "低音とビート",
        "squareLead": "明るいメロディー",
        "warmPad": "長いコード",
        "kit": "どんなビートにも"
      },
      "hearOwn": "自分のノートで聴く",
      "hear": "聴く",
      "hearStop": "停止",
      "own": "自分の音色を作る",
      "ownShort": "自分で作る",
      "ownKit": "自分のキットを作る",
      "backToList": "選んだ音色に戻る",
      "ideasHint": "短くシンプルな説明が最適です：楽器とその特徴。",
      "idea": {
        "epiano": "エレクトリックピアノ",
        "strings": "ストリングス",
        "flute": "フルート",
        "guitar": "ギター",
        "bells": "ベル",
        "choir": "合唱",
        "acoustic": "アコースティック",
        "tr808": "808",
        "lofi": "ローファイ",
        "techno": "テクノ",
        "brushes": "ブラシ",
        "metal": "メタル"
      },
      "variantsResult": "1つのノートについて3つのバリエーションができるので、気に入ったものを選びます。",
      "kitResult": "8つのヒットができます：キック、スネア、ハット2つ、クラップ、タム、リム、クラッシュ。",
      "variantsReady": "バリエーションができました。1つ選んでください",
      "keep": "バリエーション {n} を使う",
      "keepHint": "トラック全体のノートになります。",
      "threeMore": "さらに3つ",
      "rewrite": "説明を変更",
      "canClose": "このメニューは閉じても構いません。作業は続きます。",
      "startsFirst": "最初に Stable Audio が起動します。",
      "startsInstead": "Stable Audio が起動し、{engine} は停止します。"
    },
    "shape": {
      "title": "音作り",
      "reset": "リセット",
      "wave": "波形",
      "waves": {
        "sine": "サイン",
        "triangle": "トライアングル",
        "sawtooth": "ノコギリ波",
        "square": "矩形波"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Tri",
        "sawtooth": "Saw",
        "square": "Sq"
      },
      "detune": "ディチューン",
      "cents": "{n} セント",
      "centsTip": "セント：半音の100分の1",
      "attack": "アタック",
      "release": "ノートの余韻",
      "releaseTip": "ノートを離してから音が続く長さ",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "長いノートを保持",
      "holdHint": "サンプルより長いノートでは、サンプルの安定した部分をループさせます。音によってはクリックノイズが出ることがあります。",
      "holdSome": "保持できるノートは一部だけで、ほかは録音どおりに減衰します。",
      "holdNone": "この音色には保持できる安定した部分が見つかりませんでした。",
      "tone": "トーン",
      "open": "全開",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "レゾナンス",
      "echo": "エコー",
      "echoTime": "エコータイム",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "スペース",
      "octave": "オクターブ",
      "octaveDown": "1オクターブ下",
      "octaveUp": "1オクターブ上",
      "fine": "ファインチューン",
      "glide": "グライド",
      "off": "オフ"
    },
    "top": {
      "title": "プロジェクト名",
      "toStart": "先頭に戻る",
      "play": "再生",
      "stop": "停止",
      "loop": "小節をループ",
      "loopFrom": "ループの最初の小節",
      "loopTo": "ループの最後の小節",
      "metronome": "メトロノーム",
      "tempo": "テンポ",
      "meter": "拍子",
      "key": "キー",
      "minor": "{tonic} マイナー",
      "major": "{tonic} メジャー",
      "bars": "小節数",
      "barsUnit": "小節",
      "undo": "元に戻す",
      "redo": "やり直す",
      "master": "マスター音量",
      "meterLabel": "マスターレベル",
      "meterTip": "マスターレベル。赤：ピークがフルスケールに達しました（保存されるトラックはそれ以下に抑えられます）。クリックで消去。"
    },
    "project": {
      "notesEmpty": "ノートにはまだノートがありません。",
      "midiEmpty": "この MIDI ファイルにはノートがありません。",
      "midiFailed": "MIDI ファイルを読み込めませんでした：{error}"
    },
    "panel": {
      "label": "トラックの音色",
      "sound": "音色",
      "working": "音色を作成中です。その間も作業を続けられます。",
      "volume": "音量",
      "db": "{n} dB",
      "pan": "パン",
      "centre": "中央",
      "pads": "パッド",
      "playPad": "{name} を再生",
      "padVolume": "{name} の音量",
      "remake": "このヒットを作り直す",
      "remakeNamed": "{name} を作り直す",
      "loopHint": "ループはプロジェクトのテンポで、設定した小節数にわたって再生されます。端をレーンでドラッグして調整できます。"
    },
    "comforts": {
      "tools": "ノートツール",
      "chord": "コード",
      "chordTip": "選択した各ノートに、曲のキーからコードを作る",
      "triad": "三和音",
      "seventh": "セブンスコード",
      "inKey": "キー {key} から",
      "arp": "アルペジオ",
      "arpTip": "選択したコードを、グリッドの刻みで1音ずつ順に鳴らす",
      "arpHint": "同時に始まるノートを1音ずつ、コードが終わるまで繰り返し鳴らします。",
      "arpUp": "上行",
      "arpDown": "下行",
      "arpUpDown": "上行と下行",
      "humanize": "ヒューマナイズ",
      "humanizeTip": "タイミングとベロシティを少しゆるめる（選択がなければすべてのノート）",
      "quantize": "クォンタイズ",
      "quantizeTip": "ノートの開始位置をグリッドに合わせる（選択がなければすべてのノート）",
      "selectFirst": "先にノートを選択してください。",
      "more": "キーとキーボード",
      "key": "キー",
      "keyTonic": "主音",
      "keyMode": "モード",
      "auto": "自動（{key}）",
      "modes": {
        "major": "メジャー",
        "minor": "マイナー",
        "dorian": "ドリアン",
        "phrygian": "フリジアン",
        "lydian": "リディアン",
        "mixolydian": "ミクソリディアン",
        "locrian": "ロクリアン"
      },
      "keepInKey": "ノートをキーに合わせる",
      "playKeyboard": "キーボードで演奏",
      "keyboardHint": "A S D F G H J K が白鍵、W E T Y U が黒鍵、Z と X でオクターブを下げる・上げる。先にロールをクリックしてください。",
      "keyboardPadsHint": "A S D F G H J K で8つのパッドを演奏します。先にグリッドをクリックしてください。",
      "octaveTip": "パソコンのキーボードはここから演奏します（Z と X でオクターブを変更）",
      "pads": "パッド",
      "midi": "MIDI キーボード",
      "midiOn": "MIDI キーボード：{name}",
      "midiAsking": "ブラウザーにアクセスを要求中…",
      "midiNone": "MIDI キーボードが接続されていません。接続すると自動的に検出されます。",
      "midiDenied": "ブラウザーが MIDI デバイスの使用を許可されませんでした。サイトの設定で許可して、もう一度オンにしてください。",
      "midiUnsupported": "このブラウザーでは MIDI キーボードを使えません。Chrome と Edge なら使えます。",
      "record": "録音",
      "stop": "停止",
      "recordTip": "1小節のクリックのあと曲が再生され、演奏した内容が再生位置からこのクリップに書き込まれます",
      "recordNeedsInput": "録音するには「キーボードで演奏」または MIDI キーボード（⋯）をオンにしてください",
      "click": "クリック",
      "clickTip": "メトロノーム：再生中、拍ごとにクリック音を鳴らします（書き出しには入りません）"
    },
    "editor": {
      "rollTitle": "ピアノロール",
      "clipBars": "{n} 小節 | {n} 小節",
      "rollEmpty": "ノートクリップをダブルクリックするとここで編集できます。楽器またはドラムトラックの空いた場所をダブルクリックすると新しく作れます。",
      "ghostsTip": "この時点のほかの楽器トラックのノートを薄く表示",
      "bars": "小節",
      "barsTip": "クリップの長さ。終わりを越えてノートを描くと長くなります",
      "barsLess": "1小節短く",
      "barsMore": "1小節長く",
      "soundMissing": "音色なし",
      "soundMissingHint": "この音色の元になったトラックがありません。代わりに内蔵の音色が鳴ります。別の音色を選んでください。",
      "addBeat": "ビート",
      "addBeatTip": "再生位置に4小節のビートを追加（またはトラックの任意の場所をダブルクリック）",
      "addNotes": "ノート",
      "addNotesTip": "再生位置に4小節のノートクリップを追加（またはトラックの任意の場所をダブルクリック）",
      "noAudioHere": "楽器トラックやドラムトラックにはノートを置きます。オーディオファイルはオーディオトラックにドロップしてください。",
      "moveRoll": "ピアノロールを移動：ドラッグ、またはクリックでメニュー",
      "freeze": {
        "action": "オーディオにフリーズ",
        "clipAction": "トラックをオーディオにフリーズ",
        "tip": "ノートを1つのオーディオファイルとして再生し、パソコンの負荷を軽くします。ノートは残るので、「フリーズ解除」で元に戻せます。",
        "badge": "フリーズ済み",
        "unfreeze": "フリーズ解除",
        "unfreezeTrack": "トラックのフリーズを解除",
        "unfreezeTip": "オーディオの代わりにノートが戻ります（オーディオを動かした場合は一緒に移動します）",
        "running": "オーディオにフリーズ中…",
        "failedShort": "フリーズできませんでした",
        "failed": "トラックをフリーズできませんでした：{error}。何も変更されていません。",
        "empty": "このトラックにはフリーズするノートがありません。",
        "soundMissing": "このトラックの音色がありません。フリーズする前に別の音色を選んでください。",
        "changed": "フリーズ中にトラックが編集されました",
        "clipLabel": "{name}（フリーズ済み）"
      },
      "fromAudio": {
        "hint": "このクリップにループ範囲があればそれを、なければクリップ全体を使います。",
        "scope": "対象：{what}。",
        "scopeClip": "クリップ全体、{len}",
        "scopeBar": "ループ、{n} 小節目",
        "scopeBars": "ループ、{a}–{b} 小節目",
        "markBar": "再生位置の小節にマークを付ける",
        "markBarHint": "ループがこの小節にかかります。スライスはその小節だけを対象にします",
        "noAudio": "このクリップのオーディオが読み込まれていないため、音色を作れません。",
        "instrument": "楽器にする",
        "instrumentHint": "1つの音を任意のノートで演奏できます。下に新しいトラックを作成",
        "onNewLane": "下の新しいトラックに",
        "onLane": "トラック「{name}」に",
        "pad": "ドラムパッドにする",
        "padHint": "キットのパッド1つに置きます。ほかのパッドはそのままです",
        "padLane": "ドラムトラック",
        "newLane": "新しいトラック",
        "padN": "パッド {n}：{name}",
        "slice": "分割する",
        "sliceHint": "8個までならキット、それ以上ならスライサーになります。クリップがそれらを再生し、比較のため元のクリップはミュートされます",
        "byHits": "ヒットで",
        "byGrid": "グリッドで",
        "step": "刻み",
        "steps": {
          "beat": "拍",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "音色を作成してマイ音色に保存中…",
        "failed": "音色を作成できませんでした：{error}",
        "noHits": "ヒットが見つかりませんでした。「グリッドで」をお試しください。",
        "instrumentName": "{name}（音色）",
        "kitName": "{name} + パッド",
        "padLaneName": "{name}（パッド）",
        "slicesName": "{name}（スライス）",
        "slicePad": "スライス {n}",
        "instrumentDone": "{note} の音色を作り、下の新しいトラックに置きました。ノートを描くと鳴らせます。",
        "unclear": "ノートがはっきりしないため、C4 として再生されます。",
        "padDone": "トラック「{lane}」のパッド「{pad}」に置きました。",
        "padDoneNew": "下の新しいドラムトラックのパッド「{pad}」に置きました。",
        "slicedKit": "{n} パッドに分割し、下の新しいドラムトラックに置きました。元のクリップはミュートされています。 | {n} パッドに分割し、下の新しいドラムトラックに置きました。元のクリップはミュートされています。",
        "slicedSlicer": "{n} 個に分割し、下の新しい楽器トラックに置きました（C2 から1つずつノートが対応）。元のクリップはミュートされています。 | {n} 個に分割し、下の新しい楽器トラックに置きました（C2 から1つずつノートが対応）。元のクリップはミュートされています。",
        "sliceCut": "最初の {n} 個だけが残りました。 | 最初の {n} 個だけが残りました。"
      },
      "audioNotes": {
        "menu": "このオーディオからノートを作る",
        "fromStem": "{stem} ステムから、下の新しいトラックに",
        "fromMix": "曲全体から。よいノートにするには、先にステムに分離してください。",
        "accurate": "高精度（ビデオカードで実行、YuE2 を起動）",
        "accurateHint": "MuScriptor がノートを書きます。今動いているエンジンを停止し、YuE2 を起動します。",
        "quick": "クイック（単音、ブラウザー内）",
        "quickHint": "クイックモードは一度に1音しか聴き取れません。コードやドラムは正しくなりません。",
        "quickDrums": "クイック（ヒット、ブラウザー内）",
        "quickDrumsHint": "ヒットを見つけ、キック、スネア、ハットにおおまかに分けます。",
        "splitFirst": "先にステムに分離",
        "splitFirstHint": "よりよいノートに：各ステムには楽器が1つだけ入っています",
        "noYue": "高精度のノートには YuE2 が必要ですが、インストールされていません。",
        "noTrack": "このクリップはライブラリのトラックではないため、クイックのみ使えます。",
        "noAudio": "このクリップのオーディオはまだ読み込まれていません。",
        "listening": "ノートを聴き取り中… {pct}%",
        "starting": "MuScriptor のために YuE2 を起動中…（初回は時間がかかります）",
        "queued": "ビデオカードを待っています…",
        "running": "MuScriptor がノートを書いています…",
        "reading": "ノートを読み取り中…",
        "busy": "ビデオカードが使用中です：テイクの作成中か、曲からノートを書き出し中です。終わってからもう一度お試しください。",
        "startFailed": "YuE2 が起動しなかったため、ノートは書き出されませんでした。",
        "failed": "このオーディオからノートを書き出せませんでした：{error}",
        "none": "このクリップにはノートが聴き取れませんでした。",
        "done": "{n} ノートを下の新しいトラックに追加しました。 | {n} ノートを下の新しいトラックに追加しました。",
        "doneDrums": "{n} ヒットを下の新しいドラムトラックに追加しました。 | {n} ヒットを下の新しいドラムトラックに追加しました。",
        "snapped": "マグネットがオンのため、グリッドに合わせてあります。",
        "cancel": "キャンセル",
        "cancelled": "停止しました：何も追加されていません。",
        "laneName": "{name}（ノート）",
        "drumLaneName": "{name}（ヒット）"
      },
      "writePart": {
        "title": "パートを書く",
        "open": "パートを書く",
        "openTip": "このトラックにパートを書く：コードから、ビートから、またはアシスタントで",
        "where": "「{name}」の {bar} 小節目から",
        "ready": "すぐに作成、モデルなし",
        "bass": "コードからベース",
        "bassStyles": {
          "roots": "ルート",
          "octaves": "オクターブ",
          "walk": "ウォーキング"
        },
        "drums": {
          "house": "ドラム：ハウス",
          "rock": "ドラム：ロック",
          "hiphop": "ドラム：ヒップホップ",
          "halftime": "ドラム：ハーフタイム"
        },
        "voice": "第2の声部",
        "voiceStyles": {
          "thirdBelow": "3度下",
          "sixthBelow": "6度下"
        },
        "chordsFrom": "ほかのトラックのコード：{chords}",
        "noChords": "ここではほかのトラックがノートを鳴らしていないため、従うコードがありません。キーのコード {chord} を使います。",
        "noMelody": "ここではほかのトラックがメロディーを鳴らしていないため、第2の声部を付ける対象がありません。",
        "melodyFrom": "「{name}」のメロディーの下に",
        "bars": "小節数",
        "barsLess": "1小節減らす",
        "barsMore": "1小節増やす",
        "assistant": "アシスタントで",
        "assistantTrial": "アシスタントで（試験機能）",
        "trial": "試験機能",
        "trialHint": "小さなモデルが書くため、うまくいかないことがよくあります。用意済みのパートなら必ず使えます。",
        "placeholder": "例：このコードに合うベースライン",
        "role": "パート",
        "roles": {
          "bass": "ベース",
          "melody": "メロディー",
          "chords": "コード"
        },
        "write": "書く",
        "another": "別バージョン",
        "anotherTip": "アシスタントが（別の seed で）書き直し、前のものと置き換えます",
        "unreadable": "アシスタントが読み取れないノートを書きました。もう一度お試しください。",
        "failed": "アシスタントがこのパートを書けませんでした。もう一度試すか、依頼の言い方を変えてください。",
        "maxBars": "アシスタントが一度に書けるのは {n} 小節までです。",
        "frozen": "このトラックはフリーズされています。ノートを追加するには、フリーズを解除してください。",
        "done": "{bar} 小節目に {n} 小節のパートを追加しました。",
        "moved": "再生位置の小節は使用済みのため、最初の空いている小節から始まります。",
        "shorter": "アシスタントは {n} 小節を書きました。 | アシスタントは {n} 小節を書きました。",
        "replaced": "前のものと置き換えて別バージョンにしました。Ctrl+Z で前のものに戻せます。"
      },
      "add": {
        "midi": "MIDI ファイル"
      },
      "hotkeys": {
        "title": "ピアノロール",
        "newClip": "新しいノートクリップ（楽器またはドラムトラックの空いた場所で）、または既存のものを開く",
        "delete": "選択したノートを削除",
        "copy": "ノートのコピーと貼り付け",
        "duplicate": "選択したノートを複製",
        "all": "すべてのノートを選択",
        "transpose": "選択したノートを上下に移動（Shift：オクターブ）",
        "nudge": "選択したノートをグリッドに沿って移動（Shift：1小節）",
        "space": "エディターの再生と一時停止",
        "play": "パソコンのキーボードでノートを演奏（「キーボードで演奏」がオン、ロールにフォーカス時）",
        "octave": "キーボードのオクターブを下げる・上げる",
        "inKey": "「ノートをキーに合わせる」がオンのとき：キーの1音階分",
        "record": "録音：1小節のクリックのあと、演奏した内容が再生位置に書き込まれます。停止または Space で終了"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2：スタイルの書き方",
        "lead": "YuE2 のスタイルは、英語の単語や短いフレーズをカンマで区切った1行です。開発者は、曲の言語、ジャンル、声、楽器、テンポを書くことを勧めています。この行は、書いたとおりにモデルへ渡されます。",
        "sections": [
          {
            "id": "order",
            "title": "行の構成要素",
            "head": [
              "項目",
              "YuE2 の開発者の書き方"
            ],
            "code": "second",
            "rows": [
              [
                "曲の言語",
                "English, Mandarin"
              ],
              [
                "ジャンル",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "声",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "歌い方",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "楽器",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "ベースとドラム",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "ムード",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "メロディーとハーモニー",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "空間",
                "natural concert hall acoustics"
              ],
              [
                "テンポ",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "試す価値のある言葉",
            "intro": "これらは YuE2 開発者の例にはありませんが、音楽モデルは通常理解できます。1つずつ加えて、耳で比べてください。",
            "head": [
              "項目",
              "言葉"
            ],
            "code": "second",
            "rows": [
              [
                "ジャンル",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "ムード",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "声",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "サウンド",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "書き方",
            "tone": "tips",
            "items": [
              "まず曲の言語（English や Spanish など）を書きます。開発者の例の大半がそうなっています。例は英語と中国語だけなので、ほかの言語は耳で確認してください。",
              "開発者の例には、たいてい5〜9個のフレーズが入っています。決まりではないので、もっと長い行でも構いません。",
              "具体的に書きます。「brushed drums」は「drums」より、「warm piano pop」は「pop」より多くを伝えます。",
              "「no」で除外できます。開発者は「no guitar」と書いています。モデルが従う保証はありません。",
              "テンポは数字で書きます：88 BPM。モデルにとっては希望にすぎず、テンポはノートのほうが正確に決まります。",
              "曲をノートから歌わせるときは、メロディーはノートから取られ、スタイルは声とアレンジを決めます。"
            ]
          },
          {
            "id": "limits",
            "title": "スタイルにできないこと",
            "tone": "note",
            "items": [
              "「instrumental」という言葉では声は消えません。歌のない音楽にするには、歌詞の上の「ボーカルなし」にチェックを入れてください。",
              "歌い手をバースごとに変えることはできません。声は曲全体で1回だけ指定します。",
              "歌手やバンドの名前を書いても何も保証されません。声そのものを説明してください。",
              "開発者はときどきキー（G major）を書きますが、効果は確認されていません。キーはノートで決まります。"
            ]
          },
          {
            "id": "examples",
            "title": "例",
            "examples": [
              {
                "label": "開発者",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "開発者",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "開発者",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "試し",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "試し",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2：歌詞の書き方",
        "lead": "聞かせたい言葉だけを書いてください。YuE2 はテキストをそのまま受け取るため、残した注釈も歌ってしまうことがあります。音や歌い方に関することはすべて「スタイル」に書きます。",
        "sections": [
          {
            "id": "tags",
            "title": "セクションタグ",
            "intro": "「ブロック」表示ではフォームがタグを書きます。「テキスト」表示では、タグは単独の行に角括弧で書きます。これは開発者の例で使われているタグで、英語、先頭は大文字、番号なしです。",
            "head": [
              "タグ",
              "意味"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "イントロ。開発者はこのタグに言葉を書きません。下に言葉があると、歌われる可能性が高いです。"
              ],
              [
                "[Verse]",
                "バース：物語の部分。毎回新しい言葉にします。"
              ],
              [
                "[Pre-Chorus]",
                "コーラスへ盛り上げる部分。"
              ],
              [
                "[Chorus]",
                "コーラス：主題を、一言一句同じ言葉で繰り返します。"
              ],
              [
                "[Interlude]",
                "楽器だけの部分で、言葉は書きません。"
              ],
              [
                "[Bridge]",
                "ブリッジ：終盤近くの新しい展開。"
              ],
              [
                "[Outro]",
                "エンディング：短い数行。"
              ]
            ]
          },
          {
            "id": "layout",
            "title": "テキストの配置",
            "items": [
              "タグは単独の行に書き、その下に言葉を置き、セクションの間は空行にします。",
              "開発者はバース、プリコーラス、ブリッジを4行にしています。コーラスは2倍にもできます：空行のあとに同じ4行をもう一度書きます。",
              "1行に1フレーズ。セクション内の行は長さをそろえます。開発者の例の1つでは、すべての行が7音節です。",
              "コーラスは毎回、全部書き出してください。",
              "行が増えるほど曲は長くなります。推定の長さは歌詞の上に表示されます。"
            ]
          },
          {
            "id": "rules",
            "title": "知っておくと便利なこと",
            "tone": "tips",
            "items": [
              "丸括弧はモデルにとって普通のテキストです。バックの声には使えます：(yes, I can)。(whisper) のような指示も歌われることがあります。",
              "数字や略語は、読みどおりに言葉で書くほうが安全です：「25」ではなく「twenty-five」。",
              "各言語は、その言語の文字で書いてください。",
              "自分のノートで歌わせるときは、ノートの数とだいたい同じ数の音節にしてください。そうしないと、言葉が引き伸ばされたり詰め込まれたりします。",
              "<music> のような山括弧の言葉は避けてください：モデルの内部用の印がこの形をしています。"
            ]
          },
          {
            "id": "fix",
            "title": "うまくいかなかったとき",
            "head": [
              "問題",
              "試すこと"
            ],
            "rows": [
              [
                "曲が短すぎる",
                "行を増やすか、フォーム下部で長さを設定してください。"
              ],
              [
                "曲が途中で切れる",
                "長さを上げるか、テキストを短くしてください。スタイル、歌詞、ノート、音楽は1つの枠を共有しています。"
              ],
              [
                "言葉が詰め込まれている",
                "長い行を2つに分け、長さをそろえてください。"
              ],
              [
                "モデルが注釈を歌った",
                "歌詞から取り除き、同じことを「スタイル」に書いてください。"
              ],
              [
                "違う言語で歌っている",
                "「スタイル」の先頭に言語を書いて、もう一度テイクを作ってください。"
              ]
            ]
          },
          {
            "id": "example",
            "title": "例",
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
        "title": "ACE-Step：スタイルの書き方",
        "lead": "ACE-Step は、カンマ区切りのタグも普通の文章も理解します。開発者が複数の形式で学習させたためです。大切なのは、聞こえるものを書き、矛盾させないことです。詳しいほど制御でき、少ないほどモデルが自分で補います。",
        "sections": [
          {
            "id": "dims",
            "title": "説明できること",
            "intro": "開発者のガイドにあるグループと言葉です。すべては必要ありません。大事なものを選んでください。",
            "head": [
              "項目",
              "言葉"
            ],
            "code": "second",
            "rows": [
              [
                "ジャンル",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "ムード",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "楽器",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "質感",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "時代",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "録音とミックス",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "声",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "動き",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "曲の構成",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "書き方",
            "tone": "tips",
            "items": [
              "具体的なほうが一般的より効果的です：「a sad song」ではなく「sad piano ballad with female breathy vocal」。",
              "BPM の数字、キー、拍子はスタイルに書かないでください。「設定」に専用の欄があります。「slow tempo」や「driving」のような言葉は、テンポ欄と食い違わなければ構いません。",
              "反対の要素をぶつけないでください。ストリングスとメタルの両方がほしいなら、どう移り変わるかを書きます：「starts with soft strings, then heavy metal guitars, ends with strings alone」。",
              "何かを強めたいときは、別の言葉でもう一度書きます。",
              "曲が別の言語でも、スタイルは英語で書いてください。開発者の例はすべて英語です。",
              "開発者のガイドの目安は512文字までです。長すぎるスタイルは、末尾がモデルに読まれません。"
            ]
          },
          {
            "id": "match",
            "title": "スタイルと歌詞は一致させる",
            "tone": "note",
            "intro": "スタイルは曲全体を、歌詞のタグは各パートを説明します。モデルは、この2つの矛盾をうまく調整できません。",
            "items": [
              "スタイルにバイオリンがあり、歌詞に [Guitar Solo] がある場合：[Violin Solo] を使ってください。",
              "スタイルが穏やかなバラードで、歌詞に [explosive] がある場合：どちらか一方にしてください。",
              "スタイルが女性の声で、歌詞に [Verse - Male] がある場合：声を1つに決めるか、スタイルに両方を書いてください。"
            ]
          },
          {
            "id": "fix",
            "title": "うまくいかなかったとき",
            "head": [
              "問題",
              "試すこと"
            ],
            "rows": [
              [
                "ありふれた音になる",
                "質感と時代を加えてください：warm、raw、70s live recording。"
              ],
              [
                "楽器が足りない",
                "もっと詳しく書き、セクションタグでも繰り返してください：[Intro - piano]。"
              ],
              [
                "テンポが違う",
                "「テンポ」欄で設定し、スタイルの中の食い違う言葉を削除してください。"
              ],
              [
                "ほぼ合っている",
                "スタイルはそのままにして、テイクを何回か作り、いちばんよいものを選んでください。"
              ]
            ]
          },
          {
            "id": "examples",
            "title": "例",
            "examples": [
              {
                "label": "開発者",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "開発者",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "開発者",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "タグ",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "タグ",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "文章",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step：歌詞の書き方",
        "lead": "ACE-Step の歌詞は台本のようなものです。言葉と、各パートで何が起こるかを示す角括弧のタグで書きます。「ブロック」表示ではフォームが主要なタグを書き、「テキスト」表示では好きなタグを書けます。",
        "sections": [
          {
            "id": "tags",
            "title": "セクションタグ",
            "intro": "タグは単独の行に書き、セクションの間は空行にします。言葉のないタグは、音楽の余白になります。",
            "head": [
              "タグ",
              "意味"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "イントロ。"
              ],
              [
                "[Verse], [Verse 1]",
                "バース。番号は省略できます。"
              ],
              [
                "[Pre-Chorus]",
                "コーラスへ盛り上げる部分。緊張が高まります。"
              ],
              [
                "[Chorus], [Final Chorus]",
                "コーラス、そして最後の最も強いコーラス。"
              ],
              [
                "[Bridge]",
                "ブリッジ：終わる前の展開。"
              ],
              [
                "[Build]",
                "エネルギーが上がります。"
              ],
              [
                "[Drop]",
                "ドロップ：エレクトロニック・ミュージックでの解放。"
              ],
              [
                "[Breakdown]",
                "楽器が減り、空気感が増します。"
              ],
              [
                "[Instrumental]",
                "歌のない部分。"
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "指定した楽器のソロまたは間奏。"
              ],
              [
                "[Outro], [Fade Out]",
                "エンディングとフェードアウト。"
              ],
              [
                "[Silence]",
                "無音。"
              ]
            ]
          },
          {
            "id": "voice",
            "title": "歌い方とエネルギー",
            "intro": "これらの指示も角括弧で書きます。単独の行に書くか、セクションタグのダッシュのあとに書きます：[Bridge - whispered]。",
            "head": [
              "記号",
              "意味"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "ささやき声で"
              ],
              [
                "[raspy vocal]",
                "かすれた声で"
              ],
              [
                "[falsetto]",
                "裏声で"
              ],
              [
                "[powerful belting]",
                "全力の声で"
              ],
              [
                "[spoken word]",
                "語りや朗読で"
              ],
              [
                "[harmonies]",
                "複数の声がハーモニーで"
              ],
              [
                "[call and response]",
                "声が掛け合いで"
              ],
              [
                "[ad-lib]",
                "ボーカルの即興"
              ],
              [
                "[low energy], [high energy]",
                "穏やか、エネルギッシュ"
              ],
              [
                "[building energy], [explosive]",
                "高まっていく、爆発する"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "括弧と文字",
            "head": [
              "書き方",
              "効果"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "ダッシュのあとに1つの詳細を書きます。複数を並べるとモデルが混乱したり、タグを歌ったりします。"
              ],
              [
                "We rise again (again)",
                "丸括弧はバックの声やエコーになります。中の言葉は歌われるので、(whisper) のような指示はここには書きません。"
              ],
              [
                "WE RISE AGAIN!",
                "大文字にすると強まり、叫びに近づきます。"
              ],
              [
                "Aliiive",
                "引き伸ばした母音です。確実ではなく、モデルが飛ばしたり誤発音したりすることがあります。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "行の書き方",
            "tone": "tips",
            "items": [
              "1行6〜10音節がもっとも効果的です。各バースの同じ位置にある行は、1〜2音節の差で長さをそろえます。",
              "1行は1回の息で収まる長さにします。長い行は2つに分けてください。",
              "曲の中心になるイメージを1つ決め、いろいろな角度から見ます。きれいな言葉の寄せ集め（「neon skies, electric hearts」）は空虚に聞こえます。",
              "コーラスは歌うたびに全部書き出してください。",
              "歌のない音楽にするには、歌詞の上の「ボーカルなし」にチェックを入れてください。",
              "言葉は曲の言語で、タグは英語で書いてください。"
            ]
          },
          {
            "id": "length",
            "title": "必要なテキストの量",
            "intro": "開発者の目安です。ゆっくりした曲では、同じ言葉でも時間がかかります。迷ったら長めの長さを選んでください。そうしないと慌ただしく聞こえます。",
            "head": [
              "曲の内容",
              "長さ"
            ],
            "rows": [
              [
                "2バースと2コーラス",
                "2:00〜2:30 から"
              ],
              [
                "同じ内容にブリッジを加えたもの",
                "3:00–4:00"
              ],
              [
                "同じ内容にイントロとアウトロを加えたもの",
                "3:30–4:30"
              ],
              [
                "イントロまたはアウトロ",
                "5〜10 秒"
              ],
              [
                "ソロまたは間奏",
                "5〜15 秒"
              ]
            ]
          },
          {
            "id": "example",
            "title": "例",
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
        "title": "ACE Music：スタイルの書き方",
        "lead": "ACE Music は、文章での説明もカンマ区切りのタグも同じようによく受け取ります。まずモデルがプラン（テンポ、キー、拍子、長さ、言語、そしてあなたのスタイルをより詳しくした独自版）を書き、そのプランから音楽を作ります。",
        "sections": [
          {
            "id": "dims",
            "title": "説明する項目",
            "intro": "言葉は開発者の200の例から取られており、行の順番は開発者の助言に従っています。",
            "head": [
              "項目",
              "言葉"
            ],
            "code": "second",
            "rows": [
              [
                "ジャンル",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "声",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "楽器",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "ムード",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "ミックス",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "リズム",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "曲の構成",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "書き方",
            "tone": "tips",
            "items": [
              "具体的なサブジャンルは、大まかな言葉に勝ります：「country」ではなく「honky tonk」、「rock」ではなく「metalcore」。",
              "アーティストではなく、音を説明してください。珍しい楽器なら名前を挙げるだけで構いません：oud、guzheng、pan flute。",
              "開発者の例の半数は350文字を超えますが、30文字ほどの短いものもあります。",
              "テンポ、キー、拍子は「設定」のそれぞれの欄で指定してください。スタイルに書いても単なるヒントで、私たちの検証では、書いたテンポがプランに残ったのは約3分の1の曲でした。",
              "矛盾させないでください。「a slow, high-energy dance track」のような場合、プランはどちらかに決めますが、あなたの意図とは限りません。",
              "スタイルは英語で、歌詞は曲の言語で書いてください。開発者はこれをもっとも安全な組み合わせと呼んでいます。スタイルに別の言語を使うことも可能です。",
              "惜しいときは、まず別の seed を試し、そのあとで言葉を変えてください。"
            ]
          },
          {
            "id": "lock",
            "title": "「スタイルをそのまま使う」",
            "tone": "note",
            "items": [
              "チェックを入れないと、プランがスタイルを広げて、頼んでいない楽器や声を加えることがあります。",
              "チェックを入れると、言葉は変更されずにそのまま渡されます。1語1語が大切なときや、編成を絞りたいときに役立ちます。",
              "単独の楽器だけになる保証はありません。モデルがほかの楽器を加えることもあります。",
              "テンポやキーは固定されません。それぞれ専用の欄があります。"
            ]
          },
          {
            "id": "instrumental",
            "title": "歌のない音楽",
            "items": [
              "スタイルに「instrumental」と書き、音楽がどう展開するかを説明してください：最初に何が入るか、どこで静かになるか、クライマックスはどこか。",
              "歌詞にはセクションタグだけを残すか、何も書かないでください。言葉が1行でもあると、曲になってしまいます。"
            ]
          },
          {
            "id": "examples",
            "title": "例",
            "examples": [
              {
                "label": "開発者",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "開発者",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "開発者",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "曲",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "歌なし",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music：歌詞の書き方",
        "lead": "歌詞はスタイルと同じくらい曲を導きます。セクションタグのあとに、誰が歌い、何が鳴るかを書けます。開発者の例のほとんどがこの形で書かれています。",
        "sections": [
          {
            "id": "tags",
            "title": "セクションタグ",
            "intro": "タグは単独の行に書き、セクションの間は空行にします。曲の言語に関係なく、タグは英語で書きます。",
            "head": [
              "タグ",
              "意味"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "イントロ。通常は言葉なし。"
              ],
              [
                "[Verse 1], [Verse 2]",
                "バース。番号を付けます。"
              ],
              [
                "[Pre-Chorus]",
                "コーラスへ盛り上げる部分。"
              ],
              [
                "[Chorus]",
                "コーラス。番号は付けません。"
              ],
              [
                "[Post-Chorus]",
                "コーラスの直後の短い部分。"
              ],
              [
                "[Bridge]",
                "ブリッジ：終盤近くの新しい展開。"
              ],
              [
                "[Final Chorus]",
                "最後で最大のコーラス。"
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "ソロとブレイク。言葉なし。"
              ],
              [
                "[Breakdown], [Build]",
                "エネルギーの低下と上昇。"
              ],
              [
                "[Outro]",
                "エンディング。"
              ]
            ]
          },
          {
            "id": "notes",
            "title": "ダッシュのあとの注記",
            "intro": "セクションを導くもっとも強い方法です：[Chorus - Full Band, Stacked Harmonies]。通常は英語の短いフレーズを1〜3個、カンマで区切ります。",
            "head": [
              "対象",
              "開発者の書き方"
            ],
            "code": "second",
            "rows": [
              [
                "誰が歌うか",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "歌い方",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "何が鳴るか",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "エネルギー",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "ほかに書けること",
            "head": [
              "書き方",
              "効果"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "バックボーカルとアドリブ：単独の行か行末に書きます。丸括弧の中はすべて歌われるので、指示は書きません。"
              ],
              [
                "Na na na, hey!",
                "ボーカリーズは、聞こえるとおりに書きます。"
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "下に行がないタグは、歌のない音楽になります。"
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "セクションごとのデュエット。スタイルにも書いてください。これは設定ではなく依頼なので、モデルが従わないこともあります。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "行の書き方",
            "tone": "tips",
            "items": [
              "1行に1フレーズ。開発者の英語の曲の通常の行は約35文字です。長すぎる行は、モデルが急ぎ足で通り過ぎます。",
              "セクション内の行は長さを似せてください。開発者は、バースを約5行、コーラスを6行、プリコーラスやブリッジを4行にするのが一般的です。",
              "コーラスは歌うたびに書き出してください。1回だけ書くと1回しか歌われません。繰り返しごとに注記を変えると、曲を盛り上げられます。",
              "開発者は行末にピリオドやカンマをほとんど付けませんが、「?」と「!」は残します。行全体を大文字で書くこともありません。",
              "絵文字、行番号、注釈は入れないでください。",
              "スタイルと歌詞を合わせて4096文字以内に収めてください。"
            ]
          },
          {
            "id": "length",
            "title": "必要なテキストの量",
            "intro": "長さを「自動」にすると、モデルが長さを決めます。以下は私たちの検証での結果で、かなりばらつきます。長さを自分で決めるときは、言葉が少なすぎると長い楽器パートが残り、多すぎると収まりきらないことがあります。",
            "head": [
              "歌う行数",
              "曲の長さ"
            ],
            "rows": [
              [
                "4",
                "30〜40 秒"
              ],
              [
                "8",
                "55〜75 秒"
              ]
            ],
            "items": [
              "3分の曲には、開発者は2バース、プリコーラス、2〜3回のコーラス、ブリッジを提案しています。"
            ]
          },
          {
            "id": "lang",
            "title": "ほかの言語の曲",
            "items": [
              "言葉はラテン文字ではなく、その言語の文字で書いてください。モデルはテキストから言語を判断します。スタイルとタグは英語のままにします。",
              "30言語のサンプルは「ACE Musicの例」にあります。",
              "声が金属的に聞こえますか？「パフォーマンス設定」の横の「?」を開いてください。試す価値のある値の組があります。"
            ]
          },
          {
            "id": "example",
            "title": "例",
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
        "title": "Stable Audio：スタイルの書き方",
        "lead": "Stable Audio はサンプルや音楽のライブラリで学習したため、それらの流儀の説明をもっともよく理解します。聞こえるものと録音のされ方についての、英語の1文以上の文章です。はっきりとは歌えないので、ここには歌詞の欄はありません。",
        "sections": [
          {
            "id": "music",
            "title": "音楽",
            "intro": "主要なことから細部へ進めます：ジャンル、楽器とリズム、ムード、展開、サウンドの順です。",
            "head": [
              "項目",
              "言い方"
            ],
            "code": "second",
            "rows": [
              [
                "ジャンルと時代",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "楽器とその音",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "リズム",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "ムードまたは情景",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "展開",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "録音",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "テンポ",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "サウンド",
            "intro": "3つの問いに答えます：何が音を出すか、何が起きるか、どう録音されたか。",
            "head": [
              "項目",
              "言い方"
            ],
            "code": "second",
            "rows": [
              [
                "音源と素材",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "動作",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "減衰",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "場所",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "距離と動き",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "出来事の順序",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "録音と加工",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "サービスタグ",
            "intro": "任意ですが、開発者は付けることを勧めています。結果がより一貫します。TrackType タグを書いていないと、フォームが自動で追加します（「サービスタグを追加」の設定）。",
            "head": [
              "タグ",
              "用途"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "声のない曲全体。"
              ],
              [
                "TrackType: Instrument",
                "単独の楽器またはパート。先頭に置きます。"
              ],
              [
                "TrackType: SFX",
                "効果音またはサンプル。"
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "ジャンル。複数指定でき、無関係なものでも構いません。"
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "編成。"
              ],
              [
                "Format: Duo",
                "デュオのように、複数の楽器が一緒に鳴るもの。"
              ]
            ]
          },
          {
            "id": "length",
            "title": "長さの選び方",
            "intro": "長さは言葉ではなく専用の欄で設定します。説明している内容に合った長さのほうが、結果がよくなります：ドアを閉める音に1分は要りません。Medium モデルは6:20まで、small は2:00までです。",
            "head": [
              "作るもの",
              "長さ"
            ],
            "rows": [
              [
                "ヒット音、クリック音",
                "1–3 s"
              ],
              [
                "動作：足音、ドア",
                "3–6 s"
              ],
              [
                "背景：雨、街",
                "6〜15 秒以上"
              ],
              [
                "ループ",
                "6–20 s"
              ],
              [
                "1つの楽器のパート",
                "20–180 s"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "書き方",
            "tone": "tips",
            "items": [
              "英語のみ：モデルはほかの言語の理解が劣ります。「アシスタントで書く」ウィンドウで自分の言語でアイデアを説明すれば、アシスタントが英語の説明を書きます。",
              "主要なことを先頭に書いてください。モデルが読むのは256トークン、およそ150語までで、残りは黙って切り捨てられます。",
              "楽器の音と録音のされ方を書きます：単に「guitar」ではなく「delicate finger picking, cavernous reverb」のように。",
              "聞きたいものを説明してください。「避けたいこと」欄が働くのは、「説明への忠実度」が1でないときだけです。",
              "テンポは数字で書きますが、耳で確かめてください。開発者は精度を約束していません。キーについても何も述べていません。",
              "「singer」や「vocals」のような言葉や歌詞の行は役に立ちません。せいぜい、聞き取れない声のような音になるだけです。",
              "モデルはシームレスなループを保証しません。つなぎ目のトリミングが必要になることがあります。"
            ]
          },
          {
            "id": "examples",
            "title": "例",
            "examples": [
              {
                "label": "音楽",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "音楽",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "パート",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "パート",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "サウンド",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "サウンド",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "背景",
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
          "title": "エンジンを選ぶ",
          "text": "「作成」を開きます。左にエンジンが並んでいます：YuE2、ACE-Step、Stable Audio、ACE Music。ボーカル入りの最初の曲には YuE2 を選んでください。停止中は、フォームのメインボタンが「YuE2-3B を起動して作成」になり、エンジンを自動で起動します。初回の起動には数分かかります。"
        },
        {
          "title": "曲を説明する",
          "text": "フォームに歌詞とスタイルを入力します。または、フォームのヘッダーにある「アシスタントで書く」を押し、アイデアを一言で説明すると、アシスタントがフィールドを埋めます。長さとテイク数を選び、メインボタンを押します。"
        },
        {
          "title": "テイクを聴く",
          "text": "テイクはフォームの隣のセッションに表示されます（スマートフォンでは下）。待っている間、テイクの行には今の状況が表示されます。最初にエンジンの起動、次に曲の作成です。作ったものはすべて自動でライブラリに保存されます。"
        },
        {
          "title": "ステムに分離",
          "text": "ボーカル、ドラム、ベース、その他をワンクリックで。テイクのメニューの「ステムに分離」、ライブラリの「ステムとノート」タブ、またはエディターで直接行えます。"
        },
        {
          "title": "エディターで仕上げる",
          "text": "ステムをトラックに並べ、AI アレンジャーでパートを足し、エフェクトを設定します。"
        },
        {
          "title": "書き出し",
          "text": "WAV または MP3 にミックスダウンするか、トラックを Reaper プロジェクトや DAWproject と一緒に書き出します。"
        }
      ],
      "compare": [
        {
          "label": "向いている用途",
          "ace": "手早い曲やインストゥルメンタル、多数のバリエーションを続けて",
          "yue": "ボーカル入りの曲を一度に丸ごと",
          "sa3": "インストゥルメンタル、効果音、サンプル。エディター内で音声の補完と続きの生成も",
          "am": "48 kHz で最長10分のボーカル入りの曲。ノートは見て編集できます"
        },
        {
          "label": "トラックを元にした作業",
          "ace": "カバー、区間のリペイント、パートの追加、パートの抽出、続きの生成",
          "yue": "別のトラックのメロディーに合わせた曲：フォームで「メロディー」、次に「自分で」を選び、SheetSage2 または MIDI ファイルを使います",
          "sa3": "範囲のリペイント、続きの生成、別スタイルのカバー（音声から音声）。ミックスの上にパートを足すことはできません",
          "am": "ライブラリのどのトラックでもカバー（メロディーとコードに沿います）。ある地点からテイクを再生成。曲からノートを作成"
        },
        {
          "label": "自分だけのスタイル",
          "ace": "自分のトラックで学習した LoRA",
          "yue": "なし",
          "sa3": "なし（LoRA 対応は計画中）",
          "am": "いいえ（スタイルがそのまま説明です。「スタイルをそのまま使う」で正確に保たれます）"
        },
        {
          "label": "長さ",
          "ace": "10〜300 秒、1 回につき 1、2、4 テイク",
          "yue": "歌詞が収まる長さ、または 1〜8 分。1 回につき 1〜4 テイク",
          "sa3": "最長 6 分（medium）または 2 分（small）。1 回につき 1、2、4 テイク、秒数は 1 回ごと",
          "am": "最長10分（空欄：歌詞で決まり、最低30秒）。1回に1〜4テイク"
        },
        {
          "label": "MIDI",
          "ace": "なし",
          "yue": "トラックやステムを MIDI に変換（MuScriptor）",
          "sa3": "なし",
          "am": "ノートは MIDI と DAW に書き出せます"
        },
        {
          "label": "ライセンス",
          "ace": "MIT：商用利用可。公開する前に最新の条件を確認してください",
          "yue": "CC BY-NC 4.0 と作者の許可：個人は曲を販売・収益化できます。企業にはライセンスが必要です",
          "sa3": "Stability AI Community License：年間 100 万 USD 未満なら無料。インストゥルメンタルのみで、ボーカルは不可",
          "am": "ACE Music v1 Flash Community License：出力は商用も含め自由に利用可能。ACE Music（acemusic.ai）のクレジットを表記してください"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "ホーム画面で、曲、インストゥルメンタル、効果音を1〜2文で説明し、エンジンを選びます。歌詞の言語とプロンプトを誰が書くかは「詳細」にあります。「歌詞とスタイルを書く」（ACE-Step のインストゥルメンタルなら「スタイルを書く」）では、プロンプトアシスタント（ローカルの Qwen3.5 モデル）が、エンジンの形式でプロンプトを書きます：スタイルタグ、セクションごとの歌詞、テンポ、キー。それを編集するか、生成するか、エンジンのフォームで開きます。効果音の場合、アシスタントは Stable Audio の説明を書きます。アシスタントのモデルがなければ、入力した文がそのままフォームに入ります。「作成」ページでは、YuE2 と ACE Music のフォームのヘッダーと、ACE-Step の「自分の歌詞」にある「アシスタントで書く」ボタンが同じ働きをします。ACE-Step の「説明から作る」モードと Stable Audio では、フィールド内の ✦ ボタンです。アシスタントのモデルとデバイスは「モデルと設定」で指定します。"
      },
      "local": {
        "text": "生成はこのパソコン上で行われ、クラウドサービスは使いません。モデルは初回起動時に一度だけダウンロードされます。各モデルには独自のライセンスがあり、生成したトラックはそれを作ったモデルのライセンスに従います。フッターの「モデルとライセンス」をご覧ください。YuE2-3B は個人が自分の立場で使う場合、商用も含めて無料です。企業は作者からライセンスを受ける必要があります。"
      }
    }
  },
  "footer": {
    "yueNote": "重みは CC BY-NC 4.0 に個別の作者許可が加わったものです。個人は曲を公開・販売・収益化でき、クライアントワークも含みます。企業は YuE2 の作者からライセンスを受ける必要があります。重みそのものは販売できません。オプションのアダプターで作ったインストゥルメンタルは非商用に限ります。",
    "demucsNote": "ステム分離。コードは MIT ですが、学習済み重みのライセンスは明確でないと作者が述べています。"
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "フォームを開く",
    "openFormTitle": "「作成」の {engine} のフォーム。フレーズと種類が引き継がれます",
    "reuseFailed": "このトラックの設定が見つかりませんでした。",
    "recentSongs": "最近の曲",
    "takes": "{n} テイク | {n} テイク",
    "byNotes": "ノートから",
    "byNotesTip": "指定したノートに合わせて歌う",
    "takesGroup": "テイク",
    "takePlaying": "再生中",
    "takeFavorite": "お気に入り",
    "moreTakes": "ほか {n} テイク | ほか {n} テイク",
    "fewerTakes": "テイクを少なく表示"
  },
  "aceGen": {
    "modeDescribeShort": "説明",
    "modeOwnShort": "歌詞",
    "lengthOwn": "現在は自分で決めた長さです：{v}。「すべてのパラメーター」ウィンドウのスライダーで設定します。",
    "manual": {
      "bpm": "テンポ、BPM"
    },
    "bySimpleLead": "上のスタイルから曲を作る場合、ACE-Step は歌詞を自分で書きます。その前に歌詞を読んで直したいときは、今のうちに書かせてください。",
    "bySimpleWrite": "今すぐ歌詞を書く",
    "bySimpleOwn": "自分で書く",
    "styleHintFull": "カンマ区切りのタグか文章。英語がおすすめです：モデル開発者の例はすべて英語です。"
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "ボーカル",
      "instrumentalShort": "歌詞なし"
    },
    "styleNonLatin": "{engine} は英語のスタイルタグを理解します。スタイルの付け方がわからないときは、フォームのヘッダーの「アシスタントで書く」を押してアイデアを一言で説明してください。アシスタントがタグを選びます。",
    "manual": {
      "params": {
        "steps": "ステップ"
      }
    },
    "help": {
      "cot": {
        "lead": "プランとは、YuE2 が音を出す前に書くもの、つまりメロディーと、それに付くコードです。通常はフォームが、メロディーパネルの2つの質問から自動で決めます：YuE2 が自分で作曲するときの「先にメロディーとコードを考える」と、フォームにノートがあるときの「音符のコードで歌う」です。プランを自分で指定するには、「すべてのパラメーター」ウィンドウのメロディーグループにある「プラン」行を使います。初期値は「自動」です。「先にメロディーとコードを考える」のチェックボックスは、初期状態でオンです。"
      },
      "advanced": {
        "rules": [
          "まずタグと歌詞です。曲が「思ったのと違う」ときは、この設定ではなくそれらに原因があります。パラメーターは結果を磨くもので、性格は変えません。",
          "一度に1つの欄だけ、seed は同じに。そうすれば変更の効果がわかります。seed を変えるとすべてが変わります。",
          "細かい調整よりテイクです。seed を変えて3〜4テイク作るほうが、1時間かけて数値をいじるより成果が出ることが多いです。"
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "説明の例",
      "hint": "クリックすると説明が「スタイル」に入ります。「元の内容に戻す」で取り消せます。",
      "items": {
        "lofi": "勉強用のローファイ・ヒップホップ",
        "synthwave": "夜のシンセウェーブ",
        "ambient": "静かなアンビエント・パッド",
        "drums": "ファンクのドラムループ",
        "orchestra": "壮大なオーケストラの盛り上がり",
        "rain": "窓にあたる雨",
        "forest": "夜明けの森",
        "door": "ドアを強く閉める音",
        "whoosh": "素早いウーッシュ音",
        "coins": "テーブルの上のコイン"
      }
    },
    "manual": {
      "perVariant": "テイクごとに説明",
      "needTwo": "2テイク以上のとき"
    },
    "translateHint": "Stable Audio は英語をもっともよく理解します。アシスタントがあなたの文章から英語のプロンプトを書くか、翻訳だけを行います。",
    "perVariant": "テイクごとに説明",
    "perVariantHint": "各テイクに別々のテキストを付けて、1回の実行で生成します。同じ設定で2つの説明を A/B 比較できます。",
    "variantPrompt": "テイク {n}",
    "needPrompts": "先にすべてのテイクの説明を入力してください。"
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "ノート",
        "mixer": "ミキサー",
        "sfx": "サンプル"
      }
    },
    "addTrack": "トラックを追加",
    "start": {
      "title": "どこから始めますか？",
      "library": "ライブラリのトラック",
      "libraryHint": "完成した曲：カット、ミックス、声と楽器への分離ができます。",
      "instrumentHint": "メロディー、ベース、コード：ノートを描き、鳴らす音色を選びます。",
      "drumsHint": "曲のためのビート：グリッドにヒットを置くと、ドラムキットが鳴らします。",
      "file": "パソコンのファイル",
      "fileHint": "曲、録音、または MIDI。曲はステムに分離して、同時にノートも書き出せます。",
      "drop": "音声や MIDI をここにドロップできます。曲はステムに分離して、同時にノートも書き出せます。",
      "adding": "追加中…",
      "notes": "「作成」のノート",
      "notesHint": "メロディー、楽器、コードがそれぞれ1つのトラックになります。",
      "notesNone": "「作成」ページでノートを書いたときのためのものです。今はありません。",
      "midiHint": "ほかのプログラムのノート：各パートが1つのトラックになります。"
    },
    "import": {
      "title": "このファイルをどうしますか？",
      "notes": "ステムに分離してノートを書く",
      "notesHint": "ボーカル、ドラム、ベース、その他と、それぞれの下にノートが付きます。変更したり、別の音色で鳴らしたりできます。",
      "notesEngine": "YuE2 がノートを書きます。ほかのモデルが動いている場合は停止します。",
      "stems": "ステムに分離",
      "stemsHint": "4つのオーディオトラック：ボーカル、ドラム、ベース、その他。",
      "asIs": "そのまま追加",
      "asIsHint": "1つのトラックになります。あとで分離できます。",
      "asIsOnly": "ファイルの音声を持つ1つのトラック。",
      "noYue": "ノートには YuE2 が必要ですが、インストールされていません。",
      "noDemucs": "Demucs が必要ですが、インストールされていません。",
      "progress": "「{name}」を読み込み中",
      "step": {
        "add": "ファイル",
        "stems": "ステム",
        "notes": "ノート"
      },
      "count": "{n} / {total}",
      "now": {
        "add": "ファイルを追加中…",
        "stems": "ステムに分離中…",
        "starting": "YuE2 を起動中…",
        "queued": "ビデオカードを待っています…",
        "notes": "ノートを書いています：{stem}。ステムはそれぞれのトラックにあり、作業できます。"
      },
      "notesLane": "ノート：{name}",
      "stop": "停止",
      "retry": "もう一度試す",
      "stopped": "停止しました。できあがった分はトラックに残ります。",
      "stoppedAdd": "停止しました：ファイルはトラックに追加されていません。",
      "busy": "「{name}」が終わるまで待つか、先に停止してください。",
      "stemsFailed": "ステムに分離できませんでした：{error}",
      "notesFailed": "ノートを書き出せませんでした（{stems}）：{error}",
      "doneStems": "ファイルをステムに分離しました。",
      "doneNotes": "完了：ファイルをステムに分離し、その下に {n} ノートを作りました。ノートのトラックは今はミュートされています：聴くにはトラックの M をオフにしてください。 | 完了：ファイルをステムに分離し、その下に {n} ノートを作りました。ノートのトラックは今はミュートされています：聴くにはトラックの M をオフにしてください。",
      "noNotes": "ファイルをステムに分離しましたが、ノートは聴き取れませんでした。"
    },
    "emptyHint": "ライブラリのトラック、楽器、ドラムを追加するか、トラックにオーディオファイルをドロップしてください",
    "exportedAsNewTrack": "ファイルをダウンロードし、ライブラリにも追加しました。",
    "exportedNoDownload": "ライブラリに保存しました（ダウンロードなし）。",
    "exportedFileOnly": "ファイルをダウンロードしました。",
    "exportToLibrary": "ライブラリにも追加",
    "exportToLibraryTitle": "WAV または MP3 を新しいトラックとしてライブラリにも保存します",
    "exportMissing": "書き出しを中止しました：クリップ {names} のオーディオが読み込まれませんでした。トラックを復元するか、クリップを削除してください。 | 書き出しを中止しました：クリップ {names} のオーディオが読み込まれませんでした。トラックを復元するか、クリップを削除してください。",
    "exportSilent": "何も聞こえません：すべてのクリップまたはトラックがミュートされています。どれかのミュートを解除して、もう一度書き出してください。",
    "exportUntitled": "無題",
    "exportNothing": "書き出すものがありません：すべてのトラックが空かミュートです。",
    "exportPacking": "ファイルを梱包中…",
    "soundInTrash": "ゴミ箱にあります — ライブラリで元に戻してください",
    "soundInTrashHint": "この音色の元になったライブラリのトラックはゴミ箱にあります。まだ再生できます。ライブラリで復元しないと、30日後に完全に削除されます。",
    "clipMenu": {
      "label": "クリップ",
      "open": "クリップメニュー",
      "split": "再生位置で分割",
      "duplicate": "複製",
      "linked": "リンクコピー",
      "linkedHint": "1つのノートを編集すると、すべてのコピーが変わります",
      "linkedTip": "リンク中：1つを編集すると、すべてのコピーが変わります",
      "unlink": "以後は別々に編集",
      "unlinkHint": "このクリップはコピーに従わなくなります。ノートはそのまま残ります",
      "repeatTip": "小節を繰り返します：引き伸ばすと、もう一度再生します",
      "repeat": "内容を繰り返す",
      "repeatHint": "長く引き伸ばすと、クリップはその小節を何度も繰り返し再生します",
      "openNotes": "ノートを開く",
      "openBeat": "ビートを開く",
      "delete": "削除",
      "song": "このメロディーから曲を作る",
      "songHint": "ノートは「作成」に入ります。言葉とスタイルはそこで追加します",
      "songScope": "対象",
      "scopeClip": "このクリップ",
      "scopeLane": "トラック全体",
      "withChords": "ほかのトラックのコードを含める",
      "singYue": "YuE2 で歌う",
      "singAce": "ACE Music で歌う",
      "noEngine": "メロディーを歌わせるには、「モデル」ページで YuE2 または ACE Music をインストールしてください。",
      "noNotes": "このクリップには歌わせるノートがありません。",
      "replaceNotes": "「作成」にはすでにノートがあります。置き換えますか？あとで元に戻せます。",
      "rollPattern": "このクリップはこれらの小節を繰り返します。ここでの変更は、すべての繰り返しに反映されます。"
    },
    "confirmLeave": "保存せずに離れますか？",
    "recovery": {
      "found": "{time} の未保存の変更が見つかりました。",
      "restore": "復元",
      "discard": "破棄"
    },
    "snapTitle": "マグネット：クリップはグリッドに吸着し、端は隣のクリップにくっつきます。Alt を押しながらドラッグすると逆の動作になります",
    "snapResolution": "マグネットのグリッド刻み",
    "snapRes": {
      "auto": "自動",
      "bar": "小節",
      "beat": "拍",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "秒",
    "rulerBars": "小節",
    "barBeatTitle": "小節と拍（4/4）",
    "guide": {
      "steps": [
        {
          "title": "トラックを追加",
          "text": "「トラックを追加」ボタンでメニューが開きます：ライブラリのトラック（全体またはステム）、楽器、ドラム、ノート、MIDI。パソコンのファイルはトラックに直接ドロップできます。"
        },
        {
          "title": "クリップを並べる",
          "text": "クリップをドラッグして移動し、端でトリミングします。ナイフ（C）はクリックした位置でクリップを切り、消しゴム（E）はドラッグした部分を消します。フェードはクリップの端のハンドルで引きます。"
        },
        {
          "title": "テンポに合わせる",
          "text": "BPM 欄がプロジェクトのテンポを決め、クリップの W ボタンでそのテンポに合わせます。「マグネット」はクリップをグリッドに置き、「秒 | 小節」スイッチはルーラーとグリッドが数える単位を選びます。"
        },
        {
          "title": "ミックス",
          "text": "トラックの音量とパン、各トラックとマスターに8種類のエフェクト。「ミキサー」ボタンでミキサーを表示します。"
        },
        {
          "title": "保存",
          "text": "「保存」または Ctrl+S。未保存の変更があるままページを離れようとすると、エディターが警告し、変更のバックアップがこのブラウザーに残ります。"
        },
        {
          "title": "書き出し",
          "text": "WAV または MP3（ダウンロードされ、チェックを入れるとライブラリにも追加されます）、または Reaper プロジェクトや DAWproject 付きのステムで、自分の DAW で仕上げます。"
        }
      ],
      "clip": [
        "ドラッグでクリップを移動し、端でトリミングします。トリミング中も波形は縮まないので、残る音声がそのまま見えます。元のファイルは変更されません。",
        "クリップ上のボタンは波形に重なり、マウスを乗せたときやクリップを選択したときに表示されます。オンにしたものは常に表示されます。M はクリップをミュートし、S はそれだけを鳴らし、W はプロジェクトのテンポに合わせ、×は削除します。",
        "端のハンドルでフェードを設定します。両方を合わせてもクリップの長さを超えません。ハンドルがない場合、すべての端に15 ms のマイクロフェードが入り、切れ目でクリック音が出ません。切ったクリップが次の断片にそのまま続く箇所にはフェードがなく、切れ目は聞こえません。",
        "トランスポートのツール：選択（V）はクリップを移動・トリミングし、ナイフ（C）はクリックした位置でクリップを切り、消しゴム（E）はドラッグした部分を消し、クリックするとクリップ全体を消します。ナイフと消しゴムはグリッドとクリップの端に吸着します。Esc で選択に戻ります。",
        "S は選択したクリップを再生位置で切ります。何も選択していないときは、再生位置にあるすべてのクリップを切ります。Ctrl+D はクリップの直後にコピーを置きます。",
        "クリップは半透明で、タイムラインのグリッドが透けて見えます。"
      ],
      "tempo": [
        "クリップのテンポは追加時に最初の30秒から検出されます。検出は単純なので、複雑な素材では外れることがあります。",
        "W は音程を変えずに、クリップをプロジェクトの BPM に引き伸ばします。",
        "「マグネット」がオンのとき、ドラッグしたクリップはグリッド線に吸着し、ほかのクリップの隣ではその端にくっつきます。オフのときは自由に動きます。Alt を押しながらドラッグすると逆の動作になります。グリッドの刻みは「マグネット」の隣で選びます：自動（ズームに追従）、小節、拍、1/8、1/16。「秒 | 小節」スイッチは、ルーラーが数える単位（プロジェクトの BPM に基づく小節と拍、4/4）を選びます。",
        "「ループ」は、ルーラー上の範囲を繰り返します：全体を動かすか、端をドラッグします。「マグネット」がオンなら、端はグリッドに吸着します。同じ範囲が AI アレンジャーの選択範囲になります。範囲の外でルーラーをクリックすると、その位置に移動します。"
      ],
      "save": [
        "プロジェクトはこのパソコンに保存されます。「プロジェクトに戻る」で一覧が開きます。",
        "WAV と MP3 は、エディターが再生するのと同じオーディオグラフでオフラインレンダリングされ、ダウンロードされます。「ライブラリにも追加」にチェックがあれば、ライブラリにも追加されます。",
        "「ステム + Reaper（.zip）」：各トラックを、プロジェクトの先頭から、音量、パン、エフェクト付きの個別の WAV として書き出し、テンポ入りの Reaper プロジェクトも付きます。",
        "DAWproject：Bitwig Studio、Studio One、Cubase 用のオープン形式で、同じ内容のセットです。"
      ],
      "tips": [
        "いちばん早い始め方：「ライブラリのトラック」で「ステムとして」を押すと、トラックが4つのトラックになって入ります。",
        "「マグネット」をオンにし、BPM を設定してルーラーを小節に切り替えると、カットと移動が拍に合います。",
        "Ctrl+Z はあらゆる操作を元に戻します。ステムへの分離やアレンジャーのバリエーション選択も含まれます。",
        "場所が足りませんか？「ミキサー」ボタンでミキサーを折りたたむか、パネルを ⋮⋮ のつまみでドラッグしてください。"
      ],
      "limits": [
        "プロジェクトは「保存」または Ctrl+S でのみ保存されます。このブラウザーは未保存の変更のバックアップを保持し、次にプロジェクトを開いたときに復元を提案します。",
        "元に戻せるのは直近30ステップです。",
        "テンポ検出は単純です。複雑な素材では、BPM を耳で確認してください。",
        "DAWproject ファイルは形式の仕様に従っていますが、すべての DAW で試したわけではありません。"
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "再生と一時停止"
        },
        {
          "keys": "S",
          "action": "選択したクリップを再生位置で切る。何も選択していないときは、その位置にあるすべてのクリップ"
        },
        {
          "keys": "V / C / E",
          "action": "ツール：選択、ナイフ、消しゴム"
        },
        {
          "keys": "Del / Backspace",
          "action": "選択したクリップを削除"
        },
        {
          "keys": "Ctrl+D",
          "action": "選択したクリップを複製"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "選択したクリップのリンクコピー：ノートは両方で共通になります"
        },
        {
          "keys": "Ctrl+Z",
          "action": "元に戻す（最大30ステップ）"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "やり直す"
        },
        {
          "keys": "Ctrl+S",
          "action": "プロジェクトを保存"
        },
        {
          "keys": "Esc",
          "action": "選択を解除して選択ツールに戻る"
        },
        {
          "keys": "← →",
          "action": "再生位置を1グリッド刻みで移動、Shift で4刻み"
        },
        {
          "keys": "Home / End",
          "action": "先頭または末尾へ"
        },
        {
          "keys": "+ / −",
          "action": "ズーム"
        },
        {
          "keys": "?",
          "action": "このシート"
        },
        {
          "keys": "Tab",
          "action": "次のクリップ、トラック、ハンドル"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "グリッド刻みまたは0.1秒で移動、Alt で0.01秒"
        },
        {
          "keys": "Shift+← →",
          "action": "クリップを短く／長くする"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "クリップの中へ：そのボタン、フェード、トリム（Esc で戻る）"
        },
        {
          "keys": "Tab, ← →",
          "action": "ループの端を移動"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+ホイール",
          "action": "ズーム"
        },
        {
          "keys": "Alt+ホイール",
          "action": "トラックの高さ"
        },
        {
          "keys": "ナイフでクリック",
          "action": "その位置でクリップを切る"
        },
        {
          "keys": "消しゴムでドラッグ",
          "action": "クリップのその部分を消す。クリックするとクリップ全体を消す"
        },
        {
          "keys": "Alt+ドラッグ",
          "action": "クリップ、端、またはループ：マグネットを逆にする"
        },
        {
          "keys": "Shift+ドラッグ",
          "action": "タイムラインをスクロール。中ボタンでも動きます"
        },
        {
          "keys": "ルーラーをクリック",
          "action": "移動（ループ範囲の外で）"
        },
        {
          "keys": "ファイルをトラックへ",
          "action": "その位置にパソコンのファイルをクリップとして追加"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "矢印キーで移動。Enter：ボタンとハンドルへ（上下で切り替え、Esc で戻る）。Shift+F10：メニュー。",
    "trackColor": "トラックの色：{color}。クリックして変更",
    "trackColorTitle": "トラックの色",
    "colors": {
      "purple": "紫",
      "blue": "青",
      "cyan": "シアン",
      "emerald": "エメラルド",
      "green": "緑",
      "yellow": "黄",
      "orange": "オレンジ",
      "red": "赤",
      "pink": "ピンク",
      "slate": "スレート"
    },
    "volume": "音量",
    "warpClip": "プロジェクトのテンポに合わせる",
    "warpClipBpm": "プロジェクトのテンポに合わせる（クリップのテンポ：{bpm} BPM）"
  },
  "library": {
    "title": "ライブラリのトラック",
    "filterAllTip": "曲とトラック。AI のバリエーションとサンプルには専用のタブがあります",
    "filters": {
      "all": "トラック"
    }
  },
  "create": {
    "startAndCreateByNotes": "{name} を起動してノートから作成",
    "assistant": {
      "open": "アシスタントで書く",
      "openShort": "アシスタント",
      "title": "アシスタント",
      "subtitle": "歌詞とスタイルを {engine} のフォームに書き込みます",
      "subtitleStyle": "スタイルを {engine} のフォームに書き込みます",
      "idea": "アイデア",
      "placeholder": {
        "song": "例：雨の夜の街を歌うシンセポップ",
        "music": "例：雨の夜に勉強するための、あたたかいローファイ"
      },
      "what": "書く内容",
      "field": {
        "style": "スタイル",
        "lyrics": "歌詞",
        "tempo": "テンポとキー"
      },
      "keepHint": "チェックを外したものは、フォームの内容がそのまま残ります。",
      "gpu": "{model} はグラフィックカードで書きます：その間、{engine} はアンロードされます。",
      "noun": {
        "style": "スタイル",
        "description": "説明",
        "lyrics": "歌詞",
        "tempo": "テンポとキー"
      },
      "and": "、",
      "replaceOne": {
        "style": "フォームにはすでにスタイルがあります：置き換えられます。",
        "description": "フォームにはすでに説明があります：置き換えられます。",
        "lyrics": "フォームにはすでに歌詞があります：置き換えられます。",
        "tempo": "フォームにはすでにテンポとキーがあります：置き換えられます。"
      },
      "replaceMany": "フォームにはすでに {list} があります：置き換えられます。",
      "replaceUndo": "ボタン1つで元に戻せます。",
      "enter": "書く",
      "cancel": "キャンセル",
      "write": "フォームに書き込む",
      "replace": "フォームを置き換える",
      "close": "閉じる",
      "needIdea": "先にアイデアを入力してください",
      "needField": "書く内容にチェックを入れてください",
      "busy": "アシスタントは今、{engine} のフォームに書き込んでいます。終わるまで待つか、停止してください。",
      "missingLead": "アシスタントは、一言から歌詞とスタイルを書きます。専用のモデル（{size} から）が必要で、一度だけダウンロードします。",
      "missingHint": "それまでは、フォームを自分で入力してください。",
      "missingHintExamples": "それまでは、フォームを自分で入力するか、「例」から選んでください。",
      "download": "「モデル」でダウンロード",
      "stage": {
        "unloading": "エンジンをアンロード中…",
        "starting": "起動中…",
        "queued": "順番待ち…",
        "loading": "モデルを読み込み中…",
        "classifying": "アイデアを読み取り中…",
        "writing": "プロンプトを作成中",
        "retrying": "もう一度作成中",
        "done": "完了"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "停止",
      "stopping": "停止中…",
      "progress": "アシスタントがフォームに書き込んでいます",
      "filled": "アシスタントが {list} を入力しました",
      "preset": "プリセット「{name}」でフォームが変更されました",
      "failed": "アシスタントが書けませんでした：{error}",
      "openAgain": "もう一度開く",
      "dismiss": "閉じる"
    },
    "rail": {
      "ace_step": "ステップ",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "各回の実行はテイクの行になります。次のテイクを作っている間も聴けます。",
    "takesRail": {
      "waiting": "待機中：{n}"
    },
    "phone": {
      "tabs": "曲とセッション",
      "song": "曲",
      "session": "セッション {n}",
      "engine": "エンジン"
    },
    "notes": {
      "byChords": "ノートのコード",
      "byChordsTip": "ノートにこの楽器のメロディーがなかったため、コード、テンポ、キーだけがテイクに入りました"
    },
    "takeMenu": "テイク {n} の操作"
  },
  "libraryPage": {
    "yueLicence": "YuE2：個人のクリエイターは商用も無料",
    "yueLicenceHint": "個人が自分の立場で YuE2 の曲を公開・販売・収益化できます。企業は YuE2 の作者からライセンスを受ける必要があります。アダプターで作ったインストゥルメンタルは非商用です。詳細：モデルとライセンス。"
  },
  "sheet": {
    "inspector": "設定",
    "inspHide": "隠す",
    "inspHideTip": "設定を隠す",
    "inspShow": "設定",
    "inspShowTip": "すべての設定を表示",
    "changedN": "変更：{n}",
    "changedTip": "変更した設定も送信されます：細かい調整を開いてください",
    "done": "完了",
    "newSong": "新しい曲",
    "soundEdit": "{label}：編集、{n} タグ",
    "soundFold": "{label}：折りたたむ",
    "style": "スタイル",
    "styleEdit": "{label}：編集",
    "styleHint": {
      "yue2": "カンマ区切りのタグ · 英語で、曲の言語を最初に",
      "ace_step": "タグまたは文章 · 英語で",
      "ace_step_simple": "曲を一言で · どの言語でも",
      "ace_music": "フレーズによる説明 · 英語で",
      "stable_audio": "フレーズによる説明 · 英語がおすすめ"
    },
    "styleKept": "書いたまま",
    "melody": "メロディー",
    "length": "長さ",
    "params": "パラメーター",
    "fine": "細かい調整",
    "quality": "品質",
    "seed": "Seed",
    "tempo": "テンポ",
    "steps": "ステップ",
    "model": "モデル",
    "byEngine": "{engine} が書く",
    "was": "以前は {v}",
    "less": "{name}：減らす",
    "more": "{name}：増やす",
    "preset": "プリセット",
    "modelSub": "精度とステップ",
    "after": "曲のあと",
    "sections": "セクション",
    "rangeHint": "過去の曲から、1行におよそ何秒かかるか",
    "byEngineMelody": "{engine} がメロディーを書く",
    "drawInNotes": "ノートで描く",
    "changedLines": "ノートの作成後にテキストが変更されました（{n} 行）：新しい言葉は古いメロディーに載せられ、ノートの帯はありません。",
    "lineNotes": "行「{line}」のメロディー：ノートで開く",
    "withMelody": "メロディーあり",
    "textOnly": "テキストのみ",
    "melodyView": "言葉の横にメロディー",
    "byDefault": "初期値",
    "description": "説明",
    "start": {
      "title": "どこから始めますか",
      "lead": "歌詞がまだありませんか？曲を一言で説明すれば、アシスタントが歌詞とスタイルを書きます。",
      "describe": "アイデアを説明",
      "verseShort": "バース",
      "chorus": "コーラス",
      "examples": [
        "娘のための子守歌、静かなギター",
        "山を歌うロックのアンセム、男性ボーカル",
        "雨の夜の街を歌うシンセポップ"
      ],
      "example": "例",
      "paste": "テキストを貼り付け",
      "verse": "バースから始める"
    }
  },
  "formMode": {
    "groups": {
      "sound": "サウンド",
      "melodyLength": "メロディーと長さ",
      "modelLength": "モデルと長さ"
    },
    "params": {
      "title": "パラメーター",
      "changed": "変更：{n}",
      "resetAll": "すべてリセット",
      "random": "ランダム",
      "stepsTitle": "デコードステップ：多いほどきれいですが遅くなります",
      "main": "メイン"
    },
    "ownHint": "設定で値が手動で変更されました。"
  },
  "score": {
    "chords": {
      "singLockedTip": "プランはフォームで手動指定されています：「すべてのパラメーター」ウィンドウの「プラン」行です。このチェックボックスに任せるには、そこで「自動」に戻してください。"
    },
    "workspace": {
      "close": "ノートを閉じる",
      "closeTip": "ノートを閉じます。フォームには残ります"
    }
  },
  "aiPart": {
    "noModelShort": "パートには ACE-Step の base モデルが必要です（turbo ではパートを追加できません）。「モデル」ページでダウンロードし、ACE-Step を再起動してください。",
    "openModels": "モデルを開く",
    "why": {
      "engine": "先に {engine} を起動してください（上）。",
      "starting": "{engine} を起動中…",
      "model": "この種類のモデルがダウンロードされていません。"
    },
    "lyricsHelp": {
      "tips": [
        "「ボーカルの言語」が自動のときは文字で判断します：キリル文字はロシア語（і、ї、є、ґ があればウクライナ語）、ラテン文字は英語として歌われます。スペイン語、ドイツ語などは言語を手動で選んでください。",
        "テキストの量は長さに合わせてください：2分なら2バースと2コーラスが目安、15秒の範囲なら数行です。時間に対して言葉が多すぎると、詰め込まれます。",
        "バックボーカル：コーラスのフックやメインのエコーなど、バックの歌い手が歌う部分だけを書きます。メインの歌詞全体は書きません。",
        "リペイント、続きの生成、カバー：範囲内で歌う言葉を書きます。ボーカルがなければ、欄は空のままにします。",
        "コーラスの言葉を毎回同じにすると、モデルがコーラスのメロディーを同じに保ちやすくなります。",
        "6〜10音節の短い行のほうが、長い行よりメロディーに予想どおり収まります。"
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 はインストゥルメンタルと効果音を作り、エディターのリペイント、続きの生成、カバーを担います。エディターのサンプラーで自分の楽器、ドラムキット、ループを作るには、その medium モデルが必要です。2段階です：先にエンジンをインストールし、次にモデルをダウンロードします。主要な3つのモデルには Hugging Face のサインインが必要です。"
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "プロンプトアシスタントはローカルの言語モデル Qwen3.5 です。アイデアに忠実に、アイデアの言語または選んだ言語で歌詞を書きます。そのモデルは「モデル」ページでダウンロードします。",
        "ACE-Step では、エンジンの実行中は ACE-Step 自身の言語モデルもプロンプトを書けます。速く、通常5〜20秒ですが、アイデアからそれやすくなります。",
        "歌詞の言語は初期状態ではアイデアの文字から決まります。「詳細」で選べ、プロンプトを書く担当も同じ場所にあります。「作成」ページでは、アシスタントのウィンドウにあります。"
      ],
      "after": [
        "「別のテイク」は、同じアイデアからプロンプトを書き直します。",
        "「フォームで開く」は、プロンプトを「作成」ページのエンジンのフォームに、設定ごと入れます。",
        "アイデアとプロンプトは、ページを離れたり再読み込みしたりしても残ります。「生成」を押すと次のアイデアのために消去され、「リセット」で手動でも消去できます。",
        "「作成」ページでは、同じアイデアがアシスタントのウィンドウに入ります（YuE2 と ACE Music のフォームのヘッダーと、ACE-Step の「自分の歌詞」にある「アシスタントで書く」ボタン）：書く内容にチェックを入れ、「フォームに書き込む」でそのままフォームに入れ、「元の内容に戻す」でフォームを復元します。フォームが自分で説明を求める場所（ACE-Step の「説明から作る」、Stable Audio）では、フィールドの隅にある ✦ ボタンが、入力済みの内容から書きます。"
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "YuE2 がインストゥルメンタル（ボーカルなしの曲）を作れるようにします。Mothersuperior の LoRA で、CC BY-NC 4.0。モデルカードでは非商用利用のみ許可されています。"
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "英語で、例：female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "歌詞なしはインストゥルメンタルになります。",
    "chordsOnlyNotice": "歌詞がなければ、楽器がメロディーを担当しますが、ノートにはその楽器のパートがありません：テイクにはコードだけが入ります。",
    "examples": {
      "short": "例"
    },
    "autoModel": "自動",
    "metre": "拍子"
  },
  "notesHelp": {
    "openTipAce": "わかりやすく：メロディーの描き方と、ACE Music がそれをどう歌うか",
    "sections": {
      "what": {
        "expertIntro": "ボックスの裏には「メロディープラン」があります。手動で選ぶこともできます：「すべてのパラメーター」ウィンドウの「プラン」行です。初期値は「自動」で、ボックスがプランを決めます。手動で選んだプランが優先されます：ボックスはそのまま表示されますが、行を「自動」に戻すまで変更できません。現在のプランは表に印が付いています。"
      }
    },
    "sectionsAce": {
      "what": {
        "title": "ノートとは何か、ACE Music にはなぜ必要か",
        "p": [
          "ノートは、小節で描いた曲のメロディーです：どの音を歌うか、いつ始め、どれだけ伸ばすか。楽譜が読める必要はありません。どちらの音が高くどちらが低いかが聞き分けられれば十分です。",
          "<b>ノートなし</b> ACE Music がメロディーを自分で作ります。まず曲のプラン（テンポ、キー、拍子、長さ）を書きます。「先に音符を書く」にチェックがあれば、次にノートを書き、そのあと音楽を作ります。テイクごとに違います。",
          "<b>ノートあり</b> ACE Music は自分のノートを書かず、あなたのノートを受け取って音楽を作ります。テンポ、キー、拍子はノートから取り、テイクの長さもフォームがそこから数えます。モデルが各ノートにどれだけ正確に合わせるかは、まだ測っていません：2〜3テイク作って、いちばんよいものを選んでください。",
          "フォームでは、ノートは ABC テキスト（同じノートを文字で書いたもの）として保持されます。エディターが自動で書くので、触る必要はありません。"
        ],
        "choiceTitle": "ACE Music フォームのメロディー",
        "choice": [
          "<b>「ACE Musicが作る」</b> — モデルがメロディーを自分で作ります。「先に音符を書く」にすると、まずノートを書き、それに合わせて歌います：遅くなりますが、ノートはテイクと一緒に保存され、ここで開けます。",
          "<b>「ACE Musicが書き、私が直す」</b> — ノートだけで、音声はありません。ここで開き、聴いて、直してから「音符から作成」を押します。空のノート画面の「ノートを書く」も同じです。",
          "<b>「自分で」</b> — 曲はここのノートに合わせて歌われます：描いたもの、インポートしたもの、モデルが書いたもの、テイクから取ったもの。",
          "<b>「トラックのカバー」</b> — トラックのメロディーとコードで、別のスタイルの曲を作ります。ノートのないトラックは、先にノートが書き起こされます。",
          "ACE Music には「音符のコードで歌う」のボックスがありません：メロディーとコードを含め、ノートをそのまま受け取ります。"
        ]
      },
      "lanes": {
        "p": [
          "ノートには2つのトラックがあります。<b>ボーカル</b>（紫ピンクのノート）は歌い手が歌うもの。<b>楽器</b>（ティール）は楽器の1本のメロディーライン：イントロ、ブレイク、エンディングです。",
          "鉛筆は選択中のトラックに書き込みます。もう一方をクリックすると切り替わります。「ミュート」と「このトラックのみ」は、ここで聞こえる音を変えるだけで、曲には影響しません。",
          "<b>声が歌っている間、楽器がたいてい鳴らない理由。</b> ACE Music が自分でノートを書くときがそうだからです：その譜面では、楽器はほぼ必ず声のない箇所で鳴ります。チェックは、両方が鳴る小節を指摘します。これは注意で、エラーではありません。",
          "ドラム、ベース、バッキングは描く必要はありません：ACE Music がスタイルとコードから自分で鳴らします。"
        ],
        "voice": [
          "ボーカルトラックの男性／女性スイッチは、歌い手に快適な音域を設定します。音域外のノートには赤い枠が付き、チェックが元に戻す提案をします。スタイルに female や female vocals とあれば、スイッチは自動で切り替わります。",
          "<b>この音域は ACE Music にも合っています。</b> 自分で書くノートのほぼすべてのボーカルノートが、この範囲に入ります：男声で100のうち95、女声で100のうち98です。",
          "MIDI をインポートするとき、「声に合わせてオクターブを調整」は、ボーカルパートをオクターブ単位でこの範囲に移動します。"
        ]
      },
      "key": {
        "tempo": [
          "<b>テンポ</b>は1分あたりの拍数（BPM）です。70〜90 は穏やか、95〜120 は中程度、130 以上は速めです。ACE Music はテンポをノートから取り、曲のプランに書き込みます。",
          "<b>拍子</b>は、1小節の拍の数です。4/4 はポップとロックのほぼすべて、3/4 はワルツ、6/8 は揺れる感じ、バラードです。わからなければ 4/4 のままにしてください。",
          "<b>長さ</b>は曲の小節数です。ACE Music フォームはテイクの長さをノートから数え、終わりのために数秒を加えます。ACE Music は10分を超える曲は書きません。"
        ]
      },
      "chords": {
        "p": [
          "<b>コード</b>は、複数の音を同時に鳴らしたものです。ギター、キー、ベースの伴奏はこれに基づきます。コードはノートの上に1列に並び、通常は1小節に1つです。",
          "小節のコード（または列の空いた場所）をクリックすると、別のものを選べます。<b>合うもの</b>が先に並びます：キーのコードです。その下は「短調でよく使う」または「長調でよく使う」と、試すための「その他」です。「聴く」でコードが鳴り、「1小節に2つ」は小節を2つのコードに分けます。",
          "何を選べばよいかわからないときは、「最初から描く」が入れるものをそのまま使ってください：実績のある4コード進行です。",
          "<b>音楽をご存じの方へ</b> — グリッドの下のスイッチで、コードにローマ数字（I、IV、V、vi…）を表示します：キーの中での度数です。理論を知っている人向けで、ほかの人には必要ありません。"
        ],
        "singNote": "ACE Music はコードを含めてノートをそのまま受け取ります：「音符のコードで歌う」のボックスはありません。自分で書くノートにも、すべての小節にコードを入れます。"
      },
      "parts": {
        "p": [
          "曲はパートで構成されています：イントロ、バース、プリコーラス、コーラス、ブリッジ、間奏、アウトロ。エディターでは、小節の上の色付きのリボンです。",
          "パートは歌詞のタグに結び付いています：[Verse] はバース、[Chorus] はコーラス、[Bridge] はブリッジ、といった具合です。ACE Music は歌詞をノートとは別に受け取り、行をノートに自分で割り当てます。ノートのパートは、各パートの小節数が足りているかを見るのに役立ち、チェックが歌詞のタグと照合します。",
          "パートをクリックするとメニューが開きます：種類、名前、「セクションを繰り返す」（2回目のコーラスを一瞬で）、「この後ろにセクションを追加」、「セクション全体を表示」、「小節ごと削除」。パートの端はドラッグできます。",
          "<b>「歌詞に合わせてパートを付ける」。</b> MIDI をインポートすると、通常パートはありません。歌詞にタグがあれば、エディターがボタン1つでそれに従ってノートにパートを付けます：小節が歌詞のタグの順に分けられます。"
        ],
        "tip": "ACE Music のノートで一般的なのは：イントロとブリッジが4〜16小節、バースとコーラスが8〜16小節です。"
      },
      "start": {
        "ways": [
          {
            "title": "最初から描く",
            "text": "キー、テンポ、拍子を選ぶと、エディターが歌詞から枠を作ります：[Verse] と [Chorus] のタグからパート、適切な小節数、仮のコード。あとは鉛筆でボーカルのメロディーを描くだけです。メロディーが頭の中にあるときに最適です。"
          },
          {
            "title": "曲から…",
            "text": "音声ファイルを選ぶと、SheetSage2 がメロディー、コード、パートを書き起こします。1〜2分かかります。YuE2 のインストールが必要です：SheetSage2 はその中で動きます。ボーカルがはっきりしていて、コーラスやノイズのないトラックで最もうまくいきます。"
          },
          {
            "title": "MIDI をインポート",
            "text": "DAW、楽譜アプリ、ウェブサイトからの .mid ファイルをドロップします。選択画面で、どのパートをボーカル、どれを楽器にするか選びます。ドラムなどは除外され、和音からは最高音が取られます。「声に合わせてオクターブを調整」は、メロディーを声の音域に移動します。テンポ欄：書き起こしは、曲がもっと速くても遅くても 120 BPM で保存されることがよくあります。本当のテンポを入力すれば、ノートが聞こえる位置に収まります。"
          }
        ],
        "sparse": "ACE Music は自分のノートで、1音節につきおよそ1ノートを書きます。MIDI の書き起こしのノートが歌詞の音節数よりずっと少ない場合（自動書き起こしではよくあります）、言葉にノートが足りなくなります。チェックが警告します。ピアノロールか「歌詞ごと」の表示でメロディーを埋めるか、「曲から…」でノートを取ってください。",
        "also": [
          "<b>ピアノを弾く</b> — 画面上のキーボードまたは MIDI キーボードで：ノートはカーソルから順に書き込まれます。",
          "<b>ABC を貼り付け</b> — メロディーがすでに ABC であるなら（インポートメニュー）。",
          "<b>ACE Music に書かせる</b> — 空のノート画面の「ノートを書く」：モデルが、フォームの歌詞とスタイルからノートだけを書きます。音声はありません。",
          "<b>テイクのノート</b> — ノートのある ACE Music のテイクには「ノートを開く」があり、閲覧専用で開きます。「この音符で歌う」はノートをフォームに取り込みます。「N 小節目からやり直す」は新しいテイクを作ります：その小節までのノートは残り、モデルが残りを書き直します。"
        ]
      },
      "checks": {
        "toc": "ACE Music のチェック",
        "title": "ACE Music のチェック",
        "rows": [
          {
            "check": "キーまたはテンポがない：ACE Music がノートから取れません…",
            "means": "ACE Music は、ノートのヘッダーからキー、拍子、テンポを取ります。キーは長調か短調としてのみ、拍子は数字（4/4）、テンポは Q:1/4=95 の形で読みます。",
            "fix": "上部のチップでキーとテンポを選んでください：エディターが正しい形で書き込みます。"
          },
          {
            "check": "コードのない小節",
            "means": "ACE Music は自分のノートで、すべての小節にコードを入れます。",
            "fix": "心配せず「修正」を押してください：前のコードが空の小節に引き継がれます。"
          },
          {
            "check": "ボーカルにノートがない",
            "means": "声のメロディーがありません。",
            "fix": "鉛筆でメロディーを描くか、クイックスタートのどれかを使ってください。"
          },
          {
            "check": "歌詞の音節よりノートが少ない",
            "means": "ACE Music は自分のノートで、1音節につきおよそ1ノートを書くので、ここでは言葉にノートが足りません。",
            "fix": "ノートを補ってください（「歌詞ごと」の表示で「追加」ボタン）。または「曲から…」を使います。"
          },
          {
            "check": "声の音域より上または下のノート",
            "means": "歌い手には歌いにくい音域です。ACE Music が自分で書くノートでは、ほぼすべてのボーカルノートがこの範囲に入ります。",
            "fix": "まず、男声か女声か、正しい声が選ばれているか確認してください。そのあと「修正」を押すと、メロディーがオクターブ単位で音域内に移動します。"
          },
          {
            "check": "セクションが歌詞と合っていない",
            "means": "注意：ノートのパートが歌詞のタグより多い、または少ない。ACE Music は行を自分で割り当てますが、小節が足りないパートが出ることがあります。",
            "fix": "「修正」は足りないパートを末尾に追加します — そのあと順序を確認してください。余分なパートは自分で削除するか、歌詞のタグを調整してください。"
          },
          {
            "check": "楽器が声と一緒に鳴っている",
            "means": "エラーではなく注意：ACE Music は自分のノートでは、楽器が声に重なって鳴ることをめったにさせません。",
            "fix": "意図したものなら何もしなくて構いません。そうでなければ、その小節の楽器のノートを消してください。"
          },
          {
            "check": "ノートによる曲の長さが10分を超えている",
            "means": "ACE Music が書ける曲は最長600秒です：それ以降は聞こえません。",
            "fix": "曲を短くしてください：小節を削除するか、繰り返しのパートを削除します。"
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "コーラスをもっと高くしたい",
            "steps": [
              "コーラスを表示します：コーラスのパートをクリック →「セクション全体を表示」。",
              "選択ツールで、ボーカルトラックのコーラスのノートを枠で囲みます。",
              "↑ を押します：1回押すごとに半音上がります。3〜5半音ではっきり聞き取れます。Shift + ↑ で1オクターブ上がります。",
              "または「歌詞ごと」の表示で、各コーラスの行にある「行をスケール1段上げる」ボタンを使います。",
              "チェックを見てください：ノートが声の音域から出てはいけません。"
            ]
          },
          {
            "title": "曲がノートに従わない",
            "steps": [
              "フォームのメロディーの選択を確認してください：「ACE Musicが作る」ではなく「自分で」にします。",
              "チェックを開いてください。よくある原因は「音節より音符が少ない」と「セクションが歌詞と合っていない」です。",
              "1音節に1ノート：「歌詞ごと」の表示で、各行のカウンターが合っているはずです。",
              "2〜3テイク作ってください：モデルは今も少し即興するので、1テイクは近いことが多いです。"
            ]
          },
          {
            "title": "メロディーが退屈",
            "steps": [
              "コーラスをバースより3〜5半音上げてください — それで「飛び立つ」ようになります。",
              "長い音と短い音を混ぜてください：短い音をいくつか、行の終わりに長い音を1つ。",
              "跳躍を加えてください：いちばん大事な言葉に、隣よりはっきり高い音を1つ。",
              "よいフレーズは Ctrl+C と Ctrl+V で繰り返してください。繰り返しは、メロディーを耳に残します。",
              "行をキーの音（ハイライトされた行）で終えてください — フレーズが終わった感じになります。"
            ]
          },
          {
            "title": "言葉が収まらない",
            "steps": [
              "「歌詞ごと」を開いてください：詰まった行には「ノート不足」と表示されます。",
              "「追加」を押してください — いちばん長いノートが分割されます。",
              "または、カットツール（C）で長いノートを自分で分割してください。",
              "それでも行が詰まっているときは、余裕を与えてください：パートの端をドラッグするか、「この後ろにセクションを追加」を使います。または歌詞の行を短くします。"
            ]
          },
          {
            "title": "ほかの曲のメロディーを使いたい",
            "steps": [
              "音声ファイルがある — 「曲から…」：SheetSage2 がメロディーとコードを書き起こします。",
              "MIDI がある — 「MIDI をインポート」：ボーカルパートをボーカルに選び、「声に合わせてオクターブを調整」をオンにして、曲の本当のテンポを入力します。",
              "すでにテイクになっている — テイクの「ノートを開く」、次に「この音符で歌う」。",
              "またはフォームの「トラックのカバー」：新しい曲がトラックのメロディーとコードに従います。",
              "インポートのあとは：「歌詞に合わせてパートを付ける」、次にチェック。",
              "自分の言葉は元の曲とは違う位置に収まる可能性が高いので、「歌詞ごと」の表示で調整してください。"
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "楽譜が読めないといけませんか？",
            "a": "いいえ。「高い — 低い」と「長い — 短い」が聞き分けられれば十分です。「スケール」をオンにすれば、間違った音は出ません。"
          },
          {
            "q": "ノートはどこかに保存されますか？",
            "a": "はい。ノートはフォームのノートです：変更はそのままフォームに反映され、Ctrl+Z で元に戻せます。個別の保存はありません — 「音符から作成」を押すと、ACE Music がそれを受け取ります。"
          },
          {
            "q": "曲の長さはどれくらいになりますか？",
            "a": "小節数分の長さに、終わりのための数秒を加えたものです。4/4 でテンポ 95 だと1小節は約2.5秒で、16小節は約40秒、64小節は約2.7分です。ACE Music が書けるのは最長10分です。"
          },
          {
            "q": "ACE Music が私のノートどおりに歌わなかったのはなぜですか？",
            "a": "モデルはノートに従いますが、シンセサイザーではありません：メロディーを飾ったり、音節をずらしたりすることがあります。大きく違うときは、レシピ「曲がノートに従わない」をご覧ください。"
          },
          {
            "q": "ドラムとベースも描く必要がありますか？",
            "a": "いいえ。声と、必要ならイントロやブレイクの楽器のラインだけです。残りは ACE Music がスタイルから鳴らします。"
          },
          {
            "q": "サイドパネルの ABC テキストとは何ですか？",
            "a": "同じノートを文字で書いたもので、ACE Music が受け取るものです。ACE Music は自分のノートも同じ形式で書きます。エディターが自動で書くので、形式を知っているときだけ手で編集してください。"
          },
          {
            "q": "曲を作らずに聴くにはどうしますか？",
            "a": "「再生」（Space）はノートをピアノで鳴らします。メトロノームは拍にクリックを鳴らし、ループは印を付けた小節を繰り返します。"
          },
          {
            "q": "完成したテイクのノートを取り出せますか？",
            "a": "はい：テイクの「ノートを開く」で閲覧専用で開きます。「この音符で歌う」でフォームに取り込め、ACE Music のテイクには「N 小節目からやり直す」もあります。"
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "次のテイクでノートをオンにして作成します：{engine} が、フォームのスタイルと言葉でそれを歌います"
  },
  "notesWrite": {
    "unreachable": "ノートを書き出せませんでした：{engine} が応答しません。エンジンが動いているか（右上のボタン）確認して、もう一度お試しください。",
    "failed": "ノートを書き出せませんでした。",
    "retry": "もう一度試してください。また失敗するときは、エンジンを再起動してください。"
  },
  "notesAside": {
    "byCreate": "ノートを保留にしました：{engine} がメロディーを書きます"
  }
}
