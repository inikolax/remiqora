// Machine-translated (zh-TW). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "最適合",
          "ace": "快速出歌和純音樂，連續生成多個版本",
          "yue": "一次生成帶人聲的完整歌曲",
          "sa3": "純音樂、音效和取樣；在編輯器中補全和延續音訊",
          "am": "帶人聲的歌曲，最長 10 分鐘，48 kHz，樂譜可檢視和編輯"
        },
        {
          "label": "基於現有曲目",
          "ace": "翻唱、重繪一段、新增聲部、抽出聲部、續寫",
          "yue": "按另一首曲目的旋律寫歌：表單裡選“旋律”，再選“我的”，配合 SheetSage2 或 MIDI 檔案",
          "sa3": "重繪一段、續寫、換風格翻唱（音訊到音訊）；不能在混音之上加聲部",
          "am": "翻唱資料庫中的任何曲目（沿用其旋律和和弦）；從某個位置重新產生一個版本；從歌曲產生樂譜"
        },
        {
          "label": "你自己的風格",
          "ace": "用你的曲目訓練的 LoRA",
          "yue": "不支援",
          "sa3": "不支援（計劃支援 LoRA）",
          "am": "否（風格就是描述；「按原樣保留我的風格」會完全照寫）"
        },
        {
          "label": "時長",
          "ace": "10 到 300 秒，每次執行 1、2 或 4 個版本",
          "yue": "取決於歌詞，或 1 到 8 分鐘；每次執行 1 到 4 個版本",
          "sa3": "最長 6 分鐘（medium）或 2 分鐘（small）；每次執行 1、2 或 4 個版本，按秒計",
          "am": "最長 10 分鐘（留空：由歌詞決定，至少 30 秒）；每次執行 1 到 4 個版本"
        },
        {
          "label": "MIDI",
          "ace": "不支援",
          "yue": "曲目或分軌轉 MIDI (MuScriptor)",
          "sa3": "不支援",
          "am": "樂譜可匯出為 MIDI，也可匯出到 DAW"
        },
        {
          "label": "許可",
          "ace": "MIT：允許商用；發布前請檢視最新條款",
          "yue": "僅限非商業用途",
          "sa3": "Stability AI Community License：年收入低於 100 萬美元免費；僅限純音樂，無人聲",
          "am": "ACE Music v1 Flash Community License：輸出可免費使用，包括商用；請註明 ACE Music（acemusic.ai）"
        }
      ],
      "map": {
        "am": "帶人聲的歌曲，最長 10 分鐘，48 kHz。三種旋律方式（自己編、先寫樂譜、依你的樂譜），可翻唱任何曲目，也可從某個位置重新產生一個版本。搭配 vLLM INT4 速度很快。"
      }
    },
    "desc": {
      "am": "最長 10 分鐘的歌曲、樂譜、翻唱"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash：帶樂譜的歌曲",
        "text": "帶人聲的歌曲，最長 10 分鐘，48 kHz。用 [Verse] / [Chorus] 標籤寫歌詞（可依區塊或依文字；標籤後的破折號和編曲說明會引導該段落），再寫風格，也可以用引擎的範例填入。「旋律」按鈕決定歌曲採用誰的旋律：ACE Music 自己編（選「先寫樂譜」時先寫出樂譜再演唱；樂譜會在「樂譜」頁開啟）、ACE Music 寫樂譜由你來改、使用「樂譜」頁中你自己的樂譜，或翻唱資料庫中的曲目或某個檔案（歌曲沿用該曲目的旋律和和弦）。在版本選單中，「從某處重新生成」會保留該版本到某個時間點或某個小節，並重寫其餘部分。「設定」包含速度、調和拍號、種子，以及每個階段的取樣（顯示其預設值）；「最後渲染」一次性產生音訊，可避免嘶嘶聲。語言模型可使用 vLLM（INT4 最快）、FP8、BF16 或純 transformers 執行：在「模型」頁選擇。歌曲可商用；請註明 ACE Music（acemusic.ai）。 在搭載 Apple silicon 的 Mac 上以 MLX 執行：語言模型為 4 位元，模型約 11.9 GB；在 24 GB 的 MacBook Air M5 上記憶體用量最多 7.4 GB。"
      }
    }
  },
  "footer": {
    "aceMusicNote": "輸出可商用。使用它的產品必須註明「ACE Music」並附 acemusic.ai 連結；將其作為音樂生成服務提供需另行取得授權。請勿模仿真實歌手。程式碼採用 Apache-2.0 授權。"
  },
  "yueGen": {
    "sections": {
      "intro": "+ 前奏",
      "preChorus": "+ 導歌"
    },
    "instrumental": {
      "label": "人聲",
      "vocals": "有人聲",
      "instrumental": "純音樂",
      "structure": "結構",
      "structureHint": "只寫段落標籤，每行一個：[intro]、[verse]、[pre-chorus]、[chorus]、[bridge]、[outro]。時間為選填：[verse 0:15-0:45]。留空則由模型決定。",
      "reloadNote": "在有人聲和純音樂之間切換後，第一個版本會較慢：模型需要重新載入。",
      "notInstalled": "未安裝純音樂轉接器。",
      "link": "開啟模型"
    },
    "writingNotes": "正在寫樂譜…",
    "noNotesReturned": "模型沒有回傳樂譜。",
    "continuing": {
      "banner": "正在續寫「{title}」（{length}）。請在歌詞中為新的部分加入新行。",
      "add": "加入",
      "cancel": "取消續寫"
    }
  },
  "library": {
    "filters": {
      "ace_music": "ACE Music"
    },
    "origin": {
      "ace_music": "ACE Music"
    }
  },
  "create": {
    "idea": {
      "placeholder": {
        "ace_music": "一句話說明：歌曲在講什麼"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "歌曲、樂譜、翻唱"
    },
    "continueSong": "續寫歌曲",
    "aceMusicSite": "ACE Music 官網：acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "由 ACE Music（acemusic.ai）製作",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License：歌曲可免費使用，包括商用；請註明 ACE Music 並附 acemusic.ai 連結。"
  },
  "score": {
    "lane": {
      "clearVocal": "清空人聲：刪除它的所有音符"
    },
    "empty": {
      "leadAce": "只有想用自己的旋律時才需要樂譜。沒有樂譜時，ACE Music 會自己編旋律。"
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash 尚未設定",
      "text": "ACE Music V1 Flash 可製作最長 10 分鐘的帶人聲歌曲。本機尚未安裝它。",
      "size": "約 13 GB",
      "manual": "若要把它加入從原始碼安裝的版本，請在 Remiqora 資料夾中執行 setup_models.bat -AceMusic（Windows）、./setup_models.sh --ace-music（搭載 Apple silicon 的 Mac）或 ACE_MUSIC=1 ./setup_linux.sh（Linux）。",
      "notOffered": "桌面應用程式只在 Windows 和搭載 Apple silicon 的 Mac 上安裝 ACE Music V1 Flash：此系統上無法使用。"
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music：最長 10 分鐘的帶人聲歌曲；助理寫風格和歌詞，樂譜和翻唱在它的表單中。"
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "迴圈深度",
      "loopDepthHint": "ACE Music 的語言模型（Qwen3.5，20 億參數）會對每個 token 迴圈執行其中間層數次。次數越多，每個 token 的「思考」越多：音樂略好、歌詞更清楚，但更慢。權重在這三種深度下都訓練過，所以每一種都是受支援的模式。音訊部分（DiT 和解碼器）不變。在引擎下次啟動時生效。",
      "depth1Desc": "最快。作者的測試：SongBench 6.463，字詞錯誤率（PER）9.3 %。在此 transformers 上，30 秒帶樂譜的歌曲耗時 33.5 秒，深度 2 為 37.5 秒。",
      "depth2Desc": "作者的預設值。其測試：SongBench 6.484，PER 8.4 %。",
      "depth3Desc": "作者測試中平均得分最高：SongBench 6.509，PER 8.3 %。在此 vLLM INT4 上，25–30 秒帶樂譜的歌曲耗時 9 秒，與深度 2 差不多快。",
      "depth1": "1 — 更快",
      "depth2": "2 — 預設",
      "depth3": "3 — 實測品質最佳（較慢）",
      "lm": "語言模型",
      "lmHint": "執行語言模型的方式。它負責寫計畫、樂譜和音樂 token（每秒歌曲 25 個），這是最耗時的部分；音訊部分（DiT 和解碼器）與此無關。變更會重新啟動引擎。相同的種子在不同執行環境上會得到不同的歌曲。",
      "lm_transformers_bf16_desc": "原始權重，無壓縮，不需要 vLLM。約 33 token/秒：此處 30 秒的歌曲耗時 33–37 秒，4 分鐘的約 5 分鐘。引擎約一分鐘啟動。",
      "lm_vllm_int4_desc": "權重壓縮為 4 位元（2 GB）。在 RTX 4080 上：30 秒無樂譜 9 秒，有樂譜 11 秒，2 分鐘有樂譜 44 秒（比 transformers 快 3.5–4 倍）。首次啟動約 3 分鐘，因為 vLLM 要建構運算圖，之後啟動更快。vLLM 幾乎佔滿所有空閒顯示記憶體（此處 16 GB 中的 14.4 GB），所以其他模型無法同時執行。",
      "lm_vllm_fp8_desc": "8 位元權重（2.6 GB）：比 INT4 更精確，稍慢。若 INT4 開始反覆出同一個聲音，可作為備選（作者在 Windows 上用 INT8 遇到過該問題）。此處在深度 3 下，25 秒帶樂譜的歌曲耗時 9 秒，與 INT4 一樣快；首次啟動約 2.5 分鐘。",
      "lm_vllm_bf16_desc": "透過 vLLM 使用原始權重（3.9 GB）：精度與 transformers 相同，快得多。是 vLLM 選項中佔顯示記憶體最多的。此處在深度 3 下，3 分鐘帶樂譜的歌曲耗時約 1.5 分鐘（2:56–3:17 用時 94–107 秒）。",
      "lmMlx": "Apple silicon 上的 MLX，4 位元",
      "lmMlxDesc": "在 Mac 上，三個模型都透過 MLX 執行：作者量化為 4 位元並由草稿模型加速的語言模型，以及 DiT 和音訊解碼器。這裡沒有可選項：其他選項只能在 NVIDIA 顯示卡上執行。在 Max 和 Ultra 以外的晶片上，歌曲先寫完再算圖，所以要等它完成後才能聽到。",
      "depth1DescMlx": "最快。作者的測試：SongBench 6.463，字詞錯誤率（PER）9.3 %。",
      "depth3DescMlx": "作者的測試中平均分數最高：SongBench 6.509，PER 8.3 %。",
      "lmMissing": "未安裝",
      "lm_transformers_bf16": "transformers，BF16：無 vLLM，較慢（約 33 tok/s）",
      "lm_vllm_int4": "vLLM，INT4：最快",
      "lm_vllm_fp8": "vLLM，FP8",
      "lm_vllm_bf16": "vLLM，BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "YuE2 純音樂轉接器",
        "text": "讓 YuE2 製作純音樂，即沒有人聲的歌曲。Mothersuperior 製作的 LoRA，採用 CC BY-NC 4.0；其模型卡僅允許非商業用途。"
      },
      "ace-music-main": {
        "name": "ACE Music 核心模型",
        "text": "DiT、音訊解碼器和設定。沒有它們 ACE Music 無法執行。"
      },
      "ace-music-lm-int4": {
        "name": "語言模型 INT4",
        "text": "用於 vLLM：最快，安裝了 vLLM 時的預設選項。"
      },
      "ace-music-lm-bf16": {
        "name": "語言模型 BF16",
        "text": "未量化：Transformers 執行環境需要它（無 vLLM），vLLM 也可以執行它。"
      },
      "ace-music-lm-fp8": {
        "name": "語言模型 FP8",
        "text": "用於 vLLM：比 INT4 更接近原始模型，檔案更大。"
      },
      "ace-music-lm-mlx-4bit": {
        "name": "語言模型，4 位元 MLX",
        "text": "作者為 MLX 量化的語言模型。Mac 上的 ACE Music 使用它執行。"
      },
      "ace-music-drafter": {
        "name": "草稿模型",
        "text": "一次提出多個 token 供語言模型檢查，藉此加快歌曲的編寫。沒有它 ACE Music 也能執行，只是比較慢。"
      }
    }
  },
  "aceMusic": {
    "style": "風格描述",
    "stylePlaceholder": "例如：女聲，溫暖的合成器流行，110 bpm，夢幻",
    "lyrics": "歌詞",
    "lyricsHint": "使用 [Verse] / [Chorus] 標籤。留空表示純音樂。",
    "length": "長度，秒",
    "seed": "種子",
    "seedPlaceholder": "隨機",
    "takes": "版本",
    "needStyle": "請先描述風格。",
    "needLength": "長度為 10 到 600 秒。",
    "generate": "產生",
    "failed": "無法將這些版本加入佇列。",
    "auto": "自動",
    "tabs": {
      "song": "歌曲",
      "melody": "旋律",
      "ref": "來自曲目",
      "tuning": "調校"
    },
    "fromTrack": {
      "title": "曲目翻唱",
      "hint": "一首另一種風格的新歌，沿用資料庫中某個曲目或某個檔案的旋律和和弦。",
      "none": "未選擇曲目：歌曲根據風格和歌詞製作。",
      "coverMelody": "這是翻唱：旋律來自該曲目（「來自曲目」分頁）。",
      "retake": "要從某個位置重新產生一個版本，請在工作階段中使用其選單裡的「從某處重新生成」。"
    },
    "lockCaption": "按原樣保留我的風格",
    "lockCaptionHint": "預設情況下模型會把風格改寫成它自己的計畫（會加入樂器、人聲）。此選項會完全保留你的措辭：適合純音樂、獨奏樂器和精確的提示。",
    "examples": {
      "title": "ACE Music 範例",
      "language": "語言",
      "family": "曲風類別",
      "all": "全部",
      "instrumental": "純音樂",
      "pick": "範例（{n}）",
      "use": "填入風格和歌詞"
    },
    "autoLength": "依歌詞",
    "autoModel": "由模型選擇",
    "minLength": "長度為 10 到 600 秒。",
    "default": "預設",
    "bpm": "速度，BPM",
    "key": "調",
    "metre": "拍號",
    "frameHint": "長度留空：由歌詞決定（至少 30 秒）。速度、調和拍號留空：由模型在計畫中選擇。",
    "outOfRange": "{field}：{range}",
    "pause": "暫停",
    "resume": "繼續",
    "melody": {
      "label": "旋律",
      "new": "新建",
      "plan": "先寫樂譜",
      "notes": "依樂譜",
      "hint": {
        "new": "模型邊唱邊編旋律，不用樂譜。最快的方式。",
        "plan": "模型先寫樂譜，再依樂譜演唱。較慢（每秒歌曲多約 2 秒）；樂譜隨版本儲存，並在「樂譜」頁開啟。",
        "notes": "歌曲依「樂譜」頁中的樂譜演唱：在那裡寫的、YuE2 寫的、手繪的或匯入的。"
      },
      "hintNoNotes": "還沒有樂譜：開啟「樂譜」頁，或讓 ACE Music 來寫（僅樂譜）。",
      "clear": "清除樂譜"
    },
    "form": {
      "byModel": "ACE Music 自己編",
      "byModelHint": "直接出歌，旋律由 ACE Music 自己編",
      "byModelKept": "直接出歌，旋律由 ACE Music 自己編。樂譜仍保留在表單中",
      "notesFirst": "先寫樂譜",
      "notesFirstHint": "樂譜隨版本儲存，並在「樂譜」頁開啟；每秒歌曲多約 2 秒",
      "writeTitle": "ACE Music 來寫，我來改",
      "writeHint": "只先寫樂譜，不產生音訊：先在「樂譜」頁試聽並修改，之後歌曲才依它演唱",
      "writing": "ACE Music 正在寫樂譜…",
      "aceNotes": "ACE Music 樂譜",
      "mineLead": "ACE Music 演唱你的旋律",
      "coverValue": "翻唱：{title}",
      "coverDots": "翻唱…",
      "coverPick": "歌曲沿用哪個曲目：",
      "lengthAuto": "依歌詞：由模型選擇長度，至少 30 秒",
      "lengthCover": "與來源曲目一樣長",
      "frame": "速度、調和拍號",
      "frameHint": "留空：由模型在計畫中選擇。"
    },
    "sketch": {
      "button": "僅樂譜",
      "tip": "ACE Music 根據此風格和歌詞寫出樂譜，不產生音訊；樂譜會在「樂譜」頁開啟以便編輯。",
      "running": "正在寫樂譜：",
      "replace": "樂譜已存在。要用新的取代嗎？",
      "notReady": "ACE Music 未能及時就緒。",
      "failed": "ACE Music 沒有寫出樂譜。",
      "lost": "ACE Music 不再回應，所以樂譜沒有寫成。",
      "changed": "ACE Music 寫樂譜期間樂譜被修改了。要用新樂譜取代嗎？"
    },
    "stages": {
      "starting_engine": "正在啟動引擎",
      "loading_models": "正在載入模型",
      "transcribing_score": "正在記下來源曲目的樂譜",
      "queued": "等待中",
      "writing_plan": "正在寫計畫",
      "writing_abc": "正在寫樂譜",
      "writing_music": "正在寫音樂",
      "rendering": "正在渲染",
      "paused": "已暫停",
      "saving": "正在儲存"
    },
    "more": {
      "title": "更多設定",
      "stages": {
        "plan": "計畫",
        "abc": "樂譜",
        "music": "音樂"
      },
      "groups": {
        "plan": {
          "title": "計畫",
          "sub": "速度、調、長度、描述"
        },
        "abc": {
          "title": "樂譜",
          "sub": "曲譜，先寫樂譜時使用"
        },
        "music": {
          "title": "音樂",
          "sub": "歌曲本身的聲音"
        },
        "render": {
          "title": "渲染",
          "sub": "如何由音樂產生音訊"
        }
      },
      "params": {
        "temperature": "大膽度",
        "top_k": "候選池",
        "top_p": "機率截斷",
        "penalty": "重複懲罰",
        "window": "懲罰視窗",
        "sampler": "取樣器",
        "steps": "步數",
        "cfg": "引導",
        "renderEnd": "最後渲染"
      },
      "consoleTitle": "ACE Music 主控台",
      "sendsRest": "留空的欄位不會送出：引擎使用其預設值。文字、長度、框架和旋律在表單中設定。",
      "loopDepth": "模型思考的深度（迴圈深度）是針對整個引擎設定的：",
      "loopDepthLink": "模型和設定"
    },
    "help": {
      "off": "關",
      "onOff": "開 / 關",
      "text": {
        "title": "寫歌",
        "lead": "一首歌由兩段文字組成：風格描述（聽起來如何）和選填的帶段落標籤的歌詞。模型先寫計畫（速度、調、拍號、長度），再寫樂譜，再寫音樂，一切都遵循計畫。",
        "styleTitle": "風格描述",
        "style": [
          "說出聽得到的東西：曲風、聲音、樂器、情緒、混音聽起來如何。「Honky tonk」或「bossa nova」比「搖滾」說明的更多。",
          "描述聲音，而不是藝人：模型是從對所聽內容的描述中學習的。",
          "在各自的欄位中設定速度、調和拍號，不要寫在文字裡：文字只是對計畫的提示。",
          "「按原樣保留我的風格」可防止模型把你的描述改寫成它自己的計畫（否則它會加入樂器和人聲）：適合純音樂、獨奏樂器和精確的提示。",
          "避免矛盾，如「慢速、高能量的舞曲」：計畫會按某一方向取捨，不一定是你想要的。",
          "英文描述搭配歌曲語言的歌詞，是最穩妥的組合。"
        ],
        "lyricsTitle": "歌詞和段落標籤",
        "tagHeader": "寫法",
        "purposeHeader": "作用",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "一個段落。重複的主歌請編號：[Verse 1]、[Verse 2]。"
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "標籤後加破折號和簡短的編曲說明：引導每個部分的最有效方式（誰唱、鼓何時進入）。"
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "下面沒有歌詞行的標籤表示器樂段落。"
          },
          {
            "tag": "(oh yeah)",
            "purpose": "和聲和即興的襯詞放在括號裡。"
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "擬聲唱詞按演唱的樣子寫出來。"
          }
        ],
        "tipsTitle": "須知",
        "tips": [
          "副歌每次回來都要完整寫出：模型唱的是寫下來的內容，不會重複只寫了一次的副歌。",
          "每行一句，同一段落中各行長度相近。過長的一行會唱得很趕。",
          "歌詞為空或只有標籤，會產生純音樂。",
          "描述和歌詞加起來最多 4096 個字元。",
          "不設長度時，由歌詞量決定（至少 30 秒）。設了長度，則寫大致合適的量：3 分鐘的歌是兩段主歌、一段導歌、兩三段副歌和一段橋段。"
        ],
        "langTitle": "做法：俄語（或其他語言）歌曲",
        "lang": [
          "風格描述用英文，歌詞用歌曲的語言：模型就是這樣訓練的。可以在描述中寫「sung in Russian」。",
          "歌詞用其本身的文字書寫，不要音譯：模型從文字判斷語言。",
          "每行一句，各行長度大致相同；長句會唱得很趕。",
          "供參考：作者在「ACE Music 範例」中的範例涵蓋 30 種語言（俄語：118–124）。",
          "如果聲音聽起來機械或帶金屬感：見「設定」下的快速修復→「聲音機械或帶金屬感」（最後渲染，Euler 50 步，音樂不使用重複懲罰）。如果該語言的作者範例聽起來也一樣，那就是模型本身的聲音，而不是設定的問題。"
        ]
      },
      "melody": {
        "title": "旋律",
        "lead": "歌曲採用誰的旋律。",
        "modeHeader": "模式",
        "whatHeader": "會發生什麼",
        "rows": [
          {
            "mode": "ACE Music 自己編",
            "what": "模型邊唱邊編旋律，不用樂譜。最快的方式。"
          },
          {
            "mode": "+ 先寫樂譜",
            "what": "模型先寫樂譜（旋律和和弦），再依樂譜演唱。較慢。樂譜隨版本儲存，並在「樂譜」頁開啟。"
          },
          {
            "mode": "ACE Music 來寫，我來改",
            "what": "ACE Music 只寫曲譜，不產生音訊；你在「樂譜」頁試聽並修改，再由「創作」來演唱。"
          },
          {
            "mode": "我的",
            "what": "歌曲依「樂譜」頁的樂譜演唱：在那裡寫的、手繪的、匯入的，或由另一個版本產生的。其速度、調和拍號會填入空欄位。"
          },
          {
            "mode": "曲目翻唱",
            "what": "一首另一種風格的新歌，沿用資料庫中某個曲目或某個檔案的旋律和和弦。"
          }
        ],
        "tips": [
          "想保留旋律而改變風格：開啟某個版本的樂譜，用「我的」來演唱，並修改描述。",
          "同樣的文字，每個種子都是不同的歌曲。文字接近滿意時，先多試幾個種子，再考慮重寫。",
          "「ACE Music 來寫，我來改」只寫曲譜，不產生音訊，先閱讀和編輯。"
        ]
      },
      "advanced": {
        "title": "進階設定",
        "lead": "預設值是引擎評測時使用的設定。留空的欄位使用其預設值（顯示在欄位中）；有值的欄位會隨請求送出，↺ 可還原。想實驗時再改，一次只改一項。",
        "stagesTitle": "三個階段，各有自己的取樣",
        "stages": [
          "計畫：模型寫出速度、調、拍號、長度，以及它對你的描述的重述。",
          "樂譜：曲譜（ABC 記譜法的旋律和和弦），先寫樂譜時使用。",
          "音樂：歌曲本身的聲音。其設定對結果影響最大。"
        ],
        "fixesTitle": "快速修復",
        "apply": "套用",
        "fixes": [
          {
            "id": "variety",
            "problem": "歌曲聽起來都差不多，或太保守",
            "fix": "音樂大膽度 1.15：更多變化，也多一些錯誤。"
          },
          {
            "id": "steady",
            "problem": "音符錯誤、故障、跑調",
            "fix": "音樂大膽度 0.85：更穩妥，也更重複。"
          },
          {
            "id": "robotic",
            "problem": "聲音機械或帶金屬感",
            "fix": "最後渲染，Euler 50 步，音樂重複懲罰 1.0。"
          },
          {
            "id": "defaults",
            "problem": "回到評測時的設定",
            "fix": "清空這裡的所有欄位。"
          }
        ],
        "fieldsTitle": "各欄位",
        "fieldsIntro": "取樣欄位按階段設定；各階段的預設值不同。",
        "defaultLabel": "預設值",
        "rangeLabel": "範圍",
        "fields": [
          {
            "key": "temperature",
            "name": "大膽度（temperature）",
            "text": "模型選擇下一個 token 的自由程度。較低：更穩定、更安全、更重複。較高：更多變化，也更多錯誤。",
            "when": "歌曲出現故障時調低；歌曲聽起來都差不多時稍微調高。"
          },
          {
            "key": "top_k",
            "name": "候選池（top-k）",
            "text": "模型只在這麼多個最可能的 token 中選擇。更少：更可預測。更多：為不尋常的選擇留出空間。",
            "when": "很少需要；先調整大膽度。"
          },
          {
            "key": "top_p",
            "name": "機率截斷（top-p）",
            "text": "保留最可能的 token，直到它們的機率總和達到這個比例。較低：更安全；1 表示全部保留。",
            "when": "大膽度較高時調低，以排除最離譜的選擇。"
          },
          {
            "key": "penalty",
            "name": "重複懲罰",
            "text": "讓剛用過的 token 更不容易再次出現。1 表示不懲罰；更高可打破迴圈和重複。",
            "when": "某個階段卡在重複時調高；太高則音樂會變得躁動。"
          },
          {
            "key": "window",
            "name": "懲罰視窗",
            "text": "重複懲罰往前查看多少個最近的 token。0 表示該階段關閉懲罰。",
            "when": "視窗更長：更早之前的重複也會受到懲罰。"
          },
          {
            "key": "sampler",
            "name": "取樣器",
            "text": "如何由音樂渲染出音訊。AB3 是評測時使用的；Euler 16 是更簡單的方法，多一步。",
            "when": "除非要比較，否則保持 AB3。"
          },
          {
            "key": "steps",
            "name": "步數",
            "text": "渲染的遍數。步數越多越慢，而評測時的配方並不使用更多。",
            "when": "除非要實驗，否則保持原樣。"
          },
          {
            "key": "render_end",
            "name": "最後渲染（關閉串流）",
            "text": "引擎在最後一個 token 之後一次性產生音訊，而不是邊寫音樂邊產生。維護者建議用它來避免嘶嘶聲和人聲偏弱。代價：版本產生過程中無法邊做邊聽。",
            "when": "版本有嘶嘶聲或人聲單薄時開啟；版本只有完成後才能聽。"
          },
          {
            "key": "cfg",
            "name": "引導（CFG）",
            "text": "渲染多緊密地遵循文字。1 表示沒有額外引導，引擎評測時就是這樣。",
            "when": "維護者建議保持為 1。"
          }
        ],
        "loopTitle": "迴圈深度",
        "loopText": "語言模型通過其遞迴區塊的次數（1、2 或 3）是在「模型」頁為整個引擎設定的，不在這裡。三次的實測品質最佳，但更慢。",
        "loopLink": "開啟模型"
      }
    },
    "cover": {
      "menu": "用 ACE Music 翻唱",
      "short": "翻唱",
      "tip": "一首另一種風格的新歌，沿用此曲目的旋律和和弦（即其樂譜；沒有樂譜的曲目會先被記譜）。",
      "banner": "「{title}」的翻唱：新版本沿用其旋律和和弦。沒有樂譜的曲目會先被記譜（SheetSage2，需要一兩分鐘）。",
      "cancel": "不翻唱",
      "styleHint": "描述翻唱的風格：旋律來自該曲目。",
      "lyricsHint": "曲目的歌詞；留空則原樣使用。",
      "frameHint": "留空的欄位來自該曲目，長度也是。",
      "uploading": "正在把歌曲加入資料庫…",
      "generate": "製作翻唱"
    },
    "notes": {
      "switching": "正在把 GPU 切換到 SheetSage2…",
      "recognizing": "正在辨識旋律…"
    },
    "retake": {
      "menu": "從某處重新生成",
      "tip": "新版本保留此版本到某個位置，並重寫其餘部分",
      "title": "從某處重新生成",
      "from": "保留到第幾秒",
      "seed": "其餘部分的種子",
      "go": "重新生成",
      "hint": "該版本長 {length}。新版本保留它到這一秒（播放時為播放頭位置），並用相同的風格和歌詞重寫其餘部分。",
      "badPoint": "請選擇版本內部的一個位置。",
      "sent": "新版本已加入佇列。",
      "fromBar": "從第 {n} 小節重做"
    },
    "export": {
      "label": "樂譜",
      "as": "將樂譜下載為 {format}"
    },
    "live": {
      "start": "邊產生邊聽",
      "stop": "停止收聽",
      "on": "正在收聽"
    }
  }
}
