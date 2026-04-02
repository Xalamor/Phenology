import ExifParser from "exif-parser";
import { randomUUID } from "node:crypto";
import { defaultStorageBucketName, storage } from "../../config/firebase";

type StorageBucket = ReturnType<typeof storage.bucket>;

type ExifResult = {
  lat?: number;
  lng?: number;
  date?: string;
} | null;

type UploadResult = {
  uploadedImages: string[];
  exifData: ExifResult[];
};

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB
const MAX_FILES = 5;

let verifiedBucketName = "";

function getExtension(mimetype: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  return map[mimetype] || "bin";
}

async function ensureBucketExists(bucket: StorageBucket): Promise<void> {
  if (verifiedBucketName === bucket.name) {
    return;
  }

  const [exists] = await bucket.exists();

  if (!exists) {
    const err = new Error(
      `Firebase Storage bucket \"${bucket.name}\" does not exist. Set FIREBASE_STORAGE_BUCKET to an existing bucket.`
    );
    (err as any).statusCode = 500;
    throw err;
  }

  verifiedBucketName = bucket.name;
}

export function extractExifData(buffer: Buffer): ExifResult {
  const parser = ExifParser.create(buffer);
  const result = parser.parse();

  const tags = result.tags;
  const lat = tags.GPSLatitude;
  const lng = tags.GPSLongitude;
  const dateRaw = tags.DateTimeOriginal;

  if (!lat && !lng && !dateRaw) {
    return null;
  }

  return {
    lat: typeof lat === "number" ? lat : undefined,
    lng: typeof lng === "number" ? lng : undefined,
    date: dateRaw ? new Date(dateRaw * 1000).toISOString() : undefined,
  };
}

export async function uploadObservationImages(
  observationId: string,
  _authorId: string,
  files: { mimetype: string; data: Buffer }[]
): Promise<UploadResult> {
  if (files.length > MAX_FILES) {
    const err = new Error(`Максимум ${MAX_FILES} файлов за раз`);
    (err as any).statusCode = 400;
    throw err;
  }

  if (!defaultStorageBucketName) {
    const err = new Error("Firebase Storage bucket is not configured");
    (err as any).statusCode = 500;
    throw err;
  }

  const bucket = storage.bucket(defaultStorageBucketName);
  await ensureBucketExists(bucket);
  const uploadedImages: string[] = [];
  const exifData: ExifResult[] = [];

  for (const file of files) {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      const err = new Error(`Недопустимый формат: ${file.mimetype}. Допустимы: jpeg, png, webp`);
      (err as any).statusCode = 400;
      throw err;
    }

    if (file.data.length > MAX_FILE_SIZE) {
      const err = new Error(`Файл превышает лимит ${MAX_FILE_SIZE / 1024 / 1024} МБ`);
      (err as any).statusCode = 400;
      throw err;
    }

    const ext = getExtension(file.mimetype);
    const fileName = `${randomUUID()}.${ext}`;
    const filePath = `observations/${observationId}/${fileName}`;

    const bucketFile = bucket.file(filePath);
    await bucketFile.save(file.data, {
      metadata: { contentType: file.mimetype },
    });
    await bucketFile.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
    uploadedImages.push(publicUrl);

    let exif: ExifResult = null;
    if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
      exif = extractExifData(file.data);
    }
    exifData.push(exif);
  }

  return { uploadedImages, exifData };
}
