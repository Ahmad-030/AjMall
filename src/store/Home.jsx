import {useEffect,useState} from 'react';import {Link,useLocation} from 'react-router-dom';
import {useProducts} from '../lib/hooks';import {useCart} from '../lib/cart';import {I,rs,toast} from '../lib/ui';import {cld} from '../lib/cloudinary';import {SLUGS,TILES} from '../lib/catalog';

export const pct=p=>p.oldPrice>p.price?Math.round(100-p.price/p.oldPrice*100):0;

export function Card({p}){const add=useCart(s=>s.add),d=pct(p);
 return(<div className="card overflow-hidden flex flex-col">
  <Link to={`/product/${p.id}`} className="relative block aspect-square bg-surface-container-low">
   {p.image&&<img src={cld(p.image,500)} alt={p.name} loading="lazy" className="w-full h-full object-cover"/>}
   {d>0&&<span className="absolute top-2 left-2 bg-primary text-on-primary text-label-md px-2 py-0.5 rounded">-{d}%</span>}</Link>
  <div className="p-3 sm:p-4 flex flex-col gap-1 flex-1">
   <span className="text-label-md text-secondary uppercase truncate">{p.category}</span>
   <Link to={`/product/${p.id}`} className="font-title-md text-title-md line-clamp-2">{p.name}</Link>
   <span className="hidden sm:block text-body-sm text-secondary line-clamp-1">{p.sub}</span>
   <div className="mt-auto pt-2 flex flex-wrap items-baseline gap-x-2"><span className="font-title-md text-title-md sm:font-headline-sm sm:text-headline-sm text-primary">{rs(p.price)}</span>{d>0&&<s className="text-body-sm text-secondary">{rs(p.oldPrice)}</s>}</div>
   <p className={`text-label-md ${p.stock<=0?'text-error':p.stock<=5?'text-amber-700':'text-emerald-700'}`}>{p.stock<=0?'Out of stock':p.stock<=5?`Only ${p.stock} left`:'In stock'}</p>
   <button disabled={p.stock<=0} onClick={()=>{add(p);toast('Added to cart')}} className="btn-p mt-2 !px-2 disabled:opacity-40"><I n="shopping_bag"/>Add to Cart</button></div></div>)}

function Countdown(){const[t,s]=useState(0);
 useEffect(()=>{const f=()=>{const e=new Date();e.setHours(24,0,0,0);s(e-Date.now())};f();const i=setInterval(f,1000);return()=>clearInterval(i)},[]);
 const p=n=>String(Math.floor(n)).padStart(2,'0');
 return <div className="flex gap-2">{[[t/36e5,'Hrs'],[t/6e4%60,'Min'],[t/1e3%60,'Sec']].map(([v,l])=><div key={l} className="bg-primary text-on-primary rounded-lg px-3 py-1 text-center"><div className="font-headline-sm text-headline-sm">{p(v)}</div><div className="text-label-md">{l}</div></div>)}</div>}

