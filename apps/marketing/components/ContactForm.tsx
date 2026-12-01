'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { submitContact } from '../app/actions/submit-contact';

import { FormField } from './FormField';

// Giới hạn độ dài khớp server action submit-contact.ts; trim để ô chỉ có dấu cách không lọt qua.
const schema = z.object({
  name: z.string().trim().min(1, 'Nhập tên của anh chị').max(100, 'Tên tối đa 100 ký tự'),
  contact: z
    .string()
    .trim()
    .min(1, 'Nhập email hoặc số điện thoại để chúng tôi trả lời')
    .max(200, 'Tối đa 200 ký tự'),
  message: z
    .string()
    .trim()
    .min(1, 'Nhập câu hỏi của anh chị')
    .max(2000, 'Nội dung tối đa 2000 ký tự'),
});

type FormValues = z.infer<typeof schema>;

// 16px trên điện thoại để iOS Safari không tự phóng to trang khi chạm vào ô nhập.
const INPUT =
  'border-border bg-background rounded-xl border px-3.5 font-sans text-base sm:text-[15.5px]';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), shouldFocusError: true });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    const result = await submitContact(values);
    if (result.success) {
      // Xoá form để bấm "Gửi" lần nữa không tạo lead trùng.
      reset();
      setSent(true);
    } else {
      setServerError(result.error ?? 'Chưa gửi được câu hỏi. Kiểm tra kết nối rồi thử lại.');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-3.5">
      <FormField id="contact-name" label="Tên" error={errors.name?.message}>
        {(a11y) => (
          <input
            {...register('name')}
            {...a11y}
            autoComplete="name"
            placeholder="Tên anh chị"
            className={`${INPUT} h-[50px]`}
          />
        )}
      </FormField>
      <FormField
        id="contact-contact"
        label="Email hoặc số điện thoại"
        error={errors.contact?.message}
      >
        {(a11y) => (
          <input
            {...register('contact')}
            {...a11y}
            placeholder="ten@email.com hoặc 0912 345 678"
            className={`${INPUT} h-[50px]`}
          />
        )}
      </FormField>
      <FormField id="contact-message" label="Nội dung" error={errors.message?.message}>
        {(a11y) => (
          <textarea
            {...register('message')}
            {...a11y}
            rows={4}
            placeholder="Anh chị cần hỏi gì?"
            className={`${INPUT} resize-y py-3`}
          />
        )}
      </FormField>
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-ink mt-1.5 h-[54px] w-full rounded-[13px] text-base font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? 'Đang gửi…' : 'Gửi câu hỏi'}
      </button>
      {/* Vùng thông báo luôn có sẵn trong DOM để trình đọc màn hình đọc được khi nội dung đổi. */}
      <div role="alert" className="empty:hidden">
        {serverError ? <p className="text-destructive text-sm">{serverError}</p> : null}
      </div>
      <div role="status" className="empty:hidden">
        {sent ? (
          <p className="border-primary-soft-border bg-primary-soft-100 text-primary-darker rounded-xl border p-3.5 text-[14.5px] leading-[1.55]">
            Đã nhận câu hỏi. Chúng tôi sẽ trả lời sớm.
          </p>
        ) : null}
      </div>
    </form>
  );
}
