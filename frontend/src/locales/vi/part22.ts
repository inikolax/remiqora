// Machine-translated (vi). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Giai điệu",
          sub: "cách mô hình bám theo giai điệu"
        },
        score: {
          sub: "cách YuE2 tự viết các nốt"
        }
      },
      params: {
        cot: "Kế hoạch"
      },
      planAuto: "Tự động",
      planAutoHint: "Tự động: hiện là “{plan}”, vì {reason}",
      planWhy: {
        chords: "bài hát được hát theo nốt có hợp âm",
        chordsOff: "bài hát được hát theo nốt, hợp âm của chúng đã tắt",
        noChords: "nốt không có hợp âm",
        yue: "YuE2 tự sáng tác",
        think: "YuE2 nghĩ trước giai điệu"
      },
      planInstrumental: "Bản nhạc không lời luôn được làm với “Giai điệu và hợp âm”"
    },
    melody: {
      think: "Nghĩ trước giai điệu và hợp âm",
      thinkHint: "Tốt hơn, chậm hơn một chút",
      writesBoth: "Viết giai điệu và hợp âm",
      singChords: "Hát với hợp âm từ các nốt",
      singChordsOn: "Hợp âm từ các nốt đi vào phần đệm",
      singChordsOff: "YuE2 tự nghĩ ra phần đệm",
      noChords: "Các nốt không có hợp âm: YuE2 tự nghĩ ra phần đệm",
      planManual: "Đặt thủ công trong Cài đặt trình diễn: “{plan}”",
      planAuto: "Quay lại “Tự động”"
    },
    help: {
      cot: {
        lead: "Kế hoạch là thứ YuE2 viết trước âm thanh: giai điệu và cùng với nó là hợp âm. Thường thì biểu mẫu chọn giúp bạn qua hai câu hỏi trong bảng Giai điệu: “Nghĩ trước giai điệu và hợp âm” khi YuE2 tự sáng tác, và “Hát với hợp âm từ các nốt” khi biểu mẫu có nốt. Để tự đặt kế hoạch, dùng hàng “Kế hoạch” trong Cài đặt → Cài đặt trình diễn → Thủ công; mặc định là Tự động.",
        whereHeader: "Cách có được",
        offWhere: "YuE2 tự nghĩ ra, khi “Nghĩ trước giai điệu và hợp âm” tắt.",
        melodyWhere: "Nốt trong biểu mẫu khi “Hát với hợp âm từ các nốt” tắt (hoặc nốt không có hợp âm). Không có nốt thì chỉ qua hàng “Kế hoạch” trong chế độ Thủ công.",
        fullWhere: "YuE2 tự nghĩ ra khi “Nghĩ trước giai điệu và hợp âm” bật, hoặc nốt có hợp âm và “Hát với hợp âm từ các nốt” bật. Luôn như vậy với bản không lời."
      },
      advanced: {
        fieldsLead: "Dưới mỗi ô có một thang giá trị thường dùng: vạch phía trên là mặc định cho âm thanh, vạch phía dưới là cho bản nhạc (chỉ khi YuE2 tự viết các nốt trước bài hát: khi “Nghĩ trước giai điệu và hợp âm” bật, hoặc trong “YuE2 viết, tôi chỉnh”). Bản nhạc cần sự chặt chẽ, âm thanh cần sự sống động, vì thế mặc định khác nhau.",
        fixes: [
          {
            id: "cutoff",
            problem: "Bản nhạc bị cắt trước khi lời kết thúc",
            fix: "Không dài hơn: 12000 token, trần độ dài khoảng 8 phút thay vì 6."
          },
          {
            id: "offbrief",
            problem: "Âm thanh không khớp với các thẻ",
            fix: "Độ bám sát phong cách: 1,2, để mô hình làm theo mô tả nghiêm ngặt hơn. Nếu vẫn không được, vấn đề nằm ở chính các thẻ."
          },
          {
            id: "loop",
            problem: "Một cụm cứ lặp đi lặp lại",
            fix: "Phạt lặp 1,3 và Bộ nhớ lặp 80: phạt lặp mạnh hơn và nhớ lâu hơn."
          },
          {
            id: "offkey",
            problem: "Nốt lạc tông, vỡ giọng, nhiễu",
            fix: "Độ táo bạo 0,85 và 32 bước giải mã: bớt táo bạo, thêm lượt dựng âm thanh."
          },
          {
            id: "melody",
            problem: "Giai điệu rời rạc",
            fix: "Nếu YuE2 sáng tác không có kế hoạch, “Nghĩ trước giai điệu và hợp âm” sẽ bật, và Bản nhạc chuyển sang Cẩn thận hơn (Độ táo bạo của bản nhạc 0,55), để bản nhạc được viết thận trọng hơn. Hoặc lấy giai điệu từ một bài hát (Giai điệu, rồi Của tôi): khi đó YuE2 hát theo các nốt có sẵn."
          },
          {
            id: "same",
            problem: "Mọi bản nghe giống nhau",
            fix: "Bật seed ngẫu nhiên. Nếu chưa đủ, Độ táo bạo 1,1."
          },
          {
            id: "final",
            problem: "Tôi muốn bản dựng cuối cùng",
            fix: "Chất lượng: Cuối cùng, mô hình bf16 (khi đã tải), 32 bước và độ bám sát phong cách 1,2. Hãy tạo 2–3 bản và giữ bản tốt nhất."
          }
        ]
      },
      style: {
        tips: [
          "Tối ưu là 5–8 thẻ — nhiều hơn bắt đầu xung đột, ít hơn cho kết quả khó đoán hơn.",
          "Viết thẻ bằng tiếng Anh, nhưng bắt đầu bằng ngôn ngữ của bài hát (Russian, English, Spanish…): các ví dụ của chính engine đều làm vậy, và các luồng ý tưởng sẽ tự thêm cho bạn.",
          "Khi bài hát được hát theo nốt, phong cách vẫn quan trọng: nó quyết định âm sắc và cách phối, còn giai điệu đến từ bản nhạc ABC."
        ]
      },
      lyrics: {
        tips: [
          "Khi bài hát được hát theo nốt, nhịp của các dòng nên khớp đại khái với bản nhạc ABC (số âm tiết mỗi ô nhịp); nếu không, mô hình phải kéo dãn hoặc nén các từ cho vừa giai điệu.",
          "Các dòng ngắn khớp với giai điệu dễ đoán hơn dòng dài.",
          "Lặp lại điệp khúc từng chữ trong mỗi [Chorus] — việc này giữ cùng một đường giai điệu cho nó suốt bản nhạc."
        ]
      },
      melody: {
        tips: [
          "Một nốt cho một âm tiết: một dòng 8 âm tiết cần khoảng 8 nốt.",
          "Bài hát dài bằng các nốt: 8 ô nhịp 4/4 ở 100 BPM khoảng 20 giây.",
          "“Hát với hợp âm từ các nốt” (trong bảng Giai điệu và trong Nốt): bật thì YuE2 lấy cả giai điệu lẫn hợp âm từ các nốt; tắt thì giữ giai điệu của bạn và tự nghĩ ra phần đệm.",
          "Tông hay nhịp độ trong phong cách không có tác dụng: chúng lấy từ các nốt.",
          "Chỉ sửa văn bản ABC bằng tay nếu bạn biết định dạng: mô hình đọc tốt nhất cách bố trí mà ứng dụng viết (bè Vocal và Ins)."
        ]
      }
    },
    scoreGivenNote: "Bài hát được hát theo các nốt trong biểu mẫu, nên lấy mẫu bản nhạc không có tác dụng và không được gửi đi."
  },
  score: {
    chords: {
      sing: "Hát với hợp âm từ các nốt",
      singOnTip: "Hợp âm từ các nốt đi vào phần đệm",
      singOffTip: "YuE2 tự nghĩ ra phần đệm",
      singLockedTip: "Kế hoạch đang được đặt thủ công trong biểu mẫu: Cài đặt, chế độ Thủ công, hàng “Kế hoạch”. Muốn ô này quyết định, hãy đặt lại về Tự động ở đó.",
      backToAuto: "Quay lại Tự động",
      notSungHint: "Lúc này YuE2 sẽ không dùng các hợp âm này mà tự nghĩ ra phần đệm. Ô “Hát với hợp âm từ các nốt” sẽ bật chúng."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Hai ô trong biểu mẫu",
        choice: [
          "<b>“Nghĩ trước giai điệu và hợp âm”</b> — dưới “YuE2 sáng tác”, khi không có nốt. Đã chọn: YuE2 phác trước một giai điệu có hợp âm rồi hát theo — chất lượng tốt hơn, chậm hơn một chút. Bỏ chọn: ra bài hát ngay, YuE2 nghĩ giai điệu trong lúc hát.",
          "<b>“Hát với hợp âm từ các nốt”</b> — khi bài hát được hát theo nốt, của bạn hoặc do YuE2 viết. Ô này nằm trong bảng Giai điệu của biểu mẫu và ở đây, cuối hàng hợp âm; đó là cùng một ô: bỏ chọn ở đây thì trong biểu mẫu cũng được bỏ chọn. Đã chọn: hợp âm từ các nốt đi vào phần đệm. Bỏ chọn: YuE2 hát giai điệu của bạn và tự nghĩ ra phần đệm. Nếu các nốt không có hợp âm, ô này không hiện."
        ],
        expertTitle: "Dành cho người rành: ba kế hoạch giai điệu",
        expertIntro: "Đằng sau các ô là “kế hoạch giai điệu”. Bạn cũng có thể chọn nó thủ công: Cài đặt, chế độ Thủ công, hàng “Kế hoạch”. Mặc định là Tự động, khi đó các ô chọn kế hoạch. Kế hoạch chọn thủ công được ưu tiên: các ô vẫn ở đó nhưng không đổi được cho đến khi bạn đặt hàng này về Tự động. Kế hoạch hiện tại được đánh dấu trong bảng.",
        plans: [
          {
            name: "Không có kế hoạch",
            text: "Tự nghĩ ra giai điệu và phần đệm rồi đi thẳng tới âm thanh.",
            when: "Khi không có nốt và bạn chỉ muốn nghe thử ý tưởng: đó là “Nghĩ trước giai điệu và hợp âm” đã bỏ chọn. Không áp dụng cho nốt — chúng luôn được hát ít nhất theo “Theo một giai điệu”."
          },
          {
            name: "Theo một giai điệu",
            text: "Hát giai điệu của bạn và tự nghĩ ra phần đệm. Các hợp âm của bạn không được dùng.",
            when: "Khi bạn đã vẽ giọng hát và muốn YuE2 tự nghĩ ra phần đệm: đó là “Hát với hợp âm từ các nốt” đã bỏ chọn."
          },
          {
            name: "Giai điệu và hợp âm",
            text: "Lấy cả giai điệu lẫn hợp âm của bạn. Không có nốt thì trước tiên tự viết một giai điệu có hợp âm.",
            when: "Khi bạn đã chọn hợp âm và muốn đúng hòa âm đó: đó là “Hát với hợp âm từ các nốt” đã chọn (hoặc “Nghĩ trước giai điệu và hợp âm” khi không có nốt)."
          }
        ]
      },
      chords: {
        singNote: "YuE2 có dùng hợp âm của bạn hay không do ô “Hát với hợp âm từ các nốt” quyết định — ở cuối hàng hợp âm và trong bảng Giai điệu của biểu mẫu. Khi bỏ chọn, mô hình tự chọn phần đệm, hàng hợp âm mờ đi và hợp âm của bạn chỉ còn là gợi ý cho bạn; bạn vẫn sửa được."
      }
    }
  }
}
