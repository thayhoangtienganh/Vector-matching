# Vector Matching – Math in English (Grade 12 GDNN–GDTX)

Trò chơi ghép cặp tương tác (Matching Game) giúp học viên lớp 12 Trung tâm GDNN–GDTX ôn tập kiến thức **Vectơ bằng tiếng Anh** (trình độ A1–A2), xây dựng bằng **React + TypeScript + Tailwind CSS + SVG**.

## Tính năng nổi bật

- **4 cấp độ học tập tăng dần**:
  - **Level 1 – Vector Vocabulary**: 13 thuật ngữ vectơ tiếng Anh ↔ nghĩa tiếng Việt (ngẫu nhiên tối đa 6 cặp/màn).
  - **Level 2 – Understanding Vectors**: Ghép hình minh họa SVG chính xác toán học ↔ thuật ngữ tiếng Anh, và thuật ngữ ↔ định nghĩa tiếng Anh.
  - **Level 3 – Vector Addition**: Quy tắc 3 điểm (Triangle rule), quy tắc hình bình hành (Parallelogram rule), cộng vectơ không, cộng hai vectơ đối nhau, câu mô tả tiếng Anh ↔ hình vẽ SVG, và tùy chọn **cộng vectơ theo tọa độ** cho giáo viên.
  - **Level 4 – Vector Subtraction**: Quy tắc hiệu hai vectơ, bản chất phép trừ là cộng với vectơ đối ($\vec{a} - \vec{b} = \vec{a} + (-\vec{b})$) cùng hình minh họa trực quan.
- **Tương tác trực quan**: Hỗ trợ cả **bấm chọn ghép cặp** và **kéo thả (Drag & Drop)**, đường nối SVG mượt mà khi ghép đúng, rung đỏ + giải thích ngắn khi ghép sai, không khóa thẻ lỗi, đảm bảo không trùng đáp án trong cùng màn chơi.
- **Hỗ trợ học tiếng Anh**: Giao diện tiếng Anh A1–A2, nút chuyển song ngữ **EN + VI**, nút loa **Listen** phát âm qua Web Speech API, nút **Hint** gợi ý tiếng Việt/Anh.
- **3 chế độ chơi**:
  - **Practice Mode**: Không giới hạn thời gian, thoải mái luyện tập và dùng gợi ý.
  - **Challenge Mode**: Đếm ngược (mặc định 120 giây/màn), tính điểm + sao + pháo giấy.
  - **Classroom Battle**: Chia 2–4 đội tùy chỉnh tên & màu sắc, thi đấu lần lượt, bảng xếp hạng tự động và công bố đội chiến thắng.
- **Teacher Mode (Chế độ giáo viên)**: Thêm/sửa/xóa cặp câu hỏi, trình dựng hình vectơ SVG tùy chỉnh hoặc tải ảnh lên, tùy chọn nội dung ôn tập, chỉnh số cặp/màn (3–6) & thời gian, bật/tắt âm thanh/gợi ý/tiếng Việt, **Import/Export JSON**, và xem lịch sử kết quả (`localStorage`).
- **Màn hình tổng kết**: Hiển thị điểm, số cặp đúng, số lần sai, tỉ lệ chính xác, thời gian, số sao, danh sách nội dung còn nhầm lẫn, nút **Play Again** và **Review Mistakes Only**.
- **Hoạt động 100% offline**, không cần máy chủ hay đăng ký tài khoản, có chế độ **Full Screen** trình chiếu trên lớp.

## Hướng dẫn khởi chạy

### Cách 1: Chạy trực tiếp ngay (không cần cài Node.js)

Mở trực tiếp file `dist/index.html` bằng trình duyệt Chrome, Edge hoặc Safari (hoặc chạy máy chủ cục bộ bằng Python):

```bash
python3 -m http.server 8080 --directory dist
# Sau đó mở http://localhost:8080
```

### Cách 2: Chạy môi trường phát triển (React + Vite)

Yêu cầu cài đặt [Node.js](https://nodejs.org/) (v18 trở lên):

```bash
# 1. Cài đặt thư viện
npm install

# 2. Khởi chạy chế độ phát triển
npm run dev

# 3. Kiểm tra kiểu TypeScript & đóng gói bản production
npm run typecheck
npm run build
```

### Cách 3: Triển khai thành Web hoàn chỉnh có lưu Database lượt chơi

Ứng dụng đi kèm máy chủ web **Express** (`server/index.mjs`) + **Database 2 chế độ tự động** (`server/db.mjs`):
- **Mặc định (SQLite)**: Tự động tạo cơ sở dữ liệu thật tại `server/data/vector_matching.sqlite` ngay khi chạy, lưu mọi lượt chơi của tất cả người chơi (tên người chơi, chế độ, cấp độ, điểm, số cặp đúng/sai, tỉ lệ chính xác, thời gian, số sao, đội thắng).
- **Cloud PostgreSQL (Supabase / Neon / Render Postgres)**: Chỉ cần thiết lập biến môi trường `DATABASE_URL` (xem `.env.example` và `supabase/schema.sql`) là máy chủ tự chuyển sang PostgreSQL mà không cần sửa mã nguồn.

#### Chạy Web + Database cục bộ (hoặc mạng LAN lớp học)

```bash
npm install
npm run build
npm start
# Truy cập http://localhost:3001 (hoặc http://<IP-may-giao-vien>:3001 trên điện thoại/máy tính bảng cùng Wi-Fi)
```

#### Triển khai lên Internet (Render / Railway / Docker)

1. **Render.com (khuyên dùng – miễn phí)**:
   - Đẩy thư mục dự án lên GitHub.
   - Tạo **Web Service** mới trên [Render](https://render.com) kết nối repo (file `render.yaml` đã cấu hình sẵn `Build: npm install && npm run build`, `Start: npm start`).
   - (Khuyên dùng để lưu dữ liệu vĩnh viễn trên cloud) Tạo database miễn phí trên **Neon** hoặc **Supabase**, rồi dán chuỗi kết nối vào biến môi trường `DATABASE_URL` trên Render.
2. **Docker / VPS**:
   ```bash
   docker build -t vector-matching .
   docker run -p 3001:3001 -v vector_data:/app/server/data vector-matching
   ```

#### API Database tích hợp

- `GET /api/health` — Kiểm tra trạng thái máy chủ và loại database (`sqlite` / `postgres`).
- `GET /api/plays` — Lấy danh sách lịch sử lượt chơi của mọi người chơi (hiển thị trực tiếp trong **Teacher Mode → Score History**).
- `POST /api/plays` — Lưu kết quả lượt chơi mới vào database.
- `GET /api/stats` — Thống kê tổng lượt chơi, số người chơi, độ chính xác trung bình, điểm cao nhất.
- `DELETE /api/plays` — Xóa toàn bộ lịch sử (khi giáo viên chọn *Clear History*).

