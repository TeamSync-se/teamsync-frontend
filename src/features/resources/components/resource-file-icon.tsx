import { File, FileArchive, FileImage, FileText, PenTool } from "lucide-react";
import { fileKindOf, type FileKind } from "../format";

const TONE_CLASSES: Record<FileKind, string> = {
  pdf: "bg-error-container text-error",
  word: "bg-primary-subtle text-primary-container",
  image: "bg-surface-container text-secondary-text",
  design: "bg-primary-subtle text-primary-container",
  archive: "bg-surface-container text-secondary-text",
  other: "bg-surface-container text-secondary-text",
};

function KindIcon({ kind, className }: { kind: FileKind; className: string }) {
  switch (kind) {
    case "pdf":
    case "word":
      return <FileText className={className} />;
    case "image":
      return <FileImage className={className} />;
    case "design":
      return <PenTool className={className} />;
    case "archive":
      return <FileArchive className={className} />;
    default:
      return <File className={className} />;
  }
}

type ResourceFileIconProps = {
  fileName: string;
  size?: "md" | "lg";
};

/** Biểu tượng theo loại tệp (đuôi của tên tệp), như cột "Tên tệp" ở prototype 4.1. */
export function ResourceFileIcon({ fileName, size = "md" }: ResourceFileIconProps) {
  const kind = fileKindOf(fileName);
  const boxSize = size === "lg" ? "size-14" : "size-10";
  const iconSize = size === "lg" ? "size-7" : "size-5";
  return (
    <span
      aria-hidden="true"
      className={`flex ${boxSize} shrink-0 items-center justify-center rounded-lg ${TONE_CLASSES[kind]}`}
    >
      <KindIcon kind={kind} className={iconSize} />
    </span>
  );
}
