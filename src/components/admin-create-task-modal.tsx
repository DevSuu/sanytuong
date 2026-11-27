"use client";
import React, { useState } from "react";
import { Plus, X, AlertCircle, Briefcase, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { AwardImagePicker } from "@/components/award-image-picker";
import { TaskMode, normalizeHttpUrl } from "@/lib/domain/task-config-types";
import { parseVietnamEndOfDayIso } from "@/lib/google-drive/poster-file-utils";

const DEFAULT_DEADLINE_NOV_END = "2026-11-30";

export function AdminCreateTaskModal() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [orderingOrganization, setOrderingOrganization] = useState("");
  const [category, setCategory] = useState("");
  const [reward, setReward] = useState("");
  const [applicationDeadline, setApplicationDeadline] = useState(DEFAULT_DEADLINE_NOV_END);
  const [executionDeadline, setExecutionDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "OPEN">("DRAFT");

  const [taskMode, setTaskMode] = useState<TaskMode>("SINGLE_WINNER");
  const [allowIndividual, setAllowIndividual] = useState(false);
  const [requireAdvisor, setRequireAdvisor] = useState(true);
  const [tracksText, setTracksText] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [submissionGuide, setSubmissionGuide] = useState("");

  const handleSelectMode = (nextMode: TaskMode) => {
    setTaskMode(nextMode);
    if (nextMode === "COMPETITION_SCREENING") {
      setAllowIndividual(true);
      setRequireAdvisor(false);
    } else {
      setAllowIndividual(false);
      setRequireAdvisor(true);
    }
  };

  const handleQuickFillAtgt = () => {
    setTaskMode("COMPETITION_SCREENING");
    setTitle("Vòng sơ tuyển UTT – Cuộc thi Sáng kiến An toàn giao thông Việt Nam");
    setOrderingOrganization("Báo Dân trí (Bộ Nội vụ) & Công ty Ô tô Toyota Việt Nam");
    setCategory("An toàn giao thông");
    setReward("Giải thưởng cấp Quốc gia theo thể lệ BTC");
    setApplicationDeadline(DEFAULT_DEADLINE_NOV_END);
    setStatus("OPEN");
    setAllowIndividual(true);
    setRequireAdvisor(false);
    setTracksText(
      "Đường đông vẫn thông\nĐúng hàng – Đúng phương tiện\nHọc đường – Học từ đường"
    );
    setDescription(
      "Vòng sơ tuyển cấp Trường hưởng ứng công văn phát động Cuộc thi Sáng kiến An toàn giao thông Việt Nam do Báo Dân trí (Bộ Nội vụ) và Công ty Ô tô Toyota Việt Nam tổ chức. Nhà trường tiếp nhận các ý tưởng/giải pháp sáng tạo từ sinh viên (cá nhân hoặc nhóm) để Hội đồng chuyên môn thẩm định, góp ý hoàn thiện và lựa chọn các đề tài xuất sắc đại diện UTT dự thi chính thức."
    );
    setRequirements(
      "Nêu rõ thực trạng giao thông cần giải quyết, tính mới, giải pháp công nghệ hoặc mô hình tuyên truyền giáo dục, tính khả thi và hiệu quả xã hội dự kiến. Khuyến khích đính kèm link Google Drive slide/PDF thuyết minh hoặc video demo."
    );
    setSubmissionGuide(
      "Sau khi nhận thông báo Đạt sơ tuyển, tác giả/nhóm tác giả rà soát góp ý của Hội đồng chuyên môn Nhà trường để hoàn thiện hồ sơ và gửi bài dự thi chính thức lên cổng thông tin Cuộc thi hoặc qua email BTC (sangkienatgt@dantri.com.vn)."
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const tracks = tracksText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        title,
        orderingOrganization,
        description,
        requirements: requirements || null,
        reward: reward || null,
        category: category || null,
        imageUrl: imageUrl || null,
        status,
        taskMode,
        allowIndividual,
        requireAdvisor,
        tracks,
        externalUrl: normalizeHttpUrl(externalUrl),
        submissionGuide: submissionGuide.trim() || null,
      };

      if (slug.trim()) payload.slug = slug.trim();
      const parsedAppDeadline = parseVietnamEndOfDayIso(applicationDeadline);
      if (parsedAppDeadline) {
        payload.applicationDeadline = parsedAppDeadline;
      }
      const parsedExecDeadline = parseVietnamEndOfDayIso(executionDeadline);
      if (parsedExecDeadline) {
        payload.executionDeadline = parsedExecDeadline;
      }

      const res = await fetch("/api/admin/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo nhiệm vụ.");
        return;
      }

      setIsOpen(false);
      // Reset form
      setTitle("");
      setSlug("");
      setOrderingOrganization("");
      setCategory("");
      setReward("");
      setApplicationDeadline(DEFAULT_DEADLINE_NOV_END);
      setExecutionDeadline("");
      setDescription("");
      setRequirements("");
      setImageUrl("");
      setStatus("DRAFT");
      setTaskMode("SINGLE_WINNER");
      setAllowIndividual(false);
      setRequireAdvisor(true);
      setTracksText("");
      setExternalUrl("");
      setSubmissionGuide("");

      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi mạng khi tạo nhiệm vụ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        style={{
          background: "var(--brand-orange)",
          color: "#fff",
          fontWeight: 600,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Plus size={16} /> Tạo nhiệm vụ mới
      </Button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            overflowY: "auto",
          }}
        >
          <div
            className="form-panel"
            style={{
              width: "100%",
              maxWidth: 780,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 28,
              position: "relative",
            }}
          >
            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h2
              style={{
                fontSize: 20,
                fontWeight: 700,
                margin: "0 0 16px 0",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Briefcase size={20} style={{ color: "var(--brand-orange)" }} />
              Khởi tạo nhiệm vụ đặt hàng mới
            </h2>

            {error && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "rgba(220, 38, 38, 0.1)",
                  border: "1px solid rgba(220, 38, 38, 0.25)",
                  color: "#dc2626",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* MODE SELECTOR */}
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Loại hình phát động *
                  </label>
                  <div className="resp-grid-2">
                    <button
                      type="button"
                      onClick={() => handleSelectMode("SINGLE_WINNER")}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border:
                          taskMode === "SINGLE_WINNER"
                            ? "2px solid var(--brand-orange)"
                            : "1px solid var(--border)",
                        background:
                          taskMode === "SINGLE_WINNER"
                            ? "rgba(242, 92, 5, 0.08)"
                            : "var(--background)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 6, color: "var(--foreground)" }}>
                        <Briefcase size={15} style={{ color: "var(--brand-orange)" }} />
                        Nhiệm vụ đặt hàng
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                        Chọn 1 nhóm thực hiện · Bắt buộc 2–10 người &amp; có GVHD
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectMode("COMPETITION_SCREENING")}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border:
                          taskMode === "COMPETITION_SCREENING"
                            ? "2px solid #0284c7"
                            : "1px solid var(--border)",
                        background:
                          taskMode === "COMPETITION_SCREENING"
                            ? "rgba(2, 132, 199, 0.08)"
                            : "var(--background)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 6, color: "var(--foreground)" }}>
                        <Trophy size={15} style={{ color: "#0284c7" }} />
                        Sơ tuyển Cuộc thi / Sáng kiến
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                        Chọn nhiều đề tài cử đi thi · Hỗ trợ Cá nhân/Nhóm
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    {taskMode === "COMPETITION_SCREENING"
                      ? "Tên Cuộc thi / Chương trình sơ tuyển *"
                      : "Tiêu đề nhiệm vụ *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      taskMode === "COMPETITION_SCREENING"
                        ? "VD: Cuộc thi Sáng kiến An toàn giao thông Việt Nam 2026 (Vòng sơ tuyển UTT)"
                        : "VD: Xây dựng hệ thống giám sát hành trình xe buýt thông minh"
                    }
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div className="resp-grid-2">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      {taskMode === "COMPETITION_SCREENING"
                        ? "Đơn vị tổ chức / Phát động *"
                        : "Đơn vị đặt hàng *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={orderingOrganization}
                      onChange={(e) => setOrderingOrganization(e.target.value)}
                      placeholder={
                        taskMode === "COMPETITION_SCREENING"
                          ? "VD: Báo Dân trí – Bộ Nội vụ & Công ty Ô tô Toyota Việt Nam"
                          : "VD: Công ty Vận tải Hà Nội / Khoa CNTT"
                      }
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Lĩnh vực / Chuyên đề
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="VD: IoT & Smart City / An toàn giao thông"
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>
                </div>

                {taskMode === "COMPETITION_SCREENING" && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: "rgba(2, 132, 199, 0.05)",
                      border: "1px solid rgba(2, 132, 199, 0.25)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#0369a1", display: "flex", alignItems: "center", gap: 6 }}>
                        <Trophy size={15} /> Cấu hình Sơ tuyển Cuộc thi cấp Trường
                      </div>
                      <button
                        type="button"
                        onClick={handleQuickFillAtgt}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          background: "#0284c7",
                          color: "#fff",
                          border: "none",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Sparkles size={13} /> Điền nhanh mẫu: Cuộc thi Sáng kiến ATGT Việt Nam (Báo Dân trí – Bộ Nội vụ)
                      </button>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={allowIndividual}
                          onChange={(e) => setAllowIndividual(e.target.checked)}
                        />
                        <span>Cho phép đăng ký Cá nhân (1 sinh viên) hoặc Nhóm (1–10 người)</span>
                      </label>

                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={requireAdvisor}
                          onChange={(e) => setRequireAdvisor(e.target.checked)}
                        />
                        <span>Bắt buộc phải có Giảng viên hướng dẫn (GVHD)</span>
                      </label>
                    </div>

                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Danh sách Chủ đề / Hạng mục dự thi (mỗi dòng 1 chủ đề — để trống nếu không chia chủ đề)
                      </label>
                      <textarea
                        rows={3}
                        value={tracksText}
                        onChange={(e) => setTracksText(e.target.value)}
                        placeholder={"Đường đông vẫn thông\nĐúng hàng – Đúng phương tiện\nHọc đường – Học từ đường"}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13 }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Link Website / Thể lệ chính thức của Cuộc thi
                      </label>
                      <input
                        type="text"
                        value={externalUrl}
                        onChange={(e) => setExternalUrl(e.target.value)}
                        placeholder="dantri.com.vn/... (tự động thêm https://)"
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Hướng dẫn bước tiếp theo gửi cho các đề tài Đạt sơ tuyển
                      </label>
                      <textarea
                        rows={3}
                        value={submissionGuide}
                        onChange={(e) => setSubmissionGuide(e.target.value)}
                        placeholder="VD: Sau khi có thông báo Đạt sơ tuyển, tác giả hoàn thiện hồ sơ theo góp ý của Hội đồng và nộp trực tiếp lên cổng cuộc thi chính thức hoặc gửi email tới sangkienatgt@dantri.com.vn trước ngày..."
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13 }}
                      />
                    </div>
                  </div>
                )}

                <div className="resp-grid-3">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Giải thưởng / Tài trợ
                    </label>
                    <input
                      type="text"
                      value={reward}
                      onChange={(e) => setReward(e.target.value)}
                      placeholder="VD: 25.000.000 VNĐ"
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Hạn chót đăng ký (đến 23:59)
                    </label>
                    <input
                      type="date"
                      value={applicationDeadline}
                      onChange={(e) => setApplicationDeadline(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Hạn hoàn thành
                    </label>
                    <input
                      type="date"
                      value={executionDeadline}
                      onChange={(e) => setExecutionDeadline(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>
                </div>

                <AwardImagePicker
                  label="Ảnh bìa minh họa Nhiệm vụ đặt hàng"
                  value={imageUrl}
                  onChange={setImageUrl}
                />

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    Mô tả bài toán / Mục tiêu *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả chi tiết bài toán thực tế, bối cảnh và mục tiêu cần giải quyết..."
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    Yêu cầu kỹ thuật & Sản phẩm bàn giao
                  </label>
                  <textarea
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Yêu cầu công nghệ, chuẩn dữ liệu, thiết bị phần cứng, tài liệu kỹ thuật..."
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div className="resp-grid-2">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Đường dẫn tĩnh (Slug - Để trống sẽ tự sinh)
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="giam-sat-xe-buyt-thong-minh"
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Trạng thái ban đầu
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as "DRAFT" | "OPEN")}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    >
                      <option value="DRAFT">Bản nháp (DRAFT) — Chưa công bố</option>
                      <option value="OPEN">Mở đăng ký (OPEN) — Hiển thị ngay ở Sảnh nhiệm vụ</option>
                    </select>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 10,
                    marginTop: 10,
                    borderTop: "1px solid var(--border)",
                    paddingTop: 16,
                  }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                    disabled={loading}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    style={{ background: "var(--brand-orange)", color: "#fff" }}
                  >
                    {loading ? "Đang tạo..." : "Lưu và khởi tạo nhiệm vụ"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
