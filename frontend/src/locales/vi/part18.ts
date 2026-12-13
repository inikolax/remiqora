// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "Bản đầu tiên sau khi khởi động mất nhiều thời gian hơn.",
    "startsLineOther": "{other} sẽ dừng; bản đầu tiên mất nhiều thời gian hơn."
  },
  "sa3Gen": {
    "lengthByRef": "theo bản nhạc",
    "descLabel": "Mô tả",
    "englishBest": "Tiếng Anh cho kết quả tốt nhất",
    "negativeHide": "Ẩn ô Điều cần tránh",
    "negativeOff": "Hiện chưa có tác dụng: chỉ hoạt động khi Độ bám sát mô tả trong Cài đặt khác 1.",
    "tuningTitle": "Tinh chỉnh kỹ",
    "qualityHint": "Số bước vẽ: càng nhiều, mỗi bản càng lâu.",
    "ref": {
      "pill": "Tham chiếu",
      "pillNone": "không có",
      "pillEmpty": "chưa chọn"
    }
  },
  "aceGen": {
    "modeOwn": "Lời riêng",
    "modelNote": "Turbo chạy 8 bước. Các mô hình khác mất nhiều thời gian hơn; tách hoặc thêm một phần không dùng được trên tất cả, và các tác vụ mô hình không làm được sẽ bị làm mờ trong mục Tham chiếu.",
    "noLmBaseNote": "Base và SFT dựa vào mô hình đó để có giọng hát sạch: ở chế độ này giọng có thể nghe nhiễu và xa. Để có giọng hát, chuyển sang Lời riêng rồi viết lời, hoặc chọn Turbo.",
    "refPill": "Tham chiếu",
    "refPillNone": "không có",
    "lengthOwn": "Hiện đang dùng độ dài riêng: {v}. Đặt bằng thanh trượt trong Cài đặt, mục Thủ công.",
    "tuningTitle": "Tinh chỉnh kỹ",
    "help": {
      "style": {
        "tips": [
          "Tối ưu là 5–9 thẻ: ít hơn thì mô hình tự điền chỗ trống, kết quả khó đoán hơn; nhiều hơn thì các thẻ bắt đầu xung đột nhau.",
          "Đặt thể loại và tâm trạng lên đầu — chúng định hình tính cách chung của bản nhạc nhiều hơn các thẻ còn lại.",
          "Đừng trộn các thẻ mâu thuẫn trong cùng một nhóm (ví dụ “aggressive” và “dreamy” cùng lúc) — mô hình hoặc bỏ qua một thẻ, hoặc kết quả sẽ lộn xộn.",
          "Nên viết thẻ bằng tiếng Anh — dữ liệu huấn luyện chủ yếu là tiếng Anh, nên độ chính xác cao hơn, kể cả khi lời bài hát bằng tiếng Việt.",
          "Nhịp độ đặt trong Cài đặt (ở Đơn giản, hoặc là số chính xác ở Thủ công) đáng tin hơn thẻ văn bản như \"120 bpm\" trong phong cách: hãy dùng khi nhịp độ quan trọng."
        ]
      },
      "remix": {
        "unavailable": "Các kịch bản khả dụng phụ thuộc vào mô hình đã chọn — các tùy chọn không được hỗ trợ trong biểu mẫu bị làm mờ. Hãy thử mô hình khác (bằng nút Mô hình ở cuối biểu mẫu hoặc trong Cài đặt) nếu bạn cần một kịch bản cụ thể. Tải tệp tham chiếu lên ở định dạng mà mô hình có thể tách âm thanh (wav/mp3/flac) — tệp rất dài (vài phút) có thể làm tăng đáng kể thời gian xử lý."
      },
      "advanced": {
        "rows": [
          {
            "param": "Đơn giản và Thủ công",
            "what": "Đơn giản có vài lựa chọn dễ hiểu: số bước giải mã (không có ở Turbo), độ dài, nhịp độ (chậm 80, vừa 110, nhanh 140), điệu thức (trưởng hoặc thứ) và định dạng. Thủ công có mọi tham số theo nhóm, và bảng điều khiển hiện tất cả cùng lúc."
          },
          {
            "param": "Định dạng",
            "what": "Định dạng tệp đầu ra. mp3 gọn hơn và đủ để nghe; wav và flac không suy hao nhưng lớn hơn 5–10 lần."
          },
          {
            "param": "Nhịp độ, tông, nhịp",
            "what": "Các tham số âm nhạc tường minh. Để tự động, mô hình lấy chúng từ văn bản phong cách; chỉ đặt bằng tay khi cần độ chính xác (chẳng hạn để trộn với các bản nhạc khác). Nhịp là 2/4, 3/4, 4/4 hoặc 6/8. Với mô tả, mô hình tự chọn chúng: nhịp độ hay tông đặt ở đây được gửi tới nó như một mong muốn, còn nhịp thì để mô hình quyết."
          },
          {
            "param": "Ngôn ngữ giọng hát",
            "what": "Ngôn ngữ mà giọng hát được hát. Ở chế độ tự động, nó được lấy từ lời bài hát, có thể sai với lời ngắn hoặc mơ hồ: hãy đặt nếu giọng hát ra sai ngôn ngữ. Ngôn ngữ chọn bằng tay được giữ nguyên, mô hình ngôn ngữ không thay nó."
          },
          {
            "param": "Số bước giải mã",
            "what": "Số bước khuếch tán. Nhiều hơn có thể cho âm thanh sạch hơn nhưng tạo chậm hơn; quá một mức nào đó thì độ cải thiện hầu như không nghe ra. Turbo nhận 1 đến 8 (mặc định 8), mô hình SFT 50, mô hình base 32. Ở Đơn giản, Thêm sẽ gấp đôi số thông thường."
          },
          {
            "param": "Độ bám sát phong cách",
            "what": "Thang dẫn hướng: mô hình làm theo mô tả của bạn nghiêm ngặt đến đâu. Cao hơn thì theo thẻ phong cách chính xác hơn, nhưng giá trị rất cao làm âm thanh gắt và đầy tạp âm; thấp hơn thì tự nhiên hơn nhưng khó đoán hơn. Turbo không dùng nó. Mặc định là 7, khoảng hợp lý thường từ 3 đến 12."
          },
          {
            "param": "Seed",
            "what": "Hàng đầu tiên của Cài đặt. Khi nhấn xúc xắc, mỗi bản nhận một seed ngẫu nhiên mới. Một con số với các cài đặt khác giữ nguyên gần như lặp lại kết quả: tiện để đổi một thẻ phong cách và so sánh."
          },
          {
            "param": "Mô hình",
            "what": "Turbo nhanh hơn nhưng đánh đổi chút chất lượng và không làm được mọi tác vụ trong Tham chiếu; base và SFT chậm hơn nhưng chính xác và linh hoạt hơn. Mô hình được chọn bằng nút Mô hình ở cuối biểu mẫu hoặc trong Thủ công."
          },
          {
            "param": "LoRA",
            "what": "Một phần bổ sung đã tinh chỉnh đặt lên trên mô hình, chẳng hạn cho một âm sắc giọng hát hay một thể loại phụ cụ thể. Cường độ của nó (0 đến 1) quyết định mức ảnh hưởng đến kết quả: 1 là hiệu ứng đầy đủ như tác giả adapter dự định, thấp hơn thì hòa vào nhẹ nhàng hơn. Adapter được thêm ở LoRA của tôi trong Thủ công, bằng tên và thư mục."
          }
        ]
      }
    }
  }
}
