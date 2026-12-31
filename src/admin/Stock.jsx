import {useState} from 'react';import {useProducts,useCosts,useLogs} from '../lib/hooks';import {db} from '../lib/db';import {useAuth} from '../lib/auth';
import {I,rs,Modal,toast} from '../lib/ui';import {CATS} from '../lib/defaults';import {SEED_PRODUCTS} from '../lib/seed';import {FB} from '../lib/firebase';import {uploadImage,cld} from '../lib/cloudinary';

const st=p=>p.stock<=0?'out':p.stock<=p.reorder?'low':'ok';
const COL={ok:['bg-emerald-600','text-emerald-700','Healthy'],low:['bg-amber-500','text-amber-700','Low Stock'],out:['bg-primary','text-primary','Out of Stock']};
const F=({l,children,c=''})=><label className={`block ${c}`}><span className="text-label-md text-secondary">{l}</span>{children}</label>;

function Form({p,cost,onClose}){
 const[f,setF]=useState({name:'',sub:'',category:CATS[0],sku:'',price:'',oldPrice:'',stock:'',reorder:5,desc:'',images:[],...p,cost:cost??p.cost??''}),[busy,setBusy]=useState(false);
 const s=k=>e=>setF({...f,[k]:e.target.value});
 const up=async e=>{setBusy(true);try{const u=await Promise.all([...e.target.files].map(uploadImage));setF(x=>({...x,images:[...x.images,...u]}))}catch(x){toast(x.message)}setBusy(false)};
 const save=async()=>{if(!f.name||!f.price)return toast('Name and price are required');setBusy(true);
  try{await db.saveProduct({...f,id:p.id,price:+f.price,oldPrice:+f.oldPrice||0,cost:+f.cost||0,stock:+f.stock||0,reorder:+f.reorder||0,sku:f.sku||'AJ-'+Date.now().toString(36).toUpperCase(),image:f.images[0]||''});toast('Product saved');onClose()}catch(x){toast(x.message)}setBusy(false)};
 return(<Modal wide title={p.id?'Edit product':'Add product'} onClose={onClose}><div className="grid sm:grid-cols-2 gap-3">
  <F l="Name *" c="sm:col-span-2"><input className="inp" value={f.name} onChange={s('name')}/></F><F l="Subtitle"><input className="inp" value={f.sub} onChange={s('sub')}/></F>
  <F l="Category"><select className="inp" value={f.category} onChange={s('category')}>{CATS.map(c=><option key={c}>{c}</option>)}</select></F>
  <F l="Selling price (PKR) *"><input className="inp" type="number" value={f.price} onChange={s('price')}/></F><F l="Old price (for discount)"><input className="inp" type="number" value={f.oldPrice} onChange={s('oldPrice')}/></F>
  <F l="Cost price (private)"><input className="inp" type="number" value={f.cost} onChange={s('cost')}/></F><F l="SKU (auto if blank)"><input className="inp" value={f.sku} onChange={s('sku')}/></F>
  <F l="Stock"><input className="inp" type="number" value={f.stock} onChange={s('stock')}/></F><F l="Reorder level"><input className="inp" type="number" value={f.reorder} onChange={s('reorder')}/></F>
  <F l="Description" c="sm:col-span-2"><textarea className="inp" rows={3} value={f.desc} onChange={s('desc')}/></F>
  <div className="sm:col-span-2"><span className="text-label-md text-secondary">Images (Cloudinary) — first image is the cover</span><div className="flex flex-wrap gap-2 mt-1">{f.images.map((u,i)=><div key={i} className="relative"><img src={cld(u,150)} alt="" className="w-20 h-20 object-cover rounded-lg"/><button onClick={()=>setF({...f,images:f.images.filter((_,k)=>k!==i)})} className="absolute -top-2 -right-2 bg-primary text-white rounded-full w-5 h-5 text-xs">×</button></div>)}
   <label className="w-20 h-20 rounded-lg border-2 border-dashed border-outline flex items-center justify-center cursor-pointer text-secondary"><I n={busy?'hourglass_top':'add_photo_alternate'}/><input type="file" accept="image/*" multiple hidden onChange={up}/></label></div></div></div>
  <div className="flex justify-end gap-2 mt-5"><button className="btn-s" onClick={onClose}>Cancel</button><button disabled={busy} className="btn-p" onClick={save}>Save product</button></div></Modal>)}

