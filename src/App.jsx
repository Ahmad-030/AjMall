import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {AuthProvider,useAuth} from './lib/auth';import {Toaster} from './lib/ui';
import Layout from './store/Layout';import Home from './store/Home';import Product from './store/Product';import Cart from './store/Cart';import Login from './store/Login';import Listing from './store/Listing';
import AdminLogin from './admin/AdminLogin';import Shell from './admin/Shell';import Overview from './admin/Overview';import Stock from './admin/Stock';import Orders from './admin/Orders';

function Guard({panel,children}){const{role,ready}=useAuth();
 if(!ready)return <div className="p-10 text-center">Loading…</div>;
 const ok=panel==='manage'?role==='developer':role==='owner'||role==='developer';
 return ok?children:<Navigate to={`/${panel}/login`} replace/>}

const panel=(p)=>(<Route path={p} element={<Guard panel={p}><Shell panel={p}/></Guard>}>
 <Route index element={<Overview mode={p}/>}/><Route path="stock" element={<Stock mode={p}/>}/><Route path="orders" element={<Orders mode={p}/>}/></Route>);

export default function App(){return(
 <BrowserRouter><AuthProvider><Toaster/><Routes>
  <Route element={<Layout/>}><Route index element={<Home/>}/><Route path="product/:id" element={<Product/>}/><Route path="cart" element={<Cart/>}/><Route path="products" element={<Listing mode="all"/>}/><Route path="category/:slug" element={<Listing mode="cat"/>}/><Route path="login" element={<Login/>}/></Route>
  <Route path="manage/login" element={<AdminLogin panel="manage"/>}/><Route path="client/login" element={<AdminLogin panel="client"/>}/>
  {panel('manage')}{panel('client')}
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes></AuthProvider></BrowserRouter>)}
