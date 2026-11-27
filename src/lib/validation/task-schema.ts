import { z } from "zod";
import { TaskStatus, MemberType } from "@/generated/prisma/client";
import { createSmartEmailSchema } from "./email-validator";

export const memberItemSchema = z.object({
  id: z.string().optional(),
  memberType: z.enum([MemberType.STUDENT, MemberType.ADVISOR], {
    message: "Loại thành viên phải là Sinh viên (STUDENT) hoặc GVHD (ADVISOR).",
  }),
  isLeader: z.boolean().default(false),
  fullName: z
    .string()
    .trim()
    .min(2, "Họ và tên thành viên phải có ít nhất 2 ký tự.")
    .max(100, "Họ và tên không được vượt quá 100 ký tự."),
  studentCode: z
    .string()
    .trim()
    .nullable()
    .optional(),
  className: z
    .string()
    .trim()
    .max(50, "Tên lớp không hợp lệ.")
    .nullable()
    .optional(),
  email: createSmartEmailSchema("Email thành viên không đúng định dạng."),
  phone: z
    .string()
    .trim()
    .max(20, "Số điện thoại không hợp lệ.")
    .nullable()
    .optional(),
  department: z
    .string()
    .trim()
    .max(150, "Khoa / Đơn vị không hợp lệ.")
    .nullable()
    .optional(),
  orderIndex: z.number().int().optional(),
});

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Tiêu đề nhiệm vụ phải có ít nhất 5 ký tự.")
    .max(255, "Tiêu đề không được vượt quá 255 ký tự."),
  slug: z.string().trim().optional(),
  description: z
    .string()
    .trim()
    .min(10, "Mô tả nhiệm vụ phải có ít nhất 10 ký tự."),
  requirements: z.string().trim().optional().nullable(),
  orderingOrganization: z
    .string()
    .trim()
    .min(2, "Đơn vị đặt hàng phải có ít nhất 2 ký tự.")
    .max(255, "Đơn vị đặt hàng không vượt quá 255 ký tự."),
  reward: z.string().trim().max(100).optional().nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  imageUrl: z.string().trim().optional().nullable(),
  applicationDeadline: z.string().datetime().optional().nullable(),
  executionDeadline: z.string().datetime().optional().nullable(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.DRAFT),
  taskMode: z.enum(["SINGLE_WINNER", "COMPETITION_SCREENING"]).optional(),
  allowIndividual: z.boolean().optional(),
  requireAdvisor: z.boolean().optional(),
  tracks: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  externalUrl: z.string().trim().max(1000).optional().nullable(),
  submissionGuide: z.string().trim().max(3000).optional().nullable(),
  badgeLabel: z.string().trim().max(80).optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  reason: z.string().trim().optional().nullable(),
});

export const adminUpdateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
  reason: z.string().trim().optional().nullable(),
});

export const taskApplicationSubmitSchema = z.object({
  proposal: z
    .string()
    .trim()
    .min(10, "Đề xuất giải pháp thực hiện phải có ít nhất 10 ký tự."),
  initiativeTitle: z
    .string()
    .trim()
    .max(255, "Tên sáng kiến / đề tài không vượt quá 255 ký tự.")
    .optional()
    .nullable(),
  selectedTrack: z
    .string()
    .trim()
    .max(200, "Chủ đề / Hạng mục không vượt quá 200 ký tự.")
    .optional()
    .nullable(),
  attachmentUrl: z
    .string()
    .trim()
    .max(1000, "Đường dẫn tài liệu đính kèm không hợp lệ.")
    .optional()
    .nullable(),
  fullName: z
    .string()
    .trim()
    .min(2, "Họ và tên người đăng ký phải có ít nhất 2 ký tự."),
  studentCode: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mã cán bộ / mã sinh viên."),
  className: z
    .string()
    .trim()
    .min(2, "Lớp phải có ít nhất 2 ký tự."),
  email: createSmartEmailSchema("Email không đúng định dạng."),
  phone: z.string().trim().optional().nullable(),
  major: z.string().trim().optional().nullable(),
  members: z
    .array(memberItemSchema)
    .min(1, "Hồ sơ đăng ký phải có ít nhất 1 thành viên.")
    .max(10, "Hồ sơ đăng ký chỉ được phép có tối đa 10 thành viên."),
  lookupToken: z.string().trim().optional().nullable(),
});

export const taskApplicationDraftSchema = z.object({
  proposal: z.string().trim().optional().default(""),
  initiativeTitle: z
    .string()
    .trim()
    .max(255, "Tên sáng kiến / đề tài không vượt quá 255 ký tự.")
    .optional()
    .nullable(),
  selectedTrack: z
    .string()
    .trim()
    .max(200, "Chủ đề / Hạng mục không vượt quá 200 ký tự.")
    .optional()
    .nullable(),
  attachmentUrl: z
    .string()
    .trim()
    .max(1000, "Đường dẫn tài liệu đính kèm không hợp lệ.")
    .optional()
    .nullable(),
  fullName: z
    .string()
    .trim()
    .min(2, "Họ và tên phải có ít nhất 2 ký tự."),
  studentCode: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mã cán bộ / mã sinh viên."),
  className: z
    .string()
    .trim()
    .min(2, "Lớp phải có ít nhất 2 ký tự."),
  email: createSmartEmailSchema("Email không hợp lệ."),
  phone: z.string().trim().optional().nullable(),
  major: z.string().trim().optional().nullable(),
  members: z.array(memberItemSchema).default([]),
  lookupToken: z.string().trim().optional().nullable(),
});

export const adminSelectApplicationSchema = z.object({
  adminNote: z.string().trim().optional().nullable(),
  decision: z.enum(["SELECTED", "NOT_SELECTED"]).optional().default("SELECTED"),
});
