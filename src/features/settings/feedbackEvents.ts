type Listener=(requestId:string)=>void;
const listeners=new Set<Listener>();
export function subscribeAdded(listener:Listener){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function notifyAdded(requestId:string){for(const callback of listeners)try{callback(requestId);}catch{/* effect cannot change command result */}}
export function canPlay(enabled:boolean,active:boolean,last:number,now:number){return enabled&&active&&now-last>=400;}
