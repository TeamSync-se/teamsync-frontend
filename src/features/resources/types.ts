/** Người đã tải tệp lên (`docs/api/resources.md` của backend). */
export type ResourceUploader = {
  id: number;
  fullName: string;
};

/** Một tài nguyên của nhóm; cùng dạng ở API tải lên, danh sách và chi tiết. */
export type Resource = {
  id: number;
  fileName: string;
  description: string | null;
  contentType: string;
  sizeBytes: number;
  uploader: ResourceUploader;
  createdAt: string;
};

/** URL tải xuống do backend ký, chỉ dùng được tới `expiresAt` (5 phút). */
export type ResourceDownloadUrl = {
  url: string;
  expiresAt: string;
};

/** URL xem trước do backend ký, chỉ dùng được tới `expiresAt`. */
export type ResourcePreviewUrl = {
  url: string;
  expiresAt: string;
};

/** Tham số của `GET /api/groups/{groupId}/resources`. */
export type ResourceListQuery = {
  page: number;
  size: number;
  q?: string;
};

/** Dữ liệu gửi lên ở màn 4.2: một tệp và mô tả tùy chọn. */
export type UploadResourceInput = {
  file: File;
  description: string;
};

/** Phần thông tin nhóm màn 4.2 cần (`GET /api/groups/{groupId}`). */
export type ResourceGroup = {
  id: number;
  name: string;
};
