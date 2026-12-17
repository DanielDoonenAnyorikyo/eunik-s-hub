import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ConfigError } from "./errors";
import { isR2Configured } from "./env";

let client: S3Client | null = null;

function getClient() {
  if (!isR2Configured()) throw new ConfigError("Image storage (Cloudflare R2) is not configured.");
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}

const publicBase = () => (process.env.R2_PUBLIC_URL as string).replace(/\/+$/, "");

export type ImageKind = { mime: string; ext: string };

/** Detects the real image type from file bytes (never trusts the client-supplied type). */
export function sniffImage(b: Buffer): ImageKind | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (b.subarray(4, 8).toString("ascii") === "ftyp" && ["avif", "avis"].includes(b.subarray(8, 12).toString("ascii"))) return { mime: "image/avif", ext: "avif" };
  return null;
}

export async function uploadImage(body: Buffer, kind: ImageKind) {
  const key = `products/${randomUUID()}.${kind.ext}`;
  await getClient().send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: kind.mime,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return { key, url: `${publicBase()}/${key}` };
}

export async function deleteImageByUrl(url: string) {
  if (!isR2Configured()) return;
  const base = `${publicBase()}/`;
  if (!url.startsWith(base)) return;
  try {
    await getClient().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: url.slice(base.length) }));
  } catch (e) {
    console.error("Failed to delete image", e);
  }
}
