"use client";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Gift,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Users,
  Send,
  Trophy,
  ExternalLink,
  ZoomIn,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppNavigation } from "@/context/navigation-context";
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_BADGES,
  APPLICATION_STATUS_BADGES,
  TaskStatus,
  TaskApplicationStatus,
} from "@/lib/domain/task-state-machine";
import {
  TaskExtendedConfig,
  TaskSubmissionMeta,
  DEFAULT_SINGLE_WINNER_CONFIG,
  getApplicationStatusLabel,
} from "@/lib/domain/task-config-types";
import {
  formatVietnamDate,
  isVietnamDeadlinePassed,
} from "@/lib/google-drive/poster-file-utils";
import { TaskApplicationModal } from "@/components/task-application-modal";
import Link from "next/link";

interface TaskDetailData {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string | null;
  orderingOrganization: string;
  reward?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  applicationDeadline?: string | null;
  executionDeadline?: string | null;
  status: TaskStatus;
  submittedCount: number;
  taskConfig?: TaskExtendedConfig;
}

interface ApplicationMemberView {
  id?: string;
  memberType: "STUDENT" | "ADVISOR";
  isLeader: boolean;
  fullName: string;
  studentCode?: string | null;
  className?: string | null;
  email: string;
  phone?: string | null;
  department?: string | null;
}

interface MyApplicationView {
  id: string;
  taskId: string;
  proposal: string;
  status: TaskApplicationStatus;
  adminFeedback?: string | null;
  submissionMeta?: TaskSubmissionMeta;
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  members: ApplicationMemberView[];
}

interface SubmitterView {
  fullName: string;
  email: string;
  studentCode?: string | null;
  className?: string | null;
  phone?: string | null;
}

