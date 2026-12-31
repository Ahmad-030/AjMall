import {useState} from 'react';import {Link} from 'react-router-dom';
import {useOrders} from '../lib/hooks';import {db} from '../lib/db';import {FB} from '../lib/firebase';
import {I,rs,ago,toast,SC,SOLID,DOT,Chip} from '../lib/ui';import {cld} from '../lib/cloudinary';import {OrderDialog} from './OrderCard';

const PIPE=['New','Confirmed','Packed','Shipped','Delivered'];
const ICON={New:'notifications_active',Confirmed:'task_alt',Packed:'inventory_2',Shipped:'local_shipping',Delivered:'check_circle',Cancelled:'cancel'};
const RANGES=[['all','All time'],['today','Today'],['7','7 days'],['30','30 days']];
const ini=n=>(n||'?').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const qty=o=>o.items.reduce((a,b)=>a+b.qty,0);
const Pay=({o})=><span className={`px-2 py-0.5 rounded-full text-label-md ${o.paid?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}`}>{o.paid?'Paid':'Unpaid'}</span>;

function ListCard({o,onOpen}){
 return(<button onClick={()=>onOpen(o.id)} className={`group relative overflow-hidden w-full text-left card flex items-center gap-3 sm:gap-4 py-4 pl-5 pr-4 hover:shadow-md transition ${o.status==='New'?'bg-primary-fixed/20':''}`}>
  <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${(DOT[o.status]||'').replace(' animate-pulse','')}`}/>
  <span className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold ${SC[o.status]}`}>{ini(o.customer?.name)}</span>
  <div className="min-w-0 flex-1"><div className="font-title-md text-title-md truncate">{o.customer?.name}</div><div className="text-label-md text-secondary">#{o.code} • {ago(o.createdAt)}</div></div>
  <div className="hidden md:flex items-center gap-2"><div className="flex -space-x-2">{o.items.slice(0,3).map((i,k)=>i.image?<img key={k} src={cld(i.image,80)} alt="" className="w-9 h-9 rounded-full object-cover border-2 border-white"/>:<span key={k} className="w-9 h-9 rounded-full bg-surface-container-high border-2 border-white"/>)}</div><span className="text-label-md text-secondary">{qty(o)} item{qty(o)===1?'':'s'}</span></div>
  <div className="hidden lg:block w-36"><Pay o={o}/><div className="text-label-md text-secondary truncate mt-0.5">{o.payment}</div></div>
  <div className="text-right"><div className="font-title-md text-title-md whitespace-nowrap">{rs(o.total)}</div><Chip s={o.status}/></div>
  <I n="chevron_right" c="text-secondary group-hover:text-primary transition-colors"/></button>);
}

function BoardCard({o,onOpen}){
 return(<div draggable onDragStart={e=>e.dataTransfer.setData('text',o.id)} onClick={()=>onOpen(o.id)} className="card p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition">
  <div className="flex items-center justify-between gap-2"><span className="font-title-md text-title-md truncate">{o.customer?.name}</span><span className="text-label-md text-secondary shrink-0">{ago(o.createdAt)}</span></div>
  <div className="text-label-md text-secondary">#{o.code} • {qty(o)} item{qty(o)===1?'':'s'}</div>
  <div className="flex items-center justify-between mt-2"><span className="font-semibold text-primary">{rs(o.total)}</span><Pay o={o}/></div></div>);
}

