import {useEffect} from 'react';import {Link,useLocation} from 'react-router-dom';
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
   {p.sub&&<span className="hidden sm:block text-body-sm text-secondary line-clamp-1">{p.sub}</span>}
   <div className="mt-auto pt-2 flex flex-wrap items-baseline gap-x-2"><span className="font-title-md text-title-md sm:font-headline-sm sm:text-headline-sm text-primary">{rs(p.price)}</span>{d>0&&<s className="text-body-sm text-secondary">{rs(p.oldPrice)}</s>}</div>
   <p className={`text-label-md ${p.stock<=0?'text-error':p.stock<=5?'text-amber-700':'text-emerald-700'}`}>{p.stock<=0?'Out of stock':p.stock<=5?`Only ${p.stock} left`:'In stock'}</p>
   <button disabled={p.stock<=0} onClick={()=>{add(p);toast('Added to cart')}} className="btn-p mt-2 !px-2 disabled:opacity-40"><I n="shopping_bag"/>Add to Cart</button></div></div>)}

export default function Home(){
 const products=useProducts(),loc=useLocation();
 useEffect(()=>{if(loc.hash)setTimeout(()=>document.getElementById(loc.hash.slice(1))?.scrollIntoView({behavior:'smooth'}),60)},[loc.key]);
 const offers=[...products].filter(p=>pct(p)>0&&p.stock>0).sort((a,b)=>pct(b)-pct(a)).slice(0,4);
 const hero=[...products].filter(p=>p.image&&p.stock>0).sort((a,b)=>pct(b)-pct(a)||b.price-a.price).slice(0,2);
 const best=[...products].sort((a,b)=>(b.stock>0)-(a.stock>0)).slice(0,8);
 const tiles=TILES.map(s=>{const ps=products.filter(p=>SLUGS[s].cats.includes(p.category));return{s,title:SLUGS[s].chip,n:ps.length,img:ps.find(p=>p.image)?.image}}).filter(t=>t.n>0);
 return(<main>
  <section className="bg-gradient-to-br from-primary to-[#2b0a0f] text-on-primary"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-10 md:py-14 grid lg:grid-cols-2 gap-8 md:gap-10 items-center">
   <div><span className="text-label-md tracking-widest bg-white/15 px-3 py-1 rounded-full">THE NAME OF TRUST • AJ JARANWALA</span>
    <h1 className="font-display-editorial text-display-editorial-mobile md:text-display-editorial mt-4">Quality Crockery & Home Electronics</h1>
    <p className="text-body-lg mt-4 opacity-90 max-w-xl">Shop crockery, cookware, electronics and appliances from Al Jannat Shopping Mall — delivered to your door.</p>
    <div className="flex flex-wrap gap-3 mt-6"><Link to="/category/crockery" className="btn bg-white text-primary">Explore Crockery</Link><Link to="/category/electronics" className="btn border border-white/60 text-white">Shop Electronics</Link><Link to="/products" className="btn border border-white/60 text-white"><I n="grid_view"/>All Products</Link></div></div>
   {hero.length>0&&<div className="grid grid-cols-2 gap-3 sm:gap-4">{hero.map(p=><Link key={p.id} to={`/product/${p.id}`} className="bg-white text-on-surface rounded-xl overflow-hidden shadow-lg"><img src={cld(p.image,500)} alt={p.name} className="aspect-[4/3] w-full object-cover"/><div className="p-3"><div className="text-label-md text-secondary line-clamp-1">{p.name}</div><div className="font-title-md text-title-md text-primary">{rs(p.price)}</div></div></Link>)}</div>}</div></section>
  <section className="bg-surface-container-low"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-5 grid grid-cols-3 gap-4 text-body-sm">{[['verified','Genuine products'],['payments','Cash on Delivery'],['storefront','Visit our store']].map(([i,t])=><div key={t} className="flex items-center gap-2"><I n={i} c="text-primary"/>{t}</div>)}</div></section>
  {offers.length>0&&<section id="deals" className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="mb-6"><div className="text-label-md text-primary tracking-widest">SPECIAL OFFERS</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Discounted Products</h2></div>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">{offers.map(p=><Card key={p.id} p={p}/>)}</div></section>}
  {tiles.length>0&&<section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="flex items-end justify-between gap-4 mb-6"><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Shop by Category</h2><Link to="/products" className="text-label-lg text-primary whitespace-nowrap">All Products →</Link></div>
   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">{tiles.map(t=><Link key={t.s} to={`/category/${t.s}`} className="card overflow-hidden hover:shadow-md transition-shadow">
    <div className="aspect-[4/3] bg-surface-container-low overflow-hidden">{t.img&&<img src={cld(t.img,400)} alt={t.title} loading="lazy" className="w-full h-full object-cover"/>}</div>
    <div className="p-3 sm:p-4 flex items-center justify-between gap-2"><div className="min-w-0"><div className="font-title-md text-title-md truncate">{t.title}</div><div className="text-label-md text-secondary">{t.n} product{t.n===1?'':'s'}</div></div><I n="arrow_forward" c="text-primary"/></div></Link>)}</div></section>}
  <section className="max-w-[1440px] mx-auto px-4 lg:px-12 pt-12"><div className="mb-6"><div className="text-label-md text-primary tracking-widest">FEATURED</div><h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">Featured Products</h2></div>
   {best.length?<><div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">{best.map(p=><Card key={p.id} p={p}/>)}</div><div className="text-center mt-8"><Link to="/products" className="btn-p !rounded-full px-8"><I n="grid_view"/>View all products</Link></div></>
   :<div className="card p-12 text-center text-secondary"><I n="inventory_2" c="!text-5xl"/><p className="mt-2">Our products are being added. Please check back soon.</p></div>}</section>
 </main>)}