export function TaskDetailView({ slug }: { slug: string }) {
  const { goBackToTasks } = useAppNavigation();

  const [task, setTask] = useState<TaskDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [myApplication, setMyApplication] = useState<MyApplicationView | null>(null);
  const [submitter, setSubmitter] = useState<SubmitterView | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPosterZoomOpen, setIsPosterZoomOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [successInfo, setSuccessInfo] = useState<{
    applicationId: string;
    lookupToken?: string | null;
    lookupUrl?: string | null;
  } | null>(null);

  useEffect(() => {
    let ignore = false;
    async function loadTask() {
      try {
        setLoading(true);
        setError(null);
        const storedToken =
          typeof window !== "undefined"
            ? localStorage.getItem("utt_lookup_token") || ""
            : "";
        const tokenQuery = storedToken
          ? `?token=${encodeURIComponent(storedToken)}`
          : "";
        const res = await fetch(`/api/tasks/${slug}${tokenQuery}`);
        const data = await res.json();

        if (ignore) return;
        if (!res.ok) {
          setError(data.error || "Không tìm thấy nhiệm vụ.");
          return;
        }

        setTask(data.task);
        if (data.myApplication || storedToken) {
          setMyApplication(data.myApplication);
        }
        if (data.submitter || storedToken) {
          setSubmitter(data.submitter);
        }
      } catch (err: unknown) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Lỗi tải thông tin nhiệm vụ."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadTask();
    return () => {
      ignore = true;
    };
  }, [slug, refreshKey]);

  useEffect(() => {
    if (!isPosterZoomOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPosterZoomOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPosterZoomOpen]);

  const handleApplicationSuccess = (result: {
    applicationId: string;
    application?: unknown;
    lookupToken?: string | null;
    lookupUrl?: string | null;
  }) => {
    if (typeof window !== "undefined" && result.lookupToken) {
      localStorage.setItem("utt_lookup_token", result.lookupToken);
    }
    if (result.application) {
      setMyApplication(result.application as MyApplicationView);
    }
    setSuccessInfo(result);
    setIsModalOpen(false);
    setRefreshKey((k) => k + 1);
  };

  if (loading) {
    return (
      <div className="container page-shell" style={{ textAlign: "center", padding: "60px 0" }}>
        <p className="page-intro">Đang tải thông tin nhiệm vụ...</p>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="container page-shell">
        <button onClick={goBackToTasks} className="back-link" style={backBtnStyle}>
          <ArrowLeft size={16} /> Quay lại Sảnh nhiệm vụ
        </button>
        <div className="form-panel" style={{ textAlign: "center", padding: "48px 24px", marginTop: 20 }}>
          <AlertCircle size={48} style={{ color: "#dc2626", margin: "0 auto 16px" }} />
          <h2>Không tìm thấy nhiệm vụ</h2>
          <p className="page-intro">{error || "Nhiệm vụ này không tồn tại hoặc chưa được công bố."}</p>
          <Button onClick={goBackToTasks} style={{ marginTop: 20 }}>
            Quay về danh sách
          </Button>
        </div>
      </div>
    );
  }

  const isDeadlinePassed = isVietnamDeadlinePassed(task.applicationDeadline);
  const isOpenForApply = task.status === "OPEN" && !isDeadlinePassed;
  const taskConfig = task.taskConfig || DEFAULT_SINGLE_WINNER_CONFIG;
  const isComp = taskConfig.mode === "COMPETITION_SCREENING";
  const statusBadge = TASK_STATUS_BADGES[task.status] || {
    bg: "#f1f5f9",
    color: "#334155",
    border: "#cbd5e1",
  };

  return (
    <div className="container page-shell" style={{ maxWidth: 960 }}>
      <button onClick={goBackToTasks} className="back-link" style={backBtnStyle}>
        <ArrowLeft size={16} /> Quay lại Sảnh nhiệm vụ
      </button>

      {/* HEADER SECTION */}
      <div style={{ marginTop: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
          {isComp && (
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                background: "rgba(2, 132, 199, 0.12)",
                color: "#0284c7",
                border: "1px solid rgba(2, 132, 199, 0.25)",
              }}
            >
              🏆 Sơ tuyển Cuộc thi
            </span>
          )}
          <span
            style={{
              padding: "4px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: statusBadge.bg,
              color: statusBadge.color,
              border: `1px solid ${statusBadge.border}`,
            }}
          >
            {TASK_STATUS_LABELS[task.status] || task.status}
          </span>
          {task.category && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "var(--muted)",
                background: "rgba(0,0,0,0.05)",
                padding: "4px 10px",
                borderRadius: 6,
              }}
            >
              {task.category}
            </span>
          )}
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            · {task.submittedCount} {isComp ? "đề tài" : "nhóm"} đã đăng ký
          </span>
        </div>

        <h1 style={{ fontSize: "clamp(22px, 5vw, 28px)", fontWeight: 800, margin: "8px 0 12px 0", lineHeight: 1.3 }}>
          {task.title}
        </h1>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, color: "var(--muted)", fontSize: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Building2 size={16} style={{ flexShrink: 0 }} />
            <span>
              {isComp ? "Đơn vị tổ chức / Phát động:" : "Đơn vị đặt hàng:"}{" "}
              <strong>{task.orderingOrganization}</strong>
            </span>
          </div>

          {isComp && taskConfig.externalUrl && (
            <a
              href={taskConfig.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                padding: "6px 12px",
                borderRadius: 8,
                border: "1px solid rgba(2, 132, 199, 0.35)",
                color: "#0284c7",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              <ExternalLink size={14} /> Xem thể lệ / Website Cuộc thi chính thức
            </a>
          )}
        </div>
      </div>

      {/* SUCCESS BANNER AFTER SUBMISSION */}
      {successInfo && (
        <div
          style={{
            padding: "16px 20px",
            borderRadius: 12,
            background: "rgba(22, 163, 74, 0.08)",
            border: "1px solid rgba(22, 163, 74, 0.25)",
            color: "#166534",
            marginBottom: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CheckCircle2 size={24} style={{ color: "#16a34a", flexShrink: 0 }} />
            <div>
              <strong>Đăng ký thành công!</strong> Hồ sơ của bạn đã được chuyển tới Ban tổ chức và lưu trữ vào mã tra cứu.
            </div>
          </div>
          {successInfo.lookupUrl ? (
            <Button asChild size="sm" style={{ background: "#16a34a", color: "#fff" }}>
              <Link href={successInfo.lookupUrl}>Xem trang tra cứu cá nhân</Link>
            </Button>
          ) : null}
        </div>
      )}

      {/* EXISTING APPLICATION NOTICE */}
      {myApplication && (
        <div
          className="form-panel"
          style={{
            width: "100%",
            marginBottom: 28,
            padding: "clamp(16px, 4vw, 24px)",
            borderRadius: 12,
            border: "1px solid var(--border)",
            background: "var(--surface)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FileText size={18} style={{ color: "var(--brand-orange)" }} />
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
                {isComp && taskConfig.allowIndividual
                  ? "Hồ sơ dự thi của bạn"
                  : "Hồ sơ đăng ký của nhóm bạn"}
              </h3>
            </div>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                background:
                  APPLICATION_STATUS_BADGES[
                    myApplication.status as TaskApplicationStatus
                  ]?.bg || "#f1f5f9",
                color:
                  APPLICATION_STATUS_BADGES[
                    myApplication.status as TaskApplicationStatus
                  ]?.color || "#334155",
                border: `1px solid ${
                  APPLICATION_STATUS_BADGES[
                    myApplication.status as TaskApplicationStatus
                  ]?.border || "#cbd5e1"
                }`,
              }}
            >
              {getApplicationStatusLabel(myApplication.status, taskConfig.mode)}
            </span>
          </div>

          {myApplication.submissionMeta?.initiativeTitle && (
            <p style={{ fontSize: 14, margin: "12px 0 4px 0", fontWeight: 700, color: "#0369a1", overflowWrap: "anywhere" }}>
              Tên sáng kiến / đề tài: {myApplication.submissionMeta.initiativeTitle}
            </p>
          )}
          {myApplication.submissionMeta?.selectedTrack && (
            <p style={{ fontSize: 12, margin: "0 0 8px 0", color: "var(--muted)" }}>
              Chủ đề / Hạng mục dự thi: <strong>{myApplication.submissionMeta.selectedTrack}</strong>
            </p>
          )}

          <p style={{ fontSize: 13, color: "var(--muted)", margin: "10px 0 12px 0", lineHeight: 1.5, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
            <strong>{isComp ? "Thuyết minh ý tưởng & Giải pháp:" : "Đề xuất giải pháp:"}</strong> {myApplication.proposal}
          </p>

          {myApplication.submissionMeta?.attachmentUrl && (
            <div style={{ marginBottom: 12, fontSize: 13 }}>
              <a
                href={myApplication.submissionMeta.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#0284c7", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5, textDecoration: "underline" }}
              >
                <ExternalLink size={14} /> Xem tài liệu thuyết minh / Video đính kèm
              </a>
            </div>
          )}

          {(myApplication.status === "PENDING_VERIFICATION" ||
            myApplication.status === "DRAFT") && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 8,
                marginTop: 12,
                marginBottom: 12,
                fontSize: 13,
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                color: "#b45309",
              }}
            >
              ⚠️ Hồ sơ chưa hoàn tất xác thực OTP nên chưa được tính là nộp chính thức. Vui lòng nhấn{" "}
              <strong>Chỉnh sửa / Xác thực OTP</strong> bên dưới để nhận mã OTP 6 số qua email.
            </div>
          )}

          {myApplication.adminFeedback && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 8,
                marginBottom: 14,
                fontSize: 13,
                background:
                  myApplication.status === "SELECTED"
                    ? "rgba(22, 163, 74, 0.08)"
                    : "rgba(100, 116, 139, 0.08)",
                border:
                  myApplication.status === "SELECTED"
                    ? "1px solid rgba(22, 163, 74, 0.25)"
                    : "1px solid rgba(100, 116, 139, 0.2)",
                overflowWrap: "anywhere",
              }}
            >
              <strong>Phản hồi từ Hội đồng / Ban tổ chức:</strong> {myApplication.adminFeedback}
            </div>
          )}

          {isComp && myApplication.status === "SELECTED" && (
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 10,
                marginBottom: 14,
                background: "rgba(22, 163, 74, 0.1)",
                border: "1px solid rgba(22, 163, 74, 0.3)",
                color: "#166534",
                fontSize: 13,
              }}
            >
              <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Trophy size={16} /> Chúc mừng! Đề tài của bạn đã đạt vòng sơ tuyển cấp Trường để tham dự cuộc thi chính thức!
              </div>
              {taskConfig.submissionGuide && (
                <p style={{ margin: "0 0 10px 0", whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.5 }}>
                  <strong>Hướng dẫn bước tiếp theo:</strong> {taskConfig.submissionGuide}
                </p>
              )}
              {taskConfig.externalUrl && (
                <Button asChild size="sm" style={{ background: "#16a34a", color: "#fff" }}>
                  <a href={taskConfig.externalUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={14} /> Nộp bài lên Cổng Cuộc thi chính thức
                  </a>
                </Button>
              )}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span style={{ fontSize: 12, color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
              <Users size={14} />
              Đội ngũ: <strong>{myApplication.members?.length || 0} thành viên</strong> (
              {myApplication.members?.filter((m: ApplicationMemberView) => m.memberType === "STUDENT").length || 0} SV,{" "}
              {myApplication.members?.filter((m: ApplicationMemberView) => m.memberType === "ADVISOR").length || 0} GVHD)
            </span>

            {task.status === "OPEN" && myApplication.status !== "SELECTED" && (
              <Button size="sm" variant="outline" onClick={() => setIsModalOpen(true)}>
                {myApplication.status === "PENDING_VERIFICATION" ||
                myApplication.status === "DRAFT"
                  ? "Tiếp tục & Xác thực OTP"
                  : "Chỉnh sửa đơn đăng ký"}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* MAIN GRID */}
      <div className="detail-grid">
        {/* LEFT COLUMN: DESCRIPTION & REQUIREMENTS */}
        <div style={{ minWidth: 0 }}>
          {task.imageUrl && (
            <div
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                marginBottom: 24,
              }}
            >
              <button
                type="button"
                onClick={() => setIsPosterZoomOpen(true)}
                aria-label="Phóng to ảnh poster cuộc thi"
                style={{
                  display: "block",
                  width: "100%",
                  padding: 0,
                  border: "none",
                  background: "rgba(15, 23, 42, 0.35)",
                  cursor: "zoom-in",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={task.imageUrl}
                  alt={task.title}
                  style={{
                    width: "100%",
                    maxHeight: 540,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </button>
              <button
                type="button"
                onClick={() => setIsPosterZoomOpen(true)}
                style={{
                  width: "100%",
                  padding: "8px 14px",
                  border: "none",
                  borderTop: "1px solid var(--border)",
                  background: "transparent",
                  color: "var(--muted)",
                  fontSize: 12,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  cursor: "pointer",
                }}
              >
                <ZoomIn size={14} />
                <span>
                  {isComp
                    ? "Poster / Ảnh minh họa cuộc thi — Bấm vào ảnh để phóng to xem chi tiết"
                    : "Ảnh minh họa nhiệm vụ — Bấm vào ảnh để phóng to"}
                </span>
              </button>
            </div>
          )}

          <div style={{ marginBottom: 28 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>
              Mô tả bài toán / Nhiệm vụ
            </h3>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "var(--foreground)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {task.description}
            </p>
          </div>

          {task.requirements && (
            <div style={{ marginBottom: 28 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>
                {isComp ? "Thể lệ & Yêu cầu hồ sơ dự thi" : "Yêu cầu kỹ thuật & Kết quả mong đợi"}
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--muted)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {task.requirements}
              </p>
            </div>
          )}

          {isComp && taskConfig.tracks.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>
                Chủ đề / Hạng mục dự thi ({taskConfig.tracks.length})
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {taskConfig.tracks.map((tr) => (
                  <span
                    key={tr}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      background: "rgba(2, 132, 199, 0.08)",
                      color: "#0369a1",
                      border: "1px solid rgba(2, 132, 199, 0.25)",
                    }}
                  >
                    {tr}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA SECTION */}
          <div style={{ marginTop: 32, padding: "clamp(16px, 4vw, 24px)", borderRadius: 12, background: "rgba(0,0,0,0.02)", border: "1px solid var(--border)" }}>
            {myApplication?.status === "SELECTED" ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: 16, fontWeight: 700, color: "#15803d" }}>
                    {isComp
                      ? "Đề tài của bạn đã đạt vòng sơ tuyển cấp Trường!"
                      : "Hồ sơ của nhóm bạn đã được Ban tổ chức lựa chọn!"}
                  </h4>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
                    {isComp
                      ? "Vui lòng làm theo hướng dẫn ở khung hồ sơ phía trên để gửi bài lên cổng Cuộc thi chính thức."
                      : "Ban tổ chức sẽ sớm liên hệ kết nối nhóm triển khai giải pháp."}
                  </p>
                </div>
                {isComp && taskConfig.externalUrl && (
                  <Button asChild style={{ background: "#16a34a", color: "#fff", fontWeight: 700 }}>
                    <a href={taskConfig.externalUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={15} /> Mở Cổng Cuộc thi chính thức
                    </a>
                  </Button>
                )}
              </div>
            ) : isOpenForApply ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: 16, fontWeight: 700 }}>
                    {isComp
                      ? "Sẵn sàng gửi sáng kiến tham gia vòng sơ tuyển UTT?"
                      : "Sẵn sàng giải quyết bài toán này?"}
                  </h4>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
                    {isComp
                      ? taskConfig.allowIndividual
                        ? "Gửi bài dự thi theo hình thức Cá nhân hoặc Nhóm sinh viên để được Hội đồng đánh giá & chọn cử đi thi."
                        : "Đăng ký nhóm sinh viên gửi sáng kiến tham gia vòng sơ tuyển cấp Trường."
                      : "Đăng ký nhóm sinh viên và giảng viên hướng dẫn để nhận nhiệm vụ."}
                  </p>
                </div>
                <Button
                  onClick={() => setIsModalOpen(true)}
                  style={{ background: "var(--brand-orange)", color: "#fff", fontWeight: 700, padding: "10px 24px" }}
                >
                  <Send size={16} />{" "}
                  {myApplication
                    ? "Cập nhật hồ sơ & Xác thực OTP"
                    : isComp
                    ? "Nộp bài sơ tuyển"
                    : "Đăng ký thực hiện"}
                </Button>
              </div>
            ) : (
              <div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--muted)", fontWeight: 600 }}>
                  {task.status !== "OPEN"
                    ? `Nhiệm vụ hiện ở trạng thái "${TASK_STATUS_LABELS[task.status]}", không nhận thêm đăng ký mới.`
                    : "Đã hết thời hạn đăng ký thực hiện nhiệm vụ này."}
                </p>
                <Button disabled style={{ marginTop: 12 }}>
                  Đã đóng đăng ký
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: METADATA PANEL */}
        <div style={{ minWidth: 0 }}>
          <div
            className="form-panel"
            style={{
              width: "100%",
              padding: "clamp(18px, 4vw, 24px)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <h4 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 16px 0", color: "var(--brand-orange)" }}>
              {isComp ? "THÔNG TIN CUỘC THI" : "THÔNG TIN ĐẶT HÀNG"}
            </h4>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 600 }}>
                  {isComp ? "Đơn vị tổ chức / Phát động" : "Đơn vị đặt hàng"}
                </span>
                <p style={{ fontSize: 14, fontWeight: 700, margin: "2px 0 0 0" }}>
                  {task.orderingOrganization}
                </p>
              </div>

              {task.reward && (
                <div>
                  <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 600 }}>
                    Giải thưởng / Hỗ trợ
                  </span>
                  <p style={{ fontSize: 15, fontWeight: 800, color: "#16a34a", margin: "2px 0 0 0", display: "flex", alignItems: "center", gap: 6 }}>
                    <Gift size={16} />
                    {task.reward}
                  </p>
                </div>
              )}

              {task.applicationDeadline && (
                <div>
                  <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 600 }}>
                    Hạn chót nộp hồ sơ
                  </span>
                  <p style={{ fontSize: 14, fontWeight: 600, margin: "2px 0 0 0", display: "flex", alignItems: "center", gap: 6 }}>
                    <Calendar size={15} style={{ color: "var(--brand-orange)" }} />
                    Hết ngày {formatVietnamDate(task.applicationDeadline)} (23:59)
                  </p>
                </div>
              )}

              {task.executionDeadline && (
                <div>
                  <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 600 }}>
                    Thời hạn hoàn thành
                  </span>
                  <p style={{ fontSize: 14, fontWeight: 600, margin: "2px 0 0 0", display: "flex", alignItems: "center", gap: 6 }}>
                    <Clock size={15} style={{ color: "#0ea5e9" }} />
                    {formatVietnamDate(task.executionDeadline)}
                  </p>
                </div>
              )}

              <div>
                <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 600 }}>
                  Quy định đội ngũ
                </span>
                <p style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 0 0", lineHeight: 1.5 }}>
                  {taskConfig.allowIndividual && !taskConfig.requireAdvisor ? (
                    <>
                      Đăng ký <strong>Cá nhân (1 sinh viên)</strong> hoặc <strong>Nhóm tối đa 10 thành viên</strong>. Giảng viên hướng dẫn (GVHD) là <strong>tùy chọn (khuyến khích)</strong>.
                    </>
                  ) : taskConfig.allowIndividual && taskConfig.requireAdvisor ? (
                    <>
                      Đăng ký <strong>1 đến 10 thành viên</strong>, trong đó bắt buộc có ít nhất <strong>1 Giảng viên hướng dẫn (GVHD)</strong>.
                    </>
                  ) : !taskConfig.allowIndividual && !taskConfig.requireAdvisor ? (
                    <>
                      Mỗi nhóm từ <strong>2 đến 10 sinh viên</strong> (Giảng viên hướng dẫn tùy chọn).
                    </>
                  ) : (
                    <>
                      Mỗi nhóm từ <strong>2 đến 10 người</strong>, bắt buộc có ít nhất <strong>1 Sinh viên (Trưởng nhóm)</strong> và ít nhất <strong>1 Giảng viên hướng dẫn (GVHD)</strong>.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL FORM */}
      <TaskApplicationModal
        key={`${task.id}-${myApplication?.id || "new"}-${isModalOpen ? "open" : "closed"}`}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={task}
        initialSubmitter={submitter}
        existingApplication={myApplication}
        lookupToken={typeof window !== "undefined" ? localStorage.getItem("utt_lookup_token") : null}
        onSuccess={handleApplicationSuccess}
      />

      {isPosterZoomOpen &&
        task.imageUrl &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh poster phóng to"
            onClick={() => setIsPosterZoomOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10000,
              background: "rgba(2, 6, 23, 0.88)",
              backdropFilter: "blur(4px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <button
              type="button"
              aria-label="Đóng ảnh phóng to"
              onClick={() => setIsPosterZoomOpen(false)}
              style={{
                position: "fixed",
                top: 18,
                right: 18,
                width: 40,
                height: 40,
                borderRadius: "50%",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                background: "rgba(15, 23, 42, 0.85)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={task.imageUrl}
              alt={task.title}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "94vw",
                maxHeight: "90vh",
                objectFit: "contain",
                borderRadius: 10,
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

const backBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: 0,
  font: "inherit",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  color: "var(--muted)",
  fontSize: 14,
  fontWeight: 600,
};
