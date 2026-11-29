import {initializeApp} from 'firebase/app';import {getAuth,GoogleAuthProvider} from 'firebase/auth';import {getFirestore} from 'firebase/firestore';
const e=import.meta.env;
export const FB=!!e.VITE_FIREBASE_API_KEY; // false = local demo mode (no backend)
const app=FB?initializeApp({apiKey:e.VITE_FIREBASE_API_KEY,authDomain:e.VITE_FIREBASE_AUTH_DOMAIN,projectId:e.VITE_FIREBASE_PROJECT_ID,storageBucket:e.VITE_FIREBASE_STORAGE_BUCKET,messagingSenderId:e.VITE_FIREBASE_MESSAGING_SENDER_ID,appId:e.VITE_FIREBASE_APP_ID}):null;
export const auth=app&&getAuth(app);
export const fs=app&&getFirestore(app);
export const google=new GoogleAuthProvider();
