import { EmailJobType } from "@/generated/prisma/client";

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

const ROUND2_POSTER_CANVA_TEMPLATE_URL =
  "https://www.canva.com/design/DAG9EbWlm14/xmgHfivkBAi5znRonvNQag/edit";

const ROUND2_IMPORTANT_NOTES_TEXT = `MỐC THỜI GIAN & LƯU Ý QUAN TRỌNG VÒNG 2:
- Hạn nộp: 06/12/2026 (hoàn thiện hồ sơ đội thi và nộp tệp Standee Poster .PDF trên website).
- Quy cách Poster (bắt buộc): Bắt buộc giữ nguyên kích thước (0,8x1,8m) và bố cục (form) của poster mẫu, chỉ trình bày trong 01 poster duy nhất, sử dụng hình ảnh chất lượng cao để đảm bảo in ấn đẹp mắt.
- Ngày triển lãm Poster & Chung kết Vòng 2: 15/12/2026 (xét giải thưởng Vòng 2 và đề xuất hỗ trợ kinh phí phát triển sản phẩm Vòng 3 từ 10.000.000 – 150.000.000 VNĐ).
- Nhóm chuẩn bị bài thuyết trình về nguyên lý hoạt động, tính khả thi, kế hoạch triển khai & dự toán kinh phí (khuyến khích mang theo bản mẫu prototype hoặc demo nếu có).`;

const ROUND2_IMPORTANT_NOTES_HTML = `
        <div class="reason-box" style="font-style: normal; color: #7c2d12; background: #fefce8; border-left-color: #eab308;">
          <strong style="display: block; margin-bottom: 6px; color: #854d0e;">📅 Mốc thời gian &amp; Lưu ý quan trọng Vòng 2:</strong>
          <ul style="margin: 0; padding-left: 18px; font-size: 13.5px; line-height: 1.65;">
            <li><strong>Hạn nộp: 06/12/2026</strong> (hoàn thiện hồ sơ đội thi và nộp tệp Standee Poster <code>.PDF</code> trên website).</li>
            <li><strong>Quy cách Poster (bắt buộc):</strong> <strong>Bắt buộc giữ nguyên kích thước (0,8x1,8m), bố cục (form) của poster mẫu</strong>, chỉ trình bày trong <strong>01 poster duy nhất</strong>, sử dụng hình ảnh chất lượng cao để đảm bảo in ấn đẹp mắt.</li>
            <li><strong>Ngày triển lãm Poster &amp; Chung kết Vòng 2:</strong> <strong>15/12/2026</strong> — BGK chấm giải thưởng Vòng 2 và xét đề xuất hỗ trợ kinh phí phát triển sản phẩm Vòng 3 (từ 10 – 150 triệu VNĐ).</li>
            <li>Chuẩn bị bài thuyết trình về nguyên lý hoạt động, tính khả thi, kế hoạch triển khai &amp; dự toán kinh phí (khuyến khích mang theo prototype/demo nếu có).</li>
          </ul>
        </div>`;

