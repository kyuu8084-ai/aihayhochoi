import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirebaseAdminOptions } from './firebase-credentials.ts';

export const adminApp = getApps().length ? getApp() : initializeApp(getFirebaseAdminOptions());

export const adminAuth = getAuth(adminApp);
