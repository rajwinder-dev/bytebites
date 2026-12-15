"use server";
import {
  requestPasswordReset,
  resetPasswordWithToken,
} from "./password-reset.service";

export async function requestPasswordResetAction(email: string) {
  if (!email || !email.includes("@")) {
    return { success: false, message: "Please enter a valid email address." };
  }
  return requestPasswordReset(email);
}

export async function resetPasswordAction(token: string, newPassword: string) {
  return resetPasswordWithToken(token, newPassword);
}
