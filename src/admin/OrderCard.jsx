import {I,rs,ago,wa,Chip} from '../lib/ui';
import {cld} from '../lib/cloudinary';

const NEXT={Confirmed:'Packed',Packed:'Shipped',Shipped:'Delivered'};
const Row=({icon,children,c=''})=><div className={`flex gap-2 items-start ${c}`}><I n={icon} c="!text-[16px] text-secondary mt-0.5"/><span className="min-w-0 break-words">{children}</span></div>;

// Full order details: buyer, contact, address, items, payment, totals + actions
export default function OrderCard({o,onStatus}){
 const c=o.customer||{},next=NEXT[o.status];
 return(<div className="bg-surface-container-low rounded-lg p-4 space-y-3">
  <div className="flex flex-wrap items-start justify-between gap-2">
   <div className="min-w-0"><div className="text-label-md text-secondary">#{o.code} • {new Date(o.createdAt).toLocaleString()} ({ago(o.createdAt)})</div><div className="font-title-md text-title-md">{c.name}</div></div>
   <div className="text-right"><div className="font-title-md text-title-md">{rs(o.total)}</div><Chip s={o.status}/></div></div>
  <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-body-sm">
   <Row icon="call"><a href={`tel:${c.phone}`} className="text-primary">{c.phone}</a>{c.alt&&<> / {c.alt}</>}</Row>
   {c.email&&<Row icon="mail">{c.email}</Row>}
   <Row icon="location_on" c="sm:col-span-2">{c.address}{c.landmark&&<> (Near {c.landmark})</>}</Row>
   {c.notes&&<Row icon="sticky_note_2" c="sm:col-span-2 text-primary">Note: {c.notes}</Row>}
   <Row icon="payments">{o.payment}</Row></div>
  <div className="border-t border-outline-variant/40 pt-2 space-y-1.5">
   {o.items.map((i,k)=><div key={k} className="flex items-center gap-2 text-body-sm">{i.image&&<img src={cld(i.image,80)} alt="" className="w-9 h-9 rounded object-cover"/>}<span className="flex-1 min-w-0">{i.name}</span><span className="text-secondary">×{i.qty}</span><span className="font-semibold whitespace-nowrap">{rs(i.price*i.qty)}</span></div>)}
   {o.discount>0&&<div className="flex justify-between text-body-sm text-primary"><span>Discount</span><span>− {rs(o.discount)}</span></div>}
   <div className="flex justify-between font-semibold text-body-md border-t border-outline-variant/40 pt-1.5"><span>Total</span><span>{rs(o.total)}</span></div></div>
  <div className="flex flex-wrap gap-2">
   {o.status==='New'&&<><button onClick={()=>onStatus(o,'Confirmed')} className="btn-p flex-1 !py-2">Confirm</button><button onClick={()=>onStatus(o,'Cancelled')} className="btn-o flex-1 !py-2">Reject</button></>}
   {next&&<button onClick={()=>onStatus(o,next)} className="btn-p flex-1 !py-2">Mark as {next}</button>}
   <a href={wa(c.phone)} target="_blank" rel="noreferrer" className="btn bg-[#1e8e4a] text-white !py-2"><I n="chat"/>WhatsApp</a><a href={`tel:${c.phone}`} className="btn-s !py-2"><I n="call"/>Call</a></div></div>)}
