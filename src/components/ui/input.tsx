import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Nhãn hiển thị phía trên ô nhập. */
  label?: string;
  /** Thông báo lỗi tiếng Việt; có giá trị thì ô nhập chuyển sang kiểu lỗi. */
  error?: string;
  /** Biểu tượng trang trí đặt trong ô nhập, sát mép trái (ví dụ kính lúp). */
  leading?: ReactNode;
  /** Nội dung đặt trong ô nhập, sát mép phải (ví dụ nút hiện mật khẩu). */
  trailing?: ReactNode;
};

export function Input({
  label,
  error,
  leading,
  trailing,
  id,
  className = "",
  ...props
}: InputProps) {
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-label-md text-primary-text">
          {label}
        </label>
      )}
      <div className="relative flex flex-col">
        {leading && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-secondary-text"
          >
            {leading}
          </div>
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`h-10 rounded-md border bg-surface px-3 text-body-md text-primary-text placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background ${
            error ? "border-error" : "border-border focus:border-primary-container"
          } ${leading ? "pl-9" : ""} ${trailing ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1 flex items-center">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
