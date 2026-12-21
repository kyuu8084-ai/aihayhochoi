import { cert, type AppOptions } from 'firebase-admin/app';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

/**
 * Cloud Run có sẵn 1 service account gắn kèm container -> firebase-admin tự lấy
 * Application Default Credentials (ADC) mà không cần khai báo gì thêm.
 *
 * Vercel KHÔNG chạy trong hạ tầng Google Cloud nên không có ADC. Ở đó bắt buộc
 * phải khai báo 1 trong 2 biến môi trường sau (ưu tiên bản base64, vì ô nhập
 * env var trên nhiều nền tảng hay tự "sửa" dấu ngoặc kép hoặc ký tự xuống dòng
 * trong JSON thô, còn base64 chỉ gồm chữ/số nên không thể bị sửa hỏng):
 *
 * - FIREBASE_SERVICE_ACCOUNT_JSON_BASE64 (khuyên dùng): nội dung file service
 *   account đã mã hoá base64 thành 1 dòng duy nhất.
 * - FIREBASE_SERVICE_ACCOUNT_JSON: dán thẳng nội dung JSON gốc (dễ bị hỏng khi
 *   dán qua ô web, chỉ nên dùng khi không mã hoá base64 được).
 */
export function getFirebaseAdminOptions(): AppOptions {
  const base64Value = process.env['FIREBASE_SERVICE_ACCOUNT_JSON_BASE64']?.trim();
  const rawJsonValue = process.env['FIREBASE_SERVICE_ACCOUNT_JSON']?.trim();

  if (base64Value) {
    let decoded: string;
    try {
      decoded = Buffer.from(base64Value, 'base64').toString('utf-8');
    } catch {
      throw new Error(
        'FIREBASE_SERVICE_ACCOUNT_JSON_BASE64 không giải mã base64 được. Kiểm tra lại giá trị ' +
          'đã dán (không được có khoảng trắng hay ký tự xuống dòng ở giữa).',
      );
    }
    return buildOptionsFromJsonString(decoded, 'FIREBASE_SERVICE_ACCOUNT_JSON_BASE64');
  }

  if (rawJsonValue) {
    return buildOptionsFromJsonString(rawJsonValue, 'FIREBASE_SERVICE_ACCOUNT_JSON');
  }

  return {
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
  };
}

function buildOptionsFromJsonString(jsonString: string, sourceVarName: string): AppOptions {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error(
      `${sourceVarName} không phải JSON hợp lệ. Dán nguyên văn nội dung file ` +
        'service-account.json đã tải từ Firebase Console vào biến môi trường này.',
    );
  }
  return {
    credential: cert(parsed as Parameters<typeof cert>[0]),
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
  };
}
