"use server";
import { generateHash, getUserID } from "../_helper/helper";
import {
  changeUserPassword,
  createUserAccount,
  deleteUserAccount,
  getSafeUserProfile,
  updateUserPointsById,
  updateUserProfile,
} from "@/modules/users/user.service";
import {
  UpdateProfileForm,
  UpdatePasswordForm,
  SignUpForm,
} from "../_types/FormData";

async function requireUserId(): Promise<number> {
  const id = await getUserID();
  if (!id) throw new Error("You need to login.");
  return Number(id);
}

export async function signUpUser(formData: SignUpForm) {
  const { email, password, confirmPassword, username } = formData;
  if (!email || !password || !confirmPassword || !username) {
    return { error: "Please fill in all fields." };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }
  const hash = await generateHash(password);
  const result = await createUserAccount({
    email,
    password: hash,
    username,
    initialPoints: 25,
  });
  if (result.error) return { error: result.error };
  return { ...result.user, error: undefined as string | undefined };
}

export async function updateUser(data: UpdateProfileForm) {
  const userId = await requireUserId();
  const avatarFile =
    data.file && data.file.length > 0 ? data.file[0] : undefined;
  return updateUserProfile(userId, {
    username: data.username,
    userPoints: data.userPoints,
    avatarFile,
  });
}

export async function changePassword(inputData: UpdatePasswordForm) {
  const userId = await requireUserId();
  await changeUserPassword(
    userId,
    inputData.currentPassword,
    inputData.newPassword,
  );
  return { success: true };
}

export async function getUserData() {
  const id = await getUserID();
  if (!id) return {};
  const profile = await getSafeUserProfile(Number(id));
  return profile ?? {};
}

export async function claimDemoCredits(points = 25) {
  const userId = await requireUserId();
  const updated = await updateUserPointsById(userId, points);
  return { success: true, userPoints: updated?.userPoints ?? 0 };
}

export async function deleteAccount() {
  const userId = await requireUserId();
  await deleteUserAccount(userId);
  return { success: true };
}
