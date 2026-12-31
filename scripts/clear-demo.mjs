// Removes the old sample products (ids p1…p17) if you loaded them into Firestore earlier. Safe to run more than once.
import admin from 'firebase-admin';import {readFileSync} from 'fs';
admin.initializeApp({credential:admin.credential.cert(JSON.parse(readFileSync(new URL('../serviceAccountKey.json',import.meta.url))))});
const d=admin.firestore();
for(let i=1;i<=17;i++){await d.doc(`products/p${i}`).delete();await d.doc(`productPrivate/p${i}`).delete()}
console.log('Sample products removed.');
