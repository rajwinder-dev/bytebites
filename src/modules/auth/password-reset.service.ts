import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, bitebytesUser, passwordResetTokens } from "@/core/db";
import { sendMail } from "@/core/mail/mailer";
import { buildPasswordResetEmail } from "@/core/mail/templates";
import { getUserByEmail } from "@/modules/users/user.service";

const TOKEN_EXPIRY_MINUTES = 60;

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export interface RequestPasswordResetResult {
  success: boolean;
  message: string;
  /** Provided only when SMTP is not configured (demo mode) so testers can click directly */
  demoResetUrl?: string;
}

export async function requestPasswordReset(
  email: string,
): Promise<RequestPasswordResetResult> {
  const user = await getUserByEmail(email);

  // Always return a generic success message to avoid account enumeration
  const genericMessage =
    "If an account exists for that email, a password reset link has been sent.";

  if (!user) {
    return { success: true, message: genericMessage };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000);

  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  const baseUrl = (
    process.env.NEXTAUTH_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

  const mailResult = await sendMail(
    user.email,
    buildPasswordResetEmail({
      username: user.username || "Chef",
      resetUrl,
      expiresMinutes: TOKEN_EXPIRY_MINUTES,
    }),
  );

  return {
    success: true,
    message: mailResult.fallbackLogged
      ? "Reset link generated (SMTP not configured — link logged to server console & shown below for demo)."
      : genericMessage,
    demoResetUrl: mailResult.fallbackLogged ? resetUrl : undefined,
  };
}

export async function resetPasswordWithToken(
  rawToken: string,
  newPassword: string,
): Promise<{ success: boolean; error?: string }> {
  if (!rawToken || rawToken.trim().length < 16) {
    return { success: false, error: "Invalid or missing reset token." };
  }
  if (!newPassword || newPassword.length < 6) {
    return {
      success: false,
      error: "Password must be at least 6 characters long.",
    };
  }

  const tokenHash = hashToken(rawToken.trim());
  const now = new Date();

  const [tokenRow] = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, now),
      ),
    )
    .limit(1);

  if (!tokenRow) {
    return {
      success: false,
      error: "This reset link is invalid or has expired. Please request a new one.",
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await db.transaction(async (tx) => {
    await tx
      .update(bitebytesUser)
      .set({ password: hashedPassword })
      .where(eq(bitebytesUser.id, tokenRow.userId));

    await tx
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, tokenRow.id));
  });

  return { success: true };
}
