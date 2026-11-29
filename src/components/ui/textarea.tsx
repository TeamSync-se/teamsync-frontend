import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

export function Textarea({
  label,
  error,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-label-md text-primary-text">
          {label}
        </label>
      )}
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`resize-none rounded-md border bg-surface px-3 py-2 text-body-md text-primary-text placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 ${
          error ? "border-error" : "border-border focus:border-primary-container"
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