export default function Stock({mode}){
 const m=mode==='manage',{user}=useAuth(),products=useProducts(),costs=useCosts(m),logs=useLogs(m);
 const[tab,setTab]=useState('all'),[q,setQ]=useState(''),[cat,setCat]=useState(''),[pg,setPg]=useState(0),[adj,setAdj]=useState(null),[edit,setEdit]=useState(null),[n,setN]=useState(1),[dir,setDir]=useState(1),[why,setWhy]=useState('New purchase');
 const cnt=k=>products.filter(p=>st(p)===k).length,missing=SEED_PRODUCTS.filter(s=>!products.some(p=>p.id===s.id)),imp=async()=>{try{await db.importSeed(missing);toast('Starter products imported')}catch(e){toast(e.message)}};
 const list=products.filter(p=>(tab==='all'||st(p)===tab)&&(!cat||p.category===cat)&&(!q||(p.name+p.sku).toLowerCase().includes(q.toLowerCase())));
 const rows=list.slice(pg*8,pg*8+8),pages=Math.ceil(list.length/8);
 const apply=async()=>{try{await db.adjustStock(adj,dir*Math.abs(+n||0),why,user?.email);toast('Stock updated');setAdj(null)}catch(e){toast(e.message)}};
 const del=async p=>{if(confirm(`Delete "${p.name}"?`))db.deleteProduct(p.id).then(()=>toast('Deleted')).catch(e=>toast(e.message))};
 const tabs=[['all',`All Products (${products.length})`],['low',`Low Stock (${cnt('low')})`],['out',`Out of Stock (${cnt('out')})`],...(m?[['log','Stock History']]:[])];
 return(<div className="p-4 md:p-8 space-y-4">
  <div className="flex flex-wrap items-center gap-3"><h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">{m?'Stock & Vitrines':'Stock View'}</h1>{m&&<div className="ml-auto flex gap-2">{FB&&missing.length>0&&<button className="btn-o" onClick={imp}><I n="cloud_upload"/>Import {missing.length} starter products</button>}<button className="btn-p" onClick={()=>setEdit({})}><I n="add"/>Add product</button></div>}</div>
  <div className="flex flex-wrap gap-2 items-center">{tabs.map(([k,l])=><button key={k} onClick={()=>{setTab(k);setPg(0)}} className={`px-3 py-1.5 rounded-lg text-label-lg ${tab===k?'bg-primary text-on-primary':'bg-surface-container-high'}`}>{l}</button>)}
   {tab!=='log'&&<><input className="inp !w-56 ml-auto" placeholder="Search name or SKU…" value={q} onChange={e=>{setQ(e.target.value);setPg(0)}}/><select className="inp !w-44" value={cat} onChange={e=>{setCat(e.target.value);setPg(0)}}><option value="">All divisions</option>{CATS.map(c=><option key={c}>{c}</option>)}</select></>}</div>
  {tab==='log'?<div className="card overflow-x-auto"><table className="w-full text-body-sm"><thead className="bg-surface-container-low text-left text-label-md text-secondary uppercase"><tr><th className="p-3">When</th><th>Product</th><th>Change</th><th>Reason</th><th>By</th></tr></thead><tbody>{logs.map(l=><tr key={l.id} className="border-t border-outline-variant/30"><td className="p-3">{new Date(l.at).toLocaleString()}</td><td>{l.name}</td><td className={l.delta>0?'text-emerald-700':'text-primary'}>{l.delta>0?'+':''}{l.delta}</td><td>{l.reason}</td><td>{l.by}</td></tr>)}</tbody></table>{!logs.length&&<p className="p-8 text-center text-secondary">No stock adjustments yet.</p>}</div>
  :<div className="card overflow-x-auto"><table className="w-full text-body-sm min-w-[820px]"><thead className="bg-surface-container-low text-left text-label-md text-secondary uppercase"><tr><th className="p-3">Item</th><th>Category</th><th>SKU</th><th className="w-48">Stock</th><th>Reorder</th>{m&&<th>Cost</th>}<th>Retail</th>{m&&<th/>}</tr></thead>
   <tbody>{rows.map(p=>{const k=st(p),c=COL[k];return(<tr key={p.id} className={`border-t border-outline-variant/30 ${k==='out'?'bg-primary-fixed/30':''}`}>
    <td className="p-3"><div className="flex items-center gap-3">{p.image&&<img src={cld(p.image,100)} alt="" className="w-11 h-11 rounded-lg object-cover"/>}<div><div className="font-semibold">{p.name}</div><div className="text-label-md text-secondary">{p.sub}</div></div></div></td>
    <td>{p.category}</td><td className="font-mono text-label-md">{p.sku}</td>
    <td><div className="flex justify-between text-label-md"><span className={`font-semibold ${c[1]}`}>{p.stock} units</span><span className={c[1]}>{c[2]}</span></div><div className="h-1.5 bg-surface-container-highest rounded mt-1"><div className={`h-full rounded ${c[0]}`} style={{width:Math.min(100,p.stock/Math.max(1,p.reorder*3)*100)+'%'}}/></div></td>
    <td>{p.reorder}</td>{m&&<td>{rs(costs[p.id])}</td>}<td className="font-semibold">{rs(p.price)}</td>
    {m&&<td className="whitespace-nowrap"><button className="btn-s !px-2 !py-1" title="Adjust stock" onClick={()=>{setAdj(p);setN(1);setDir(1)}}><I n="swap_vert"/></button> <button className="btn-s !px-2 !py-1" title="Edit" onClick={()=>setEdit(p)}><I n="edit"/></button> <button className="btn-s !px-2 !py-1" title="Delete" onClick={()=>del(p)}><I n="delete"/></button></td>}</tr>)})}</tbody></table>
   {!rows.length&&<p className="p-8 text-center text-secondary">{products.length?'No products found.':'No products yet — click “Add product” to create your first one.'}</p>}
   <div className="flex justify-between items-center p-3 text-label-md text-secondary"><span>Showing {rows.length} of {list.length}</span><div className="flex gap-2"><button disabled={pg===0} onClick={()=>setPg(pg-1)} className="btn-s !py-1 disabled:opacity-40">Previous</button><button disabled={pg+1>=pages} onClick={()=>setPg(pg+1)} className="btn-s !py-1 disabled:opacity-40">Next</button></div></div></div>}
  {adj&&<Modal title={`Adjust stock — ${adj.name}`} onClose={()=>setAdj(null)}><div className="space-y-3"><div className="text-body-sm text-secondary">Current stock: {adj.stock}</div>
   <div className="flex gap-2"><select className="inp !w-32" value={dir} onChange={e=>setDir(+e.target.value)}><option value={1}>Add (+)</option><option value={-1}>Remove (−)</option></select><input className="inp" type="number" min="1" value={n} onChange={e=>setN(e.target.value)}/></div>
   <select className="inp" value={why} onChange={e=>setWhy(e.target.value)}>{['New purchase','Damaged','Customer return','Correction'].map(r=><option key={r}>{r}</option>)}</select><button className="btn-p w-full" onClick={apply}>Apply</button></div></Modal>}
  {edit&&<Form p={edit} cost={costs[edit.id]} onClose={()=>setEdit(null)}/>}</div>)}
