// One-time setup: creates the two default admin logins + role docs, and loads the starter products.
// Use `npm run seed -- --no-products` for admins only.
// Needs serviceAccountKey.json in the project root (Firebase Console > Project settings > Service accounts > Generate new private key).
import admin from 'firebase-admin';import {readFileSync} from 'fs';import {ADMINS} from '../src/lib/defaults.js';import {SEED_PRODUCTS} from '../src/lib/seed.js';
admin.initializeApp({credential:admin.credential.cert(JSON.parse(readFileSync(new URL('../serviceAccountKey.json',import.meta.url))))});
const a=admin.auth(),d=admin.firestore();
for(const x of ADMINS){
 let u;try{u=await a.getUserByEmail(x.email);await a.updateUser(u.uid,{password:x.password,displayName:x.name,emailVerified:true})}
 catch{u=await a.createUser({email:x.email,password:x.password,displayName:x.name,emailVerified:true})}
 await d.doc(`admins/${x.email.toLowerCase()}`).set({role:x.role,name:x.name,uid:u.uid});console.log('admin ready:',x.email,'→',x.role);
}
if(process.argv.includes('--no-products'))process.exit(0);
for(const {id,cost,...p} of SEED_PRODUCTS){await d.doc(`products/${id}`).set(p);await d.doc(`productPrivate/${id}`).set({cost})}
console.log('products loaded:',SEED_PRODUCTS.length);
