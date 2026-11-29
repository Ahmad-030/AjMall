import {useEffect,useState} from 'react';import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../lib/auth';import {FB} from '../lib/firebase';import {errMsg,GIcon} from '../lib/ui';import {ADMINS,LOGO} from '../lib/defaults';

export default function AdminLogin({panel}){
 const{user,role,ready,loginEmail,loginGoogle,logout}=useAuth(),nav=useNavigate(),dev=panel==='manage';
 const[e,setE]=useState(''),[pw,setPw]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const ok=dev?role==='developer':role==='owner'||role==='developer';
 useEffect(()=>{if(ready&&ok)nav(`/${panel}`,{replace:true})},[ready,ok]);
 const go=async fn=>{setBusy(true);setErr('');try{await fn()}catch(x){setErr(errMsg(x))}setBusy(false)};
 const a=ADMINS[dev?0:1];
 return(<div className="min-h-screen grid md:grid-cols-2">
  <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-primary to-[#2b0a0f] text-on-primary p-10 text-center"><img src={LOGO} alt="" className="h-40 w-40 rounded-full shadow-xl"/><h1 className="font-display-editorial text-display-editorial mt-6">Al Jannat</h1><p className="font-tagline-honorific italic mt-2">The Name of Trust</p></div>
  <div className="flex items-center justify-center p-6"><div className="w-full max-w-sm">
   <div className="text-label-md text-primary tracking-widest">{dev?'ADMIN 1 • DEVELOPER PANEL':'ADMIN 2 • SHOP OWNER PANEL'}</div>
   <h2 className="font-headline-lg text-headline-lg-mobile mt-1">Operations Console</h2><p className="text-body-sm text-secondary mb-5">{dev?'Manage products, stock, categories and orders.':'Track new orders, sales and stock levels.'}</p>
   {user&&!ok&&<div className="bg-primary-fixed text-primary rounded-lg p-3 text-body-sm mb-4">{user.email} does not have access to this panel. <button className="underline" onClick={logout}>Sign out</button></div>}
   <form className="space-y-3" onSubmit={ev=>{ev.preventDefault();go(()=>loginEmail(e,pw))}}>
    <input className="inp" type="email" placeholder="Admin email" value={e} onChange={x=>setE(x.target.value)} required/><input className="inp" type="password" placeholder="Password" value={pw} onChange={x=>setPw(x.target.value)} required/>
    {err&&<div className="text-error text-label-md">{err}</div>}<button disabled={busy} className="btn-p w-full">Sign in</button></form>
   <button disabled={busy} onClick={()=>go(loginGoogle)} className="btn-s w-full mt-3 border border-outline-variant"><GIcon/>Sign in with Google</button>
   <p className="text-label-md text-secondary mt-3">Google sign-in works only for emails registered as admins.</p>
   {!FB&&<div className="mt-5 bg-surface-container rounded-lg p-3 text-label-md">DEMO MODE (Firebase not configured). Use <b>{a.email}</b> / <b>{a.password}</b></div>}
   <Link to="/" className="block mt-6 text-label-lg text-primary">← Back to storefront</Link></div></div></div>)}
