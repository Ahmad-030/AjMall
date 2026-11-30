// Category pages: /category/:slug  (group slugs and single-category slugs)
export const SLUGS={
 crockery:{chip:'Crockery & Cookware',title:'Crockery & Cookware',cats:['Fine Crockery','Cookware'],desc:'Bone china dinner sets, tea sets, cutlery, crystal glassware and cookware.'},
 'fine-crockery':{chip:'Fine Crockery',title:'Fine Crockery & Dinner Sets',cats:['Fine Crockery'],desc:'Heirloom bone china, tea sets, cutlery and crystal glassware.'},
 cookware:{chip:'Cookware',title:'Cookware & Serveware',cats:['Cookware'],desc:'Stainless cookware, thermal hotpots and wedding serveware.'},
 electronics:{chip:'Electronics',title:'Electronics',cats:['Electronics'],desc:'4K, OLED and Google TVs with official brand warranty.'},
 appliances:{chip:'Appliances',title:'Home Appliances',cats:['Large Appliances','Small Appliances'],desc:'Freezers, inverter ACs, air fryers and kitchen appliances.'},
 'large-appliances':{chip:'Large Appliances',title:'Large Appliances',cats:['Large Appliances'],desc:'Deep freezers, refrigerators and inverter air conditioners.'},
 'small-appliances':{chip:'Small Appliances',title:'Small Kitchen Appliances',cats:['Small Appliances'],desc:'Air fryers, food processors, microwaves and induction cooktops.'},
};
export const TILES=['fine-crockery','cookware','electronics','large-appliances','small-appliances'];
export const CHIPS=[['all','All Products','/products'],...Object.entries(SLUGS).map(([s,v])=>[s,v.chip,`/category/${s}`])];
export const slugOf=c=>({'Fine Crockery':'fine-crockery',Cookware:'cookware',Electronics:'electronics','Large Appliances':'large-appliances','Small Appliances':'small-appliances'})[c]||'';
