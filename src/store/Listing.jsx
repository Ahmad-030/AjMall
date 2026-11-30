import {useEffect,useMemo,useState} from 'react';import {Link,Navigate,useParams,useSearchParams} from 'react-router-dom';
import {useProducts} from '../lib/hooks';import {SLUGS,CHIPS} from '../lib/catalog';import {Card,pct} from './Home';

const SORTS=[['featured','Featured'],['price-asc','Price: low to high'],['price-desc','Price: high to low'],['discount','Biggest discount']];

// Separate pages: /products (everything) and /category/:slug
export default function Listing({mode}){
 const{slug}=useParams(),[sp,setSp]=useSearchParams(),products=useProducts(),[n,setN]=useState(12);
 const info=mode==='all'?{title:'All Products',desc:'Every crockery, electronics and appliance in our showroom.',cats:null}:SLUGS[slug];
 const q=(sp.get('q')||'').trim().toLowerCase(),sort=sp.get('sort')||'featured',stock=sp.get('stock')==='1';
 useEffect(()=>setN(12),[slug,mode,q,sort,stock]);
 const list=useMemo(()=>{if(!info)return[];
  let a=products.filter(p=>(!info.cats||info.cats.includes(p.category))&&(!q||(p.name+p.sub+p.category).toLowerCase().includes(q))&&(!stock||p.stock>0));
  if(sort==='price-asc')a=[...a].sort((x,y)=>x.price-y.price);else if(sort==='price-desc')a=[...a].sort((x,y)=>y.price-x.price);else if(sort==='discount')a=[...a].sort((x,y)=>pct(y)-pct(x));
  return a},[products,info,q,sort,stock]);
 if(!info)return <Navigate to="/products" replace/>;
 const upd=(k,v)=>{const x=new URLSearchParams(sp);v?x.set(k,v):x.delete(k);setSp(x,{replace:true})},here=mode==='all'?'all':slug;
 return(<main className="max-w-[1440px] mx-auto px-4 lg:px-10 py-6">
  <div className="text-label-md text-secondary mb-3"><Link to="/">Home</Link> / <Link to="/products">Products</Link>{mode==='cat'&&<> / {info.title}</>}</div>
  <div className="bg-gradient-to-br from-primary to-[#2b0a0f] text-on-primary rounded-2xl p-6 md:p-10"><h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">{info.title}</h1><p className="text-body-md opacity-90 mt-1 max-w-2xl">{info.desc}</p></div>
  <div className="flex gap-2 overflow-x-auto py-4 -mx-4 px-4 lg:mx-0 lg:px-0">{CHIPS.map(([s,l,to])=><Link key={s} to={to} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-label-lg ${here===s?'bg-primary text-on-primary':'bg-surface-container-high hover:bg-surface-container-highest'}`}>{l}</Link>)}</div>
  <div className="flex flex-wrap items-center gap-3 mb-4"><span className="text-body-sm text-secondary">{list.length} product{list.length===1?'':'s'}{q&&<> for “{sp.get('q')}” <button className="text-primary ml-1" onClick={()=>upd('q','')}>Clear ✕</button></>}</span>
   <div className="ml-auto flex items-center gap-3"><label className="flex items-center gap-2 text-label-lg cursor-pointer"><input type="checkbox" checked={stock} onChange={e=>upd('stock',e.target.checked?'1':'')} className="accent-[#c8102e]"/>In stock</label>
    <select value={sort} onChange={e=>upd('sort',e.target.value==='featured'?'':e.target.value)} className="inp !w-auto !py-2">{SORTS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></div></div>
  {list.length?<><div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">{list.slice(0,n).map(p=><Card key={p.id} p={p}/>)}</div>
   {n<list.length&&<div className="text-center mt-8"><button onClick={()=>setN(n+12)} className="btn-o !rounded-full px-8">Show more ({list.length-n} left)</button></div>}</>
  :<div className="card p-12 text-center text-secondary">{products.length?'No products match your filters.':'Loading…'}</div>}</main>)}
