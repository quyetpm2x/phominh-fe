import * as React from 'react';

export const COPIED_FEEDBACK_MS = 1500;

/**
 * Trả promise để nơi gọi tự bắt lỗi khi trình duyệt chặn quyền clipboard.
 * Không có Clipboard API (HTTP thường) thì trả undefined.
 */
export function useCopyFeedback() {
  const [copied, setCopied] = React.useState(false);
  const copy = React.useCallback(
    (text: string) =>
      navigator.clipboard?.writeText(text).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
      }),
    [],
  );
  return { copied, copy };
}
