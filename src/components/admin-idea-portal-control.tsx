"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LockOpen, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  IdeaPortalConfig,
  IdeaPortalMode,
  formatVietnamIdeaDeadline,
  formatVietnamTimeInput,
} from "@/lib/domain/idea-portal-types";
import { formatVietnamDateInput } from "@/lib/google-drive/poster-file-utils";

interface AdminIdeaPortalControlProps {
  initialConfig: IdeaPortalConfig;
  initialIsOpen: boolean;
}

export function AdminIdeaPortalControl({
  initialConfig,
  initialIsOpen,
}: AdminIdeaPortalControlProps) {
  const router = useRouter();
  const [mode, setMode] = useState<IdeaPortalMode>(initialConfig.mode);
  const [deadlineDate, setDeadlineDate] = useState<string>(() =>
    formatVietnamDateInput(initialConfig.deadlineIso) || "2026-12-01",
  );
  const [deadlineTime, setDeadlineTime] = useState<string>(() =>
    formatVietnamTimeInput(initialConfig.deadlineIso) || "12:00",
  );
  const [closedMessage, setClosedMessage] = useState<string>(
    initialConfig.closedMessage || "",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/admin/ideas/portal-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          deadlineDate: mode === "AUTO" ? deadlineDate : undefined,
          deadlineTime: mode === "AUTO" ? deadlineTime : undefined,
          closedMessage: closedMessage.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể cập nhật trạng thái cổng nộp ý tưởng.");
        return;
      }

      setSuccessMsg(
        data.isOpen
          ? "Đã lưu: Cổng nộp ý tưởng mới Vòng 1 đang MỞ."
          : "Đã lưu: Cổng nộp ý tưởng mới Vòng 1 đã NGỪNG NHẬN HỒ SƠ.",
      );
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Lỗi mạng khi cập nhật cấu hình cổng nộp ý tưởng.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        marginBottom: 20,
        padding: "16px 20px",
        borderRadius: "10px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: initialIsOpen
                ? "rgba(22, 163, 74, 0.12)"
                : "rgba(220, 38, 38, 0.12)",
              color: initialIsOpen ? "#15803d" : "#dc2626",
              border: initialIsOpen
                ? "1px solid rgba(22, 163, 74, 0.3)"
                : "1px solid rgba(220, 38, 38, 0.3)",
            }}
          >
            {initialIsOpen ? <LockOpen size={13} /> : <Lock size={13} />}
            {initialIsOpen
              ? "Cổng Gửi ý tưởng Vòng 1: ĐANG MỞ"
              : "Cổng Gửi ý tưởng Vòng 1: ĐÃ NGỪNG NHẬN"}
          </span>

          {initialConfig.mode === "AUTO" && (
            <span style={{ fontSize: 12, color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Clock size={13} />
              Tự động đóng sau <strong>{formatVietnamIdeaDeadline(initialConfig.deadlineIso)}</strong>
            </span>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            marginBottom: 12,
            padding: "8px 12px",
            borderRadius: 6,
            background: "rgba(220, 38, 38, 0.1)",
            border: "1px solid rgba(220, 38, 38, 0.25)",
            color: "#dc2626",
            fontSize: 12.5,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            marginBottom: 12,
            padding: "8px 12px",
            borderRadius: 6,
            background: "rgba(22, 163, 74, 0.1)",
            border: "1px solid rgba(22, 163, 74, 0.25)",
            color: "#15803d",
            fontSize: 12.5,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <CheckCircle2 size={15} />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "flex-end",
        }}
      >
        <div style={{ flex: "1 1 240px", minWidth: 200 }}>
          <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4, color: "var(--muted)" }}>
            Chế độ đóng/mở cổng Gửi ý tưởng mới
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as IdeaPortalMode)}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--background)",
              fontSize: 13,
            }}
          >
            <option value="AUTO">Tự động đóng theo ngày giờ hạn chót</option>
            <option value="FORCE_CLOSED">Đóng cổng ngay lập tức</option>
            <option value="FORCE_OPEN">Luôn mở (bỏ qua ngày hạn chót)</option>
          </select>
        </div>

        {mode === "AUTO" && (
          <>
            <div style={{ flex: "0 1 170px", minWidth: 150 }}>
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4, color: "var(--muted)" }}>
                Ngày hạn chót
              </label>
              <input
                type="date"
                required
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--background)",
                  fontSize: 13,
                }}
              />
            </div>

            <div style={{ flex: "0 1 140px", minWidth: 120 }}>
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4, color: "var(--muted)" }}>
                Giờ đóng cổng (VN)
              </label>
              <input
                type="time"
                required
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--background)",
                  fontSize: 13,
                }}
              />
            </div>
          </>
        )}

        <div style={{ flex: "2 1 260px", minWidth: 220 }}>
          <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4, color: "var(--muted)" }}>
            Thông báo đóng cổng tùy chỉnh (tùy chọn)
          </label>
          <input
            type="text"
            value={closedMessage}
            onChange={(e) => setClosedMessage(e.target.value)}
            placeholder="Để trống sẽ dùng thông báo mặc định của BTC..."
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--background)",
              fontSize: 13,
            }}
          />
        </div>

        <div>
          <Button
            type="submit"
            disabled={saving}
            size="sm"
            style={{ background: "var(--brand-orange)", color: "#fff", height: 36, padding: "0 16px" }}
          >
            {saving ? "Đang lưu..." : "Lưu cài đặt cổng"}
          </Button>
        </div>
      </form>
    </div>
  );
}
