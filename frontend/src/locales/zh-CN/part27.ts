// Machine-translated (zh-CN). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "最适合",
          "ace": "快速出歌和纯音乐，连续生成多个版本",
          "yue": "一次生成带人声的完整歌曲",
          "sa3": "纯音乐、音效和采样；在编辑器中补全和延续音频",
          "am": "带人声的歌曲，最长 10 分钟，48 kHz，乐谱可查看和编辑"
        },
        {
          "label": "基于现有曲目",
          "ace": "翻唱、重绘一段、添加声部、抽出声部、续写",
          "yue": "按另一首曲目的旋律写歌：表单里选“旋律”，再选“我的”，配合 SheetSage2 或 MIDI 文件",
          "sa3": "重绘一段、续写、换风格翻唱（音频到音频）；不能在混音之上加声部",
          "am": "翻唱资料库中的任何曲目（沿用其旋律和和弦）；从某个位置重新生成一个版本；从歌曲生成乐谱"
        },
        {
          "label": "你自己的风格",
          "ace": "用你的曲目训练的 LoRA",
          "yue": "不支持",
          "sa3": "不支持（计划支持 LoRA）",
          "am": "否（风格就是描述；“按原样保留我的风格”会完全照写）"
        },
        {
          "label": "时长",
          "ace": "10 到 300 秒，每次运行 1、2 或 4 个版本",
          "yue": "取决于歌词，或 1 到 8 分钟；每次运行 1 到 4 个版本",
          "sa3": "最长 6 分钟（medium）或 2 分钟（small）；每次运行 1、2 或 4 个版本，按秒计",
          "am": "最长 10 分钟（留空：由歌词决定，至少 30 秒）；每次运行 1 到 4 个版本"
        },
        {
          "label": "MIDI",
          "ace": "不支持",
          "yue": "曲目或分轨转 MIDI (MuScriptor)",
          "sa3": "不支持",
          "am": "乐谱可导出为 MIDI，也可导出到 DAW"
        },
        {
          "label": "许可",
          "ace": "MIT：允许商用；发布前请查看最新条款",
          "yue": "仅限非商业用途",
          "sa3": "Stability AI Community License：年收入低于 100 万美元免费；仅限纯音乐，无人声",
          "am": "ACE Music v1 Flash Community License：输出可免费使用，包括商用；请注明 ACE Music（acemusic.ai）"
        }
      ],
      "map": {
        "am": "带人声的歌曲，最长 10 分钟，48 kHz。三种旋律方式（自己编、先写乐谱、按你的乐谱），可翻唱任何曲目，也可从某个位置重新生成一个版本。搭配 vLLM INT4 速度很快。"
      }
    },
    "desc": {
      "am": "最长 10 分钟的歌曲、乐谱、翻唱"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash：带乐谱的歌曲",
        "text": "带人声的歌曲，最长 10 分钟，48 kHz。用 [Verse] / [Chorus] 标签写歌词（可按块或按文本；标签后的破折号和编曲说明会引导该段落），再写风格，也可以用引擎的示例填入。“旋律”按钮决定歌曲采用谁的旋律：ACE Music 自己编（选“先写乐谱”时先写出乐谱再演唱；乐谱会在“乐谱”页打开）、ACE Music 写乐谱由你来改、使用“乐谱”页中你自己的乐谱，或翻唱资料库中的曲目或某个文件（歌曲沿用该曲目的旋律和和弦）。在版本菜单中，“从某处重新生成”会保留该版本到某个时间点或某个小节，并重写其余部分。“设置”包含速度、调和拍号、种子，以及每个阶段的采样（显示其默认值）；“最后渲染”一次性生成音频，可避免嘶嘶声。语言模型可使用 vLLM（INT4 最快）、FP8、BF16 或纯 transformers 运行：在“模型”页选择。歌曲可商用；请注明 ACE Music（acemusic.ai）。 在搭载 Apple silicon 的 Mac 上使用 MLX 运行：语言模型为 4 位，模型约 11.9 GB；在 24 GB 的 MacBook Air M5 上内存占用最多 7.4 GB。"
      }
    }
  },
  "footer": {
    "aceMusicNote": "输出可商用。使用它的产品必须注明“ACE Music”并附 acemusic.ai 链接；将其作为音乐生成服务提供需另行获得许可。请勿模仿真实歌手。代码采用 Apache-2.0 许可。"
  },
  "yueGen": {
    "sections": {
      "intro": "+ 前奏",
      "preChorus": "+ 导歌"
    },
    "instrumental": {
      "label": "人声",
      "vocals": "有人声",
      "instrumental": "纯音乐",
      "structure": "结构",
      "structureHint": "只写段落标签，每行一个：[intro]、[verse]、[pre-chorus]、[chorus]、[bridge]、[outro]。时间可选：[verse 0:15-0:45]。留空则由模型决定。",
      "reloadNote": "在有人声和纯音乐之间切换后，第一个版本会更慢：模型需要重新加载。",
      "notInstalled": "未安装纯音乐适配器。",
      "link": "打开模型"
    },
    "writingNotes": "正在写乐谱…",
    "noNotesReturned": "模型没有返回乐谱。",
    "continuing": {
      "banner": "正在续写《{title}》（{length}）。请在歌词中为新部分添加新行。",
      "add": "添加",
      "cancel": "取消续写"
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
        "ace_music": "一句话说明：歌曲讲什么"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "歌曲、乐谱、翻唱"
    },
    "continueSong": "续写歌曲",
    "aceMusicSite": "ACE Music 官网：acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "由 ACE Music（acemusic.ai）制作",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License：歌曲可免费使用，包括商用；请注明 ACE Music 并附 acemusic.ai 链接。"
  },
  "score": {
    "lane": {
      "clearVocal": "清空人声：删除它的所有音符"
    },
    "empty": {
      "leadAce": "只有想用自己的旋律时才需要乐谱。没有乐谱时，ACE Music 会自己编旋律。"
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash 尚未设置",
      "text": "ACE Music V1 Flash 可制作最长 10 分钟的带人声歌曲。本机尚未安装它。",
      "size": "约 13 GB",
      "manual": "要把它添加到源码安装中，请在 Remiqora 文件夹中运行 setup_models.bat -AceMusic（Windows）、./setup_models.sh --ace-music（搭载 Apple silicon 的 Mac）或 ACE_MUSIC=1 ./setup_linux.sh（Linux）。",
      "notOffered": "桌面应用只在 Windows 和搭载 Apple silicon 的 Mac 上安装 ACE Music V1 Flash：此系统上不可用。"
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music：最长 10 分钟的带人声歌曲；助手写风格和歌词，乐谱和翻唱在它的表单中。"
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "循环深度",
      "loopDepthHint": "ACE Music 的语言模型（Qwen3.5，20 亿参数）会对每个 token 循环运行其中间层若干次。次数越多，每个 token 的“思考”越多：音乐略好、歌词更清晰，但更慢。权重在这三种深度下都训练过，所以每一种都是受支持的模式。音频部分（DiT 和解码器）不变。在引擎下次启动时生效。",
      "depth1Desc": "最快。作者的测试：SongBench 6.463，字词错误率（PER）9.3 %。在此 transformers 上，30 秒带乐谱的歌曲耗时 33.5 秒，深度 2 为 37.5 秒。",
      "depth2Desc": "作者的默认值。其测试：SongBench 6.484，PER 8.4 %。",
      "depth3Desc": "作者测试中平均得分最高：SongBench 6.509，PER 8.3 %。在此 vLLM INT4 上，25–30 秒带乐谱的歌曲耗时 9 秒，与深度 2 差不多快。",
      "depth1": "1 — 更快",
      "depth2": "2 — 默认",
      "depth3": "3 — 实测质量最佳（较慢）",
      "lm": "语言模型",
      "lmHint": "运行语言模型的方式。它负责写计划、乐谱和音乐 token（每秒歌曲 25 个），这是最耗时的部分；音频部分（DiT 和解码器）与此无关。更改会重启引擎。相同的种子在不同运行时上会得到不同的歌曲。",
      "lm_transformers_bf16_desc": "原始权重，无压缩，无需 vLLM。约 33 token/秒：此处 30 秒的歌曲耗时 33–37 秒，4 分钟的约 5 分钟。引擎约一分钟启动。",
      "lm_vllm_int4_desc": "权重压缩为 4 位（2 GB）。在 RTX 4080 上：30 秒无乐谱 9 秒，有乐谱 11 秒，2 分钟有乐谱 44 秒（比 transformers 快 3.5–4 倍）。首次启动约 3 分钟，因为 vLLM 要构建计算图，之后启动更快。vLLM 几乎占满所有空闲显存（此处 16 GB 中的 14.4 GB），所以其他模型无法同时运行。",
      "lm_vllm_fp8_desc": "8 位权重（2.6 GB）：比 INT4 更精确，稍慢。若 INT4 开始反复出同一个声音，可作为备选（作者在 Windows 上用 INT8 遇到过该问题）。此处在深度 3 下，25 秒带乐谱的歌曲耗时 9 秒，与 INT4 一样快；首次启动约 2.5 分钟。",
      "lm_vllm_bf16_desc": "通过 vLLM 使用原始权重（3.9 GB）：精度与 transformers 相同，快得多。是 vLLM 选项中占显存最多的。此处在深度 3 下，3 分钟带乐谱的歌曲耗时约 1.5 分钟（2:56–3:17 用时 94–107 秒）。",
      "lmMlx": "Apple silicon 上的 MLX，4 位",
      "lmMlxDesc": "在 Mac 上，三个模型都通过 MLX 运行：作者量化为 4 位并由草稿模型加速的语言模型，以及 DiT 和音频解码器。这里没有可选项：其他选项只能在 NVIDIA 显卡上运行。在 Max 和 Ultra 以外的芯片上，歌曲先写完再渲染，所以要等它完成后才能听到。",
      "depth1DescMlx": "最快。作者的测试：SongBench 6.463，词错误率（PER）9.3 %。",
      "depth3DescMlx": "作者的测试中平均得分最高：SongBench 6.509，PER 8.3 %。",
      "lmMissing": "未安装",
      "lm_transformers_bf16": "transformers，BF16：无 vLLM，较慢（约 33 tok/s）",
      "lm_vllm_int4": "vLLM，INT4：最快",
      "lm_vllm_fp8": "vLLM，FP8",
      "lm_vllm_bf16": "vLLM，BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "YuE2 纯音乐适配器",
        "text": "让 YuE2 制作纯音乐，即没有人声的歌曲。Mothersuperior 制作的 LoRA，采用 CC BY-NC 4.0；其模型卡仅允许非商业用途。"
      },
      "ace-music-main": {
        "name": "ACE Music 核心模型",
        "text": "DiT、音频解码器和配置。没有它们 ACE Music 无法运行。"
      },
      "ace-music-lm-int4": {
        "name": "语言模型 INT4",
        "text": "用于 vLLM：最快，安装了 vLLM 时的默认选项。"
      },
      "ace-music-lm-bf16": {
        "name": "语言模型 BF16",
        "text": "未量化：Transformers 运行时需要它（无 vLLM），vLLM 也可以运行它。"
      },
      "ace-music-lm-fp8": {
        "name": "语言模型 FP8",
        "text": "用于 vLLM：比 INT4 更接近原始模型，文件更大。"
      },
      "ace-music-lm-mlx-4bit": {
        "name": "语言模型，4 位 MLX",
        "text": "作者为 MLX 量化的语言模型。Mac 上的 ACE Music 使用它运行。"
      },
      "ace-music-drafter": {
        "name": "草稿模型",
        "text": "一次提出多个 token 供语言模型检查，从而加快歌曲的编写。没有它 ACE Music 也能运行，只是更慢。"
      }
    }
  },
  "aceMusic": {
    "style": "风格描述",
    "stylePlaceholder": "例如：女声，温暖的合成器流行，110 bpm，梦幻",
    "lyrics": "歌词",
    "lyricsHint": "使用 [Verse] / [Chorus] 标签。留空表示纯音乐。",
    "length": "时长，秒",
    "seed": "种子",
    "seedPlaceholder": "随机",
    "takes": "版本",
    "needStyle": "请先描述风格。",
    "needLength": "时长为 10 到 600 秒。",
    "generate": "生成",
    "failed": "无法将这些版本加入队列。",
    "auto": "自动",
    "tabs": {
      "song": "歌曲",
      "melody": "旋律",
      "ref": "来自曲目",
      "tuning": "调校"
    },
    "fromTrack": {
      "title": "曲目翻唱",
      "hint": "一首另一种风格的新歌，沿用资料库中某个曲目或某个文件的旋律和和弦。",
      "none": "未选择曲目：歌曲根据风格和歌词制作。",
      "coverMelody": "这是翻唱：旋律来自该曲目（“来自曲目”标签页）。",
      "retake": "要从某个位置重新生成一个版本，请在会话中使用其菜单里的“从某处重新生成”。"
    },
    "lockCaption": "按原样保留我的风格",
    "lockCaptionHint": "默认情况下模型会把风格改写成它自己的计划（会加入乐器、人声）。此选项会完全保留你的措辞：适合纯音乐、独奏乐器和精确的提示。",
    "examples": {
      "title": "ACE Music 示例",
      "language": "语言",
      "family": "曲风类别",
      "all": "全部",
      "instrumental": "纯音乐",
      "pick": "示例（{n}）",
      "use": "填入风格和歌词"
    },
    "autoLength": "按歌词",
    "autoModel": "由模型选择",
    "minLength": "时长为 10 到 600 秒。",
    "default": "默认",
    "bpm": "速度，BPM",
    "key": "调",
    "metre": "拍号",
    "frameHint": "时长留空：由歌词决定（至少 30 秒）。速度、调和拍号留空：由模型在计划中选择。",
    "outOfRange": "{field}：{range}",
    "pause": "暂停",
    "resume": "继续",
    "melody": {
      "label": "旋律",
      "new": "新建",
      "plan": "先写乐谱",
      "notes": "按乐谱",
      "hint": {
        "new": "模型边唱边编旋律，不用乐谱。最快的方式。",
        "plan": "模型先写乐谱，再按乐谱演唱。较慢（每秒歌曲多约 2 秒）；乐谱随版本保存，并在“乐谱”页打开。",
        "notes": "歌曲按“乐谱”页中的乐谱演唱：在那里写的、YuE2 写的、手绘的或导入的。"
      },
      "hintNoNotes": "还没有乐谱：打开“乐谱”页，或让 ACE Music 来写（仅乐谱）。",
      "clear": "清除乐谱"
    },
    "form": {
      "byModel": "ACE Music 自己编",
      "byModelHint": "直接出歌，旋律由 ACE Music 自己编",
      "byModelKept": "直接出歌，旋律由 ACE Music 自己编。乐谱仍保留在表单中",
      "notesFirst": "先写乐谱",
      "notesFirstHint": "乐谱随版本保存，并在“乐谱”页打开；每秒歌曲多约 2 秒",
      "writeTitle": "ACE Music 来写，我来改",
      "writeHint": "只先写乐谱，不生成音频：先在“乐谱”页试听并修改，之后歌曲才按它演唱",
      "writing": "ACE Music 正在写乐谱…",
      "aceNotes": "ACE Music 乐谱",
      "mineLead": "ACE Music 演唱你的旋律",
      "coverValue": "翻唱：{title}",
      "coverDots": "翻唱…",
      "coverPick": "歌曲沿用哪个曲目：",
      "lengthAuto": "按歌词：由模型选择时长，至少 30 秒",
      "lengthCover": "与源曲目一样长",
      "frame": "速度、调和拍号",
      "frameHint": "留空：由模型在计划中选择。"
    },
    "sketch": {
      "button": "仅乐谱",
      "tip": "ACE Music 根据此风格和歌词写出乐谱，不生成音频；乐谱会在“乐谱”页打开以便编辑。",
      "running": "正在写乐谱：",
      "replace": "乐谱已存在。要用新的替换吗？",
      "notReady": "ACE Music 未能及时就绪。",
      "failed": "ACE Music 没有写出乐谱。",
      "lost": "ACE Music 不再响应，所以乐谱没有写成。",
      "changed": "ACE Music 写乐谱期间乐谱被修改了。要用新乐谱替换吗？"
    },
    "stages": {
      "starting_engine": "正在启动引擎",
      "loading_models": "正在加载模型",
      "transcribing_score": "正在记下源曲目的乐谱",
      "queued": "等待中",
      "writing_plan": "正在写计划",
      "writing_abc": "正在写乐谱",
      "writing_music": "正在写音乐",
      "rendering": "正在渲染",
      "paused": "已暂停",
      "saving": "正在保存"
    },
    "more": {
      "title": "更多设置",
      "stages": {
        "plan": "计划",
        "abc": "乐谱",
        "music": "音乐"
      },
      "groups": {
        "plan": {
          "title": "计划",
          "sub": "速度、调、时长、描述"
        },
        "abc": {
          "title": "乐谱",
          "sub": "曲谱，先写乐谱时使用"
        },
        "music": {
          "title": "音乐",
          "sub": "歌曲本身的声音"
        },
        "render": {
          "title": "渲染",
          "sub": "如何由音乐生成音频"
        }
      },
      "params": {
        "temperature": "大胆度",
        "top_k": "候选池",
        "top_p": "概率截断",
        "penalty": "重复惩罚",
        "window": "惩罚窗口",
        "sampler": "采样器",
        "steps": "步数",
        "cfg": "引导",
        "renderEnd": "最后渲染"
      },
      "consoleTitle": "ACE Music 控制台",
      "sendsRest": "留空的字段不会发送：引擎使用其默认值。文本、时长、框架和旋律在表单中设置。",
      "loopDepth": "模型思考的深度（循环深度）是针对整个引擎设置的：",
      "loopDepthLink": "模型和设置"
    },
    "help": {
      "off": "关",
      "onOff": "开 / 关",
      "text": {
        "title": "写歌",
        "lead": "一首歌由两段文字组成：风格描述（听起来如何）和可选的带段落标签的歌词。模型先写计划（速度、调、拍号、时长），再写乐谱，再写音乐，一切都遵循计划。",
        "styleTitle": "风格描述",
        "style": [
          "说出听得到的东西：曲风、声音、乐器、情绪、混音听起来如何。“Honky tonk”或“bossa nova”比“摇滚”说明的更多。",
          "描述声音，而不是艺术家：模型是从对所听内容的描述中学习的。",
          "在各自的字段中设置速度、调和拍号，不要写在文字里：文字只是对计划的提示。",
          "“按原样保留我的风格”可防止模型把你的描述改写成它自己的计划（否则它会加入乐器和人声）：适合纯音乐、独奏乐器和精确的提示。",
          "避免矛盾，如“慢速、高能量的舞曲”：计划会按某一方向取舍，不一定是你想要的。",
          "英文描述搭配歌曲语言的歌词，是最稳妥的组合。"
        ],
        "lyricsTitle": "歌词和段落标签",
        "tagHeader": "写法",
        "purposeHeader": "作用",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "一个段落。重复的主歌请编号：[Verse 1]、[Verse 2]。"
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "标签后加破折号和简短的编曲说明：引导每个部分的最有效方式（谁唱、鼓何时进入）。"
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "下面没有歌词行的标签表示器乐段落。"
          },
          {
            "tag": "(oh yeah)",
            "purpose": "和声和即兴的衬词放在括号里。"
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "拟声唱词按演唱的样子写出来。"
          }
        ],
        "tipsTitle": "须知",
        "tips": [
          "副歌每次回来都要完整写出：模型唱的是写下来的内容，不会重复只写了一次的副歌。",
          "每行一句，同一段落中各行长度相近。过长的一行会唱得很赶。",
          "歌词为空或只有标签，会生成纯音乐。",
          "描述和歌词加起来最多 4096 个字符。",
          "不设时长时，由歌词量决定（至少 30 秒）。设了时长，则写大致合适的量：3 分钟的歌是两段主歌、一段导歌、两三段副歌和一段桥段。"
        ],
        "langTitle": "做法：俄语（或其他语言）歌曲",
        "lang": [
          "风格描述用英文，歌词用歌曲的语言：模型就是这样训练的。可以在描述中写“sung in Russian”。",
          "歌词用其本身的文字书写，不要音译：模型从文本判断语言。",
          "每行一句，各行长度大致相同；长句会唱得很赶。",
          "供参考：作者在“ACE Music 示例”中的示例涵盖 30 种语言（俄语：118–124）。",
          "如果声音听起来机械或有金属感：见“设置”下的快速修复→“声音机械或金属感”（最后渲染，Euler 50 步，音乐不使用重复惩罚）。如果该语言的作者示例听起来也一样，那就是模型本身的声音，而不是设置的问题。"
        ]
      },
      "melody": {
        "title": "旋律",
        "lead": "歌曲采用谁的旋律。",
        "modeHeader": "模式",
        "whatHeader": "会发生什么",
        "rows": [
          {
            "mode": "ACE Music 自己编",
            "what": "模型边唱边编旋律，不用乐谱。最快的方式。"
          },
          {
            "mode": "+ 先写乐谱",
            "what": "模型先写乐谱（旋律和和弦），再按乐谱演唱。较慢。乐谱随版本保存，并在“乐谱”页打开。"
          },
          {
            "mode": "ACE Music 来写，我来改",
            "what": "ACE Music 只写曲谱，不生成音频；你在“乐谱”页试听并修改，再由“创作”来演唱。"
          },
          {
            "mode": "我的",
            "what": "歌曲按“乐谱”页的乐谱演唱：在那里写的、手绘的、导入的，或由另一个版本生成的。其速度、调和拍号会填入空字段。"
          },
          {
            "mode": "曲目翻唱",
            "what": "一首另一种风格的新歌，沿用资料库中某个曲目或某个文件的旋律和和弦。"
          }
        ],
        "tips": [
          "想保留旋律而改变风格：打开某个版本的乐谱，用“我的”来演唱，并修改描述。",
          "同样的文本，每个种子都是不同的歌曲。文本接近满意时，先多试几个种子，再考虑重写。",
          "“ACE Music 来写，我来改”只写曲谱，不生成音频，先阅读和编辑。"
        ]
      },
      "advanced": {
        "title": "高级设置",
        "lead": "默认值是引擎评测时使用的设置。留空的字段使用其默认值（显示在字段中）；有值的字段会随请求发送，↺ 可还原。想试验时再改，一次只改一项。",
        "stagesTitle": "三个阶段，各有自己的采样",
        "stages": [
          "计划：模型写出速度、调、拍号、时长，以及它对你的描述的重述。",
          "乐谱：曲谱（ABC 记谱法的旋律和和弦），先写乐谱时使用。",
          "音乐：歌曲本身的声音。其设置对结果影响最大。"
        ],
        "fixesTitle": "快速修复",
        "apply": "应用",
        "fixes": [
          {
            "id": "variety",
            "problem": "歌曲听起来都差不多，或太保守",
            "fix": "音乐大胆度 1.15：更多变化，也多一些错误。"
          },
          {
            "id": "steady",
            "problem": "音符错误、故障、跑调",
            "fix": "音乐大胆度 0.85：更稳妥，也更重复。"
          },
          {
            "id": "robotic",
            "problem": "声音机械或金属感",
            "fix": "最后渲染，Euler 50 步，音乐重复惩罚 1.0。"
          },
          {
            "id": "defaults",
            "problem": "回到评测时的设置",
            "fix": "清空这里的所有字段。"
          }
        ],
        "fieldsTitle": "各字段",
        "fieldsIntro": "采样字段按阶段设置；各阶段的默认值不同。",
        "defaultLabel": "默认值",
        "rangeLabel": "范围",
        "fields": [
          {
            "key": "temperature",
            "name": "大胆度（temperature）",
            "text": "模型选择下一个 token 的自由程度。较低：更稳定、更安全、更重复。较高：更多变化，也更多错误。",
            "when": "歌曲出现故障时调低；歌曲听起来都差不多时稍微调高。"
          },
          {
            "key": "top_k",
            "name": "候选池（top-k）",
            "text": "模型只在这么多个最可能的 token 中选择。更少：更可预测。更多：为不寻常的选择留出空间。",
            "when": "很少需要；先调整大胆度。"
          },
          {
            "key": "top_p",
            "name": "概率截断（top-p）",
            "text": "保留最可能的 token，直到它们的概率之和达到这个比例。较低：更安全；1 表示全部保留。",
            "when": "大胆度较高时调低，以排除最离谱的选择。"
          },
          {
            "key": "penalty",
            "name": "重复惩罚",
            "text": "让刚用过的 token 更不容易再次出现。1 表示不惩罚；更高可打破循环和重复。",
            "when": "某个阶段卡在重复时调高；太高则音乐会变得躁动。"
          },
          {
            "key": "window",
            "name": "惩罚窗口",
            "text": "重复惩罚向前查看多少个最近的 token。0 表示该阶段关闭惩罚。",
            "when": "窗口更长：更早之前的重复也会受到惩罚。"
          },
          {
            "key": "sampler",
            "name": "采样器",
            "text": "如何由音乐渲染出音频。AB3 是评测时使用的；Euler 16 是更简单的方法，多一步。",
            "when": "除非要对比，否则保持 AB3。"
          },
          {
            "key": "steps",
            "name": "步数",
            "text": "渲染的遍数。步数越多越慢，而评测时的配方并不使用更多。",
            "when": "除非要试验，否则保持原样。"
          },
          {
            "key": "render_end",
            "name": "最后渲染（关闭流式）",
            "text": "引擎在最后一个 token 之后一次性生成音频，而不是边写音乐边生成。维护者建议用它来避免嘶嘶声和人声偏弱。代价：版本生成过程中无法边做边听。",
            "when": "版本有嘶嘶声或人声单薄时打开；版本只有完成后才能听。"
          },
          {
            "key": "cfg",
            "name": "引导（CFG）",
            "text": "渲染多紧密地遵循文本。1 表示没有额外引导，引擎评测时就是这样。",
            "when": "维护者建议保持为 1。"
          }
        ],
        "loopTitle": "循环深度",
        "loopText": "语言模型通过其循环块的次数（1、2 或 3）是在“模型”页为整个引擎设置的，不在这里。三次的实测质量最佳，但更慢。",
        "loopLink": "打开模型"
      }
    },
    "cover": {
      "menu": "用 ACE Music 翻唱",
      "short": "翻唱",
      "tip": "一首另一种风格的新歌，沿用此曲目的旋律和和弦（即其乐谱；没有乐谱的曲目会先被记谱）。",
      "banner": "“{title}”的翻唱：新版本沿用其旋律和和弦。没有乐谱的曲目会先被记谱（SheetSage2，需要一两分钟）。",
      "cancel": "不翻唱",
      "styleHint": "描述翻唱的风格：旋律来自该曲目。",
      "lyricsHint": "曲目的歌词；留空则原样使用。",
      "frameHint": "留空的字段来自该曲目，时长也是。",
      "uploading": "正在把歌曲添加到资料库…",
      "generate": "制作翻唱"
    },
    "notes": {
      "switching": "正在把 GPU 切换到 SheetSage2…",
      "recognizing": "正在识别旋律…"
    },
    "retake": {
      "menu": "从某处重新生成",
      "tip": "新版本保留此版本到某个位置，并重写其余部分",
      "title": "从某处重新生成",
      "from": "保留到第几秒",
      "seed": "其余部分的种子",
      "go": "重新生成",
      "hint": "该版本长 {length}。新版本保留它到这一秒（播放时为播放头位置），并用相同的风格和歌词重写其余部分。",
      "badPoint": "请选择版本内部的一个位置。",
      "sent": "新版本已加入队列。",
      "fromBar": "从第 {n} 小节重做"
    },
    "export": {
      "label": "乐谱",
      "as": "将乐谱下载为 {format}"
    },
    "live": {
      "start": "边生成边听",
      "stop": "停止收听",
      "on": "正在收听"
    }
  }
}
