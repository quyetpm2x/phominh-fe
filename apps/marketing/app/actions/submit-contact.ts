'use server';

import { z } from 'zod';

import { postPublicLead } from '../../lib/backendApi';

// Backend (ContactMessageDto) chưa giới hạn độ dài nên chặn ở đây: chỉ có dấu cách coi như bỏ trống.
const submitContactSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên').max(100, 'Tên tối đa 100 ký tự'),
  contact: z
    .string()
    .trim()
    .min(1, 'Nhập email hoặc số điện thoại')
    .max(200, 'Email/số điện thoại tối đa 200 ký tự'),
  message: z.string().trim().min(1, 'Nhập nội dung').max(2000, 'Nội dung tối đa 2000 ký tự'),
});

export type SubmitContactInput = z.infer<typeof submitContactSchema>;

export interface SubmitContactResult {
  success: boolean;
  error?: string;
}

// Gọi thẳng NestJS backend POST /api/public/contact-messages (PublicLeadsController).
export async function submitContact(input: SubmitContactInput): Promise<SubmitContactResult> {
  const parsed = submitContactSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ' };
  }

  const result = await postPublicLead('contact-messages', parsed.data);
  return result.ok ? { success: true } : { success: false, error: result.error };
}
