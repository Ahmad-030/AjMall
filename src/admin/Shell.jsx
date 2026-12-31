import {useEffect,useRef,useState} from 'react';import {NavLink,Outlet,useNavigate} from 'react-router-dom';
import {useAuth} from '../lib/auth';import {db} from '../lib/db';import {I,beep,toast} from '../lib/ui';import {LOGO} from '../lib/defaults';import {FB} from '../lib/firebase';

export default function Shell({panel}){
 const{user,logout}=useAuth(),nav=useNavigate(),dev=panel==='manage',prev=useRef(null),[fresh,setFresh]=useState(0),[mute,setMute]=useState(localStorage.getItem('aj_mute')==='1');
 useEffect(()=>db.orders(list=>{const n=list.filter(o=>o.status==='New').length;
  if(prev.current!==null&&n>prev.current){toast('🔔 New order received!');if(localStorage.getItem('aj_mute')!=='1')beep()}prev.current=n;setFresh(n)}),[]);
 const links=[['',dev?'Overview':'Overview','dashboard'],...(dev?[['/stock','Stock & Vitrines','inventory_2'],['/orders','Orders & Delivery','local_shipping']]:[['/orders','New & All Orders','local_shipping'],['/stock','Stock View','inventory_2']])];
 const cls=({isActive})=>`flex items-center gap-3 px-4 py-2.5 rounded-lg text-label-lg whitespace-nowrap ${isActive?'bg-primary text-on-primary':'text-on-surface hover:bg-surface-container-high'}`;
 const items=links.map(([p,t,i])=><NavLink key={p} end={p===''} to={`/${panel}${p}`} className={cls}><I n={i}/>{t}{p==='/orders'&&fresh>0&&<span className="ml-auto bg-white text-primary rounded-full px-2 text-label-md">{fresh}</span>}</NavLink>);
 return(<div className="min-h-screen md:flex bg-background">
  <aside className="hidden md:flex w-64 shrink-0 flex-col gap-1 bg-surface-container-low p-4 sticky top-0 h-screen"><div className="flex items-center gap-3 mb-6"><img src={LOGO} alt="" className="h-11 w-11 rounded-full"/><div><div className="font-headline-sm text-headline-sm text-primary font-bold leading-tight">AL JANNAT</div><div className="text-label-md text-secondary">{dev?'Developer Suite':'Owner Suite'}</div></div></div>
   {items}<NavLink to="/" className={cls}><I n="storefront"/>View Storefront</NavLink>
   <div className="mt-auto bg-surface-container rounded-lg p-3 text-label-md"><div className="font-semibold">{dev?'Admin 1 • Developer':'Admin 2 • Shop Owner'}</div><div className="text-secondary truncate">{user?.email}</div></div></aside>
  <div className="flex-1 min-w-0">
   <header className="bg-surface-container-lowest border-b border-outline-variant/40 px-4 md:px-8 py-3 flex items-center gap-3"><span className="font-headline-sm text-headline-sm">OPERATIONS CONSOLE</span><span className="hidden sm:inline text-label-md bg-primary-fixed text-primary px-2 py-0.5 rounded">{dev?'MANAGE':'OWNER'}</span><span className={`hidden sm:inline-flex items-center gap-1.5 text-label-md ${FB?'text-emerald-700':'text-amber-700'}`}><span className={`w-2 h-2 rounded-full ${FB?'bg-emerald-600 animate-pulse':'bg-amber-500'}`}/>{FB?'Live • synced with Firebase':'Demo mode • saved on this device only'}</span>
    <div className="ml-auto flex items-center gap-2"><button title="Order chime" onClick={()=>{const m=!mute;setMute(m);localStorage.setItem('aj_mute',m?'1':'0')}} className="btn-s !px-3 !py-2"><I n={mute?'volume_off':'volume_up'}/></button><button onClick={async()=>{await logout();nav(`/${panel}/login`)}} className="btn-o !py-2">Sign out</button></div></header>
   {!FB&&<div className="bg-amber-100 text-amber-900 text-label-md px-4 py-2">Demo mode: Firebase is not connected, so products and orders are stored only in this browser. Add your Firebase keys (see README) to go live.</div>}
   <nav className="md:hidden flex gap-2 overflow-x-auto p-3 bg-surface-container-low">{items}</nav>
   <Outlet/></div></div>)}
