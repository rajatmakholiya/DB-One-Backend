import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: process.env.AWS_REGION });
const bucket = process.env.AWS_S3_BUCKET!;

export async function getPresignedPutUrl(
  key: string,
  mimeType: string,
  visibility: "public" | "private" = "private"
) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key.trim(),
    ContentType: mimeType,
    ACL: visibility === "public" ? "public-read" : "private",
  });
  return getSignedUrl(s3, command, { expiresIn: 3600 });
}

export async function uploadBufferToS3(
  buffer: Buffer,
  key: string,
  mimeType: string,
  visibility: "public" | "private" = "private"
) {
  const cleanVisibility = (visibility ?? "private").trim();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key.trim(),
      Body: buffer,
      ContentType: mimeType,
      ACL: cleanVisibility === "public" ? "public-read" : "private",
    })
  );
  return `${process.env.AWS_CDN_BASE}/${key.trim()}`;
}

export async function deleteObject(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key.trim(),
  });
  await s3.send(command);
}

// ✅ NEW: Signed GET URL for private files
export async function getSignedGetUrl(key: string, expiresIn = 300) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key.trim(),
  });
  return getSignedUrl(s3, command, { expiresIn });
}
