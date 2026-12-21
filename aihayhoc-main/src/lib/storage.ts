import crypto from 'node:crypto';
import { getStorage } from 'firebase-admin/storage';
import { adminApp } from './firebase-admin.ts';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

// Dùng chung 1 bucket cho toàn bộ ảnh/câu hỏi/bài tự luận/giám sát thi,
// thay cho thư mục uploads/ cục bộ trước đây (mất dữ liệu trên Vercel vì
// filesystem ở đó không giữ lại giữa các lần gọi hàm).
const bucket = getStorage(adminApp).bucket(firebaseConfig.storageBucket);

export type UploadFolder =
  | 'question-images'
  | 'docs'
  | 'essays'
  | 'essays/annotated'
  | 'proctoring';

function extensionToContentType(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'pdf':
      return 'application/pdf';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'jpg':
    case 'jpeg':
    default:
      return 'image/jpeg';
  }
}

// Firebase cho phép đọc 1 file qua link kèm "download token" mà không cần
// chỉnh Storage Rules hay cấp quyền public thủ công trên GCP — đúng cơ chế
// mà getDownloadURL() của Firebase SDK phía client vẫn dùng.
function buildDownloadUrl(destination: string, token: string): string {
  return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(
    destination,
  )}?alt=media&token=${token}`;
}

function parseDownloadUrl(url: string): string | null {
  const prefix = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/`;
  if (!url.startsWith(prefix)) return null;
  const encodedPath = url.slice(prefix.length).split('?')[0] ?? '';
  try {
    return decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
}

/** Tải 1 buffer lên Firebase Storage, trả về URL để lưu vào DB / trả cho frontend. */
export async function uploadBufferToStorage(
  buffer: Buffer,
  folder: UploadFolder,
  extension: string,
): Promise<string> {
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const destination = `${folder}/${fileName}`;
  const token = crypto.randomUUID();
  await bucket.file(destination).save(buffer, {
    resumable: false,
    metadata: {
      contentType: extensionToContentType(extension),
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });
  return buildDownloadUrl(destination, token);
}

/** Đọc lại 1 file ảnh đã lưu, trả base64 (dùng khi cần gửi lại cho Gemini chấm OCR). */
export async function downloadStorageFileAsBase64(
  url: string,
): Promise<{ mimeType: string; base64Data: string } | null> {
  const destination = parseDownloadUrl(url);
  if (!destination) return null;
  try {
    const [data] = await bucket.file(destination).download();
    const ext = destination.split('.').pop() ?? '';
    return { mimeType: extensionToContentType(ext), base64Data: data.toString('base64') };
  } catch {
    return null;
  }
}

/** Đọc lại nguyên file nhị phân (dùng khi cần đọc lại tài liệu gốc docx/pdf đã upload). */
export async function downloadStorageFileAsBuffer(url: string): Promise<Buffer | null> {
  const destination = parseDownloadUrl(url);
  if (!destination) return null;
  try {
    const [data] = await bucket.file(destination).download();
    return data;
  } catch {
    return null;
  }
}

/** Xoá hẳn 1 file đã lưu (dùng khi tới hạn xoá ảnh giám sát thi theo chính sách lưu trữ). */
export async function deleteStorageFile(url: string): Promise<boolean> {
  const destination = parseDownloadUrl(url);
  if (!destination) return false;
  try {
    await bucket.file(destination).delete({ ignoreNotFound: true });
    return true;
  } catch {
    return false;
  }
}

export function isStorageUrl(url: string): boolean {
  return url.startsWith(`https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/`);
}