export default function Orders(){
 const orders=useOrders(),[f,setF]=useState('All'),[q,setQ]=useState(''),[range,setRange]=useState('all'),[pay,setPay]=useState('all'),[sel,setSel]=useState(null);
 const[view,setView]=useState(()=>localStorage.getItem('aj_oview')||'list'),cur=sel&&orders.find(o=>o.id===sel);
 const start={today:new Date().setHours(0,0,0,0),'7':Date.now()-7*864e5,'30':Date.now()-30*864e5}[range]||0,ql=q.trim().toLowerCase();
 const base=orders.filter(o=>o.createdAt>=start&&(pay==='all'||(pay==='paid'?!!o.paid:!o.paid))&&(!ql||(o.code+o.customer?.name+o.customer?.phone).toLowerCase().includes(ql)));
 const list=base.filter(o=>f==='All'||o.status===f),cnt=s=>base.filter(o=>o.status===s).length;
 const worth=list.filter(o=>o.status!=='Cancelled').reduce((a,o)=>a+o.total,0),filtered=f!=='All'||q||range!=='all'||pay!=='all';
 const set=(o,s)=>db.setStatus(o.id,s).then(()=>toast(`${o.code} → ${s}`)).catch(e=>toast(e.message));
 const clear=()=>{setF('All');setQ('');setRange('all');setPay('all')},chg=v=>{setView(v);localStorage.setItem('aj_oview',v)};
 const seg=(on)=>`px-3.5 py-1.5 text-label-lg transition ${on?'bg-primary text-on-primary':'bg-surface-container-lowest hover:bg-surface-container-high'}`;
 return(<div className="p-4 md:p-8 space-y-5">
  <div className="flex flex-wrap items-center gap-3"><div><h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Orders</h1><p className="text-body-md text-secondary">Track every order from new to delivered.</p></div>
   <div className="ml-auto flex items-center gap-3">{FB&&<span className="hidden sm:inline-flex items-center gap-1.5 text-label-md text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"/>Live updates</span>}
    <div className="hidden md:flex rounded-lg overflow-hidden border border-outline-variant"><button onClick={()=>chg('list')} className={seg(view==='list')}><I n="view_list"/> List</button><button onClick={()=>chg('board')} className={seg(view==='board')}><I n="view_kanban"/> Board</button></div></div></div>
  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">{PIPE.map(s=>
   <button key={s} onClick={()=>setF(f===s?'All':s)} className={`card p-4 text-left transition ${f===s?'ring-2 ring-primary shadow-md':'hover:shadow-md'}`}>
    <div className="flex items-center justify-between"><span className={`w-10 h-10 rounded-xl flex items-center justify-center ${SC[s]}`}><I n={ICON[s]}/></span>{s==='New'&&cnt(s)>0&&<span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"/>}</div>
    <div className="font-headline-md text-headline-md mt-3">{cnt(s)}</div><div className="text-label-md text-secondary">{s==='New'?'New orders':s}</div></button>)}</div>
  {orders.length>0&&<div className="flex flex-wrap items-center gap-3">
   <div className="relative flex-1 min-w-[220px] max-w-md"><I n="search" c="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"/><input className="inp !pl-10 !rounded-full" placeholder="Search order no, name or phone…" value={q} onChange={e=>setQ(e.target.value)}/></div>
   <div className="flex rounded-full overflow-hidden border border-outline-variant">{RANGES.map(([k,l])=><button key={k} onClick={()=>setRange(k)} className={seg(range===k)}>{l}</button>)}</div>
   <select className="inp !w-auto !rounded-full !py-2" value={pay} onChange={e=>setPay(e.target.value)}><option value="all">All payments</option><option value="unpaid">Unpaid</option><option value="paid">Paid</option></select>
   <button onClick={()=>setF(f==='Cancelled'?'All':'Cancelled')} className={`px-3.5 py-1.5 rounded-full text-label-lg ${f==='Cancelled'?SOLID.Cancelled:SC.Cancelled}`}>Cancelled ({cnt('Cancelled')})</button>
   {filtered&&<button onClick={clear} className="text-label-lg text-primary">Clear filters ✕</button>}</div>}
  {orders.length===0?
   <div className="card py-16 px-6 text-center"><div className="w-20 h-20 mx-auto rounded-full bg-primary-fixed text-primary flex items-center justify-center"><I n="receipt_long" c="!text-4xl"/></div>
    <h2 className="font-headline-md text-headline-md mt-5">No orders yet</h2><p className="text-body-md text-secondary mt-1 max-w-md mx-auto">When a customer checks out, the order appears here instantly with a sound alert, ready to confirm and ship.</p>
    <Link to="/" className="btn-p !rounded-full mt-6 inline-flex"><I n="storefront"/>View storefront</Link></div>
  :view==='board'?
   <div className="flex gap-3 overflow-x-auto pb-2">{PIPE.map(s=>{const col=base.filter(o=>o.status===s);return(
    <div key={s} onDragOver={e=>e.preventDefault()} onDrop={e=>{const o=orders.find(x=>x.id===e.dataTransfer.getData('text'));if(o&&o.status!==s)set(o,s)}} className="min-w-[260px] flex-1 bg-surface-container-low rounded-xl p-2.5">
     <div className="flex items-center justify-between px-1 pb-2.5"><span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-lg ${SC[s]}`}><I n={ICON[s]} c="!text-[16px]"/>{s}</span><span className="text-label-md text-secondary">{col.length} • {rs(col.reduce((a,o)=>a+o.total,0))}</span></div>
     <div className="space-y-2 min-h-[80px]">{col.map(o=><BoardCard key={o.id} o={o} onOpen={setSel}/>)}{!col.length&&<div className="text-label-md text-secondary text-center py-6 border-2 border-dashed border-outline-variant/60 rounded-lg">Drop orders here</div>}</div></div>)})}</div>
  :<><div className="flex items-center justify-between text-label-md text-secondary"><span>{list.length} order{list.length===1?'':'s'}{f!=='All'&&` • ${f}`}</span><span>Total value: <b className="text-on-surface">{rs(worth)}</b></span></div>
   {list.length?<div className="space-y-2.5">{list.map(o=><ListCard key={o.id} o={o} onOpen={setSel}/>)}</div>
   :<div className="card p-10 text-center"><I n="search_off" c="!text-4xl text-secondary"/><p className="mt-2 text-secondary">No orders match your filters.</p><button onClick={clear} className="btn-o !rounded-full mt-4">Clear filters</button></div>}</>}
  {cur&&<OrderDialog o={cur} onClose={()=>setSel(null)} onStatus={set}/>}</div>)}
