import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';
import {useCart} from '../lib/cart';import {useAuth} from '../lib/auth';import {db} from '../lib/db';import {I,rs,wa,GIcon,errMsg} from '../lib/ui';import {cld} from '../lib/cloudinary';import {COUPON,WHATSAPP} from '../lib/defaults';

const PAYS=[['Cash on Delivery','Pay in cash when your order arrives and after you inspect the seal.'],['JazzCash / Easypaisa','Transfer to our wallet and send the screenshot on WhatsApp.'],['Bank Transfer','Direct IBFT to the Al Jannat corporate account. Receipt issued.']];

export default function Cart(){
 const{items,qty,remove,clear}=useCart(),{user,loginGoogle}=useAuth();
 const[f,setF]=useState({name:'',phone:'',alt:'',landmark:'',address:'',notes:''}),[pay,setPay]=useState(PAYS[0][0]),[code,setCode]=useState(''),[ok,setOk]=useState(false),[done,setDone]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 useEffect(()=>{if(user)setF(x=>x.name?x:{...x,name:user.name||''})},[user]);
 const sub=items.reduce((a,b)=>a+b.qty*b.price,0),off=ok?Math.min(COUPON.off,sub):0,total=sub-off,s=k=>e=>setF({...f,[k]:e.target.value});
 const place=async()=>{
  if(!user)return setErr('Please sign in (Google or email) before placing your order.');
  if(!f.name||!f.phone||!f.address)return setErr('Name, mobile number and delivery address are required.');
  setBusy(true);setErr('');
  try{const c=await db.createOrder({uid:user.uid,customer:{...f,email:user.email||''},items:items.map(({id,name,price,qty,image,category})=>({id,name,price,qty,image,category})),subtotal:sub,discount:off,total,payment:pay});clear();setDone(c)}
  catch(e){setErr(errMsg(e))}setBusy(false)};
 if(done)return(<main className="max-w-lg mx-auto px-4 py-16 text-center"><div className="card p-10"><I n="check_circle" c="!text-6xl text-emerald-600"/><h1 className="font-headline-lg text-headline-lg-mobile mt-3">Order placed!</h1><p className="text-secondary mt-2">Your order number is</p><div className="font-headline-xl text-headline-xl-mobile text-primary">{done}</div><p className="text-body-sm text-secondary mt-3">We will call you shortly to confirm delivery.</p>
  <div className="flex gap-3 justify-center mt-6"><a className="btn bg-[#1e8e4a] text-white" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Assalam o Alaikum, my order number is '+done)}`}>WhatsApp us</a><Link className="btn-p" to="/">Continue shopping</Link></div></div></main>);
 if(!items.length)return <main className="max-w-lg mx-auto px-4 py-20 text-center"><I n="shopping_bag" c="!text-6xl text-primary"/><h1 className="font-headline-md text-headline-md mt-3">Your cart is empty</h1><Link to="/products" className="btn-p mt-5 inline-flex">Browse products</Link></main>;
 return(<main className="max-w-[1200px] mx-auto px-4 py-8 grid lg:grid-cols-[1fr_360px] gap-6 items-start">
  <div className="space-y-6">
   <section className="card p-6"><h2 className="font-headline-sm text-headline-sm mb-4"><I n="shopping_bag" c="text-primary mr-2"/>Curated Selections in Your Cart</h2><div className="space-y-3">{items.map(i=>
    <div key={i.id} className="flex flex-wrap sm:flex-nowrap gap-3 sm:gap-4 bg-surface-container-low rounded-xl p-3 items-center"><img src={cld(i.image,200)} alt="" className="w-20 h-20 rounded-lg object-cover"/>
     <div className="flex-1"><Link to={`/product/${i.id}`} className="font-title-md text-title-md">{i.name}</Link><div className="text-label-md text-secondary">{i.sub}</div>
      <div className="flex items-center gap-4 mt-2"><div className="flex items-center bg-white rounded border"><button className="px-2" onClick={()=>qty(i.id,i.qty-1)}>−</button><span className="w-7 text-center">{i.qty}</span><button className="px-2" onClick={()=>qty(i.id,i.qty+1)}>+</button></div><button onClick={()=>remove(i.id)} className="text-primary text-label-md"><I n="delete" c="!text-[16px]"/>Remove</button></div></div>
     <div className="font-title-md text-title-md text-primary">{rs(i.price*i.qty)}</div></div>)}</div>
    <div className="mt-4 flex gap-2"><input className="inp" placeholder="Promo code" value={code} onChange={e=>{setCode(e.target.value);setOk(e.target.value.trim().toUpperCase()===COUPON.code)}}/>{ok&&<span className="btn-s pointer-events-none"><I n="check_circle" c="text-emerald-600"/>Applied</span>}</div></section>
   <section className="card p-6"><h2 className="font-headline-sm text-headline-sm mb-4"><I n="local_shipping" c="text-primary mr-2"/>Delivery Address</h2><div className="grid sm:grid-cols-2 gap-3">
    <input className="inp" placeholder="Recipient full name *" value={f.name} onChange={s('name')}/><input className="inp" placeholder="Mobile number (+92) *" value={f.phone} onChange={s('phone')}/>
    <input className="inp" placeholder="Alternate phone / WhatsApp" value={f.alt} onChange={s('alt')}/><input className="inp" placeholder="Landmark in Jaranwala" value={f.landmark} onChange={s('landmark')}/>
    <textarea className="inp sm:col-span-2" rows={3} placeholder="Full delivery address *" value={f.address} onChange={s('address')}/><input className="inp sm:col-span-2" placeholder="Special delivery instructions (optional)" value={f.notes} onChange={s('notes')}/></div></section>
   <section className="card p-6"><h2 className="font-headline-sm text-headline-sm mb-4"><I n="payments" c="text-primary mr-2"/>Payment Method</h2><div className="grid sm:grid-cols-2 gap-3">{PAYS.map(([t,d])=>
    <button key={t} onClick={()=>setPay(t)} className={`text-left rounded-xl p-4 border-2 ${pay===t?'border-primary bg-primary-fixed/40':'border-transparent bg-surface-container-low'}`}><div className="font-title-md text-title-md">{t}</div><div className="text-body-sm text-secondary">{d}</div></button>)}
    <div className="rounded-xl p-4 bg-surface-container-low opacity-50"><div className="font-title-md text-title-md">Debit / Credit Card</div><div className="text-body-sm">Online card gateway not connected yet.</div></div></div></section></div>
  <aside className="card p-6 lg:sticky lg:top-24"><h2 className="font-headline-sm text-headline-sm mb-4">Order Summary</h2>
   <div className="space-y-2 text-body-md"><div className="flex justify-between"><span>Subtotal ({items.length} items)</span><span>{rs(sub)}</span></div>{off>0&&<div className="flex justify-between text-primary"><span>Code {COUPON.code}</span><span>− {rs(off)}</span></div>}<div className="flex justify-between"><span>Delivery</span><span className="text-emerald-700">Complimentary</span></div></div>
   <div className="bg-primary-fixed/50 rounded-lg p-4 mt-4"><div className="text-label-md text-secondary">Total payable</div><div className="font-headline-lg text-headline-lg-mobile text-primary">{rs(total)}</div></div>
   {!user&&<button onClick={()=>loginGoogle().catch(e=>setErr(errMsg(e)))} className="btn-s w-full mt-4 border border-outline-variant"><GIcon/>Sign in with Google to order</button>}
   {err&&<div className="text-error text-label-md mt-3">{err}</div>}
   <button disabled={busy} onClick={place} className="btn-p w-full mt-3 disabled:opacity-50"><I n="check_circle"/>{busy?'Placing…':`Place Order — ${pay==='Cash on Delivery'?'Cash on Delivery':'Confirm'}`}</button>
   <a target="_blank" rel="noreferrer" className="btn-o w-full mt-3" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('I want to order: '+items.map(i=>`${i.name} x${i.qty}`).join(', ')+` — total ${rs(total)}`)}`}><I n="chat"/>Order via WhatsApp</a>
   <p className="text-label-md text-secondary mt-4"><I n="lock" c="!text-[14px]"/> Genuine warranty cards included • inspect before you pay.</p></aside></main>)}
