import {useMemo,useState} from 'react';import {Link} from 'react-router-dom';
import {ResponsiveContainer,AreaChart,Area,XAxis,YAxis,Tooltip,PieChart,Pie,Cell} from 'recharts';
import {useOrders,useProducts,useCosts} from '../lib/hooks';import {db} from '../lib/db';import {I,rs,ago,Chip,toast} from '../lib/ui';

const CROCK=['Fine Crockery','Cookware'],PIE=['#c8102e','#5b5f63','#c3c7cb','#e5bdbb','#921f2b'];
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const Kpi=({t,v,sub,icon,alert})=><div className={`card p-4 ${alert?'bg-primary-fixed/60 border-primary/30':''}`}><div className="flex justify-between text-label-md text-secondary uppercase"><span>{t}</span><I n={icon} c={alert?'text-primary':''}/></div><div className="font-headline-md text-headline-md mt-1">{v}</div><div className="text-label-md text-secondary">{sub}</div></div>;

export default function Overview({mode}){
 const m=mode==='manage',orders=useOrders(),products=useProducts(),costs=useCosts(m),[range,setRange]=useState(30);
 const live=useMemo(()=>orders.filter(o=>o.createdAt>=Date.now()-range*864e5&&o.status!=='Cancelled'),[orders,range]);
 const rev=sum(live,o=>o.total),cnt=live.length,fresh=orders.filter(o=>o.status==='New'),pending=orders.filter(o=>['New','Confirmed','Packed'].includes(o.status)).length;
 const profit=m?sum(live,o=>sum(o.items,i=>(i.price-(costs[i.id]||0))*i.qty)):0,clients=new Set(live.map(o=>o.uid||o.customer?.phone)).size,alerts=products.filter(p=>p.stock<=p.reorder).sort((a,b)=>a.stock-b.stock);
 const days=useMemo(()=>{const a=Array.from({length:range},(_,i)=>{const d=new Date(Date.now()-(range-1-i)*864e5);return{k:d.toDateString(),label:d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),Crockery:0,Electronics:0}});
  live.forEach(o=>{const d=a.find(x=>x.k===new Date(o.createdAt).toDateString());d&&o.items.forEach(i=>{d[CROCK.includes(i.category)?'Crockery':'Electronics']+=i.price*i.qty})});return a},[live,range]);
 const cats=useMemo(()=>{const c={};live.forEach(o=>o.items.forEach(i=>{c[i.category]=(c[i.category]||0)+i.price*i.qty}));return Object.entries(c).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value)},[live]);
 const top=useMemo(()=>{const c={};live.forEach(o=>o.items.forEach(i=>{const x=c[i.id]||(c[i.id]={id:i.id,name:i.name,units:0,rev:0});x.units+=i.qty;x.rev+=i.price*i.qty}));return Object.values(c).sort((a,b)=>b.rev-a.rev).slice(0,5)},[live]);
 const act=(o,s)=>db.setStatus(o.id,s).then(()=>toast(`${o.code} → ${s}`)).catch(e=>toast(e.message));
 return(<div className="p-4 md:p-8 space-y-6">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">{m?'Developer Console':'Welcome back, Shop Owner'}</h1><p className="text-body-md text-secondary">{m?'Catalog, stock and business analytics.':'Your orders and sales, live.'}</p></div>
   <div className="flex rounded-lg overflow-hidden border border-outline-variant">{[7,30,90].map(d=><button key={d} onClick={()=>setRange(d)} className={`px-4 py-2 text-label-lg ${range===d?'bg-primary text-on-primary':'bg-surface-container-lowest'}`}>{d} Days</button>)}</div></div>
  <div className={`card p-5 flex flex-wrap items-center gap-4 ${fresh.length?'border-primary bg-primary-fixed/40':''}`}>
   <span className="relative flex h-4 w-4">{fresh.length>0&&<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60"/>}<span className="relative inline-flex rounded-full h-4 w-4 bg-primary"/></span>
   <div><div className="font-headline-md text-headline-md">{fresh.length} new order{fresh.length===1?'':'s'} awaiting confirmation</div><div className="text-body-sm text-secondary">New orders appear here live the moment a customer checks out.</div></div>
   <Link to={m?'/manage/orders':'/client/orders'} className="btn-p ml-auto">Open orders</Link></div>
  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
   <Kpi t="Revenue" v={rs(rev)} sub={`Last ${range} days`} icon="payments"/><Kpi t="Orders" v={cnt} sub={`Avg ${(cnt/range).toFixed(1)}/day`} icon="shopping_bag"/>
   {m?<Kpi t="Net Profit" v={rs(profit)} sub={rev?`${(profit/rev*100).toFixed(1)}% margin`:'—'} icon="account_balance"/>:<Kpi t="Pending" v={pending} sub="New / Confirmed / Packed" icon="pending_actions"/>}
   <Kpi t="Avg Order" v={rs(cnt?rev/cnt:0)} sub="Per order" icon="donut_small"/><Kpi t="Active Clients" v={clients} sub="Unique customers" icon="groups"/><Kpi alert t="Stock Alerts" v={`${alerts.length} Products`} sub="At or below reorder level" icon="warning"/></div>
  <div className="grid lg:grid-cols-3 gap-6">
   <div className="card p-5 lg:col-span-2"><h3 className="font-headline-sm text-headline-sm">Revenue: Crockery vs Electronics</h3><div className="h-72 mt-2"><ResponsiveContainer><AreaChart data={days}><XAxis dataKey="label" tick={{fontSize:11}} interval={Math.ceil(range/8)}/><YAxis tick={{fontSize:11}} tickFormatter={v=>v>=1e6?v/1e6+'M':v>=1e3?v/1e3+'k':v}/><Tooltip formatter={v=>rs(v)}/>
    <Area type="monotone" dataKey="Crockery" stroke="#c8102e" fill="#c8102e" fillOpacity={.25}/><Area type="monotone" dataKey="Electronics" stroke="#5b5f63" fill="#5b5f63" fillOpacity={.2}/></AreaChart></ResponsiveContainer></div></div>
   <div className="card p-5"><h3 className="font-headline-sm text-headline-sm">Category Distribution</h3>{cats.length?<><div className="h-48"><ResponsiveContainer><PieChart><Pie data={cats} dataKey="value" innerRadius={50} outerRadius={80}>{cats.map((c,i)=><Cell key={c.name} fill={PIE[i%PIE.length]}/>)}</Pie><Tooltip formatter={v=>rs(v)}/></PieChart></ResponsiveContainer></div>
    <div className="space-y-1 text-body-sm">{cats.map((c,i)=><div key={c.name} className="flex justify-between"><span><span className="inline-block w-2.5 h-2.5 rounded-sm mr-2" style={{background:PIE[i%PIE.length]}}/>{c.name}</span><span>{rs(c.value)}</span></div>)}</div></>:<p className="text-secondary mt-6">No sales in this period.</p>}</div></div>
  <div className="grid lg:grid-cols-2 gap-6">
   <div className="card p-5"><h3 className="font-headline-sm text-headline-sm mb-3">Live Orders Feed</h3><div className="space-y-3">{orders.slice(0,5).map(o=>
    <div key={o.id} className="bg-surface-container-low rounded-lg p-3 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[160px]"><div className="text-label-md text-secondary">#{o.code} • {o.payment} • {ago(o.createdAt)}</div><div className="font-title-md text-title-md">{o.customer?.name}</div><div className="text-body-sm text-secondary line-clamp-1">{o.customer?.address}</div></div>
     <div className="text-right"><div className="font-title-md text-title-md">{rs(o.total)}</div><Chip s={o.status}/></div>
     {o.status==='New'&&<div className="flex gap-2 w-full"><button onClick={()=>act(o,'Confirmed')} className="btn-p flex-1 !py-1.5">Confirm</button><button onClick={()=>act(o,'Cancelled')} className="btn-o flex-1 !py-1.5">Reject</button></div>}</div>)}
    {!orders.length&&<p className="text-secondary">No orders yet.</p>}</div></div>
   <div className="card p-5"><h3 className="font-headline-sm text-headline-sm mb-3">{m?'Supplier Replenishment':'Low Stock'} <span className="text-label-md bg-primary-fixed text-primary px-2 py-0.5 rounded ml-2">{alerts.length} SKUs</span></h3><div className="space-y-3">{alerts.slice(0,4).map(p=>
    <div key={p.id} className="bg-surface-container-low rounded-lg p-3"><div className="flex justify-between gap-2"><div className="font-title-md text-title-md line-clamp-1">{p.name}</div><span className="text-label-md bg-primary text-on-primary px-2 rounded h-fit">{p.stock<=0?'Out':`Only ${p.stock}`}</span></div>
     <div className="h-1.5 bg-surface-container-highest rounded mt-2"><div className="h-full bg-primary rounded" style={{width:Math.min(100,p.stock/Math.max(1,p.reorder)*100)+'%'}}/></div><div className="text-label-md text-secondary mt-1">SKU {p.sku} • Reorder at {p.reorder}</div></div>)}
    {!alerts.length&&<p className="text-secondary">All stock levels are healthy.</p>}{m&&alerts.length>0&&<Link to="/manage/stock" className="btn-o w-full">Go to stock</Link>}</div></div></div>
  <div className="card p-5 overflow-x-auto"><h3 className="font-headline-sm text-headline-sm mb-3">Top 5 Best-Selling Products</h3><table className="w-full text-body-sm"><thead className="text-left text-label-md text-secondary uppercase"><tr><th className="py-2">Product</th><th>Units</th><th className="text-right">Revenue</th></tr></thead>
   <tbody>{top.map(t=><tr key={t.id} className="border-t border-outline-variant/30"><td className="py-2.5 font-medium">{t.name}</td><td>{t.units}</td><td className="text-right font-semibold">{rs(t.rev)}</td></tr>)}</tbody></table>{!top.length&&<p className="text-secondary">No sales in this period.</p>}</div></div>)}
