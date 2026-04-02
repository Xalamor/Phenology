"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractExifData = extractExifData;
exports.uploadObservationImages = uploadObservationImages;
const exif_parser_1 = __importDefault(require("exif-parser"));
const node_crypto_1 = require("node:crypto");
const firebase_1 = require("../../config/firebase");
const ALLOWED_MIMES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
]);
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB
const MAX_FILES = 5;
function getExtension(mimetype) {
    const map = {
        "image/jpeg": "jpg",
        "image/jpg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
    };
    return map[mimetype] || "bin";
}
function extractExifData(buffer) {
    const parser = exif_parser_1.default.create(buffer);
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
async function uploadObservationImages(observationId, _authorId, files) {
    if (files.length > MAX_FILES) {
        const err = new Error(`Максимум ${MAX_FILES} файлов за раз`);
        err.statusCode = 400;
        throw err;
    }
    const bucket = firebase_1.storage.bucket();
    const uploadedImages = [];
    const exifData = [];
    for (const file of files) {
        if (!ALLOWED_MIMES.has(file.mimetype)) {
            const err = new Error(`Недопустимый формат: ${file.mimetype}. Допустимы: jpeg, png, webp`);
            err.statusCode = 400;
            throw err;
        }
        if (file.data.length > MAX_FILE_SIZE) {
            const err = new Error(`Файл превышает лимит ${MAX_FILE_SIZE / 1024 / 1024} МБ`);
            err.statusCode = 400;
            throw err;
        }
        const ext = getExtension(file.mimetype);
        const fileName = `${(0, node_crypto_1.randomUUID)()}.${ext}`;
        const filePath = `observations/${observationId}/${fileName}`;
        const bucketFile = bucket.file(filePath);
        await bucketFile.save(file.data, {
            metadata: { contentType: file.mimetype },
        });
        await bucketFile.makePublic();
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
        uploadedImages.push(publicUrl);
        let exif = null;
        if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
            exif = extractExifData(file.data);
        }
        exifData.push(exif);
    }
    return { uploadedImages, exifData };
}
