"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Gift,
  Users,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  History,
  X,
  Edit,
  Play,
  Ban,
  RotateCcw,
  Trash2,
  Trophy,
  ExternalLink,
  Eye,
  XCircle,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AwardImagePicker } from "@/components/award-image-picker";
import {
  TaskStatus,
  TASK_STATUS_LABELS,
  TASK_STATUS_BADGES,
  TaskApplicationStatus,
  APPLICATION_STATUS_BADGES,
} from "@/lib/domain/task-state-machine";
import {
  TaskMode,
  TaskExtendedConfig,
  TaskSubmissionMeta,
  DEFAULT_SINGLE_WINNER_CONFIG,
  getApplicationStatusLabel,
  normalizeHttpUrl,
} from "@/lib/domain/task-config-types";
import {
  formatVietnamDate,
  formatVietnamDateTime,
  formatVietnamDateInput,
  parseVietnamEndOfDayIso,
} from "@/lib/google-drive/poster-file-utils";

export interface TaskMemberAdmin {
  id: string;
  memberType: "STUDENT" | "ADVISOR";
  isLeader: boolean;
  fullName: string;
  studentCode?: string | null;
  className?: string | null;
  email: string;
  phone?: string | null;
  department?: string | null;
  orderIndex: number;
}

export interface TaskApplicationAdmin {
  id: string;
  taskId: string;
  proposal: string;
  status: TaskApplicationStatus;
  adminFeedback?: string | null;
  submissionMeta?: TaskSubmissionMeta;
  submittedAt?: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  submitter: {
    id: string;
    fullName: string;
    studentCode?: string | null;
    className?: string | null;
    email: string;
    phone?: string | null;
    department?: string | null;
  };
  members?: TaskMemberAdmin[];
}

export interface TaskHistoryItem {
  id: string;
  action: string;
  actor?: string | null;
  actorRole?: string | null;
  fromStatus?: string | null;
  toStatus?: string | null;
  reason?: string | null;
  createdAt: string | Date;
}

export interface TaskAdminDetail {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string | null;
  orderingOrganization: string;
  reward?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  taskConfig?: TaskExtendedConfig;
  applicationDeadline?: string | Date | null;
  executionDeadline?: string | Date | null;
  status: TaskStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  applications?: TaskApplicationAdmin[];
  history?: TaskHistoryItem[];
}

export interface TaskDetailClientProps {
  task: TaskAdminDetail;
}

