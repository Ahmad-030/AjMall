import {useEffect,useState} from 'react';import {db} from './db';
const useSub=(fn,init)=>{const[v,s]=useState(init);useEffect(()=>fn(s),[]);return v};
const off=()=>()=>{};
export const useProducts=()=>useSub(db.products,[]);
export const useOrders=()=>useSub(db.orders,[]);
export const useCosts=on=>useSub(on?db.costs:off,{});   // cost prices: developer panel only
export const useLogs=on=>useSub(on?db.logs:off,[]);
