import {create} from 'zustand';
import {STATUSES} from './defaults';
export {STATUSES};
export const I=({n,c=''})=><span className={`material-symbols-outlined ${c}`}>{n}</span>;
export const rs=n=>'Rs. '+Math.round(Number(n)||0).toLocaleString('en-PK');
export const ago=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
export const wa=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('0'))d='92'+d.slice(1);return 'https://wa.me/'+d};
export const errMsg=e=>e?.code==='auth/popup-closed-by-user'?'Sign-in window was closed.':e?.code==='auth/invalid-credential'?'Wrong email or password.':(e?.message||'Something went wrong').replace('Firebase: ','');
export const SC={New:'bg-primary-fixed text-primary',Confirmed:'bg-sky-100 text-sky-800',Packed:'bg-amber-100 text-amber-800',Shipped:'bg-violet-100 text-violet-800',Delivered:'bg-emerald-100 text-emerald-800',Cancelled:'bg-zinc-200 text-zinc-600'};
export const SOLID={New:'bg-primary text-on-primary',Confirmed:'bg-sky-600 text-white',Packed:'bg-amber-500 text-white',Shipped:'bg-violet-600 text-white',Delivered:'bg-emerald-600 text-white',Cancelled:'bg-zinc-500 text-white'};
export const DOT={New:'bg-primary animate-pulse',Confirmed:'bg-sky-500',Packed:'bg-amber-500',Shipped:'bg-violet-500',Delivered:'bg-emerald-500',Cancelled:'bg-zinc-400'};
export const Chip=({s})=><span className={`px-2.5 py-1 rounded-full text-label-md ${SC[s]||''}`}>{s}</span>;
export const Stars=({r=4.8})=><span className="text-[#f5a524] text-label-md">{'★'.repeat(Math.round(r))}<span className="text-secondary ml-1">{r}</span></span>;
export const GIcon=()=><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>;
export const useToast=create(()=>({msg:''}));
let tm;export const toast=m=>{useToast.setState({msg:m});clearTimeout(tm);tm=setTimeout(()=>useToast.setState({msg:''}),3000)};
export const Toaster=()=>{const m=useToast(s=>s.msg);return m?<div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-inverse-surface text-inverse-on-surface px-5 py-3 rounded-lg shadow-lg text-label-lg">{m}</div>:null};
export const Modal=({title,onClose,children,wide})=>(
 <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto p-4" onClick={onClose}>
  <div className={`card w-full ${wide?'max-w-3xl':'max-w-md'} p-6 my-8`} onClick={e=>e.stopPropagation()}>
   <div className="flex justify-between items-center mb-4"><h3 className="font-headline-sm text-headline-sm">{title}</h3><button onClick={onClose}><I n="close"/></button></div>{children}</div></div>);
export const beep=()=>{try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.6);o.start();o.stop(c.currentTime+.6)}catch{}};
