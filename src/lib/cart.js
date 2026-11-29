import {create} from 'zustand';import {persist} from 'zustand/middleware';
export const useCart=create(persist((set)=>({
 items:[],
 add:(p,q=1)=>set(s=>{const i=s.items.find(x=>x.id===p.id);const mx=p.stock||99;
  return{items:i?s.items.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+q,mx)}:x):[...s.items,{id:p.id,name:p.name,sub:p.sub,price:p.price,image:p.image,category:p.category,qty:Math.min(q,mx)}]}}),
 qty:(id,q)=>set(s=>({items:s.items.map(x=>x.id===id?{...x,qty:Math.max(1,q)}:x)})),
 remove:id=>set(s=>({items:s.items.filter(x=>x.id!==id)})),
 clear:()=>set({items:[]}),
}),{name:'aj_cart'}));
