import {useEffect,useState} from 'react';import {useLocation,useNavigate} from 'react-router-dom';
import {useAuth} from '../lib/auth';import {errMsg,GIcon} from '../lib/ui';import {LOGO} from '../lib/defaults';

export default function Login(){
 const{user,loginEmail,loginGoogle,signup}=useAuth(),nav=useNavigate(),loc=useLocation(),back=loc.state?.from||'/';
 const[up,setUp]=useState(false),[f,setF]=useState({name:'',email:'',pw:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(user)nav(back,{replace:true})},[user]);
 const go=async fn=>{setBusy(true);setErr('');try{await fn()}catch(e){setErr(errMsg(e))}setBusy(false)};
 const s=k=>e=>setF({...f,[k]:e.target.value});
 return(<main className="max-w-md mx-auto px-4 py-12"><div className="card p-8 text-center">
  <img src={LOGO} alt="" className="h-20 w-20 rounded-full mx-auto"/><h1 className="font-headline-md text-headline-md mt-3">{up?'Create your account':'Welcome back'}</h1><p className="text-body-sm text-secondary">Sign in to place orders and track delivery.</p>
  <button disabled={busy} onClick={()=>go(loginGoogle)} className="btn-s w-full mt-5 border border-outline-variant"><GIcon/>Continue with Google</button>
  <div className="text-label-md text-secondary my-4">or use email</div>
  <form className="space-y-3 text-left" onSubmit={e=>{e.preventDefault();go(()=>up?signup(f.name,f.email,f.pw):loginEmail(f.email,f.pw))}}>
   {up&&<input className="inp" placeholder="Full name" value={f.name} onChange={s('name')} required/>}
   <input className="inp" type="email" placeholder="Email" value={f.email} onChange={s('email')} required/>
   <input className="inp" type="password" placeholder="Password (min 6 characters)" minLength={6} value={f.pw} onChange={s('pw')} required/>
   {err&&<div className="text-error text-label-md">{err}</div>}
   <button disabled={busy} className="btn-p w-full">{up?'Create account':'Sign in'}</button></form>
  <button onClick={()=>setUp(!up)} className="text-label-lg text-primary mt-4">{up?'Already have an account? Sign in':'New here? Create an account'}</button></div></main>)}
