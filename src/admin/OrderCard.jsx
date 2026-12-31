import {I,rs,ago,wa,Chip,Modal,STATUSES,SC,SOLID,DOT,toast} from '../lib/ui';
import {cld} from '../lib/cloudinary';import {db} from '../lib/db';import {printDoc} from './invoice';

const NEXT={Confirmed:'Packed',Packed:'Shipped',Shipped:'Delivered'};
const Row=({icon,children,c=''})=><div className={`flex gap-2 items-start ${c}`}><I n={icon} c="!text-[16px] text-secondary mt-0.5"/><span className="min-w-0 break-words">{children}</span></div>;

// Compact list row: only buyer name, order number and price. Click opens the dialog.
export const OrderRow=({o,onOpen})=>(
 <button onClick={()=>onOpen(o.id)} className="w-full text-left bg-surface-container-low hover:bg-surface-container rounded-lg px-4 py-3 flex items-center gap-3 transition-colors">
  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${DOT[o.status]||'bg-outline-variant'}`}/>
  <div className="min-w-0 flex-1"><div className="font-title-md text-title-md truncate">{o.customer?.name}</div><div className="text-label-md text-secondary">#{o.code} • {ago(o.createdAt)}</div></div>
  <div className="text-right"><div className="font-title-md text-title-md whitespace-nowrap">{rs(o.total)}</div><Chip s={o.status}/></div><I n="chevron_right" c="text-secondary"/></button>);

// Full details dialog
export function OrderDialog({o,onClose,onStatus}){
 const c=o.customer||{},next=NEXT[o.status],sub=o.subtotal??o.items.reduce((a,i)=>a+i.price*i.qty,0);
 const pay=()=>db.setPaid(o.id,!o.paid).then(()=>toast(o.paid?'Marked as unpaid':'Payment received')).catch(e=>toast(e.message));
 return(<Modal wide title={`Order #${o.code}`} onClose={onClose}><div className="space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-label-md text-secondary">{new Date(o.createdAt).toLocaleString()} ({ago(o.createdAt)})</span><Chip s={o.status}/></div>
  <div className="bg-surface-container-low rounded-lg p-4 space-y-1.5 text-body-sm"><div className="font-title-md text-title-md mb-1">{c.name}</div>
   <Row icon="call"><a href={`tel:${c.phone}`} className="text-primary">{c.phone}</a>{c.alt&&<> / {c.alt}</>}</Row>
   {c.email&&<Row icon="mail">{c.email}</Row>}
   <Row icon="location_on">{c.address}{c.landmark&&<> (Near {c.landmark})</>}</Row>
   {c.notes&&<Row icon="sticky_note_2" c="text-primary">Note: {c.notes}</Row>}
   <Row icon="payments">{o.payment}</Row></div>
  <div className="space-y-2">{o.items.map((i,k)=><div key={k} className="flex items-center gap-3 text-body-sm">{i.image&&<img src={cld(i.image,100)} alt="" className="w-11 h-11 rounded-lg object-cover"/>}<span className="flex-1 min-w-0">{i.name}</span><span className="text-secondary">×{i.qty}</span><span className="font-semibold whitespace-nowrap">{rs(i.price*i.qty)}</span></div>)}
   <div className="text-body-sm space-y-1 border-t border-outline-variant/40 pt-2"><div className="flex justify-between"><span>Subtotal</span><span>{rs(sub)}</span></div>{o.discount>0&&<div className="flex justify-between text-primary"><span>Discount</span><span>− {rs(o.discount)}</span></div>}{o.delivery>0&&<div className="flex justify-between"><span>Delivery</span><span>{rs(o.delivery)}</span></div>}</div>
   <div className="flex justify-between font-title-md text-title-md border-t border-outline-variant/40 pt-2"><span>Total</span><span className="text-primary">{rs(o.total)}</span></div>
   <div className="flex items-center justify-between bg-surface-container-low rounded-lg px-3 py-2"><span className="text-body-sm">Payment: <b className={o.paid?'text-emerald-700':'text-amber-700'}>{o.paid?'Received':'Pending'}</b></span><button onClick={pay} className={`px-3 py-1 rounded-full text-label-lg ${o.paid?'bg-zinc-200 text-zinc-700':'bg-emerald-600 text-white'}`}>{o.paid?'Mark unpaid':'Mark as paid'}</button></div></div>
  <div><div className="text-label-md text-secondary mb-1.5">Order status — tap to change</div><div className="flex flex-wrap gap-2">{STATUSES.map(s=><button key={s} onClick={()=>s!==o.status&&onStatus(o,s)} className={`px-3.5 py-1.5 rounded-full text-label-lg transition ${o.status===s?SOLID[s]+' shadow ring-2 ring-offset-2 ring-black/10':SC[s]+' hover:opacity-70'}`}>{s}</button>)}</div></div>
  <div className="flex flex-wrap gap-2 items-center">
   {o.status==='New'&&<><button onClick={()=>onStatus(o,'Confirmed')} className="btn-p !py-2">Confirm</button><button onClick={()=>onStatus(o,'Cancelled')} className="btn-o !py-2">Reject</button></>}
   {next&&<button onClick={()=>onStatus(o,next)} className="btn-p !py-2">Mark as {next}</button>}
   <a href={wa(c.phone)} target="_blank" rel="noreferrer" className="btn bg-[#1e8e4a] text-white !py-2"><I n="chat"/>WhatsApp</a><a href={`tel:${c.phone}`} className="btn-s !py-2"><I n="call"/>Call</a>
   <button className="btn-s !py-2" onClick={()=>printDoc(o,'a4')}><I n="receipt_long"/>Invoice (A4)</button><button className="btn-s !py-2" onClick={()=>printDoc(o,'receipt')}><I n="print"/>Receipt (80mm)</button></div></div></Modal>)}
