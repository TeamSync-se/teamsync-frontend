import type { Metadata } from "next";
import { ProfileEditForm } from "@/features/auth/components/profile-edit-form";

export const metadata: Metadata = { title: "Chỉnh sửa thông tin cá nhân" };

export default function ProfileEditPage() {
  return <ProfileEditForm />;
}
