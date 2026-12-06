import type {
  TaskDetail,
  TaskMemberOption,
  TaskStatus,
  TaskUserSummary,
} from "@/features/tasks/types";

const TUAN: TaskUserSummary = { id: 1, fullName: "Nguyễn Minh Tuấn" };
const AN: TaskUserSummary = { id: 2, fullName: "Phạm Đức An" };
const BINH: TaskUserSummary = { id: 3, fullName: "Trần Thanh Bình" };
const CHI: TaskUserSummary = { id: 4, fullName: "Lê Kim Chi" };
const BAO: TaskUserSummary = { id: 5, fullName: "Hoàng Gia Bảo" };
/** Thành viên cũ đã rời nhóm — vẫn giữ thông tin lịch sử trên nhiệm vụ đã lưu. */
const FORMER_MEMBER_HUY: TaskUserSummary = { id: 9, fullName: "Võ Quốc Huy" };
const FORMER_CREATOR_THAO: TaskUserSummary = { id: 10, fullName: "Đặng Thu Thảo" };

const GROUP_1_MEMBERS: TaskMemberOption[] = [TUAN, AN, BINH, CHI, BAO];

const GROUP_1_RAW: ReadonlyArray<{
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string;
  assignee: TaskUserSummary;
  creator: TaskUserSummary;
}> = [
  {
    id: 101,
    title: "Thiết kế giao diện đăng nhập",
    description:
      "Nghiên cứu yêu cầu người dùng và xây dựng bản vẽ thiết kế giao diện đăng nhập theo chuẩn Slate Design.\nBao gồm trạng thái kiểm tra dữ liệu đầu vào, thông báo lỗi dưới từng ô nhập và hiển thị responsive trên màn hình 360px.",
    status: "IN_PROGRESS",
    dueDate: "2026-11-30",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 102,
    title: "Thiết kế cơ sở dữ liệu",
    description: null,
    status: "TODO",
    dueDate: "2026-12-01",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 103,
    title: "Hoàn thiện tài liệu Use Case",
    description:
      "Tổng hợp đặc tả chi tiết UC10 và UC11 kèm ma trận phân quyền theo quy định nhóm.",
    status: "DONE",
    dueDate: "2026-11-25",
    assignee: FORMER_MEMBER_HUY,
    creator: TUAN,
  },
  {
    id: 104,
    title: "Rà soát hợp đồng API phân hệ nhiệm vụ",
    description: "Đối chiếu các mã lỗi 400, 403, 404 giữa backend và frontend.",
    status: "DONE",
    dueDate: "2026-11-28",
    assignee: BINH,
    creator: FORMER_CREATOR_THAO,
  },
  {
    id: 105,
    title: "Chuẩn hóa thành phần bảng và thẻ Slate",
    description: "Kiểm tra viền 1px, bo góc 6–8px và khả năng cuộn trên màn hình nhỏ.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-02",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 106,
    title: "Thiết lập đường dẫn chi tiết nhiệm vụ",
    description: null,
    status: "TODO",
    dueDate: "2026-12-02",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 107,
    title: "Kiểm tra bộ lọc tìm kiếm theo tên nhiệm vụ",
    description: "Đảm bảo bỏ khoảng trắng hai đầu và không phân biệt chữ hoa thường.",
    status: "TODO",
    dueDate: "2026-12-03",
    assignee: TUAN,
    creator: TUAN,
  },
  {
    id: 108,
    title: "Xây dựng kiểm thử hiển thị văn bản <script> an toàn",
    description: "Không thực thi <b>HTML</b> thô khi hiển thị tên hoặc mô tả nhiệm vụ.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-04",
    assignee: BINH,
    creator: TUAN,
  },
  {
    id: 109,
    title: "Rà soát luồng phân trang danh sách nhiệm vụ",
    description: "Kiểm tra chuyển trang tiếp/trước và khóa nút ở biên trang đầu, trang cuối.",
    status: "TODO",
    dueDate: "2026-12-05",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 110,
    title: "Kiểm thử xử lý lỗi 404 khi truy cập nhóm khác",
    description: null,
    status: "DONE",
    dueDate: "2026-11-29",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 111,
    title: "Viết kịch bản dữ liệu giả cho danh sách cuộc họp",
    description: "Phân loại các cuộc họp đang bình chọn và đã chốt lịch.",
    status: "DONE",
    dueDate: "2026-12-06",
    assignee: BINH,
    creator: TUAN,
  },
  {
    id: 112,
    title: "Tích hợp thông báo lỗi `problem+json` ở apiFetch",
    description: "Hiển thị thông điệp tiếng Việt thân thiện khi máy chủ trả lỗi 5xx.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-07",
    assignee: TUAN,
    creator: TUAN,
  },
  {
    id: 113,
    title: "Kiểm tra điều hướng thanh bên trong không gian nhóm",
    description: null,
    status: "TODO",
    dueDate: "2026-12-08",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 114,
    title: "Cập nhật hướng dẫn chạy thử Docker Compose",
    description: "Ghi rõ lệnh khởi động cơ sở dữ liệu PostgreSQL 17 cho cả nhóm.",
    status: "TODO",
    dueDate: "2026-12-09",
    assignee: BINH,
    creator: TUAN,
  },
  {
    id: 115,
    title: "Thiết kế luồng tải lên tài nguyên nhóm",
    description: "Giới hạn dung lượng tối đa 10MB và hiển thị tiến trình tải tệp.",
    status: "TODO",
    dueDate: "2026-12-10",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 116,
    title: "Hoàn thiện bộ lọc người phụ trách",
    description: "Tách riêng trạng thái lỗi của bộ lọc để không chặn bảng nhiệm vụ.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-11",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 117,
    title: "Rà soát khoảng cách hệ 8px trên trang tổng quan",
    description: null,
    status: "DONE",
    dueDate: "2026-12-12",
    assignee: TUAN,
    creator: TUAN,
  },
  {
    id: 118,
    title: "Chuẩn bị dữ liệu mẫu cho buổi nghiệm thu Milestone 1",
    description: "Bảo đảm có đầy đủ dữ liệu minh họa cho 5 phân hệ chính.",
    status: "TODO",
    dueDate: "2026-12-13",
    assignee: BINH,
    creator: TUAN,
  },
  {
    id: 119,
    title: "Kiểm tra múi giờ Việt Nam cho hạn chót nhiệm vụ",
    description: "Không dùng chuyển đổi Date UTC khi format ngày yyyy-MM-dd.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-14",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 120,
    title: "Tạo bộ kiểm thử tích hợp cho phân hệ xác thực",
    description: null,
    status: "TODO",
    dueDate: "2026-12-15",
    assignee: CHI,
    creator: TUAN,
  },
  {
    id: 121,
    title: "Tối ưu bố cục thẻ nhiệm vụ trên điện thoại 360px",
    description: "Đảm bảo không xuất hiện thanh cuộn ngang ngoài ý muốn.",
    status: "TODO",
    dueDate: "2026-12-16",
    assignee: AN,
    creator: TUAN,
  },
  {
    id: 122,
    title: "Gắn kết cấu trúc queryKey dùng chung cho React Query",
    description: "Giúp các issue tạo/phân công/trạng thái làm mới danh sách chính xác.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-17",
    assignee: TUAN,
    creator: TUAN,
  },
  {
    id: 123,
    title: "Kiểm tra quy tắc không import chéo giữa các feature",
    description: null,
    status: "TODO",
    dueDate: "2026-12-18",
    assignee: BINH,
    creator: TUAN,
  },
  {
    id: 124,
    title: "Đóng gói tài liệu bàn giao kiến trúc frontend",
    description: "Tổng hợp ghi chú tích hợp API thật từ backend.",
    status: "TODO",
    dueDate: "2026-12-20",
    assignee: CHI,
    creator: TUAN,
  },
];

