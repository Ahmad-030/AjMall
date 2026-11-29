import {FB,fs} from './firebase';
import {collection,doc,onSnapshot,setDoc,deleteDoc,updateDoc,runTransaction,serverTimestamp,query,orderBy,limit} from 'firebase/firestore';
import {SEED_PRODUCTS} from './seed';

function seedOrders(){let x=7;const r=()=>(x=(x*16807)%2147483647)/2147483647;
 const names=['Mrs. Farzana Tariq','Dr. Imran Bashir','M. Rizwan Cheema','Haji Muhammad Anwar','Ayesha Siddiqui','Bilal Ahmed'],st=['Delivered','Delivered','Shipped','Packed','Confirmed'];
 return Array.from({length:40},(_,i)=>{const items=Array.from({length:1+Math.floor(r()*2)},()=>{const p=SEED_PRODUCTS[Math.floor(r()*SEED_PRODUCTS.length)];return{id:p.id,name:p.name,price:p.price,qty:1,image:p.image,category:p.category}});
  return{id:'o'+i,code:'AJ-'+(9800+i),uid:'c'+(i%6),customer:{name:names[i%6],phone:'+92 300 1234567',address:'Housing Colony, Jaranwala'},items,total:items.reduce((a,b)=>a+b.price*b.qty,0),payment:['Cash on Delivery','Bank Transfer','JazzCash / Easypaisa'][i%3],status:i>34?'New':st[Math.floor(r()*5)],createdAt:Date.now()-(40-i)*18*36e5}})}

// ---- local demo store (used only when Firebase env vars are empty)
const subs={p:new Set(),o:new Set(),l:new Set()},seed={p:()=>SEED_PRODUCTS,o:seedOrders,l:()=>[]};
const get=k=>{let v;try{v=JSON.parse(localStorage.getItem('aj_'+k))}catch{}
 if(k==='p'&&localStorage.getItem('aj_pv')!=='3'){v=null;localStorage.setItem('aj_pv','3')}
 if(!v){v=seed[k]();localStorage.setItem('aj_'+k,JSON.stringify(v))}return v};
const put=(k,v)=>{localStorage.setItem('aj_'+k,JSON.stringify(v));subs[k].forEach(f=>f(v))};
const sub=(k,cb,map=x=>x)=>{const f=v=>cb(map(v));subs[k].add(f);f(get(k));return()=>subs[k].delete(f)};
const ms=d=>d.createdAt?.toMillis?.()??Date.now();

export const db={
 products:cb=>FB?onSnapshot(collection(fs,'products'),s=>cb(s.docs.map(d=>({...d.data(),id:d.id}))),()=>cb([])):sub('p',cb),
 orders:cb=>FB?onSnapshot(query(collection(fs,'orders'),orderBy('createdAt','desc')),s=>cb(s.docs.map(d=>({...d.data(),id:d.id,createdAt:ms(d.data())}))),()=>cb([])):sub('o',cb,v=>[...v].sort((a,b)=>b.createdAt-a.createdAt)),
 costs:cb=>FB?onSnapshot(collection(fs,'productPrivate'),s=>cb(Object.fromEntries(s.docs.map(d=>[d.id,d.data().cost]))),()=>{}):sub('p',cb,v=>Object.fromEntries(v.map(p=>[p.id,p.cost]))),
 logs:cb=>FB?onSnapshot(query(collection(fs,'stockLogs'),orderBy('at','desc'),limit(100)),s=>cb(s.docs.map(d=>({...d.data(),id:d.id,at:d.data().at?.toMillis?.()??Date.now()}))),()=>cb([])):sub('l',cb),

 async saveProduct(p){const{cost,id,...pub}=p;
  if(FB){const ref=id?doc(fs,'products',id):doc(collection(fs,'products'));await setDoc(ref,pub,{merge:true});await setDoc(doc(fs,'productPrivate',ref.id),{cost:+cost||0});return}
  const a=get('p');id?put('p',a.map(x=>x.id===id?{...x,...p}:x)):put('p',[{...p,id:'p'+Date.now()},...a])},
 async importSeed(list){if(!FB)return;for(const {id,cost,...p} of list){await setDoc(doc(fs,'products',id),p);await setDoc(doc(fs,'productPrivate',id),{cost})}},
 async deleteProduct(id){if(FB){await deleteDoc(doc(fs,'products',id));await deleteDoc(doc(fs,'productPrivate',id));return}put('p',get('p').filter(x=>x.id!==id))},
 async adjustStock(p,delta,reason,by){
  if(FB){await runTransaction(fs,async t=>{const r=doc(fs,'products',p.id);const s=await t.get(r);t.update(r,{stock:Math.max(0,(s.data().stock||0)+delta)});t.set(doc(collection(fs,'stockLogs')),{productId:p.id,name:p.name,delta,reason,by:by||'',at:serverTimestamp()})});return}
  put('p',get('p').map(x=>x.id===p.id?{...x,stock:Math.max(0,x.stock+delta)}:x));put('l',[{id:'l'+Date.now(),productId:p.id,name:p.name,delta,reason,by,at:Date.now()},...get('l')])},
 // Creates the order and decrements stock atomically
 async createOrder(o){const code='AJ-'+String(Date.now()).slice(-6);
  if(FB){await runTransaction(fs,async t=>{const rf=o.items.map(i=>doc(fs,'products',i.id));const sn=await Promise.all(rf.map(r=>t.get(r)));
   sn.forEach((s,k)=>{const left=(s.data()?.stock||0)-o.items[k].qty;if(left<0)throw new Error(o.items[k].name+' is out of stock');t.update(rf[k],{stock:left})});
   t.set(doc(collection(fs,'orders')),{...o,code,status:'New',createdAt:serverTimestamp()})});return code}
  const a=get('p');for(const i of o.items){const p=a.find(x=>x.id===i.id);if(!p||p.stock<i.qty)throw new Error(i.name+' is out of stock');p.stock-=i.qty}
  put('p',a);put('o',[{...o,code,id:'o'+Date.now(),status:'New',createdAt:Date.now()},...get('o')]);return code},
 async setStatus(id,status){if(FB)return updateDoc(doc(fs,'orders',id),{status,updatedAt:serverTimestamp()});put('o',get('o').map(x=>x.id===id?{...x,status}:x))},
};