export default function Home(){
 const products=useProducts(),loc=useLocation();
 useEffect(()=>{if(loc.hash)setTimeout(()=>document.getElementById(loc.hash.slice(1))?.scrollIntoView({behavior:'smooth'}),60)},[loc.key]);
 const flash=[...products].filter(p=>pct(p)>0&&p.stock>0).sort((a,b)=>pct(b)-pct(a)).slice(0,4);
 const hero=['p1','p11'].map(id=>products.find(p=>p.id===id)).filter(Boolean);
 const best=[...products].sort((a,b)=>(b.stock>0)-(a.stock>0)).slice(0,8);
 const tiles=TILES.map(s=>{const ps=products.filter(p=>SLUGS[s].cats.includes(p.category));return{s,title:SLUGS[s].chip,n:ps.length,img:ps.find(p=>p.image)?.image}});
 return(<main>
  <section className="bg-gradient-to-br from-primary to-[#2b0a0f] text-on-primary"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-10 md:py-14 grid lg:grid-cols-2 gap-8 md:gap-10 items-center">
   <div><span className="text-label-md tracking-widest bg-white/15 px-3 py-1 rounded-full">THE NAME OF TRUST • AJ JARANWALA</span>
    <h1 className="font-display-editorial text-display-editorial-mobile md:text-display-editorial mt-4">Regal Splendor for Modern Pakistani Homes</h1>
    <p className="text-body-lg mt-4 opacity-90 max-w-xl">Heirloom 24k gold-rimmed bone china dinner suites to premium 4K Smart cinema TVs. Genuine, authorized, with doorstep delivery.</p>
    <div className="flex flex-wrap gap-3 mt-6"><Link to="/category/crockery" className="btn bg-white text-primary">Explore Crockery</Link><Link to="/category/electronics" className="btn border border-white/60 text-white">Shop Electronics</Link><Link to="/products" className="btn border border-white/60 text-white"><I n="grid_view"/>All Products</Link></div>
    <div className="grid grid-cols-3 gap-4 mt-8 max-w-md text-center">{[['100%','Original Guaranteed'],['35+ Yrs','Jaranwala Heritage'],['24 Hrs','Local Express Delivery']].map(([a,b])=><div key={a}><div className="font-headline-md text-headline-md">{a}</div><div className="text-label-md opacity-80">{b}</div></div>)}</div></div>
   <div className="grid grid-cols-2 gap-3 sm:gap-4">{hero.map(p=><Link key={p.id} to={`/product/${p.id}`} className="bg-white text-on-surface rounded-xl overflow-hidden shadow-lg"><img src={cld(p.image,500)} alt={p.name} className="aspect-[4/3] w-full object-cover"/><div className="p-3"><div className="text-label-md text-secondary line-clamp-1">{p.name}</div><div className="font-title-md text-title-md text-primary">{rs(p.price)}</div></div></Link>)}</div></div></section>
  <section className="bg-surface-container-low"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-body-sm">{[['verified','100% Genuine Guaranteed'],['workspace_premium','Official brand warranty'],['assignment_return','7-day easy returns'],['payments','Cash on Delivery']].map(([i,t])=><div key={t} className="flex items-center gap-2"><I n={i} c="text-primary"/>{t}</div>)}</div></section>
  {flash.length>0&&<section id="deals" className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><div className="text-label-md text-primary tracking-widest">LIMITED WINDOW OPPORTUNITY</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Grand Flash Deals</h2></div><Countdown/></div>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">{flash.map(p=><Card key={p.id} p={p}/>)}</div></section>}
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="flex items-end justify-between gap-4 mb-6"><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Shop by Category</h2><Link to="/products" className="text-label-lg text-primary whitespace-nowrap">All Products →</Link></div>
   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">{tiles.map(t=><Link key={t.s} to={`/category/${t.s}`} className="card overflow-hidden hover:shadow-md transition-shadow">
    <div className="aspect-[4/3] bg-surface-container-low overflow-hidden">{t.img&&<img src={cld(t.img,400)} alt={t.title} loading="lazy" className="w-full h-full object-cover"/>}</div>
    <div className="p-3 sm:p-4 flex items-center justify-between gap-2"><div className="min-w-0"><div className="font-title-md text-title-md truncate">{t.title}</div><div className="text-label-md text-secondary">{t.n} products</div></div><I n="arrow_forward" c="text-primary"/></div></Link>)}</div></section>
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="mb-6"><div className="text-label-md text-primary tracking-widest">SHOWROOM BEST SELLERS</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Verified Customer Favorites</h2></div>
   {best.length?<div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">{best.map(p=><Card key={p.id} p={p}/>)}</div>:<div className="card p-12 text-center text-secondary">Loading…</div>}
   <div className="text-center mt-8"><Link to="/products" className="btn-p !rounded-full px-8"><I n="grid_view"/>View all products</Link></div></section>
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-14"><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg mb-6">What Jaranwala Families Say</h2>
   <div className="grid md:grid-cols-3 gap-5">{[['Haji Muhammad Anwar','We purchased a dinner set for our daughter’s wedding — packed in premium protective packaging, arrived without a single chip.'],['Ayesha Siddiqui','The inverter AC was installed the same week with full warranty paperwork. Honest pricing and genuine product.'],['Malik Kamran Qureshi','“The Name of Trust” isn’t just a slogan. Every purchase has been exactly as promised.']].map(([n,t])=><div key={n} className="card p-6"><div className="text-[#f5a524]">★★★★★</div><p className="text-body-md mt-2">{t}</p><div className="text-label-lg mt-3 text-primary">{n}</div></div>)}</div></section>
 </main>)}
