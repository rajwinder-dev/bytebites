import { eq, sql, desc } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db, bitebytesUser, type UserRow } from "@/core/db";
import { uploadImageToStorage } from "@/core/storage/r2";
import { sendMail } from "@/core/mail/mailer";
import { buildWelcomeEmail } from "@/core/mail/templates";

export type SafeUserProfile = Pick<
  UserRow,
  "id" | "email" | "username" | "image" | "userPoints" | "createdAt"
>;

export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(bitebytesUser)
    .where(eq(bitebytesUser.email, normalized))
    .orderBy(desc(bitebytesUser.id))
    .limit(1);
  if (rows[0]) return rows[0];

  // Fallback for legacy mixed-case emails in existing DB
  const exactRows = await db
    .select()
    .from(bitebytesUser)
    .where(eq(bitebytesUser.email, email.trim()))
    .orderBy(desc(bitebytesUser.id))
    .limit(1);
  return exactRows[0] ?? null;
}

export async function getUserById(userId: number): Promise<UserRow | null> {
  const rows = await db
    .select()
    .from(bitebytesUser)
    .where(eq(bitebytesUser.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function getSafeUserProfile(
  userId: number,
): Promise<SafeUserProfile | null> {
  const rows = await db
    .select({
      id: bitebytesUser.id,
      email: bitebytesUser.email,
      username: bitebytesUser.username,
      image: bitebytesUser.image,
      userPoints: bitebytesUser.userPoints,
      createdAt: bitebytesUser.createdAt,
    })
    .from(bitebytesUser)
    .where(eq(bitebytesUser.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function createUserAccount(input: {
  email: string;
  password: string | null;
  username: string;
  image?: string;
  initialPoints?: number;
}): Promise<{ user?: UserRow; error?: string }> {
  const email = input.email.trim().toLowerCase();
  const existing = await getUserByEmail(email);
  if (existing) {
    return { error: "User already exists with this email." };
  }

  const [created] = await db
    .insert(bitebytesUser)
    .values({
      email,
      password: input.password,
      username: input.username.trim(),
      image: input.image || "/user.png",
      userPoints: input.initialPoints ?? 25,
    })
    .returning();

  // Fire-and-forget welcome email via Nodemailer SMTP
  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  void sendMail(
    email,
    buildWelcomeEmail({ username: created.username || "Chef", appUrl }),
  );

  return { user: created };
}

export async function updateUserProfile(
  userId: number,
  input: {
    username?: string;
    userPoints?: number;
    avatarFile?: File | null;
  },
): Promise<SafeUserProfile> {
  const updates: Partial<typeof bitebytesUser.$inferInsert> = {};

  if (typeof input.userPoints === "number") {
    updates.userPoints = input.userPoints;
  }

  if (input.username && input.username.trim().length > 0) {
    updates.username = input.username.trim();
  }

  if (input.avatarFile && input.avatarFile.size > 0) {
    if (!input.avatarFile.type.startsWith("image/")) {
      throw new Error("The uploaded file is not an image.");
    }
    const ext = input.avatarFile.name.split(".").pop()?.toLowerCase() || "png";
    const arrayBuffer = await input.avatarFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const imageUrl = await uploadImageToStorage({
      folder: "avatars",
      filename: `user-${userId}.${ext}`,
      body: buffer,
      contentType: input.avatarFile.type,
    });
    updates.image = imageUrl;
  }

  if (Object.keys(updates).length === 0) {
    const current = await getSafeUserProfile(userId);
    if (!current) throw new Error("User not found.");
    return current;
  }

  const [updated] = await db
    .update(bitebytesUser)
    .set(updates)
    .where(eq(bitebytesUser.id, userId))
    .returning({
      id: bitebytesUser.id,
      email: bitebytesUser.email,
      username: bitebytesUser.username,
      image: bitebytesUser.image,
      userPoints: bitebytesUser.userPoints,
      createdAt: bitebytesUser.createdAt,
    });

  if (!updated) throw new Error("Failed to update user.");
  return updated;
}

export async function changeUserPassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await getUserById(userId);
  if (!user) throw new Error("User not found.");

  // If user has an existing bcrypt password, verify it first
  if (user.password && user.password !== "NOT DEFINED") {
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw new Error("Current password does not match.");
    }
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await db
    .update(bitebytesUser)
    .set({ password: hashedPassword })
    .where(eq(bitebytesUser.id, userId));
}

export async function updateUserPointsByEmail(
  email: string,
  pointsDelta: number,
): Promise<SafeUserProfile | null> {
  const user = await getUserByEmail(email);
  if (!user) throw new Error(`User not found for email: ${email}`);

  const [updated] = await db
    .update(bitebytesUser)
    .set({
      userPoints: sql`GREATEST(0, COALESCE(${bitebytesUser.userPoints}, 0) + ${Math.trunc(pointsDelta)})`,
    })
    .where(eq(bitebytesUser.id, user.id))
    .returning({
      id: bitebytesUser.id,
      email: bitebytesUser.email,
      username: bitebytesUser.username,
      image: bitebytesUser.image,
      userPoints: bitebytesUser.userPoints,
      createdAt: bitebytesUser.createdAt,
    });

  return updated ?? null;
}

export async function updateUserPointsById(
  userId: number,
  pointsDelta: number,
): Promise<SafeUserProfile | null> {
  const [updated] = await db
    .update(bitebytesUser)
    .set({
      userPoints: sql`GREATEST(0, COALESCE(${bitebytesUser.userPoints}, 0) + ${Math.trunc(pointsDelta)})`,
    })
    .where(eq(bitebytesUser.id, userId))
    .returning({
      id: bitebytesUser.id,
      email: bitebytesUser.email,
      username: bitebytesUser.username,
      image: bitebytesUser.image,
      userPoints: bitebytesUser.userPoints,
      createdAt: bitebytesUser.createdAt,
    });

  return updated ?? null;
}

export async function deleteUserAccount(userId: number): Promise<void> {
  await db.delete(bitebytesUser).where(eq(bitebytesUser.id, userId));
}
