import crypto from 'node:crypto';
import { buffer as streamToBuffer } from 'node:stream/consumers';
import { del, get, put } from '@vercel/blob';

// Dùng Vercel Blob để lưu ảnh câu hỏi/bài tự luận/giám sát thi, thay cho
// Firebase Storage (yêu cầu gói Blaze - cần liên kết thẻ ngân hàng dù có hạn
// mức miễn phí). Vercel Blob miễn phí thật trên gói Hobby, không cần thẻ.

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

/** Tải 1 buffer lên Vercel Blob, trả về URL để lưu vào DB / trả cho frontend. */
export async function uploadBufferToStorage(
  buffer: Buffer,
  folder: UploadFolder,
  extension: string,
): Promise<string> {
  const fileName = `${folder}/${crypto.randomUUID()}.${extension}`;
  const result = await put(fileName, buffer, {
    access: 'public',
    addRandomSuffix: false,
    contentType: extensionToContentType(extension),
  });
  return result.url;
}

/** Đọc lại 1 file ảnh đã lưu, trả base64 (dùng khi cần gửi lại cho Gemini chấm OCR). */
export async function downloadStorageFileAsBase64(
  url: string,
): Promise<{ mimeType: string; base64Data: string } | null> {
  try {
    const result = await get(url, { access: 'public' });
    if (!result || result.statusCode !== 200) return null;
    const buf = await streamToBuffer(result.stream);
    return { mimeType: result.blob.contentType, base64Data: buf.toString('base64') };
  } catch {
    return null;
  }
}

/** Đọc lại nguyên file nhị phân (dùng khi cần đọc lại tài liệu gốc docx/pdf đã upload). */
export async function downloadStorageFileAsBuffer(url: string): Promise<Buffer | null> {
  try {
    const result = await get(url, { access: 'public' });
    if (!result || result.statusCode !== 200) return null;
    return await streamToBuffer(result.stream);
  } catch {
    return null;
  }
}

/** Xoá hẳn 1 file đã lưu (dùng khi tới hạn xoá ảnh giám sát thi theo chính sách lưu trữ). */
export async function deleteStorageFile(url: string): Promise<boolean> {
  try {
    await del(url);
    return true;
  } catch {
    return false;
  }
}

export function isStorageUrl(url: string): boolean {
  return url.includes('.public.blob.vercel-storage.com/') || url.includes('.blob.vercel-storage.com/');
}