export function AdminTaskDetailClient({ task }: TaskDetailClientProps) {
  const router = useRouter();
  const taskConfig = task.taskConfig || DEFAULT_SINGLE_WINNER_CONFIG;
  const isComp = taskConfig.mode === "COMPETITION_SCREENING";

  // Selection / Screening review modal state
  const [selectedApp, setSelectedApp] = useState<TaskApplicationAdmin | null>(null);
  const [reviewDecision, setReviewDecision] = useState<"SELECTED" | "NOT_SELECTED">("SELECTED");
  const [adminNote, setAdminNote] = useState("");
  const [selectLoading, setSelectLoading] = useState(false);
  const [selectError, setSelectError] = useState<string | null>(null);

  // Status transition modal state
  const [targetStatus, setTargetStatus] = useState<TaskStatus | null>(null);
  const [statusReason, setStatusReason] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // View member modal & Detail modal state
  const [viewingMembersApp, setViewingMembersApp] = useState<TaskApplicationAdmin | null>(null);
  const [viewingDetailApp, setViewingDetailApp] = useState<TaskApplicationAdmin | null>(null);

  // Application list search/filter state
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState<string>("ALL");
  const [appTrackFilter, setAppTrackFilter] = useState<string>("ALL");

  // Edit task modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editOrg, setEditOrg] = useState(task.orderingOrganization);
  const [editReward, setEditReward] = useState(task.reward || "");
  const [editCategory, setEditCategory] = useState(task.category || "");
  const [editImageUrl, setEditImageUrl] = useState(task.imageUrl || "");
  const [editDesc, setEditDesc] = useState(task.description);
  const [editReqs, setEditReqs] = useState(task.requirements || "");
  const [editAppDeadline, setEditAppDeadline] = useState(
    formatVietnamDateInput(task.applicationDeadline)
  );
  const [editExecDeadline, setEditExecDeadline] = useState(
    formatVietnamDateInput(task.executionDeadline)
  );
  const [editTaskMode, setEditTaskMode] = useState<TaskMode>(taskConfig.mode);
  const [editAllowIndividual, setEditAllowIndividual] = useState(taskConfig.allowIndividual);
  const [editRequireAdvisor, setEditRequireAdvisor] = useState(taskConfig.requireAdvisor);
  const [editTracksText, setEditTracksText] = useState(taskConfig.tracks.join("\n"));
  const [editExternalUrl, setEditExternalUrl] = useState(taskConfig.externalUrl || "");
  const [editSubmissionGuide, setEditSubmissionGuide] = useState(taskConfig.submissionGuide || "");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const handleOpenEditModal = () => {
    const cfg = task.taskConfig || DEFAULT_SINGLE_WINNER_CONFIG;
    setEditTitle(task.title);
    setEditOrg(task.orderingOrganization);
    setEditReward(task.reward || "");
    setEditCategory(task.category || "");
    setEditImageUrl(task.imageUrl || "");
    setEditDesc(task.description);
    setEditReqs(task.requirements || "");
    setEditAppDeadline(formatVietnamDateInput(task.applicationDeadline));
    setEditExecDeadline(formatVietnamDateInput(task.executionDeadline));
    setEditTaskMode(cfg.mode);
    setEditAllowIndividual(cfg.allowIndividual);
    setEditRequireAdvisor(cfg.requireAdvisor);
    setEditTracksText(cfg.tracks.join("\n"));
    setEditExternalUrl(cfg.externalUrl || "");
    setEditSubmissionGuide(cfg.submissionGuide || "");
    setEditError(null);
    setIsEditOpen(true);
  };

  const handleSelectEditMode = (nextMode: TaskMode) => {
    setEditTaskMode(nextMode);
    if (nextMode === "COMPETITION_SCREENING") {
      setEditAllowIndividual(true);
      setEditRequireAdvisor(false);
    } else {
      setEditAllowIndividual(false);
      setEditRequireAdvisor(true);
    }
  };

  const handleOpenReviewModal = (
    app: TaskApplicationAdmin,
    decision: "SELECTED" | "NOT_SELECTED"
  ) => {
    setSelectedApp(app);
    setReviewDecision(decision);
    setAdminNote(app.adminFeedback || "");
    setSelectError(null);
  };

  const statusBadge = TASK_STATUS_BADGES[task.status as TaskStatus] || {
    bg: "#f1f5f9",
    color: "#334155",
    border: "#cbd5e1",
  };

  const applications: TaskApplicationAdmin[] = task.applications || [];
  const history: TaskHistoryItem[] = task.history || [];

  const filteredApplications = applications.filter((app) => {
    if (appStatusFilter === "UNVERIFIED") {
      if (app.status !== "DRAFT" && app.status !== "PENDING_VERIFICATION") return false;
    } else if (appStatusFilter !== "ALL" && app.status !== appStatusFilter) {
      return false;
    }

    if (
      appTrackFilter !== "ALL" &&
      (app.submissionMeta?.selectedTrack || "") !== appTrackFilter
    ) {
      return false;
    }

    const q = appSearch.trim().toLowerCase();
    if (q) {
      const hay = [
        app.submitter.fullName,
        app.submitter.studentCode || "",
        app.submitter.email,
        app.submissionMeta?.initiativeTitle || "",
        app.submissionMeta?.selectedTrack || "",
        app.proposal,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Metrics for Ministry / Competition & Admin summary
  const officialApps = applications.filter((a) =>
    ["SUBMITTED", "SELECTED", "NOT_SELECTED"].includes(a.status)
  );
  const selectedCount = applications.filter((a) => a.status === "SELECTED").length;
  const unverifiedCount = applications.filter(
    (a) => a.status === "DRAFT" || a.status === "PENDING_VERIFICATION"
  ).length;
  let totalStudentEntries = 0;
  let totalAdvisorEntries = 0;
  const uniqueStudentKeys = new Set<string>();
  officialApps.forEach((app) => {
    (app.members || []).forEach((m) => {
      if (m.memberType === "STUDENT") {
        totalStudentEntries++;
        const key = (m.studentCode || m.email || m.fullName).trim().toUpperCase();
        if (key) uniqueStudentKeys.add(key);
      } else if (m.memberType === "ADVISOR") {
        totalAdvisorEntries++;
      }
    });
  });

  // Atomic Selection / Screening Review handler
  const handleConfirmSelect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setSelectLoading(true);
    setSelectError(null);

    try {
      const res = await fetch(
        `/api/admin/tasks/${task.id}/applications/${selectedApp.id}/select`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adminNote: adminNote.trim() || undefined,
            decision: isComp ? reviewDecision : "SELECTED",
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setSelectError(data.error || "Không thể cập nhật xét duyệt hồ sơ.");
        return;
      }

      setSelectedApp(null);
      setAdminNote("");
      router.refresh();
    } catch (err: unknown) {
      setSelectError(err instanceof Error ? err.message : "Lỗi kết nối khi xét duyệt hồ sơ.");
    } finally {
      setSelectLoading(false);
    }
  };

  // State Transition handler
  const handleStatusTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStatus) return;

    setStatusLoading(true);
    setStatusError(null);

    try {
      const res = await fetch(`/api/admin/tasks/${task.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          reason: statusReason.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusError(data.error || "Không thể chuyển trạng thái.");
        return;
      }

      setTargetStatus(null);
      setStatusReason("");
      router.refresh();
    } catch (err: unknown) {
      setStatusError(err instanceof Error ? err.message : "Lỗi mạng khi chuyển trạng thái.");
    } finally {
      setStatusLoading(false);
    }
  };

  // Edit Task handler
  const handleEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError(null);

    try {
      const editTracks = editTracksText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch(`/api/admin/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          orderingOrganization: editOrg.trim(),
          reward: editReward.trim() || null,
          category: editCategory.trim() || null,
          imageUrl: editImageUrl.trim() || null,
          description: editDesc.trim(),
          requirements: editReqs.trim() || null,
          applicationDeadline: parseVietnamEndOfDayIso(editAppDeadline),
          executionDeadline: parseVietnamEndOfDayIso(editExecDeadline),
          taskMode: editTaskMode,
          allowIndividual: editAllowIndividual,
          requireAdvisor: editRequireAdvisor,
          tracks: editTracks,
          externalUrl: normalizeHttpUrl(editExternalUrl),
          submissionGuide: editSubmissionGuide.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Không thể cập nhật.");
        return;
      }

      setIsEditOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : "Lỗi mạng khi cập nhật.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    const appWarning =
      applications.length > 0
        ? `Nhiệm vụ này đang có ${applications.length} đơn đăng ký. Bạn có chắc chắn muốn XÓA VĨNH VIỄN nhiệm vụ "${task.title}" cùng toàn bộ đơn đăng ký liên quan không?`
        : `Bạn có chắc chắn muốn XÓA VĨNH VIỄN nhiệm vụ "${task.title}" không?`;
    if (!confirm(`${appWarning}\nThao tác này không thể hoàn tác.`)) {
      return;
    }

    setStatusLoading(true);
    try {
      const res = await fetch(`/api/admin/tasks/${task.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Không thể xóa nhiệm vụ.");
        setStatusLoading(false);
        return;
      }
      router.push("/quan-tri/nhiem-vu");
      router.refresh();
    } catch {
      alert("Lỗi kết nối khi xóa nhiệm vụ.");
      setStatusLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 1200 }}>
      {/* Back button */}
      <div style={{ marginBottom: 16 }}>
        <Link
          href="/quan-tri/nhiem-vu"
          className="button button-ghost"
          style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}
        >
          <ArrowLeft size={14} /> Quay lại danh sách nhiệm vụ
        </Link>
      </div>

      {/* HEADER CARD */}
      <div
        className="form-panel"
        style={{
          padding: 24,
          borderRadius: 12,
          border: "1px solid var(--border)",
          background: "var(--surface)",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  background: isComp ? "rgba(2, 132, 199, 0.12)" : "rgba(242, 92, 5, 0.1)",
                  color: isComp ? "#0284c7" : "var(--brand-orange)",
                  border: isComp
                    ? "1px solid rgba(2, 132, 199, 0.25)"
                    : "1px solid rgba(242, 92, 5, 0.25)",
                }}
              >
                {isComp ? "🏆 Sơ tuyển Cuộc thi" : "💼 Nhiệm vụ đặt hàng"}
              </span>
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
                {TASK_STATUS_LABELS[task.status as TaskStatus] || task.status}
              </span>
              <span style={{ fontSize: 13, color: "var(--muted)" }}>
                Mã đường dẫn: <strong>/{task.slug}</strong>
              </span>
            </div>

            <h1 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 8px 0", overflowWrap: "anywhere" }}>
              {task.title}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", fontSize: 14 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Building2 size={16} style={{ color: "var(--brand-orange)" }} />
                {isComp ? "Đơn vị tổ chức:" : "Đơn vị đặt hàng:"}{" "}
                <strong>{task.orderingOrganization}</strong>
              </span>

              {task.reward && (
                <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#16a34a", fontWeight: 700 }}>
                  <Gift size={16} />
                  Giải thưởng: {task.reward}
                </span>
              )}

              {task.applicationDeadline && (
                <span style={{ fontSize: 13, color: "var(--muted)" }}>
                  Hạn ĐK: <strong>{formatVietnamDate(task.applicationDeadline)}</strong>
                </span>
              )}
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenEditModal}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Edit size={14} /> Sửa nhiệm vụ
            </Button>

            {task.status === "DRAFT" && (
              <>
                <Button
                  size="sm"
                  onClick={() => {
                    setTargetStatus(TaskStatus.OPEN);
                    setStatusReason("Ban tổ chức phê duyệt mở đăng ký nhiệm vụ.");
                  }}
                  style={{ background: "#16a34a", color: "#fff" }}
                >
                  <Play size={14} /> Mở đăng ký (OPEN)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTargetStatus(TaskStatus.CANCELLED);
                    setStatusReason("");
                  }}
                  style={{ color: "#dc2626" }}
                >
                  <Ban size={14} /> Hủy nhiệm vụ
                </Button>
              </>
            )}

            {task.status === "OPEN" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTargetStatus(TaskStatus.CLOSED);
                    setStatusReason("Đóng nhận thêm hồ sơ.");
                  }}
                >
                  Đóng đăng ký (CLOSED)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTargetStatus(TaskStatus.CANCELLED);
                    setStatusReason("");
                  }}
                  style={{ color: "#dc2626" }}
                >
                  <Ban size={14} /> Hủy nhiệm vụ
                </Button>
              </>
            )}

            {task.status === "CLOSED" && (
              <>
                <Button
                  size="sm"
                  onClick={() => {
                    setTargetStatus(TaskStatus.OPEN);
                    setStatusReason("Mở lại nhận hồ sơ đăng ký.");
                  }}
                  style={{ background: "#16a34a", color: "#fff" }}
                >
                  <RotateCcw size={14} /> Mở lại (OPEN)
                </Button>
                {isComp && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setTargetStatus(TaskStatus.COMPLETED);
                      setStatusReason("Hoàn thành vòng sơ tuyển và chọn cử đề tài dự thi.");
                    }}
                    style={{ background: "#0284c7", color: "#fff" }}
                  >
                    <CheckCircle2 size={14} /> Hoàn thành đợt sơ tuyển (COMPLETED)
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTargetStatus(TaskStatus.CANCELLED);
                    setStatusReason("");
                  }}
                  style={{ color: "#dc2626" }}
                >
                  <Ban size={14} /> Hủy nhiệm vụ
                </Button>
              </>
            )}

            {task.status === "ASSIGNED" && (
              <Button
                size="sm"
                onClick={() => {
                  setTargetStatus(TaskStatus.IN_PROGRESS);
                  setStatusReason("Nhóm bắt đầu triển khai nhiệm vụ.");
                }}
                style={{ background: "#d97706", color: "#fff" }}
              >
                Bắt đầu thực hiện (IN_PROGRESS)
              </Button>
            )}

            {task.status === "IN_PROGRESS" && (
              <Button
                size="sm"
                onClick={() => {
                  setTargetStatus(TaskStatus.COMPLETED);
                  setStatusReason("Nhiệm vụ đã hoàn thành xuất sắc.");
                }}
                style={{ background: "#16a34a", color: "#fff" }}
              >
                <CheckCircle2 size={14} /> Nghiệm thu (COMPLETED)
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              disabled={statusLoading}
              onClick={handleDeleteTask}
              style={{
                color: "#b91c1c",
                borderColor: "#fca5a5",
                background: "#fee2e2",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Trash2 size={14} /> Xóa nhiệm vụ
            </Button>
          </div>
        </div>

        {/* DETAILS SECTION */}
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 6px 0" }}>
            {isComp ? "Mô tả Cuộc thi / Sáng kiến:" : "Mô tả nhiệm vụ:"}
          </h4>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--foreground)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "0 0 16px 0" }}>
            {task.description}
          </p>

          {task.requirements && (
            <div style={{ marginBottom: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 6px 0" }}>
                {isComp ? "Thể lệ & Yêu cầu hồ sơ:" : "Yêu cầu kỹ thuật:"}
              </h4>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--muted)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: 0 }}>
                {task.requirements}
              </p>
            </div>
          )}

          {isComp && (
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: "rgba(2, 132, 199, 0.05)",
                border: "1px solid rgba(2, 132, 199, 0.2)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontSize: 13,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontWeight: 700, color: "#0369a1", display: "flex", alignItems: "center", gap: 6 }}>
                  <Trophy size={15} /> Thiết lập Sơ tuyển Cuộc thi
                </span>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>
                  Đội ngũ: <strong>{taskConfig.allowIndividual ? "1–10 người (Hỗ trợ Cá nhân)" : "2–10 người"}</strong> ·{" "}
                  GVHD: <strong>{taskConfig.requireAdvisor ? "Bắt buộc" : "Tùy chọn"}</strong>
                </span>
              </div>

              {taskConfig.tracks.length > 0 && (
                <div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", display: "block", marginBottom: 6 }}>
                    Chủ đề / Hạng mục dự thi ({taskConfig.tracks.length}):
                  </span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {taskConfig.tracks.map((tr) => (
                      <span
                        key={tr}
                        style={{
                          padding: "3px 10px",
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          background: "var(--surface)",
                          border: "1px solid rgba(2, 132, 199, 0.3)",
                          color: "#0369a1",
                        }}
                      >
                        {tr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {taskConfig.externalUrl && (
                <div>
                  <a
                    href={taskConfig.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#0284c7",
                      textDecoration: "underline",
                    }}
                  >
                    <ExternalLink size={14} /> Trang Cuộc thi / Thể lệ chính thức
                  </a>
                </div>
              )}

              {taskConfig.submissionGuide && (
                <div style={{ fontSize: 12, color: "var(--foreground)", background: "var(--surface)", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}>
                  <strong>Hướng dẫn gửi cho đề tài Đạt sơ tuyển:</strong>{" "}
                  <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{taskConfig.submissionGuide}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4 SUMMARY STAT CARDS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div style={{ padding: "16px 18px", borderRadius: 10, background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 4 }}>
            Hồ sơ chính thức (Đã xác thực OTP)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "var(--foreground)" }}>
            {officialApps.length}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            {unverifiedCount > 0 ? `+ ${unverifiedCount} chưa xác thực OTP` : `Tổng bản ghi: ${applications.length}`}
          </div>
        </div>

        <div style={{ padding: "16px 18px", borderRadius: 10, background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 4 }}>
            {isComp ? "Đề tài Đạt sơ tuyển cử đi thi" : "Nhóm được chọn"}
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>
            {selectedCount}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            {isComp ? "Chọn không giới hạn số lượng" : "Tối đa 1 nhóm thắng cuộc"}
          </div>
        </div>

        <div style={{ padding: "16px 18px", borderRadius: 10, background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 4 }}>
            Sinh viên tham gia (Báo cáo BTC)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0284c7" }}>
            {uniqueStudentKeys.size} SV
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            {totalStudentEntries} lượt SV đăng ký (theo MSSV duy nhất)
          </div>
        </div>

        <div style={{ padding: "16px 18px", borderRadius: 10, background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 4 }}>
            GVHD đồng hành
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "var(--brand-orange)" }}>
            {totalAdvisorEntries}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            Tổng lượt Giảng viên hướng dẫn
          </div>
        </div>
      </div>

      {/* APPLICATIONS SECTION */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={22} style={{ color: "var(--brand-orange)" }} />
            Danh sách hồ sơ đăng ký ({applications.length})
          </h2>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            {isComp
              ? "Quy tắc Sơ tuyển: Duyệt độc lập từng đề tài (OPEN hoặc CLOSED) · Không khóa hồ sơ khác"
              : "Quy tắc: Admin chọn 1 nhóm duy nhất · Giao dịch nguyên tử Concurrency-safe"}
          </span>
        </div>

        {/* FILTER BAR FOR APPLICATIONS */}
        {applications.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <div style={{ position: "relative", flex: "1 1 240px", minWidth: 200 }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: 11,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                }}
              />
              <input
                type="text"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Tìm theo Tên SV, MSSV, Email hoặc Tên sáng kiến..."
                style={{
                  width: "100%",
                  padding: "8px 12px 8px 34px",
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  fontSize: 13,
                }}
              />
            </div>

            <select
              value={appStatusFilter}
              onChange={(e) => setAppStatusFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--surface)",
                fontSize: 13,
              }}
            >
              <option value="ALL">Tất cả trạng thái ({applications.length})</option>
              <option value="SUBMITTED">Chờ xét duyệt (SUBMITTED)</option>
              <option value="SELECTED">
                {isComp ? "Đạt sơ tuyển (SELECTED)" : "Nhóm được chọn (SELECTED)"}
              </option>
              <option value="NOT_SELECTED">
                {isComp ? "Chưa đạt sơ tuyển (NOT_SELECTED)" : "Không được chọn"}
              </option>
              <option value="UNVERIFIED">Chưa xác thực OTP</option>
            </select>

            {isComp && taskConfig.tracks.length > 0 && (
              <select
                value={appTrackFilter}
                onChange={(e) => setAppTrackFilter(e.target.value)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  fontSize: 13,
                }}
              >
                <option value="ALL">Tất cả chủ đề</option>
                {taskConfig.tracks.map((tr) => (
                  <option key={tr} value={tr}>
                    {tr}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {applications.length === 0 ? (
          <div className="form-panel" style={{ textAlign: "center", padding: "40px 20px" }}>
            <FileText size={40} style={{ margin: "0 auto 10px", color: "var(--muted)" }} />
            <p style={{ margin: 0, color: "var(--muted)" }}>Chưa có nhóm nào nộp đơn đăng ký cho nhiệm vụ này.</p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="form-panel" style={{ textAlign: "center", padding: "36px 20px" }}>
            <FileText size={34} style={{ margin: "0 auto 8px", color: "var(--muted)" }} />
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
              Không có hồ sơ nào khớp bộ lọc hiện tại.
            </p>
          </div>
        ) : (
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              overflowX: "auto",
            }}
          >
            <table style={{ width: "100%", minWidth: 740, borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr
                  style={{
                    background: "var(--background)",
                    borderBottom: "1px solid var(--border)",
                    textAlign: "left",
                    color: "var(--muted)",
                    whiteSpace: "nowrap",
                  }}
                >
                  <th style={{ padding: "12px 16px" }}>Người đại diện / Trưởng nhóm</th>
                  <th style={{ padding: "12px 16px" }}>Quy mô nhóm</th>
                  <th style={{ padding: "12px 16px" }}>
                    {isComp ? "Tên sáng kiến & Thuyết minh" : "Đề xuất giải pháp"}
                  </th>
                  <th style={{ padding: "12px 16px" }}>Trạng thái</th>
                  <th style={{ padding: "12px 16px" }}>Thời gian nộp</th>
                  <th style={{ padding: "12px 16px", textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => {
                  const badge = APPLICATION_STATUS_BADGES[app.status as TaskApplicationStatus] || {
                    bg: "#f1f5f9",
                    color: "#334155",
                    border: "#cbd5e1",
                  };
                  const svCount = app.members?.filter((m: TaskMemberAdmin) => m.memberType === "STUDENT").length || 0;
                  const gvCount = app.members?.filter((m: TaskMemberAdmin) => m.memberType === "ADVISOR").length || 0;
                  const isReviewableInComp =
                    isComp &&
                    ["OPEN", "CLOSED", "IN_PROGRESS"].includes(task.status) &&
                    ["SUBMITTED", "SELECTED", "NOT_SELECTED"].includes(app.status);

                  return (
                    <tr key={app.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ fontWeight: 700 }}>{app.submitter.fullName}</div>
                        <div style={{ fontSize: 11, color: "var(--muted)" }}>
                          MSSV: {app.submitter.studentCode} · {app.submitter.className}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--muted)" }}>
                          {app.submitter.email}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          onClick={() => setViewingMembersApp(app)}
                          style={{
                            background: "var(--background)",
                            border: "1px solid var(--border)",
                            borderRadius: 6,
                            padding: "4px 8px",
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 600,
                            display: "inline-flex",
                            alignItems: "center",
                            whiteSpace: "nowrap",
                            gap: 4,
                          }}
                        >
                          <Users size={12} />
                          {app.members?.length || 0} người ({svCount} SV, {gvCount} GVHD)
                        </button>
                      </td>

                      <td style={{ padding: "14px 16px", maxWidth: 320 }}>
                        <button
                          type="button"
                          onClick={() => setViewingDetailApp(app)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            margin: 0,
                            textAlign: "left",
                            cursor: "pointer",
                            width: "100%",
                            font: "inherit",
                            color: "inherit",
                          }}
                          title="Nhấn để xem toàn bộ đề xuất"
                        >
                          {app.submissionMeta?.initiativeTitle && (
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: "#0369a1",
                                marginBottom: 2,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {app.submissionMeta.initiativeTitle}
                            </div>
                          )}
                          {app.submissionMeta?.selectedTrack && (
                            <div style={{ marginBottom: 4 }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  fontSize: 10,
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  background: "rgba(2, 132, 199, 0.1)",
                                  color: "#0284c7",
                                }}
                              >
                                {app.submissionMeta.selectedTrack}
                              </span>
                            </div>
                          )}
                          <div
                            style={{
                              fontSize: 12,
                              color: "var(--foreground)",
                              lineHeight: 1.4,
                              overflow: "hidden",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {app.proposal}
                          </div>
                          <span style={{ fontSize: 11, color: "var(--brand-orange)", fontWeight: 600, marginTop: 3, display: "inline-block" }}>
                            Đọc toàn văn →
                          </span>
                        </button>
                      </td>

                      <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                        <span
                          style={{
                            display: "inline-block",
                            whiteSpace: "nowrap",
                            padding: "3px 10px",
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          {getApplicationStatusLabel(app.status, taskConfig.mode)}
                        </span>
                      </td>

                      <td style={{ padding: "14px 16px", color: "var(--muted)", fontSize: 12, whiteSpace: "nowrap" }}>
                        {formatVietnamDateTime(app.submittedAt || app.createdAt)}
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setViewingDetailApp(app)}
                            style={{ fontSize: 12, height: 32, padding: "0 10px", whiteSpace: "nowrap" }}
                          >
                            <Eye size={13} /> Chi tiết
                          </Button>

                          {isComp ? (
                            isReviewableInComp ? (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleOpenReviewModal(app, "SELECTED")}
                                  style={{
                                    background: app.status === "SELECTED" ? "#15803d" : "#16a34a",
                                    color: "#fff",
                                    fontWeight: 600,
                                    fontSize: 12,
                                    height: 32,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <CheckCircle2 size={14} />{" "}
                                  {app.status === "SELECTED" ? "Sửa nhận xét đạt" : "Duyệt đi thi"}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOpenReviewModal(app, "NOT_SELECTED")}
                                  style={{
                                    color: "#b91c1c",
                                    borderColor: "#fca5a5",
                                    fontWeight: 600,
                                    fontSize: 12,
                                    height: 32,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <XCircle size={14} />{" "}
                                  {app.status === "NOT_SELECTED" ? "Sửa lý do" : "Chưa đạt"}
                                </Button>
                              </>
                            ) : null
                          ) : app.status === "SELECTED" ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                whiteSpace: "nowrap",
                                gap: 4,
                                color: "#16a34a",
                                fontWeight: 700,
                                fontSize: 12,
                              }}
                            >
                              <CheckCircle2 size={16} /> Nhóm được chọn
                            </span>
                          ) : task.status === "OPEN" && app.status === "SUBMITTED" ? (
                            <Button
                              size="sm"
                              onClick={() => handleOpenReviewModal(app, "SELECTED")}
                              style={{
                                background: "#16a34a",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 12,
                                height: 32,
                                whiteSpace: "nowrap",
                              }}
                            >
                              <CheckCircle2 size={14} /> Chọn nhóm này
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AUDIT / HISTORY TIMELINE */}
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <History size={20} style={{ color: "var(--brand-orange)" }} />
          Nhật ký thay đổi & Truy vết ({history.length})
        </h2>

        {history.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Chưa có bản ghi nhật ký.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {history.map((h) => (
              <div
                key={h.id}
                style={{
                  padding: "12px 16px",
                  borderRadius: 8,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  fontSize: 13,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <div>
                  <span style={{ fontWeight: 700, color: "var(--brand-orange)", marginRight: 8 }}>
                    {h.action}
                  </span>
                  <span>{h.reason || "Cập nhật hệ thống"}</span>
                </div>
                <div style={{ color: "var(--muted)", fontSize: 12 }}>
                  {formatVietnamDateTime(h.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: VIEW MEMBERS BREAKDOWN */}
      {viewingMembersApp && (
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
          }}
        >
          <div
            className="form-panel"
            style={{
              width: "100%",
              maxWidth: 680,
              maxHeight: "85vh",
              overflowY: "auto",
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 24,
              position: "relative",
            }}
          >
            <button
              onClick={() => setViewingMembersApp(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 4px 0" }}>
              Danh sách thành viên nhóm: {viewingMembersApp.submitter.fullName}
            </h3>
            <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>
              Tổng số: <strong>{viewingMembersApp.members?.length || 0} thành viên</strong>
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {viewingMembersApp.members?.map((m: TaskMemberAdmin, idx: number) => (
                <div
                  key={m.id || idx}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    background: m.isLeader
                      ? "rgba(242, 92, 5, 0.05)"
                      : m.memberType === "ADVISOR"
                      ? "rgba(14, 165, 233, 0.05)"
                      : "transparent",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                      {m.fullName}
                      {m.isLeader && (
                        <span
                          style={{
                            fontSize: 10,
                            padding: "1px 6px",
                            borderRadius: 4,
                            background: "var(--brand-orange)",
                            color: "#fff",
                            fontWeight: 700,
                          }}
                        >
                          TRƯỞNG NHÓM
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: 10,
                          padding: "1px 6px",
                          borderRadius: 4,
                          background: m.memberType === "ADVISOR" ? "#e0f2fe" : "#f1f5f9",
                          color: m.memberType === "ADVISOR" ? "#0369a1" : "#334155",
                          fontWeight: 600,
                        }}
                      >
                        {m.memberType === "ADVISOR" ? "GVHD" : "SINH VIÊN"}
                      </span>
                    </div>

                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                      {m.memberType === "STUDENT"
                        ? `MSSV: ${m.studentCode || "—"} · Lớp: ${m.className || "—"}`
                        : `Khoa / Bộ môn: ${m.department || "—"}`}
                      {m.phone ? ` · SĐT: ${m.phone}` : ""}
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {m.email}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VIEW FULL APPLICATION DETAIL */}
      {viewingDetailApp && (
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
              maxWidth: 760,
              maxHeight: "88vh",
              overflowY: "auto",
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 24,
              position: "relative",
            }}
          >
            <button
              onClick={() => setViewingDetailApp(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <p className="eyebrow" style={{ marginBottom: 4 }}>
              CHI TIẾT HỒ SƠ ĐĂNG KÝ
            </p>
            <h3 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 8px 0", paddingRight: 28, overflowWrap: "anywhere" }}>
              {viewingDetailApp.submissionMeta?.initiativeTitle ||
                `Hồ sơ của ${viewingDetailApp.submitter.fullName}`}
            </h3>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
              <span
                style={{
                  padding: "3px 10px",
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  background:
                    APPLICATION_STATUS_BADGES[viewingDetailApp.status]?.bg || "#f1f5f9",
                  color:
                    APPLICATION_STATUS_BADGES[viewingDetailApp.status]?.color || "#334155",
                  border: `1px solid ${
                    APPLICATION_STATUS_BADGES[viewingDetailApp.status]?.border || "#cbd5e1"
                  }`,
                }}
              >
                {getApplicationStatusLabel(viewingDetailApp.status, taskConfig.mode)}
              </span>

              {viewingDetailApp.submissionMeta?.selectedTrack && (
                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: "rgba(2, 132, 199, 0.1)",
                    color: "#0284c7",
                    border: "1px solid rgba(2, 132, 199, 0.25)",
                  }}
                >
                  Chủ đề: {viewingDetailApp.submissionMeta.selectedTrack}
                </span>
              )}

              <span style={{ fontSize: 12, color: "var(--muted)" }}>
                Nộp lúc: {formatVietnamDateTime(viewingDetailApp.submittedAt || viewingDetailApp.createdAt)}
              </span>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: "var(--background)",
                border: "1px solid var(--border)",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", marginBottom: 6 }}>
                Toàn văn thuyết minh / Đề xuất giải pháp
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.65, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {viewingDetailApp.proposal}
              </div>
            </div>

            {viewingDetailApp.submissionMeta?.attachmentUrl && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "rgba(2, 132, 199, 0.06)",
                  border: "1px solid rgba(2, 132, 199, 0.2)",
                  marginBottom: 16,
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <span style={{ fontWeight: 600, color: "#0369a1" }}>
                  Tài liệu thuyết minh / Slide / Video đính kèm:
                </span>
                <a
                  href={viewingDetailApp.submissionMeta.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#0284c7",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    textDecoration: "underline",
                    overflowWrap: "anywhere",
                  }}
                >
                  Mở liên kết tài liệu <ExternalLink size={14} />
                </a>
              </div>
            )}

            {viewingDetailApp.adminFeedback && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "rgba(242, 92, 5, 0.06)",
                  border: "1px solid rgba(242, 92, 5, 0.25)",
                  marginBottom: 16,
                  fontSize: 13,
                }}
              >
                <strong>Nhận xét / Phản hồi quản trị:</strong>{" "}
                <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {viewingDetailApp.adminFeedback}
                </span>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                Thành viên tham gia ({viewingDetailApp.members?.length || 0} người)
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {viewingDetailApp.members?.map((m: TaskMemberAdmin, idx: number) => (
                  <div
                    key={m.id || idx}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      background: m.isLeader ? "rgba(242, 92, 5, 0.04)" : "transparent",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 6,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{m.fullName}</strong>{" "}
                      <span style={{ color: "var(--muted)" }}>
                        ({m.memberType === "ADVISOR" ? "GVHD" : m.isLeader ? "SV Trưởng nhóm" : "Sinh viên"})
                      </span>
                      <div style={{ color: "var(--muted)", marginTop: 2 }}>
                        {m.memberType === "STUDENT"
                          ? `MSSV: ${m.studentCode || "—"} · Lớp: ${m.className || "—"}`
                          : `Đơn vị: ${m.department || "—"}`}
                        {m.phone ? ` · SĐT: ${m.phone}` : ""}
                      </div>
                    </div>
                    <div style={{ color: "var(--muted)" }}>{m.email}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap", borderTop: "1px solid var(--border)", paddingTop: 14 }}>
              {isComp &&
                ["OPEN", "CLOSED", "IN_PROGRESS"].includes(task.status) &&
                ["SUBMITTED", "SELECTED", "NOT_SELECTED"].includes(viewingDetailApp.status) && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const target = viewingDetailApp;
                        setViewingDetailApp(null);
                        handleOpenReviewModal(target, "NOT_SELECTED");
                      }}
                      style={{ color: "#b91c1c", borderColor: "#fca5a5" }}
                    >
                      <XCircle size={14} /> Chưa đạt sơ tuyển
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const target = viewingDetailApp;
                        setViewingDetailApp(null);
                        handleOpenReviewModal(target, "SELECTED");
                      }}
                      style={{ background: "#16a34a", color: "#fff" }}
                    >
                      <CheckCircle2 size={14} /> Duyệt đi thi (SELECTED)
                    </Button>
                  </>
                )}

              {!isComp && task.status === "OPEN" && viewingDetailApp.status === "SUBMITTED" && (
                <Button
                  size="sm"
                  onClick={() => {
                    const target = viewingDetailApp;
                    setViewingDetailApp(null);
                    handleOpenReviewModal(target, "SELECTED");
                  }}
                  style={{ background: "#16a34a", color: "#fff" }}
                >
                  <CheckCircle2 size={14} /> Chọn nhóm này
                </Button>
              )}

              <Button type="button" variant="outline" size="sm" onClick={() => setViewingDetailApp(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRM SELECTION OR COMPETITION SCREENING REVIEW */}
      {selectedApp && (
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
          }}
        >
          <div
            className="form-panel"
            style={{
              width: "100%",
              maxWidth: 580,
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 24,
              position: "relative",
            }}
          >
            <button
              onClick={() => setSelectedApp(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h3
              style={{
                fontSize: 18,
                fontWeight: 700,
                margin: "0 0 12px 0",
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: isComp && reviewDecision === "NOT_SELECTED" ? "#dc2626" : "#16a34a",
              }}
            >
              {isComp && reviewDecision === "NOT_SELECTED" ? (
                <XCircle size={22} />
              ) : (
                <ShieldCheck size={22} />
              )}
              {isComp
                ? reviewDecision === "SELECTED"
                  ? "Xác nhận duyệt đề tài Đạt sơ tuyển cử đi thi"
                  : "Xác nhận đánh dấu hồ sơ Chưa đạt sơ tuyển"
                : "Xác nhận chọn nhóm thực hiện nhiệm vụ"}
            </h3>

            <p style={{ fontSize: 14, lineHeight: 1.5, margin: "0 0 16px 0" }}>
              {isComp ? (
                <>
                  Bạn đang xét duyệt đề tài{" "}
                  {selectedApp.submissionMeta?.initiativeTitle ? (
                    <strong>&ldquo;{selectedApp.submissionMeta.initiativeTitle}&rdquo;</strong>
                  ) : (
                    <>của <strong>{selectedApp.submitter.fullName}</strong></>
                  )}{" "}
                  (Đại diện: <strong>{selectedApp.submitter.fullName}</strong> · MSSV:{" "}
                  {selectedApp.submitter.studentCode}) cho cuộc thi <strong>&ldquo;{task.title}&rdquo;</strong>.
                </>
              ) : (
                <>
                  Bạn đang chọn nhóm của <strong>{selectedApp.submitter.fullName}</strong> (MSSV:{" "}
                  {selectedApp.submitter.studentCode}) để thực hiện nhiệm vụ{" "}
                  <strong>&ldquo;{task.title}&rdquo;</strong>.
                </>
              )}
            </p>

            {isComp ? (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 8,
                  background: "rgba(2, 132, 199, 0.06)",
                  border: "1px solid rgba(2, 132, 199, 0.25)",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                <strong>Cơ chế Sơ tuyển Cuộc thi (Multi-Select):</strong>
                <ul style={{ margin: "6px 0 0 0", paddingLeft: 18 }}>
                  <li>
                    Hồ sơ này sẽ chuyển sang trạng thái{" "}
                    <strong>
                      {reviewDecision === "SELECTED"
                        ? "SELECTED (Đạt sơ tuyển cử đi thi)"
                        : "NOT_SELECTED (Chưa đạt sơ tuyển)"}
                    </strong>
                    .
                  </li>
                  <li>Các hồ sơ khác KHÔNG bị ảnh hưởng và cuộc thi vẫn mở cho tới khi Admin đóng/kết thúc.</li>
                  <li>
                    Hệ thống tự động gửi email thông báo kết quả (kèm góp ý &amp; hướng dẫn nộp bài chính thức nếu đạt) tới tác giả.
                  </li>
                </ul>
              </div>
            ) : (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 8,
                  background: "rgba(242, 92, 5, 0.06)",
                  border: "1px solid rgba(242, 92, 5, 0.2)",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                <strong>Cam kết Invariant Concurrency:</strong>
                <ul style={{ margin: "6px 0 0 0", paddingLeft: 18 }}>
                  <li>Nhiệm vụ chuyển sang trạng thái <strong>ASSIGNED</strong> (Đã giao nhóm).</li>
                  <li>Đơn này trở thành <strong>SELECTED</strong>.</li>
                  <li>Mọi đơn khác chuyển sang <strong>NOT_SELECTED</strong>.</li>
                  <li>Khóa giao dịch DB PostgreSQL ngăn chặn tranh chấp cùng lúc.</li>
                </ul>
              </div>
            )}

            {selectError && (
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
                <span>{selectError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmSelect}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                  {isComp
                    ? "Nhận xét / Góp ý của Hội đồng gửi kèm email (tùy chọn)"
                    : "Ghi chú / Nhắn gửi tới nhóm (tùy chọn)"}
                </label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder={
                    isComp
                      ? reviewDecision === "SELECTED"
                        ? "Góp ý chỉnh sửa trước khi gửi lên cổng chính thức của Bộ Nội vụ / Dân trí..."
                        : "Lý do chưa đạt hoặc gợi ý cải thiện để thí sinh hoàn thiện..."
                      : "Ghi chú phản hồi gửi kèm qua email..."
                  }
                  style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedApp(null)}
                  disabled={selectLoading}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={selectLoading}
                  style={{
                    background: isComp && reviewDecision === "NOT_SELECTED" ? "#dc2626" : "#16a34a",
                    color: "#fff",
                  }}
                >
                  {selectLoading
                    ? "Đang xử lý..."
                    : isComp
                    ? reviewDecision === "SELECTED"
                      ? "Xác nhận Duyệt đi thi"
                      : "Xác nhận Chưa đạt"
                    : "Xác nhận chọn nhóm này"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STATE TRANSITION */}
      {targetStatus && (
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
          }}
        >
          <div
            className="form-panel"
            style={{
              width: "100%",
              maxWidth: 520,
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 24,
              position: "relative",
            }}
          >
            <button
              onClick={() => setTargetStatus(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 10px 0" }}>
              Chuyển trạng thái sang "{TASK_STATUS_LABELS[targetStatus]}"
            </h3>
            <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 16px 0" }}>
              Trạng thái hiện tại: <strong>{TASK_STATUS_LABELS[task.status as TaskStatus]}</strong>.
            </p>

            {statusError && (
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
                <span>{statusError}</span>
              </div>
            )}

            <form onSubmit={handleStatusTransition}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Lý do / Ghi chú {targetStatus === TaskStatus.CANCELLED ? "*" : "(tùy chọn)"}
                </label>
                <textarea
                  required={targetStatus === TaskStatus.CANCELLED}
                  rows={3}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder={
                    targetStatus === TaskStatus.CANCELLED
                      ? "Bắt buộc nhập lý do hủy nhiệm vụ..."
                      : "Ghi chú lý do chuyển trạng thái..."
                  }
                  style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTargetStatus(null)}
                  disabled={statusLoading}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={statusLoading}
                  style={{
                    background:
                      targetStatus === TaskStatus.CANCELLED
                        ? "#dc2626"
                        : "var(--brand-orange)",
                    color: "#fff",
                  }}
                >
                  {statusLoading ? "Đang xử lý..." : "Xác nhận chuyển trạng thái"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT TASK */}
      {isEditOpen && (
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
              maxWidth: 720,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "var(--surface)",
              borderRadius: 14,
              border: "1px solid var(--border)",
              padding: 24,
              position: "relative",
            }}
          >
            <button
              onClick={() => setIsEditOpen(false)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 16px 0" }}>
              Cập nhật thông tin nhiệm vụ
            </h3>

            {editError && (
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
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditTask}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Loại hình phát động
                  </label>
                  <div className="resp-grid-2">
                    <button
                      type="button"
                      onClick={() => handleSelectEditMode("SINGLE_WINNER")}
                      style={{
                        textAlign: "left",
                        padding: "8px 10px",
                        borderRadius: 8,
                        border:
                          editTaskMode === "SINGLE_WINNER"
                            ? "2px solid var(--brand-orange)"
                            : "1px solid var(--border)",
                        background:
                          editTaskMode === "SINGLE_WINNER"
                            ? "rgba(242, 92, 5, 0.08)"
                            : "var(--background)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 12 }}>💼 Nhiệm vụ đặt hàng (Chọn 1)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectEditMode("COMPETITION_SCREENING")}
                      style={{
                        textAlign: "left",
                        padding: "8px 10px",
                        borderRadius: 8,
                        border:
                          editTaskMode === "COMPETITION_SCREENING"
                            ? "2px solid #0284c7"
                            : "1px solid var(--border)",
                        background:
                          editTaskMode === "COMPETITION_SCREENING"
                            ? "rgba(2, 132, 199, 0.08)"
                            : "var(--background)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 12 }}>🏆 Sơ tuyển Cuộc thi (Chọn nhiều)</div>
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    Tiêu đề nhiệm vụ / Cuộc thi *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div className="resp-grid-2">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      {editTaskMode === "COMPETITION_SCREENING"
                        ? "Đơn vị tổ chức / Phát động *"
                        : "Đơn vị đặt hàng *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={editOrg}
                      onChange={(e) => setEditOrg(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Giải thưởng / Tài trợ
                    </label>
                    <input
                      type="text"
                      value={editReward}
                      onChange={(e) => setEditReward(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>
                </div>

                <div className="resp-grid-3">
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Lĩnh vực / Chuyên ngành
                    </label>
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      placeholder="VD: CNTT, Logistics, IoT..."
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Hạn chót đăng ký (đến 23:59)
                    </label>
                    <input
                      type="date"
                      value={editAppDeadline}
                      onChange={(e) => setEditAppDeadline(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                      Hạn hoàn thành
                    </label>
                    <input
                      type="date"
                      value={editExecDeadline}
                      onChange={(e) => setEditExecDeadline(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  </div>
                </div>

                {editTaskMode === "COMPETITION_SCREENING" && (
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      background: "rgba(2, 132, 199, 0.05)",
                      border: "1px solid rgba(2, 132, 199, 0.25)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={editAllowIndividual}
                        onChange={(e) => setEditAllowIndividual(e.target.checked)}
                      />
                      <span>Cho phép đăng ký Cá nhân (1 sinh viên) hoặc Nhóm (1–10 người)</span>
                    </label>

                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={editRequireAdvisor}
                        onChange={(e) => setEditRequireAdvisor(e.target.checked)}
                      />
                      <span>Bắt buộc phải có Giảng viên hướng dẫn (GVHD)</span>
                    </label>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Chủ đề / Hạng mục dự thi (mỗi dòng 1 chủ đề)
                      </label>
                      <textarea
                        rows={3}
                        value={editTracksText}
                        onChange={(e) => setEditTracksText(e.target.value)}
                        style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13 }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Link Website / Thể lệ chính thức
                      </label>
                      <input
                        type="text"
                        value={editExternalUrl}
                        onChange={(e) => setEditExternalUrl(e.target.value)}
                        placeholder="dantri.com.vn/... (tự động thêm https://)"
                        style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13 }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 }}>
                        Hướng dẫn nộp bài gửi cho đề tài Đạt sơ tuyển
                      </label>
                      <textarea
                        rows={2}
                        value={editSubmissionGuide}
                        onChange={(e) => setEditSubmissionGuide(e.target.value)}
                        style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)", fontSize: 13 }}
                      />
                    </div>
                  </div>
                )}

                <AwardImagePicker
                  label="Ảnh bìa minh họa Nhiệm vụ / Cuộc thi"
                  value={editImageUrl}
                  onChange={setEditImageUrl}
                />

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    Mô tả bài toán *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 4 }}>
                    Yêu cầu kỹ thuật
                  </label>
                  <textarea
                    rows={3}
                    value={editReqs}
                    onChange={(e) => setEditReqs(e.target.value)}
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)" }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditOpen(false)}
                    disabled={editLoading}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={editLoading}
                    style={{ background: "var(--brand-orange)", color: "#fff" }}
                  >
                    {editLoading ? "Đang lưu..." : "Lưu thay đổi"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
