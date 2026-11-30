import {useEffect,useMemo,useRef,useState} from 'react';import {Link,Outlet,useLocation,useNavigate} from 'react-router-dom';
import {useAuth} from '../lib/auth';import {useCart} from '../lib/cart';import {useProducts} from '../lib/hooks';
import {I,rs} from '../lib/ui';import {cld} from '../lib/cloudinary';import {LOGO,WHATSAPP} from '../lib/defaults';import {pct} from './Home';import {slugOf} from '../lib/catalog';

const MENU={
 crockery:{t:'Crockery',links:[['Fine Crockery & Dinner Sets','fine-crockery','restaurant','Bone china, tea sets, cutlery & crystal glassware'],['Cookware & Serveware','cookware','soup_kitchen','Pots, hotpots and wedding serveware']]},
 electronics:{t:'Electronics',links:[['Smart TVs & Displays','electronics','tv','4K, OLED and Google TV with official warranty']]},
 appliances:{t:'Appliances',links:[['Large Appliances','large-appliances','kitchen','Freezers, inverter ACs and refrigerators'],['Small Kitchen Appliances','small-appliances','blender','Air fryers, processors, microwaves']]},
};
const catUrl=s=>`/category/${s}`;
const iconBtn='relative w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center transition-colors';

function Search({products}){
 const nav=useNavigate(),[q,setQ]=useState(''),[open,setOpen]=useState(false),ref=useRef(),inp=useRef();
 useEffect(()=>{
  const d=e=>{if(!ref.current?.contains(e.target))setOpen(false)};
  const k=e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){if(!inp.current?.offsetParent)return;e.preventDefault();inp.current.focus()}};
  document.addEventListener('mousedown',d);document.addEventListener('keydown',k);return()=>{document.removeEventListener('mousedown',d);document.removeEventListener('keydown',k)}},[]);
 const hits=useMemo(()=>q.trim()?products.filter(p=>(p.name+p.sub+p.category).toLowerCase().includes(q.trim().toLowerCase())).slice(0,5):[],[q,products]);
 const go=e=>{e.preventDefault();if(!q.trim())return;setOpen(false);nav(`/products?q=${encodeURIComponent(q.trim())}`)};
 return(<form ref={ref} onSubmit={go} className="relative w-full min-w-0">
  <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant/40 focus-within:border-primary focus-within:bg-white rounded-full px-4 h-11 transition">
   <I n="search" c="text-secondary"/><input ref={inp} value={q} onChange={e=>{setQ(e.target.value);setOpen(true)}} onFocus={()=>setOpen(true)} placeholder="Search dinner sets, TVs, air fryers…" className="flex-1 min-w-0 bg-transparent outline-none text-body-md"/>
   {q?<button type="button" onClick={()=>{setQ('');inp.current.focus()}}><I n="close" c="text-secondary"/></button>:<kbd className="hidden lg:block text-label-md text-secondary border border-outline-variant rounded px-1.5">/</kbd>}</div>
  {open&&q.trim()&&<div className="absolute left-0 right-0 top-full mt-2 card shadow-xl overflow-hidden z-50">
   {hits.map(p=><Link key={p.id} to={`/product/${p.id}`} onClick={()=>setOpen(false)} className="flex items-center gap-3 px-3 py-2 hover:bg-surface-container-low">
    <img src={cld(p.image,100)} alt="" className="w-11 h-11 rounded-lg object-cover bg-surface-container"/><div className="flex-1 min-w-0"><div className="text-body-sm font-medium truncate">{p.name}</div><div className="text-label-md text-secondary">{p.category}</div></div><div className="text-label-lg text-primary whitespace-nowrap">{rs(p.price)}</div></Link>)}
   {!hits.length&&<div className="p-4 text-body-sm text-secondary">No matches for “{q}”.</div>}
   {hits.length>0&&<button className="w-full text-left px-4 py-3 text-label-lg text-primary border-t border-outline-variant/30">See all results for “{q}” →</button>}</div>}</form>)}

