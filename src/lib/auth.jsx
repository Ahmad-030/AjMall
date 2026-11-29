import {createContext,useContext,useEffect,useState} from 'react';
import {FB,auth,fs,google} from './firebase';
import {onAuthStateChanged,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,updateProfile} from 'firebase/auth';
import {doc,getDoc} from 'firebase/firestore';
import {ADMINS} from './defaults';
const C=createContext();export const useAuth=()=>useContext(C);

export function AuthProvider({children}){
 const[user,setUser]=useState(null),[role,setRole]=useState(null),[ready,setReady]=useState(false);
 const apply=u=>{setUser(u);setRole(u?.role||null)};
 useEffect(()=>{
  if(!FB){try{apply(JSON.parse(localStorage.getItem('aj_u')))}catch{}setReady(true);return}
  return onAuthStateChanged(auth,async u=>{
   let r=null;
   if(u?.email){try{const s=await getDoc(doc(fs,'admins',u.email.toLowerCase()));r=s.exists()?s.data().role:null}catch{}}
   setRole(r);setUser(u&&{uid:u.uid,email:u.email,name:u.displayName||u.email,photo:u.photoURL});setReady(true)});
 },[]);
 const demo=u=>{localStorage.setItem('aj_u',JSON.stringify(u));apply(u)};
 const v={user,role,ready,
  loginEmail:async(email,pw)=>{
   if(FB){await signInWithEmailAndPassword(auth,email,pw);return}
   const a=ADMINS.find(x=>x.email===email.toLowerCase().trim());
   if(a){if(a.password!==pw)throw new Error('Wrong email or password');demo({uid:a.role,email:a.email,name:a.name,role:a.role})}
   else demo({uid:'c-'+email,email,name:email.split('@')[0]})},
  signup:async(name,email,pw)=>{
   if(FB){const c=await createUserWithEmailAndPassword(auth,email,pw);await updateProfile(c.user,{displayName:name});setUser(u=>u&&{...u,name});return}
   demo({uid:'c-'+email,email,name})},
  loginGoogle:async()=>{if(FB){await signInWithPopup(auth,google);return}demo({uid:'c-google',email:'demo.customer@gmail.com',name:'Demo Customer'})},
  logout:async()=>{if(FB)await signOut(auth);else{localStorage.removeItem('aj_u');apply(null)}},
 };
 return <C.Provider value={v}>{children}</C.Provider>;
}
