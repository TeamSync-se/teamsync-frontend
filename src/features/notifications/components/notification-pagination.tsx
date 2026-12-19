import { Button } from "@/components/ui/button";

type NotificationPaginationProps = {
  page: number;
  totalPages: number;
  totalItems: number;
  pending: boolean;
  onPage: (page: number) => void;
};

export function NotificationPagination({ page, totalPages, totalItems, pending, onPage }: NotificationPaginationProps) {
  return (
    <div className="shrink-0 space-y-2 border-t border-border p-3">
      <p className="text-label-sm text-secondary-text">{totalItems} thông báo · Trang {totalPages === 0 ? 0 : page + 1}/{totalPages}</p>
      {totalPages > 1 ? <div className="flex justify-between gap-2">
        <Button variant="secondary" onClick={() => onPage(page - 1)} disabled={pending || page === 0}>Trang trước</Button>
        <Button variant="secondary" onClick={() => onPage(page + 1)} disabled={pending || page + 1 >= totalPages}>Trang sau</Button>
      </div> : null}
    </div>
  );
}