function Account(){
 const{user,role,logout}=useAuth(),[o,setO]=useState(false),r=useRef();
 useEffect(()=>{const d=e=>{if(!r.current?.contains(e.target))setO(false)};document.addEventListener('mousedown',d);return()=>document.removeEventListener('mousedown',d)},[]);
 if(!user)return <><Link to="/login" aria-label="Sign in" className={iconBtn+' sm:hidden'}><I n="person"/></Link><Link to="/login" className="hidden sm:inline-flex btn-s !rounded-full !py-2 !px-4"><I n="person"/>Sign in</Link></>;
 return(<div ref={r} className="relative"><button onClick={()=>setO(!o)} className="w-10 h-10 rounded-full bg-primary text-on-primary font-bold" aria-label="Account">{(user.name||'U')[0].toUpperCase()}</button>
  {o&&<div className="absolute right-0 top-full mt-2 w-60 card shadow-xl p-2 z-50"><div className="px-3 py-2 border-b border-outline-variant/30"><div className="font-semibold truncate">{user.name}</div><div className="text-label-md text-secondary truncate">{user.email}</div></div>
   {role&&<Link onClick={()=>setO(false)} to={role==='developer'?'/manage':'/client'} className="flex items-center gap-2 px-3 py-2 mt-1 rounded-lg hover:bg-surface-container-low text-body-sm"><I n="dashboard"/>Admin panel</Link>}
   <button onClick={()=>{setO(false);logout()}} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-container-low text-body-sm text-primary"><I n="logout"/>Sign out</button></div>}</div>)}

function CartDrawer({open,onClose}){
 const{items,qty,remove}=useCart(),total=items.reduce((a,b)=>a+b.qty*b.price,0),n=items.reduce((a,b)=>a+b.qty,0);
 return(<div className={`fixed inset-0 z-[60] ${open?'':'pointer-events-none'}`}><div onClick={onClose} className={`absolute inset-0 bg-black/40 transition-opacity ${open?'opacity-100':'opacity-0'}`}/>
  <aside className={`absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col transition-transform duration-300 ${open?'translate-x-0':'translate-x-full'}`}>
   <div className="flex items-center justify-between p-4 border-b border-outline-variant/30"><h3 className="font-headline-sm text-headline-sm">Your Cart ({n})</h3><button onClick={onClose} className={iconBtn}><I n="close"/></button></div>
   <div className="flex-1 overflow-y-auto p-4 space-y-3">{items.map(i=><div key={i.id} className="flex gap-3"><img src={cld(i.image,150)} alt="" className="w-16 h-16 rounded-lg object-cover"/>
    <div className="flex-1 min-w-0"><div className="text-body-sm font-medium line-clamp-2">{i.name}</div><div className="text-label-lg text-primary">{rs(i.price)}</div>
     <div className="flex items-center gap-3 mt-1"><div className="flex items-center border border-outline-variant rounded-full text-body-sm"><button className="px-2.5" onClick={()=>qty(i.id,i.qty-1)}>−</button><span className="w-5 text-center">{i.qty}</span><button className="px-2.5" onClick={()=>qty(i.id,i.qty+1)}>+</button></div><button onClick={()=>remove(i.id)} className="text-label-md text-secondary hover:text-primary">Remove</button></div></div></div>)}
    {!items.length&&<div className="text-center text-secondary pt-16"><I n="shopping_bag" c="!text-5xl"/><p className="mt-2">Your cart is empty</p></div>}</div>
   {items.length>0&&<div className="p-4 border-t border-outline-variant/30 space-y-2"><div className="flex justify-between font-title-md text-title-md"><span>Subtotal</span><span className="text-primary">{rs(total)}</span></div>
    <Link to="/cart" className="btn-p w-full !rounded-full">Checkout</Link></div>}</aside></div>)}

function MobileMenu({open,onClose}){
 const{user,logout}=useAuth(),row='flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-surface-container-low text-body-md';
 return(<div className={`fixed inset-0 z-[60] lg:hidden ${open?'':'pointer-events-none'}`}><div onClick={onClose} className={`absolute inset-0 bg-black/40 transition-opacity ${open?'opacity-100':'opacity-0'}`}/>
  <aside className={`absolute left-0 top-0 h-full w-80 max-w-[85%] bg-white shadow-2xl overflow-y-auto transition-transform duration-300 ${open?'translate-x-0':'-translate-x-full'}`}>
   <div className="flex items-center justify-between p-4 border-b border-outline-variant/30"><div className="flex items-center gap-2"><img src={LOGO} alt="" className="h-9 w-9 rounded-full"/><b className="text-primary">AL JANNAT</b></div><button onClick={onClose}><I n="close"/></button></div>
   <div className="p-3"><Link to="/" className={row}><I n="home" c="text-primary"/>Home</Link><Link to="/products" className={row}><I n="grid_view" c="text-primary"/>All Products</Link><Link to="/#deals" className={row}><I n="bolt" c="text-primary"/>Flash Deals</Link>
    {Object.values(MENU).map(m=><div key={m.t} className="mt-2"><div className="px-3 text-label-md text-secondary tracking-widest uppercase">{m.t}</div>{m.links.map(([t,c,ic])=><Link key={c} to={catUrl(c)} className={row}><I n={ic} c="text-primary"/>{t}</Link>)}</div>)}
    <div className="border-t border-outline-variant/30 mt-3 pt-3">{user?<button onClick={()=>{onClose();logout()}} className={row+' w-full text-primary'}><I n="logout"/>Sign out</button>:<Link to="/login" className={row}><I n="person" c="text-primary"/>Sign in</Link>}
     <a href={`https://wa.me/${WHATSAPP}`} className={row}><I n="chat" c="text-emerald-600"/>WhatsApp Concierge</a></div></div></aside></div>)}

export default function Layout(){
 const items=useCart(s=>s.items),products=useProducts(),loc=useLocation(),[sc,setSc]=useState(false),[mega,setMega]=useState(''),[cart,setCart]=useState(false),[mob,setMob]=useState(false);
 const count=items.reduce((a,b)=>a+b.qty,0),total=items.reduce((a,b)=>a+b.qty*b.price,0);
 useEffect(()=>{const f=()=>setSc(window.scrollY>8);f();window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[]);
 useEffect(()=>{if(!loc.hash)window.scrollTo(0,0);setCart(false);setMob(false);setMega('')},[loc.pathname,loc.key]);
 const nl=(k)=>`flex items-center gap-1 px-3 h-11 text-label-lg border-b-2 transition-colors hover:text-primary ${mega===k&&k?'border-primary text-primary':'border-transparent'}`;
 const m=MENU[mega],feat=m&&products.filter(p=>m.links.some(l=>l[1]===slugOf(p.category))&&p.stock>0).sort((a,b)=>pct(b)-pct(a))[0];
 return(<div>
  <div className="bg-inverse-surface text-inverse-on-surface text-label-md"><div className="max-w-[1440px] mx-auto px-4 lg:px-10 h-9 flex items-center justify-between gap-4">
   <span className="truncate"><I n="local_shipping" c="!text-[16px] mr-1.5 text-primary-fixed-dim"/>Free delivery in Jaranwala above Rs. 5,000 · Cash on Delivery</span>
   <div className="hidden md:flex items-center gap-5"><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="hover:text-white"><I n="chat" c="!text-[16px] mr-1"/>WhatsApp +{WHATSAPP.replace(/(\d{2})(\d{3})(\d+)/,'$1 $2 $3')}</a><Link to="/client/login" className="hover:text-white">Executive Portal</Link></div></div></div>
  <header onMouseLeave={()=>setMega('')} className={`sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-outline-variant/30 transition-shadow ${sc?'shadow-md':''}`}>
   <div className="max-w-[1440px] mx-auto px-4 lg:px-10">
    <div className={`flex items-center gap-2 sm:gap-4 transition-all ${sc?'h-14':'h-14 md:h-[68px]'}`}>
     <button className={iconBtn+' lg:hidden -ml-2 shrink-0'} onClick={()=>setMob(true)} aria-label="Menu"><I n="menu"/></button>
     <Link to="/" className="flex items-center gap-2 md:gap-3 shrink-0 min-w-0"><img src={LOGO} alt="AJ Jaranwala" className="h-10 w-10 md:h-11 md:w-11 rounded-full object-contain shrink-0"/>
      <div className="leading-none"><div className="text-lg md:text-headline-sm font-extrabold tracking-wide text-primary whitespace-nowrap">AL JANNAT</div><div className="hidden md:block text-[10px] tracking-[.2em] text-secondary mt-1 whitespace-nowrap">SHOPPING MALL • JARANWALA</div></div></Link>
     <div className="hidden md:block flex-1 max-w-xl mx-auto min-w-0"><Search products={products}/></div>
     <div className="flex items-center gap-1 sm:gap-2 ml-auto md:ml-0 shrink-0"><Account/>
      <button onClick={()=>setCart(true)} className={iconBtn+' !w-auto px-2.5 gap-2'} aria-label="Cart"><span className="relative flex"><I n="shopping_bag"/>{count>0&&<span className="absolute -top-1.5 -right-2 bg-primary text-on-primary text-[11px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">{count}</span>}</span><span className="hidden xl:block text-label-lg">{rs(total)}</span></button></div></div>
    <div className="md:hidden pb-3"><Search products={products}/></div></div>
   <nav className="hidden lg:block border-t border-outline-variant/30"><div className="max-w-[1440px] mx-auto px-10 flex items-center h-11">
    <div onMouseEnter={()=>setMega('')}><Link to="/" className={nl('')}>Home</Link></div><div onMouseEnter={()=>setMega('')}><Link to="/products" className={nl('')}><I n="grid_view" c="!text-[18px]"/>All Products</Link></div>
    {Object.entries(MENU).map(([k,v])=><div key={k} onMouseEnter={()=>setMega(k)}><Link to={catUrl(k)} className={nl(k)}>{v.t}<I n="expand_more" c="!text-[18px]"/></Link></div>)}
    <div onMouseEnter={()=>setMega('')}><Link to="/#deals" className={nl('')+' !text-primary font-semibold'}><I n="bolt" c="!text-[18px]"/>Flash Deals</Link></div>
    <div className="ml-auto text-label-md text-secondary"><I n="schedule" c="!text-[16px] mr-1"/>Open daily 10:30 AM – 11 PM</div></div></nav>
   {m&&<div className="hidden lg:block absolute left-0 right-0 top-full bg-white shadow-xl border-t border-outline-variant/30"><div className="max-w-[1440px] mx-auto px-10 py-6 grid grid-cols-[1fr_320px] gap-10">
    <div><div className="text-label-md text-primary tracking-widest mb-3">{m.t.toUpperCase()}</div><div className="grid grid-cols-2 gap-3">{m.links.map(([t,c,ic,d])=><Link key={c} to={catUrl(c)} className="flex gap-3 p-3 rounded-xl hover:bg-surface-container-low"><span className="w-10 h-10 shrink-0 rounded-lg bg-primary-fixed text-primary flex items-center justify-center"><I n={ic}/></span><span><span className="block font-title-md text-title-md">{t}</span><span className="block text-body-sm text-secondary">{d}</span></span></Link>)}</div>
     <div className="flex flex-wrap items-center gap-3 mt-5"><Link to={catUrl(mega)} className="btn-o !rounded-full">View all {m.t}</Link><Link to="/products" className="btn-p !rounded-full"><I n="grid_view"/>All Products</Link></div></div>
    {feat&&<Link to={`/product/${feat.id}`} className="card overflow-hidden flex gap-3 p-3 items-center hover:shadow-md"><img src={cld(feat.image,200)} alt="" className="w-20 h-20 rounded-lg object-cover"/><div className="min-w-0"><div className="text-label-md text-primary">FEATURED</div><div className="text-body-sm font-medium line-clamp-2">{feat.name}</div><div className="text-label-lg text-primary">{rs(feat.price)}</div></div></Link>}</div></div>}
  </header>
  <CartDrawer open={cart} onClose={()=>setCart(false)}/><MobileMenu open={mob} onClose={()=>setMob(false)}/>
  <Outlet/>
  <footer className="bg-inverse-surface text-inverse-on-surface mt-16"><div className="max-w-[1440px] mx-auto px-4 lg:px-12 py-12 grid md:grid-cols-3 gap-8">
   <div><div className="flex items-center gap-3"><img src={LOGO} alt="" className="h-14 w-14 rounded-full"/><div className="font-headline-sm text-headline-sm uppercase">Al Jannat</div></div>
    <p className="mt-3 text-body-sm opacity-80">AJ Jaranwala • Curated crockery, heirloom bone china and genuine home electronics. The Name of Trust.</p></div>
   <div className="text-body-sm opacity-90 space-y-1"><div className="font-title-md text-title-md mb-2">Shop</div><Link className="block" to="/category/crockery">Imperial Crockery</Link><Link className="block" to="/category/electronics">Smart Electronics</Link><Link className="block" to="/category/appliances">Home Appliances</Link></div>
   <div className="text-body-sm opacity-90 space-y-1"><div className="font-title-md text-title-md mb-2">Grand Showroom</div><div>Main Market Boulevard, Jaranwala, Punjab, Pakistan</div><div>Open seven days • 10:30 AM – 11:00 PM</div></div></div>
   <div className="text-center text-label-md opacity-60 pb-6">© Al Jannat Shopping Mall. ‘The Name of Trust’. All rights reserved.</div></footer></div>)}
