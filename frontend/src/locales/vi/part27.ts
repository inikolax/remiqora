// Machine-translated (vi). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Phù hợp nhất cho",
          "ace": "Bài hát và nhạc không lời nhanh, nhiều biến thể liên tiếp",
          "yue": "Cả một bài hát có giọng hát trong một lần",
          "sa3": "Nhạc không lời, hiệu ứng âm thanh và sample; lấp đầy và nối tiếp âm thanh trong trình chỉnh sửa",
          "am": "Bài hát có giọng hát tối đa 10 phút ở 48 kHz, với nốt nhạc bạn có thể xem và chỉnh sửa"
        },
        {
          "label": "Làm việc từ một bản nhạc",
          "ace": "Cover, vẽ lại một đoạn, thêm một phần, tách một phần, nối tiếp",
          "yue": "Một bài hát theo giai điệu của bản nhạc khác: Giai điệu, rồi Của tôi trong biểu mẫu, với SheetSage2 hoặc tệp MIDI",
          "sa3": "Vẽ lại một đoạn, nối tiếp, cover theo phong cách khác (âm thanh sang âm thanh); không thêm phần lên bản mix",
          "am": "Cover bất kỳ bản nhạc nào trong thư viện (theo giai điệu và hợp âm của nó); tạo lại một bản thu từ một điểm; nốt nhạc từ một bài hát"
        },
        {
          "label": "Phong cách riêng của bạn",
          "ace": "LoRA huấn luyện từ các bản nhạc của bạn",
          "yue": "Không",
          "sa3": "Không (dự kiến hỗ trợ LoRA)",
          "am": "Không (phong cách chính là mô tả; “Giữ nguyên phong cách tôi viết” giữ đúng từng chữ)"
        },
        {
          "label": "Độ dài",
          "ace": "10 đến 300 giây, 1, 2 hoặc 4 bản mỗi lần",
          "yue": "Dài bằng thời gian lời bài hát cần, hoặc 1 đến 8 phút; 1 đến 4 bản mỗi lần",
          "sa3": "Tối đa 6 phút (medium) hoặc 2 phút (small); 1, 2 hoặc 4 bản mỗi lần, tính theo giây mỗi lần",
          "am": "Tối đa 10 phút (để trống: lời bài hát quyết định, tối thiểu 30 giây); 1 đến 4 bản thu mỗi lần chạy"
        },
        {
          "label": "MIDI",
          "ace": "Không",
          "yue": "Bản nhạc hoặc stem sang MIDI (MuScriptor)",
          "sa3": "Không",
          "am": "Nốt nhạc xuất ra MIDI và sang DAW"
        },
        {
          "label": "Giấy phép",
          "ace": "MIT: được dùng thương mại; hãy kiểm tra điều khoản hiện hành trước khi đăng",
          "yue": "Chỉ dùng phi thương mại",
          "sa3": "Stability AI Community License: miễn phí dưới 1 triệu USD mỗi năm; chỉ nhạc không lời, không giọng hát",
          "am": "ACE Music v1 Flash Community License: đầu ra được dùng tự do, kể cả thương mại; ghi công ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Bài hát có giọng hát tối đa 10 phút ở 48 kHz. Giai điệu theo ba cách (tự nghĩ ra, viết nốt nhạc trước, theo nốt nhạc của bạn), cover bất kỳ bản nhạc nào, tạo lại một bản thu từ một điểm. Nhanh với vLLM INT4."
      }
    },
    "desc": {
      "am": "Bài hát tối đa 10 phút, nốt nhạc, bản cover"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: bài hát có nốt nhạc",
        "text": "Bài hát có giọng hát tối đa 10 phút ở 48 kHz. Viết lời với các thẻ [Verse] / [Chorus] (theo khối hoặc dạng văn bản; dấu gạch ngang và ghi chú phối khí sau thẻ sẽ điều khiển phần đó) cùng phong cách, hoặc điền từ các ví dụ của engine. Nút Giai điệu chọn giai điệu của bài hát thuộc về ai: ACE Music tự nghĩ ra (với “Viết nốt nhạc trước” nó viết nốt nhạc rồi hát theo; nốt nhạc mở trong trang Nốt nhạc), ACE Music viết nốt nhạc để bạn sửa, nốt nhạc của riêng bạn từ trang Nốt nhạc, hoặc cover một bản nhạc trong thư viện hay một tệp (bài hát theo giai điệu và hợp âm của bản nhạc đó). Trong menu của một bản thu, Tạo lại từ một điểm giữ bản thu đến một thời điểm hoặc một ô nhịp rồi viết lại phần còn lại. Cài đặt gồm nhịp độ, giọng và nhịp phách, seed và lấy mẫu cho từng giai đoạn với giá trị mặc định được hiển thị; Render ở cuối tạo âm thanh một lần, chống tiếng xì. Mô hình ngôn ngữ chạy bằng vLLM (INT4 nhanh nhất), FP8, BF16 hoặc transformers thuần: chọn trong trang Mô hình. Có thể dùng bài hát cho mục đích thương mại; ghi công ACE Music (acemusic.ai). Trên Mac dùng Apple silicon, công cụ chạy bằng MLX: mô hình ngôn ngữ 4 bit, các mô hình khoảng 11,9 GB; trên MacBook Air M5 24 GB nó dùng tối đa 7,4 GB bộ nhớ."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Đầu ra được phép dùng cho mục đích thương mại. Sản phẩm sử dụng nó phải ghi công “ACE Music” kèm liên kết tới acemusic.ai; cung cấp nó như một dịch vụ tạo nhạc cần giấy phép riêng. Không bắt chước ca sĩ có thật. Mã nguồn theo giấy phép Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-chorus"
    },
    "instrumental": {
      "label": "Giọng hát",
      "vocals": "Có giọng hát",
      "instrumental": "Nhạc không lời",
      "structure": "Cấu trúc",
      "structureHint": "Chỉ các thẻ phần, mỗi dòng một thẻ: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Thời gian là tùy chọn: [verse 0:15-0:45]. Để trống thì mô hình tự chọn.",
      "reloadNote": "Bản thu đầu tiên sau khi chuyển giữa có giọng hát và nhạc không lời sẽ lâu hơn: mô hình được tải lại.",
      "notInstalled": "Bộ điều hợp nhạc không lời chưa được cài đặt.",
      "link": "Mở Mô hình"
    },
    "writingNotes": "Đang viết nốt nhạc…",
    "noNotesReturned": "Mô hình không trả về nốt nhạc nào.",
    "continuing": {
      "banner": "Tiếp tục «{title}» ({length}). Thêm các dòng mới vào lời bài hát cho phần mới.",
      "add": "Thêm",
      "cancel": "Hủy tiếp tục"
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
        "ace_music": "Nói trong một câu: bài hát nói về điều gì"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Bài hát, nốt nhạc, bản cover"
    },
    "continueSong": "Tiếp tục bài hát",
    "aceMusicSite": "Trang web ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Tạo bằng ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: bài hát được dùng tự do, kể cả thương mại; ghi công ACE Music kèm liên kết tới acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Xóa giọng hát: bỏ hết các nốt của nó"
    },
    "empty": {
      "leadAce": "Bạn chỉ cần nốt nhạc nếu muốn giai điệu của riêng mình. Không có chúng, ACE Music tự nghĩ ra giai điệu."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash chưa được thiết lập",
      "text": "ACE Music V1 Flash tạo bài hát có giọng hát tối đa 10 phút. Nó chưa được cài đặt trên máy này.",
      "size": "khoảng 13 GB",
      "manual": "Để thêm nó vào bản cài từ mã nguồn, hãy chạy setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (Mac dùng Apple silicon) hoặc ACE_MUSIC=1 ./setup_linux.sh (Linux) trong thư mục Remiqora.",
      "notOffered": "Ứng dụng máy tính chỉ cài ACE Music V1 Flash trên Windows và trên Mac dùng Apple silicon: hệ thống này không hỗ trợ."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: bài hát có giọng hát tối đa 10 phút; trợ lý viết phong cách và lời, còn nốt nhạc và bản cover nằm trong biểu mẫu của nó."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Độ sâu vòng lặp",
      "loopDepthHint": "Mô hình ngôn ngữ của ACE Music (Qwen3.5, 2 tỷ tham số) chạy các lớp giữa của nó lặp lại nhiều lần cho mỗi token. Nhiều lượt hơn nghĩa là “suy nghĩ” nhiều hơn cho mỗi token: nhạc hơi tốt hơn và lời rõ hơn, nhưng chậm hơn. Trọng số được huấn luyện ở cả ba độ sâu, nên mỗi mức đều là một chế độ được hỗ trợ. Phần âm thanh (DiT và bộ giải mã) không thay đổi. Áp dụng ở lần khởi động engine tiếp theo.",
      "depth1Desc": "Nhanh nhất. Theo thử nghiệm của tác giả: SongBench 6.463, lỗi từ (PER) 9,3 %. Ở đây trên transformers, một bài 30 giây có nốt nhạc mất 33,5 giây so với 37,5 giây ở độ sâu 2.",
      "depth2Desc": "Mặc định của tác giả. Thử nghiệm của họ: SongBench 6.484, PER 8,4 %.",
      "depth3Desc": "Điểm trung bình tốt nhất trong thử nghiệm của tác giả: SongBench 6.509, PER 8,3 %. Ở đây trên vLLM INT4, một bài 25–30 giây có nốt nhạc mất 9 giây, nhanh gần bằng độ sâu 2.",
      "depth1": "1 — nhanh hơn",
      "depth2": "2 — mặc định",
      "depth3": "3 — chất lượng đo được tốt nhất (chậm hơn)",
      "lm": "Mô hình ngôn ngữ",
      "lmHint": "Thứ chạy mô hình ngôn ngữ. Nó viết kế hoạch, nốt nhạc và các token âm nhạc (25 mỗi giây bài hát), phần việc dài nhất; phần âm thanh (DiT và bộ giải mã) không phụ thuộc vào đây. Thay đổi sẽ khởi động lại engine. Cùng một seed cho ra các bài hát khác nhau trên các runtime khác nhau.",
      "lm_transformers_bf16_desc": "Trọng số gốc, không nén, không cần vLLM. Khoảng 33 token/giây: ở đây một bài 30 giây mất 33–37 giây, bài 4 phút mất khoảng 5 phút. Engine khởi động trong khoảng một phút.",
      "lm_vllm_int4_desc": "Trọng số nén xuống 4 bit (2 GB). Ở đây trên RTX 4080: 30 giây không nốt nhạc trong 9 giây, có nốt nhạc trong 11 giây, 2 phút có nốt nhạc trong 44 giây (nhanh hơn transformers 3,5–4 lần). Lần khởi động đầu mất khoảng 3 phút trong khi vLLM dựng đồ thị, các lần sau nhanh hơn. vLLM chiếm gần hết bộ nhớ video còn trống (ở đây 14,4 trong 16 GB), nên các mô hình khác sẽ không chạy cùng được.",
      "lm_vllm_fp8_desc": "Trọng số 8 bit (2,6 GB): chính xác hơn INT4, chậm hơn một chút. Phương án dự phòng nếu INT4 bắt đầu lặp mãi một âm (các tác giả từng thấy lỗi này trên Windows với INT8). Ở đây ở độ sâu 3, một bài 25 giây có nốt nhạc mất 9 giây, nhanh bằng INT4; lần khởi động đầu mất khoảng 2,5 phút.",
      "lm_vllm_bf16_desc": "Trọng số gốc (3,9 GB) qua vLLM: độ chính xác như transformers, nhanh hơn nhiều. Tốn nhiều bộ nhớ video nhất trong các tùy chọn vLLM. Ở đây ở độ sâu 3, một bài 3 phút có nốt nhạc mất khoảng 1,5 phút (94–107 giây cho 2:56–3:17).",
      "lmMlx": "MLX trên Apple silicon, 4-bit",
      "lmMlxDesc": "Trên Mac, cả ba mô hình đều chạy trên MLX: mô hình ngôn ngữ mà tác giả đã lượng tử hóa xuống 4-bit và được mô hình nháp tăng tốc, cùng DiT và bộ giải mã âm thanh. Ở đây không có gì để chọn: các tùy chọn khác chỉ chạy trên card NVIDIA. Trên các chip không phải Max và Ultra, bài hát được viết trước rồi mới kết xuất, nên bạn chỉ nghe được khi nó hoàn tất.",
      "depth1DescMlx": "Nhanh nhất. Trong các thử nghiệm của tác giả: SongBench 6.463, lỗi từ (PER) 9.3 %.",
      "depth3DescMlx": "Điểm trung bình tốt nhất trong các thử nghiệm của tác giả: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "chưa cài đặt",
      "lm_transformers_bf16": "transformers, BF16: không vLLM, chậm hơn (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: nhanh nhất",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Bộ điều hợp nhạc không lời YuE2",
        "text": "Cho phép YuE2 tạo nhạc không lời, bài hát không có giọng hát. Một LoRA của Mothersuperior theo CC BY-NC 4.0; thẻ mô hình của nó chỉ cho phép dùng phi thương mại."
      },
      "ace-music-main": {
        "name": "Mô hình lõi ACE Music",
        "text": "DiT, bộ giải mã âm thanh và cấu hình. ACE Music không chạy được nếu thiếu chúng."
      },
      "ace-music-lm-int4": {
        "name": "Mô hình ngôn ngữ INT4",
        "text": "Cho vLLM: nhanh nhất, là mặc định nơi đã cài vLLM."
      },
      "ace-music-lm-bf16": {
        "name": "Mô hình ngôn ngữ BF16",
        "text": "Không lượng tử hóa: runtime Transformers cần nó (không có vLLM), và vLLM cũng có thể chạy nó."
      },
      "ace-music-lm-fp8": {
        "name": "Mô hình ngôn ngữ FP8",
        "text": "Cho vLLM: gần bản gốc hơn INT4, tệp lớn hơn."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Mô hình ngôn ngữ, MLX 4-bit",
        "text": "Mô hình ngôn ngữ mà tác giả đã lượng tử hóa cho MLX. ACE Music trên Mac chạy với nó."
      },
      "ace-music-drafter": {
        "name": "Mô hình nháp",
        "text": "Đề xuất nhiều token cùng lúc để mô hình ngôn ngữ kiểm tra, nhờ đó bài hát được viết nhanh hơn. ACE Music vẫn chạy được khi không có nó, chỉ chậm hơn."
      }
    }
  },
  "aceMusic": {
    "style": "Mô tả phong cách",
    "stylePlaceholder": "ví dụ: giọng nữ, synth pop ấm áp, 110 bpm, mơ màng",
    "lyrics": "Lời bài hát",
    "lyricsHint": "Dùng các thẻ [Verse] / [Chorus]. Để trống là nhạc không lời.",
    "length": "Độ dài, giây",
    "seed": "Seed",
    "seedPlaceholder": "ngẫu nhiên",
    "takes": "Bản thu",
    "needStyle": "Hãy mô tả phong cách trước.",
    "needLength": "Độ dài từ 10 đến 600 giây.",
    "generate": "Tạo",
    "failed": "Không thể xếp các bản thu vào hàng đợi.",
    "auto": "Tự động",
    "tabs": {
      "song": "Bài hát",
      "melody": "Giai điệu",
      "ref": "Từ một bài",
      "tuning": "Tinh chỉnh"
    },
    "fromTrack": {
      "title": "Cover một bài",
      "hint": "Một bài hát mới theo phong cách khác, bám theo giai điệu và hợp âm của một bản nhạc trong thư viện hoặc của một tệp.",
      "none": "Chưa chọn bản nhạc nào: bài hát được tạo từ phong cách và lời.",
      "coverMelody": "Đây là bản cover: giai điệu lấy từ bản nhạc (tab Từ một bài).",
      "retake": "Để tạo lại một bản thu từ một điểm, dùng “Tạo lại từ một điểm” trong menu của nó trong phiên."
    },
    "lockCaption": "Giữ nguyên phong cách tôi viết",
    "lockCaptionHint": "Theo mặc định mô hình viết lại phong cách thành kế hoạch của riêng nó (thêm nhạc cụ, giọng hát). Tùy chọn này giữ đúng từng chữ của bạn: phù hợp cho nhạc không lời, nhạc cụ độc tấu và các lời nhắc chính xác.",
    "examples": {
      "title": "Ví dụ ACE Music",
      "language": "Ngôn ngữ",
      "family": "Nhóm thể loại",
      "all": "Tất cả",
      "instrumental": "Nhạc không lời",
      "pick": "Ví dụ ({n})",
      "use": "Điền phong cách và lời"
    },
    "autoLength": "theo lời bài hát",
    "autoModel": "mô hình chọn",
    "minLength": "Độ dài từ 10 đến 600 giây.",
    "default": "mặc định",
    "bpm": "Nhịp độ, BPM",
    "key": "Giọng",
    "metre": "Nhịp phách",
    "frameHint": "Để trống độ dài: lời bài hát quyết định (tối thiểu 30 giây). Để trống nhịp độ, giọng và nhịp phách: mô hình chọn trong kế hoạch của nó.",
    "outOfRange": "{field}: {range}",
    "pause": "Tạm dừng",
    "resume": "Tiếp tục",
    "melody": {
      "label": "Giai điệu",
      "new": "Mới",
      "plan": "Nốt nhạc trước",
      "notes": "Theo nốt nhạc",
      "hint": {
        "new": "Mô hình tạo giai điệu ngay khi hát, không cần nốt nhạc. Cách nhanh nhất.",
        "plan": "Mô hình viết nốt nhạc trước rồi hát theo. Chậm hơn (thêm khoảng 2 giây cho mỗi giây bài hát); nốt nhạc được lưu cùng bản thu và mở trong trang Nốt nhạc.",
        "notes": "Bài hát được hát theo nốt nhạc trong trang Nốt nhạc: viết ở đó, bởi YuE2, vẽ tay hoặc nhập vào."
      },
      "hintNoNotes": "Chưa có nốt nhạc: mở trang Nốt nhạc, hoặc để ACE Music viết (chỉ nốt nhạc).",
      "clear": "Xóa nốt nhạc"
    },
    "form": {
      "byModel": "ACE Music tự nghĩ ra",
      "byModelHint": "Có bài hát ngay, ACE Music tự nghĩ ra giai điệu",
      "byModelKept": "Có bài hát ngay, ACE Music tự nghĩ ra giai điệu. Nốt nhạc vẫn ở trong biểu mẫu",
      "notesFirst": "Viết nốt nhạc trước",
      "notesFirstHint": "Nốt nhạc được lưu cùng bản thu và mở trong trang Nốt nhạc; thêm khoảng 2 giây cho mỗi giây bài hát",
      "writeTitle": "ACE Music viết, tôi sửa",
      "writeHint": "Chỉ viết nốt nhạc trước, không có âm thanh: nghe và sửa chúng trong trang Nốt nhạc, rồi mới hát bài hát theo đó",
      "writing": "ACE Music đang viết nốt nhạc…",
      "aceNotes": "Nốt nhạc của ACE Music",
      "mineLead": "ACE Music hát giai điệu của bạn",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Bài hát theo bản nhạc nào:",
      "lengthAuto": "Theo lời bài hát: mô hình chọn độ dài, tối thiểu 30 giây",
      "lengthCover": "Dài bằng bản nhạc gốc",
      "frame": "Nhịp độ, giọng và nhịp phách",
      "frameHint": "Để trống: mô hình chọn trong kế hoạch của nó."
    },
    "sketch": {
      "button": "Chỉ nốt nhạc",
      "tip": "ACE Music viết nốt nhạc cho phong cách và lời này mà không tạo âm thanh; nốt nhạc mở trong trang Nốt nhạc để chỉnh sửa.",
      "running": "Đang viết nốt nhạc:",
      "replace": "Đã có nốt nhạc. Thay bằng nốt nhạc mới?",
      "notReady": "ACE Music chưa sẵn sàng kịp lúc.",
      "failed": "ACE Music không viết ra nốt nhạc nào.",
      "lost": "ACE Music ngừng phản hồi nên nốt nhạc chưa được viết.",
      "changed": "Nốt nhạc đã bị thay đổi trong khi ACE Music đang viết. Thay bằng nốt nhạc mới?"
    },
    "stages": {
      "starting_engine": "Đang khởi động engine",
      "loading_models": "Đang tải các mô hình",
      "transcribing_score": "Đang ghi lại nốt nhạc của bản gốc",
      "queued": "Đang chờ",
      "writing_plan": "Đang viết kế hoạch",
      "writing_abc": "Đang viết nốt nhạc",
      "writing_music": "Đang viết nhạc",
      "rendering": "Đang render",
      "paused": "Đã tạm dừng",
      "saving": "Đang lưu"
    },
    "more": {
      "title": "Thêm cài đặt",
      "stages": {
        "plan": "Kế hoạch",
        "abc": "Nốt nhạc",
        "music": "Nhạc"
      },
      "groups": {
        "plan": {
          "title": "Kế hoạch",
          "sub": "nhịp độ, giọng, độ dài, mô tả"
        },
        "abc": {
          "title": "Nốt nhạc",
          "sub": "bản nhạc, khi được viết trước"
        },
        "music": {
          "title": "Nhạc",
          "sub": "âm thanh của chính bài hát"
        },
        "render": {
          "title": "Render",
          "sub": "cách dựng âm thanh từ phần nhạc"
        }
      },
      "params": {
        "temperature": "Độ táo bạo",
        "top_k": "Nhóm lựa chọn",
        "top_p": "Cắt theo xác suất",
        "penalty": "Phạt lặp lại",
        "window": "Cửa sổ phạt",
        "sampler": "Sampler",
        "steps": "Số bước",
        "cfg": "Hướng dẫn",
        "renderEnd": "Render ở cuối"
      },
      "consoleTitle": "Bảng điều khiển ACE Music",
      "sendsRest": "Các trường để trống sẽ không được gửi: engine dùng giá trị mặc định. Văn bản, độ dài, khung nhịp và giai điệu được đặt trong biểu mẫu.",
      "loopDepth": "Mức độ mô hình suy nghĩ sâu (độ sâu vòng lặp) được đặt cho toàn bộ engine:",
      "loopDepthLink": "Mô hình và cài đặt"
    },
    "help": {
      "off": "tắt",
      "onOff": "bật / tắt",
      "text": {
        "title": "Viết bài hát",
        "lead": "Một bài hát gồm hai văn bản: mô tả phong cách (nghe như thế nào) và lời bài hát tùy chọn với các thẻ phần. Mô hình viết kế hoạch trước (nhịp độ, giọng, nhịp phách, độ dài), rồi nốt nhạc, rồi nhạc, và mọi thứ đều theo kế hoạch.",
        "styleTitle": "Mô tả phong cách",
        "style": [
          "Hãy nói điều nghe thấy: thể loại, giọng hát, nhạc cụ, tâm trạng, bản phối nghe ra sao. “Honky tonk” hay “bossa nova” nói được nhiều hơn “rock”.",
          "Mô tả âm thanh, đừng nêu tên nghệ sĩ: mô hình học từ các mô tả về những gì nghe được.",
          "Đặt nhịp độ, giọng và nhịp phách trong các ô riêng, đừng viết bằng lời: lời chỉ là gợi ý cho kế hoạch.",
          "“Giữ nguyên phong cách tôi viết” ngăn mô hình viết lại mô tả của bạn thành kế hoạch của riêng nó (nếu không nó sẽ thêm nhạc cụ và giọng hát): phù hợp cho nhạc không lời, nhạc cụ độc tấu và các lời nhắc chính xác.",
          "Tránh mâu thuẫn như “bài nhảy chậm, năng lượng cao”: kế hoạch sẽ giải quyết theo một hướng, không phải lúc nào cũng là hướng của bạn.",
          "Mô tả bằng tiếng Anh với lời bài hát bằng ngôn ngữ của bài hát là cách kết hợp an toàn nhất."
        ],
        "lyricsTitle": "Lời bài hát và thẻ phần",
        "tagHeader": "Viết",
        "purposeHeader": "Công dụng",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Một phần. Đánh số các đoạn verse lặp lại: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Dấu gạch ngang và một ghi chú phối khí ngắn sau thẻ: cách mạnh nhất để điều khiển từng phần (ai hát, trống vào lúc nào)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Một thẻ không có dòng nào bên dưới là đoạn nhạc không lời."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Bè và ad-lib đặt trong ngoặc đơn."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Tiếng hát không lời được viết ra đúng như được hát."
          }
        ],
        "tipsTitle": "Nên biết",
        "tips": [
          "Hãy viết đầy đủ đoạn chorus mỗi lần nó quay lại: mô hình hát những gì được viết, nó không lặp lại chorus chỉ viết một lần.",
          "Mỗi dòng một câu, các dòng trong một phần có độ dài tương tự. Dòng quá dài sẽ bị hát vội.",
          "Lời bài hát trống, hoặc chỉ có thẻ, sẽ tạo nhạc không lời.",
          "Mô tả và lời bài hát cộng lại tối đa 4096 ký tự.",
          "Khi không đặt độ dài, lượng lời bài hát quyết định độ dài (tối thiểu 30 giây). Khi có độ dài, hãy viết lượng lời vừa đủ: bài 3 phút gồm hai verse, một pre-chorus, hai hoặc ba chorus và một bridge."
        ],
        "langTitle": "Công thức: bài hát tiếng Nga (hoặc ngôn ngữ khác)",
        "lang": [
          "Mô tả phong cách bằng tiếng Anh, lời bài hát bằng ngôn ngữ của bài hát: mô hình được huấn luyện như vậy. Bạn có thể ghi \"sung in Russian\" trong phần mô tả.",
          "Viết lời bằng chính chữ viết của nó, không phiên âm: mô hình nhận biết ngôn ngữ từ văn bản.",
          "Mỗi dòng một câu, các dòng có độ dài gần bằng nhau; dòng dài sẽ bị hát vội.",
          "Để tham khảo, các ví dụ của tác giả trong “Ví dụ ACE Music” bao gồm 30 ngôn ngữ (tiếng Nga: 118–124).",
          "Nếu giọng nghe như robot hoặc kim loại: Sửa nhanh trong Cài đặt → “Giọng robot hoặc như kim loại” (render ở cuối, Euler với 50 bước, không phạt lặp lại cho phần nhạc). Nếu ví dụ của tác giả bằng ngôn ngữ đó nghe cũng như vậy, thì đó là giọng riêng của mô hình, không phải do cài đặt."
        ]
      },
      "melody": {
        "title": "Giai điệu",
        "lead": "Giai điệu của bài hát thuộc về ai.",
        "modeHeader": "Chế độ",
        "whatHeader": "Điều gì xảy ra",
        "rows": [
          {
            "mode": "ACE Music tự nghĩ ra",
            "what": "Mô hình tạo giai điệu ngay khi hát, không có nốt nhạc. Cách nhanh nhất."
          },
          {
            "mode": "+ Viết nốt nhạc trước",
            "what": "Mô hình viết nốt nhạc (giai điệu và hợp âm) trước rồi hát theo. Chậm hơn. Nốt nhạc được lưu cùng bản thu và mở trong trang Nốt nhạc."
          },
          {
            "mode": "ACE Music viết, tôi sửa",
            "what": "ACE Music chỉ viết bản nhạc, không có âm thanh; bạn nghe và sửa trong trang Nốt nhạc, rồi Tạo sẽ hát nó."
          },
          {
            "mode": "Của tôi",
            "what": "Bài hát được hát theo nốt nhạc của trang Nốt nhạc: viết ở đó, vẽ tay, nhập vào hoặc tạo từ một bản thu khác. Nhịp độ, giọng và nhịp phách của chúng điền vào các ô trống."
          },
          {
            "mode": "Cover một bài",
            "what": "Một bài hát mới theo phong cách khác, bám theo giai điệu và hợp âm của một bản nhạc trong thư viện hoặc một tệp."
          }
        ],
        "tips": [
          "Để giữ giai điệu và đổi phong cách, mở nốt nhạc của một bản thu, hát chúng dưới dạng “Của tôi” và đổi phần mô tả.",
          "Mỗi seed cho một bài hát khác nhau với cùng một văn bản. Khi văn bản gần đúng, hãy thử vài seed trước khi viết lại.",
          "“ACE Music viết, tôi sửa” chỉ viết bản nhạc, không có âm thanh, để đọc và chỉnh sửa trước."
        ]
      },
      "advanced": {
        "title": "Cài đặt nâng cao",
        "lead": "Giá trị mặc định là các cài đặt mà engine đã được đánh giá. Ô để trống dùng giá trị mặc định của nó (hiển thị trong ô); ô có giá trị sẽ được gửi cùng yêu cầu, và ↺ đặt lại. Hãy thay đổi để thử nghiệm, từng cái một.",
        "stagesTitle": "Ba giai đoạn, mỗi giai đoạn có cách lấy mẫu riêng",
        "stages": [
          "Kế hoạch: mô hình viết nhịp độ, giọng, nhịp phách, độ dài và cách diễn đạt lại mô tả của bạn.",
          "Nốt nhạc: bản nhạc (giai điệu và hợp âm theo ký hiệu ABC), khi được viết trước.",
          "Nhạc: âm thanh của chính bài hát. Cài đặt của nó thay đổi kết quả nhiều nhất."
        ],
        "fixesTitle": "Sửa nhanh",
        "apply": "Áp dụng",
        "fixes": [
          {
            "id": "variety",
            "problem": "Các bài hát giống nhau hoặc quá an toàn",
            "fix": "Độ táo bạo của nhạc 1.15: đa dạng hơn, và thêm một vài lỗi."
          },
          {
            "id": "steady",
            "problem": "Nốt sai, trục trặc, bị trôi",
            "fix": "Độ táo bạo của nhạc 0.85: an toàn hơn và lặp lại nhiều hơn."
          },
          {
            "id": "robotic",
            "problem": "Giọng robot hoặc như kim loại",
            "fix": "Render ở cuối, Euler với 50 bước, phạt lặp lại của nhạc 1.0."
          },
          {
            "id": "defaults",
            "problem": "Quay về các cài đặt đã được đánh giá",
            "fix": "Làm trống mọi ô ở đây."
          }
        ],
        "fieldsTitle": "Từng ô",
        "fieldsIntro": "Các ô lấy mẫu được đặt theo giai đoạn; giá trị mặc định khác nhau tùy giai đoạn.",
        "defaultLabel": "Mặc định",
        "rangeLabel": "Phạm vi",
        "fields": [
          {
            "key": "temperature",
            "name": "Độ táo bạo (temperature)",
            "text": "Mô hình chọn token tiếp theo tự do đến mức nào. Thấp hơn: ổn định, an toàn, lặp lại nhiều hơn. Cao hơn: đa dạng hơn và nhiều lỗi hơn.",
            "when": "Hạ thấp khi bài hát bị trục trặc; tăng nhẹ khi các bài hát nghe giống nhau."
          },
          {
            "key": "top_k",
            "name": "Nhóm lựa chọn (top-k)",
            "text": "Mô hình chỉ chọn trong số này những token có khả năng cao nhất. Ít hơn: dễ đoán hơn. Nhiều hơn: có chỗ cho điều bất thường.",
            "when": "Hiếm khi cần; hãy đổi độ táo bạo trước."
          },
          {
            "key": "top_p",
            "name": "Cắt theo xác suất (top-p)",
            "text": "Giữ các token có khả năng cao nhất cho đến khi xác suất của chúng cộng lại đạt tỷ lệ này. Thấp hơn: an toàn hơn; 1 giữ tất cả.",
            "when": "Hạ thấp khi độ táo bạo cao để loại bỏ những lựa chọn quá lạ."
          },
          {
            "key": "penalty",
            "name": "Phạt lặp lại",
            "text": "Làm cho token vừa được dùng ít có khả năng xuất hiện lại. 1 là không phạt; cao hơn phá vỡ các vòng lặp và sự lặp lại.",
            "when": "Tăng khi một giai đoạn bị kẹt lặp lại; quá cao thì nhạc trở nên bồn chồn."
          },
          {
            "key": "window",
            "name": "Cửa sổ phạt",
            "text": "Phạt lặp lại nhìn lại bao nhiêu token gần nhất. 0 tắt phạt cho giai đoạn đó.",
            "when": "Cửa sổ dài hơn: sự lặp lại bị phạt từ xa hơn."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Cách render âm thanh từ phần nhạc. AB3 là cái đã được đánh giá; Euler 16 là phương pháp đơn giản hơn với thêm một bước.",
            "when": "Để nguyên AB3 trừ khi bạn so sánh."
          },
          {
            "key": "steps",
            "name": "Số bước",
            "text": "Số lượt render. Nhiều bước hơn thì chậm hơn, và công thức đã được đánh giá không dùng nhiều hơn.",
            "when": "Để nguyên trừ khi bạn thử nghiệm."
          },
          {
            "key": "render_end",
            "name": "Render ở cuối (tắt phát trực tiếp)",
            "text": "Engine dựng âm thanh một lần, sau token cuối cùng, thay vì trong khi nhạc được viết. Các nhà phát triển khuyên dùng để chống tiếng xì và giọng yếu. Cái giá: không thể nghe trong khi bản thu đang được tạo.",
            "when": "Bật khi bản thu có tiếng xì hoặc giọng mỏng; chỉ nghe được bản thu khi nó đã xong."
          },
          {
            "key": "cfg",
            "name": "Hướng dẫn (CFG)",
            "text": "Việc render bám theo văn bản chặt đến mức nào. 1 là không có hướng dẫn thêm, đó là cách engine được đánh giá.",
            "when": "Các nhà phát triển khuyên để ở mức 1."
          }
        ],
        "loopTitle": "Độ sâu vòng lặp",
        "loopText": "Số lượt mô hình ngôn ngữ đi qua khối hồi quy của nó (1, 2 hoặc 3) được đặt cho toàn bộ engine trong trang Mô hình, không phải ở đây. Ba lượt cho chất lượng đo được tốt nhất và chậm hơn.",
        "loopLink": "Mở Mô hình"
      }
    },
    "cover": {
      "menu": "Cover bằng ACE Music",
      "short": "Cover",
      "tip": "Một bài hát mới theo phong cách khác, bám theo giai điệu và hợp âm của bản nhạc này (nốt nhạc của nó; bản nhạc chưa có nốt nhạc sẽ được ghi lại trước).",
      "banner": "Cover của “{title}”: các bản thu mới bám theo giai điệu và hợp âm của nó. Bản nhạc chưa có nốt nhạc sẽ được ghi lại trước (SheetSage2, một hai phút).",
      "cancel": "Không phải cover",
      "styleHint": "Mô tả phong cách của bản cover: giai điệu lấy từ bản nhạc.",
      "lyricsHint": "Lời của bản nhạc; để trống thì dùng nguyên như vậy.",
      "frameHint": "Các ô để trống lấy từ bản nhạc, cả độ dài.",
      "uploading": "Đang thêm bài hát vào thư viện…",
      "generate": "Tạo bản cover"
    },
    "notes": {
      "switching": "Đang chuyển GPU sang SheetSage2…",
      "recognizing": "Đang nhận dạng giai điệu…"
    },
    "retake": {
      "menu": "Tạo lại từ một điểm",
      "tip": "Một bản thu mới giữ bản này đến một điểm và viết lại phần còn lại",
      "title": "Tạo lại từ một điểm",
      "from": "Giữ đến giây thứ",
      "seed": "Seed cho phần còn lại",
      "go": "Tạo lại",
      "hint": "Bản thu dài {length}. Bản thu mới giữ nó đến giây này (vị trí phát, khi đang phát) và viết lại phần còn lại với cùng phong cách và lời.",
      "badPoint": "Hãy chọn một điểm bên trong bản thu.",
      "sent": "Bản thu mới đã vào hàng đợi.",
      "fromBar": "Làm lại từ ô nhịp {n}"
    },
    "export": {
      "label": "Nốt nhạc",
      "as": "Tải nốt nhạc xuống dạng {format}"
    },
    "live": {
      "start": "Nghe trong khi tạo",
      "stop": "Dừng nghe",
      "on": "đang nghe"
    }
  }
}
