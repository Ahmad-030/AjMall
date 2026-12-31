// Shop details come from environment variables (.env / Vercel). Nothing is hard-coded.
const e=import.meta.env,digits=s=>String(s||'').replace(/\D/g,'');
export const SHOP={
 name:'Al Jannat Shopping Mall',tagline:'The Name of Trust',
 phone:e.VITE_SHOP_PHONE||'',whatsapp:digits(e.VITE_SHOP_WHATSAPP),email:e.VITE_SHOP_EMAIL||'',
 address:e.VITE_SHOP_ADDRESS||'Jaranwala, Punjab, Pakistan',hours:e.VITE_SHOP_HOURS||'',
 banner:e.VITE_SHOP_BANNER||'Cash on Delivery available',
 deliveryFee:Number(e.VITE_DELIVERY_FEE)||0,
 wallet:e.VITE_SHOP_WALLET||'',bank:e.VITE_SHOP_BANK||'',
 coupon:e.VITE_COUPON_CODE?{code:e.VITE_COUPON_CODE.trim().toUpperCase(),off:Number(e.VITE_COUPON_OFF)||0}:null,
};
export const waLink=(text='')=>SHOP.whatsapp?`https://wa.me/${SHOP.whatsapp}${text?`?text=${encodeURIComponent(text)}`:''}`:'';