function toDetails(
  groupId: number,
  rawList: typeof GROUP_1_RAW,
): TaskDetail[] {
  return rawList.map((item, index) => {
    const day = String(15 + (index % 10)).padStart(2, "0");
    return {
      ...item,
      groupId,
      createdAt: `2026-11-${day}T03:00:00Z`,
      updatedAt: `2026-11-${day}T09:30:00Z`,
    };
  });
}

const GROUP_3_DETAILS: TaskDetail[] = [
  {
    id: 301,
    groupId: 3,
    title: "Khảo sát tải bảng khi bộ lọc thành viên gặp sự cố",
    description: "Bảng nhiệm vụ vẫn hoạt động độc lập khi API thành viên trả lỗi.",
    status: "IN_PROGRESS",
    dueDate: "2026-12-03",
    assignee: AN,
    creator: TUAN,
    createdAt: "2026-11-25T02:00:00Z",
    updatedAt: "2026-11-26T04:15:00Z",
  },
  {
    id: 302,
    groupId: 3,
    title: "Kiểm tra tìm kiếm theo tên độc lập với bộ lọc thành viên",
    description: null,
    status: "TODO",
    dueDate: "2026-12-05",
    assignee: BINH,
    creator: TUAN,
    createdAt: "2026-11-25T05:00:00Z",
    updatedAt: "2026-11-25T05:00:00Z",
  },
  {
    id: 303,
    groupId: 3,
    title: "Xác nhận bộ lọc trạng thái hoạt động bình thường",
    description: "Người dùng vẫn lọc được Cần làm / Đang thực hiện / Hoàn thành.",
    status: "DONE",
    dueDate: "2026-12-08",
    assignee: CHI,
    creator: TUAN,
    createdAt: "2026-11-26T01:30:00Z",
    updatedAt: "2026-11-27T08:00:00Z",
  },
];

