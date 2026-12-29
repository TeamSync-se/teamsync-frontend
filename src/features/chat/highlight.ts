export type HighlightPart = {
  text: string;
  isMatch: boolean;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Tách văn bản thành các đoạn khớp và không khớp với từ khóa (không phân biệt hoa thường),
 * giữ nguyên văn khi ghép lại và an toàn với ký tự đặc biệt.
 */
export function splitByKeyword(text: string, keyword: string): HighlightPart[] {
  if (keyword === "") {
    return [{ text, isMatch: false }];
  }

  const regex = new RegExp(`(${escapeRegExp(keyword)})`, "giu");
  const rawParts = text.split(regex);
  const parts: HighlightPart[] = [];

  for (let i = 0; i < rawParts.length; i += 1) {
    const part = rawParts[i];
    if (part === "") continue;
    parts.push({ text: part, isMatch: i % 2 === 1 });
  }

  return parts.length > 0 ? parts : [{ text, isMatch: false }];
}
