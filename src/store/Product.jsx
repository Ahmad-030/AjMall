import {useState} from 'react';import {Link,useNavigate,useParams} from 'react-router-dom';
import {useProducts} from '../lib/hooks';import {useCart} from '../lib/cart';import {I,rs,Stars,toast} from '../lib/ui';import {cld} from '../lib/cloudinary';import {WHATSAPP} from '../lib/defaults';import {Card,pct} from './Home';import {slugOf} from '../lib/catalog';

export default function Product(){
 const{id}=useParams(),products=useProducts(),p=products.find(x=>x.id===id),add=useCart(s=>s.add),nav=useNavigate(),[q,setQ]=useState(1),[k,setK]=useState(0);
 if(!p)return <div className="p-20 text-center text-secondary">{products.length?'Product not found.':'Loading…'}</div>;
 const imgs=p.images?.length?p.images:[p.image],d=pct(p),out=p.stock<=0,rel=products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4);
 const msg=encodeURIComponent(`Assalam o Alaikum, I want to order: ${p.name} x${q} (${rs(p.price*q)})`);
 return(<main className="max-w-[1440px] mx-auto px-4 lg:px-12 py-6">
  <div className="text-label-md text-secondary mb-4"><Link to="/">Home</Link> / <Link to="/products">Products</Link> / <Link to={`/category/${slugOf(p.category)}`}>{p.category}</Link> / {p.name}</div>
  <div className="grid lg:grid-cols-2 gap-10">
   <div className="flex gap-3"><div className="flex flex-col gap-2">{imgs.map((u,i)=><button key={i} onClick={()=>setK(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${k===i?'border-primary':'border-transparent'}`}><img src={cld(u,150)} alt="" className="w-full h-full object-cover"/></button>)}</div>
    <div className="flex-1 card overflow-hidden relative">{d>0&&<span className="absolute top-3 left-3 bg-primary text-on-primary text-label-md px-3 py-1 rounded-full">{d}% OFF • SAVE {rs(p.oldPrice-p.price)}</span>}<img src={cld(imgs[k],1000)} alt={p.name} className="w-full aspect-square object-cover"/></div></div>
   <div><div className="text-label-md text-primary tracking-widest uppercase">{p.category} • SKU {p.sku}</div>
    <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg mt-1">{p.name}</h1><p className="font-tagline-honorific italic text-primary mt-1">{p.sub}</p>
    <div className="mt-2"><Stars r={p.rating||4.8}/> <span className="text-label-md text-emerald-700 ml-2">100% Authentic</span></div>
    <div className="card p-5 mt-4"><span className="font-headline-xl text-headline-xl-mobile md:text-headline-xl text-primary">{rs(p.price)}</span>{d>0&&<s className="ml-3 text-secondary">{rs(p.oldPrice)}</s>}
     </div>
    <p className={`mt-4 text-label-lg ${out?'text-error':p.stock<=5?'text-amber-700':'text-emerald-700'}`}>{out?'Out of stock':p.stock<=5?`Only ${p.stock} left at Jaranwala Central`:'In stock • dispatch in 24–48 hrs'}</p>
    <div className="flex items-center gap-3 mt-4"><span className="text-label-lg">Quantity</span><div className="flex items-center border border-outline-variant rounded-lg"><button className="px-3 py-2" onClick={()=>setQ(Math.max(1,q-1))}>−</button><span className="w-8 text-center">{q}</span><button className="px-3 py-2" onClick={()=>setQ(Math.min(p.stock||1,q+1))}>+</button></div></div>
    <div className="grid sm:grid-cols-2 gap-3 mt-5"><button disabled={out} onClick={()=>{add(p,q);toast('Added to cart')}} className="btn-s disabled:opacity-40"><I n="shopping_bag"/>Add to Cart</button><button disabled={out} onClick={()=>{add(p,q);nav('/cart')}} className="btn-p disabled:opacity-40"><I n="bolt"/>Proceed to Checkout</button></div>
    <a href={`https://wa.me/${WHATSAPP}?text=${msg}`} target="_blank" rel="noreferrer" className="btn bg-[#1e8e4a] text-white w-full mt-3"><I n="chat"/>Order via WhatsApp Concierge</a>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5 text-center text-label-md">{[['inventory_2','Safe packing'],['verified','Authenticity'],['payments','COD available'],['storefront','Physical store']].map(([i,t])=><div key={t} className="bg-surface-container-low rounded-lg p-3"><I n={i} c="text-primary"/><div>{t}</div></div>)}</div></div></div>
  <section className="mt-12 card p-6"><h2 className="font-headline-md text-headline-md">Description</h2><p className="text-body-lg text-secondary mt-2">{p.desc||'Genuine product with official brand warranty. Open-box inspection on delivery — pay only when you are satisfied (Cash on Delivery available in Jaranwala and Faisalabad division).'}</p></section>
  {rel.length>0&&<section className="mt-12"><h2 className="font-headline-md text-headline-md mb-4">You may also like</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{rel.map(x=><Card key={x.id} p={x}/>)}</div></section>}</main>)}
