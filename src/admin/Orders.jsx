import {useState} from 'react';import {useOrders} from '../lib/hooks';import {db} from '../lib/db';import {I,rs,ago,wa,Chip,Modal,toast,STATUSES} from '../lib/ui';

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const print=o=>{const w=window.open('','_blank');if(!w)return;
 w.document.write(`<title>${esc(o.code)}</title><body style="font-family:sans-serif;max-width:720px;margin:30px auto"><h2>AL JANNAT Shopping Mall — Invoice ${esc(o.code)}</h2><p>${esc(o.customer?.name)} · ${esc(o.customer?.phone)}<br>${esc(o.customer?.address)}</p><table width="100%" border="1" cellpadding="6" style="border-collapse:collapse">${o.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.qty)}</td><td>${rs(i.price*i.qty)}</td></tr>`).join('')}</table><h3>Total: ${rs(o.total)}</h3><p>Payment: ${esc(o.payment)}</p>`);w.document.close();w.focus();w.print()};

export default function Orders(){
 const orders=useOrders(),[f,setF]=useState('All'),[q,setQ]=useState(''),[sel,setSel]=useState(null),cur=sel&&orders.find(o=>o.id===sel);
 const list=orders.filter(o=>(f==='All'||o.status===f)&&(!q||(o.code+o.customer?.name+o.customer?.phone).toLowerCase().includes(q.toLowerCase())));
 const set=(o,s)=>db.setStatus(o.id,s).then(()=>toast(`${o.code} → ${s}`)).catch(e=>toast(e.message));
 return(<div className="p-4 md:p-8 space-y-4">
  <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Orders & Delivery</h1>
  <div className="flex flex-wrap gap-2 items-center">{['All',...STATUSES].map(s=><button key={s} onClick={()=>setF(s)} className={`px-3 py-1.5 rounded-full text-label-lg ${f===s?'bg-primary text-on-primary':'bg-surface-container-high'}`}>{s}{s==='New'&&orders.some(o=>o.status==='New')&&` (${orders.filter(o=>o.status==='New').length})`}</button>)}
   <input className="inp !w-64 ml-auto" placeholder="Search code, name, phone…" value={q} onChange={e=>setQ(e.target.value)}/></div>
  <div className="card overflow-x-auto"><table className="w-full text-body-sm min-w-[760px]"><thead className="bg-surface-container-low text-left text-label-md text-secondary uppercase"><tr><th className="p-3">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
   <tbody>{list.map(o=><tr key={o.id} className="border-t border-outline-variant/30">
    <td className="p-3"><button onClick={()=>setSel(o.id)} className="font-semibold text-primary">#{o.code}</button><div className="text-label-md text-secondary">{ago(o.createdAt)}</div></td>
    <td><div className="font-medium">{o.customer?.name}</div><div className="text-label-md text-secondary">{o.customer?.phone}</div><div className="text-label-md text-secondary line-clamp-2 max-w-[220px]">{o.customer?.address}</div></td><td className="max-w-[240px]"><div className="line-clamp-3">{o.items.map(i=>`${i.name} ×${i.qty}`).join(", ")}</div></td><td className="font-semibold">{rs(o.total)}</td><td>{o.payment}</td>
    <td><select className="inp !py-1.5 !w-36" value={o.status} onChange={e=>set(o,e.target.value)}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>
   {!list.length&&<p className="p-8 text-center text-secondary">No orders found.</p>}</div>
  {cur&&<Modal wide title={`Order #${cur.code}`} onClose={()=>setSel(null)}>
   <div className="flex flex-wrap items-center gap-3 mb-4"><Chip s={cur.status}/><span className="text-label-md text-secondary">{new Date(cur.createdAt).toLocaleString()} • {cur.payment}</span></div>
   <div className="grid sm:grid-cols-2 gap-4 text-body-sm"><div className="bg-surface-container-low rounded-lg p-3"><div className="font-semibold">{cur.customer?.name}</div><div>{cur.customer?.phone}{cur.customer?.alt&&` / ${cur.customer.alt}`}</div><div>{cur.customer?.address}</div>{cur.customer?.landmark&&<div>Near: {cur.customer.landmark}</div>}{cur.customer?.notes&&<div className="text-primary mt-1">Note: {cur.customer.notes}</div>}</div>
    <div className="space-y-2">{cur.items.map((i,k)=><div key={k} className="flex justify-between gap-3"><span>{i.name} × {i.qty}</span><span className="font-semibold">{rs(i.price*i.qty)}</span></div>)}{cur.discount>0&&<div className="flex justify-between text-primary"><span>Discount</span><span>− {rs(cur.discount)}</span></div>}<div className="flex justify-between border-t pt-2 font-title-md text-title-md"><span>Total</span><span className="text-primary">{rs(cur.total)}</span></div></div></div>
   <div className="flex flex-wrap gap-2 mt-5"><a className="btn bg-[#1e8e4a] text-white" href={wa(cur.customer?.phone)} target="_blank" rel="noreferrer"><I n="chat"/>WhatsApp customer</a><button className="btn-s" onClick={()=>print(cur)}><I n="print"/>Print invoice</button>
    {cur.status==='New'&&<><button className="btn-p" onClick={()=>set(cur,'Confirmed')}>Confirm</button><button className="btn-o" onClick={()=>set(cur,'Cancelled')}>Reject</button></>}</div></Modal>}</div>)}
