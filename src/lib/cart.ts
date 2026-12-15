export type CartAddon = { id:string; name:string; price:number };
export type CartLine = { product_id:string; name:string; base_price:number; quantity:number; image_url:string|null; addon_ids:string[]; addons?:CartAddon[] };
export const CART_KEY="sugarok_cart_v1";
export function readCart():CartLine[]{try{return JSON.parse(localStorage.getItem(CART_KEY)||"[]") as CartLine[]}catch{return []}}
export function writeCart(lines:CartLine[]){localStorage.setItem(CART_KEY,JSON.stringify(lines));window.dispatchEvent(new Event("sugarok-cart-change"))}
export function addCartLine(line:CartLine){const lines=readCart();const key=(x:CartLine)=>x.product_id+":"+(x.addon_ids||[]).slice().sort().join(",");const found=lines.find(x=>key(x)===key(line));if(found)found.quantity=Math.min(20,found.quantity+line.quantity);else lines.push(line);writeCart(lines)}
