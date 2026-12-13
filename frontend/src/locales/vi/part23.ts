// Machine-translated (vi). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Máy này chưa có thứ này. Bạn cần tải {size}.",
    aceInstead: "Trong lúc đó, bạn có thể làm bài hát trong ACE-Step",
    aceInsteadSound: "Trong lúc đó, bạn có thể làm bản nhạc không lời trong ACE-Step",
    openAce: "Mở ACE-Step",
    modelsLink: "Tất cả mô hình và những gì đã tải đều nằm trong Mô hình",
    yue2: {
      text: "YuE2 viết cả bài hát có giọng hát, có thể dựng bài hát quanh một giai điệu (SheetSage2) và chuyển một bản nhạc thành MIDI."
    },
    demucs: {
      text: "Demucs tách một bản nhạc thành giọng hát, trống, bass và phần còn lại."
    },
    stableAudio: {
      text: "Stable Audio 3 làm nhạc không lời và hiệu ứng âm thanh, đồng thời chạy chế độ Vẽ lại, Nối tiếp và Cover trong trình chỉnh sửa. Gồm hai bước: cài engine trước, rồi tải một mô hình; ba mô hình chính cần đăng nhập Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Mô tả cho {engine}",
    resetTitle: "Xóa ý tưởng và phần đã viết để bắt đầu lại",
    byAssistant: "Trợ lý viết lời bài hát và phong cách: bám sát ý tưởng và viết lời bằng ngôn ngữ đã chọn.",
    byAssistantCpu: "Trợ lý viết lời bài hát và phong cách. Engine đang chiếm GPU nên trợ lý viết trên CPU: lời một bài hát mất khoảng một phút.",
    byAssistantInstrumental: "Trợ lý viết phần mô tả từ ý tưởng của bạn.",
    byAssistantCpuInstrumental: "Trợ lý viết phần mô tả. Engine đang chiếm GPU nên trợ lý viết trên CPU: với nhạc không lời mất khoảng 10–20 giây.",
    noWriter: "Không có ai để viết: hãy khởi động ACE-Step hoặc tải mô hình của trợ lý.",
    promptTitle: "Lời bài hát và phong cách cho {engine}",
    noWriterAssistant: "Văn bản cho engine này do trợ lý viết, và mô hình của nó chưa được tải:",
    sa3Prompt: "Mô tả cho Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Mô tả ý tưởng",
          text: "Một, hai câu: bài hát nói về gì, tâm trạng, ai hát, ở đâu và khi nào. Với nhạc không lời: thể loại, nhạc cụ và tâm trạng."
        },
        {
          title: "Chọn loại và engine",
          text: "Bài hát có giọng hát, nhạc không lời hoặc âm thanh, rồi ACE-Step, YuE2 hoặc Stable Audio 3. Engine không tạo được loại đó thì không chọn được; âm thanh luôn thuộc về Stable Audio."
        },
        {
          title: "Để trợ lý viết",
          text: "Nhấn “Viết lời bài hát và phong cách” (“Viết phong cách” cho nhạc không lời của ACE-Step, “Viết mô tả” cho âm thanh và cho Stable Audio): trợ lý viết prompt ngay dưới cụm từ và cho thấy giai đoạn, phần trăm và văn bản khi nó dài ra. Bạn có thể dừng nó. Nếu không có trợ lý, âm thanh bỏ qua bước này: nút mở biểu mẫu của Stable Audio cùng cụm từ."
        },
        {
          title: "Chỉnh sửa prompt",
          text: "Thẻ, lời bài hát, nhịp độ, tông và độ dài có thể đổi ngay trong các ô."
        },
        {
          title: "Tạo",
          text: "Tạo đưa các bản vào hàng đợi của engine, engine khởi động khi đến lượt, và mở Tạo: các bản hiện trong danh sách phiên, đặt tên theo ý tưởng."
        }
      ],
      after: [
        "Một bản khác viết lại prompt từ cùng ý tưởng.",
        "Mở trong biểu mẫu đưa prompt vào biểu mẫu của engine ở trang Tạo, cùng mọi cài đặt của nó.",
        "Ý tưởng và prompt vẫn còn khi bạn rời trang hoặc tải lại. Sau Tạo chúng được xóa để chuẩn bị cho ý tưởng tiếp theo; Đặt lại xóa chúng bằng tay.",
        "Ở trang “Tạo”, cùng ý tưởng đó nằm ở dòng ý tưởng phía trên biểu mẫu YuE2 và phía trên “Lời riêng” của ACE-Step: “Viết lời bài hát và phong cách” đưa chúng thẳng vào biểu mẫu, và “Khôi phục nội dung trước đó” đưa biểu mẫu về như cũ. Ở nơi biểu mẫu tự yêu cầu mô tả (“Từ một mô tả” của ACE-Step, Stable Audio), nút ✦ nằm ở góc ô và viết từ những gì có trong ô."
      ]
    }
  },
  home: {
    composeHere: "Trợ lý viết lời bài hát và phong cách cho engine đã chọn; bạn có thể chỉnh sửa trước khi tạo",
    composeSound: "Trợ lý viết mô tả âm thanh kèm độ dài, Stable Audio sẽ làm ra nó",
    guide: "Cách hoạt động"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Đang khởi động {name}",
      loadingModel: "Đang nạp mô hình",
      loadingLora: "Đang nạp LoRA",
      saving: "Đang lưu",
      firstStart: "Lần khởi động đầu mất tới vài phút",
      lastTook: "bản trước mất {time}"
    },
    errors: {
      showRaw: "Engine đã báo gì",
      hideRaw: "Ẩn văn bản của engine",
      toModels: "Mở Mô hình",
      smartAppControl: {
        title: "Windows không cho engine khởi động",
        advice: "Windows đã chặn một tệp chưa được ký của engine (lỗi 4551). Thường đó là Kiểm soát ứng dụng thông minh (Smart App Control). Engine chỉ khởi động được khi tính năng này được tắt: Bảo mật Windows > Kiểm soát ứng dụng và trình duyệt."
      },
      outOfMemory: {
        title: "Không đủ bộ nhớ card đồ họa",
        advice: "Hãy đóng các chương trình khác đang dùng card đồ họa rồi thử lại: ít bản hơn, độ dài ngắn hơn hoặc chất lượng Bản nháp."
      },
      notInstalled: {
        title: "{engine} chưa được cài đặt",
        advice: "Bạn có thể cài đặt nó ở trang Mô hình."
      },
      adapterMissing: {
        title: "Bộ chuyển đổi cho nhạc không lời chưa được cài đặt",
        advice: "Hãy cài đặt nó ở trang Mô hình, hoặc chọn Có giọng hát."
      },
      weightsMissing: {
        title: "Mô hình Stable Audio 3 chưa được tải",
        advice: "Hãy tải nó ở trang Mô hình."
      },
      startTimeout: {
        title: "Engine không kịp khởi động",
        advice: "Hãy thử lại. Nếu lỗi lặp lại, hãy gửi văn bản dưới mục “Engine đã báo gì” kèm báo cáo lỗi của bạn."
      },
      startFailed: {
        title: "Engine không khởi động được",
        advice: "Hãy thử lại. Nếu lỗi lặp lại, hãy gửi văn bản dưới mục “Engine đã báo gì” kèm báo cáo lỗi của bạn."
      },
      startCancelled: {
        title: "Việc khởi động engine đã bị dừng",
        advice: "Bản này chưa được tạo. Bạn có thể tạo lại."
      },
      engineStopped: {
        title: "Engine đã dừng",
        advice: "Nó bị dừng hoặc tự đóng. Hãy thử lại: engine sẽ khởi động lại từ đầu."
      },
      engineRestarted: {
        title: "Engine đã khởi động lại và bản này bị mất",
        advice: "Hãy thử lại."
      },
      noAudio: {
        title: "Engine không trả về âm thanh",
        advice: "Hãy thử lại."
      },
      loraFailed: {
        title: "Không nạp được LoRA",
        advice: "Hãy thử lại, hoặc tạo mà không dùng LoRA."
      },
      tooLongToContinue: {
        title: "Bài hát quá dài để nối tiếp",
        advice: "Có thể nối tiếp một bản ngắn hơn."
      },
      cannotContinue: {
        title: "Không thể nối tiếp bản này",
        advice: "Dữ liệu engine cần để nối tiếp bài hát đã không được lưu cho bản này. Hãy tạo một bản mới rồi nối tiếp bản đó."
      },
      trackGone: {
        title: "Bản cần nối tiếp đã bị xóa",
        advice: "Hãy chọn một bản khác để nối tiếp."
      },
      internal: {
        title: "Lỗi bên trong Remiqora",
        advice: "Hãy thử lại. Nếu lỗi lặp lại, hãy gửi văn bản dưới mục “Engine đã báo gì” kèm báo cáo lỗi của bạn."
      },
      unknown: {
        title: "Engine báo lỗi",
        advice: "Hãy thử lại."
      }
    },
    savedHint: {
      text: "Bản này đã có trong Thư viện: mọi thứ bạn làm đều tự được lưu. Ngôi sao sẽ thêm nó vào Yêu thích.",
      close: "Ẩn gợi ý này"
    },
    emptyHint: "Điền vào biểu mẫu rồi nhấn nút lớn bên dưới. Nếu engine chưa chạy, nó sẽ tự khởi động; lần khởi động đầu mất tới vài phút.",
    failed: "Không thành công. Nhấn “Dùng lại các cài đặt này”, rồi nhấn nút lớn bên dưới biểu mẫu.",
    idea: {
      writeStyle: "Viết phong cách"
    }
  },
  header: {
    guide: {
      nextTitle: "Tiếp theo",
      glossaryTitle: "Những từ bạn sẽ gặp ở đây",
      lead: "Remiqora là studio âm nhạc AI chạy hoàn toàn trên máy tính này. Bên dưới: trước hết là cách làm bài hát đầu tiên, rồi đến vị trí của mọi thứ.",
      map: {
        ace: "Bài hát và nhạc không lời nhanh từ một mô tả hoặc lời của bạn; với Bản nhạc tham chiếu còn có cover, vẽ lại một đoạn, thêm hoặc tách một phần, và hoàn thiện bản nhạc.",
        idea: "Cách dễ nhất để bắt đầu, ngay trên trang chủ: một cụm từ rồi “Viết lời bài hát và phong cách”, và một mô hình ngôn ngữ cục bộ viết prompt cho engine. Chỉnh sửa nó rồi tạo bản nhạc."
      },
      gpu: [
        "Các engine không vừa cùng lúc trên GPU, nên mỗi lúc chỉ chạy một. Engine được chọn ở trang Tạo và được khởi động bằng nút chính của biểu mẫu: khi engine đang dừng, nút ghi “Khởi động … và tạo”. Engine đang chạy sẽ dừng lại.",
        "Lần khởi động đầu mất vài phút để mô hình nạp vào bộ nhớ video. Nút trạng thái trên thanh đầu trang cho biết engine nào đang ở trên GPU và bộ nhớ video đầy đến đâu; nhấp vào sẽ thấy ai giữ bao nhiêu bộ nhớ, nút Gỡ khỏi bộ nhớ và đường tới trang Mô hình.",
        "Gỡ khỏi bộ nhớ sẽ dừng việc tạo hoặc huấn luyện đang chạy, nên nút này sẽ hỏi trước."
      ],
      steps: [
        {
          title: "Chọn một engine",
          text: "Mở Tạo: các engine ở bên trái, YuE2, ACE-Step và Stable Audio. Với bài hát đầu tiên có giọng hát, hãy chọn YuE2. Khi nó đang dừng, nút chính của biểu mẫu ghi “Khởi động YuE2-3B và tạo”: nó tự khởi động engine. Lần khởi động đầu mất vài phút."
        },
        {
          title: "Mô tả bài hát",
          text: "Nhập lời bài hát và phong cách vào biểu mẫu. Hoặc viết ý tưởng thành một câu ở dòng phía trên biểu mẫu rồi nhấn “Viết lời bài hát và phong cách”: trợ lý sẽ điền các ô. Chọn độ dài và số bản, rồi nhấn nút chính."
        },
        {
          title: "Nghe các bản",
          text: "Các bản xuất hiện trong phiên cạnh biểu mẫu (bên dưới biểu mẫu trên điện thoại). Trong lúc chờ, dòng của bản cho biết chuyện gì đang diễn ra: trước hết là engine khởi động, rồi bài hát được tạo. Mọi thứ đã làm đều tự được lưu vào thư viện."
        },
        {
          title: "Tách thành các stem",
          text: "Giọng hát, trống, bass và phần còn lại chỉ với một cú nhấp: Tách thành các stem trong menu của một bản tạo, tab Stem và nốt nhạc trong thư viện, hoặc ngay trong trình chỉnh sửa."
        },
        {
          title: "Dựng trong trình chỉnh sửa",
          text: "Xếp các stem lên các rãnh, thêm các phần bằng AI arranger, thiết lập hiệu ứng."
        },
        {
          title: "Xuất",
          text: "Trộn ra WAV hoặc MP3, hoặc xuất các rãnh kèm dự án Reaper hay DAWproject."
        }
      ],
      tips: [
        "Không biết mô tả phong cách thế nào? Hãy bắt đầu ở trang chủ: mô tả âm nhạc trong một câu, trợ lý viết prompt và bạn chỉnh sửa nó.",
        "Gần được rồi nhưng chưa hẳn? Vẽ lại một đoạn thường nhanh hơn tạo lại từ đầu.",
        "Bản nhạc tham chiếu cho một cover hoặc một phần mới có thể lấy thẳng từ thư viện.",
        "Mỗi mục đều có nút trợ giúp riêng; trình chỉnh sửa còn có bảng phím tắt riêng.",
        "Trình chỉnh sửa không tự động lưu: hãy nhấn Lưu trước khi rời trang; nếu quên, trình chỉnh sửa sẽ hỏi."
      ],
      glossary: [
        {
          word: "Engine",
          text: "mô hình tạo ra âm thanh: YuE2-3B, ACE-Step 1.5 hoặc Stable Audio 3. Mỗi lúc chỉ một engine chạy trên GPU."
        },
        {
          word: "Bản",
          text: "một biến thể của bài hát từ một lần nhấn nút chính của biểu mẫu. Hãy yêu cầu nhiều bản cùng lúc và giữ bản tốt nhất."
        },
        {
          word: "Stem",
          text: "các phần riêng của một bản nhạc: giọng hát, trống, bass và phần còn lại."
        },
        {
          word: "Seed",
          text: "con số mà tính ngẫu nhiên bắt đầu từ đó. Cùng seed với cùng cài đặt gần như lặp lại một bản; viên xúc xắc bên cạnh cho mỗi bản một seed mới."
        },
        {
          word: "Prompt",
          text: "văn bản dành cho engine: phong cách, thẻ, lời bài hát hoặc mô tả một âm thanh. Hãy tự viết hoặc để trợ lý làm."
        },
        {
          word: "LoRA",
          text: "một phần bổ sung nhỏ cho ACE-Step, được huấn luyện trên các bản nhạc của chính bạn để nghe giống phong cách của chúng."
        },
        {
          word: "MIDI",
          text: "nốt nhạc không có âm thanh mà các chương trình âm nhạc hiểu được. Remiqora chuyển một bản nhạc hoặc một stem thành MIDI."
        },
        {
          word: "ABC",
          text: "nốt nhạc được ghi bằng văn bản thuần. YuE2 và SheetSage2 lưu giai điệu theo cách này; hãy dán nó vào Nốt nhạc bằng “Dán ABC”."
        },
        {
          word: "DAW",
          text: "chương trình để thu âm và phối trộn âm nhạc, như Reaper, Cubase hoặc Bitwig. Trình chỉnh sửa xuất các rãnh sang đó."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Biểu mẫu có hai chế độ. Từ một mô tả: mô tả âm nhạc bằng lời thường, mô hình sẽ viết lời bài hát và phong cách. Lời riêng: lời với các dấu [Verse] / [Chorus] và phong cách dưới dạng thẻ; ô Không giọng hát phía trên lời sẽ tạo nhạc không lời. Bên dưới biểu mẫu có nút Bản nhạc tham chiếu (Cover, Vẽ lại đoạn, Tách phần, Thêm phần, Hoàn thiện sáng tác), Độ dài và, khi có nhiều mô hình, ô chọn mô hình; cạnh nút chính là 1, 2 hoặc 4 bản. Cài đặt gồm seed, Tạo bìa và phần tinh chỉnh: Đơn giản (nhịp độ, điệu thức, định dạng và LoRA) hoặc Thủ công (mọi tham số, độ mạnh của LoRA và danh sách LoRA của bạn)."
      },
      yue: {
        text: "YuE2-3B viết cả một bài hát, có giọng hát hoặc không lời. Biểu mẫu gồm lời bài hát, phong cách và hai nút: Giai điệu và Độ dài. Giai điệu có ba cách: YuE2 sáng tác, ra bài hát ngay, trong đó ô Nghĩ trước giai điệu và hợp âm cho kết quả tốt hơn nhưng lâu hơn một chút; YuE2 viết, tôi chỉnh, nốt nhạc ra trước, để nghe và chỉnh trước khi bài hát được hát theo chúng; Của tôi, nốt nhạc của bạn: Từ một bài hát (từ ổ đĩa hoặc thư viện, SheetSage2 chép lại giai điệu), MIDI, Dán ABC hoặc Vẽ. Khi nốt nhạc có hợp âm, ô Hát với hợp âm từ các nốt sẽ xuất hiện. Cài đặt gồm chất lượng, seed, Tạo bìa và Thiết lập hiệu năng; trong Thủ công, ở nhóm Giai điệu, dòng Kế hoạch đặt kế hoạch trực tiếp."
      },
      sa3: {
        text: "Stable Audio 3 làm nhạc không lời và hiệu ứng âm thanh chỉ trong vài giây, không có giọng hát. Chọn Nhạc hoặc Âm thanh và điền Mô tả theo cách của một thư viện mẫu: thể loại, nhạc cụ, tâm trạng, nhịp độ, hoặc nguồn của âm thanh và cách tạo ra nó. Tiếng Anh cho kết quả tốt nhất; “Viết mô tả” ở góc ô sẽ viết lại mô tả từ bất kỳ ngôn ngữ nào. Bên dưới có thể thêm Điều cần tránh. Phía dưới là nút Bản nhạc tham chiếu (Cover, Vẽ lại một đoạn, Nối tiếp), Độ dài và mô hình; cạnh nút chính là 1, 2 hoặc 4 bản. Cùng engine này phục vụ trình sắp xếp AI và Mẫu âm thanh của trình chỉnh sửa, nơi nó vẽ lại, nối tiếp và làm cover bằng cách nghe âm thanh ở cả hai phía của đoạn. Các trọng số chính bị khóa: hãy chấp nhận giấy phép trên Hugging Face, lưu token của bạn và tải một mô hình trong Mô hình và cài đặt."
      },
      notes: {
        text: "Nốt nhạc là không gian làm việc của YuE2: nút Nốt nhạc dưới YuE2 trong thanh bên Tạo; nó mở ở bên phải thay cho phiên. Ở đó hiển thị và chỉnh sửa giai điệu của bài hát, với lời nằm dưới các nốt. Vẽ nốt, chơi bằng piano, chép từ một bản nhạc có sẵn (Từ một bài hát…, SheetSage2), nạp tệp MIDI hoặc dán ABC. Các chỉnh sửa đi thẳng vào biểu mẫu YuE2, và bản tiếp theo được hát theo chúng."
      },
      covers: {
        text: "Bìa được mô hình Z-Image Turbo vẽ ngay trên máy tính này. Đánh dấu Tạo bìa trong Cài đặt của biểu mẫu, và sau bài hát sẽ có một bìa chung cho tất cả các bản; hoặc tạo sau bằng nút trên thẻ bản nhạc trong thư viện, cũng có thể cho nhiều bản nhạc đã chọn cùng lúc. Thiết kế bìa thay đổi mô tả của hình và thêm chú thích có tiêu đề. Mô hình bìa được cài riêng: xem Mô hình và cài đặt."
      },
      idea: {
        text: "Ở trang chủ, mô tả một bài hát, nhạc không lời hoặc âm thanh trong một, hai câu rồi chọn engine; ngôn ngữ lời bài hát và ai viết prompt nằm ở mục “Thêm”. Ở “Viết lời bài hát và phong cách” (“Viết phong cách” cho nhạc không lời của ACE-Step), trợ lý prompt, một mô hình Qwen3.5 cục bộ, viết prompt theo định dạng của engine: thẻ phong cách, lời bài hát chia theo đoạn, nhịp độ và tông. Chỉnh sửa nó, tạo, hoặc mở trong biểu mẫu của engine. Với âm thanh, trợ lý viết mô tả cho Stable Audio; nếu không có mô hình của trợ lý, cụm từ được chuyển vào biểu mẫu của nó nguyên trạng. Ở trang “Tạo”, dòng ý tưởng phía trên biểu mẫu YuE2 và phía trên “Lời riêng” của ACE-Step cũng làm việc đó; còn ở chế độ “Từ một mô tả” của ACE-Step và ở Stable Audio thì đó là nút ✦ nằm trong ô. Mô hình và thiết bị của trợ lý được đặt ở “Mô hình và cài đặt”."
      }
    }
  },
  aceGen: {
    styleHint: "tiếng Anh cho kết quả tốt nhất",
    styleHintFull: "Các thẻ cách nhau bằng dấu phẩy, tốt nhất bằng tiếng Anh: mô hình hiểu chúng chính xác hơn.",
    refFile: "Tệp bản nhạc tham chiếu",
    refAudio: "Bản nhạc tham chiếu",
    enterStyle: "Thêm phong cách: vài thẻ cách nhau bằng dấu phẩy, ví dụ synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Bản nhạc tham chiếu",
      noLmWithRef: "không dùng với bản nhạc tham chiếu",
      needRef: "với bản nhạc tham chiếu"
    },
    help: {
      lyrics: {
        intro: "Viết hoặc dán lời bài hát. Trong chế độ xem Khối, mỗi phần của bài hát là một khối riêng. Thêm phần bằng các nút “+ Verse”, “+ Chorus”, “+ Bridge” và “+ Outro” dưới văn bản, và đổi tên một phần trong menu của khối.",
        sectionsTitle: "Mỗi phần để làm gì",
        textTitle: "Chế độ xem Văn bản",
        textIntro: "Chế độ xem Văn bản hiển thị cùng nội dung đó dưới dạng các thẻ trong dấu ngoặc vuông: mỗi thẻ nằm trên một dòng riêng trước phần của nó. Ở đây bạn cũng có thể viết những thẻ mà menu không có.",
        sections: [
          "Verse kể câu chuyện. Mỗi verse có lời riêng.",
          "Chorus là ý chính của bài hát. Nó quay lại nhiều lần.",
          "Bridge thay đổi không khí ở gần cuối. Thường chỉ có một.",
          "Outro kết thúc bài hát.",
          "Intro, pre-chorus và interlude nằm trong menu của khối."
        ],
        tips: [
          "Hãy lặp lại chorus từng chữ mỗi lần: như vậy mô hình giữ một giai điệu cho nó suốt cả bản nhạc.",
          "Các dòng ngắn (5–10 âm tiết) ăn khớp với giai điệu dễ đoán hơn các dòng dài. Hãy tách một dòng dài làm hai.",
          "Hãy chọn lượng văn bản phù hợp với độ dài: 2 phút thường đủ cho 2 verse và 2 chorus; với 3 phút trở lên hãy thêm bridge. Văn bản quá dài so với độ dài ngắn sẽ bị mô hình “nhồi nhét”.",
          "Với bản nhạc hoàn toàn không lời, hãy đánh dấu “Không giọng hát” thay vì viết lời chỉ có [Interlude]: cách đó đáng tin hơn.",
          "Dấu câu (dấu phẩy, dấu ba chấm) ảnh hưởng đến cách ngắt câu và quãng nghỉ trong giọng hát — hãy dùng có chủ đích, không chỉ theo quy tắc chính tả."
        ]
      },
      remix: {
        title: "Bản nhạc tham chiếu",
        unavailable: "Các kịch bản khả dụng phụ thuộc vào mô hình đã chọn — những tùy chọn không được hỗ trợ trong biểu mẫu sẽ bị làm xám. Hãy thử một mô hình khác (bằng nút Mô hình ở cuối biểu mẫu, hoặc trong Cài đặt) nếu bạn cần một kịch bản cụ thể. Hãy tải bản nhạc tham chiếu lên ở định dạng mà mô hình có thể trích âm thanh (wav/mp3/flac) — các tệp rất dài (vài phút) có thể làm tăng đáng kể thời gian xử lý.",
        params: [
          "<b>Độ mạnh giữ nguyên bản gốc</b> (0–1): càng gần 0 — mô hình gần như bỏ qua bản nhạc tham chiếu và tạo từ phong cách gần như từ đầu; càng gần 1 — kết quả càng sát bản nhạc nguồn, nghe như một bản viết lại nhẹ. Với cover ở thể loại rất khác, hãy dùng 0.3–0.5; với bản remaster cẩn thận, 0.7–0.9.",
          "<b>Ranh giới đoạn</b> (vẽ lại) được tính bằng giây từ đầu bản nhạc tham chiếu — điểm cuối phải lớn hơn điểm đầu và không vượt quá độ dài bản nhạc đã tải lên; phần còn lại của bản nhạc giữ nguyên như bản gốc, việc ghép nối diễn ra tự động."
        ]
      }
    },
    assistNote: "Theo cách này, ACE-Step tự nghĩ ra lời bài hát khi tạo. ✦ viết lời ngay bây giờ, trong “Lời riêng”, để bạn chỉnh sửa.",
    assistTitle: "Trợ lý viết phong cách, lời bài hát, nhịp độ và tông từ mô tả rồi mở chúng trong “Lời riêng”",
    simpleLabel: "Mô tả âm nhạc"
  },
  yueGen: {
    shortSong: "Lời đủ cho khoảng {time}. Hãy thêm dòng hoặc đặt độ dài.",
    shortSongLines: "Lời bài hát ngắn nên bài hát sẽ ngắn. Hãy thêm dòng hoặc đặt độ dài.",
    shortSongLength: "Chọn độ dài",
    stylePlaceholder: "Vietnamese, synthwave, female vocal, melancholic, 80s",
    styleHint: "bằng tiếng Anh, ngôn ngữ của bài hát đứng đầu",
    styleHintFull: "Các thẻ cách nhau bằng dấu phẩy, bằng tiếng Anh. Thẻ đầu tiên là ngôn ngữ của bài hát: English, Russian, Spanish…",
    styleNonLatin: "{engine} hiểu các thẻ phong cách bằng tiếng Anh. Nếu bạn không chắc gọi tên phong cách thế nào, hãy viết ý tưởng thành một câu ở dòng phía trên biểu mẫu: trợ lý sẽ chọn thẻ cho bạn.",
    enterStyle: "Thêm phong cách: vài thẻ cách nhau bằng dấu phẩy, ngôn ngữ của bài hát đứng đầu. Ví dụ: English, pop, female vocal.",
    qualityHints: {
      draft: "Để thử ý tưởng: âm thanh đơn giản hơn một chút, nhưng card đồ họa cần ít bộ nhớ hơn. Thời gian gần bằng Bình thường.",
      normal: "Âm thanh tốt trong thời gian thông thường. Phù hợp với hầu hết mọi trường hợp.",
      final: "Cho bản nhạc hoàn chỉnh: âm thanh sạch hơn, sát phong cách hơn; mỗi bản chậm hơn một chút và card đồ họa cần nhiều bộ nhớ hơn. Hãy làm 2–3 bản và giữ bản tốt nhất."
    },
    help: {
      lyrics: {
        intro: "Viết hoặc dán lời bài hát. Trong chế độ xem Khối, mỗi phần của bài hát là một khối riêng. Thêm phần bằng các nút “+ Verse”, “+ Chorus”, “+ Bridge” và “+ Outro” dưới văn bản, và đổi tên một phần trong menu của khối.",
        sectionsTitle: "Mỗi phần để làm gì",
        textTitle: "Chế độ xem Văn bản",
        textIntro: "Chế độ xem Văn bản hiển thị cùng nội dung đó dưới dạng các thẻ trong dấu ngoặc vuông: mỗi thẻ nằm trên một dòng riêng trước phần của nó.",
        sections: [
          "Verse kể câu chuyện. Mỗi verse có lời riêng.",
          "Chorus là ý chính của bài hát. Nó quay lại nhiều lần.",
          "Bridge thay đổi không khí ở gần cuối. Thường chỉ có một.",
          "Outro kết thúc bài hát.",
          "Intro và pre-chorus nằm trong menu của khối."
        ],
        tips: [
          "Hãy lặp lại chorus từng chữ mỗi lần: như vậy YuE2 giữ một giai điệu cho nó.",
          "Các dòng ngắn ăn khớp với giai điệu tốt hơn các dòng dài. Hãy tách một dòng dài làm hai.",
          "Nếu bài hát được hát theo các nốt của bạn, nhịp của các dòng nên gần khớp với các nốt: mỗi âm tiết một nốt. Nếu không, YuE2 sẽ phải kéo giãn hoặc nén các từ cho vừa giai điệu."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Ngôn ngữ nào cũng được: ✦ viết lại bằng tiếng Anh, cách Stable Audio hiểu tốt nhất.",
    promptHint: "Tiếng Anh cho kết quả tốt nhất; “Viết mô tả” sẽ viết lại từ bất kỳ ngôn ngữ nào. Nêu thể loại, nhạc cụ, tâm trạng và tempo; với một âm thanh, hãy nêu nguồn của nó, nó xảy ra thế nào và không gian.",
    lengthFromRef: "Bản nhạc tham chiếu quyết định độ dài:",
    manual: {
      textOnly: "chỉ khi không có bản nhạc tham chiếu",
      fromRef: "do bản nhạc tham chiếu quyết định"
    },
    ref: {
      toggle: "Bản nhạc tham chiếu",
      needRef: "Hãy chọn bản nhạc tham chiếu trước.",
      help: {
        title: "Bản nhạc tham chiếu"
      }
    }
  }
}
