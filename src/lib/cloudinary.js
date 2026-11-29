const e=import.meta.env;
// Optimised delivery URL (auto format/quality/width) for Cloudinary images
export const cld=(u,w=600)=>u&&u.includes('res.cloudinary.com')&&u.includes('/upload/')?u.replace('/upload/',`/upload/f_auto,q_auto,w_${w}/`):u;
const toData=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
export async function uploadImage(file){
 if(!e.VITE_CLOUDINARY_CLOUD_NAME||!e.VITE_CLOUDINARY_UPLOAD_PRESET)return toData(file); // demo fallback
 const f=new FormData();f.append('file',file);f.append('upload_preset',e.VITE_CLOUDINARY_UPLOAD_PRESET);f.append('folder','al-jannat');
 const r=await fetch(`https://api.cloudinary.com/v1_1/${e.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,{method:'POST',body:f});
 if(!r.ok)throw new Error('Cloudinary upload failed');return (await r.json()).secure_url;
}
