// Dados guardados neste aparelho (IndexedDB), com a mesma interface usada no Claude
{
 const open=new Promise((ok,no)=>{const r=indexedDB.open('pulso',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 const run=async(mode,f)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction('docs',mode),q=f(t.objectStore('docs'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}
 const range=c=>IDBKeyRange.bound(c+'/',c+'/\uffff')
 window.PulsoStore={
  doc:path=>({set:data=>run('readwrite',s=>s.put(data,path)),delete:()=>run('readwrite',s=>s.delete(path))}),
  collection:c=>({onSnapshot(next,fail){run('readonly',s=>s.getAll(range(c))).then(all=>next({empty:!all.length,metadata:{fromCache:false},docs:all.map(x=>({id:x.id,data:()=>x}))})).catch(fail)}})
 }
 navigator.storage?.persist?.().catch(()=>{})
 if('serviceWorker' in navigator&&isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
}
