// Hàm thuần cho trang H1 (Liên hệ từ web): đọc dòng API, nhận dạng kênh liên hệ. Lọc + tìm làm ở server.

export interface ContactLead {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
  handledAt: string | null;
}

export type ContactStatus = 'pending' | 'handled' | 'all';

export interface ContactCounts {
  pending: number;
  handled: number;
  all: number;
}

/** Dòng API trả về (payload Json) → liên hệ có đủ chuỗi, thiếu trường thì để trống thay vì vỡ giao diện. */
export function toContactLead(row: {
  id: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
  handledAt: string | null;
}): ContactLead {
  const text = (key: string) => {
    const value = row.payload?.[key];
    return typeof value === 'string' ? value.trim() : '';
  };
  return {
    id: row.id,
    name: text('name'),
    contact: text('contact'),
    message: text('message'),
    createdAt: row.createdAt,
    handledAt: row.handledAt,
  };
}

export type ContactChannel = 'email' | 'phone' | 'link' | 'text';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;

/** Kênh liên hệ khách tự gõ (tự do, không ép định dạng) → loại + link bấm được (mailto/tel/https) nếu nhận ra. */
export function contactChannel(contact: string): { channel: ContactChannel; href: string | null } {
  const value = contact.trim();
  if (EMAIL.test(value)) return { channel: 'email', href: `mailto:${value}` };
  const digits = value.replace(/[\s.()-]/g, '');
  if (/^\+?\d{9,12}$/.test(digits)) return { channel: 'phone', href: `tel:${digits}` };
  if (LINK.test(value)) {
    return { channel: 'link', href: /^https?:\/\//i.test(value) ? value : `https://${value}` };
  }
  return { channel: 'text', href: null };
}
