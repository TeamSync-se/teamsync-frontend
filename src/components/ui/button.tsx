import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  /** `sm` cao 32px cho nút trong bảng, danh sách. Không đè chiều cao bằng className. */
  size?: "md" | "sm";
};

const VARIANT_CLASSES = {
  primary:
    "bg-primary-container text-on-primary hover:bg-primary-hover border border-transparent",
  secondary:
    "bg-surface text-primary-text border border-border hover:bg-background",
  danger: "bg-error text-on-error hover:bg-error/90 border border-transparent",
} as const;

const SIZE_CLASSES = {
  md: "h-10 px-4 text-label-md",
  sm: "h-8 px-3 text-label-sm",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 disabled:cursor-not-allowed disabled:opacity-50 ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
