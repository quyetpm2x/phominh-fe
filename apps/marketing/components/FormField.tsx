interface FieldA11yProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

// Nhãn + ô nhập + lỗi: gắn nhãn bằng htmlFor, nối lỗi vào ô qua aria-describedby/aria-invalid
// để trình đọc màn hình đọc lỗi khi focus vào ô.
export function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: (a11y: FieldA11yProps) => React.ReactNode;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error ? (
        <span id={errorId} className="text-destructive text-sm">
          {error}
        </span>
      ) : null}
    </div>
  );
}