const GROUP_4_DETAILS: TaskDetail[] = [
  {
    id: 401,
    groupId: 4,
    title: "Kiểm tra giữ lỗi bộ lọc khi API tìm kiếm thất bại",
    description:
      "Dùng để kiểm chứng tổng số không tự rơi về 0 và lỗi thành viên không bị che khi đang lọc.",
    status: "TODO",
    dueDate: "2026-12-06",
    assignee: AN,
    creator: TUAN,
    createdAt: "2026-11-26T02:00:00Z",
    updatedAt: "2026-11-26T02:00:00Z",
  },
  {
    id: 402,
    groupId: 4,
    title: "Đối chiếu trạng thái tải lại thành viên sau khi bỏ lọc",
    description: null,
    status: "IN_PROGRESS",
    dueDate: "2026-12-09",
    assignee: TUAN,
    creator: TUAN,
    createdAt: "2026-11-27T04:00:00Z",
    updatedAt: "2026-11-27T04:00:00Z",
  },
];

export type MockGroupTaskStore = {
  name: string;
  myRole: "LEADER" | "MEMBER";
  members: TaskMemberOption[];
  tasks: TaskDetail[];
  memberLoadFails?: boolean;
  failOnFilteredTasks?: boolean;
};

export const MOCK_GROUP_TASK_STORES: ReadonlyMap<number, MockGroupTaskStore> =
  new Map<number, MockGroupTaskStore>([
    [1, { name: "Đồ án Công nghệ phần mềm", myRole: "LEADER", members: GROUP_1_MEMBERS, tasks: toDetails(1, GROUP_1_RAW) }],
    [2, { name: "Nhóm học tập", myRole: "MEMBER", members: [TUAN, AN], tasks: [] }],
    [3, { name: "Nhóm thiết kế", myRole: "LEADER", members: GROUP_1_MEMBERS, tasks: GROUP_3_DETAILS, memberLoadFails: true }],
    [
      4,
      {
        name: "Nhóm kiểm thử",
        myRole: "LEADER",
        members: [TUAN, AN],
        tasks: GROUP_4_DETAILS,
        failOnFilteredTasks: true,
      },
    ],
  ]);

// TODO(#17): nối API thật cho phiên và vai trò nhóm khi ghép khung nhóm.
export const mockCurrentTaskUser = TUAN;
