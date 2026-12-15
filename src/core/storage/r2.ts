import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const accountId = process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || "bytebites";
const publicBaseUrl = process.env.R2_PUBLIC_URL;

const isR2Configured = Boolean(
  accountId && accessKeyId && secretAccessKey && bucketName && publicBaseUrl,
);

let s3Client: S3Client | null = null;

function getR2Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKeyId!,
        secretAccessKey: secretAccessKey!,
      },
    });
  }
  return s3Client;
}

export interface UploadFileInput {
  folder: "avatars" | "generated";
  filename: string;
  body: Buffer;
  contentType: string;
}

/**
 * Uploads an image buffer to Cloudflare R2.
 * Falls back cleanly to local `public/uploads/` if R2 env credentials are not yet set,
 * keeping local demos unbreakable.
 */
export async function uploadImageToStorage({
  folder,
  filename,
  body,
  contentType,
}: UploadFileInput): Promise<string> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `${folder}/${Date.now()}-${safeName}`;

  if (isR2Configured) {
    try {
      const client = getR2Client();
      await client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
      const base = publicBaseUrl!.replace(/\/$/, "");
      return `${base}/${key}`;
    } catch (error) {
      console.error("[R2 Storage] Upload failed, falling back to local disk:", error);
    }
  }

  // Unbreakable demo fallback: store under public/uploads/<key>
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(uploadDir, { recursive: true });
    const fileNameOnly = path.basename(key);
    await writeFile(path.join(uploadDir, fileNameOnly), body);
    return `/uploads/${folder}/${fileNameOnly}`;
  } catch (fsError) {
    console.error("[Local Storage Fallback] Write failed:", fsError);
    return folder === "avatars" ? "/user.png" : "/missingImage.jpg";
  }
}
