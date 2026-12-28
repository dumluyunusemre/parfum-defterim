{
const $=i=>document.getElementById(i);
const simge=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
$('ekle-uyari').hidden=!('standalone'in navigator)||simge;
let tt;const de=(m,act,fn)=>{const t=$('toast');t.textContent=m;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{t.hidden=true;fn()};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{if(t.firstChild?.data===m)t.hidden=true},act?15000:4000)};
const son=async()=>{const z=await Kayit.oku('yedek').catch(()=>0);$('yson').textContent=(z?'Son yedek: '+new Date(z).toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'})+'. ':'Henüz yedek almadın. ')+'Kayıtların yalnızca bu telefonda duruyor.'};
Kayit.hazirla.then(son,()=>{});
const b64=v=>{const u=new Uint8Array(v);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const alindi=async()=>{await Kayit.yaz(['bilgi'],s=>s('bilgi').put(Date.now(),'yedek'));son();de('Yedek alındı')};
const ver=async f=>{
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});await alindi()}catch(e){if(e.name==='NotAllowedError')de('Yedek hazır.','Kaydet',()=>ver(f));else if(e.name!=='AbortError')de('Yedek kaydedilemedi. Tekrar dene.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);await alindi()};
$('yal').onclick=async()=>{try{const p=await Kayit.hepsi('parfum'),r=await Kayit.hepsi('foto'),n=new Date,g=[n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
 await ver(new File([JSON.stringify({defter:'parfum',surum:1,parfum:Object.fromEntries(p),foto:Object.fromEntries(r.map(([k,f])=>[k,{tur:f.tur,veri:b64(f.veri)}]))})],`parfum-yedek-${g}.json`,{type:'application/json'}))}catch{de('Yedek alınamadı. Tekrar dene.')}};
$('yyukle').onclick=()=>$('ydosya').click();
$('ydosya').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 let d;try{d=JSON.parse(await f.text());if(d.defter!=='parfum'||!d.parfum||typeof d.parfum!=='object')throw 0}catch{return de('Bu dosya parfüm defteri yedeği değil.')}
 const l=Object.entries(d.parfum).filter(([,p])=>p&&typeof p==='object'&&typeof p.ad==='string');
 de(`Yedekte ${l.length} parfüm var. Aynı parfümlerin şimdiki kayıtları yedektekiyle değişir.`,'Yükle',async()=>{try{
  const r=Object.entries(d.foto||{}).filter(([,x])=>/^image\/(jpeg|png|webp)$/.test(x?.tur)).map(([k,x])=>[k,{tur:x.tur,veri:Uint8Array.from(atob(x.veri),c=>c.charCodeAt(0)).buffer}]);
  const eski=new Map(await Kayit.hepsi('parfum')),ek=k=>{const e=eski.get(k);return e?.emre?{emre:e.emre,sira:e.sira}:{}};
  await Kayit.yaz(['parfum','foto'],s=>{for(const[k,p]of l)s('parfum').put({...ek(k),...p},k);for(const[k,x]of r)s('foto').put(x,k)});
  for(const[k,x]of r)Kayit.goster(k,x);await Kayit.haber();de('Yedek yüklendi')}catch{de('Yedek yüklenemedi. Defterin değişmedi.')}})};
}
