/** Chữ cái đầu của họ và tên, ví dụ "Nguyễn Văn An" thành "NA". */
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word.charAt(0).toLocaleUpperCase("vi")).join("");
}
