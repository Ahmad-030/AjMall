import {useEffect,useState} from 'react';import {Link,useLocation,useSearchParams} from 'react-router-dom';
import {useProducts} from '../lib/hooks';import {useCart} from '../lib/cart';import {I,rs,toast} from '../lib/ui';import {cld} from '../lib/cloudinary';

export const GROUPS={crockery:['Fine Crockery','Cookware'],electronics:['Electronics'],appliances:['Large Appliances','Small Appliances']};
export const pct=p=>p.oldPrice>p.price?Math.round(100-p.price/p.oldPrice*100):0;

export function Card({p}){const add=useCart(s=>s.add),d=pct(p);
 return(<div className="card overflow-hidden flex flex-col">
  <Link to={`/product/${p.id}`} className="relative block aspect-square bg-surface-container-low">
   {p.image&&<img src={cld(p.image,500)} alt={p.name} loading="lazy" className="w-full h-full object-cover"/>}
   {d>0&&<span className="absolute top-2 left-2 bg-primary text-on-primary text-label-md px-2 py-0.5 rounded">-{d}%</span>}</Link>
  <div className="p-4 flex flex-col gap-1 flex-1">
   <span className="text-label-md text-secondary uppercase">{p.category}</span>
   <Link to={`/product/${p.id}`} className="font-title-md text-title-md line-clamp-2">{p.name}</Link>
   <span className="text-body-sm text-secondary line-clamp-1">{p.sub}</span>
   <div className="mt-auto pt-2"><span className="font-headline-sm text-headline-sm text-primary">{rs(p.price)}</span>{d>0&&<s className="ml-2 text-body-sm text-secondary">{rs(p.oldPrice)}</s>}</div>
   <p className={`text-label-md ${p.stock<=0?'text-error':p.stock<=5?'text-amber-700':'text-emerald-700'}`}>{p.stock<=0?'Out of stock':p.stock<=5?`Only ${p.stock} left`:'In stock'}</p>
   <button disabled={p.stock<=0} onClick={()=>{add(p);toast('Added to cart')}} className="btn-p mt-2 disabled:opacity-40"><I n="shopping_bag"/>Add to Cart</button></div></div>)}

function Countdown(){const[t,s]=useState(0);
 useEffect(()=>{const f=()=>{const e=new Date();e.setHours(24,0,0,0);s(e-Date.now())};f();const i=setInterval(f,1000);return()=>clearInterval(i)},[]);
 const p=n=>String(Math.floor(n)).padStart(2,'0');
 return <div className="flex gap-2">{[[t/36e5,'Hrs'],[t/6e4%60,'Min'],[t/1e3%60,'Sec']].map(([v,l])=><div key={l} className="bg-primary text-on-primary rounded-lg px-3 py-1 text-center"><div className="font-headline-sm text-headline-sm">{p(v)}</div><div className="text-label-md">{l}</div></div>)}</div>}