function baseHtmlLayout(title: string, contentHtml: string): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; color: #1f2937; margin: 0; padding: 24px; line-height: 1.6; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e5e7eb; }
    .header { background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 0.5px; }
    .header p { margin: 6px 0 0; font-size: 13px; color: #cbd5e1; }
    .body { padding: 32px 24px; }
    .greeting { font-size: 16px; font-weight: 600; margin-bottom: 16px; color: #111827; }
    .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; }
    .info-label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
    .info-value { font-size: 16px; color: #ea580c; font-weight: 700; margin-top: 4px; }
    .reason-box { background: #fff7ed; border-left: 4px solid #ea580c; padding: 14px 16px; border-radius: 4px; margin: 16px 0; font-style: italic; color: #9a3412; }
    .btn-container { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; background-color: #ea580c; color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-size: 15px; margin: 4px 6px; }
    .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; }
    .footer a { color: #2563eb; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>TRƯỜNG ĐẠI HỌC CÔNG NGHỆ GIAO THÔNG VẬN TẢI</h1>
      <p>Cuộc thi Thử thách sáng tạo 4.0 — UTT Innovation Contest</p>
    </div>
    <div class="body">
      ${contentHtml}
    </div>
    <div class="footer">
      <p>Email này được gửi tự động từ hệ thống Cổng thông tin Cuộc thi Sáng tạo UTT.</p>
      <p>Ban tổ chức: Trung tâm Công nghệ BIM & AI — Email hỗ trợ: <a href="mailto:i4t@utt.edu.vn">i4t@utt.edu.vn</a></p>
    </div>
  </div>
</body>
</html>`;
}

export function renderEmail(
  type: EmailJobType,
  payload: Record<string, unknown>,
): RenderedEmail {
  switch (type) {
    case EmailJobType.VERIFY_EMAIL: {
      const submitterName = String(payload.submitterName || "Thí sinh");
      const refCode = String(payload.referenceCode || "N/A");
      const ideaTitle = String(payload.ideaTitle || "Ý tưởng dự thi");
      const verificationUrl = String(payload.verificationUrl || "");

      const subject = `[UTT - Sáng tạo 4.0] Xác thực email đăng ký ý tưởng: ${refCode}`;

      const text = `Kính gửi ${submitterName},

Cảm ơn bạn đã gửi ý tưởng tham gia Cuộc thi "Thử thách sáng tạo 4.0" của Trường Đại học Công nghệ GTVT.

Thông tin hồ sơ:
- Mã hồ sơ: ${refCode}
- Tên ý tưởng: ${ideaTitle}

Để ý tưởng của bạn chính thức được đưa vào danh sách xét duyệt của Ban tổ chức, vui lòng truy cập đường dẫn sau để xác thực quyền sở hữu email:
${verificationUrl}

(Đường dẫn xác thực có hiệu lực trong vòng 24 giờ).

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo 4.0 UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${submitterName},</div>
        <p>Cảm ơn bạn đã nộp hồ sơ tham gia cuộc thi <strong>"Thử thách sáng tạo 4.0"</strong> tại Trường Đại học Công nghệ Giao thông vận tải.</p>
        
        <div class="info-box">
          <div class="info-label">Mã hồ sơ ý tưởng</div>
          <div class="info-value">${refCode}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Tên ý tưởng:</strong> ${ideaTitle}</p>
        </div>

        <p>Để hoàn tất thủ tục và đưa ý tưởng vào quy trình xét duyệt chính thức của Ban giám khảo, vui lòng nhấn vào nút xác nhận bên dưới:</p>

        <div class="btn-container">
          <a href="${verificationUrl}" class="btn" target="_blank">Xác thực địa chỉ email ngay</a>
        </div>

        <p style="font-size: 13px; color: #64748b;"><em>* Liên kết này có thời hạn sử dụng trong 24 giờ. Nếu bạn không thực hiện đăng ký ý tưởng này, vui lòng bỏ qua email.</em></p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.LOOKUP_LINK: {
      const submitterName = String(payload.submitterName || "Thí sinh");
      const lookupUrl = String(payload.lookupUrl || "");
      const refCode = payload.referenceCode ? String(payload.referenceCode) : null;

      const subject = `[UTT - Sáng tạo 4.0] Liên kết tra cứu hồ sơ ý tưởng`;

      const text = `Kính gửi ${submitterName},

Chúng tôi gửi lại bạn liên kết tra cứu hồ sơ ý tưởng cá nhân tại Cuộc thi "Thử thách sáng tạo 4.0" — UTT.

Đường dẫn tra cứu vĩnh viễn của bạn:
${lookupUrl}

${refCode ? `Hồ sơ vừa cập nhật: ${refCode}\n` : ""}
Bạn có thể sử dụng liên kết trên bất cứ lúc nào để theo dõi tiến độ xét duyệt và kết quả của các ý tưởng đã nộp.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo 4.0 UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${submitterName},</div>
        <p>Theo yêu cầu của bạn, hệ thống gửi liên kết tra cứu hồ sơ trực tuyến dành riêng cho địa chỉ email của bạn tại Cuộc thi <strong>"Thử thách sáng tạo 4.0"</strong>.</p>
        
        ${
          refCode
            ? `
        <div class="info-box">
          <div class="info-label">Hồ sơ gần nhất</div>
          <div class="info-value">${refCode}</div>
        </div>
        `
            : ""
        }

        <p>Liên kết tra cứu này là <strong>duy nhất và vĩnh viễn</strong> cho email của bạn. Mọi ý tưởng bạn đã đăng ký đều được tổng hợp đầy đủ tại trang này:</p>

        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Truy cập Trang tra cứu hồ sơ</a>
        </div>

        <p style="font-size: 13px; color: #64748b;"><em>* Vui lòng lưu lại email này để tiện theo dõi tiến độ đánh giá từ Hội đồng giám khảo.</em></p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.IDEA_APPROVED: {
      const submitterName = String(payload.submitterName || "Thí sinh");
      const refCode = String(payload.referenceCode || "N/A");
      const title = String(payload.title || "Ý tưởng dự thi");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : null;
      const exampleFileName = `${refCode && refCode !== "N/A" ? refCode : "TTST-02-XX"}.pdf`;

      const subject = `[UTT - Sáng tạo 4.0] Chúc mừng! Ý tưởng "${refCode}" vào Vòng 2 — Hướng dẫn hồ sơ & mẫu Standee Poster`;

      const text = `Kính gửi ${submitterName},

CHÚC MỪNG BẠN VÀ NHÓM TÁC GIẢ!
Ban tổ chức Cuộc thi "Thử thách Sáng tạo 4.0 — Mùa 2" trân trọng thông báo:
Ý tưởng của bạn "${title}" (Mã hồ sơ: ${refCode}) ĐÃ ĐƯỢC HỘI ĐỒNG CHUYÊN MÔN PHÊ DUYỆT vượt qua Vòng 1, chính thức bước vào VÒNG 2: Thuyết trình & Xét hỗ trợ kinh phí phát triển ý tưởng!

Để hoàn tất thủ tục tham dự Vòng 2, nhóm tác giả vui lòng thực hiện theo 03 bước sau:

BƯỚC 1 — HOÀN THIỆN HỒ SƠ ĐỘI THI VÒNG 2 TRÊN WEBSITE:
1. Truy cập Trang quản lý hồ sơ${lookupUrl ? ` tại: ${lookupUrl}` : " của đội"}.
2. Kê khai đầy đủ danh sách Thành viên tham gia và Giảng viên hướng dẫn, sau đó bấm "Gửi hồ sơ cho Ban tổ chức" để BTC xét duyệt và mở cổng nộp Poster.
3. (Tùy chọn) Nếu nhóm chưa đủ người, bạn có thể đăng tin tuyển thêm đồng đội lên Hội chợ ý tưởng ngay trong trang quản lý hồ sơ.

BƯỚC 2 — THIẾT KẾ STANDEE POSTER VÒNG 2 (KÍCH THƯỚC 0,8 x 1,8m) THEO MẪU CANVA CỦA BTC:
- Đường dẫn mẫu Standee Poster (Canva): ${ROUND2_POSTER_CANVA_TEMPLATE_URL}
- Mở link Canva trên -> chọn Tệp (File) -> Tạo bản sao (Make a copy) về tài khoản Canva cá nhân để chỉnh sửa (tuyệt đối không sửa trực tiếp vào file mẫu gốc; giữ nguyên logo và bộ nhận diện cuộc thi).
- Bắt buộc giữ nguyên kích thước (0,8 x 1,8m), bố cục (form) của poster mẫu, chỉ trình bày trong 01 poster duy nhất, sử dụng hình ảnh chất lượng cao để đảm bảo in ấn đẹp mắt.
- Trình bày đầy đủ: Tên đề tài, Mã hồ sơ (${refCode}), thông tin nhóm tác giả, đặt vấn đề, giải pháp công nghệ, tính mới & kết quả dự kiến.
- Xuất tệp định dạng PDF Print (.PDF, dung lượng tối đa 150 MB).

BƯỚC 3 — NỘP FILE STANDEE POSTER TRỰC TIẾP TRÊN WEBSITE:
- Sau khi hồ sơ đội thi được BTC duyệt, vào lại Trang quản lý hồ sơ -> mục "Nộp Poster dự thi Vòng 2" -> tải tệp .PDF lên.
- Hệ thống sẽ tự động chuẩn hóa tên tệp theo đúng mã đề tài (${exampleFileName}) và ghi nhận trạng thái Đã nộp Poster ngay lập tức.

${ROUND2_IMPORTANT_NOTES_TEXT}
${lookupUrl ? `\nHoàn thiện hồ sơ & nộp Poster ngay tại:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo 4.0 UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${submitterName},</div>
        <p style="color: #16a34a; font-weight: 700; font-size: 17px; margin: 0 0 12px;">🎉 CHÚC MỪNG BẠN VÀ NHÓM TÁC GIẢ!</p>
        <p>Ban tổ chức Cuộc thi <strong>&ldquo;Thử thách Sáng tạo 4.0 — Mùa 2&rdquo;</strong> trân trọng thông báo ý tưởng của nhóm đã được Hội đồng chuyên môn <strong>PHÊ DUYỆT</strong> vượt qua Vòng 1, chính thức bước vào <strong>Vòng 2: Thuyết trình &amp; Xét hỗ trợ kinh phí phát triển ý tưởng</strong>.</p>

        <div class="info-box" style="border-left: 4px solid #16a34a;">
          <div class="info-label">Mã hồ sơ được phê duyệt vào Vòng 2</div>
          <div class="info-value" style="color: #16a34a;">${refCode}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Tên ý tưởng / đề tài:</strong> ${title}</p>
        </div>

        <div class="info-box" style="background: #fff7ed; border: 1px solid #fed7aa; border-left: 4px solid #ea580c;">
          <div style="font-size: 13px; font-weight: 700; color: #c2410c; text-transform: uppercase; margin-bottom: 8px;">
            📌 Bước 1: Hoàn thiện hồ sơ đội thi Vòng 2 trên website
          </div>
          <ol style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.65;">
            <li>Truy cập <strong>Trang quản lý hồ sơ</strong> bằng nút màu cam bên dưới.</li>
            <li>Kê khai đầy đủ danh sách <strong>Thành viên tham gia &amp; Giảng viên hướng dẫn</strong>, sau đó nhấn <strong>&ldquo;Gửi hồ sơ cho Ban tổ chức&rdquo;</strong> để BTC kiểm duyệt và mở cổng nộp Poster.</li>
            <li><em>(Tùy chọn)</em> Nếu nhóm chưa đủ thành viên, bạn có thể đăng tin tìm thêm đồng đội trên <strong>Hội chợ ý tưởng</strong> ngay tại trang này.</li>
          </ol>
        </div>

        <div class="info-box" style="background: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7;">
          <div style="font-size: 13px; font-weight: 700; color: #0369a1; text-transform: uppercase; margin-bottom: 8px;">
            🎨 Bước 2: Thiết kế Standee Poster Vòng 2 (Kích thước 0,8 x 1,8m) theo mẫu Canva của BTC
          </div>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.65;">
            <li>Mở mẫu Standee Poster trên Canva bằng nút màu xanh bên dưới, vào <strong>Tệp (File) &rarr; Tạo bản sao (Make a copy)</strong> về tài khoản cá nhân để chỉnh sửa <em>(không chỉnh sửa trực tiếp trên file mẫu gốc; giữ nguyên logo &amp; bộ nhận diện cuộc thi)</em>.</li>
            <li><strong>Bắt buộc giữ nguyên kích thước (<code>0,8 x 1,8m</code>), bố cục (form) của poster mẫu, chỉ trình bày trong <code>01</code> poster duy nhất, sử dụng hình ảnh chất lượng cao để đảm bảo in ấn đẹp mắt.</strong></li>
            <li>Trình bày rõ ràng: <strong>Tên đề tài, Mã hồ sơ (<code>${refCode}</code>), thông tin nhóm tác giả</strong>, vấn đề thực tiễn, giải pháp công nghệ, tính mới và kết quả dự kiến.</li>
            <li>Xuất tệp định dạng <strong>PDF Print (<code>.PDF</code>)</strong>, dung lượng tối đa <strong>150 MB</strong>.</li>
          </ul>
        </div>

        <div class="info-box" style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #1e3a8a;">
          <div style="font-size: 13px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; margin-bottom: 8px;">
            📤 Bước 3: Nộp file Standee Poster trực tiếp trên website
          </div>
          <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.65;">
            Sau khi hồ sơ đội thi được BTC duyệt, vào lại <strong>Trang quản lý hồ sơ &rarr; mục Nộp Poster dự thi Vòng 2</strong> và tải tệp <code>.PDF</code> lên. Hệ thống sẽ tự động chuẩn hóa tên tệp thành <code style="color: #c2410c; font-weight: 700;">${exampleFileName}</code> và ghi nhận trạng thái <strong>Đã nộp Poster</strong> ngay lập tức.
          </p>
        </div>

        ${ROUND2_IMPORTANT_NOTES_HTML}

        <div class="btn-container">
          ${lookupUrl ? `<a href="${lookupUrl}" class="btn" style="background-color: #ea580c;" target="_blank">Hoàn thiện hồ sơ &amp; Nộp Poster</a>` : ""}
          <a href="${ROUND2_POSTER_CANVA_TEMPLATE_URL}" class="btn" style="background-color: #0284c7;" target="_blank">Mở mẫu Standee Poster (Canva)</a>
        </div>
        <p style="font-size: 13px; color: #64748b; text-align: center;"><em>* Vui lòng lưu giữ email này để truy cập và quản lý hồ sơ đề tài của nhóm trong suốt cuộc thi.</em></p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.IDEA_REJECTED: {
      const submitterName = String(payload.submitterName || "Thí sinh");
      const refCode = String(payload.referenceCode || "N/A");
      const title = String(payload.title || "Ý tưởng dự thi");
      const reason = String(payload.reason || "Hồ sơ chưa phù hợp với tiêu chí cuộc thi đợt này.");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : null;

      const subject = `[UTT - Sáng tạo 4.0] Thông báo kết quả xét duyệt ý tưởng "${refCode}"`;

      const text = `Kính gửi ${submitterName},

Cảm ơn bạn đã quan tâm và gửi ý tưởng "${title}" (Mã hồ sơ: ${refCode}) tham gia Cuộc thi "Thử thách sáng tạo 4.0".

Sau khi xem xét kỹ lưỡng, Hội đồng đánh giá rất tiếc phải thông báo ý tưởng chưa thể tiếp tục đi tiếp trong đợt xét duyệt này.

Lý do từ Ban giám khảo:
${reason}

Ban tổ chức trân trọng tinh thần đổi mới sáng tạo của bạn và hy vọng tiếp tục nhận được các giải pháp sáng tạo khác của bạn trong các đợt phát động tiếp theo!
${lookupUrl ? `\nBạn có thể tra cứu lại danh sách hồ sơ của mình tại:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo 4.0 UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${submitterName},</div>
        <p>Cảm ơn bạn đã nhiệt tình đóng góp ý tưởng tham gia Cuộc thi <strong>"Thử thách sáng tạo 4.0"</strong> tại Trường Đại học Công nghệ GTVT.</p>
        
        <div class="info-box">
          <div class="info-label">Mã hồ sơ</div>
          <div class="info-value" style="color: #64748b;">${refCode}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Tên ý tưởng:</strong> ${title}</p>
        </div>

        <p>Sau khi tổng hợp ý kiến từ Hội đồng chuyên môn, Ban tổ chức rất tiếc thông báo ý tưởng chưa phù hợp để đi tiếp vào các vòng sau.</p>

        <div class="reason-box">
          <strong>Nhận xét từ Hội đồng thẩm định:</strong><br/>
          ${reason}
        </div>

        <p>Ban tổ chức đánh giá cao tinh thần sáng tạo của bạn và mong bạn tiếp tục phát triển ý tưởng để tham gia vào các cơ hội tiếp theo!</p>
        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Xem hồ sơ ý tưởng</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.IDEA_REVISION_REQUESTED: {
      const submitterName = String(payload.submitterName || "Thí sinh");
      const refCode = String(payload.referenceCode || "N/A");
      const title = String(payload.title || "Ý tưởng dự thi");
      const reason = String(payload.reason || "Cần bổ sung thêm thông tin chi tiết.");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : null;

      const subject = `[UTT - Sáng tạo 4.0] Yêu cầu bổ sung / chỉnh sửa hồ sơ "${refCode}"`;

      const text = `Kính gửi ${submitterName},

Hội đồng chuyên môn đã xem xét ý tưởng "${title}" (Mã hồ sơ: ${refCode}) và nhận thấy ý tưởng có tiềm năng tốt, tuy nhiên cần bạn bổ sung hoặc làm rõ một số nội dung sau:

Nội dung yêu cầu chỉnh sửa / bổ sung:
${reason}

Vui lòng truy cập trang quản lý hồ sơ theo đường dẫn bên dưới, nhấn nút "Chỉnh sửa & Gửi lại" để cập nhật trực tiếp nội dung và nộp lại cho Ban tổ chức xét duyệt:
${lookupUrl ? `\n${lookupUrl}\n` : ""}
Nếu cần giải đáp thêm, bạn có thể liên hệ Ban tổ chức qua email i4t@utt.edu.vn.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo 4.0 UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${submitterName},</div>
        <p>Hội đồng chuyên môn Cuộc thi <strong>"Thử thách sáng tạo 4.0"</strong> đã thẩm định hồ sơ ý tưởng của bạn.</p>
        
        <div class="info-box" style="border-left: 4px solid #ea580c;">
          <div class="info-label">Mã hồ sơ</div>
          <div class="info-value">${refCode}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Tên ý tưởng:</strong> ${title}</p>
        </div>

        <p>Ý tưởng của bạn được đánh giá cao về tính khả thi, tuy nhiên để đạt chuẩn xét duyệt bước tiếp theo, Ban tổ chức cần bạn bổ sung một số điểm:</p>

        <div class="reason-box">
          <strong>Yêu cầu chỉnh sửa / bổ sung từ Ban giám khảo:</strong><br/>
          ${reason}
        </div>

        <p>Vui lòng nhấn vào nút bên dưới để truy cập trang quản lý hồ sơ, bấm nút <strong>"Chỉnh sửa &amp; Gửi lại"</strong> để cập nhật trực tiếp nội dung theo góp ý và gửi lại cho Ban tổ chức xét duyệt:</p>
        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Chỉnh sửa &amp; Gửi lại hồ sơ</a>
        </div>
        `
            : ""
        }
        <p style="font-size: 13px; color: #64748b;"><em>* Nếu có thắc mắc cần hỗ trợ thêm, vui lòng liên hệ Ban tổ chức qua hòm thư <a href="mailto:i4t@utt.edu.vn">i4t@utt.edu.vn</a>.</em></p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.EDIT_REQUEST_REJECTED: {
      const leaderName = String(payload.leaderName || payload.submitterName || "Trưởng nhóm");
      const title = String(payload.title || payload.ideaTitle || "Đề tài");
      const refCode = String(payload.referenceCode || "");
      const reason = String(payload.reason || "Yêu cầu chỉnh sửa chưa đáp ứng quy chế cuộc thi.");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Thông báo từ chối yêu cầu chỉnh sửa hồ sơ đề tài "${title}"`;
      const text = `Kính gửi ${leaderName},

Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT đã xem xét yêu cầu chỉnh sửa hồ sơ đề tài "${title}" (${refCode}).

Rất tiếc, yêu cầu xin chỉnh sửa của bạn chưa được phê duyệt với lý do sau:
"${reason}"

Bạn có thể theo dõi chi tiết trạng thái hồ sơ tại liên kết tra cứu cố định:
${lookupUrl}

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT đã xem xét yêu cầu chỉnh sửa hồ sơ đề tài của bạn:</p>

        <div class="info-box">
          <div class="info-label">Mã đề tài & Tên đề tài</div>
          <div class="info-value">${refCode ? `[${refCode}] ` : ""}${title}</div>
        </div>

        <div class="reason-box" style="border-left-color: #dc2626; background-color: #fef2f2; color: #991b1b;">
          <strong>Lý do từ chối yêu cầu chỉnh sửa:</strong><br/>
          ${reason}
        </div>

        <p>Hồ sơ đề tài của bạn hiện vẫn giữ nguyên trạng thái hoàn tất trước đó. Nếu cần trao đổi thêm, vui lòng liên hệ Ban tổ chức qua email <a href="mailto:i4t@utt.edu.vn">i4t@utt.edu.vn</a>.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Xem chi tiết trên Trang Tra cứu</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.EDIT_REQUEST_APPROVED: {
      const leaderName = String(payload.leaderName || payload.submitterName || "Trưởng nhóm");
      const title = String(payload.title || payload.ideaTitle || "Đề tài");
      const refCode = String(payload.referenceCode || "");
      const allowedFields = Array.isArray(payload.allowedFields)
        ? payload.allowedFields.join(", ")
        : String(payload.allowedFields || "Các trường đã yêu cầu");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Chấp thuận yêu cầu chỉnh sửa hồ sơ đề tài "${title}"`;
      const text = `Kính gửi ${leaderName},

Yêu cầu xin chỉnh sửa hồ sơ đề tài "${title}" (${refCode}) của bạn đã được Ban tổ chức phê duyệt.

Các trường thông tin được phép chỉnh sửa:
${allowedFields}

Vui lòng truy cập trang tra cứu để cập nhật thông tin và gửi lại hồ sơ:
${lookupUrl}

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Ban tổ chức thông báo yêu cầu xin chỉnh sửa hồ sơ đề tài của bạn đã được phê duyệt:</p>

        <div class="info-box">
          <div class="info-label">Đề tài</div>
          <div class="info-value">${refCode ? `[${refCode}] ` : ""}${title}</div>
        </div>

        <div class="reason-box" style="border-left-color: #16a34a; background-color: #f0fdf4; color: #166534;">
          <strong>Các trường thông tin được phép cập nhật:</strong><br/>
          ${allowedFields}
        </div>

        <p>Vui lòng đăng nhập trang tra cứu để chỉnh sửa các thông tin đã được cho phép và gửi lại hồ sơ cho Ban tổ chức xét duyệt lại.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" style="background-color: #16a34a;" target="_blank">Cập nhật hồ sơ ngay</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.PROFILE_REVISION_REQUESTED: {
      const leaderName = String(payload.leaderName || payload.submitterName || "Trưởng nhóm");
      const title = String(payload.title || payload.ideaTitle || "Đề tài");
      const refCode = String(payload.referenceCode || "");
      const reason = String(payload.reason || "Vui lòng kiểm tra và bổ sung thông tin thành viên.");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Yêu cầu bổ sung hồ sơ đề tài "${title}"`;
      const text = `Kính gửi ${leaderName},

Hồ sơ đề tài "${title}" (${refCode}) của nhóm bạn cần được bổ sung/chỉnh sửa theo ý kiến của Ban tổ chức:

"${reason}"

Vui lòng truy cập trang tra cứu để cập nhật thông tin và gửi lại hồ sơ:
${lookupUrl}

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Ban tổ chức đã kiểm tra hồ sơ đề tài của nhóm bạn và yêu cầu bổ sung/chỉnh sửa một số thông tin:</p>

        <div class="info-box">
          <div class="info-label">Đề tài</div>
          <div class="info-value">${refCode ? `[${refCode}] ` : ""}${title}</div>
        </div>

        <div class="reason-box">
          <strong>Yêu cầu bổ sung từ Ban tổ chức:</strong><br/>
          ${reason}
        </div>

        <p>Vui lòng truy cập trang tra cứu để điều chỉnh thông tin thành viên và gửi lại hồ sơ trong thời gian sớm nhất.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Bổ sung hồ sơ đề tài</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.PROFILE_COMPLETED: {
      const leaderName = String(payload.leaderName || payload.submitterName || "Trưởng nhóm");
      const title = String(payload.title || payload.ideaTitle || "Đề tài");
      const refCode = String(payload.referenceCode || "");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";
      const exampleFileName = `${refCode || "TTST-02-XX"}.pdf`;

      const subject = `[UTT - Sáng tạo 4.0] Đã duyệt hồ sơ đội Vòng 2 "${refCode}" — Hướng dẫn nộp Poster`;
      const text = `Kính gửi ${leaderName},

Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT trân trọng thông báo:
Hồ sơ đội thi Vòng 2 của đề tài "${title}" (${refCode}) đã được Ban tổ chức kiểm tra và PHÊ DUYỆT HOÀN TẤT.

HƯỚNG DẪN THIẾT KẾ & NỘP POSTER DỰ THI VÒNG 2 (TRỰC TIẾP TRÊN WEBSITE):
1. Mở mẫu Standee Poster trên Canva tại: ${ROUND2_POSTER_CANVA_TEMPLATE_URL} -> chọn Tệp (File) -> Tạo bản sao (Make a copy) về tài khoản cá nhân để chỉnh sửa (kích thước 0,8 x 1,8m, giữ nguyên bố cục mẫu, 01 poster duy nhất, ảnh chất lượng cao), sau đó xuất định dạng .PDF (PDF Print, tối đa 150MB).
2. Truy cập Trang quản lý hồ sơ của đội trên website qua liên kết bên dưới.
3. Tại mục Nộp Poster dự thi Vòng 2, chọn tệp Poster (.PDF) và nhấn "Tải lên & Nộp Poster ngay".
4. Hệ thống sẽ tự động đổi tên tệp theo đúng chuẩn mã đề tài (${exampleFileName}), lưu trữ an toàn và ghi nhận trạng thái Đã nộp Poster ngay lập tức.

${ROUND2_IMPORTANT_NOTES_TEXT}
${lookupUrl ? `\nTruy cập Trang hồ sơ & Nộp Poster ngay:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT trân trọng thông báo:</p>

        <div class="info-box">
          <div class="info-label">Đã duyệt hồ sơ đội tham dự Vòng 2</div>
          <div class="info-value">${refCode ? `[${refCode}] ` : ""}${title}</div>
        </div>

        <div class="reason-box" style="border-left-color: #16a34a; background-color: #f0fdf4; color: #166534;">
          <strong>✓ Trạng thái: Đã duyệt hồ sơ đội Vòng 2</strong><br/>
          Danh sách Thành viên tham gia và Giảng viên hướng dẫn của đội đã được xác nhận hợp lệ.
        </div>

        <div class="info-box" style="background: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7;">
          <div style="font-size: 13px; font-weight: 700; color: #0369a1; text-transform: uppercase; margin-bottom: 8px;">
            📤 Hướng dẫn thiết kế &amp; nộp Poster dự thi Vòng 2 (Trực tiếp trên website)
          </div>
          <ol style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.7;">
            <li>Mở mẫu Standee Poster trên Canva bằng nút màu xanh bên dưới, chọn <strong>Tệp (File) &rarr; Tạo bản sao (Make a copy)</strong> về tài khoản cá nhân để chỉnh sửa <em>(không sửa trực tiếp vào file mẫu gốc; giữ nguyên kích thước <strong><code>0,8 x 1,8m</code></strong>, bố cục mẫu, <strong>01</strong> poster duy nhất, ảnh chất lượng cao)</em>, rồi xuất tệp định dạng <code>.PDF</code> (tối đa <code>150MB</code>).</li>
            <li>Bấm nút màu cam bên dưới để mở <strong>Trang quản lý hồ sơ</strong> của đội trên website.</li>
            <li>Tại mục <strong>Nộp Poster dự thi Vòng 2</strong>, chọn tệp Poster (<code>.PDF</code>) và nhấn <strong>&ldquo;Tải lên &amp; Nộp Poster ngay&rdquo;</strong>.</li>
            <li>Hệ thống sẽ <strong>tự động đổi tên tệp theo đúng chuẩn mã đề tài (<code style="color: #c2410c; font-weight: 700;">${exampleFileName}</code>)</strong>, lưu trữ an toàn và ghi nhận trạng thái <strong>Đã nộp Poster</strong> ngay lập tức.</li>
          </ol>
        </div>

        ${ROUND2_IMPORTANT_NOTES_HTML}

        <div class="btn-container">
          ${lookupUrl ? `<a href="${lookupUrl}" class="btn" style="background-color: #ea580c;" target="_blank">Truy cập Trang hồ sơ &amp; Nộp Poster ngay</a>` : ""}
          <a href="${ROUND2_POSTER_CANVA_TEMPLATE_URL}" class="btn" style="background-color: #0284c7;" target="_blank">Mở mẫu Standee Poster (Canva)</a>
        </div>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.VERIFY_TASK_APPLICATION: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ đặt hàng");
      const otp = String(payload.otp || "");
      const expiresMinutes = Number(payload.expiresMinutes || 10);
      const isComp = Boolean(payload.isCompetitionScreening);
      const initiativeTitle = payload.initiativeTitle ? String(payload.initiativeTitle) : "";

      if (isComp) {
        const subject = `[UTT - Sáng tạo 4.0] Mã xác thực nộp hồ sơ sơ tuyển "${taskTitle}": ${otp}`;
        const text = `Kính gửi ${leaderName},

Bạn vừa đăng ký tham gia vòng sơ tuyển cấp Trường cho cuộc thi / sáng kiến: "${taskTitle}".
${initiativeTitle ? `- Tên sáng kiến / đề tài: ${initiativeTitle}\n` : ""}
Mã xác thực OTP (6 chữ số) của bạn là:

${otp}

Mã này có hiệu lực trong vòng ${expiresMinutes} phút và chỉ được sử dụng 1 lần.
Nếu bạn không thực hiện đăng ký này, vui lòng bỏ qua email.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

        const html = baseHtmlLayout(
          subject,
          `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Bạn hoặc nhóm tác giả vừa đăng ký tham gia vòng sơ tuyển cấp Trường: <strong>${taskTitle}</strong>.</p>
        ${initiativeTitle ? `<p><strong>Tên sáng kiến / đề tài:</strong> ${initiativeTitle}</p>` : ""}
        <p>Để hoàn tất việc gửi hồ sơ và xác thực quyền sở hữu email người đại diện, vui lòng nhập mã OTP 6 chữ số dưới đây:</p>

        <div style="background: #f8fafc; border: 2px dashed #0284c7; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="display: block; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Mã xác thực email (OTP)</span>
          <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0284c7; font-family: monospace;">${otp}</span>
          <span style="display: block; font-size: 12px; color: #94a3b8; margin-top: 8px;">Mã có hiệu lực trong vòng ${expiresMinutes} phút (nhập sai tối đa 5 lần)</span>
        </div>

        <p style="font-size: 13px; color: #64748b; margin-top: 16px;">
          Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này. Không chia sẻ mã xác thực cho bất kỳ ai để đảm bảo an toàn cho hồ sơ của bạn.
        </p>
      `,
        );

        return { subject, text, html };
      }

      const subject = `[UTT - Sáng tạo 4.0] Mã xác thực đăng ký nhiệm vụ "${taskTitle}": ${otp}`;
      const text = `Kính gửi ${leaderName},

Bạn hoặc một người đại diện đang thực hiện đăng ký hồ sơ tham gia giải quyết nhiệm vụ: "${taskTitle}".

Mã xác thực OTP (6 chữ số) của bạn là:

${otp}

Mã này có hiệu lực trong vòng ${expiresMinutes} phút và chỉ được sử dụng 1 lần.
Nếu bạn không thực hiện đăng ký này, vui lòng bỏ qua email.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Bạn hoặc nhóm tác giả vừa đăng ký tham gia giải quyết nhiệm vụ đặt hàng: <strong>${taskTitle}</strong>.</p>
        <p>Để hoàn tất việc gửi hồ sơ chính thức tới Ban tổ chức và xác thực quyền sở hữu email của trưởng nhóm, vui lòng sử dụng mã OTP 6 chữ số dưới đây:</p>

        <div style="background: #f8fafc; border: 2px dashed #0284c7; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="display: block; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Mã xác thực email (OTP)</span>
          <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0284c7; font-family: monospace;">${otp}</span>
          <span style="display: block; font-size: 12px; color: #94a3b8; margin-top: 8px;">Mã có hiệu lực trong vòng ${expiresMinutes} phút (nhập sai tối đa 5 lần)</span>
        </div>

        <p style="font-size: 13px; color: #64748b; margin-top: 16px;">
          Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này. Không chia sẻ mã xác thực cho bất kỳ ai để đảm bảo an toàn cho hồ sơ của bạn.
        </p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.TASK_APPLICATION_SUBMITTED: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ đặt hàng");
      const orderingOrg = String(payload.orderingOrganization || "Đơn vị đặt hàng");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";
      const isComp = Boolean(payload.isCompetitionScreening);
      const initiativeTitle = payload.initiativeTitle ? String(payload.initiativeTitle) : "";
      const selectedTrack = payload.selectedTrack ? String(payload.selectedTrack) : "";

      if (isComp) {
        const subject = `[UTT - Sáng tạo 4.0] Tiếp nhận hồ sơ sơ tuyển "${taskTitle}"`;
        const text = `Kính gửi ${leaderName},

Nhà trường đã tiếp nhận hồ sơ sáng kiến / đề tài của bạn (và nhóm) vào vòng sơ tuyển cấp Trường:

- Cuộc thi / Chương trình: ${taskTitle}
- Đơn vị tổ chức / phát động: ${orderingOrg}
${initiativeTitle ? `- Tên sáng kiến / đề tài: ${initiativeTitle}\n` : ""}${selectedTrack ? `- Chủ đề / Hạng mục: ${selectedTrack}\n` : ""}
Hội đồng chuyên môn sẽ thẩm định, góp ý và thông báo kết quả xét chọn cử đi thi chính thức qua email này.
${lookupUrl ? `\nBạn có thể theo dõi trạng thái hồ sơ tại liên kết tra cứu cá nhân:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

        const html = baseHtmlLayout(
          subject,
          `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Nhà trường đã tiếp nhận hồ sơ tham dự vòng sơ tuyển cấp Trường của bạn (và nhóm tác giả).</p>

        <div class="info-box">
          <div class="info-label">Cuộc thi / Chương trình</div>
          <div class="info-value">${taskTitle}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Đơn vị tổ chức:</strong> ${orderingOrg}</p>
          ${initiativeTitle ? `<p style="margin: 6px 0 0; font-size: 14px; color: #0f172a;"><strong>Tên sáng kiến / đề tài:</strong> ${initiativeTitle}</p>` : ""}
          ${selectedTrack ? `<p style="margin: 6px 0 0; font-size: 13px; color: #475569;"><strong>Chủ đề / Hạng mục:</strong> ${selectedTrack}</p>` : ""}
        </div>

        <p>Hội đồng chuyên môn sẽ thẩm định, đóng góp ý kiến hoàn thiện và thông báo kết quả sơ tuyển sớm nhất qua email này.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Theo dõi tiến độ hồ sơ</a>
        </div>
        `
            : ""
        }
      `,
        );

        return { subject, text, html };
      }

      const subject = `[UTT - Sáng tạo 4.0] Tiếp nhận hồ sơ đăng ký nhiệm vụ "${taskTitle}"`;
      const text = `Kính gửi ${leaderName},

Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT trân trọng thông báo đã tiếp nhận hồ sơ đăng ký thực hiện nhiệm vụ của nhóm bạn:

- Nhiệm vụ: ${taskTitle}
- Đơn vị đặt hàng: ${orderingOrg}

Hồ sơ của nhóm bạn đã được ghi nhận và chuyển tới Ban tổ chức và đơn vị đặt hàng để xem xét lựa chọn nhóm thực hiện.
${lookupUrl ? `\nBạn có thể theo dõi tiến độ xét chọn tại liên kết tra cứu cá nhân:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT đã tiếp nhận hồ sơ đăng ký giải quyết nhiệm vụ đặt hàng từ nhóm của bạn.</p>

        <div class="info-box">
          <div class="info-label">Nhiệm vụ đặt hàng</div>
          <div class="info-value">${taskTitle}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Đơn vị đặt hàng:</strong> ${orderingOrg}</p>
        </div>

        <p>Hồ sơ và đề xuất giải pháp của nhóm bạn đang được Hội đồng chuyên môn xem xét. Kết quả lựa chọn nhóm thực hiện sẽ được thông báo sớm nhất qua email này.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Theo dõi tiến độ hồ sơ</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.TASK_APPLICATION_SELECTED: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ đặt hàng");
      const orderingOrg = String(payload.orderingOrganization || "Đơn vị đặt hàng");
      const adminNote = payload.adminNote ? String(payload.adminNote) : "";
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";
      const isComp = Boolean(payload.isCompetitionScreening);
      const initiativeTitle = payload.initiativeTitle ? String(payload.initiativeTitle) : "";
      const selectedTrack = payload.selectedTrack ? String(payload.selectedTrack) : "";
      const externalUrl = payload.externalUrl ? String(payload.externalUrl) : "";
      const submissionGuide = payload.submissionGuide ? String(payload.submissionGuide) : "";

      if (isComp) {
        const subject = `[UTT - Sáng tạo 4.0] Chúc mừng! Đề tài của bạn đạt sơ tuyển cuộc thi "${taskTitle}"`;
        const text = `Kính gửi ${leaderName},

🎉 CHÚC MỪNG BẠN VÀ NHÓM TÁC GIẢ!

Hội đồng sơ tuyển cấp Trường UTT trân trọng thông báo đề tài của bạn ĐÃ ĐẠT VÒNG SƠ TUYỂN để đại diện sinh viên Nhà trường tham dự cuộc thi chính thức:

- Cuộc thi: ${taskTitle}
- Đơn vị tổ chức: ${orderingOrg}
${initiativeTitle ? `- Tên sáng kiến / đề tài: ${initiativeTitle}\n` : ""}${selectedTrack ? `- Chủ đề / Hạng mục: ${selectedTrack}\n` : ""}${adminNote ? `- Nhận xét / Góp ý hoàn thiện từ Hội đồng: ${adminNote}\n` : ""}${submissionGuide ? `\nHướng dẫn bước tiếp theo để nộp bài chính thức:\n${submissionGuide}\n` : ""}${externalUrl ? `\nCổng / Website cuộc thi chính thức:\n${externalUrl}\n` : ""}${lookupUrl ? `\nChi tiết hồ sơ trên hệ thống UTT:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

        const html = baseHtmlLayout(
          subject,
          `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p style="color: #16a34a; font-weight: 700; font-size: 18px;">🎉 CHÚC MỪNG ĐỀ TÀI ĐẠT VÒNG SƠ TUYỂN CẤP TRƯỜNG!</p>
        <p>Hội đồng chuyên môn UTT trân trọng thông báo sáng kiến / đề tài của bạn (và nhóm tác giả) <strong>ĐÃ ĐƯỢC CHỌN CỬ THAM DỰ</strong> cuộc thi chính thức.</p>

        <div class="info-box" style="border-left: 4px solid #16a34a;">
          <div class="info-label">Cuộc thi / Chương trình</div>
          <div class="info-value" style="color: #16a34a;">${taskTitle}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Đơn vị tổ chức:</strong> ${orderingOrg}</p>
          ${initiativeTitle ? `<p style="margin: 6px 0 0; font-size: 14px; color: #0f172a;"><strong>Tên sáng kiến / đề tài:</strong> ${initiativeTitle}</p>` : ""}
          ${selectedTrack ? `<p style="margin: 6px 0 0; font-size: 13px; color: #475569;"><strong>Chủ đề / Hạng mục:</strong> ${selectedTrack}</p>` : ""}
        </div>

        ${
          adminNote
            ? `
        <div class="reason-box" style="border-left-color: #16a34a; background-color: #f0fdf4; color: #166534;">
          <strong>Góp ý hoàn thiện / Nhắn gửi từ Hội đồng:</strong><br/>
          ${adminNote}
        </div>
        `
            : ""
        }

        ${
          submissionGuide
            ? `
        <div class="info-box" style="background: #eff6ff; border-color: #bfdbfe;">
          <div class="info-label" style="color: #1d4ed8;">Hướng dẫn nộp bài lên cổng chính thức</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #1e3a8a; white-space: pre-wrap;">${submissionGuide}</p>
        </div>
        `
            : `<p>Vui lòng rà soát góp ý của Hội đồng (nếu có) và chuẩn bị hồ sơ hoàn chỉnh theo thể lệ cuộc thi để gửi lên cổng chính thức của Ban Tổ chức.</p>`
        }

        <div class="btn-container">
          ${
            externalUrl
              ? `<a href="${externalUrl}" class="btn" style="background-color: #16a34a; margin: 4px;" target="_blank">Mở Cổng Cuộc thi Chính thức</a>`
              : ""
          }
          ${
            lookupUrl
              ? `<a href="${lookupUrl}" class="btn" style="background-color: #ea580c; margin: 4px;" target="_blank">Xem hồ sơ trên hệ thống UTT</a>`
              : ""
          }
        </div>
      `,
        );

        return { subject, text, html };
      }

      const subject = `[UTT - Sáng tạo 4.0] Chúc mừng! Nhóm bạn đã được chọn thực hiện nhiệm vụ "${taskTitle}"`;
      const text = `Kính gửi ${leaderName},

🎉 CHÚC MỪNG BẠN VÀ NHÓM TÁC GIẢ!

Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT trân trọng thông báo hồ sơ đề xuất của nhóm bạn ĐÃ ĐƯỢC LỰA CHỌN để trực tiếp thực hiện nhiệm vụ đặt hàng:

- Nhiệm vụ: ${taskTitle}
- Đơn vị đặt hàng: ${orderingOrg}
${adminNote ? `- Ghi chú từ Ban tổ chức: ${adminNote}\n` : ""}
Ban tổ chức sẽ liên hệ và kết nối nhóm với đại diện đơn vị đặt hàng để triển khai giải pháp trong thời gian tới.
${lookupUrl ? `\nChi tiết hồ sơ và cập nhật mới nhất tại:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p style="color: #16a34a; font-weight: 700; font-size: 18px;">🎉 CHÚC MỪNG BẠN VÀ NHÓM TÁC GIẢ!</p>
        <p>Ban tổ chức trân trọng thông báo hồ sơ của nhóm bạn <strong>ĐÃ ĐƯỢC LỰA CHỌN</strong> để thực hiện bài toán thực tiễn từ doanh nghiệp / đơn vị đặt hàng.</p>

        <div class="info-box" style="border-left: 4px solid #16a34a;">
          <div class="info-label">Nhiệm vụ được giao</div>
          <div class="info-value" style="color: #16a34a;">${taskTitle}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Đơn vị đặt hàng:</strong> ${orderingOrg}</p>
        </div>

        ${
          adminNote
            ? `
        <div class="reason-box" style="border-left-color: #16a34a; background-color: #f0fdf4; color: #166534;">
          <strong>Nhắn gửi từ Ban tổ chức:</strong><br/>
          ${adminNote}
        </div>
        `
            : ""
        }

        <p>Ban tổ chức sẽ sớm kết nối nhóm của bạn với người hướng dẫn chuyên môn và đại diện đơn vị đặt hàng.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" style="background-color: #16a34a;" target="_blank">Xem chi tiết nhiệm vụ đã giao</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.TASK_APPLICATION_NOT_SELECTED: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ đặt hàng");
      const orderingOrg = String(payload.orderingOrganization || "Đơn vị đặt hàng");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";
      const isComp = Boolean(payload.isCompetitionScreening);
      const initiativeTitle = payload.initiativeTitle ? String(payload.initiativeTitle) : "";
      const adminNote = payload.adminNote ? String(payload.adminNote) : "";
      const externalUrl = payload.externalUrl ? String(payload.externalUrl) : "";

      if (isComp) {
        const subject = `[UTT - Sáng tạo 4.0] Kết quả sơ tuyển cuộc thi "${taskTitle}"`;
        const text = `Kính gửi ${leaderName},

Cảm ơn bạn và nhóm tác giả đã gửi đề tài tham gia vòng sơ tuyển cấp Trường cho cuộc thi "${taskTitle}" (${orderingOrg}).
${initiativeTitle ? `- Tên sáng kiến / đề tài: ${initiativeTitle}\n` : ""}${adminNote ? `- Góp ý từ Hội đồng: ${adminNote}\n` : ""}
Sau quá trình đánh giá, đề tài hiện chưa nằm trong danh sách các phương án đại diện Nhà trường ở vòng sơ tuyển đợt này.

Nhà trường ghi nhận tinh thần đổi mới sáng tạo của bạn; bạn vẫn có thể tham khảo góp ý để hoàn thiện hơn và tìm hiểu thêm thể lệ cuộc thi chính thức.
${externalUrl ? `\nTrang thông tin cuộc thi chính thức: ${externalUrl}\n` : ""}${lookupUrl ? `\nTra cứu hồ sơ của bạn tại:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

        const html = baseHtmlLayout(
          subject,
          `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Cảm ơn bạn đã dành tâm huyết gửi đề tài tham dự vòng sơ tuyển cấp Trường cho cuộc thi <strong>"${taskTitle}"</strong> từ <strong>${orderingOrg}</strong>.</p>

        <div class="info-box">
          <div class="info-label">Cuộc thi / Chương trình</div>
          <div class="info-value" style="color: #64748b;">${taskTitle}</div>
          ${initiativeTitle ? `<p style="margin: 6px 0 0; font-size: 14px; color: #334155;"><strong>Đề tài đã nộp:</strong> ${initiativeTitle}</p>` : ""}
        </div>

        ${
          adminNote
            ? `
        <div class="reason-box">
          <strong>Nhận xét từ Hội đồng chuyên môn:</strong><br/>
          ${adminNote}
        </div>
        `
            : ""
        }

        <p>Sau khi xem xét kỹ lưỡng, đề tài của bạn chưa được chọn trong đợt sơ tuyển cấp Trường lần này. Hội đồng đánh giá cao nỗ lực nghiên cứu của bạn và mong tiếp tục đón nhận những sáng kiến mới trong các đợt tới!</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" style="background-color: #64748b;" target="_blank">Xem hồ sơ của bạn</a>
        </div>
        `
            : ""
        }
      `,
        );

        return { subject, text, html };
      }

      const subject = `[UTT - Sáng tạo 4.0] Thông báo kết quả lựa chọn nhiệm vụ "${taskTitle}"`;
      const text = `Kính gửi ${leaderName},

Cảm ơn bạn và nhóm đã quan tâm đăng ký thực hiện nhiệm vụ "${taskTitle}" từ ${orderingOrg}.

Sau quá trình thẩm định kỹ lưỡng các đề xuất giải pháp, Ban tổ chức và đơn vị đặt hàng đã lựa chọn nhóm giải pháp phù hợp nhất với tiêu chí kỹ thuật đợt này. Vì số lượng nhóm thực hiện có hạn, rất tiếc hồ sơ của nhóm bạn chưa được lựa chọn trong đợt này.

Ban tổ chức ghi nhận tinh thần nhiệt huyết của nhóm và hy vọng tiếp tục đón nhận đề xuất của bạn ở các nhiệm vụ và bài toán sắp tới!
${lookupUrl ? `\nBạn có thể tra cứu thông tin hồ sơ tại:\n${lookupUrl}\n` : ""}
Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Cảm ơn bạn và nhóm tác giả đã dành tâm huyết gửi đề xuất thực hiện nhiệm vụ <strong>"${taskTitle}"</strong> từ <strong>${orderingOrg}</strong>.</p>

        <div class="info-box">
          <div class="info-label">Nhiệm vụ</div>
          <div class="info-value" style="color: #64748b;">${taskTitle}</div>
        </div>

        <p>Sau khi xem xét kỹ lưỡng các phương án, Ban tổ chức và đơn vị đặt hàng đã lựa chọn nhóm giải pháp tối ưu nhất cho đợt triển khai này. Rất tiếc nhóm của bạn chưa được lựa chọn đợt này.</p>
        <p>Ban tổ chức đánh giá cao năng lực và tinh thần đổi mới sáng tạo của nhóm, và kính mời bạn tiếp tục theo dõi Sảnh nhiệm vụ để đăng ký các bài toán mới!</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" style="background-color: #64748b;" target="_blank">Xem danh sách hồ sơ</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.TASK_ASSIGNED: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ");
      const orderingOrg = String(payload.orderingOrganization || "Đơn vị đặt hàng");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Nhiệm vụ "${taskTitle}" đã được giao cho nhóm thực hiện`;
      const text = `Kính gửi ${leaderName},

Nhiệm vụ "${taskTitle}" (Đơn vị đặt hàng: ${orderingOrg}) đã chính thức chuyển sang trạng thái ĐÃ GIAO NHÓM (ASSIGNED).

Bạn có thể theo dõi chi tiết tại:
${lookupUrl}

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Nhiệm vụ <strong>"${taskTitle}"</strong> của đơn vị <strong>${orderingOrg}</strong> đã chính thức được chuyển sang trạng thái <strong>ĐÃ GIAO NHÓM (ASSIGNED)</strong>.</p>
        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Xem thông tin nhiệm vụ</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.TASK_COMPLETED: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const taskTitle = String(payload.taskTitle || "Nhiệm vụ");
      const orderingOrg = String(payload.orderingOrganization || "Đơn vị đặt hàng");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Chúc mừng hoàn thành nhiệm vụ "${taskTitle}"`;
      const text = `Kính gửi ${leaderName},

Ban tổ chức Cuộc thi Thử thách Sáng tạo 4.0 UTT trân trọng chúc mừng nhóm bạn đã hoàn thành xuất sắc nhiệm vụ "${taskTitle}" từ ${orderingOrg}.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p style="color: #16a34a; font-weight: 700; font-size: 18px;">🎉 CHÚC MỪNG HOÀN THÀNH NHIỆM VỤ!</p>
        <p>Ban tổ chức và đơn vị đặt hàng <strong>${orderingOrg}</strong> trân trọng chúc mừng nhóm bạn đã hoàn thành xuất sắc nhiệm vụ <strong>"${taskTitle}"</strong>.</p>
        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" style="background-color: #16a34a;" target="_blank">Xem kết quả nhiệm vụ</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.RECRUITMENT_APPLICATION_OTP: {
      const candidateName = String(payload.candidateName || "Ứng viên");
      const postTitle = String(payload.postTitle || "Đề tài nghiên cứu");
      const ideaTitle = String(payload.ideaTitle || postTitle);
      const otp = String(payload.otp || "------");
      const expiresMinutes = Number(payload.expiresMinutes || 10);

      const subject = `[UTT - Sáng tạo 4.0] Mã xác thực ứng tuyển đề tài: ${postTitle}`;
      const text = `Kính gửi ${candidateName},

Bạn vừa nộp đơn đăng ký ứng tuyển tham gia đề tài "${ideaTitle}" (Tin tuyển dụng: ${postTitle}) tại Hội chợ ý tưởng Cuộc thi Thử thách Sáng tạo 4.0 UTT.

Để hoàn tất việc gửi hồ sơ tới Trưởng nhóm đề tài và xác thực quyền sở hữu email của bạn, vui lòng nhập mã OTP 6 chữ số dưới đây:
${otp}

(Mã xác thực có hiệu lực trong vòng ${expiresMinutes} phút và cho phép nhập sai tối đa 5 lần).

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${candidateName},</div>
        <p>Bạn vừa nộp đơn ứng tuyển tham gia đề tài: <strong>${ideaTitle}</strong> tại <em>Hội chợ ý tưởng</em>.</p>
        <p>Để hoàn tất việc gửi hồ sơ tới Trưởng nhóm đề tài và xác thực quyền sở hữu email của bạn, vui lòng nhập mã OTP 6 chữ số dưới đây:</p>

        <div style="background: #f8fafc; border: 2px dashed #f97316; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="display: block; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Mã xác thực ứng tuyển (OTP)</span>
          <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #ea580c; font-family: monospace;">${otp}</span>
          <span style="display: block; font-size: 12px; color: #94a3b8; margin-top: 8px;">Mã có hiệu lực trong vòng ${expiresMinutes} phút (nhập sai tối đa 5 lần)</span>
        </div>

        <p style="font-size: 13px; color: #64748b; margin-top: 16px;">
          Nếu bạn không thực hiện đăng ký này, vui lòng bỏ qua email. Không chia sẻ mã xác thực cho bất kỳ ai.
        </p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.RECRUITMENT_APPLICATION_VERIFIED_LEADER_NOTICE: {
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const ideaTitle = String(payload.ideaTitle || "Đề tài");
      const candidateName = String(payload.candidateName || "Ứng viên");
      const candidateStudentCode = String(payload.candidateStudentCode || "");
      const candidateSpecialty = String(payload.candidateSpecialty || "");
      const lookupUrl = payload.lookupUrl ? String(payload.lookupUrl) : "";

      const subject = `[UTT - Sáng tạo 4.0] Ứng viên mới đăng ký tham gia đề tài "${ideaTitle}"`;
      const text = `Kính gửi ${leaderName},

Tin tuyển dụng thành viên của đề tài "${ideaTitle}" vừa nhận được một hồ sơ ứng tuyển mới:

- Họ và tên ứng viên: ${candidateName}
- Mã sinh viên: ${candidateStudentCode}
- Chuyên môn / kỹ năng: ${candidateSpecialty}

Ứng viên đã hoàn tất xác thực email. Bạn vui lòng truy cập đường dẫn tra cứu cá nhân của Trưởng nhóm để xem toàn bộ hồ sơ chi tiết và thực hiện xét duyệt (Tiếp nhận hoặc Từ chối):
${lookupUrl}

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${leaderName},</div>
        <p>Tin tuyển dụng của đề tài <strong>"${ideaTitle}"</strong> vừa tiếp nhận một hồ sơ ứng tuyển mới từ Hội chợ ý tưởng.</p>

        <div class="info-box">
          <div class="info-label">Thông tin ứng viên mới</div>
          <p style="margin: 6px 0; font-size: 15px; font-weight: 600; color: #0f172a;">${candidateName} ${candidateStudentCode ? `(${candidateStudentCode})` : ""}</p>
          <p style="margin: 4px 0; font-size: 14px; color: #475569;"><strong>Chuyên môn / Thế mạnh:</strong> ${candidateSpecialty}</p>
        </div>

        <p>Ứng viên đã xác thực email thành công. Bạn có thể xem xét hồ sơ, nguyện vọng và đưa ra quyết định tuyển dụng.</p>

        ${
          lookupUrl
            ? `
        <div class="btn-container">
          <a href="${lookupUrl}" class="btn" target="_blank">Xét duyệt hồ sơ ứng viên</a>
        </div>
        `
            : ""
        }
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.RECRUITMENT_APPLICATION_ACCEPTED: {
      const candidateName = String(payload.candidateName || "Bạn");
      const ideaTitle = String(payload.ideaTitle || "Đề tài");
      const leaderName = String(payload.leaderName || "Trưởng nhóm");
      const leaderEmail = payload.leaderEmail ? String(payload.leaderEmail) : "";
      const reviewNote = payload.reviewNote ? String(payload.reviewNote) : "";

      const subject = `[UTT - Sáng tạo 4.0] Chúc mừng! Đơn ứng tuyển đề tài "${ideaTitle}" đã được chấp thuận`;
      const text = `Kính gửi ${candidateName},

Chúc mừng bạn! Trưởng nhóm đề tài "${ideaTitle}" (${leaderName}) đã chính thức chấp thuận đơn đăng ký ứng tuyển của bạn.
Bạn hiện đã là thành viên chính thức trong nhóm nghiên cứu của đề tài.

${reviewNote ? `Ghi chú từ Trưởng nhóm: ${reviewNote}\n` : ""}${leaderEmail ? `Email liên hệ Trưởng nhóm: ${leaderEmail}\n` : ""}
Vui lòng chủ động liên hệ với Trưởng nhóm để phối hợp triển khai các bước tiếp theo.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${candidateName},</div>
        <p style="color: #16a34a; font-weight: 700; font-size: 18px;">🎉 CHÚC MỪNG BẠN ĐÃ ĐƯỢC TIẾP NHẬN VÀO NHÓM!</p>
        <p>Trưởng nhóm <strong>${leaderName}</strong> của đề tài <strong>"${ideaTitle}"</strong> đã phê duyệt đơn ứng tuyển của bạn tại Hội chợ ý tưởng.</p>

        <div class="info-box" style="border-left-color: #16a34a;">
          <div class="info-label">Đề tài tham gia</div>
          <div class="info-value" style="color: #16a34a;">${ideaTitle}</div>
          <p style="margin: 8px 0 0; font-size: 14px; color: #334155;"><strong>Trưởng nhóm:</strong> ${leaderName}</p>
          ${leaderEmail ? `<p style="margin: 4px 0 0; font-size: 14px; color: #334155;"><strong>Email liên hệ:</strong> <a href="mailto:${leaderEmail}">${leaderEmail}</a></p>` : ""}
          ${reviewNote ? `<p style="margin: 8px 0 0; font-size: 13px; color: #475569; font-style: italic;"><strong>Lời nhắn:</strong> "${reviewNote}"</p>` : ""}
        </div>

        <p>Hồ sơ của bạn đã được bổ sung vào danh sách thành viên đề tài. Hãy chủ động liên lạc với Trưởng nhóm để cùng nghiên cứu và hoàn thiện sản phẩm dự thi.</p>
      `,
      );

      return { subject, text, html };
    }

    case EmailJobType.RECRUITMENT_APPLICATION_REJECTED: {
      const candidateName = String(payload.candidateName || "Bạn");
      const ideaTitle = String(payload.ideaTitle || "Đề tài");
      const reviewNote = payload.reviewNote ? String(payload.reviewNote) : "";

      const subject = `[UTT - Sáng tạo 4.0] Thông báo kết quả ứng tuyển đề tài "${ideaTitle}"`;
      const text = `Kính gửi ${candidateName},

Cảm ơn bạn đã quan tâm và nộp hồ sơ ứng tuyển tham gia đề tài "${ideaTitle}" tại Hội chợ ý tưởng.

Rất tiếc, tại thời điểm này Trưởng nhóm chưa thể tiếp nhận bạn vào nhóm do số lượng vị trí tuyển dụng có hạn hoặc yêu cầu chuyên môn chưa thực sự phù hợp.
${reviewNote ? `Lý do / Lời nhắn: ${reviewNote}\n` : ""}
Bạn có thể tiếp tục tham khảo và ứng tuyển các đề tài khác đang mở tuyển trên Hội chợ ý tưởng Cuộc thi Thử thách Sáng tạo 4.0 UTT.

Trân trọng,
Ban tổ chức Cuộc thi Sáng tạo UTT
Email hỗ trợ: i4t@utt.edu.vn`;

      const html = baseHtmlLayout(
        subject,
        `
        <div class="greeting">Kính gửi ${candidateName},</div>
        <p>Cảm ơn bạn đã quan tâm và gửi hồ sơ ứng tuyển đề tài <strong>"${ideaTitle}"</strong> tại Hội chợ ý tưởng.</p>
        <p>Do chỉ tiêu tuyển thành viên có hạn hoặc sự phù hợp về phân công nhiệm vụ, Trưởng nhóm hiện chưa thể tiếp nhận hồ sơ của bạn vào thời điểm này.</p>

        ${
          reviewNote
            ? `
        <div class="info-box" style="border-left-color: #64748b;">
          <div class="info-label">Ghi chú từ Trưởng nhóm</div>
          <p style="margin: 4px 0 0; font-size: 14px; color: #475569;">${reviewNote}</p>
        </div>
        `
            : ""
        }

        <p>Vẫn còn nhiều đề tài xuất sắc khác đang tìm kiếm cộng sự tại Hội chợ ý tưởng. Chúc bạn sớm tìm được đề tài phù hợp với năng lực và đam mê của mình!</p>

        <div class="btn-container">
          <a href="/hoi-cho-y-tuong" class="btn" target="_blank">Khám phá các đề tài khác</a>
        </div>
      `,
      );

      return { subject, text, html };
    }

    default: {
      throw new Error(`Unsupported EmailJobType: ${String(type)}`);
    }
  }
}
