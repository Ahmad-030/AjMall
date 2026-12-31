import {rs} from '../lib/ui';import {LOGO} from '../lib/defaults';import {SHOP} from '../lib/shop';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>new Date(t).toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});

// kind: 'a4' (full invoice) or 'receipt' (80mm thermal slip)
export function printDoc(o,kind='a4'){
 const c=o.customer||{},sub=o.subtotal??o.items.reduce((a,i)=>a+i.price*i.qty,0),disc=o.discount||0,fee=o.delivery||0,logo=new URL(LOGO,location.origin).href;
 const contact=[SHOP.phone&&'Tel: '+SHOP.phone,SHOP.whatsapp&&'WhatsApp: +'+SHOP.whatsapp,SHOP.email].filter(Boolean);
 const stamp=o.paid?'PAID':(o.payment==='Cash on Delivery'?'CASH ON DELIVERY':'PAYMENT PENDING');
 const money=[['Subtotal',rs(sub)],...(disc>0?[['Discount','− '+rs(disc)]]:[]),...(fee>0?[['Delivery',rs(fee)]]:[])];
 const a4=`<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(o.code)}</title><style>
@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#1b1b1f;font-size:12px;margin:0}
.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #c8102e;padding-bottom:12px}
.brand{display:flex;gap:12px;align-items:center}.brand img{width:72px;height:72px;border-radius:50%}
.brand h1{margin:0;font-size:22px;color:#c8102e;letter-spacing:1px}.brand p{margin:2px 0;color:#5b5f63;font-size:11px}
.inv{text-align:right}.inv h2{margin:0;font-size:26px;letter-spacing:3px}.inv div{margin-top:3px}
.stamp{display:inline-block;margin-top:8px;padding:3px 10px;border:2px solid ${o.paid?'#1e8e4a':'#c8102e'};color:${o.paid?'#1e8e4a':'#c8102e'};border-radius:4px;font-weight:700;letter-spacing:1px}
.grid{display:flex;gap:16px;margin:18px 0}.box{flex:1;background:#f5f6f8;border-radius:8px;padding:12px}.box h4{margin:0 0 6px;font-size:10px;letter-spacing:1.5px;color:#5b5f63;text-transform:uppercase}
table{width:100%;border-collapse:collapse}th{background:#c8102e;color:#fff;text-align:left;padding:8px;font-size:11px}td{padding:9px 8px;border-bottom:1px solid #e4e4e8}.r{text-align:right}.c{text-align:center}
.tot{width:290px;margin:14px 0 0 auto}.tot div{display:flex;justify-content:space-between;padding:4px 0}.tot .g{border-top:2px solid #1b1b1f;font-size:15px;font-weight:700;margin-top:4px;padding-top:8px}
.foot{margin-top:60px;display:flex;justify-content:space-between}.sig{width:200px;border-top:1px solid #999;padding-top:4px;text-align:center;color:#5b5f63;font-size:11px}
.thanks{text-align:center;margin-top:30px;color:#5b5f63}</style></head><body>
<div class="top"><div class="brand"><img src="${esc(logo)}" alt=""><div><h1>${esc(SHOP.name.toUpperCase())}</h1><p><i>${esc(SHOP.tagline)}</i></p><p>${esc(SHOP.address)}</p>${contact.length?`<p>${contact.map(esc).join(' &nbsp;|&nbsp; ')}</p>`:''}</div></div>
<div class="inv"><h2>INVOICE</h2><div><b>No:</b> ${esc(o.code)}</div><div><b>Date:</b> ${esc(fmt(o.createdAt))}</div><div class="stamp">${stamp}</div></div></div>
<div class="grid"><div class="box"><h4>Bill to</h4><b>${esc(c.name)}</b><br>${esc(c.phone)}${c.alt?' / '+esc(c.alt):''}<br>${esc(c.address)}${c.landmark?'<br>Near: '+esc(c.landmark):''}${c.email?'<br>'+esc(c.email):''}</div>
<div class="box"><h4>Order details</h4>Payment: <b>${esc(o.payment)}</b><br>Order status: <b>${esc(o.status)}</b>${c.notes?'<br>Note: '+esc(c.notes):''}</div></div>
<table><thead><tr><th class="c" style="width:36px">#</th><th>Item</th><th class="c" style="width:50px">Qty</th><th class="r" style="width:110px">Unit price</th><th class="r" style="width:120px">Amount</th></tr></thead><tbody>
${o.items.map((i,k)=>`<tr><td class="c">${k+1}</td><td>${esc(i.name)}</td><td class="c">${esc(i.qty)}</td><td class="r">${rs(i.price)}</td><td class="r">${rs(i.price*i.qty)}</td></tr>`).join('')}</tbody></table>
<div class="tot">${money.map(([k,v])=>`<div><span>${k}</span><span>${v}</span></div>`).join('')}<div class="g"><span>TOTAL</span><span>${rs(o.total)}</span></div>${o.paid?'':`<div><span>Amount due</span><span><b>${rs(o.total)}</b></span></div>`}</div>
<div class="foot"><div class="sig">Customer signature</div><div class="sig">Authorized signature</div></div>
<div class="thanks">Thank you for shopping with ${esc(SHOP.name)}. Please keep this invoice for warranty and returns.</div></body></html>`;
 const rc=`<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${esc(o.code)}</title><style>
@page{size:80mm auto;margin:3mm}body{font-family:'Courier New',monospace;font-size:11px;width:72mm;margin:0 auto;color:#000}
.c{text-align:center}.b{font-weight:700}hr{border:0;border-top:1px dashed #000;margin:6px 0}.row{display:flex;justify-content:space-between;gap:6px}img{width:46px;height:46px;border-radius:50%}</style></head><body>
<div class="c"><img src="${esc(logo)}" alt=""><div class="b" style="font-size:14px">${esc(SHOP.name)}</div><div>${esc(SHOP.address)}</div>${contact.map(x=>`<div>${esc(x)}</div>`).join('')}</div><hr>
<div class="row"><span>Invoice</span><span class="b">${esc(o.code)}</span></div><div class="row"><span>Date</span><span>${esc(fmt(o.createdAt))}</span></div>
<div>Customer: ${esc(c.name)}</div><div>Phone: ${esc(c.phone)}</div><div>${esc(c.address)}</div><hr>
${o.items.map(i=>`<div class="b">${esc(i.name)}</div><div class="row"><span>${esc(i.qty)} x ${rs(i.price)}</span><span>${rs(i.price*i.qty)}</span></div>`).join('')}<hr>
${money.map(([k,v])=>`<div class="row"><span>${k}</span><span>${v}</span></div>`).join('')}<div class="row b" style="font-size:13px"><span>TOTAL</span><span>${rs(o.total)}</span></div><hr>
<div>Payment: ${esc(o.payment)}</div><div class="c b" style="margin-top:4px">${stamp}</div><hr><div class="c">Thank you for shopping with us!<br>${esc(SHOP.tagline)}</div></body></html>`;
 const w=window.open('','_blank');if(!w){alert('Please allow pop-ups to print.');return}
 w.document.write((kind==='receipt'?rc:a4).replace('</body>','<script>window.onload=function(){setTimeout(function(){window.print()},250)}<\/script></body>'));w.document.close();
}