export default function Home(){
 const products=useProducts(),[sp]=useSearchParams(),loc=useLocation(),g=sp.get('g')||'',cat=sp.get('cat')||'',q=(sp.get('q')||'').toLowerCase();
 useEffect(()=>{if(loc.hash)setTimeout(()=>document.getElementById(loc.hash.slice(1))?.scrollIntoView({behavior:'smooth'}),60)},[loc.key]);
 const list=products.filter(p=>(!g||GROUPS[g]?.includes(p.category))&&(!cat||p.category===cat)&&(!q||(p.name+p.sub+p.category).toLowerCase().includes(q)));
 const flash=[...products].filter(p=>pct(p)>0&&p.stock>0).sort((a,b)=>pct(b)-pct(a)).slice(0,4);
 const hero=['p1','p11'].map(id=>products.find(p=>p.id===id)).filter(Boolean);
 const chips=[['','All'],['crockery','Crockery & Cookware'],['electronics','Electronics'],['appliances','Appliances']];
 return(<main>
  <section className="bg-gradient-to-br from-primary to-[#2b0a0f] text-on-primary"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-14 grid lg:grid-cols-2 gap-10 items-center">
   <div><span className="text-label-md tracking-widest bg-white/15 px-3 py-1 rounded-full">THE NAME OF TRUST • AJ JARANWALA</span>
    <h1 className="font-display-editorial text-display-editorial-mobile md:text-display-editorial mt-4">Regal Splendor for Modern Pakistani Homes</h1>
    <p className="text-body-lg mt-4 opacity-90 max-w-xl">From heirloom 24k gold-rimmed 72-piece bone china dinner suites to premier energy-saving 4K Smart QLED cinema centers. Genuine, authorized, with doorstep delivery.</p>
    <div className="flex flex-wrap gap-3 mt-6"><Link to="/?g=crockery#shop" className="btn bg-white text-primary">Explore Crockery</Link><Link to="/?g=electronics#shop" className="btn border border-white/60 text-white">Shop Electronics</Link></div>
    <div className="grid grid-cols-3 gap-4 mt-8 max-w-md text-center">{[['100%','Original Guaranteed'],['35+ Yrs','Jaranwala Heritage'],['24 Hrs','Local Express Delivery']].map(([a,b])=><div key={a}><div className="font-headline-md text-headline-md">{a}</div><div className="text-label-md opacity-80">{b}</div></div>)}</div></div>
   <div className="grid grid-cols-2 gap-4">{hero.map(p=><Link key={p.id} to={`/product/${p.id}`} className="bg-white text-on-surface rounded-xl overflow-hidden shadow-lg"><img src={cld(p.image,500)} alt={p.name} className="aspect-[4/3] w-full object-cover"/><div className="p-3"><div className="text-label-md text-secondary line-clamp-1">{p.name}</div><div className="font-title-md text-title-md text-primary">{rs(p.price)}</div></div></Link>)}</div></div></section>
  <section className="bg-surface-container-low"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-body-sm">{[['verified','100% Genuine Guaranteed'],['workspace_premium','Official brand warranty'],['assignment_return','7-day easy returns'],['payments','Cash on Delivery']].map(([i,t])=><div key={t} className="flex items-center gap-2"><I n={i} c="text-primary"/>{t}</div>)}</div></section>
  {flash.length>0&&<section id="deals" className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><div className="text-label-md text-primary tracking-widest">LIMITED WINDOW OPPORTUNITY</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Grand Flash Deals</h2></div><Countdown/></div>
   <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{flash.map(p=><Card key={p.id} p={p}/>)}</div></section>}
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12 grid md:grid-cols-2 gap-6">{[['crockery','Fine Crockery & Dining Heirlooms','Dinner sets, tea sets, crystal glassware and cutlery for celebrations.'],['electronics','Smart Living & Home Electronics','Inverter AC, 4K TVs, freezers and kitchen appliances with official warranty.']].map(([k,t,d])=>
   <Link key={k} to={`/?g=${k}#shop`} className="card p-8 bg-gradient-to-br from-surface-container-lowest to-primary-fixed/50 hover:shadow-md"><h3 className="font-headline-md text-headline-md">{t}</h3><p className="text-body-md text-secondary mt-2">{d}</p><span className="btn-p mt-5 inline-flex">Visit the {k==='crockery'?'Vitrine':'Electronics Floor'} <I n="arrow_forward"/></span></Link>)}</section>
  <section id="shop" className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><div className="text-label-md text-primary tracking-widest">SHOWROOM BEST SELLERS</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Verified Customer Favorites</h2></div>
   <div className="flex flex-wrap gap-2">{chips.map(([k,l])=><Link key={k} to={k?`/?g=${k}#shop`:'/#shop'} className={`px-4 py-1.5 rounded-full text-label-lg ${!cat&&g===k?'bg-primary text-on-primary':'bg-surface-container-high'}`}>{l}</Link>)}{cat&&<Link to="/#shop" className="px-4 py-1.5 rounded-full text-label-lg bg-primary text-on-primary">{cat} ✕</Link>}</div></div>
   {list.length?<div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{list.map(p=><Card key={p.id} p={p}/>)}</div>:<div className="card p-12 text-center text-secondary">{products.length?'No products match your search.':'Loading…'}</div>}</section>
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-14"><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg mb-6">What Jaranwala Families Say</h2>
   <div className="grid md:grid-cols-3 gap-5">{[['Haji Muhammad Anwar','We purchased a dinner set for our daughter’s wedding — packed in premium protective packaging, arrived without a single chip.'],['Ayesha Siddiqui','The inverter AC was installed the same week with full warranty paperwork. Honest pricing and genuine product.'],['Malik Kamran Qureshi','“The Name of Trust” isn’t just a slogan. Every purchase has been exactly as promised.']].map(([n,t])=><div key={n} className="card p-6"><div className="text-[#f5a524]">★★★★★</div><p className="text-body-md mt-2">{t}</p><div className="text-label-lg mt-3 text-primary">{n}</div></div>)}</div></section>
 </main>)}
