import { createWriteStream, mkdirSync, existsSync } from "fs";
import { writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Local file storage for uploads (images, attachments).
 *
 * Files are saved under public/uploads/ and served as /uploads/<filename>.
 *
 * Migration to S3 / object storage:
 * 1. Replace saveFile body with PutObjectCommand (AWS SDK / @aws-sdk/client-s3).
 * 2. Return the public CDN/S3 URL instead of a local path.
 * 3. Keep the same function signature so callers stay unchanged.
 */
export async function saveFile(
  file: Buffer | File | Blob,
  options?: {
    filename?: string;
    subdir?: string;
  },
): Promise<string> {
  const subdir = options?.subdir ?? "";
  const uploadsDir = path.join(process.cwd(), "public", "uploads", subdir);

  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }

  let originalName = options?.filename ?? "file";
  let buffer: Buffer;

  if (Buffer.isBuffer(file)) {
    buffer = file;
  } else if (typeof File !== "undefined" && file instanceof File) {
    originalName = options?.filename ?? file.name;
    buffer = Buffer.from(await file.arrayBuffer());
  } else {
    buffer = Buffer.from(await (file as Blob).arrayBuffer());
  }

  const ext = path.extname(originalName) || "";
  const base = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
  const uniqueName = `${base}-${randomUUID()}${ext}`;
  const fullPath = path.join(uploadsDir, uniqueName);

  await writeFile(fullPath, buffer);

  const publicSegments = ["/uploads", subdir, uniqueName].filter(Boolean);
  return publicSegments.join("/").replace(/\/+/g, "/");
}

/** Stream-friendly variant for large buffers (same local strategy). */
export function saveFileStream(
  filename: string,
  subdir = "",
): { stream: ReturnType<typeof createWriteStream>; publicPath: string } {
  const uploadsDir = path.join(process.cwd(), "public", "uploads", subdir);
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = path.extname(filename) || "";
  const base = path.basename(filename, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
  const uniqueName = `${base}-${randomUUID()}${ext}`;
  const fullPath = path.join(uploadsDir, uniqueName);
  const publicPath = ["/uploads", subdir, uniqueName]
    .filter(Boolean)
    .join("/")
    .replace(/\/+/g, "/");

  return {
    stream: createWriteStream(fullPath),
    publicPath,
  };
}
