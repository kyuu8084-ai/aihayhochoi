import { cert, type AppOptions } from 'firebase-admin/app';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

/**
 * Cloud Run có sẵn 1 service account gắn kèm container -> firebase-admin tự lấy
 * Application Default Credentials (ADC) mà không cần khai báo gì thêm.
 *
 * Vercel KHÔNG chạy trong hạ tầng Google Cloud nên không có ADC. Ở đó bắt buộc
 * phải khai báo biến môi trường FIREBASE_SERVICE_ACCOUNT_JSON (nội dung file
 * JSON service account tải từ Firebase Console > Project settings > Service accounts
 * > Generate new private key, dán nguyên văn làm giá trị biến môi trường).
 */
export function getFirebaseAdminOptions(): AppOptions {
  const serviceAccountJson = process.env['FIREBASE_SERVICE_ACCOUNT_JSON']?.trim();

  if (serviceAccountJson) {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(serviceAccountJson);
    } catch {
      throw new Error(
        'FIREBASE_SERVICE_ACCOUNT_JSON không phải JSON hợp lệ. Dán nguyên văn nội dung file ' +
          'service-account.json đã tải từ Firebase Console vào biến môi trường này.',
      );
    }
    return {
      credential: cert(parsed as Parameters<typeof cert>[0]),
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
    };
  }

  return {
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
  };
}
