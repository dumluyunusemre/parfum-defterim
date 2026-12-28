// Kayıtlar bu cihazın hafızasında (IndexedDB) durur; internete gönderilmez.
const FOTO={};
const Kayit=(()=>{
 const bek=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 const bitti=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(Object.assign(new Error('kayit'),{code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'yazma'}))});
 const ac=new Promise((ok,no)=>{const q=indexedDB.open('parfum-defteri',1);
  q.onupgradeneeded=()=>{for(const s of['parfum','foto','bilgi'])q.result.createObjectStore(s)};
  q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 const hepsi=async s=>{const o=(await ac).transaction(s).objectStore(s);const[k,v]=await Promise.all([bek(o.getAllKeys()),bek(o.getAll())]);return k.map((x,i)=>[x,v[i]])};
 const yaz=async(stores,is)=>{const t=(await ac).transaction(stores,'readwrite'),b=bitti(t);is(n=>t.objectStore(n));await b};
 // Fotoğraflar ArrayBuffer olarak saklanır; eski Safari'lerde Blob kaydı sorun çıkarabiliyor.
 const goster=(id,f)=>{if(FOTO[id])URL.revokeObjectURL(FOTO[id]);FOTO[id]=URL.createObjectURL(new Blob([f.veri],{type:f.tur}))};
 let dinle=null;
 const haber=async()=>{const l=await hepsi('parfum');dinle?.({metadata:{fromCache:false},docs:l.map(([id,d])=>({id,data:()=>d}))})};
 // Emre Fragrance listesi bir kez işlenir; kayıtlı parfümün puanına, yorumuna ve notalarına dokunmaz.
 const emre=async()=>{
  if(await bek((await ac).transaction('bilgi').objectStore('bilgi').get('emre-1')))return;
  const r=await fetch('emre.json');if(!r.ok)return;const l=await r.json(),var_=await hepsi('parfum');
  const sade=p=>`${p.marka} ${p.ad}`.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[^a-z0-9]/g,'');
  await yaz(['parfum','bilgi'],s=>{l.forEach(([id,p],i)=>{
    const v=var_.find(([k])=>k===id)||var_.find(([,x])=>sade(x)===sade(p)&&(!x.kons||!p.kons||x.kons===p.kons));
    if(v)s('parfum').put({...v[1],emre:v[1].emre||p.emre,sira:p.sira,durum:v[1].durum||p.durum,...(v[0]===id?{}:{sise:id})},v[0]);
    else s('parfum').put({...p,eklenme:Date.now()+i},id)});
   s('bilgi').put(Date.now(),'emre-1')});
 };
 // Malikhan parfümlerinin türü ve nota kaynağı markanın kendi sayfasına çevrilir (bir kez).
 const malikhan=async()=>{
  const b=(await ac).transaction('bilgi').objectStore('bilgi'),[e1,e2]=await Promise.all([bek(b.get('emre-1')),bek(b.get('emre-2'))]);
  if(!e1||e2)return;
  const r=await fetch('emre.json');if(!r.ok)return;const l=new Map(await r.json()),var_=await hepsi('parfum');
  await yaz(['parfum','bilgi'],s=>{for(const[k,v]of var_)if(/^malikhan-(blue|gany)/.test(k)&&l.has(k))s('parfum').put({...v,kons:v.kons||l.get(k).kons,...(v.kaynak?.[0]?.includes('fragrantica')?{kaynak:l.get(k).kaynak}:{})},k);
   s('bilgi').put(Date.now(),'emre-2')});
 };
 const hazirla=(async()=>{
  const d=await ac;
  if(!await bek(d.transaction('bilgi').objectStore('bilgi').get('kuruldu'))){
   const r=await fetch('parfumler.json');if(!r.ok)throw new Error('liste');const l=await r.json();
   await yaz(['parfum','bilgi'],s=>{for(const k in l)s('parfum').put(l[k],k);s('bilgi').put(Date.now(),'kuruldu')});
  }
  await emre().catch(()=>{});
  await malikhan().catch(()=>{});
  for(const[k,f]of await hepsi('foto'))goster(k,f);
  navigator.storage?.persist?.().catch(()=>{});
 })();
 hazirla.catch(()=>{});
 const yeni=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const doc=(id=yeni())=>({id,
  set:async v=>{await yaz(['parfum'],s=>s('parfum').put(v,id));await haber()},
  update:async v=>{await yaz(['parfum'],s=>{const o=s('parfum'),q=o.get(id);q.onsuccess=()=>{if(q.result)o.put({...q.result,...v},id);else q.transaction.abort()}});await haber()},
  delete:async()=>{await yaz(['parfum'],s=>s('parfum').delete(id));await haber()}});
 const db={collection:()=>({doc,onSnapshot:(f,h)=>{dinle=f;haber().catch(h)}})};
 const assets={
  upload:async b=>{const id=yeni(),f={veri:await b.arrayBuffer(),tur:b.type};await yaz(['foto'],s=>s('foto').put(f,id));goster(id,f);return{id}},
  delete:async id=>{await yaz(['foto'],s=>s('foto').delete(id));if(FOTO[id]){URL.revokeObjectURL(FOTO[id]);delete FOTO[id]}}};
 window.claude={use:async n=>{if(n!=='db'&&n!=='assets')return null;await hazirla;return n==='db'?db:assets}};
 return{hepsi,yaz,goster,haber,hazirla,oku:async k=>bek((await ac).transaction('bilgi').objectStore('bilgi').get(k))};
})();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
