
'use strict';
/* Hesaplar (geçiş 5. adım, kapalı beta, 3 Ara 2026): Supabase Auth, e-posta bağlantısıyla giriş. Yalnız ?beta=1 diyen tarayıcıda görünür (?beta=0 kapatır).
   Kütüphanesiz: bağlantı dönüşünde oturum adresin # kısmında gelir; localStorage'a yazılır, süresi dolunca yenilenir. init() adresi temizlemeden önce okunur.
   Adres ve publishable anahtar açık değerlerdir (yetki veritabanındaki satır kurallarıyla; supabase/sema.sql). */
const HSP=(()=>{
  const URL_='https://orlkjosnipauagkjedmc.supabase.co',KEY='sb_publishable_Ucd2ut4W7dUcm2UaHMCBTA_E3RLNdUQ',LS='sonar-oturum',BL='sonar-beta';
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  try{const u=new URLSearchParams(location.search);if(u.get('beta')==='1')ls(BL,'1');if(u.get('beta')==='0'){ls(BL,null);ls(LS,null)}}catch(e){}
  let ot=null,kul=null,mesaj='',acik=false,gg;   // gg: Supabase'de Google girişi açık mı (yonet.py kur; GOOGLE_CLIENT_ID/SECRET)
  const donus=()=>location.origin+(location.pathname.startsWith('/yonetim')?location.pathname:'/?beta=1');
  try{ot=JSON.parse(ls(LS)||'null')}catch(e){}
  const kaydet=()=>ls(LS,ot?JSON.stringify(ot):null);
  const h=new URLSearchParams((location.hash||'').slice(1));
  if(h.get('access_token')||h.get('error')||h.get('error_description')){
    if(h.get('access_token')){ot={at:h.get('access_token'),rt:h.get('refresh_token'),exp:Date.now()/1e3+(+h.get('expires_in')||3600)};kaydet();mesaj='Giriş yapıldı.'}
    else mesaj=/signup/i.test(h.get('error_description')||'')?'Bu hesabın e-postası kapalı beta listesinde yok. Sonar şu an yalnız davetlilere açık.':h.get('error_code')==='otp_expired'?'Giriş bağlantısının süresi dolmuş ya da bağlantı daha önce kullanılmış. Yeni bağlantı iste.':'Giriş tamamlanamadı: '+(h.get('error_description')||h.get('error'));
    acik=true;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}
  }
  async function istek(yol,o={}){
    const r=await fetch(URL_+yol,{...o,headers:{apikey:KEY,'Content-Type':'application/json',...(o.headers||{})}});
    let j=null;try{j=await r.json()}catch(e){}return {ok:r.ok,durum:r.status,j};
  }
  async function token(){
    if(!ot)return null;if(ot.exp-60>Date.now()/1e3)return ot.at;
    const r=await istek('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:ot.rt})});
    if(r.ok&&r.j&&r.j.access_token){ot={at:r.j.access_token,rt:r.j.refresh_token,exp:Date.now()/1e3+(r.j.expires_in||3600)};kaydet();return ot.at}
    if(r.durum>=400&&r.durum<500){ot=null;kaydet()}return null;
  }
  async function kullanici(){
    const t=await token();if(!t)return null;
    const r=await istek('/auth/v1/user',{headers:{Authorization:'Bearer '+t}});
    if(r.ok)return r.j;if(r.durum===401||r.durum===403){ot=null;kaydet()}return null;
  }
  async function rest(yol,o={}){   // tablolar (6. adımda portföy, izleme): /rest/v1/<tablo>?...
    const t=await token();if(!t)throw new Error('giriş yok');
    return istek('/rest/v1/'+yol,{...o,headers:{Authorization:'Bearer '+t,...(o.headers||{})}});
  }
  async function baglanti(e){
    const r=await istek('/auth/v1/otp?redirect_to='+encodeURIComponent(donus()),{method:'POST',body:JSON.stringify({email:e,create_user:false})});
    if(r.ok)return 'Giriş bağlantısı '+e+' adresine gönderildi. E-postandaki bağlantıya bu tarayıcıda dokun.';
    const m=JSON.stringify(r.j||'').toLowerCase();
    if(r.durum===429||m.includes('rate'))return 'Çok sık denendi. Birkaç dakika sonra yeniden dene.';
    if(m.includes('signup')||m.includes('not allowed')||m.includes('not found')||m.includes('otp_disabled'))return 'Bu e-posta kapalı beta listesinde yok. Sonar şu an yalnız davetlilere açık.';
    return 'Bağlantı gönderilemedi ('+r.durum+'). Biraz sonra yeniden dene.';
  }
  async function cikis(){const t=await token();if(t)await istek('/auth/v1/logout',{method:'POST',headers:{Authorization:'Bearer '+t}}).catch(()=>{});ot=null;kul=null;hazir=false;zaman=null;kaydet()}
  async function sil(){const r=await rest('rpc/hesabi_sil',{method:'POST',body:'{}'});if(!r.ok)throw new Error('silinemedi ('+r.durum+')');ot=null;kul=null;kaydet()}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function ciz(){
    let k=document.getElementById('hsp');if(!k){
      const st=document.createElement('style');st.textContent=`#hsp{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:190;font-size:13px;line-height:1.5}
#hsp .hs-d{font:600 12px var(--f-body,inherit);padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}
#hsp .hs-p{position:absolute;left:0;bottom:44px;width:min(320px,calc(100vw - 28px));background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
#hsp .hs-p b{display:block;margin-bottom:4px}#hsp .hs-n{color:var(--muted);font-size:12px;margin:8px 0 0}#hsp .hs-m{margin:8px 0 0}
#hsp input{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:8px 10px;margin-top:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg)}
#hsp .hs-b{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}#hsp .hs-b button{font:inherit;font-size:13px;padding:7px 12px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
#hsp .hs-b .hs-ok{background:var(--accent);color:var(--bg);border-color:var(--accent);font-weight:600}#hsp .hs-b .hs-sil{color:var(--down,#c33);border-color:transparent;padding-left:0}`;
      document.head.appendChild(st);k=document.createElement('div');k.id='hsp';document.body.appendChild(k);
      k.addEventListener('click',olay);k.addEventListener('submit',e=>{e.preventDefault();gonder()});
    }
    const ic=kul?`<b>Hesabım</b><div>${esc(kul.email||'')}</div><p class="hs-n">Kapalı beta. Portföy Takip kayıtların ve favorilerin hesabına kaydediliyor; başka cihazdan girince aynısını görürsün.${zaman?` Son eşitleme ${zaman.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}.`:''}</p>
<div class="hs-b"><button type="button" data-hs="cikis">Çıkış yap</button><button type="button" class="hs-sil" data-hs="sil">Hesabı sil</button></div>`
      :`<b>Sonar hesabı · kapalı beta</b><form><input type="email" required autocomplete="email" placeholder="e-posta adresin" aria-label="E-posta"><div class="hs-b"><button class="hs-ok">Giriş bağlantısı gönder</button>${gg?'<button type="button" data-hs="google">Google ile giriş</button>':''}</div></form>
<p class="hs-n">Parola yok: e-postana tek kullanımlık bir giriş bağlantısı gelir. Şimdilik yalnız davetliler. Giriş yaparak <a href="/kullanim-sartlari/">kullanım şartlarını</a> ve <a href="/gizlilik/">gizlilik politikasını</a> kabul etmiş olursun.</p>`;
    if(!kul&&gg===undefined){gg=false;istek('/auth/v1/settings').then(r=>{gg=!!(r.ok&&r.j&&r.j.external&&r.j.external.google);if(gg&&acik)ciz()}).catch(()=>{})}
    k.innerHTML=`<button type="button" class="hs-d" data-hs="ac" aria-expanded="${acik}">${kul?'Hesabım':'Giriş'} · beta</button>`+(acik?`<div class="hs-p" role="dialog" aria-label="Sonar hesabı">${ic}${mesaj?`<p class="hs-m" role="status">${esc(mesaj)}</p>`:''}</div>`:'');
  }
  async function gonder(){const i=document.querySelector('#hsp input');if(!i||!i.value)return;mesaj='Gönderiliyor…';ciz();mesaj=await baglanti(i.value.trim().toLowerCase()).catch(()=>'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.');ciz()}
  async function olay(e){
    const b=e.target.closest('[data-hs]');if(!b)return;const n=b.dataset.hs;
    if(n==='ac'){acik=!acik;if(!acik)mesaj='';ciz()}
    else if(n==='google')location.href=URL_+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(donus());
    else if(n==='cikis'){await cikis();mesaj='Çıkış yapıldı.';ciz()}
    else if(n==='sil'){if(!confirm('Hesabın ve hesaba kayıtlı her şey kalıcı olarak silinsin mi?'))return;try{await sil();mesaj='Hesabın silindi.'}catch(x){mesaj='Hesap silinemedi. Biraz sonra yeniden dene.'}ciz()}
  }
  /* Eşitleme (geçiş 6. adım): portföy (sonar_portfoy + sonar_pf_ayar → portfoyler.veri, tek satır "Portföyüm") ve favoriler (sonar-fav → izleme).
     Bir cihazda ilk girişte yerel ile hesap birleşir (işlem kimliğine göre, hiçbir kayıt silinmez); sonra hesap esastır: açılışta hesaptan okunur,
     her değişiklik hesaba yazılır. Yazılamazsa (çevrimdışı) "kirli" kalır, sonraki açılışta yine birleştirilir. */
  const PK='sonar_portfoy',PA='sonar_pf_ayar',FK='sonar-fav',KIR='sonar-esit-kirli',SAH='sonar-yerel-sahip',PAD='Portföyüm';let hazir=false,zaman=null,gec=null;
  const js=(k,d)=>{try{return JSON.parse(ls(k)||'null')??d}catch(e){return d}};
  const yerel=()=>{const p=js(PK,{});return {v:1,i:Array.isArray(p.i)?p.i:[],ayar:js(PA,{})||{}}};
  const anah=x=>x&&x.id?x.id:JSON.stringify(x);
  const birles=(A,B)=>{const M=new Map();[...A,...B].forEach(x=>{if(x&&!M.has(anah(x)))M.set(anah(x),x)});return [...M.values()]};
  async function pfAl(){const r=await rest('portfoyler?select=veri&ad=eq.'+encodeURIComponent(PAD));if(!r.ok)throw new Error('portföy okunamadı');return r.j&&r.j[0]?r.j[0].veri:null}
  async function pfVer(v){const r=await rest('portfoyler?on_conflict=kullanici,ad',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({ad:PAD,veri:v,guncellendi:new Date().toISOString()})});if(!r.ok)throw new Error('portföy yazılamadı')}
  async function izAl(){const r=await rest('izleme?select=kod');if(!r.ok)throw new Error('izleme okunamadı');return (r.j||[]).map(x=>x.kod)}
  async function izVer(L){const S=await izAl(),ek=L.filter(k=>!S.includes(k)&&/^[A-Z0-9]{3,8}$/.test(k)),cik=S.filter(k=>!L.includes(k));
    if(ek.length){const r=await rest('izleme?on_conflict=kullanici,kod',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(ek.map(kod=>({kod})))});if(!r.ok)throw new Error('izleme yazılamadı')}
    if(cik.length){const r=await rest('izleme?kod=in.('+cik.join(',')+')',{method:'DELETE'});if(!r.ok)throw new Error('izleme silinemedi')}}
  async function esitle(){
    if(!kul)return;const bay='sonar-esit-'+kul.id,baska=!!ls(SAH)&&ls(SAH)!==kul.id,ilk=ls(bay)!=='1'||(ls(KIR)==='1'&&!baska),once=JSON.stringify([yerel(),js(FK,[])]);
    // cihazdaki kayıtlar başka bir hesaba aitse (aynı cihazda hesap değişimi) bu hesaba birleştirilmez; hesabın kendi kaydı gelir
    const S=await pfAl(),L=baska?{v:1,i:[],ayar:{}}:yerel();let v;
    if(ilk||!S){v={v:1,i:birles(L.i,S&&S.i||[]),ayar:Object.assign({},S&&S.ayar||{},L.ayar)};await pfVer(v)}else v=S;
    const F=await izAl(),Fl=baska?[]:js(FK,[]);let f=F;if(ilk){f=[...new Set([...F,...(Array.isArray(Fl)?Fl:[])])];await izVer(f)}
    ls(PK,JSON.stringify({v:1,i:v.i||[]}));ls(PA,JSON.stringify(v.ayar||{}));ls(FK,JSON.stringify(f));ls(bay,'1');ls(KIR,null);ls(SAH,kul.id);hazir=true;zaman=new Date();
    if(once!==JSON.stringify([yerel(),js(FK,[])])&&typeof render==='function')try{render()}catch(e){}
  }
  function degisti(){   // pfYaz, pfAyarYaz, favSet çağırır
    if(!ot)return;ls(KIR,'1');if(!hazir||!kul)return;clearTimeout(gec);
    gec=setTimeout(async()=>{try{await pfVer(yerel());await izVer(js(FK,[]).filter(k=>typeof k==='string'));ls(KIR,null);zaman=new Date()}catch(e){}if(acik)ciz()},800);
  }
  async function baslat(){if(!ot&&ls(BL)!=='1')return;if(ls(BL)==='1')ciz();if(ot){kul=await kullanici().catch(()=>null);if(!kul&&!ot&&mesaj==='Giriş yapıldı.')mesaj='Oturum doğrulanamadı. Yeniden giriş yap.';
    if(kul)try{await esitle()}catch(e){mesaj=mesaj||'Hesapla eşitleme şu an yapılamadı; değişiklikler bu cihazda duruyor.'}if(ls(BL)==='1')ciz()}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',baslat);else setTimeout(baslat,0);
  function goster(m){acik=true;if(m&&!ot)mesaj=m;ciz()}   // panel (duzenle.js) girişi ister
  return {kullanici,rest,token,acik:()=>!!ot,degisti,goster};
})();
const app=$('#app');
function legendHTML(k){return Object.keys(PROV).filter(p=>!k||k[p]).map(p=>`<span><i class="sw ${p==='na'?'na':''}" style="${p==='na'?'':'background:'+PROV[p][1]}"></i>${PROV[p][0]}${k?` <b class="mono">${k[p]}</b>`:''}</span>`).join('')}
function metricsOf(c){return ORDER.filter(m=>c.fin[m])}

/* ---------- tickers ---------- */
function renderTickers(){
  const nav=$('#tickers');
  nav.innerHTML=`<button class="tk view" role="tab" data-v="GIRIS" aria-selected="${state.view==='GIRIS'}">Ana sayfa</button><button class="tk view" role="tab" data-v="HISSE" aria-selected="${state.view==='HISSE'||!!BY[state.view]||state.view.startsWith('SEKTOR-')}">Hisse</button>${PASIF.has('FON')?'':`<button class="tk view" role="tab" data-v="FON" aria-selected="${state.view==='FON'||state.view.startsWith('FON-')}">Fon</button>`}${PASIF.has('ABD')?'':`<button class="tk view" role="tab" data-v="ABD" aria-selected="${state.view==='ABD'||state.view.startsWith('ABD-')}">ABD</button>`}<button class="tk view" role="tab" data-v="HABERLER" aria-selected="${state.view.startsWith('HABER')}">Haberler</button><button class="tk view" role="tab" data-v="PORTFOY" aria-selected="${state.view==='TEMETTU'||state.view.startsWith('PORTFOY')}">Portföy takip</button>${BESOK()?`<button class="tk view" role="tab" data-v="BES" aria-selected="${state.view==='BES'}">BES fonlarım</button>`:''}`+
   `<button class="tk view" role="tab" data-v="OZET" aria-selected="${state.view.startsWith('OZET')||state.view.startsWith('KARS-')}">Dönem özetleri</button><button class="tk view" role="tab" data-v="KARSILASTIR" aria-selected="${state.view==='KARSILASTIR'}">Karşılaştır</button><button class="tk view dev" role="tab" data-v="DENETIM" aria-selected="${state.view==='DENETIM'}">Veri denetimi</button>`;
  nav.querySelectorAll('.tk').forEach(b=>b.onclick=()=>go(b.dataset.v));
}
/* ---------- grafik etiketleri: kenardan taşanı içeri al, çakışanı seyrelt ---------- */
function declutter(svg){try{
  const vb=svg.viewBox&&svg.viewBox.baseVal;if(!vb||!vb.width||!svg.getBoundingClientRect().width)return;
  const X0=vb.x+1,X1=vb.x+vb.width-1,T=[...svg.querySelectorAll('text')].filter(t=>t.textContent.trim()&&t.style.display!=='none');
  const bb=t=>{const b=t.getBBox();return {x0:b.x,x1:b.x+b.width,y0:b.y,y1:b.y+b.height,w:b.width}};
  T.forEach(t=>{if(t.querySelector('tspan[x]'))return;const b=bb(t);if(!b.w)return;const x=parseFloat(t.getAttribute('x')||'0');
    if(b.x1>X1)t.setAttribute('x',x-(b.x1-X1));else if(b.x0<X0)t.setAttribute('x',x+(X0-b.x0))});
  const ov=(a,c,pad)=>Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0)>-pad&&Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0)>1;
  // eksen satırları (aynı y, ortalanmış etiketler): gerekirse her k'ıncı etiketi bırak, sonuncuyu koru
  const rows={};T.forEach(t=>{if(!t.closest('g.axis'))return;const k=Math.round(+t.getAttribute('y')||0)+'|'+(t.getAttribute('text-anchor')||'');(rows[k]=rows[k]||[]).push(t)});
  const kept=[];
  Object.values(rows).forEach(R=>{if(R.length<3||R[0].getAttribute('text-anchor')==='end'&&new Set(R.map(t=>t.getAttribute('x'))).size===1)return;
    R.sort((a,c)=>bb(a).x0-bb(c).x0);const B=R.map(bb);
    for(let k=1;k<=R.length;k++){const keep=B.map((_,i)=>i%k===0||i===B.length-1);
      // son etiket bir öncekiyle çakışıyorsa öncekini gizle
      let ok=true,last=-1;for(let i=0;i<B.length;i++){if(!keep[i])continue;if(last>=0&&ov(B[last],B[i],4)){if(i===B.length-1&&last>0){keep[last]=false;let q=last-1;while(q>=0&&!keep[q])q--;last=q;if(q>=0&&ov(B[q],B[i],4)){ok=false;break}}else{ok=false;break}}last=i}
      if(ok){R.forEach((t,i)=>{t.style.display=keep[i]?'':'none'});break}}});
  T.forEach(t=>{if(!t.closest('g.axis')||t.style.display==='none')return;const b=bb(t);if(!b.w)return;if(kept.some(k=>ov(k,b,1)))t.style.display='none';else kept.push(b)});
  // diğer etiketler (değer, nokta adları): çakışanı gizle
  T.forEach(t=>{if(t.closest('g.axis')||t.style.display==='none')return;const b=bb(t);if(!b.w)return;if(kept.some(k=>ov(k,b,1)))t.style.display='none';else kept.push(b)});
}catch(e){}}
{const Q=new Set();let raf=0;const run=()=>{raf=0;Q.forEach(declutter);Q.clear()};
 new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==='svg')Q.add(n);else{n.querySelectorAll&&n.querySelectorAll('svg').forEach(x=>Q.add(x));if(n.tagName!=='A')linkify(n.parentNode||n)}}));if(Q.size&&!raf)raf=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true})}
/* ---------- mobil menü (çekmece) ---------- */
function menuSet(on){const b=document.body,btn=$('#menubtn'),sc=$('#scrim'),sd=$('#side');if(!b||!sd)return;
  if(on===b.classList.contains('menu-open'))return;
  b.classList.toggle('menu-open',on);if(sc)sc.hidden=!on;if(btn){btn.setAttribute('aria-expanded',on);btn.setAttribute('aria-label',on?'Menüyü kapat':'Menüyü aç')}
  if(on){sd.setAttribute('role','dialog');sd.setAttribute('aria-modal','true');sd.scrollTop=0;setTimeout(()=>$('#mclose')?.focus(),50)}
  else{sd.removeAttribute('role');sd.removeAttribute('aria-modal');if(document.activeElement&&sd.contains(document.activeElement))btn?.focus()}}
document.addEventListener('click',e=>{if(e.target.closest('#menubtn'))menuSet(!document.body.classList.contains('menu-open'));else if(e.target.id==='scrim')menuSet(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))menuSet(false)});
matchMedia('(min-width:1100px)').addEventListener('change',m=>{if(m.matches)menuSet(false)});
{const rh=()=>{const r=document.querySelector('.rail');document.documentElement.style.setProperty('--railh',(r&&r.offsetHeight?r.offsetHeight:0)+'px')};addEventListener('resize',rh);addEventListener('load',rh);setTimeout(rh,0)}
/* ---------- adresler (SEO): /sirket/aksa/, /sektor/demir-celik/ … ---------- */
const SITE_URL='https://sonar.smartcuzdan.io';
const PATHMODE=/^https?:$/.test(location.protocol)&&!/yonetim/i.test(location.pathname);
const secSlug=g=>g.toLocaleLowerCase('tr').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* Geçici pasif bölümler (17 Kas 2026): menü, arama ve ana sayfadan gizli, adresleri ana sayfaya döner. Açmak için kümeden çıkar (kabuk.py PASIF ile birlikte). */
const PASIF=new Set(['FON','ABD']);const pasif=v=>!!v&&PASIF.has(String(v).split('-')[0]);
function okView(h){if(pasif(h))return false;if(h==='BES')return BESOK();return !!h&&(h==='TEMETTU'||h==='PORTFOY'||h==='PORTFOY-ISLEM'||!!BY[h]||/^SEKTOR-[A-Z0-9]+$/.test(h)||h==='KARSILASTIR'||h==='DENETIM'||h==='GIRIS'||/^OZET(-[A-Z0-9]+(-\d{4}-\d{2})?)?$/.test(h)||/^HABERLER(-[A-Z0-9]+)?$/.test(h)||/^HABER-[A-Z0-9]+-\d+$/.test(h)||/^KARS-[A-Z0-9]+-[A-Z0-9]+-\d{4}-\d{2}$/.test(h)||/^YAZI-[A-Z0-9-]+$/.test(h)||h==='DUYURU'||h==='HAKKINDA'||h==='HISSE'||h==='FON'||/^FON-[A-Z0-9]+$/.test(h)||h==='ABD'||/^ABD-[A-Z]{1,6}$/.test(h))}
function pathOf(v){const l=v.toLowerCase();
  if(v==='GIRIS')return '/';if(v==='HISSE')return '/hisse/';if(v==='BES')return '/bes/';if(v==='FON')return '/fon/';if(v==='ABD')return '/abd/';if(v.startsWith('ABD-'))return '/abd/'+l.slice(4)+'/';if(v.startsWith('FON-'))return '/fon/'+l.slice(4)+'/';if(v==='HABERLER')return '/haberler/';if(v.startsWith('HABERLER-'))return '/haberler/'+l.slice(9)+'/';
  if(v.startsWith('HABER-'))return '/haber/'+l.slice(6)+'/';if(v==='OZET')return '/donem-ozetleri/';if(v.startsWith('OZET-'))return '/donem-ozeti/'+l.slice(5)+'/';
  if(v.startsWith('KARS-'))return '/karsilastirma/'+l.slice(5)+'/';if(v.startsWith('YAZI-'))return '/analiz/'+l.slice(5)+'/';
  if(v==='KARSILASTIR')return '/karsilastir/';if(v==='DENETIM')return '/veri-denetimi/';if(v==='DUYURU')return '/duyurular/';if(v==='HAKKINDA')return '/hakkinda/';if(v==='TEMETTU')return '/portfoy/temettu/';if(v==='PORTFOY')return '/portfoy/';if(v==='PORTFOY-ISLEM')return '/portfoy/islemler/';
  if(v.startsWith('SEKTOR-')){const g=GRPS.find(g=>grpKey(g)===v.slice(7));return '/sektor/'+(g?secSlug(g):l.slice(7))+'/'}
  return BY[v]?'/sirket/'+l+'/':'/'}
function viewOfPath(p){const m=decodeURIComponent(p||'/').split('/').filter(Boolean);if(!m.length)return 'GIRIS';const a=m[0],b=(m[1]||''),U=b.toUpperCase();let v='GIRIS';
  if(a==='sirket')v=U;else if(a==='sektor'){const g=GRPS.find(g=>secSlug(g)===b);v=g?'SEKTOR-'+grpKey(g):'GIRIS'}
  else if(a==='haberler')v=b?'HABERLER-'+U:'HABERLER';else if(a==='haber')v='HABER-'+U;else if(a==='donem-ozetleri')v='OZET';else if(a==='donem-ozeti')v='OZET-'+U;
  else if(a==='karsilastirma')v='KARS-'+U;else if(a==='analiz')v='YAZI-'+U;else if(a==='karsilastir')v='KARSILASTIR';else if(a==='veri-denetimi')v='DENETIM';else if(a==='duyurular')v='DUYURU';else if(a==='hakkinda')v='HAKKINDA';else if(a==='portfoy')v=b==='islemler'?'PORTFOY-ISLEM':b==='temettu'?'TEMETTU':'PORTFOY';else if(a==='temettu-hesapla')v='TEMETTU';else if(a==='hisse')v='HISSE';else if(a==='bes')v='BES';else if(a==='fon')v=b?'FON-'+U:'FON';else if(a==='abd')v=b?'ABD-'+U:'ABD';
  return okView(v)?v:'GIRIS'}
const navKey=e=>e&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.button&&e.button!==0));
function setMeta(){const v=state.view,c=BY[v],cut=(t,n)=>{t=(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,'')+'…':t};
  let title,desc,canon=SITE_URL+pathOf(v);const h1=($('#app h1')?.textContent||'').replace(/\s+/g,' ').trim();
  if(c){const L=c.periods?.at(-1);title=`${c.name} (${c.t}) hisse finansalları, oranlar ve temettü`;desc=cut(`${c.name} (${c.t}): ${c.intro||c.sector||''} ${L?QL(L)+' dahil ':''}2021'den bu yana çeyreklik KAP finansalları, PD/DD, F/K, marjlar, net borç/FAVÖK ve temettü.`,158)}
  else if(v.startsWith('SEKTOR-')){const g=GRPS.find(g=>'SEKTOR-'+grpKey(g)===v),n=COS.filter(x=>x.grp===g).length;title=`${g} sektörü: ${n} Borsa İstanbul şirketi karşılaştırma`;desc=cut(`${g} sektöründeki ${n} şirketin hasılat, kâr, marj, PD/DD ve F/K karşılaştırması; sektör oranları ve sıralamalar. Kaynak: KAP finansal raporları.`,158)}
  else if(v==='GIRIS'){title=PASIF.has('FON')?'Sonar · Borsa İstanbul hisse analizi':'Sonar · Borsa İstanbul hisse ve fon analizi';desc=cut(`${COS.length} Borsa İstanbul şirketinin KAP finansal tabloları, gelir kırılımları, oranları ve temettüleri. Her değerin kaynağı görünür.`,158)}
  else if(v==='HISSE'){title='Hisse · Borsa İstanbul şirket analizi, finansallar ve oranlar';desc=cut(`${COS.length} Borsa İstanbul şirketinin KAP finansal tabloları, gelir kırılımları, oranları ve temettüleri. Her değerin kaynağı görünür.`,158)}else if(v==='ABD'){title='ABD hisseleri · Muhteşem 7 finansalları, marjlar ve değerleme';desc='Apple, Microsoft, Alphabet, Amazon, Nvidia, Meta ve Tesla: SEC 10-Q/10-K raporlarından çeyreklik finansallar, marjlar, F/K, geri alım ve serbest nakit akışı.'}else if(v.startsWith('ABD-')){const t=v.slice(4),S=ABDC[t];title=`${S&&S.ad?S.ad+' ('+t+')':t} hisse finansalları, marjlar ve değerleme`;desc=cut(`${S&&S.ad?S.ad+' ('+t+'): ':t+': '}${S?.intro||''} SEC 10-Q/10-K raporlarından çeyreklik hasılat, kâr, marjlar, F/K, geri alım ve serbest nakit akışı.`,158)}else if(v==='FON'){title='Fonların içinde ne var? Hisse senedi yoğun fonların portföyleri';desc='TEFAS\'ta işlem gören hisse senedi yoğun fonların portföyündeki hisseler ve ağırlıkları; aylık değişim, alış ve satışlar. Kaynak: KAP Portföy Dağılım Raporları.'}else if(v.startsWith('FON-')){const f=FONBY(v.slice(4));title=`${v.slice(4)} fonunun portföyü: hisseler ve ağırlıklar`;desc=cut(`${f?fonAd(f.ad)+': ':''}portföydeki hisseler ve ağırlıkları, aylık değişim, alış ve satışlar. Kaynak: KAP Portföy Dağılım Raporu.`,158)}else if(v==='HABERLER'||v.startsWith('HABERLER-')){const t=v.split('-')[1];title=t?`${t} haberleri ve KAP açıklamaları`:'Haberler, bilanço özetleri ve KAP açıklamaları';desc=cut((t?BY[t]?.name+': ':'')+'KAP açıklamalarının özetleri, bilanço özetleri ve karşılaştırmalar. Her rakamın kaynağı var.',158)}
  else if(v==='KARSILASTIR'){title='Şirket karşılaştırma: hasılat, kâr, PD/DD, F/K';desc='Borsa İstanbul şirketlerini sektör içinde yan yana karşılaştırın: son dört çeyrek hasılat ve kâr, marjlar, PD/DD, F/K.'}
  else if(v==='PORTFOY'){title='Portföy takip · Borsa İstanbul hisse portföyün, kâr/zarar ve temettü';desc='Alım ve satımlarını gir: güncel değer, kâr/zarar, alınan temettü ve dağılım. Bedelsiz ve temettüler otomatik işlenir; veriler yalnız tarayıcında saklanır.'}
  else if(v==='PORTFOY-ISLEM'){title='Portföy takip · işlemlerim';desc='Borsa İstanbul hisse alım ve satımlarını kaydet; temettü ve bedelsizler hak kullanım gününde otomatik eklenir. CSV ve yedek dosyası olarak indir.'}
  else if(v==='TEMETTU'){title='Temettü hesapla · Portföy takip · yıllık ve aylık temettünü gör';desc='Borsa İstanbul hisselerinde lot girerek son ödenen temettüye ve Sonar 2027 tahminine göre yıllık ve aylık brüt/net temettü geliri, temettü verimi ve ödeme ayları.'}
  else if(v==='HAKKINDA'){title='Hakkında, yöntem ve yasal uyarı';desc='Sonar nedir, veriler nereden gelir, çeyreklik değerler nasıl hesaplanır, yapay zekâ nerede kullanılır; yasal uyarı.'}
  else if(v==='DUYURU'){title='SPK bültenleri, SPK ve Borsa İstanbul duyuruları';desc='SPK haftalık bültenleri, SPK basın duyuruları ve Borsa İstanbul duyuruları tek listede; adı geçen Borsa İstanbul şirketleri etiketli, kaynağa bağlantılı.'}
  else if(v==='OZET'){title='Dönem özetleri';desc='Borsa İstanbul şirketlerinin çeyreklik bilanço özetleri; her rakamın KAP kaynağı.'}
  else{title=h1||'Sonar';desc=cut($('#app .ozhero h1, #app .hero p, #app .intro, #app p')?.textContent||'',158);
    const t=v.startsWith('HABER-')?v.split('-')[1]:null,n=t?(BY[t]?.news||[]).find(x=>String(x.id)===v.split('-')[2]):null;
    if(n){title=newsTitle(BY[t],n);desc=cut(n.headline||'',158);if(n.slug)canon=SITE_URL+'/yazi/'+n.slug+'/'}
    else if(v.startsWith('KARS-')||v.startsWith('YAZI-')){const K=(v.startsWith('KARS-')?(DATA.comparisons||[]):(DATA.yazilar||[])).find(x=>x.id.toUpperCase()===v.slice(5));if(K){title=K.substack?.title||K.headline||title;desc=cut(K.headline||desc,158);if(K.slug)canon=SITE_URL+'/yazi/'+K.slug+'/'}}}
  document.title=title+(v==='GIRIS'?'':' · Sonar');
  const M=(sel,attr,val)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(sel.startsWith('link')?'link':'meta');const m=sel.match(/\[(\w+)="([^"]+)"\]/);e.setAttribute(m[1],m[2]);document.head.appendChild(e)}e.setAttribute(attr,val)};
  M('meta[name="description"]','content',desc);M('link[rel="canonical"]','href',canon);M('meta[property="og:url"]','content',canon);M('meta[property="og:title"]','content',title);M('meta[property="og:description"]','content',desc);gaPage()}
/* ---------- ölçüm: Google Analytics 4 + çerez onayı (yalnız açık site) ----------
   Onay verilmeden gtag yüklenmez, çerez yazılmaz (temel onay modu). Karar localStorage'da 'sonar_cerez' = 'evet' | 'hayir'.
   Sayfa görüntüleme: setMeta() her görünüm değişiminde gaPage() çağırır (History API). ?olcme=0 ile açan tarayıcı (Cagri) hiç ölçülmez. */
const GA_ID='G-TZ4BL1Q5D6';
const CZ=(()=>{const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}},s=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};return {g,s}})();
const GA_ON=()=>PUB&&/^G-[A-Z0-9]+$/.test(GA_ID)&&CZ.g('sonar_olcme')!=='0';
let gaLast='';
function gaLoad(){if(window.gtag||!GA_ON())return;window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());gtag('config',GA_ID,{send_page_view:false});
  const sc=document.createElement('script');sc.async=true;sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.appendChild(sc);gaLast='';gaPage()}
function gaPage(){if(!window.gtag)return;const p=location.pathname+location.search;if(p===gaLast)return;gaLast=p;
  gtag('event','page_view',{page_location:location.href,page_path:p,page_title:document.title});
  const v=state.view||'',c=BY[v];
  if(c)gtag('event','sirket_goruntule',{kod:c.t,sektor:c.grp||''});
  else if(v.startsWith('SEKTOR-'))gtag('event','sektor_goruntule',{sektor:(GRPS.find(g=>'SEKTOR-'+grpKey(g)===v))||v.slice(7)});
  else if(v==='KARSILASTIR')gtag('event','karsilastir_ac',{grup:state.cmpg||'tumu'})}
function gaEvent(n,p){if(window.gtag)gtag('event',n,p||{})}
function cerezBand(zorla){if(!GA_ON())return;const k=CZ.g('sonar_cerez');if(k&&!zorla)return;let b=document.getElementById('cerez');if(b){b.hidden=false;return}
  b=document.createElement('div');b.id='cerez';b.setAttribute('role','dialog');b.setAttribute('aria-label','Çerez tercihi');
  b.innerHTML=`<div class="cz-t"><b>Çerezler</b> Sonar, sitenin nasıl kullanıldığını anlamak için Google Analytics çerezleri kullanır: hangi sayfaların açıldığı, kaba konum ve cihaz türü. Reklam ve kişiselleştirme yok. Onay vermezseniz hiçbir analitik çerez yazılmaz; site aynı şekilde çalışır. <details><summary>Ayrıntı</summary>Ölçüm Google Analytics 4 ile yapılır; veriler Google sunucularında işlenir ve yurt dışına aktarılabilir. IP adresi Google tarafından saklanmaz. Çerezler (_ga, _ga_*) en fazla 2 yıl tutulur. Tercihinizi sayfanın altındaki "Çerez tercihleri" bağlantısından istediğiniz zaman değiştirebilirsiniz.</details></div>
    <div class="cz-b"><button class="chip" data-cz="hayir">Reddet</button><button class="chip cz-ok" data-cz="evet">Kabul et</button></div>`;
  document.body.appendChild(b);
  b.querySelectorAll('[data-cz]').forEach(x=>x.onclick=()=>{const v=x.dataset.cz,once=CZ.g('sonar_cerez');CZ.s('sonar_cerez',v);b.hidden=true;
    if(v==='evet')gaLoad();else if(once==='evet'){document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>/^_ga/.test(n)).forEach(n=>{const d=location.hostname.split('.');for(let i=0;i<d.length-1;i++)document.cookie=`${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${d.slice(i).join('.')}`;document.cookie=`${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`});location.reload()}})}
function gaParam(){try{const q=new URLSearchParams(location.search).get('olcme');if(q==='0')CZ.s('sonar_olcme','0');else if(q==='1')CZ.s('sonar_olcme','1')}catch(e){}}
function gaBoot(){if(!PUB)return;
  if(!GA_ON())return;if(CZ.g('sonar_cerez')==='evet')gaLoad();else cerezBand();
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    if(a.id==='cerezbtn'){e.preventDefault();cerezBand(true);return}
    if(/kap\.org\.tr/.test(a.href))gaEvent('kap_tiklama',{kod:(BY[state.view]?.t)||'',hedef:a.href})},true)}
function linkify(root){if(!PATHMODE||!root||!root.querySelectorAll)return;
  root.querySelectorAll('button[data-go],button[data-v],button[data-hgo],button[data-back],a[data-go]').forEach(b=>{const v=b.dataset.go||b.dataset.v||b.dataset.hgo||b.dataset.back;if(!okView(v))return;
    if(b.tagName==='A'){b.href=pathOf(v);b.onclick=null;return}
    const a=document.createElement('a');for(const at of b.attributes)if(at.name!=='type'&&at.name!=='onclick')a.setAttribute(at.name,at.value);a.innerHTML=b.innerHTML;a.href=pathOf(v);a.classList.add('nava');b.replaceWith(a)})}
function go(v,o){o=o||{};menuSet(false);state.view=v;state.sel=null;
  try{if(PATHMODE){const p=pathOf(v);if(location.pathname!==p||location.hash)history[o.replace?'replaceState':'pushState']({v},'',p)}else history.replaceState(null,'','#'+v.toLowerCase())}catch(e){}
  renderTickers();render();setMeta();if(!o.keep)scrollTo({top:0})}
if(PATHMODE){addEventListener('popstate',()=>{const v=viewOfPath(location.pathname);if(v===state.view)return;state.view=v;state.sel=null;menuSet(false);renderTickers();render();setMeta()});
  document.addEventListener('click',e=>{if(e.defaultPrevented||navKey(e))return;const a=e.target.closest('a[href]');if(!a||a.target==='_blank')return;
    const v=a.dataset.go||a.dataset.v||a.dataset.hgo||a.dataset.back;if(v&&okView(v)){e.preventDefault();go(v);return}
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/^\/(sirket|sektor|hisse|fon|haberler|haber|donem-ozetleri|donem-ozeti|karsilastirma|karsilastir|analiz|duyurular|hakkinda)\/|^\/$/.test(u.pathname))return;if(u.pathname==='/'&&u.hash)return;e.preventDefault();go(viewOfPath(u.pathname))})}

/* ---------- şirket kartları: dikkat edilecekler / güçlü yönler ----------
   Kurala dayalı, rakamlı maddeler. Kaynak: c.fin, c.rat, secMet(c) (reel/nominal kuralıyla), c.wc (genel/isletme.py: alacak, stok,
   ticari borç, son 4Ç faaliyet nakit akışı), c.div. Sektör medyanı: Sonar'daki aynı gruptan aynı türde (sanayi/banka/sigorta) en az 3 şirket. */
const SIG_KIND=c=>INS(c)?'ins':BANK(c)?'bank':NL(c)?'nl':c.grp==='Aracı kurum'?'brk':'ind';
function sigPeers(c){return COS.filter(x=>x.grp===c.grp&&SIG_KIND(x)===SIG_KIND(c))}
function sigMed(c,k){const ps=sigPeers(c);if(ps.length<3)return null;const v=ps.map(x=>{const o=secMet(x),L=x.periods.at(-1);return o[L]?.[k]}).filter(v=>v!=null&&isFinite(v));return v.length>=3?{m:median(v),n:v.length,rank:(()=>{const me=secMet(c)[c.periods.at(-1)]?.[k];return me==null?null:v.filter(x=>x>me).length+1})()}:null}
function sigTTM(c,m,i){const P=c.periods;if(!c.fin[m]||i<3)return null;const ps=P.slice(i-3,i+1);
  if(ps.some((p,j)=>j&&(+p.slice(0,4)*12+ +p.slice(5))-(+ps[j-1].slice(0,4)*12+ +ps[j-1].slice(5))!==3))return null;const q=ps.map(p=>val(c,m,p,'q'));return q.every(v=>v!=null)?q.reduce((a,b)=>a+b,0):null}
function sigCPI(p){const r=(DATA.macro?.cpi||[]).filter(x=>x[0]<=p).at(-1);return r?r[1]:null}
function sigs(c){
  const P=c.periods||[],n=P.length,L=P[n-1],L1=P[n-2],LY=n>=5?P[n-5]:null;if(!L)return {neg:[],pos:[]};
  const K=SIG_KIND(c),S=K==='ins'?{}:secMet(c),o=S[L]||{},o1=S[L1]||{},oy=LY?S[LY]||{}:{},es=T29(c)&&L>='2023-12'?'reel':'nominal';
  const neg=[],pos=[],N=(sev,t,d,x)=>neg.push({sev,t,d,p:L,...x}),G=(sev,t,d,x)=>pos.push({sev,t,d,p:L,...x});
  const f1=v=>nf(v,1),pc=v=>'%'+nf(Math.abs(v),1),sg=v=>(v>=0?'+':'−')+pc(v),mx=v=>nf(v,v<10?2:1)+'x',ql=QL;
  const np=c.fin.net_profit_parent?'net_profit_parent':'net_profit';
  const R=(c.rat||[]),rL=R.find(r=>r.p===L)||R.at(-1)||{},rY=LY?R.find(r=>r.p===LY)||{}:{};
  // ortak: zarar ve kâr trendi
  if(K!=='ins'){const npt=sigTTM(c,np,n-1);if(npt!=null&&npt<0)N(3,'Son 4 çeyrekte net zarar',`${ql(P[n-4])}–${ql(L)} toplam ${LABEL[np].toLocaleLowerCase('tr')} ${fmtM(npt)} TL.`,{m:np});
    if(o.g_np!=null&&o1.g_np!=null){if(o.g_np<-20&&o1.g_np<-20)N(2,'Net kâr iki çeyrektir geriliyor',`${ql(L)} ${sg(o.g_np)}, ${ql(L1)} ${sg(o1.g_np)} (geçen yılın aynı çeyreğine göre).`,{es,m:np});
      else if(o.g_np>20&&o1.g_np>20)G(2,'Net kâr iki çeyrektir artıyor',`${ql(L)} ${sg(o.g_np)}, ${ql(L1)} ${sg(o1.g_np)} (geçen yılın aynı çeyreğine göre).`,{es,m:np})}}
  if(K==='ind'){
    const rv=!c.noMargin&&c.fin.revenue;
    if(rv&&o.g_rev!=null){const md=sigMed(c,'g_rev');
      if(o1.g_rev!=null&&o.g_rev<-5&&o1.g_rev<-5)N(3,'Satışlar iki çeyrektir düşüyor',`Hasılat ${ql(L)} ${sg(o.g_rev)}, ${ql(L1)} ${sg(o1.g_rev)} (geçen yılın aynı çeyreğine göre).`,{es,m:'revenue'});
      else if(o.g_rev<-10)N(2,'Satışlar geriledi',`Hasılat ${ql(L)} ${sg(o.g_rev)} (geçen yılın aynı çeyreğine göre).`,{es,m:'revenue'});
      else if(o1.g_rev!=null&&o.g_rev>10&&o1.g_rev>10&&(!md||o.g_rev>md.m))G(2,'Satışlar büyüyor',`Hasılat ${ql(L)} ${sg(o.g_rev)}, ${ql(L1)} ${sg(o1.g_rev)}${md?`; sektör medyanı ${sg(md.m)}`:''}.`,{es,m:'revenue'})}
    if(rv&&o.gm!=null&&oy.gm!=null){const d=o.gm-oy.gm;
      if(d<=-3)N(2,'Brüt marj daralıyor',`Son 4 çeyrek brüt marjı %${f1(oy.gm)} → %${f1(o.gm)} (${ql(LY)} → ${ql(L)}).`,{m:'gross_profit'});
      else if(d>=3)G(2,'Brüt marj genişliyor',`Son 4 çeyrek brüt marjı %${f1(oy.gm)} → %${f1(o.gm)} (${ql(LY)} → ${ql(L)}).`,{m:'gross_profit'})}
    if(rv&&o.nm!=null){const md=sigMed(c,'nm');if(md&&o.nm>0&&md.rank!=null&&md.rank<=Math.max(1,Math.ceil(md.n/4))&&o.nm>md.m+3)G(1,'Net marj sektörün üst çeyreğinde',`Son 4 çeyrek net marjı %${f1(o.nm)}; sektör medyanı %${f1(md.m)} (${md.n} şirket içinde ${md.rank}.).`,{m:np})}
    {const op=sigTTM(c,'operating_profit',n-1);if(op!=null&&op<0&&!c.noMargin)N(2,'Esas faaliyetler zararda',`Son 4 çeyrek esas faaliyet kârı ${fmtM(op)} TL.`,{m:'operating_profit'})}
    const W=c.wc||{},w=W[L],wy=LY?W[LY]:null;
    const days=(x,p,m)=>{const q=Math.abs(val(c,m,p,'q')||0);return x!=null&&q>0?x/(q*4)*365:null};
    if(rv&&w&&wy){const a=days(w.rec,L,'revenue'),b=days(wy.rec,LY,'revenue');
      if(a!=null&&b!=null&&a-b>=15&&a>=b*1.2)N(2,'Alacak tahsil süresi uzuyor',`Ticari alacaklar yaklaşık ${Math.round(b)} günlük satıştan ${Math.round(a)} günlük satışa çıktı (${ql(LY)} → ${ql(L)}).`,{m:'revenue'});
      else if(a!=null&&b!=null&&b-a>=15&&a<=b*0.8)G(1,'Alacaklar daha hızlı tahsil ediliyor',`Ticari alacaklar ${Math.round(b)} günlük satıştan ${Math.round(a)} günlük satışa indi (${ql(LY)} → ${ql(L)}).`,{m:'revenue'});
      const i1=days(w.inv,L,'cost_of_sales'),i0=days(wy.inv,LY,'cost_of_sales');
      if(i1!=null&&i0!=null&&i1-i0>=20&&i1>=i0*1.25)N(1,'Stoklar birikiyor',`Stoklar yaklaşık ${Math.round(i0)} günlük satış maliyetinden ${Math.round(i1)} güne çıktı (${ql(LY)} → ${ql(L)}).`,{m:'cost_of_sales'})}
    if(w&&w.ocf4!=null&&c.grp!=='Holding'){const npt=sigTTM(c,'net_profit',n-1);
      if(npt!=null&&npt>0&&w.ocf4<0)N(2,'Kâr nakde dönüşmüyor',`Son 4 çeyrek net kâr ${fmtM(npt)} TL iken işletme faaliyetlerinden nakit akışı ${fmtM(w.ocf4)} TL.`,{});
      else if(npt!=null&&npt>0&&w.ocf4>npt*1.2)G(1,'Faaliyet nakit akışı kârın üstünde',`Son 4 çeyrek işletme faaliyetlerinden nakit akışı ${fmtM(w.ocf4)} TL, net kâr ${fmtM(npt)} TL.`,{})}
    if(o.ndf!=null){if(o.ndf>=4)N(2,'Borçluluk yüksek',`Net borç / FAVÖK ${mx(o.ndf)} (son 4 çeyrek FAVÖK ile).`,{});else if(oy.ndf!=null&&o.ndf-oy.ndf>=1&&o.ndf>=2.5)N(1,'Borçluluk artıyor',`Net borç / FAVÖK ${mx(oy.ndf)} → ${mx(o.ndf)} (${ql(LY)} → ${ql(L)}).`,{})}
    if(rL.nd!=null&&rL.nd<0&&!c.ndNote)G(2,'Net nakit pozisyonu',`Nakit, finansal borçların ${fmtM(-rL.nd)} TL üstünde (${ql(L)}).`,{});
    {const E=val(c,'equity',L,'v');if(E!=null&&E<0)N(3,'Özkaynak negatif',`Toplam özkaynak ${fmtM(E)} TL (${ql(L)}).`,{m:'equity'})}
    if(o.cr!=null&&o.cr<1&&!['Gayrimenkul','Holding'].includes(c.grp))N(1,'Kısa vadeli borçlar dönen varlıkların üstünde',`Cari oran ${nf(o.cr,2)} (${ql(L)}).`,{});
    if(o.mgp!=null&&o.mgp>=50&&(sigTTM(c,'net_profit',n-1)||0)>0)N(2,'Kârın büyük kısmı parasal kazançtan',`Son 4 çeyrek net kârın %${f1(o.mgp)}'i enflasyon muhasebesinin net parasal pozisyon kazancı; esas faaliyetten değil.`,{m:'monetary_gain'});
    if(rv){const ps=sigPeers(c).filter(x=>!x.noMargin&&x.fin.revenue);const sh=(p)=>{let tot=0,me=null,k=0;ps.forEach(x=>{const i=x.periods.indexOf(p);const v=i>=0?sigTTM(x,'revenue',i):null;if(v!=null&&v>0){tot+=v;k++;if(x===c)me=v}});return me!=null&&k>=4?{s:me/tot*100,k}:null};
      const a=sh(L),b=LY?sh(LY):null;if(a&&b&&a.k===b.k){const d=a.s-b.s;if(d<=-0.5&&a.s<=b.s*0.85)N(2,'Sektör içi payı azalıyor',`Sonar'daki ${a.k} ${c.grp.toLocaleLowerCase('tr')} şirketinin son 4 çeyrek hasılatı içinde pay %${f1(b.s)} → %${f1(a.s)}.`,{m:'revenue'});
        else if(d>=0.5&&a.s>=b.s*1.15)G(2,'Sektör içi payı artıyor',`Sonar'daki ${a.k} ${c.grp.toLocaleLowerCase('tr')} şirketinin son 4 çeyrek hasılatı içinde pay %${f1(b.s)} → %${f1(a.s)}.`,{m:'revenue'})}}}
  if(K==='bank'){const md=k=>sigMed(c,k);
    if(rL.nim!=null&&rY.nim!=null){const d=rL.nim-rY.nim;if(d<=-0.5)N(2,'Net faiz marjı daralıyor',`Net faiz geliri / aktif %${nf(rY.nim,2)} → %${nf(rL.nim,2)} (son 4 çeyrek; ${ql(LY)} → ${ql(L)}).`,{m:'nii'});else if(d>=0.5)G(2,'Net faiz marjı genişliyor',`Net faiz geliri / aktif %${nf(rY.nim,2)} → %${nf(rL.nim,2)} (son 4 çeyrek; ${ql(LY)} → ${ql(L)}).`,{m:'nii'})}
    if(rL.cor!=null&&rY.cor!=null&&rL.cor-rY.cor>=0.5)N(2,'Risk maliyeti artıyor',`Beklenen zarar karşılıkları / krediler %${nf(rY.cor,2)} → %${nf(rL.cor,2)} (son 4 çeyrek).`,{m:'ecl'});
    if(rL.ldr!=null&&rL.ldr>110)N(1,'Krediler mevduatın üstünde',`Kredi / mevduat %${f1(rL.ldr)} (${ql(L)}); kredi büyümesi mevduat dışı fonlamaya dayanıyor.`,{m:'loans'});
    {const m1=md('cir');if(m1&&rL.cir!=null&&rL.cir<m1.m-5)G(1,'Gider / gelir sektörden düşük',`%${f1(rL.cir)}; sektör medyanı %${f1(m1.m)}.`,{});else if(m1&&rL.cir!=null&&rL.cir>m1.m+10)N(1,'Gider / gelir sektörden yüksek',`%${f1(rL.cir)}; sektör medyanı %${f1(m1.m)}.`,{})}
    {const m1=md('eqr');if(m1&&rL.eqr!=null&&rL.eqr<m1.m-1.5)N(1,'Özkaynak / aktif sektörün altında',`%${f1(rL.eqr)}; sektör medyanı %${f1(m1.m)}.`,{m:'equity'})}
    if(o.g_nii!=null&&o1.g_nii!=null){if(o.g_nii<-10&&o1.g_nii<-10)N(2,'Net faiz geliri iki çeyrektir düşüyor',`${ql(L)} ${sg(o.g_nii)}, ${ql(L1)} ${sg(o1.g_nii)} (nominal, geçen yılın aynı çeyreğine göre).`,{es:'nominal',m:'nii'});else if(o.g_nii>30&&o1.g_nii>30)G(1,'Net faiz geliri hızla artıyor',`${ql(L)} ${sg(o.g_nii)}, ${ql(L1)} ${sg(o1.g_nii)} (nominal).`,{es:'nominal',m:'nii'})}}
  if(K==='nl'){if(rL.cr!=null){if(rL.cr>100)N(2,'Teknik zarar: birleşik oran 100\'ün üstünde',`Son 4 çeyrek birleşik oran %${f1(rL.cr)}; kâr yatırım gelirinden geliyor.`,{m:'tech_nonlife'});else if(rL.cr<95)G(2,'Sigortacılık işinden kâr',`Son 4 çeyrek birleşik oran %${f1(rL.cr)} (100'ün altı teknik kâr).`,{m:'tech_nonlife'})}
    if(rL.lr!=null&&rY.lr!=null){const d=rL.lr-rY.lr;if(d>=3)N(1,'Hasar/prim yükseliyor',`%${f1(rY.lr)} → %${f1(rL.lr)} (son 4 çeyrek).`,{m:'claims'});else if(d<=-3)G(1,'Hasar/prim düşüyor',`%${f1(rY.lr)} → %${f1(rL.lr)} (son 4 çeyrek).`,{m:'claims'})}}
  if(K==='nl'||K==='ins'){const m='gross_written_premiums',cur=val(c,m,L,'q'),base=c.fin[m]?.[L]?.qp??(LY?null:null);const p0=String(+L.slice(0,4)-1)+L.slice(4),b=base??val(c,m,p0,'q');const inf=sigCPI(L);
    if(cur!=null&&b>0&&inf!=null){const g=(cur/b-1)*100;if(g<inf-5)N(1,'Prim üretimi enflasyonun altında büyüyor',`Brüt yazılan prim ${ql(L)} ${sg(g)} (nominal); yıllık TÜFE %${f1(inf)}.`,{es:'nominal',m});else if(g>inf+10)G(1,'Prim üretimi enflasyonun üstünde büyüyor',`Brüt yazılan prim ${ql(L)} ${sg(g)} (nominal); yıllık TÜFE %${f1(inf)}.`,{es:'nominal',m})}
    if(K==='ins'){const q=p=>val(c,'net_profit',p,'q');const a=q(L),b2=q(p0);if(a!=null&&b2>0){const g=(a/b2-1)*100;if(g<-20)N(1,'Net kâr geriledi',`${ql(L)} ${sg(g)} (nominal, geçen yılın aynı çeyreğine göre).`,{es:'nominal',m:'net_profit'});else if(g>40)G(1,'Net kâr güçlü artıyor',`${ql(L)} ${sg(g)} (nominal).`,{es:'nominal',m:'net_profit'})}}
    if(K==='ins'){const P=c.periods,s4=(k,p)=>{const i=P.indexOf(p);if(i<3)return null;const q=P.slice(i-3,i+1).map(x=>val(c,k,x,'q'));return q.some(v=>v==null)?null:q.reduce((a,b)=>a+b,0)};const lm=p=>{const t=s4('life_technical_profit',p),e=s4('net_earned_premiums',p);return t!=null&&e>0?t/e*100:null};const a=lm(L),b2=lm(p0);
      if(a!=null&&b2!=null){const d=a-b2;if(d>=3)G(1,'Hayat teknik marjı yükseliyor',`Son 4 çeyrek hayat teknik kârı / hayat kazanılmış primi %${f1(b2)} → %${f1(a)} (${ql(p0)} → ${ql(L)}). Prim üretiminin yanında yeni ve mevcut işin kârlılığını gösterir.`,{m:'life_technical_profit'});else if(d<=-3)N(1,'Hayat teknik marjı düşüyor',`Son 4 çeyrek hayat teknik kârı / hayat kazanılmış primi %${f1(b2)} → %${f1(a)} (${ql(p0)} → ${ql(L)}).`,{m:'life_technical_profit'})}}}
  // özkaynak kârlılığı ve değerleme konumu (sektör medyanına göre)
  if(K!=='ins'){const m1=sigMed(c,'roe');const roe=o.roe;if(m1&&roe!=null&&roe>0&&m1.rank!=null&&m1.rank<=Math.max(1,Math.ceil(m1.n/4))&&roe>m1.m+5)G(1,'Özkaynak kârlılığı sektörün üst çeyreğinde',`%${f1(roe)}; sektör medyanı %${f1(m1.m)} (${m1.n} şirket içinde ${m1.rank}.).`,{})}
  if(K!=='ins'){[['pddd','PD/DD'],['fk','F/K']].forEach(([k,l])=>{const v=k==='pddd'?rL.pddd:rL.fk;const m1=sigMed(c,k);if(v==null||!m1||m1.m<=0||v<=0)return;
    if(v<=m1.m*0.7)G(1,`${l} sektöre göre düşük`,`${mx(v)}; sektör medyanı ${mx(m1.m)} (${m1.n} şirket). Değerleme yargısı değildir, yalnız konum.`,{});
    else if(v>=m1.m*1.5)N(1,`${l} sektöre göre yüksek`,`${mx(v)}; sektör medyanı ${mx(m1.m)} (${m1.n} şirket). Değerleme yargısı değildir, yalnız konum.`,{})})}
  {const Dv=(c.div||[]).filter(d=>d.y&&!d.part);const y0=+L.slice(0,4);const ys=[y0-3,y0-2,y0-1,y0].filter(y=>Dv.some(d=>d.y===y&&d.g>0));
    if(ys.length===4)G(1,'Her yıl temettü',`${y0-3}–${y0} arasında her yıl nakit temettü dağıttı.`,{})}
  const by=(a,b)=>b.sev-a.sev;return {neg:neg.sort(by),pos:pos.sort(by)}}
function sigHTML(c){const S=sigs(c);if(!S.neg.length&&!S.pos.length)return '';
  const IC={neg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v5"/><path d="M12 16.5h.01"/><path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    pos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'};
  const li=x=>`<div class="sigb"><div class="sigt">${esc(x.t)}</div><div class="sigd">${esc(x.d)}</div><div class="sigm">${esc(QL(x.p))}${x.es?' · '+esasTag(x.es):''}</div></div>`;
  const col=(cls,h,a)=>`<div class="sigc ${cls}"><div class="sigh"><span class="sigi">${IC[cls]}</span><b>${h}</b><span class="sign">${a.length}</span></div>${a.length?`<div class="sigl">${a.slice(0,4).map(li).join('')}</div>${a.length>4?`<div class="sigl sigx" hidden>${a.slice(4).map(li).join('')}</div><button class="sigmore" type="button" aria-expanded="false">Devamını gör (${a.length-4})</button>`:''}`:'<p class="sig0">Belirgin bir sinyal yok.</p>'}</div>`;
  return `<section class="sigp" aria-label="Dikkat edilecekler ve güçlü yönler">${col('neg','Dikkat edilecekler',S.neg)}${col('pos','Güçlü yönler',S.pos)}<p class="signote">Otomatik kurallarla seçilir: son açıklanan dönem, şirketin kendi geçmişi ve Sonar'daki ${esc(c.grp||'sektör')} grubunun medyanı. Yorum ya da yatırım tavsiyesi değildir.</p></section>`}
function sigBind(){document.querySelectorAll('.sigmore').forEach(b=>b.onclick=()=>{const u=b.previousElementSibling;const open=u.hidden;u.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Daha az göster':`Devamını gör (${u.children.length})`})}
/* ---------- company view ---------- */
function heroHTML(c,k){
  const tot=Object.values(k).reduce((a,b)=>a+b,0),filled=tot-k.na;const done=filled-k.pend;
  const P=c.periods;
  return `<section class="hero"><div><div class="eyebrow">${esc(c.t)} · ${esc(c.sector)} · ${QL(P[0])} – ${QL(P[P.length-1])}</div>
  <div class="hname"><span class="logo"><img src="${LOGOS[c.t]}" alt="${esc(c.name)} logosu"></span><h1><span>${esc(c.name)}</span></h1><button class="chip pushui pushco" data-pushco="${c.t}" type="button"></button></div><p class="intro">${esc(c.intro||'')}</p></div>
  <div class="integrity dev"><h3>Veri bütünlüğü</h3><div class="big">${done}<small> / ${filled} hücre dolu · ${k.na} hücre kural gereği yok</small></div>
  <div class="pbar">${Object.keys(PROV).map(p=>k[p]?`<i style="width:${k[p]/tot*100}%;background:${p==='na'?'repeating-linear-gradient(45deg,var(--p-na) 0 2px,transparent 2px 4px)':PROV[p][1]}" title="${PROV[p][0]}: ${k[p]}"></i>`:'').join('')}</div>
  <div class="legend">${legendHTML(k)}</div></div></section>`;
}
let KL=null;
function kpiTile(label,value,delta,sparkVals,{dots,deltaLabel='önceki yılın aynı çeyreği',labels,unit}={}){
  unit=unit||(/x$/.test(value)?'x':/%$/.test(value)?'%':'M');
  const dcls=delta==null?'':delta>=0?'up':'down';const ek=delta!=null?KESAS:null;KESAS=null;
  return `<div class="kpi"><span class="l">${esc(label)}</span><span class="v">${value}</span><span class="d ${dcls}">${delta==null?'&nbsp;':(delta>=0?'▲ ':'▼ ')+nf(Math.abs(delta),1)+'% <span style="color:var(--muted)">'+esc(deltaLabel)+'</span>'+esasTag(ek)}</span>${sparkVals?spark(sparkVals,{dots,labels:labels||KL,unit}):''}</div>`
}
/* ---------- reel / nominal esas (TMS 29) ---------- */
let _CPIM=null;const cpiM=()=>_CPIM||(_CPIM=Object.fromEntries(((DATA.macro&&DATA.macro.cpi)||[]).map(x=>[x[0],x[2]])));
function cpiFac(a,b){const M=cpiM();let y=+a.slice(0,4),mo=+a.slice(5,7),f=1;const by=+b.slice(0,4),bm=+b.slice(5,7);if(y>by||(y===by&&mo>bm))return null;while(y<by||(y===by&&mo<bm)){mo++;if(mo>12){y++;mo=1}const r=M[y+'-'+String(mo).padStart(2,'0')];if(r==null)return null;f*=1+r/100}return f}
const T29=c=>!!c&&!(c.no29||INS(c)||BANK(c)||NL(c));
/* Önceki dönem tutarını cari dönemin fiyat esasına taşır. kind: reel (aynı fiyat esası) | nominal; how: rapor (cari raporun karşılaştırma sütunu) | tufe (TÜFE ile) */
function prevAdj(c,m,p0,p,md,raw){
  if(!T29(c)||p<'2023-12')return {v:raw,kind:'nominal',how:''};
  const cl=m?c.fin[m]?.[p]:null,flow=m&&!(BAL.has(m)||cl?.kind==='b');
  if(md==='q'&&flow&&cl&&cl.qp!=null&&+p.slice(0,4)-+p0.slice(0,4)===1&&p.slice(4)===p0.slice(4))return {v:cl.qp,kind:'reel',how:'rapor'};
  if(raw==null)return {v:null,kind:'reel',how:''};
  const f=cpiFac(p0,p);if(f==null)return {v:raw,kind:'nominal',how:''};
  return {v:raw*f,kind:'reel',how:'tufe',f,approx:p0<'2023-12'};
}
const ESAS_TIP={reel:'Reel: iki dönem aynı fiyat esasında. Geçen yılın tutarı cari raporun fiyatlarına taşınmış (TMS 29); enflasyon etkisi düşülmüş.',nominal:'Nominal: dönemler farklı fiyat esasında ya da şirket enflasyon muhasebesi (TMS 29) uygulamıyor; enflasyon etkisi düşülmemiş.'};
const esasTag=(k,tip)=>k?`<span class="esas esas-${k}" title="${esc(tip||ESAS_TIP[k])}">${k}</span>`:'';
const esasYoy=(c,p)=>prevAdj(c,null,String(+p.slice(0,4)-1)+p.slice(4),p,'q',1).kind;
let KESAS=null;
function yoyQ(c,m,p){const pp=(+p.slice(0,4)-1)+p.slice(4);const a=val(c,m,p,'q');const b=prevAdj(c,m,pp,p,'q',val(c,m,pp,'q'));KESAS=b.kind;return a!=null&&b.v!=null&&b.v>0?(a/b.v-1)*100:null}
function kpisBank(c){const P=c.periods,L=P[P.length-1],last12=P.slice(-12);KL=last12.map(QL);const R=c.rat||[];const rl=R[R.length-1]||{};const np=c.fin.net_profit_parent?'net_profit_parent':'net_profit';
  let h=kpiTile('Net faiz geliri · '+QL(L),fmtM(val(c,'nii',L,'q')),yoyQ(c,'nii',L),last12.map(p=>val(c,'nii',p,'q')));
  h+=kpiTile(LABEL[np]+' · '+QL(L),fmtM(val(c,np,L,'q')),yoyQ(c,np,L),last12.map(p=>val(c,np,p,'q')));
  h+=kpiTile('Krediler',fmtM(val(c,'loans',L)),null,last12.map(p=>val(c,'loans',p)));{const dv=last12.map(p=>val(c,'deposits',p));if(dv.some(x=>x))h+=kpiTile('Mevduat',fmtM(val(c,'deposits',L)),null,dv);else{const av=last12.map(p=>val(c,'assets',p));h+=kpiTile('Toplam varlıklar',fmtM(val(c,'assets',L)),null,av)}}
  h+=kpiTile('Özkaynak kârlılığı · son 4 çeyrek',rl.roe==null?'—':pct(rl.roe),null,R.slice(-12).map(r=>r.roe));h+=kpiTile('PD/DD',rl.pddd==null?'—':nf(rl.pddd,2)+'x',null,R.slice(-12).map(r=>r.pddd));
  return `<div class="kpis">${h}</div>`}
function kpisNL(c){const P=c.periods,L=P[P.length-1],last12=P.slice(-12);KL=last12.map(QL);const R=c.rat||[];const rl=R[R.length-1]||{};const np=c.fin.net_profit_parent?'net_profit_parent':'net_profit';
  let h=kpiTile('Brüt yazılan prim · '+QL(L),fmtM(val(c,'gross_written_premiums',L,'q')),yoyQ(c,'gross_written_premiums',L),last12.map(p=>val(c,'gross_written_premiums',p,'q')));
  h+=kpiTile(LABEL[np]+' · '+QL(L),fmtM(val(c,np,L,'q')),yoyQ(c,np,L),last12.map(p=>val(c,np,p,'q')));
  h+=kpiTile('Birleşik oran · son 4 çeyrek',rl.cr==null?'—':pct(rl.cr),null,R.slice(-12).map(r=>r.cr));h+=kpiTile('Hasar/prim · son 4 çeyrek',rl.lr==null?'—':pct(rl.lr),null,R.slice(-12).map(r=>r.lr));
  h+=kpiTile('Özkaynak kârlılığı · son 4 çeyrek',rl.roe==null?'—':pct(rl.roe),null,R.slice(-12).map(r=>r.roe));h+=kpiTile('PD/DD',rl.pddd==null?'—':nf(rl.pddd,2)+'x',null,R.slice(-12).map(r=>r.pddd));
  return `<div class="kpis">${h}</div>`}
function kpisCompany(c){if(BANK(c))return kpisBank(c);if(NL(c))return kpisNL(c);
  const P=c.periods,L=P[P.length-1],last12=P.slice(-12);KL=last12.map(QL);const R=c.rat||[];const rl=R[R.length-1]||{};
  const np=c.fin.net_profit_parent?'net_profit_parent':'net_profit';
  const eq=c.fin.equity_parent?'equity_parent':'equity';
  const dots=m=>last12.map(p=>{const pv=provOf(c.fin[m]?.[p]);return pv==='sr'||pv==='na'?null:PROV[pv][1]});
  let h=kpiTile('Hasılat · '+QL(L),fmtM(val(c,'revenue',L,'q')),yoyQ(c,'revenue',L),last12.map(p=>val(c,'revenue',p,'q')),{dots:dots('revenue')});
  h+=c.t==='ISMEN'?kpiTile('Finans sektörü hasılatı · '+QL(L),fmtM(val(c,'financial_net_income',L,'q')),yoyQ(c,'financial_net_income',L),last12.map(p=>val(c,'financial_net_income',p,'q'))):kpiTile('Brüt kâr marjı · YB',pct(rl.gm),null,R.slice(-12).map(r=>r.gm));
  h+=kpiTile(LABEL[np]+' · '+QL(L),fmtM(val(c,np,L,'q')),yoyQ(c,np,L),last12.map(p=>val(c,np,p,'q')),{dots:dots(np)});
  h+=kpiTile(LABEL[eq],fmtM(val(c,eq,L)),null,last12.map(p=>val(c,eq,p)),{dots:dots(eq)});
  h+=kpiTile('PD/DD',rl.pddd==null?'—':nf(rl.pddd,2)+'x',null,R.slice(-12).map(r=>r.pddd));
  h+=kpiTile(rl.fk==null&&rl.na_fk?'F/K · son 4 çeyrek zarar, anlamlı değil':'F/K · son 4 çeyrek',rl.fk==null?'—':nf(rl.fk,1)+'x',null,R.slice(-12).map(r=>r.fk));
  return `<div class="kpis">${h}</div>`;
}
function kpisANHYT(c){
  const P=c.periods,L=P[P.length-1],last12=P.slice(-12),V=c.val,vl=V[V.length-1];KL=last12.map(QL);
  const trv=p=>{const a=val(c,'tr_current',p),b=val(c,'tr_noncurrent',p);return a==null?null:a+(b||0)};
  let h=kpiTile('Brüt yazılan prim · '+QL(L),fmtM(val(c,'gross_written_premiums',L,'q')),yoyQ(c,'gross_written_premiums',L),last12.map(p=>val(c,'gross_written_premiums',p,'q')));
  h+=kpiTile('Net kâr · '+QL(L),fmtM(val(c,'net_profit',L,'q')),yoyQ(c,'net_profit',L),last12.map(p=>val(c,'net_profit',p,'q')));
  h+=kpiTile('Teknik karşılıklar',fmtM(trv(L)),null,last12.map(trv));
  h+=kpiTile('Özkaynak',fmtM(val(c,'equity',L)),null,last12.map(p=>val(c,'equity',p)));
  h+=kpiTile('F/K',nf(vl.pe,1)+'x',null,V.slice(-12).map(v=>v.pe),{labels:V.slice(-12).map(v=>QL(v.p))});
  h+=kpiTile('Temettü verimi · 12 ay',pct(vl.dy),null,V.slice(-12).map(v=>v.dy),{labels:V.slice(-12).map(v=>QL(v.p))});
  return `<div class="kpis">${h}</div>`;
}
function mainPanelHTML(c){
  const ms=metricsOf(c);if(!state.metric[c.t])state.metric[c.t]=c.fin.revenue?'revenue':c.fin.nii?'nii':'gross_written_premiums';
  return `<div class="panel s12"><div class="ph"><h2 id="mtitle"></h2><div class="controls" role="group" aria-label="Dönem türü">
   <button class="chip" data-mode="q">Çeyreklik</button><button class="chip" data-mode="ytd">Yılbaşından birikimli</button><button class="chip" data-mode="y">Yıllık</button><button class="chip" data-mode="g">Aynı çeyrek · yıllar yan yana</button>
   <select id="msel" aria-label="Kalem">${ms.map(m=>`<option value="${m}">${esc(LABEL[m]||m)}</option>`).join('')}</select></div></div>
   <div class="chart" id="mchart"></div>
   <p class="note" id="mnote"></p>
   <div class="ph" style="margin-top:18px"><h2>Dönem matrisi</h2><span class="sub">${PUB?'Tüm kalemler × tüm dönemler. Bir hücreye dokunun, kaynağı açılsın. Tutarlar milyon TL, ilgili raporun kendi fiyat esasında.':'Tüm kalemler × tüm dönemler. Renkli nokta hücrenin kaynağını gösterir; bir hücreye dokunun, kaynağı ve notu açılsın. Tutarlar milyon TL, ilgili raporun kendi fiyat esasında.'}</span></div>
   <div class="mx" id="mx"></div><div id="drawer"></div></div>`;
}
function renderMain(c){
  const m=state.metric[c.t],mode=BAL.has(m)||c.fin[m]?.[c.periods[0]]?.kind==='b'?'bal':state.mode;
  document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.mode===state.mode);b.disabled=mode==='bal'&&b.dataset.mode==='ytd';b.onclick=()=>{state.mode=b.dataset.mode;renderMain(c);renderMatrix(c)}});
  const sel=$('#msel');sel.value=m;sel.onchange=()=>{state.metric[c.t]=sel.value;renderMain(c)};
  if(state.mode==='g'){$('#mtitle').textContent=(LABEL[m]||m)+' · '+(mode==='bal'?'dönem sonu bakiye':'tek çeyrek')+', aynı çeyrek yıllar arası';groupedChart($('#mchart'),c,m,mode==='bal');
    $('#mnote').textContent='Her grup bir çeyreği (Ç1 Ocak–Mart … Ç4 Ekim–Aralık) gösterir; içindeki çubuklar yıllardır, eskiden yeniye koyulaşır. Üzerine gelince önceki yılın aynı çeyreğine göre değişim görünür. TMS 29 sonrası raporlar kendi tarihinin fiyat esasındadır; tutarlar raporlandığı gibi, yıllar arası değişim nominaldir (enflasyon düşülmemiş). Reel yıllık değişim üstteki özet kutularında ve net kâr köprüsü tablosundadır.'+(mode==='bal'||PUB?'':' Renkli alt noktalar bu sürümde tamamlanan çeyreklerdir.');return}
  const md=mode==='bal'?(state.mode==='y'?'y':'q'):state.mode;
  const data=series(c,m,md);
  $('#mtitle').textContent=(LABEL[m]||m)+' · '+(mode==='bal'?'dönem sonu bakiye':md==='q'?'tek çeyrek':md==='ytd'?'yılbaşından birikimli':'yıllık');
  barChart($('#mchart'),data,{color:'var(--co-ui)'});
  const diff=data.filter(d=>d.cl?.qs==='diff').length,cpiN=data.filter(d=>d.cl?.qs==='cpi').length;
  $('#mnote').textContent=(T29(c)?'Tutarlar raporlandığı gibidir (nominal): TMS 29 dönemlerinde her dönem kendi rapor tarihinin fiyat esasında. ':'')+(md==='q'&&mode!=='bal'&&diff?`${diff} çeyrek değeri raporda ayrıca verilmediği için birikimli tutarların farkından hesaplandı. `:'')+(md==='q'&&cpiN?`TMS 29 dönemindeki ${cpiN} dördüncü çeyrek, 9 aylık tutar TÜFE ile yıl sonu fiyatına taşınarak hesaplandı. `:'')+(md==='y'?'Son yıl kısmi ise açık tonla gösterilir. ':'')+(PUB?'':Object.values(c.fin).some(r=>Object.values(r).some(x=>x&&x.src==='sr'))?'Grafikteki renkli çubuk ve alt noktalar SmartRadar\'da eksik olup bu sürümde tamamlanan dönemlerdir.':'Bu şirketin bütün hücreleri doğrudan KAP finansal rapor bildirimlerinden (XBRL) alındı; renkli çubuk ve noktalar kaynağı gösterir.');
}

function groupedChart(el,c,m,bal){const P=c.periods,Y=[...new Set(P.map(p=>p.slice(0,4)))];
  zoomable(el,Y.length,1,(a,b)=>groupedChart0(el,c,m,bal,Y.slice(a,b)),i=>Y[i],{anchor:1,unit:'yıl'})}
function groupedChart0(el,c,m,bal,years){
  const P=c.periods;const ny=years.length;
  const get=(y,q)=>{const p=y+'-'+String(q*3).padStart(2,'0');if(!P.includes(p))return null;return {p,v:val(c,m,p,bal?'b':'q'),cl:c.fin[m]?.[p]}};
  const all=[];for(const y of years)for(let q=1;q<=4;q++){const d=get(y,q);if(d&&d.v!=null)all.push(d.v)}
  const W=Math.max(320,el.clientWidth||800),H=280,ml=58,mr=10,mt=12,mb=52;
  const ticks=niceTicks(Math.min(0,...all),Math.max(0,...all));const t0=ticks[0],t1=ticks[ticks.length-1];const y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb);
  const gw=(W-ml-mr)/4,inner=gw*.86,bw=inner/ny;const op=i=>ny<2?1:.22+.78*i/(ny-1);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Aynı çeyrek, yıllar arası çubuk grafik">`;
  ticks.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-8}" y="${y(t)+4}" text-anchor="end">${esc(fmtC(t))}</text></g>`});
  s+=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)"/>`;
  const hits=[];
  for(let q=1;q<=4;q++){const gx=ml+(q-1)*gw+(gw-inner)/2;
    years.forEach((yr,i)=>{const d=get(yr,q);const x=gx+i*bw;if(!d){return}
      const pv=provOf(d.cl);hits.push({x,w:bw,d,yr,q});
      if(d.v==null){s+=`<rect x="${x+bw*.1}" y="${mt}" width="${bw*.8}" height="${H-mt-mb}" fill="url(#hatchg)" opacity=".5"/>`;return}
      const yy=Math.min(y(d.v),y(0)),hh=Math.max(1,Math.abs(y(d.v)-y(0)));
      s+=`<rect class="qb2" data-pk="Q${q}" x="${x+bw*.1}" y="${yy}" width="${bw*.8}" height="${hh}" rx="1.5" fill="var(--co-ui)" fill-opacity="${op(i)}"/>`;
      if(pv!=='sr'&&pv!=='na')s+=`<circle cx="${x+bw/2}" cy="${H-mb+7}" r="2.4" fill="${PROV[pv][1]}"/>`;
      if(bw>=26)s+=`<g class="axis"><text x="${x+bw/2}" y="${H-mb+20}" text-anchor="middle" style="font-size:9.5px">'${yr.slice(2)}</text></g>`});
    s+=`<g class="axis"><text x="${ml+(q-.5)*gw}" y="${H-10}" text-anchor="middle" style="font-size:12px;font-weight:600;fill:var(--fg)">Ç${q} · ${['Ocak–Mart','Nisan–Haziran','Temmuz–Eylül','Ekim–Aralık'][q-1]}</text></g>`;
    if(q>1)s+=`<line x1="${ml+(q-1)*gw}" x2="${ml+(q-1)*gw}" y1="${mt}" y2="${H-mb}" stroke="var(--line)" stroke-dasharray="3 4"/>`}
  s+=`<defs><pattern id="hatchg" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--p-na)" stroke-width="2"/></pattern></defs></svg>`;
  s+=`<div class="legend" style="margin-top:6px">${years.map((yr,i)=>`<span><i class="sw" style="background:var(--co-ui);opacity:${op(i)}"></i>${yr}</span>`).join('')}</div>`;
  el.innerHTML=s;const svg=el.querySelector('svg');
  svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();const xx=svgVX(svg,e.clientX,W);const h=hits.find(h=>xx>=h.x&&xx<h.x+h.w);if(!h){hideTip();qhSet(svg,null);return}qhSet(svg,'Q'+h.q);
    const prev=get(String(+h.yr-1),h.q);const ch=h.d.v!=null&&prev?.v!=null&&prev.v>0?(h.d.v/prev.v-1)*100:null;const pv=provOf(h.d.cl);
    showTip(e,`<div class="eyebrow">${h.yr} Ç${h.q}</div><b>${h.d.v==null?'Uygulanmaz':esc(fmtM(h.d.v))+' TL'}</b>${ch==null?'':`<div class="${ch>=0?'up':'down'}" style="font-family:var(--f-mono)">${ch>=0?'▲':'▼'} ${nf(Math.abs(ch),1)}% · ${+h.yr-1} Ç${h.q}'e göre</div>`}<div style="margin-top:4px"><span class="sw" style="background:${PROV[pv][1]}"></span> ${esc(PROV[pv][0])}</div>${h.d.cl?.note?`<div class="note" style="margin-top:4px">${esc(h.d.cl.note)}</div>`:''}`)});
  svg.addEventListener('mouseleave',()=>{hideTip();qhSet(svg,null)});
  svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect();const xx=svgVX(svg,e.clientX,W);const h=hits.find(h=>xx>=h.x&&xx<h.x+h.w);if(h){state.sel={m,p:h.d.p};renderMatrixSel()}});
}
function bridgeHTML(c){
  const P=c.periods;if(!state.br)state.br={};if(!state.br[c.t]||!P.includes(state.br[c.t].p))state.br[c.t]={p:P[P.length-1],m:'q',z:c.t==='ISMEN'};const b=state.br[c.t];
  return `<div class="panel s12" id="bridge"><div class="ph"><h2>Net Kâr Köprüsü</h2><div class="controls" role="group" aria-label="Köprü dönemi">
   <button class="chip" data-bm="q" aria-pressed="${b.m==='q'}">Tek çeyrek</button><button class="chip" data-bm="ytd" aria-pressed="${b.m==='ytd'}">Yılbaşından birikimli</button>${INS(c)||BANK(c)||NL(c)?'':`<button class="chip" id="brz" aria-pressed="${!!b.z}" title="Hasılat ve maliyeti gizleyip brüt kârdan başlar">Brüt kârdan başlat</button>`}
   <button class="chip" id="brprev" aria-label="Önceki dönem">◀</button><select id="brsel" aria-label="Dönem">${P.slice().reverse().map(p=>`<option value="${p}" ${p===b.p?'selected':''}>${QL(p)}</option>`).join('')}</select><button class="chip" id="brnext" aria-label="Sonraki dönem">▶</button></div></div>
   <div class="chart" id="brchart"></div><div class="tw" id="brtable"></div><p class="note" id="brnote"></p></div>`;
}
function bridgeSteps(c,p,md){
  const g=m=>{const cl=c.fin[m]?.[p];if(!cl)return null;return md==='q'?cl.q:cl.v};const r=x=>x==null?null:Math.round(x*100)/100;
  if(INS(c)){
    const lt=g('life_technical_profit'),pt=g('pension_technical_profit'),ii=g('investment_income'),np=g('net_profit');if([lt,pt,ii,np].some(x=>x==null))return null;
    return [{k:'Hayat teknik kârı',v:lt,t:'up',m:'life_technical_profit'},{k:'Emeklilik teknik kârı',v:pt,t:'up',m:'pension_technical_profit'},{k:'Yatırım gelirleri',v:ii,t:'up',m:'investment_income'},{k:'Diğer gelir-gider, vergi',v:r(np-lt-pt-ii),t:'calc'},{k:'Dönem net kârı',v:np,t:'total',m:'net_profit'}];
  }
  if(NL(c)){const ep=g('net_earned_premiums'),cl=g('claims'),ox=g('opex'),it=g('inv_transfer'),td=g('tech_nonlife'),tt=g('tech_total'),ii=g('investment_income'),ie=g('investment_expense'),pt=g('pretax'),tx=g('tax'),npm=c.fin.net_profit_parent?'net_profit_parent':'net_profit',np=g(npm);
    if([ep,td,np].some(x=>x==null))return null;const st=[{k:'Kazanılmış prim (net)',v:ep,t:'up',m:'net_earned_premiums'}];
    if(cl!=null)st.push({k:'Gerçekleşen tazminat (net)',v:cl,t:'down',m:'claims'});if(ox!=null)st.push({k:'Faaliyet giderleri',v:ox,t:'down',m:'opex'});
    if(it!=null)st.push({k:'Teknik bölüme aktarılan yatırım geliri',v:it,t:'up',m:'inv_transfer'});st.push({k:'Diğer teknik gelir ve giderler',v:r(td-ep-(cl||0)-(ox||0)-(it||0)),t:'calc'});
    st.push({k:'Teknik denge · hayat dışı',v:td,t:'sub',m:'tech_nonlife'});const T=tt??td;if(Math.abs(T-td)>0.5)st.push({k:'Hayat ve emeklilik teknik dengesi',v:r(T-td),t:'calc'});
    if(tt!=null&&Math.abs(T-td)>0.5)st.push({k:'Genel teknik denge',v:tt,t:'sub',m:'tech_total'});
    if(ii!=null)st.push({k:'Yatırım gelirleri',v:ii,t:'up',m:'investment_income'});if(ie!=null)st.push({k:'Yatırım giderleri (teknik bölüme aktarılan dahil)',v:ie,t:'down',m:'investment_expense'});
    if(pt!=null){st.push({k:'Diğer gelir ve giderler',v:r(pt-T-(ii||0)-(ie||0)),t:'calc'});st.push({k:'Vergi öncesi kâr',v:pt,t:'sub',m:'pretax'})}
    if(tx!=null)st.push({k:'Vergi karşılığı',v:tx,t:'down',m:'tax'});st.push({k:'Azınlık payları ve diğer',v:r(np-(pt??T)-(tx||0)-(pt==null?(ii||0)+(ie||0):0)),t:'calc'});st.push({k:LABEL[npm],v:np,t:'total',m:npm});
    return st.filter(x=>x.t!=='calc'||Math.abs(x.v)>0.5)}
  if(BANK(c)){const ni=g('nii'),fe=g('fee_income'),oi=g('op_income'),ec=g('ecl'),pe=g('personnel'),oo=g('other_opex'),no=g('net_op'),tx=g('tax'),npm=c.fin.net_profit_parent?'net_profit_parent':'net_profit',np=g(npm);
    if([ni,oi,no,np].some(x=>x==null))return null;const st=[{k:'Net faiz geliri',v:ni,t:'up',m:'nii'}];if(fe!=null)st.push({k:'Net ücret ve komisyon gelirleri',v:fe,t:'up',m:'fee_income'});
    st.push({k:'Ticari kâr ve diğer gelirler',v:r(oi-ni-(fe||0)),t:'calc'});st.push({k:'Faaliyet brüt kârı',v:oi,t:'sub',m:'op_income'});
    if(ec!=null)st.push({k:'Beklenen zarar karşılıkları',v:ec,t:'down',m:'ecl'});if(pe!=null)st.push({k:'Personel giderleri',v:pe,t:'down',m:'personnel'});if(oo!=null)st.push({k:'Diğer faaliyet giderleri',v:oo,t:'down',m:'other_opex'});
    const rest=r(no-oi-(ec||0)-(pe||0)-(oo||0));if(Math.abs(rest)>0.5)st.push({k:'Diğer karşılıklar',v:rest,t:'calc'});st.push({k:'Net faaliyet kârı',v:no,t:'sub',m:'net_op'});
    const mg=g('monetary_gain');if(mg!=null&&Math.abs(mg)>0.004)st.push({k:'Net parasal pozisyon (TMS 29)',v:mg,t:'flow',m:'monetary_gain'});
    if(tx!=null)st.push({k:'Vergi karşılığı',v:tx,t:'down',m:'tax'});st.push({k:'İştirakler, azınlık payları ve diğer',v:r(np-no-(mg||0)-(tx||0)),t:'calc'});st.push({k:LABEL[npm],v:np,t:'total',m:npm});
    return st.filter(x=>x.t!=='calc'||Math.abs(x.v)>0.5)}
  const rev=g('revenue'),cos=g('cost_of_sales'),gp=g('gross_profit'),op=g('operating_profit'),mg=g('monetary_gain'),npm=c.fin.net_profit_parent?'net_profit_parent':'net_profit',np=g(npm);
  if([rev,cos,gp,op,np].some(x=>x==null))return null;
  const st=[{k:'Hasılat',v:rev,t:'up',m:'revenue'},{k:'Satışların maliyeti',v:cos,t:'down',m:'cost_of_sales'}];
  const other=r(gp-rev-cos);if(Math.abs(other)>0.5)st.push({k:c.t==='ISMEN'?'Finans sektörü brüt kârı':'Diğer brüt kâr kalemleri',v:other,t:'calc'});
  st.push({k:'Brüt kâr',v:gp,t:'sub',m:'gross_profit'});
  const dp=g('dep');
  if(dp!=null){st.push({k:'Faaliyet gider ve gelirleri (amortisman hariç)',v:r(op+dp-gp),t:'calc'});st.push({k:'FAVÖK',v:r(op+dp),t:'sub',ebitda:1});st.push({k:'Amortisman ve itfa',v:r(-dp),t:'down',m:'dep'})}
  else st.push({k:'Faaliyet giderleri ve diğer faaliyet gelir/gideri',v:r(op-gp),t:'calc'});
  st.push({k:'Esas faaliyet kârı',v:op,t:'sub',m:'operating_profit'});
  if(mg!=null&&Math.abs(mg)>0.004)st.push({k:'Net parasal pozisyon kazancı (TMS 29)',v:mg,t:'flow',m:'monetary_gain'});
  st.push({k:'Yatırım, finansman, vergi ve azınlık payları',v:r(np-op-(mg||0)),t:'calc'});
  st.push({k:LABEL[npm],v:np,t:'total',m:npm});
  return st;
}
function renderBridge(c){
  const b=state.br[c.t],P=c.periods,el=$('#brchart');if(!el)return;
  document.querySelectorAll('[data-bm]').forEach(x=>{x.setAttribute('aria-pressed',x.dataset.bm===b.m);x.onclick=()=>{b.m=x.dataset.bm;renderBridge(c)}});
  const sel=$('#brsel');sel.value=b.p;sel.onchange=()=>{b.p=sel.value;renderBridge(c)};
  const i=P.indexOf(b.p);$('#brprev').disabled=i<=0;$('#brnext').disabled=i>=P.length-1;$('#brprev').onclick=()=>{b.p=P[i-1];renderBridge(c)};$('#brnext').onclick=()=>{b.p=P[i+1];renderBridge(c)};
  const z=$('#brz');if(z){z.setAttribute('aria-pressed',!!b.z);z.onclick=()=>{b.z=!b.z;renderBridge(c)}}
  let st=bridgeSteps(c,b.p,b.m);if(st&&b.z&&!INS(c)){const gi=st.findIndex(x=>x.m==='gross_profit');if(gi>0)st=st.slice(gi)}
  if(!st){el.innerHTML='';$('#brtable').innerHTML='';const why=c.fin.revenue?.[b.p]?.qna;$('#brnote').textContent=why&&b.m==='q'?why:'Bu dönem için köprüyü kuracak kalemlerin hepsi yok.';return}
  const st0rev=(bridgeSteps(c,b.p,b.m)||[])[0]?.v;
  // cumulative positions
  let run=0;const bars=st.map(s=>{let y0,y1;if(s.t==='sub'||s.t==='total'){y0=0;y1=s.v;run=s.v}else{y0=run;y1=run+s.v;run=y1}return {...s,y0,y1}});
  const ext=bars.flatMap(x=>[x.y0,x.y1]);const tk=niceTicks(Math.min(0,...ext),Math.max(0,...ext),5);const t0=tk[0],t1=tk[tk.length-1];
  const W=Math.max(300,el.clientWidth||900);const col=x=>x.t==='total'?'var(--co-ui)':x.t==='sub'?'color-mix(in srgb,var(--co-ui) 55%,var(--panel2))':x.v>=0?'var(--up)':'var(--down)';
  const vlab=x=>((x.t==='up'||x.t==='down'||x.t==='calc'||x.t==='flow')&&x.v>0?'+':'')+fmtCell(x.v);
  const tipAt=(e,x)=>{if(!x){hideTip();return}const rev=st0rev;const cl=x.m?c.fin[x.m]?.[b.p]:null;const pv=x.m?provOf(cl):'calc';
    showTip(e,`<div class="eyebrow">${esc(QL(b.p))} · ${b.m==='q'?'tek çeyrek':'birikimli'}</div><b>${esc(x.k)}</b><div style="font-family:var(--f-mono);margin-top:2px">${esc(fmtM(x.v))} TL${!INS(c)&&rev>0?` · ${BANK(c)?'net faiz gelirinin':NL(c)?'kazanılmış primin':'hasılatın'} %${nf(x.v/rev*100,1)}'i`:''}</div><div style="margin-top:4px"><span class="sw" style="background:${PROV[pv][1]}"></span> ${x.m?esc(PROV[pv][0]):x.ebitda?'Esas faaliyet kârı + amortisman ve itfa (nakit akış tablosu)':'Raporlanan kalemlerin farkı'}</div>`)};
  let s,svg;
  if(W<600){ // dar ekran: yatay köprü (kalem adları solda, tam metin)
    const lw=Math.min(150,Math.round(W*.4)),rw=8,rh=34,mt=24,H=mt+bars.length*rh+4;const X=v=>lw+(v-t0)/(t1-t0)*(W-lw-rw);
    const wrap=(k,n)=>{const ws=k.split(' ');let l1='',l2='';ws.forEach(w=>{if((l1+' '+w).trim().length<=n&&!l2)l1=(l1+' '+w).trim();else l2=(l2+' '+w).trim()});if(l2.length>n)l2=l2.slice(0,n-1)+'…';return [l1,l2]};const nch=Math.floor((lw-12)/6.3);
    s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net Kâr Köprüsü grafiği">`;
    tk.forEach((tv,ti)=>{s+=`<line class="gridline" x1="${X(tv)}" x2="${X(tv)}" y1="${mt-4}" y2="${H-2}"/>${ti%2&&tk.length>4?'':`<g class="axis"><text x="${X(tv)}" y="${mt-10}" text-anchor="middle">${esc(fmtC(tv))}</text></g>`}`});
    s+=`<line x1="${X(0)}" x2="${X(0)}" y1="${mt-4}" y2="${H-2}" stroke="var(--muted)"/>`;
    bars.forEach((x,j)=>{const y=mt+j*rh,bh=rh-14,a=Math.min(X(x.y0),X(x.y1)),w=Math.max(2,Math.abs(X(x.y1)-X(x.y0)));const tot=x.t==='sub'||x.t==='total';
      const [l1,l2]=wrap((tot?'= ':'')+x.k,nch);s+=`<text x="${lw-8}" y="${y+(l2?bh/2+3:bh/2+11)}" text-anchor="end" style="font:${tot?700:500} 11px var(--f-body);fill:var(--fg)">${esc(l1)}</text>${l2?`<text x="${lw-8}" y="${y+bh/2+16}" text-anchor="end" style="font:${tot?700:500} 11px var(--f-body);fill:var(--fg)">${esc(l2)}</text>`:''}`;
      s+=`<rect x="${a}" y="${y+7}" width="${w}" height="${bh}" rx="2" fill="${col(x)}" ${x.t==='calc'?'fill-opacity=".55" stroke="'+col(x)+'" stroke-dasharray="3 2"':''}/>`;
      if(j<bars.length-1){const xe=X(x.y1);s+=`<line x1="${xe}" x2="${xe}" y1="${y+7+bh}" y2="${y+rh+7}" stroke="var(--muted)" stroke-dasharray="2 2"/>`}
      const vt=vlab(x),vw=vt.length*6.6+6,right=Math.max(X(x.y0),X(x.y1)),left=Math.min(X(x.y0),X(x.y1));
      const vx=right+vw<=W-2?right+5:(left-vw>=lw?left-5:right-5),anc=right+vw<=W-2?'start':'end',inside=!(right+vw<=W-2)&&!(left-vw>=lw);
      s+=`<text x="${vx}" y="${y+bh/2+11}" text-anchor="${anc}" style="font:600 10.5px var(--f-mono);fill:${inside?'#fff':'var(--fg)'}">${esc(vt)}</text>`});
    el.innerHTML=s+'</svg>';svg=el.querySelector('svg');
    svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();tipAt(e,bars[Math.floor(((e.clientY-r.top)*H/r.height-mt)/rh)])});
  }else{
  const H=340,ml=62,mr=10,mt=40,mb=58;const y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb);const bw=(W-ml-mr)/bars.length;
  s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net Kâr Köprüsü grafiği">`;
  tk.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-8}" y="${y(t)+4}" text-anchor="end">${esc(fmtC(t))}</text></g>`});
  s+=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)"/>`;
  bars.forEach((x,j)=>{const bx=ml+j*bw+bw*.14,w=bw*.72;const top=Math.min(y(x.y0),y(x.y1)),h=Math.max(1.5,Math.abs(y(x.y1)-y(x.y0)));
    s+=`<rect x="${bx}" y="${top}" width="${w}" height="${h}" rx="2" fill="${col(x)}" ${x.t==='calc'?'fill-opacity=".55" stroke="'+col(x)+'" stroke-dasharray="3 2"':''}/>`;
    if(j<bars.length-1)s+=`<line x1="${bx+w}" x2="${ml+(j+1)*bw+bw*.14}" y1="${y(x.y1)}" y2="${y(x.y1)}" stroke="var(--muted)" stroke-dasharray="2 2"/>`;
    const lv=x.v>=0||x.t==='sub'||x.t==='total'?Math.max(14,top-7):Math.min(H-mb-4,top+h+13);s+=`<text x="${bx+w/2}" y="${lv}" text-anchor="middle" style="font:600 11px var(--f-mono);fill:var(--fg)">${esc(vlab(x))}</text>`;
    const words=x.k.split(' ');let l1='',l2='';words.forEach(wd=>{if((l1+' '+wd).trim().length<=Math.max(10,Math.floor(bw/6.4))&&!l2)l1=(l1+' '+wd).trim();else l2=(l2+' '+wd).trim()});if(l2.length>Math.floor(bw/6))l2=l2.slice(0,Math.floor(bw/6)-1)+'…';
    s+=`<g class="axis"><text x="${bx+w/2}" y="${H-mb+18}" text-anchor="middle">${esc(l1)}</text><text x="${bx+w/2}" y="${H-mb+32}" text-anchor="middle">${esc(l2)}</text></g>`});
  el.innerHTML=s+'</svg>';
  svg=el.querySelector('svg');svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();tipAt(e,bars[Math.floor((svgVX(svg,e.clientX,W)-ml)/bw)])});
  }
  svg.addEventListener('mouseleave',hideTip);
  const rev=st0rev;
  const p0=(+b.p.slice(0,4)-1)+b.p.slice(4);const prevM=Object.fromEntries((bridgeSteps(c,p0,b.m)||[]).map(x=>[x.k,x.v]));const EK=prevAdj(c,null,p0,b.p,b.m,1).kind;let tufeN=0;
  const yoy=x=>{const raw=prevM[x.k];const a=prevAdj(c,x.m,p0,b.p,b.m,raw);const pv=a.v;if(pv==null||x.v==null||Math.abs(pv)<0.005)return '<td style="color:var(--muted)">—</td><td></td>';if(a.how==='tufe')tufeN++;const tip=a.how==='rapor'?'Cari raporun karşılaştırma sütunundan (aynı fiyat esası).'+(raw!=null?' Geçen yılın raporunda: '+fmtM(raw)+' TL.':''):a.how==='tufe'?'Geçen yılın raporunda: '+fmtM(raw)+' TL; TÜFE ile ×'+nf(a.f,3)+' cari döneme taşındı'+(a.approx?' (TMS 29 öncesi dönem, yaklaşık)':'')+'.':'';const d=x.v-pv,pc=d/Math.abs(pv)*100;return `<td style="color:var(--muted)"${tip?` title="${esc(tip)}"`:''}>${esc(fmtM(pv))}</td><td class="${d>=0?'up':'down'}" title="Fark: ${esc(fmtM(d))} TL">${d>=0?'▲':'▼'} %${nf(Math.abs(pc),1)}</td>`};
  $('#brtable').innerHTML=`<table class="t" style="margin-top:10px"><thead><tr><th>Kalem</th><th>Tutar (TL)</th><th>${esc(QL(p0))}${EK==='reel'?' <small style="font-weight:400">cari fiyatla</small>':''}</th><th>Yıllık değişim${esasTag(EK)}</th>${!INS(c)?(BANK(c)?'<th>Net faiz gelirine oran</th>':NL(c)?'<th>Kazanılmış prime oran</th>':'<th>Hasılata oran</th>'):''}<th>Kaynak</th></tr></thead><tbody>${bars.map(x=>{const cl=x.m?c.fin[x.m]?.[b.p]:null;const pv=x.m?provOf(cl):null;return `<tr style="${x.t==='sub'||x.t==='total'?'font-weight:700':''}"><td style="font-family:var(--f-body)">${x.t==='sub'||x.t==='total'?'= ':''}${esc(x.k)}</td><td>${esc(fmtM(x.v))}</td>${yoy(x)}${!INS(c)?`<td>${rev>0?'%'+nf(x.v/rev*100,1):'—'}</td>`:''}<td style="font-family:var(--f-body)">${pv?`<span class="badge" style="color:${PROV[pv][1]}">${PROV[pv][0]}</span>`:`<span class="badge" style="color:var(--p-calc)">${x.ebitda?'Hesaplanan · EFK + amortisman':'Fark (hesaplanan)'}</span>`}</td></tr>`}).join('')}</tbody></table>`;
  $('#brnote').textContent='Tablodaki yıllık değişim bir önceki yılın aynı dönemine göredir; ▲ kalemin net kâra katkısının arttığını gösterir (gider kalemlerinde ▲ = gider azaldı). '+(EK==='reel'?'Yıllık değişim reeldir: geçen yılın tutarları cari raporun karşılaştırma sütunundan alınır'+(tufeN?', orada ayrıca verilmeyen kalemler TÜFE ile cari dönem fiyatına taşınır':'')+'; enflasyon etkisi düşülmüştür. ':T29(c)?'Yıllık değişim nominaldir (TMS 29 öncesi dönem ya da TÜFE verisi yok). ':'Şirket enflasyon muhasebesi (TMS 29) uygulamıyor; yıllık değişim nominaldir. ')+'Yeşil artırır, kırmızı azaltır; dolu koyu çubuklar ara toplamlardır. Kesikli çubuklar raporda tek satır olarak verilmeyen kalemlerdir ve iki ara toplamın farkından hesaplanır. Tutarlar raporun kendi fiyat esasındadır.'+(bars.some(x=>x.ebitda)?' FAVÖK = esas faaliyet kârı + amortisman ve itfa; amortisman nakit akış tablosundan (KAP XBRL). Amortismanın bir kısmı satışların maliyetinde olduğu için "amortisman hariç faaliyet gider ve gelirleri" kalemi hesaplanan farktır.':'')+(b.m==='q'?' Tek çeyrek değerleri birikimli rapordan türetilmiş olabilir; ayrıntı için matristeki hücreye dokunun.':'');
}
function renderMatrix(c){
  const P=c.periods,ms=metricsOf(c);const md=state.mode==='q'||state.mode==='g'?'q':'ytd';
  let h=`<table><thead><tr><th>Kalem · ${md==='q'?'çeyrek':'birikimli'}${T29(c)?esasTag('nominal','Matristeki tutarlar raporlandığı gibidir: TMS 29 dönemlerinde her sütun kendi rapor tarihinin fiyat esasında; sütunlar arası fark enflasyonu içerir.'):''}</th>${P.map((p,i)=>`<th ${i&&p.endsWith('03')?'style="border-left:1px solid var(--line)"':''}>${QS(p)}</th>`).join('')}</tr></thead><tbody>`;
  ms.forEach(m=>{h+=`<tr><th scope="row">${esc(LABEL[m]||m)}</th>`;P.forEach((p,i)=>{const cl=c.fin[m][p];const pv=provOf(cl);const v=val(c,m,p,md);
    const qna=md==='q'&&cl?.qna&&v==null;h+=`<td ${i&&p.endsWith('03')?'style="border-left:1px solid var(--line)"':''}><button class="cell ${pv==='na'||qna?'na':''}" data-m="${m}" data-p="${p}" style="--pc:${pv==='sr'?'transparent':PROV[pv][1]}" aria-label="${esc((LABEL[m]||m)+' '+QL(p))}">${pv==='na'||qna?'n/a':esc(fmtCell(v))}</button></td>`});h+='</tr>'});
  h+='</tbody></table>';const mx=$('#mx');mx.innerHTML=h;mx.scrollLeft=mx.scrollWidth;
  mx.querySelectorAll('.cell').forEach(b=>b.onclick=()=>{state.sel={m:b.dataset.m,p:b.dataset.p};renderMatrixSel()});
  mx.querySelectorAll('tbody th[scope="row"]').forEach((th,i)=>{const m=ms[i];th.classList.add('mxh');
    const tipH=()=>`<div style="max-width:340px">${rowSpark(c,m,md)}${kHTML(c,m)}</div>`;if(KDEF[m]||(c.kalem||{})[m])th.insertAdjacentHTML('beforeend',' <span class="ki" aria-hidden="true">i</span>');th.tabIndex=0;th.addEventListener('mouseenter',e=>showTip(e,tipH()));th.addEventListener('mousemove',e=>showTip(e,tipH()));th.addEventListener('mouseleave',hideTip);th.addEventListener('click',e=>{showTip(e,tipH());e.stopPropagation()});th.addEventListener('focus',()=>{const r=th.getBoundingClientRect();showTip({clientX:r.right,clientY:r.top},tipH())});th.addEventListener('blur',hideTip)});
  renderMatrixSel();
}
const KDEF={"revenue": "Şirketin dönem içindeki satışlarından ve hizmetlerinden elde ettiği gelir (indirimler ve iadeler düşülmüş). Faiz, kur farkı ve değerleme gelirleri hasılata dahil değildir.", "cost_of_sales": "Satılan ürün ve hizmetlerin doğrudan maliyeti: hammadde, enerji, üretim işçiliği, üretimle ilgili amortisman, satılan stokun maliyeti gibi kalemler. Genel yönetim, pazarlama ve finansman giderleri burada yoktur.", "gross_profit": "Hasılat − satışların maliyeti. Ana faaliyetin ürün/hizmet bazındaki kârlılığını gösterir.", "operating_profit": "Brüt kâr − genel yönetim, pazarlama ve Ar-Ge giderleri ± esas faaliyetlerden diğer gelir ve giderler (kur farkı, karşılıklar, değerleme farkları gibi). Finansman gelir/giderleri ve vergi öncesidir.", "net_profit": "Tüm gelir ve giderler, finansman kalemleri, parasal pozisyon etkisi ve vergi sonrası dönem kârı (kontrol gücü olmayan paylar dahil).", "net_profit_parent": "Dönem net kârının ana ortaklık hissedarlarına düşen kısmı; F/K ve hisse başı kâr bununla hesaplanır.", "monetary_gain": "TMS 29 (enflasyon muhasebesi) kapsamında, parasal varlık ve yükümlülüklerin enflasyon karşısında değer kaybından doğan kazanç (+) veya kayıp (−). Net parasal yükümlülüğü olan şirket kazanç, net parasal varlığı olan kayıp yazar. 2023 sonundan itibaren raporlanır.", "dep": "Maddi ve maddi olmayan varlıkların dönem içinde gidere yazılan aşınma payı. Nakit çıkışı yoktur; nakit akış tablosundaki düzeltme satırından alınır. FAVÖK = esas faaliyet kârı + amortisman.", "assets": "Şirketin dönem sonundaki bütün varlıkları: nakit, alacaklar, stoklar, yatırımlar, maddi ve maddi olmayan duran varlıklar.", "cash": "Kasa, banka mevduatı ve vadesi 3 aydan kısa, kolayca nakde çevrilebilen yatırımlar.", "short_liabilities": "Bir yıl içinde ödenecek borçlar: kısa vadeli krediler, ticari borçlar, vergi ve diğer kısa vadeli yükümlülükler.", "long_liabilities": "Vadesi bir yıldan uzun borçlar: uzun vadeli krediler, kiralama borçları, ertelenmiş vergi, karşılıklar.", "equity": "Varlıklar − yükümlülükler. Ortakların şirketteki payı; ödenmiş sermaye, yedekler, geçmiş yıllar ve dönem kârından oluşur.", "equity_parent": "Toplam özkaynağın ana ortaklık hissedarlarına ait kısmı (kontrol gücü olmayan paylar hariç). PD/DD bununla hesaplanır.", "paid_capital": "Ortakların taahhüt edip ödediği sermaye (nominal). Pay sayısını belirler; bedelsiz artırımla yükselebilir.", "financial_net_income": "Finans sektörü faaliyetlerinden (faiz, ücret, komisyon) elde edilen hasılat.", "securities_gross_profit": "Ticari faaliyetlerden (menkul kıymet alım-satımı dahil) brüt kâr.", "gross_written_premiums": "Dönemde yazılan poliçelerin toplam primi (reasürans öncesi).", "net_earned_premiums": "Reasürörlere devredilen ve kazanılmamış primler düşüldükten sonra döneme ait prim geliri.", "life_technical_profit": "Hayat branşının teknik gelirleri − teknik giderleri (tazminat, karşılık değişimi, faaliyet giderleri).", "pension_technical_profit": "Bireysel emeklilik (BES) teknik gelirleri − teknik giderleri.", "investment_income": "Teknik bölüme aktarılmayan yatırım gelirleri: faiz, temettü, değerleme ve kur kazançları.", "operating_cash_flow": "Esas faaliyetlerden elde edilen nakit (kâr + nakit dışı kalemler ± işletme sermayesi değişimi).", "investing_cash_flow": "Varlık alım-satımı ve yatırımlarla ilgili nakit giriş/çıkışları.", "financing_cash_flow": "Kredi kullanımı/geri ödemesi, temettü, sermaye ve faiz ödemeleriyle ilgili nakit akışları.", "cash_change": "Dönem başı ile sonu arasındaki nakit değişimi.", "cash_exchange_effect": "Döviz cinsi nakdin kur değişimi nedeniyle TL karşılığındaki değişim.", "tr_current": "Sigorta sözleşmelerinden doğan, bir yıl içinde karşılanması beklenen teknik karşılıklar.", "tr_noncurrent": "Sigorta sözleşmelerinden doğan uzun vadeli teknik karşılıklar (ör. hayat matematik karşılıkları)."};
function kNote(c,m){const N=(c.kalem||{})[m];if(!N)return '';const f=v=>typeof v==='number'?fmtM(v):esc(v);
  return `<div class="kn"><div class="eyebrow" style="margin-top:6px">${esc(c.t)}'de · ${esc(N.title||QL(N.p))}</div>${N.text?`<div style="margin:2px 0">${esc(N.text)}</div>`:''}${N.rows?`<table class="knt">${N.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${f(r[1])}${r[2]!=null?` <span style="color:var(--muted)">(${esc(r[2])})</span>`:''}</td></tr>`).join('')}</table>`:''}${N.u?`<div class="note" style="margin:3px 0 0;color:var(--muted)">Kaynak: ${esc(srcName(N.u))}${N.pg?' · Sayfa '+N.pg:''}</div>`:''}</div>`}
function kHTML(c,m){const d=KDEF[m];return (d?`<div class="kd">${esc(d)}</div>`:'')+kNote(c,m)}
/* matris satır başlığı: kalemin kronolojik mini çizgi grafiği */
function rowSpark(c,m,md){const P=c.periods,vs=P.map(p=>val(c,m,p,md)),pts=vs.map((v,i)=>[i,v]).filter(x=>x[1]!=null);
  const bal=BAL.has(m)||c.fin[m]?.[P[0]]?.kind==='b',ttl=`${esc(LABEL[m]||m)} · ${bal?'dönem sonu':md==='q'?'tek çeyrek':'birikimli'}`;
  if(pts.length<2)return `<div class="eyebrow">${ttl}</div><div class="note" style="margin:4px 0 0">Grafik için yeterli veri yok.</div>`;
  const W=240,H=78,pl=4,pr=4,pt=8,pb=8,ys=pts.map(x=>x[1]),mn=Math.min(...ys),mx=Math.max(...ys),z=mn<0&&mx>0;
  const X=i=>pl+i*(W-pl-pr)/(P.length-1),Y=v=>pt+(mx===mn?.5:(mx-v)/(mx-mn))*(H-pt-pb);
  let d='',on=false;vs.forEach((v,i)=>{if(v==null){on=false;return}d+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);on=true});
  const f=pts[0],l=pts[pts.length-1],ch=f[1]>0&&l[1]!=null?(l[1]/f[1]-1)*100:null;
  return `<div class="eyebrow">${ttl}</div><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin:6px 0 4px" aria-hidden="true">${z?`<line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="3 3"/>`:''}<path d="${d}" fill="none" stroke="var(--co-ui)" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(f[0])}" cy="${Y(f[1])}" r="2.6" fill="var(--muted)"/><circle cx="${X(l[0])}" cy="${Y(l[1])}" r="3.2" fill="var(--co-ui)"/></svg>
  <div style="display:flex;justify-content:space-between;gap:14px;font:500 11.5px var(--f-mono)"><span style="color:var(--muted)">${QS(P[f[0]])} ${esc(fmtCell(f[1]))}</span><span><b>${QS(P[l[0]])} ${esc(fmtCell(l[1]))}</b></span></div>
  <div style="font-size:11.5px;color:var(--muted);margin-top:3px;white-space:nowrap">Aralık ${esc(fmtCell(mn))} – ${esc(fmtCell(mx))}${ch==null?'':` · <span class="${ch>=0?'up':'down'}">${ch>=0?'▲':'▼'} %${nf(Math.abs(ch),0)}</span>`}</div>`}
function renderMatrixSel(){
  const c=BY[state.view];if(!c||!state.sel){$('#drawer')&&($('#drawer').innerHTML='');return}
  document.querySelectorAll('.cell.sel').forEach(x=>x.classList.remove('sel'));
  const b=document.querySelector(`.cell[data-m="${state.sel.m}"][data-p="${state.sel.p}"]`);if(b){b.classList.add('sel');b.scrollIntoView({block:'nearest',inline:'nearest'})}
  const cl=c.fin[state.sel.m]?.[state.sel.p];const pv=provOf(cl);const bal=BAL.has(state.sel.m)||cl?.kind==='b';
  $('#drawer').innerHTML=`<div class="drawer"><div><div class="k">Kalem · dönem</div><div class="v">${esc(LABEL[state.sel.m])}<br>${QL(state.sel.p)}</div></div>
  <div><div class="k">${bal?'Dönem sonu':'Yılbaşından birikimli'}</div><div class="v">${cl?.v==null?'—':esc(fmtM(cl.v))+' TL'}</div></div>
  ${bal?'':`<div><div class="k">Tek çeyrek</div><div class="v">${cl?.q==null?'—':esc(fmtM(cl.q))+' TL'}</div><div class="note" style="margin:2px 0 0">${cl?.qs==='diff'?'Birikimli tutarların farkı':cl?.qs==='rep'?'Raporun 3 aylık sütunu':cl?.qs==='ident'?'Brüt kâr − Hasılat (tek çeyrek değerleriyle tutarlı olsun diye)':cl?.qs==='tms29'?'TMS 29 ilk kez yıllık raporda uygulandı; tutarın tamamı Ç4\'e aittir.':cl?.qna&&cl?.q==null?cl.qna:cl?.qs==='cpi'?'Yıllık − 9 aylık × TÜFE oranı ('+nf(cl.qf,4)+'); TMS 29 nedeniyle aynı fiyat esasına çekildi.'+(cl.qnote?' '+cl.qnote:''):cl?.qs==='kap'?'KAP 3 aylık sütunu':cl?.qs==='ytd'?'Ç1 = birikimli':cl?.q!=null?(PUB?'Rapor':'Rapor / SmartRadar'):''}</div></div>`}
  <div class="dev"><div class="k">Kaynak türü</div><div class="v"><span class="badge" style="color:${PROV[pv][1]}">${PROV[pv][0]}</span></div></div>
  <div class="wide">${esc(cl?.note||PROV[pv][2])}${cl?.u?` · <a href="${esc(cl.u)}" target="_blank" rel="noopener">Kaynağı aç${cl.pg?' (s. '+esc(cl.pg)+')':''} ↗</a>`:''}</div></div>`;
}
/* Firma değeri / temettü (7 Ara 2026, Sonar hesabı): (piyasa değeri + net borç) ÷ son tam ödeme yılında ödenen brüt temettü.
   Aralık çeyreğinde o yılın, diğer çeyreklerde bir önceki yılın ödemesi (c.div.y = ödeme yılı; ödeme tarihi kayıtların çoğunda yok).
   Toplam temettü = pay başına brüt × bugünkü pay sayısı (c.div pay başına tutarları bedelsize göre düzeltilmiş; bkz. divRefPrice).
   Banka ve sigortada net borç anlamlı değil: piyasa değeri ÷ temettü. */
function payAdet(x){const Z=(x.rat||[]).filter(r=>r.mcap&&r.price?.close).at(-1);return Z?Z.mcap/Z.price.close:null}
const FIN_FD=x=>NL(x)||BANK(x)||(typeof INS==='function'&&INS(x));
function fdtV(x,r){if(!r||!r.mcap||!r.p)return null;const y=+r.p.slice(0,4)-(r.p.slice(5,7)==='12'?0:1);const d=(x.div||[]).find(d=>d.y===y);const sh=payAdet(x);
  if(!d||!(d.g>0)||!sh)return null;const fd=FIN_FD(x)?r.mcap:(r.nd==null?null:r.mcap+r.nd);return fd!=null&&fd>0?fd/(d.g*sh):null}
const ratV=(x,r,k)=>k==='fdt'?fdtV(x,r):(r?r[k]??null:null);
/* Sektör medyanı: aynı gruptan aynı türde şirketlerin (sigPeers; şirketin kendisi dahil) o çeyrekteki değeri; en az 3 şirket. */
function ratSec(c,k,p){const ps=sigPeers(c);if(ps.length<3)return null;const v=ps.map(x=>ratV(x,(x.rat||[]).find(r=>r.p===p),k)).filter(v=>v!=null&&isFinite(v));return v.length>=3?{m:median(v),n:v.length}:null}
function ratiosHTML(c){
  const R=c.rat,labels=R.map(r=>QS(r.p)),fin=FIN_FD(c);
  const fdtDef=['fdt',fin?'Piyasa değeri / temettü':'Firma değeri / temettü','x',1];
  const defs=(NL(c)?[['pddd','PD/DD','x',2],['fk','F/K (son 4Ç)','x',1],['roe','Özkaynak kârlılığı (son 4Ç)','%',1],['cr','Birleşik oran (son 4Ç)','%',1],['lr','Hasar/prim (son 4Ç)','%',1],['er','Gider oranı (son 4Ç)','%',1],['ret','Prim tutma oranı (son 4Ç)','%',1],['eqr','Özkaynak / aktif','%',1]]:BANK(c)?[['pddd','PD/DD','x',2],['fk','F/K (son 4Ç)','x',1],['roe','Özkaynak kârlılığı (son 4Ç)','%',1],['nim','Net faiz geliri / aktif (son 4Ç)','%',2],['ldr','Kredi / mevduat','%',1],['cir','Gider / gelir (YB)','%',1],['cor','Risk maliyeti (son 4Ç)','%',2],['eqr','Özkaynak / aktif','%',1]]:[['pddd','PD/DD','x',2],['fk','F/K (son 4Ç)','x',1],['gm','Brüt marj (YB)','%',1],['om','Faaliyet marjı (YB)','%',1],['nm','Net marj (YB)','%',1],['eqr','Özkaynak / varlık','%',1]]).concat([fdtDef]);
  const secVar=sigPeers(c).length>=3;
  return `<div class="panel s7"><div class="ph"><h2>Oranlar</h2><span class="sub">${PUB?'Boş kalan dönemin nedeni altta yazar.':'Turuncu nokta: bu sürümde raporlanan kalemlerden hesaplanan değer. Boş kalan dönemin nedeni üzerine gelince yazar.'}</span></div><div class="smalls">${defs.map(([k,l,u,d])=>{
    const vs=R.map(r=>ratV(c,r,k));const li=vs.map((v,i)=>v!=null?i:-1).filter(i=>i>=0).at(-1);const last=li!=null?R[li]:null;const lv=li!=null?vs[li]:null;
    const dy0=Math.min(...(c.div||[]).map(d=>d.y).filter(Boolean));const na=R.filter((r,i)=>vs[i]==null).map(r=>k==='fdt'?(r.na_mkt||(isFinite(dy0)&&+r.p.slice(0,4)-(r.p.slice(5,7)==='12'?0:1)<dy0?`temettü verisi ${dy0} öncesinde yok`:'son tam yılda temettü yok')):r.na_margin&&['gm','om','nm'].includes(k)?r.na_margin:k==='fk'?(r.na_fk||r.na_mkt):(r.na_mkt||'')).filter(Boolean);
    const reason=na.length?[...new Set(na)].slice(0,2).join(' · '):'';
    const S=secVar?R.map(r=>ratSec(c,k,r.p)):[];const ref=S.length&&S.some(Boolean)?S.map(o=>o?o.m:null):null;const sl=last?S[li]:null;
    const sat=sl?`<div class="note" style="margin:0 0 2px">Sektör medyanı ${nf(sl.m,d)}${u==='x'?'x':'%'} · ${sl.n} şirket</div>`:'';
    return `<div class="small"><h4>${l}</h4><div class="v">${last?nf(lv,d)+(u==='x'?'x':'%'):'—'}</div>${sat}${spark(vs,{w:200,h:56,dots:R.map(r=>!PUB&&r.calc?.[k]?'var(--p-calc)':null),labels:R.map(r=>QL(r.p)),unit:u,ref})}<div class="note" style="margin:0">${last?QL(last.p):''}${reason?' · Boş dönem: '+esc(reason)+' ('+na.length+')':''}</div></div>`}).join('')}</div>
  <p class="note">${secVar?`Kesikli çizgi: Sonar'daki ${esc(c.grp||'')} grubundan aynı türde şirketlerin o çeyrekteki medyanı (Sonar hesabı; şirketlerin KAP raporlarından, en az 3 şirket). `:`Sektör kıyası yok: Sonar'da bu gruptan aynı türde 3'ten az şirket var. `}${fin?'Piyasa değeri / temettü = piyasa değeri ÷ ':'Firma değeri / temettü = (piyasa değeri + net borç) ÷ '}son tam ödeme yılında ödenen brüt temettü (Aralık çeyreğinde o yıl, diğer çeyreklerde bir önceki yıl; Sonar hesabı). Değer, ${fin?'piyasa':'firma'} değerinin yıllık temettünün kaç katı olduğunu gösterir.</p></div>`;
}
function divRefPrice(c,d){
  if(d.ref)return d.ref;
  const R=(c.rat||[]).find(r=>r.p===`${d.y-1}-12`);if(R?.price?.close!=null){const Z=(c.rat||[]).filter(r=>r.mcap&&r.price?.close).at(-1);const sh=Z?Z.mcap/Z.price.close:null;const adj=sh&&R.mcap?Math.round(R.mcap/sh*100)/100:R.price.close;
    return {v:adj,date:R.price.date,src:(PUB?'Dönem sonu kapanış':'Dönem sonu kapanış (SmartRadar fiyat serisi)')+(Math.abs(adj-R.price.close)>0.005*R.price.close?`; bedelsiz ve bölünmeye göre düzeltildi (kapanış ${nf(R.price.close,2)} TL)`:'')}}
  if(d.gy)return {v:Math.round(d.g/d.gy*10000)/100,date:`${d.y-1}-12-31`,src:'Brüt temettü / brüt verimden (aynı kapanış)'};
  return null}
function divPriceChart(el,c){
  const D=c.div||[];const rows=D.map(d=>({d,pr:divRefPrice(c,d)}));const T=c.divT,NS=rows.length+(T?1:0);
  const one=state.divAx!=='iki';const W=Math.max(320,el.clientWidth||520),H=210,ml=46,mr=one?12:50,mt=18,mb=26;
  const gv=rows.map(r=>(r.d.g||0)+(r.d.prop?r.d.prop.g:0)).concat(T?[T.hi]:[]),pv=rows.map(r=>r.pr?.v).filter(v=>v!=null);
  let tl=niceTicks(0,Math.max(...gv,0.0001),4),tr=niceTicks(0,Math.max(...pv,1),4);if(one){tl=tr=niceTicks(0,Math.max(...gv,...pv,1),4)}const L1=tl[tl.length-1],R1=tr[tr.length-1];
  const yl=v=>mt+(L1-v)/L1*(H-mt-mb),yr=v=>mt+(R1-v)/R1*(H-mt-mb);const bw=(W-ml-mr)/NS;const cx=i=>ml+i*bw+bw/2;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Temettü ve referans fiyat"><defs><pattern id="divtah" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="#d58a20" fill-opacity=".12"/><line x1="0" y1="0" x2="0" y2="5" stroke="#d58a20" stroke-width="1.6" stroke-opacity=".7"/></pattern><pattern id="divprop" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--co-ui)" fill-opacity=".18"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--co-ui)" stroke-width="2" stroke-opacity=".6"/></pattern></defs>`;
  tl.forEach((t,i)=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${yl(t)}" y2="${yl(t)}"/><g class="axis"><text x="${ml-6}" y="${yl(t)+4}" text-anchor="end">${nf(t,2)}</text>${one?'':`<text x="${W-mr+6}" y="${yl(t)+4}" style="fill:var(--accent)">${nf(R1*t/L1,R1*t/L1<10?1:0)}</text>`}</g>`});
  rows.forEach((r,i)=>{const d=r.d;if(d.g>0){const y=yl(d.g);s+=`<rect x="${cx(i)-bw*.3}" y="${y}" width="${bw*.6}" height="${H-mb-y}" rx="2" fill="var(--co-ui)" ${d.part?'fill-opacity=".55"':''}/>`;if(d.prop){const y2=yl(d.g+d.prop.g);s+=`<rect x="${cx(i)-bw*.3}" y="${y2}" width="${bw*.6}" height="${y-y2}" rx="2" fill="url(#divprop)" stroke="var(--co-ui)" stroke-dasharray="3 2"/>`}if(one)s+=`<text x="${cx(i)}" y="${Math.min(d.prop?yl(d.g+d.prop.g):y,H-mb-2)-4}" text-anchor="middle" style="font:600 10px var(--f-mono);fill:var(--fg)">${nf(d.g+(d.prop?d.prop.g:0),2)}${d.prop?'*':''}</text>`}else{s+=`<text x="${cx(i)}" y="${H-mb-6}" text-anchor="middle" style="font:600 10px var(--f-mono);fill:var(--muted)">${d.label==='Halka arz öncesi'?'arz öncesi':'0'}</text>`}
    s+=`<g class="axis"><text x="${cx(i)}" y="${H-6}" text-anchor="middle">${d.y}</text></g>`});
  if(T&&T.k==='zarar'){const i=rows.length;s+=`<line x1="${cx(i)-bw*.3}" x2="${cx(i)+bw*.3}" y1="${H-mb-.5}" y2="${H-mb-.5}" stroke="#d58a20" stroke-width="2" stroke-dasharray="4 3"/><text x="${cx(i)}" y="${H-mb-6}" text-anchor="middle" style="font:600 10px var(--f-mono);fill:#d58a20">0</text><g class="axis"><text x="${cx(i)}" y="${H-6}" text-anchor="middle" style="fill:#d58a20">${T.y} T</text></g>`}
  else if(T){const i=rows.length,y=yl(T.g),yh=yl(T.hi),ylo=yl(T.lo);s+=`<rect x="${cx(i)-bw*.3}" y="${y}" width="${bw*.6}" height="${H-mb-y}" rx="2" fill="url(#divtah)" stroke="#d58a20" stroke-dasharray="4 3"/><line x1="${cx(i)}" x2="${cx(i)}" y1="${yh}" y2="${ylo}" stroke="#d58a20" stroke-width="1.5"/><line x1="${cx(i)-bw*.12}" x2="${cx(i)+bw*.12}" y1="${yh}" y2="${yh}" stroke="#d58a20" stroke-width="1.5"/><line x1="${cx(i)-bw*.12}" x2="${cx(i)+bw*.12}" y1="${ylo}" y2="${ylo}" stroke="#d58a20" stroke-width="1.5"/>`;
    if(one)s+=`<text x="${cx(i)}" y="${Math.min(yh,y)-5}" text-anchor="middle" style="font:600 10px var(--f-mono);fill:#d58a20">~${nf(T.g,2)}</text>`;s+=`<g class="axis"><text x="${cx(i)}" y="${H-6}" text-anchor="middle" style="fill:#d58a20">${T.y} T</text></g>`}
  let path='',on=false;rows.forEach((r,i)=>{if(!r.pr){on=false;return}const y=mt+(R1-r.pr.v)/R1*(H-mt-mb);path+=(on?'L':'M')+cx(i)+' '+y;on=true});
  s+=`<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2"/>`;rows.forEach((r,i)=>{if(r.pr)s+=`<circle cx="${cx(i)}" cy="${mt+(R1-r.pr.v)/R1*(H-mt-mb)}" r="3.5" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/>`});
  el.innerHTML=s+'</svg>';document.querySelectorAll('[data-dax]').forEach(b=>{b.setAttribute('aria-pressed',(b.dataset.dax==='iki')===!one);b.onclick=()=>{state.divAx=b.dataset.dax;divPriceChart(el,c)}});const svg=el.querySelector('svg');
  svg.addEventListener('mousemove',e=>{const r0=svg.getBoundingClientRect();const i=Math.floor((svgVX(svg,e.clientX,W)-ml)/bw);if(T&&i===rows.length){showTip(e,divTTip(T));return}const r=rows[i];if(!r){hideTip();return}const d=r.d;
    showTip(e,`<div class="eyebrow">${d.y} ödemeleri${d.part?' · kısmi yıl':''}</div><div>Brüt temettü: <b>${nf(d.g,3)} TL</b> · net ${nf(d.n,3)} TL</div><div>Referans fiyat: <b>${r.pr?nf(r.pr.v,2)+' TL':'—'}</b>${r.pr?` <span style="color:var(--muted)">(${esc(r.pr.date)} kapanış)</span>`:''}</div><div>Brüt verim: <b>${d.gy!=null?nf(d.gy,2)+'%':r.pr&&d.g>0?nf(d.g/r.pr.v*100,2)+'%':'—'}</b></div>${d.label?`<div class="note" style="margin-top:4px">${esc(d.label)}: ${esc(d.note)}</div>`:''}${d.prop?`<div style="margin-top:4px">Öneri (GK onayı bekliyor): <b>${nf(d.prop.g,3)} TL</b> brüt · toplam ${nf(d.g+d.prop.g,2)} TL</div>`:''}${!r.pr?`<div class="note" style="margin-top:4px">${d.label==='Halka arz öncesi'?'Halka arz öncesi; borsa fiyatı yok.':'Önceki yıl sonu kapanışı veri setinde yok (seri 2021 başında başlıyor).'}</div>`:''}`)});
  svg.addEventListener('mouseleave',hideTip);
}
function divTTip(T){
  if(T.k==='zarar')return `<div class="eyebrow">${T.y} ödemeleri · Sonar tahmini</div><div>Brüt temettü: <b>beklenmiyor (0)</b></div><div>2026 tahmini net kâr: <b>${fmtM(T.np)} TL</b> <span style="color:var(--muted)">(${esc(T.meth)})</span> → zarar</div><div class="note" style="margin-top:4px">Kâr dağıtımı yasal (VUK) kâra göre yapılır; yasal kayıtlarda kâr ya da dağıtılabilir yedek varsa ödeme yine de olabilir.${T.hist?' Geçmiş dağıtım oranları: '+esc(T.hist):''}</div>`;
  if(T.k==='son')return `<div class="eyebrow">${T.y} ödemeleri · Sonar tahmini</div><div>Brüt temettü (baz): <b>~${nf(T.g,2)} TL</b> · aralık ${nf(T.lo,2)}–${nf(T.hi,2)} TL</div><div>Esas: son ödenen brüt temettü (önceki yıl kârı olmadığı ya da zarar olduğu için dağıtım oranı hesaplanamadı); karşılık gelen dağıtım oranı ~%${nf(T.po[1],0)}</div><div>2026 tahmini net kâr: <b>${fmtM(T.np)} TL</b> <span style="color:var(--muted)">(${esc(T.meth)})</span></div><div>Baz verim: <b>${nf(T.gy,2)}%</b> <span style="color:var(--muted)">(${esc(T.pxd)} kapanışı ${nf(T.px,2)} TL)</span></div>`;
  return `<div class="eyebrow">${T.y} ödemeleri · Sonar tahmini</div><div>Brüt temettü (baz): <b>~${nf(T.g,2)} TL</b> · aralık ${nf(T.lo,2)}–${nf(T.hi,2)} TL</div>${T.gyo?`<div style="max-width:340px;white-space:normal">${esc(T.gyo)}</div>`:`<div>Dağıtım oranı varsayımı: %${nf(T.po[1],0)} (düşük %${nf(T.po[0],0)}, yüksek %${nf(T.po[2],0)})</div>`}<div>2026 tahmini net kâr: <b>${fmtM(T.np)} TL</b> <span style="color:var(--muted)">(${esc(T.meth)})</span></div><div>Baz verim: <b>${nf(T.gy,2)}%</b> <span style="color:var(--muted)">(${esc(T.pxd)} kapanışı ${nf(T.px,2)} TL)</span></div><div class="note" style="margin-top:4px">Geçmiş dağıtım oranları: ${esc(T.hist)}</div>`}
const DIVT_NOTE='Tahmin (Sonar hesabı, yatırım tavsiyesi değildir): 2026 kârından 2027\'de ödenebilecek brüt temettü. 2026 net kâr tahmini = açıklanan 2026 dönemi ana ortaklık net kârı + 2025\'in kalan aylarının kârı. Dağıtım oranı: 2024–2026\'da ödenen temettülerin bir önceki yıl ana ortaklık net kârına oranı; baz = medyan, aralık = en düşük ve en yüksek (en çok %150). Kâr dağıtımı yasal (VUK) kâra, geçmiş yıl zararlarına, şirketin politikasına ve genel kurul kararına bağlıdır; bunlar hesaba katılmadı.';
function divHTML(c){
  const D=c.div||[];if(!D.length)return '';const T=c.divT;
  return `<div class="panel s5"><div class="ph"><h2>Temettü</h2><span class="sub">Ödeme yılına göre brüt pay başı tutar (sütun) ve verime esas fiyat: bir önceki yılın son işlem günü kapanışı (çizgi). İkisi de bölünme ve bedelsize göre düzeltilmiş TL/pay.</span><div class="legend" style="margin-top:6px"><span><i class="sw" style="background:var(--co-ui)"></i>Brüt temettü</span><span><i class="sw" style="background:var(--accent);height:3px"></i>Referans fiyat</span>${T?'<span><i class="sw" style="border:1px dashed #d58a20;background:rgba(213,138,32,.18)"></i>Tahmin (2027)</span>':''}<span class="controls" style="margin-left:auto"><button class="chip" data-dax="tek">Tek eksen</button><button class="chip" data-dax="iki">İki eksen</button></span></div></div><div class="chart" id="divchart"></div>
  <div class="tw"><table class="t"><thead><tr><th>Yıl</th><th>Brüt</th><th>Net</th><th>Brüt verim</th><th>Durum</th></tr></thead><tbody>${T?(T.k==='zarar'?`<tr><td>${T.y} <span class="eyebrow" style="color:#d58a20">tahmin</span></td><td>0</td><td>0</td><td>—</td><td style="font-family:var(--f-body);text-align:left"><span class="badge" style="color:#d58a20" title="${esc(DIVT_NOTE)}">Sonar tahmini · 2026 tahmini zarar</span></td></tr>`:`<tr><td>${T.y} <span class="eyebrow" style="color:#d58a20">tahmin</span></td><td>~${nf(T.g,2)}</td><td>~${nf(T.g*(T.gyo?1:.85),2)}</td><td>~${pct(T.gy,2)}</td><td style="font-family:var(--f-body);text-align:left"><span class="badge" style="color:#d58a20" title="${esc(DIVT_NOTE)}">Sonar tahmini · ${T.k==='son'?'son ödeme esaslı':''}${T.lo!==T.hi?(T.k==='son'?' · ':'')+nf(T.lo,2)+'–'+nf(T.hi,2):''}</span></td></tr>`):''}${D.slice().reverse().map(d=>(d.prop?`<tr class="prop"><td>${d.y} <span class="eyebrow">öneri</span></td><td>${nf(d.prop.g,3)}</td><td>${nf(d.prop.n,3)}</td><td>${pct(d.prop.gy,2)}</td><td style="font-family:var(--f-body);text-align:left"><span class="badge" style="color:#d58a20" title="${esc(d.prop.note)}">${esc(d.prop.badge||'Öneri')}</span> <a href="${esc(d.prop.src[0])}" target="_blank" rel="noopener">↗</a></td></tr>`:'')+`<tr><td>${d.y}${d.part?' <span class="eyebrow">kısmi</span>':''}</td><td>${nf(d.g,3)}</td><td>${nf(d.n,3)}</td><td>${d.gy==null?'—':pct(d.gy,2)}</td><td style="font-family:var(--f-body);text-align:left">${d.label?`<span class="badge" style="color:var(--p-kap)" title="${esc(d.note)}">${esc(d.label)}</span>`:'<span class="badge" style="color:var(--muted)">Ödendi</span>'}${d.src?.[0]?` <a href="${esc(d.src[0])}" target="_blank" rel="noopener">↗</a>`:''}</td></tr>`).join('')}</tbody></table></div>
  ${T?`<p class="note">${esc(DIVT_NOTE)} ${T.k==='zarar'?`Bu şirkette 2026 net kâr tahmini zarar (${fmtM(T.np)} TL) olduğu için tahmin 0; yasal (VUK) kâr ya da dağıtılabilir yedeklerden ödeme yine de yapılabilir.`:T.k==='son'?'Bu şirkette önceki yıl kârı olmadığı ya da zarar olduğu için dağıtım oranı hesaplanamadı; tahmin son ödenen brüt temettüye dayanıyor.':''} ${T.k==='zarar'?'':`Baz verim ${esc(T.pxd)} kapanışıyla.`}${T.gyo?' '+esc(T.gyo):''}</p>`:''}${D.filter(d=>d.label).map(d=>`<p class="note">${d.y}: ${esc(d.note)}</p>`).join('')}${D.filter(d=>d.prop).map(d=>`<p class="note">${d.y} öneri: ${esc(d.prop.note)}${d.prop.news?` <a href="#haber-${c.t.toLowerCase()}-${d.prop.news}" data-go="HABER-${c.t}-${d.prop.news}">Haber özeti →</a>`:''}</p>`).join('')}${divFdHTML(c)}</div>`;
}
/* firma değeri / temettü: (piyasa değeri + net borç) / yılda ödenen toplam nakit temettü. Finansal şirketlerde net borç tanımsız → piyasa değeri / temettü */
function divFdData(c){const D=(c.div||[]).filter(d=>d.g>0);if(!D.length)return null;const R=(c.rat&&c.rat.length?c.rat:(c.val||[]).map(v=>({p:v.p,mcap:v.mcap,price:v.price!=null?{close:v.price}:null})));
  const fin=BANK(c)||NL(c)||INS(c)||c.grp==='Aracı kurum'||c.grp==='Holding';const Z=R.filter(r=>r.mcap&&r.price?.close).at(-1);if(!Z)return null;const sh=Z.mcap/Z.price.close;
  const fdOf=r=>!r||r.mcap==null?null:fin?r.mcap:(r.nd==null?null:r.mcap+r.nd);
  const rows=D.map(d=>{const r=R.find(x=>x.p===`${d.y-1}-12`);const fd=fdOf(r),tt=d.g*sh;return {y:d.y,part:d.part,fd,tt,x:fd!=null&&tt>0?fd/tt:null}}).filter(r=>r.x!=null);
  const ZF=[...R].reverse().find(r=>fdOf(r)!=null);const L=D.at(-1);const fdn=fdOf(ZF);
  const lg=L.g+(L.prop?L.prop.g:0);const cur=fdn!=null?{p:ZF.p,fd:fdn,y:L.y,part:L.part,prop:!!L.prop,tt:lg*sh,x:fdn/(lg*sh)}:null;
  const T=c.divT&&c.divT.k!=='zarar'&&c.divT.g>0&&fdn!=null?{y:c.divT.y,tt:c.divT.g*sh,x:fdn/(c.divT.g*sh)}:null;
  if(!rows.length&&!cur)return null;return {fin,rows,cur,T}}
function divFdHTML(c){const F=divFdData(c);if(!F)return '';const lb=F.fin?'Piyasa değeri / temettü':'Firma değeri / temettü',k=v=>nf(v,1)+'x';
  const tile=(h,v,s)=>`<div class="small"><h4>${h}</h4><div class="v">${v}</div><div class="note" style="margin:0">${s}</div></div>`;
  return `<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px"><h3 style="margin:0 0 4px;font-size:15px">${lb}</h3><p class="note" style="margin:0 0 8px">${F.fin?'Piyasa değeri':'Firma değeri (piyasa değeri + net borç)'}, bir yılda ödenen toplam nakit temettünün kaç katı. Düşük değer, şirket değerine göre daha yüksek nakit dağıtımı demek; tek başına bir değerleme yargısı değildir.${F.fin?' Banka, sigorta, aracı kurum ve holdinglerde net borç anlamlı ya da hesaplanmış olmadığı için piyasa değeri kullanılır.':''}</p>
  <div class="smalls">${F.cur?tile('Güncel',k(F.cur.x),`${QL(F.cur.p)} ${F.fin?'piyasa':'firma'} değeri ${fmtM(F.cur.fd)} TL / ${F.cur.y}${F.cur.part?' (kısmi yıl)':''} temettüsü${F.cur.prop?' (bekleyen öneri dahil)':''} ${fmtM(F.cur.tt)} TL`):''}${F.T?tile(F.T.y+' tahmini',k(F.T.x),`Aynı değer / Sonar temettü tahmini ~${fmtM(F.T.tt)} TL`):''}</div>
  ${F.rows.length?`<div class="tw"><table class="t"><thead><tr><th>Ödeme yılı</th><th>${F.fin?'Piyasa':'Firma'} değeri · önceki yıl sonu</th><th>Toplam temettü</th><th>${F.fin?'PD':'FD'}/Temettü</th></tr></thead><tbody>${F.rows.slice().reverse().map(r=>`<tr><td>${r.y}${r.part?' <span class="eyebrow">kısmi</span>':''}</td><td>${fmtM(r.fd)}</td><td>${fmtM(r.tt)}</td><td>${k(r.x)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <p class="note">Toplam temettü = brüt pay başı temettü × güncel pay sayısı (pay başı tutarlar bölünme ve bedelsize göre düzeltilmiş). Sonar hesabı.</p></div>`}
/* ürün/bölüm bazında birikimli FAVÖK marjı: aynı rapordaki yılbaşından birikimli bölüm FAVÖK'ü / bölüm geliri */
function segMarginData(c){const M=c.mix||[];const E=M.filter(m=>m.meas==='adjusted_segment_ebitda'&&m.k==='y'),Rv=M.filter(m=>m.meas==='revenue'&&m.k==='y');
  const rows=E.map(e=>{const r=Rv.find(x=>x.p===e.p);if(!r)return null;const g={};let te=0,tr=0;Object.keys(e.g).forEach(k=>{if(r.g[k]>0){g[k]=e.g[k]/r.g[k]*100;te+=e.g[k];tr+=r.g[k]}});if(tr)g['Toplam']=te/tr*100;return {p:e.p,g,e,r}}).filter(Boolean).sort((a,b)=>a.p<b.p?-1:1);
  return rows.length>=2?rows:null}
function segMarginHTML(c){if(!segMarginData(c))return '';
  return `<div class="panel s12" id="segmpanel"><div class="ph"><h2>Ürün bazında FAVÖK marjı · yılbaşından birikimli</h2><span class="sub">Her dönemde, aynı raporun yılbaşından birikimli bölüm FAVÖK'ü / bölüm geliri. Ç1 tek çeyrek, Ç2 6 aylık, Ç3 9 aylık, Ç4 yıllıktır.</span></div><div class="chart" id="segmchart"></div><div class="legend" id="segmleg"></div><p class="note" id="segmnote"></p></div>`}
function renderSegMargin(c){const rows=segMarginData(c);if(!rows||!$('#segmchart'))return;
  const names=[...new Set(rows.flatMap(r=>Object.keys(r.g)))].sort((a,b)=>(a==='Toplam')-(b==='Toplam'));const pal=['var(--co-ui)','#d58a20','#7a67bd','#4c9d78','#bf647f','#5aa0c8'];
  const col=(n,i)=>n==='Toplam'?'var(--muted)':pal[i%pal.length];
  lineChart($('#segmchart'),names.map((n,i)=>({name:n,color:col(n,i),v:rows.map(r=>r.g[n]??null)})),{labels:rows.map(r=>QS(r.p)),fmt:v=>'%'+nf(v,1),height:220,ps:rows.map(r=>r.p)});
  $('#segmleg').innerHTML=names.map((n,i)=>`<span><i class="sw" style="background:${col(n,i)}"></i>${esc(n)}</span>`).join('');
  const L=rows[rows.length-1],P=rows.find(r=>r.p===String(+L.p.slice(0,4)-1)+L.p.slice(4));
  $('#segmnote').innerHTML=`${esc(QL(L.p))} birikimli: `+names.map(n=>{const v=L.g[n];if(v==null)return '';const d=P&&P.g[n]!=null?v-P.g[n]:null;return `${esc(n)} %${nf(v,1)}${d!=null?` (<span class="${d>=0?'up':'down'}">${d>=0?'+':'−'}${nf(Math.abs(d),1)} puan</span> geçen yılın aynı dönemine göre)`:''}`}).filter(Boolean).join(' · ')+`. Bölüm FAVÖK'ü şirketin bölüm raporlamasındaki düzeltilmiş tutardır. Son dönem kaynağı: ${srcLink(L.e)}`}
function ndHTML(c){const R=(c.rat||[]).filter(r=>r.nd!=null);if(R.length<2)return '';
  return `<div class="panel s12" id="ndpanel"><div class="ph"><h2>Net borç / FAVÖK</h2><div class="controls"><span role="group" aria-label="Görünüm"><button class="chip" data-nd="oran">Oran</button><button class="chip" data-nd="tutar">Net borç ve FAVÖK</button></span></div><span class="sub">Net borç: dönem sonu finansal borçlar (kiralama dahil) − nakit ve nakit benzerleri. FAVÖK: esas faaliyet kârı + amortisman ve itfa, son 4 çeyrek. Kaynak: KAP finansal raporları (XBRL).</span></div><div class="chart" id="ndchart"></div><div class="legend" id="ndleg"></div><p class="note" id="ndnote"></p></div>`}
function renderND(c){if(!$('#ndchart'))return;const R=(c.rat||[]).filter(r=>r.nd!=null),mode=state.ndMode||'oran';
  document.querySelectorAll('[data-nd]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.nd===mode);b.onclick=()=>{state.ndMode=b.dataset.nd;renderND(c)}});
  const lab=R.map(r=>QS(r.p));
  if(mode==='oran'){lineChart($('#ndchart'),[{name:'Net borç / FAVÖK',color:'var(--co-ui)',v:R.map(r=>r.ndfavok??null)}],{labels:lab,fmt:v=>nf(v,2)+'x',height:220,ps:R.map(r=>r.p)});$('#ndleg').innerHTML=''}
  else{lineChart($('#ndchart'),[{name:'Net borç',color:'var(--co-ui)',v:R.map(r=>r.nd)},{name:'FAVÖK · son 4 çeyrek',color:'#d58a20',v:R.map(r=>r.favok4??null)}],{labels:lab,fmt:v=>fmtM(v)+' TL',height:220,ps:R.map(r=>r.p)});
    $('#ndleg').innerHTML=`<span><i class="sw" style="background:var(--co-ui)"></i>Net borç</span><span><i class="sw" style="background:#d58a20"></i>FAVÖK · son 4 çeyrek</span>`}
  const L=R[R.length-1],P=R.find(r=>r.p===String(+L.p.slice(0,4)-1)+L.p.slice(4)),u=c.fin?.assets?.[L.p]?.u;
  const d=P&&P.ndfavok!=null&&L.ndfavok!=null?L.ndfavok-P.ndfavok:null;
  $('#ndnote').innerHTML=`${esc(QL(L.p))}: finansal borç ${fmtM(L.debt)} TL, nakit ${fmtM(L.cashx)} TL, ${L.nd<0?`net nakit <b>${fmtM(-L.nd)} TL</b>`:`net borç <b>${fmtM(L.nd)} TL</b>`}; son 4 çeyrek FAVÖK ${fmtM(L.favok4)} TL; oran <b>${L.ndfavok!=null?nf(L.ndfavok,2)+'x':'—'}</b>${d!=null?` (geçen yılın aynı dönemi ${nf(P.ndfavok,2)}x; <span class="${d<=0?'up':'down'}">${d>=0?'+':'−'}${nf(Math.abs(d),2)}x</span>)`:''}. Ara dönemlerde son 4 çeyrek FAVÖK, önceki yılın yıllık tutarı TÜFE ile raporun fiyat esasına taşınarak hesaplanır (yaklaşık). Bu FAVÖK, şirketin bölüm raporlamasındaki düzeltilmiş FAVÖK'ten farklı olabilir.${L.nd<0?' Eksi oran net nakit pozisyonunu gösterir.':''}${c.ndNote?' '+esc(c.ndNote):''}${u?` Son dönem kaynağı: <a href="${esc(u)}" target="_blank" rel="noopener">KAP ↗</a>`:''}`}
function mixHTML(c){
  if(!c.mix?.length&&!c.lines)return '';
  return `<div class="panel ${new Set((c.kpi||[]).map(k=>k.m)).size>6?'s12':'s7'}" id="mixpanel"><div class="ph"><h2>Gelir ve kâr kırılımı</h2><div class="controls"><span role="group" aria-label="Kırılım türü"><button class="chip" data-mixc="g">Gelir</button><button class="chip" data-mixc="k">${(c.mixK||[]).includes('opex')?'Kâr ve gider':'Kâr'}</button></span><span role="group" id="mixkg" aria-label="Dönem esası" style="display:none"><button class="chip" data-mixk="q">Tek çeyrek</button><button class="chip" data-mixk="y">Birikimli</button></span><select id="mixsel" aria-label="Kırılım ölçüsü"></select></div></div><div class="chart" id="mixchart"></div><div class="legend" id="mixleg"></div><p class="note" id="mixnote"></p></div>`;
}
const SRCN={'tupras.com.tr':'Tüpraş','asset.aksa.com':'Aksa','aksa.com':'Aksa','fordotosan.com.tr':'Ford Otosan','avrupakentgyo.com':'Avrupakent GYO','isyatirim.com.tr':'İş Yatırım','odmd.org.tr':'ODMD','turkcimento.org.tr':'TÜRKÇİMENTO','thbb.org':'THBB','tofas.com.tr':'Tofaş','turktraktor.com.tr':'TürkTraktör','investor.turkishairlines.com':'THY yatırımcı ilişkileri','pegasusinvestorrelations.com':'Pegasus yatırımcı ilişkileri'};
function srcName(u){if(!u)return '';const m=String(u).match(/kap\.org\.tr\/tr\/(?:Bildirim|api\/BildirimPdf)\/(\d+)/);if(m)return 'KAP '+m[1];try{const h=new URL(u).hostname.replace(/^www\./,'');return SRCN[h]||h}catch(e){return String(u)}}
function srcOf(o){if(!o)return null;const u=o.pgsrc||(Array.isArray(o.src)?o.src[0]:o.src);return u?{u,pg:o.pg}:null}
function srcTxt(o){const s=srcOf(o);return s?`Kaynak: ${srcName(s.u)}${s.pg?' · Sayfa '+s.pg:''}`:''}
function srcLink(o){const s=srcOf(o);if(!s)return '';const href=s.u+(s.pg&&/\.pdf($|\?)/i.test(s.u)?'#page='+s.pg:'');return `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(srcName(s.u))}${s.pg?' · Sayfa '+s.pg:''} ↗</a>`}
function srcTip(o){const t=srcTxt(o);return t?`<div class="note" style="margin-top:4px;color:var(--muted)">${esc(t)}</div>`:''}
const MIXL={revenue:'Gelir (satış kırılımı)',segment_revenue:'Bölüm geliri',operating_revenue:'Faaliyet gelirleri',operating_revenue_detail:'Faaliyet gelirleri · detay',rent:'Kira kırılımı · gayrimenkul bazında',calc_gelir:'Prim ve yatırım geliri',adjusted_segment_ebitda:'Bölüm FVAÖK',segment_gross_profit:'Bölüm brüt kârı',segment_operating_profit:'Bölüm faaliyet kârı',segment_net_profit:'Bölüm net kârı',property_revaluation:'Değerleme farkı',calc_kar:'Brüt kârın dağılımı',calc_teknik:'Teknik kâr ve yatırım geliri'};
function renderLines(c,key){const L=c.lines[key];const AY=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"],AYL=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];const LS=p=>L.freq==="m"?AY[+p.slice(5,7)-1]+" '"+p.slice(2,4):QS(p),LL=p=>L.freq==="m"?AYL[+p.slice(5,7)-1]+" "+p.slice(0,4):QL(p);const O=L.data;const names=[...new Set(O.flatMap(o=>Object.keys(o.g)))];const ps=[...new Set(O.map(o=>o.p))].sort();const pal=['var(--co-ui)','#d58a20','#7a67bd','#4c9d78','#bf647f','#5aa0c8','#a3a948','#8d6e63','#3fb8af','#e07b39'];
  const fm=L.unit==='%'?(v=>'%'+nf(v,1)):L.unit==='$/v'?(v=>nf(v,1)+' $/v'):L.unit&&L.unit!=='TRY'?(v=>nf(v,L.dec??1)+' '+L.unit):(v=>fmtM(v)+' TL');
  if(L.style==='bars'){const el=$('#mixchart');const W=Math.max(320,el.clientWidth||700),H=240,ml=46,mb=26,mt=10;const bw=(W-ml)/ps.length;
    const sums=ps.map(p=>{const g=O.find(o=>o.p===p).g;let u=0,d=0;Object.values(g).forEach(v=>v>0?u+=v:d+=v);return [u,d]});const tk=niceTicks(Math.min(0,...sums.map(x=>x[1])),Math.max(...sums.map(x=>x[0])),5);const t0=tk[0],t1=tk[tk.length-1];const y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb);
    let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L.label)}">`;tk.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-6}" y="${y(t)+4}" text-anchor="end">${nf(t,0)}</text></g>`});
    const FM=L.freq==='m',QV=qvaried(ps,FM),one=names.length===1;if(QV)s+=qbands(ps,FM,i=>ml+i*bw,bw,mt,H-mt-mb);
    s+=`<line x1="${ml}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)"/>`;
    ps.forEach((p,i)=>{const g=O.find(o=>o.p===p).g;let u=0,d=0;const x=ml+i*bw+bw*.14,w=bw*.72;const pk=QV&&qkey(p,FM)?` data-pk="${qkey(p,FM)}"${one?' class="qb"':''}`:'';names.forEach((n,ni)=>{const v=g[n];if(v==null)return;const col=pal[ni%pal.length];if(v>=0){s+=`<rect${pk} x="${x}" y="${y(u+v)}" width="${w}" height="${Math.max(.5,y(u)-y(u+v))}" fill="${col}"/>`;u+=v}else{s+=`<rect${pk} x="${x}" y="${y(d)}" width="${w}" height="${Math.max(.5,y(d+v)-y(d))}" fill="${col}" fill-opacity=".8"/>`;d+=v}});
      s+=`<g class="axis"><text x="${x+w/2}" y="${H-6}" text-anchor="middle">${i%Math.ceil(ps.length/(W<560?5:10))===0||i===ps.length-1?LS(p):''}</text></g>`});
    el.innerHTML=s+'</svg>';const svg=el.querySelector('svg');svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();const i=Math.floor((svgVX(svg,e.clientX,W)-ml)/bw);const p=ps[i];if(!p){hideTip();qhSet(svg,null);return}if(QV)qhSet(svg,qkey(p,FM));const oo=O.find(o=>o.p===p),g=oo.g;
      showTip(e,`<div class="eyebrow">${esc(LL(p))}</div><table style="border-collapse:collapse;font-size:12px;margin-top:4px">${names.filter(n=>g[n]!=null).map((n,ni)=>`<tr><td style="padding:2px 8px 2px 0"><span class="sw" style="background:${pal[names.indexOf(n)%pal.length]}"></span> ${esc(n)}</td><td style="text-align:right;font-family:var(--f-mono);color:${g[n]<0?'var(--down)':'var(--fg)'}">${esc(fm(g[n]))}</td></tr>`).join('')}</table>${srcTip(oo.src?oo:L)}`)});svg.addEventListener('mouseleave',()=>{hideTip();qhSet(svg,null)})}
  else lineChart($('#mixchart'),names.map((n,i)=>({name:n,color:pal[i%pal.length],v:ps.map(p=>O.find(o=>o.p===p)?.g[n]??null)})),{labels:ps.map(LS),fmt:fm,height:200,ps,freq:L.freq});
  $('#mixleg').innerHTML=names.map((g,gi)=>`<span><i class="sw" style="background:${pal[gi%pal.length]}"></i>${esc(g)}</span>`).join('');
  {const lo=[...O].reverse().find(o=>o.src)||L;$('#mixnote').innerHTML=esc(L.note||'')+(srcOf(lo)?` <span style="white-space:nowrap">Son dönem kaynağı: ${srcLink(lo)}</span>`:'')}}
/* kırılım panelinde gelir olmayan ölçüler (üretim payı, adet, hacim, yolcu…): başlık ve not; null → gelir/kâr ölçüsü */
const MIXT={product_yield:['Ürün verimleri (üretim payı)','Tüpraş ürün bazında gelir açıklamıyor. Oranlar, rafinerinin ürettiği toplam ürün içindeki payı gösterir (ton bazında). Kaynak: Tüpraş yatırımcı sunumu, ürün verimleri sayfası.'],
 product_units:['Satış adetleri (ürün payı)','Oranlar satış adedi payıdır, gelir payı değildir; ürünlerin birim fiyatları farklı olduğundan gelir dağılımı farklıdır.'],
 units_model:['Satış adetleri (model payı)','Oranlar satış adedi payıdır, gelir payı değildir; modellerin birim fiyatları farklıdır.'],units_seg:['Satış adetleri (segment payı)','Oranlar satış adedi payıdır, gelir payı değildir; segmentlerin birim fiyatları farklıdır.'],
 vol_cat:['Satış hacmi (kategori payı)','Ünite kasa bazında satış hacmi payıdır, gelir payı değildir.'],vol_country:['Satış hacmi (ülke)','Ünite kasa bazında satış hacmidir, gelir değildir.'],vol_seg:['Satış hacmi (Türkiye / uluslararası)','Ünite kasa bazında satış hacmidir, gelir değildir.'],
 cargo_cty:['Kargo tonajı (ülke)','Ton bazında operasyonel veridir, gelir değildir.'],flt_cty:['Hizmet verilen uçuşlar (ülke)','Uçuş sayısıdır, gelir değildir.'],flt_tr:['Hizmet verilen uçuşlar (dış hat / iç hat)','Uçuş sayısıdır, gelir değildir.'],
 pax_region:['Yolcu sayısı','Yolcu sayısıdır, gelir değildir.'],pax_airport:['Yolcu sayısı (havalimanı)','Yolcu sayısıdır, gelir değildir.'],ask_region:['Kapasite (AKK)','Arz edilen koltuk-km (kapasite) payıdır, gelir değildir.'],
 fo_ihr_fiyat:['İhracat · araç başı değer','Türkiye ihracatında araç başına ortalama değerdir ($); şirket geliri değildir.'],occ:['Doluluk oranı','Operasyonel göstergedir, gelir değildir.']};
const MIXPARA=new Set(['TRY','TL','mn TL','mn €','mn $','milyon $']);
function mixOlcu(c,key){if(!key)return null;if(MIXT[key])return {t:MIXT[key][0],n:MIXT[key][1]};const L=c.lines?.[key];
  const u=L?L.unit:(c.mix.find(m=>m.meas===key)||{}).u;if(!u||MIXPARA.has(u))return null;if(L&&L.cat==='k')return null;
  return u==='adet'?{t:'Satış ve üretim adetleri',n:'Adet bazında operasyonel veridir, gelir değildir.'}:{t:'Operasyonel göstergeler',n:`Bu grafik gelir değil, operasyonel veridir (birim: ${u}).`}}
function mixBaslik(c,OL){const h=$('#mixpanel .ph h2');if(h)h.textContent=OL?OL.t:'Gelir ve kâr kırılımı';const g=$('#mixpanel [aria-label="Kırılım türü"]');if(g)g.style.display=OL?'none':'';if(OL){const kg=$('#mixkg');if(kg)kg.style.display='none'}}
function mixNot(OL){if(!OL)return;const n=$('#mixnote');if(n&&!n.querySelector('.mixol'))n.insertAdjacentHTML('afterbegin',`<b class="mixol">${esc(OL.n)}</b> `)}
function renderMix(c){
  const sel=$('#mixsel');if(!sel)return;const have=new Set(c.mix.map(m=>m.meas));const LK=Object.keys(c.lines||{}).filter(k=>c.lines[k].cat!=='k'),LKK=Object.keys(c.lines||{}).filter(k=>c.lines[k].cat==='k');
  const ext=[...have].filter(m=>!MIXG.includes(m)&&!MIXK.includes(m)),mk=c.mixK||[];const cats={g:MIXG.filter(m=>have.has(m)).concat(ext.filter(m=>!mk.includes(m)),LK),k:MIXK.filter(m=>have.has(m)).concat(ext.filter(m=>mk.includes(m)),LKK)};
  cats.g.sort((a,b)=>(mixOlcu(c,a)?1:0)-(mixOlcu(c,b)?1:0));
  if(!state.mixc)state.mixc={};let cat=state.mixc[c.t]||(cats.g.length?'g':'k');if(!cats[cat].length)cat=cat==='g'?'k':'g';state.mixc[c.t]=cat;
  if(!cats[cat].includes(state.mix[c.t]))state.mix[c.t]=cats[cat][0];
  document.querySelectorAll('[data-mixc]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.mixc===cat);b.disabled=!cats[b.dataset.mixc].length;b.title=b.disabled&&b.dataset.mixc==='k'?'Şirket ürün veya bölüm bazında kâr açıklamıyor':'';b.onclick=()=>{state.mixc[c.t]=b.dataset.mixc;state.mix[c.t]=null;renderMix(c)}});
  sel.innerHTML=cats[cat].map(m=>`<option value="${m}">${esc(c.lines?.[m]?.label||c.mixL?.[m]||MIXL[m]||m)}</option>`).join('');sel.style.display=cats[cat].length>1?'':'none';
  sel.value=state.mix[c.t];sel.onchange=()=>{state.mix[c.t]=sel.value;renderMix(c)};const OL=mixOlcu(c,state.mix[c.t]);mixBaslik(c,OL);
  if(c.lines?.[state.mix[c.t]]){const kg0=$('#mixkg');if(kg0)kg0.style.display='none';renderLines(c,state.mix[c.t]);mixNot(OL);return}
  const rows=c.mix.filter(m=>m.meas===state.mix[c.t]).sort((a,b)=>a.p<b.p?-1:1);
  const KS=new Set(rows.map(r=>r.k)),both=KS.has('q')&&KS.has('y');if(!state.mixk)state.mixk={};const mkd=both?(state.mixk[c.t]||'q'):null;
  const kg=$('#mixkg');if(kg){kg.style.display=both?'':'none';kg.querySelectorAll('[data-mixk]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.mixk===mkd);b.onclick=()=>{state.mixk[c.t]=b.dataset.mixk;renderMix(c)}})}
  if(OL&&kg)kg.style.display='none';
  const byP={};rows.forEach(r=>{(byP[r.p]=byP[r.p]||[]).push(r)});
  if(mkd==='q'){const Y={};rows.filter(r=>r.k==='y').forEach(r=>Y[r.p]=r);Object.keys(Y).forEach(p=>{if(byP[p].some(r=>r.k==='q'))return;const m=+p.slice(5,7),pp=p.slice(0,4)+'-'+String(m-3).padStart(2,'0');
    if(m===3)byP[p].push({...Y[p],k:'q'});else if(Y[pp]){const g={};Object.keys(Y[p].g).forEach(n=>{if(Y[p].g[n]!=null&&Y[pp].g[n]!=null)g[n]=Y[p].g[n]-Y[pp].g[n]});byP[p].push({...Y[p],k:'q',g,der:1})}})}
  const okP=p=>!mkd||byP[p].some(r=>r.k===mkd)||(mkd==='y'&&p.endsWith('-03')&&byP[p].some(r=>r.k==='q'));
  const ps=Object.keys(byP).filter(okP).sort();
  const pick=p=>mkd?(byP[p].find(r=>r.k===mkd)||byP[p].find(r=>r.k==='q')||byP[p][0]):(byP[p].find(r=>r.k==='q')||byP[p][0]);
  const groups=[...new Set(rows.flatMap(r=>Object.keys(r.g)))];const pal=['var(--co-ui)','#d58a20','#7a67bd','#4c9d78','#bf647f','#5aa0c8','#a3a948','#8d6e63','#3fb8af','#e07b39','#2b4c7e','#c9a227','#9b5fa8','#6b8f3a'];
  const el=$('#mixchart');const posT=r=>Object.values(r.g).filter(v=>v>0).reduce((a,v)=>a+v,0),negS=r=>{const t=posT(r);return t?Object.values(r.g).filter(v=>v<0).reduce((a,v)=>a-v,0)/t*100:0};
  const nmx=Math.max(0,...ps.map(p=>negS(pick(p))));const nR=nmx>0?Math.min(100,Math.ceil(nmx/25)*25):0;
  const W=Math.max(320,el.clientWidth||700),H=nR?200+nR*1.1:200,ml=40,mb=26,mt=8;const bw=(W-ml)/ps.length;const yv=v=>mt+(100-v)/(100+nR)*(H-mt-mb);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`;for(let t=-nR;t<=100;t+=25){const y=yv(t);s+=`<line class="gridline" x1="${ml}" x2="${W}" y1="${y}" y2="${y}"/><g class="axis"><text x="${ml-6}" y="${y+4}" text-anchor="end">${t<0?'−'+(-t):t}%</text></g>`}
  if(nR)s+=`<line x1="${ml}" x2="${W}" y1="${yv(0)}" y2="${yv(0)}" stroke="var(--muted)"/>`;
  const every=Math.ceil(ps.length/(W<560?5:10));const QV=qvaried(ps);if(QV)s+=qbands(ps,0,i=>ml+i*bw,bw,mt,H-mt-mb);
  ps.forEach((p,i)=>{const r=pick(p);const tot=posT(r);let up=0,dn=0;const pk=QV&&qkey(p)?` data-pk="${qkey(p)}"`:'';
    groups.forEach((g,gi)=>{const v=r.g[g];if(v==null||!tot||v===0)return;const sh=Math.abs(v)/tot*100;const x=ml+i*bw+bw*.12,w=bw*.76;
      if(v>0){s+=`<rect${pk} x="${x}" y="${yv(up+sh)}" width="${w}" height="${Math.max(0.5,yv(up)-yv(up+sh))}" fill="${pal[gi%pal.length]}"/>`;up+=sh}
      else{const a=Math.min(nR,dn),b2=Math.min(nR,dn+sh);s+=`<rect${pk} x="${x}" y="${yv(-a)}" width="${w}" height="${Math.max(0.5,yv(-b2)-yv(-a))}" fill="${pal[gi%pal.length]}" fill-opacity=".72" stroke="${pal[gi%pal.length]}" stroke-dasharray="2 2"/>`;dn+=sh}});
    if((i%every===0&&ps.length-1-i>=every*.6)||i===ps.length-1)s+=`<g class="axis"><text x="${ml+i*bw+bw/2}" y="${H-6}" text-anchor="middle">${QS(p)}</text></g>`});
  el.innerHTML=s+'</svg>';
  {const svg=el.querySelector('svg');const fmtV=(v,u)=>u==='TRY'?fmtM(v)+' TL':nf(v,u==='adet'?0:1)+' '+u;
   svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();const xx=svgVX(svg,e.clientX,W);const i=Math.floor((xx-ml)/bw);if(i<0||i>=ps.length){hideTip();qhSet(svg,null);return}if(QV)qhSet(svg,qkey(ps[i]));
     const rr=pick(ps[i]);const ent=Object.entries(rr.g);const tot=ent.filter(([,v])=>v>0).reduce((a,[,v])=>a+v,0);const sum=ent.reduce((a,[,v])=>a+(v||0),0);
     showTip(e,`<div class="eyebrow">${esc(QL(ps[i]))} · ${rr.k==='q'?(rr.der?'tek çeyrek · birikimli farkından, yaklaşık':'tek çeyrek'):'birikimli'}</div><table style="border-collapse:collapse;font-size:12px;margin-top:4px">${groups.filter(g=>rr.g[g]!=null).map(g=>{const gi=groups.indexOf(g),v=rr.g[g];return `<tr><td style="padding:2px 8px 2px 0"><span class="sw" style="background:${pal[gi%pal.length]}"></span> ${esc(g)}</td><td style="text-align:right;font-family:var(--f-mono);padding:2px 8px">${esc(fmtV(v,rr.u))}</td><td style="text-align:right;font-family:var(--f-mono);color:var(--muted)">${v&&tot?(v<0?'−':'')+nf(Math.abs(v)/tot*100,1)+'%':'—'}</td></tr>`}).join('')}<tr><td style="padding-top:4px;border-top:1px solid var(--line)">Toplam</td><td style="text-align:right;font-family:var(--f-mono);padding:4px 8px 0;border-top:1px solid var(--line)">${esc(fmtV(sum,rr.u))}</td><td style="border-top:1px solid var(--line)"></td></tr></table>${rr.note?`<div class="note" style="margin-top:4px;max-width:260px">${esc(rr.note)}</div>`:''}${srcTip(rr)}`)});
   svg.addEventListener('mouseleave',()=>{hideTip();qhSet(svg,null)});}
  $('#mixleg').innerHTML=groups.map((g,gi)=>`<span><i class="sw" style="background:${pal[gi%pal.length]}"></i>${esc(g)}</span>`).join('');
  const miss=c.periods.filter(p=>p>=ps[0]&&p<=ps[ps.length-1]&&!byP[p]);const kinds=new Set(ps.map(p=>pick(p).k));
  const calcN={calc_kar:'Gelir tablosundan hesaplandı: brüt kârın ne kadarı net faaliyet giderlerine gidiyor, ne kadarı esas faaliyet kârı olarak kalıyor (tek çeyrek). Şirket bölüm bazında kâr açıklamıyorsa kâr görünümü budur. ',calc_teknik:'Gelir tablosundan: hayat ve emeklilik teknik kârı ile teknik olmayan yatırım gelirleri (tek çeyrek). ',calc_gelir:'Gelir tablosundan: net kazanılmış prim ve yatırım gelirleri (tek çeyrek). ',rent:'Yatırımcı sunumlarından: AVM tutarları kira ve ortak alan gelirini birlikte içerir; Turizm üç otelin kira geliri toplamı; diğer ticari: dükkân ve ofis kiraları. 2024 sonu ve 2025 Ç1 AVM tutarları sunumdaki bölüm hasılatıdır. Kira kırılımı 2025 Ç2 sunumunda verilmedi. '}[state.mix[c.t]]||'';const calcN2=(c.mixNote||{})[state.mix[c.t]];
  $('#mixnote').innerHTML=esc((calcN2?calcN2+' ':calcN)+(mkd==='y'?'Birikimli: yılbaşından dönem sonuna kadar (Ç4 = yıllık). ':mkd==='q'?'Tek çeyrek'+(ps.some(p=>pick(p).der)?'; şirketin tek çeyrek tablosu olmayan dönemlerde birikimli tutarların farkı (TMS 29 dönemlerinde fiyat esasları farklı, yaklaşık). ':'. '):'')+(!mkd&&kinds.has('y')&&!kinds.has('q')?'Şirket bu kırılımı birikimli/yıllık açıklıyor. ':'')+(miss.length?`Şirketin bu kırılımı açıklamadığı dönemler: ${miss.map(QS).join(', ')}.`:'Tüm dönemler mevcut.')+(nR?' Eksi kalemler (indirimler, negatif marjlı ürünler vb.) sıfırın altında, pozitif toplamın yüzdesi olarak gösterilir.':' Paylar pozitif kalemlerin toplamına göre.')+' Tutarlar üzerine gelince görünür.'+(cat==='g'&&!cats.k.length?' Şirket ürün veya bölüm bazında kâr açıklamıyor; bu yüzden kâr görünümü yok.':''))+((()=>{const lr=ps.length?pick(ps[ps.length-1]):null;return srcOf(lr)?` Son dönem kaynağı: ${srcLink(lr)}`:''})());
  mixNot(OL);
}
/* sektöre özgü gösterge kartı: eksenli ayrıntılı grafik (çubuk: tek çeyrek akışlar, aynı çeyrekler koyu; çizgi: oran ve dönem sonu) */
function svgVX(el,cx,W){const m=el&&el.getScreenCTM&&el.getScreenCTM();if(m){const p=el.createSVGPoint();p.x=cx;p.y=0;return p.matrixTransform(m.inverse()).x}const r=el.getBoundingClientRect();return (cx-r.left)*W/r.width}
function kcBars(m,u){return u!=='%'&&!/payı|oranı|marjı|kullanım|fiyat|(?<!yıl)başı|değer ·|iskonto/i.test(m)&&/tek çeyrek|yılbaşından/.test(m)}
function kcYoy(rows,last){const pp=(+last.p.slice(0,4)-1)+last.p.slice(4);const o=rows.find(r=>r.p===pp);if(!o||o.v==null||last.v==null)return '';
  const pt=last.u==='%',ab=!pt&&(o.v<=0||last.v<0);const d=pt||ab?last.v-o.v:(o.v?((last.v/o.v)-1)*100:null);if(d==null||!isFinite(d))return '';const up=d>=0;
  return `<span style="color:${up?'var(--up)':'var(--down)'}">${up?'▲':'▼'} ${pt?nf(Math.abs(d),1)+' puan':ab?nf(Math.abs(d),last.d??1)+' '+esc(last.u):'%'+nf(Math.abs(d),1)}</span> <span style="color:var(--muted)">bir yıl önce ${nf(o.v,last.d??1)} ${esc(last.u)}</span>`}
function kpiChart(vals,P,{unit='',dd=1,bars=true,ma=true}={}){
  const pts=vals.map((v,i)=>[i,v]).filter(d=>d[1]!=null);if(pts.length<2)return spark(vals,{w:200,h:56,labels:P.map(QL),unit:' '+unit});
  const W=320,H=128,ml=36,mr=4,mt=6,mb=16,n=vals.length,bw=(W-ml-mr)/n;
  const vs=pts.map(d=>d[1]);let lo=Math.min(...vs),hi=Math.max(...vs);if(bars)lo=Math.min(0,lo);else{const pad=(hi-lo)*.12||Math.abs(hi)*.05||1;lo-=pad;hi+=pad}
  const tk=niceTicks(lo,hi,3);const t0=bars?Math.min(tk[0],0):tk[0],t1=tk[tk.length-1];const y=v=>mt+(t1-v)/(t1-t0||1)*(H-mt-mb);const xc=i=>ml+i*bw+bw/2;
  const lq=P[pts[pts.length-1][0]].slice(5);const fk=v=>{const a=Math.abs(v);return a>=1e6?nf(v/1e6,1)+' mn':a>=1e4?nf(v/1e3,0)+' b':nf(v,a<10&&v%1?1:0)};
  let s=`<svg class="kc" viewBox="0 0 ${W} ${H}" role="img" data-kc="${esc(JSON.stringify({v:vals,p:P,u:unit,d:dd,W,ml,bw}))}">`;
  tk.filter(t=>t>=t0&&t<=t1).forEach(t=>{s+=`<line x1="${ml}" x2="${W-mr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" stroke="var(--line)" stroke-width="1"/><text x="${ml-4}" y="${(y(t)+3).toFixed(1)}" text-anchor="end" font-size="9" fill="var(--muted)">${fk(t)}</text>`});
  const QV=bars&&qvaried(P);if(QV)s+=qbands(P,0,i=>ml+i*bw,bw,mt,H-mt-mb);
  P.forEach((p,i)=>{if(p.endsWith('-03')||i===0){s+=`<line x1="${ml+i*bw}" x2="${ml+i*bw}" y1="${mt}" y2="${H-mb}" stroke="var(--line)" stroke-dasharray="2 3"/><text x="${ml+i*bw+2}" y="${H-4}" font-size="9" fill="var(--muted)">'${p.slice(2,4)}</text>`}});
  if(bars){vals.forEach((v,i)=>{if(v==null)return;const same=P[i].slice(5)===lq,lastb=i===pts[pts.length-1][0];const y0=y(Math.max(0,v)),y1=y(Math.min(0,v));
      s+=`<rect class="qb" data-pk="${qkey(P[i])||''}" x="${(ml+i*bw+bw*.14).toFixed(1)}" y="${y0.toFixed(1)}" width="${(bw*.72).toFixed(1)}" height="${Math.max(.8,y1-y0).toFixed(1)}" rx="1" fill="${lastb?'var(--co-ui)':same?'var(--co-ui)':'var(--muted)'}" fill-opacity="${lastb?1:same?.7:.35}"/>`});
    const mav=!ma?[]:vals.map((v,i)=>{if(i<3)return null;const q=vals.slice(i-3,i+1);return q.some(x=>x==null)?null:q.reduce((a,b)=>a+b,0)/4});let d='',sg=false;mav.forEach((v,i)=>{if(v==null){sg=false;return}d+=(sg?'L':'M')+xc(i).toFixed(1)+' '+y(v).toFixed(1);sg=true});
    if(d)s+=`<path d="${d}" fill="none" stroke="var(--fg)" stroke-opacity=".55" stroke-dasharray="4 3" stroke-width="1.3"/>`}
  else{let d='',sg=false;vals.forEach((v,i)=>{if(v==null){sg=false;return}d+=(sg?'L':'M')+xc(i).toFixed(1)+' '+y(v).toFixed(1);sg=true});
    s+=`<path d="${d}" fill="none" stroke="var(--co-ui)" stroke-width="1.8"/>`;vals.forEach((v,i)=>{if(v!=null)s+=`<circle cx="${xc(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${i===pts[pts.length-1][0]?3:1.8}" fill="${P[i].slice(5)===lq?'var(--co-ui)':'var(--muted)'}"/>`})}
  s+=`<rect class="kc-hv" x="0" y="${mt}" width="${bw.toFixed(1)}" height="${H-mt-mb}" fill="var(--fg)" fill-opacity="0"/></svg>`;
  return s+`<div class="kc-leg">${bars?'<span><i style="background:var(--co-ui)"></i>Ç'+(+lq/3)+'\'ler</span><span><i style="background:var(--muted);opacity:.5"></i>diğer</span>'+(ma?'<span><i style="background:var(--fg);opacity:.55;height:2px"></i>4Ç ort.</span>':'')+'':'<i style="background:var(--co-ui)"></i>Ç'+(+lq/3)+' dönemleri koyu'}</div>`}
const KCC=new WeakMap();
document.addEventListener('pointermove',e=>{const svg=e.target.closest&&e.target.closest('svg[data-kc]');if(!svg)return;let m=KCC.get(svg);if(!m){try{m=JSON.parse(svg.dataset.kc)}catch(_){return}KCC.set(svg,m)}
  const x=svgVX(svg,e.clientX,m.W);const i=Math.floor((x-m.ml)/m.bw);const hv=svg.querySelector('.kc-hv');if(i<0||i>=m.v.length){hideTip();qhSet(svg,null);if(hv)hv.setAttribute('fill-opacity',0);return}qhSet(svg,qkey(m.p[i]));
  if(hv){hv.setAttribute('x',m.ml+i*m.bw);hv.setAttribute('fill-opacity',.06)}const v=m.v[i],p=m.p[i];const f=x=>x==null?'—':nf(x,m.d)+' '+m.u;
  const ip=m.p.indexOf((+p.slice(0,4)-1)+p.slice(4)),pv=ip>=0?m.v[ip]:null,qv=i>0?m.v[i-1]:null;const ch=(a,b)=>a==null||b==null||!b?'':m.u==='%'?((a-b>=0?'+':'−')+nf(Math.abs(a-b),1)+' puan'):((a/b-1>=0?'+':'−')+'%'+nf(Math.abs(a/b-1)*100,1));
  showTip(e,`<div class="eyebrow">${esc(QL(p))}</div><b>${esc(f(v))}</b>${v!=null&&pv!=null?`<div class="note" style="margin:2px 0 0">Yıllık: ${esc(ch(v,pv))} (${esc(f(pv))})</div>`:''}${v!=null&&qv!=null?`<div class="note" style="margin:0">Önceki çeyrek: ${esc(ch(v,qv))}</div>`:''}`)});
document.addEventListener('pointerout',e=>{const svg=e.target.closest&&e.target.closest('svg[data-kc]');if(svg&&!svg.contains(e.relatedTarget)){hideTip();qhSet(svg,null);const hv=svg.querySelector('.kc-hv');if(hv)hv.setAttribute('fill-opacity',0)}});
function sectorHTML(c){
  const K=c.kpi||[],ms=c.ms||[];if(!K.length&&!ms.length)return '';
  const mets=[...new Set(K.map(k=>k.m))];
  let h=`<div class="panel ${mets.length>6?'s12':'s5'}"><div class="ph"><h2>Sektöre özgü göstergeler</h2><span class="sub">Şirket sunum ve faaliyet raporlarından.</span></div><div class="smalls">`;
  mets.forEach(m=>{const rows=K.filter(k=>k.m===m).sort((a,b)=>a.p<b.p?-1:1);const last=rows[rows.length-1];const have=new Set(rows.map(r=>r.p));const PP=c.periods.filter(p=>p>=rows[0].p);const miss=PP.filter(p=>!have.has(p));const dd=last.d??1;
    const yv=kcYoy(rows,last);
    h+=`<div class="small"><h4>${esc(m)}</h4><div class="v">${nf(last.v,dd)} <span style="font-size:12px;color:var(--muted)">${esc(last.u)}</span></div>${yv?`<div class="kc-yoy">${yv}</div>`:''}${kpiChart(PP.map(p=>rows.find(r=>r.p===p)?.v??null),PP,{unit:last.u,dd,bars:kcBars(m,last.u),ma:!/yılbaşından/.test(m)})}<div class="note" style="margin:0">${QL(last.p)}${miss.length?` · açıklanmayan ${miss.length} dönem${rows.every(r=>r.p.endsWith('12'))?' (yalnız yıl sonu açıklanıyor)':''}`:''}</div>${c.kpiNotes?.[m]?`<div class="note" style="margin:2px 0 0">${esc(c.kpiNotes[m])}</div>`:''}${srcOf(last)?`<div class="note" style="margin:2px 0 0">Son dönem: ${srcLink(last)}</div>`:''}</div>`});
  ms.forEach(s=>{const o=s.obs;if(!o.length)return;const last=o[o.length-1];h+=`<div class="small"><h4>Pazar payı · ${esc(s.label)}</h4><div class="v">${nf(last[1],1)}%</div>${spark(o.map(x=>x[1]),{w:200,h:56,labels:o.map(x=>x[0]),unit:'%'})}<div class="note" style="margin:0">${esc(last[0])} · ${o.length} açıklama</div></div>`});
  return h+'</div></div>';
}
/* "Bu şirket nasıl izlenir": maddeye bağlı ölçüler (d[2] = c.kpi ölçü adları) son değer, bir yıl öncesi ve küçük grafikle */
/* ölçü kaynakları: "ad" → c.kpi; "@anahtar" → secMet (Sonar'ın finansallardan hesapladığı oranlar) ya da gün ölçüleri;
   "%mix:ölçü:grup1+grup2|Etiket" → kırılımdaki pay; "%lines:anahtar|Etiket" → çizgi verisinin toplamı; "?Etiket" → Sonar'ın henüz izlemediği veri */
function drvRows(c,m){
  if(m[0]==='@'){const k=m.slice(1);
    if(/^(rec|inv|pay)_days$/.test(k)){const P=c.periods,wc=c.wc||{},out=[];const f=k==='rec'?'rec':k.slice(0,3);
      P.forEach((p,i)=>{if(i<3)return;const q=P.slice(i-3,i+1);const base=k==='rec_days'?'revenue':'cost_of_sales';const s4=q.map(x=>val(c,base,x,'q'));if(s4.some(v=>v==null))return;const S=Math.abs(s4.reduce((a,b)=>a+b,0));const w=wc[p]?.[k.slice(0,3)];if(w==null||!S)return;out.push({p,v:w/S*365})});
      return {l:{rec_days:'Ticari alacak günü',inv_days:'Stok günü',pay_days:'Ticari borç günü'}[k],u:'gün',d:0,rows:out,lo:k!=='pay_days',calc:1}}
    if(/^(capex|capex_s|fcf)$/.test(k)){const P=c.periods,wc=c.wc||{},out=[];
      P.forEach((p,i)=>{const w=wc[p];if(!w)return;let v=null;
        if(k==='capex')v=w.cx4;else if(k==='fcf')v=w.ocf4!=null&&w.cx4!=null?w.ocf4-w.cx4:null;
        else{if(i<3||w.cx4==null)return;const s4=P.slice(i-3,i+1).map(x=>val(c,'revenue',x,'q'));if(s4.some(x=>x==null))return;const S=s4.reduce((a,b)=>a+b,0);v=S>0?w.cx4/S*100:null}
        if(v!=null&&isFinite(v))out.push({p,v})});
      return {l:{capex:'Yatırım harcaması · son 4 çeyrek',capex_s:'Yatırım harcaması / satış',fcf:'Serbest nakit akışı · son 4 çeyrek'}[k],u:k==='capex_s'?'%':'TL',d:1,rows:out,calc:1,neu:k!=='fcf',
        sm:{d:{capex:'Maddi ve maddi olmayan duran varlık alımları (nakit akış tablosu, KAP XBRL), son 4 çeyrek, milyon TL.',capex_s:'Son 4 çeyrek yatırım harcaması / son 4 çeyrek hasılat.',fcf:'Son 4 çeyrek işletme faaliyetlerinden nakit akışı − yatırım harcaması (maddi ve maddi olmayan duran varlık alımları), milyon TL.'}[k]}}}
    const M=SMBY[k];if(!M)return {l:k,rows:[]};const sm=secMet(c);const rows=c.periods.map(p=>({p,v:sm[p]?.[k]})).filter(r=>r.v!=null&&isFinite(r.v));
    if(k==='exr'&&!rows.length){for(const nm of ["İhracat payı · hasılat (yılbaşından)","Türkiye'den ihracat / hasılat (yılbaşından)"]){const K=(c.kpi||[]).filter(x=>x.m===nm).sort((a,b)=>a.p<b.p?-1:1);if(K.length)return {l:nm,u:'%',d:1,rows:K,neu:1,sm:{d:c.kpiNotes?.[nm]||''}}}}
    return {l:M.l,u:M.u,d:M.u==='x'?2:1,rows,lo:M.lo,neu:M.neu,calc:1,sm:M,yok:/^(exr|exu|ry|occ|msh|fdcap|rpu|cap|nadi)$/.test(k)}}
  if(m[0]==='%'){const [spec,lab]=m.split('|');const [src,meas,gs]=spec.slice(1).split(':');const G=(gs||'').split('+');
    if(src==='mix'){let R=(c.mix||[]).filter(x=>x.meas===meas&&x.k==='q');const ytd=!R.length;if(ytd)R=(c.mix||[]).filter(x=>x.meas===meas&&x.k==='y');R.sort((a,b)=>a.p<b.p?-1:1);
      const rows=R.map(x=>{const tot=Object.values(x.g).filter(v=>v>0).reduce((a,b)=>a+b,0);const v=G.reduce((a,g)=>a+(x.g[g]||0),0);return tot>0&&G.some(g=>x.g[g]!=null)?{p:x.p,v:v/tot*100}:null}).filter(Boolean);
      return {l:lab+(ytd?' (yılbaşından)':''),u:'%',d:1,rows,neu:1,yok:1}}
    if(src==='lines'){const L=c.lines?.[meas];const rows=(L?.data||[]).map(o=>({p:o.p,v:Object.values(o.g).reduce((a,b)=>a+(b||0),0)})).sort((a,b)=>a.p<b.p?-1:1);return {l:lab,u:L?.unit||'',d:1,rows,yok:1}}}
  if(m[0]==='?')return {l:m.slice(1),rows:[],yok:1};
  if(m[0]==='!')return {l:m.slice(1),rows:[],acik:1};
  const R=(c.kpi||[]).filter(k=>k.m===m).sort((a,b)=>a.p<b.p?-1:1);return {l:m,u:R[0]?.u,d:R.at(-1)?.d??1,rows:R,yok:1}}
function drvMetric(c,m){const S=drvRows(c,m),R=S.rows;
  if(!R.length)return `<div class="drm drm-yok"><span class="drm-l">${esc(S.l)}</span><span class="drm-n">${S.acik?'Şirket son faaliyet raporlarında bu veriyi açıklamıyor':S.yok?'Sonar bu veriyi henüz izlemiyor':'Bu şirket için hesaplanamıyor'}</span></div>`;
  const L=R[R.length-1],d=S.d??1,u=S.u||'',pct=u==='%'||u==='%c',P=R.find(r=>r.p===String(+L.p.slice(0,4)-1)+L.p.slice(4));
  const fv=v=>u==='%c'?(v<0?'−':'+')+'%'+nf(Math.abs(v),d):pct?(v<0?'−%':'%')+nf(Math.abs(v),d):u==='x'?nf(v,2)+'x':u==='TL'?fmtM(v)+' TL':u==='gün'?nf(v,0):nf(v,d);
  let ch='';if(P&&P.v!=null&&u==='%c')ch=`<span class="drm-n" style="grid-column:1/-1">bir yıl önce ${fv(P.v)}</span>`;else if(P&&P.v!=null){const ab=!(pct||u==='x'||u==='gün')&&(P.v<=0||L.v<0);const x=pct||u==='x'||u==='gün'||ab?L.v-P.v:(P.v?(L.v/P.v-1)*100:null);if(x!=null&&isFinite(x)){const up=x>=0;const cls=S.neu?'neu':(S.lo?(up?'down':'up'):(up?'up':'down'));
    ch=`<span class="drm-c ${cls}">${up?'▲':'▼'} ${ab?fv(Math.abs(x))+(u&&u!=='TL'?' '+esc(u):''):pct?nf(Math.abs(x),1)+' puan':u==='x'?nf(Math.abs(x),2)+'x':u==='gün'?nf(Math.abs(x),0)+' gün':'%'+nf(Math.abs(x),1)}</span><span class="drm-n">bir yıl önce ${fv(P.v)}</span>`}}
  const ps=R.slice(-12),unitTxt=pct||u==='x'||u==='TL'?'':u;
  return `<div class="drm"${S.sm?` title="${esc(S.sm.d)}"`:''}><span class="drm-l">${esc(S.l)}${S.calc?' <i class="drm-s">Sonar hesabı</i>':''}</span><span class="drm-v">${fv(L.v)}${unitTxt?' <small>'+esc(unitTxt)+'</small>':''}</span><span class="drm-n">${QL(L.p)}</span>${ch}${spark(ps.map(r=>r.v),{w:120,h:26,labels:ps.map(r=>QL(r.p)),unit:u==='%c'?'%':u==='TL'?'M':u==='x'?'x':u==='%'?'%':' '+u})}</div>`}
function driversHTML(c){if(!c.drivers?.length)return '';const anyM=c.drivers.some(d=>d[2]?.length);
  return `<div class="panel s12"><div class="ph"><h2>Bu şirket nasıl izlenir</h2>${anyM?'<span class="sub">Her maddenin altında Sonar\'ın izlediği son rakamlar; ayrıntı ve kaynaklar sektöre özgü göstergeler ve kırılım grafiklerinde.</span>':''}</div><div class="drv${anyM?' drv-m':''}">${c.drivers.map(d=>`<div><b>${esc(d[0])}</b><span>${esc(d[1])}</span>${(d[2]||[]).map(m=>drvMetric(c,m)).join('')}</div>`).join('')}</div></div>`}
function renderCompany(c){fxOff();c=BY[c.t]||c;const fxCur=FXC[c.t],cm=fxCur?((state.cm||{})[c.t]||'TL'):'TL';if(cm==='CMP'){renderFXCmp(c);return}const c0=c;if(cm==='FX')c=fxOn(c,fxCur);setSum(c);
  document.documentElement.style.setProperty('--co',c.color);document.documentElement.style.setProperty('--co-dk',lift(c.color));
  const k=counts(c);
  app.innerHTML=heroHTML(c,k)+(INS(c)?kpisANHYT(c):kpisCompany(c))+sigHTML(c)+`<div class="grid">${newsPanelHTML(c)}<div id="snm-slot" data-t="${c.t}" style="display:contents"></div>${summaryHTML(c)}${mainPanelHTML(c)}${bridgeHTML(c)}${INS(c)?anhytPanels(c)+((c.div||[])[0]?.y?divHTML(c).replace('panel s5','panel s12'):'')+mixHTML(c).replace('panel s7','panel s12')+sectorHTML(c).replace('panel s5','panel s12'):ratiosHTML(c)+divHTML(c)+mixHTML(c)+sectorHTML(c)+spreadHTML(c)+segMarginHTML(c)+ndHTML(c)+peerHTML(c)}${driversHTML(c)}</div>`;
  renderMain(c);renderMatrix(c);renderBridge(c);sigBind();
  if(INS(c)){renderAnhyt(c);renderMix(c);if($('#divchart'))divPriceChart($('#divchart'),c)}else{renderMix(c);renderSpread(c);renderSegMargin(c);renderND(c);renderPeerInd(c);const D=c.div||[];if($('#divchart'))divPriceChart($('#divchart'),c)}
  app.querySelectorAll('.nwl [data-go],.panel .note [data-go]').forEach(b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go)});snmFill();
  if(fxCur){app.insertAdjacentHTML('afterbegin',fxTabs(c0,cm));fxTabsBind(c0);if(cm==='FX'){const sy=FXN[fxCur][1];
    app.querySelectorAll('#summary,.nwl,#snm-slot').forEach(e=>e.setAttribute('data-nofx',''));const sm=$('#summary');if(sm)sm.querySelector('.ph').insertAdjacentHTML('afterend','<p class="note" style="margin:-4px 0 10px">Dönem özeti metni şirketin TL tablolarıyla yazıldı; rakamlar TL.</p>');
    app.querySelectorAll('.kpi .v').forEach(e=>{if(/(Mr|Mn)$/.test(e.textContent.trim()))e.textContent=e.textContent.trim()+' '+sy});fxWatch(sy)}}
}
/* ---------- döviz bazlı görünüm (fonksiyonel para birimi TL dışı şirketler; TMS 29 uygulanmaz) ---------- */
const FXC={THYAO:'USD',ENKAI:'USD',KORDS:'USD',EREGL:'USD',ISDMR:'USD',EKDMR:'USD',BRYAT:'USD',PGSUS:'EUR',TAVHL:'EUR',DOKTA:'EUR',PARSN:'EUR',FMIZP:'EUR',MRGYO:'EUR'};
const FXN={USD:['ABD doları','$',1,'ABD dolarına','USD/TRY'],EUR:['avro','€',2,'avroya','EUR/TRY']};
function fxRate(cur,p,n){const F=DATA.macro?.fx||[],i=FXN[cur][2],e=m=>{const r=F.find(x=>x[0]===m);return r?r[i]:null};
  const ym=(y,m)=>y+'-'+String(m).padStart(2,'0');let y=+p.slice(0,4),m=+p.slice(5,7);if(n===0)return e(ym(y,m));
  const M=[];for(let k=0;k<n;k++){M.unshift(ym(y,m));m--;if(!m){m=12;y--}}const prev=ym(y,m);
  const v=M.map(e);if(v.some(x=>x==null))return null;const e0=e(prev);
  return e0!=null?(0.5*e0+v.slice(0,-1).reduce((a,b)=>a+b,0)+0.5*v[v.length-1])/n:v.reduce((a,b)=>a+b,0)/n}
function fxRows(c){const cur=FXC[c.t],X=fxClone(c,cur),f=X.fin,np=f.net_profit_parent?'net_profit_parent':'net_profit',n=isSemi(c)?6:3;
  const q=(k,p)=>f[k]?.[p]?.q??null,v=(k,p)=>f[k]?.[p]?.v??null,R=X.rat||[];
  return c.periods.map(p=>{const ra=fxRate(cur,p,n),re=fxRate(cur,p,0);if(ra==null||re==null)return null;
    const op=q('operating_profit',p),dp=q('dep',p),fv=op!=null&&dp!=null?op+Math.abs(dp):null;
    return {p,ra,re,rev:q('revenue',p),gp:q('gross_profit',p),fv,np:q(np,p),eq:v('equity',p),as:v('assets',p),nd:R.find(r=>r.p===p)?.nd??null,revTL:c.fin.revenue?.[p]?.q??null,co:f.revenue?.[p]?.fx==='co'}}).filter(Boolean)}
/* döviz kopyası: c.fin/rat/wc/div/kpi dövize çevrilir; şirketin açıkladığı rakam varsa o (DATA.fxco), yoksa Sonar çevrimi */
const FXFL=['revenue','cost_of_sales','gross_profit','operating_profit','net_profit','net_profit_parent','dep','monetary_gain'],FXCACHE={};
function fxClone(c,cur){const key=c.t+'|'+cur;if(FXCACHE[key])return FXCACHE[key];
  const co=(DATA.fxco||{})[c.t],C=co&&co.cur===cur?co:null,semi=isSemi(c),n=semi?6:3,sy=FXN[cur][1];
  const o={};for(const k in c)if(k[0]!=='_')o[k]=c[k];o.fin={};o.fxv=cur;
  const qr=p=>fxRate(cur,p,n),er=p=>fxRate(cur,p,0),coN=C?'Şirket açıklaması: '+C.src.ad:'';
  for(const k in c.fin){const S=c.fin[k];if(k==='paid_capital'){o.fin[k]=S;continue}const T={};o.fin[k]=T;const fl=FXFL.includes(k);
    for(const p of c.periods){const cl=S[p];if(!cl)continue;const x={...cl};
      if(fl){const cq=C?.q?.[k]?.[p],r=qr(p);x.q=cq!=null?cq:(cl.q!=null&&r?cl.q/r:null);x.fx=cq!=null?'co':'fxs';x.note=cq!=null?coN:'Sonar çevrimi · dönem ortalama kuru '+nf(r,4)+' TL/'+sy;if(cq!=null&&C.src.u)x.u=C.src.u}
      else{const cb=C?.b?.[k]?.[p],r=er(p);x.v=cb!=null?cb:(cl.v!=null&&r?cl.v/r:null);x.fx=cb!=null?'co':'fxs';x.note=cb!=null?coN:'Sonar çevrimi · dönem sonu kuru '+nf(r,4)+' TL/'+sy;if(cb!=null&&C.src.u)x.u=C.src.u;delete x.q}
      T[p]=x}
    if(fl)for(const p of c.periods){const x=T[p];if(!x)continue;const y=p.slice(0,4),m=+p.slice(5,7),ps=c.periods.filter(z=>z.slice(0,4)===y&&z<=p);
      const qs=ps.map(z=>T[z]?.q);x.v=qs.length===m/(semi?6:3)&&qs.every(z=>z!=null)?qs.reduce((a,b)=>a+b,0):(S[p].v!=null&&fxRate(cur,p,m)?S[p].v/fxRate(cur,p,m):null);
      const p0=(+y-1)+p.slice(4);x.qp=T[p0]?.q??(S[p].qp!=null&&qr(p0)?S[p].qp/qr(p0):null)}}
  const F=o.fin,sum4=(k,p)=>{const i=c.periods.indexOf(p),ps=c.periods.slice(Math.max(0,i-(semi?1:3)),i+1);if(ps.length<(semi?2:4))return null;const v=ps.map(z=>F[k]?.[z]?.q);return v.every(z=>z!=null)?v.reduce((a,b)=>a+b,0):null};
  const np=F.net_profit_parent?'net_profit_parent':'net_profit',eqk=F.equity_parent?'equity_parent':'equity';
  o.rat=(c.rat||[]).map(r=>{const e=er(r.p);if(!e)return r;const x={...r};['mcap','debt','cashx','ca'].forEach(k=>{if(r[k]!=null)x[k]=r[k]/e});
    const cn=C?.b?.nd?.[r.p];if(r.nd!=null||cn!=null)x.nd=cn!=null?cn:r.nd/e;
    const op=sum4('operating_profit',r.p),dp=sum4('dep',r.p);if(op!=null&&dp!=null)x.favok4=op+Math.abs(dp);else if(r.favok4!=null)x.favok4=r.favok4/(qr(r.p)||e);
    if(x.nd!=null&&x.favok4>0&&r.ndfavok!=null)x.ndfavok=Math.round(x.nd/x.favok4*100)/100;
    if(r.price)x.price={...r.price,close:r.price.close/e};
    const rv=sum4('revenue',r.p),fv=(k)=>F[k]?.[r.p]?.v;
    if(rv){['gm:gross_profit','om:operating_profit','nm:net_profit'].forEach(z=>{const [a,k]=z.split(':'),t=sum4(k,r.p);if(r[a]!=null&&t!=null)x[a]=Math.round(t/rv*10000)/100})}
    const tt=sum4(np,r.p);if(r.fk!=null&&tt>0)x.fk=Math.round(x.mcap/tt*100)/100;const eq=fv(eqk);if(r.pddd!=null&&eq>0)x.pddd=Math.round(x.mcap/eq*100)/100;
    if(r.eqr!=null&&fv('assets'))x.eqr=Math.round(fv('equity')/fv('assets')*10000)/100;return x});
  if(c.wc){o.wc={};for(const p in c.wc){const w=c.wc[p],e=er(p),i=c.periods.indexOf(p),a4=[0,1,2,3].map(j=>c.periods[i-j]).filter(Boolean).map(qr).filter(Boolean),ra=a4.length?a4.reduce((a,b)=>a+b,0)/a4.length:qr(p);
    o.wc[p]={...w};['rec','inv','pay'].forEach(k=>{if(w[k]!=null&&e)o.wc[p][k]=w[k]/e});['ocf4','cx4'].forEach(k=>{if(w[k]!=null&&ra)o.wc[p][k]=w[k]/ra})}}
  if(c.div)o.div=c.div.map(d=>{const m=/Ödeme: (\d\d)\.(\d\d)\.(\d{4})/.exec(d.note||''),pm=m?m[3]+'-'+m[2]:d.y+'-12',e=fxRate(cur,pm,0)||fxRate(cur,d.y+'-12',0);if(!e)return d;const x={...d};['g','n'].forEach(k=>{if(d[k]!=null)x[k]=d[k]/e});if(d.prop)x.prop={...d.prop,g:d.prop.g!=null?d.prop.g/e:d.prop.g,n:d.prop.n!=null?d.prop.n/e:d.prop.n};if(d.ref)x.ref={...d.ref,v:d.ref.v/(fxRate(cur,d.ref.date.slice(0,7),0)||e)};return x});
  if(c.kpi)o.kpi=c.kpi.map(k=>/TL/.test(k.u||'')&&k.v!=null?{...k,v:k.v/((k.k==='q'?qr(k.p):er(k.p))||1)}:k);
  return FXCACHE[key]=o}
/* döviz sekmesi: aynı gruptaki şirketler de çevrilir (rakip kıyasları); başka görünüme geçince geri alınır */
let FXSW=null,FXOB=null;
function fxOff(){if(FXOB){FXOB.disconnect();FXOB=null}if(!FXSW)return;for(const [t,c0] of FXSW){BY[t]=c0;const i=DATA.companies.findIndex(z=>z.t===t);if(i>=0)DATA.companies[i]=c0}FXSW=null}
function fxOn(c,cur){fxOff();FXSW=new Map();DATA.companies.forEach((z,i)=>{if(z.t===c.t||(z.grp===c.grp&&!BANK(z)&&!INS(z)&&!NL(z))){FXSW.set(z.t,z);const x=fxClone(z,cur);DATA.companies[i]=x;BY[z.t]=x}});return BY[c.t]}
const FXRX=/((?:\d|Mn|Mr|mn|mr|milyon|milyar|Milyon|Milyar|bin|\()[\s\u00a0]?)TL(?=$|[\s\u00a0).,;:<]|\/(?![$€]))/g,fxR=(v,sy)=>v.replace(FXRX,(m,a)=>a+sy);
function fxText(root,sy){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.nodeValue.indexOf('TL')<0)continue;const pe=n.parentElement;if(pe&&pe.closest('[data-nofx]'))continue;const v=n.nodeValue.replace(FXRX,(m,a)=>a+sy);if(v!==n.nodeValue)n.nodeValue=v}
  (root.querySelectorAll?root.querySelectorAll('[title]'):[]).forEach(e=>{const t=e.getAttribute('title');if(t&&t.indexOf('TL')>=0)e.setAttribute('title',t.replace(FXRX,(m,a)=>a+sy))})}
function fxWatch(sy){fxText(document.getElementById('app'),sy);if(typeof tip!=='undefined')fxText(tip,sy);FXOB=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){const pe=m.target.parentElement;if(pe&&!pe.closest('[data-nofx]')&&FXRX.test(m.target.nodeValue)){FXRX.lastIndex=0;m.target.nodeValue=m.target.nodeValue.replace(FXRX,(m,a)=>a+sy)}FXRX.lastIndex=0}else m.addedNodes.forEach(nd=>{if(nd.nodeType===3){if(nd.nodeValue.indexOf('TL')>=0&&!(nd.parentElement&&nd.parentElement.closest('[data-nofx]')))nd.nodeValue=nd.nodeValue.replace(FXRX,(m,a)=>a+sy)}else if(nd.nodeType===1)fxText(nd,sy)})}});
  FXOB.observe(document.body,{childList:true,subtree:true,characterData:true})}
function fxTabs(c,cm){const cur=FXC[c.t];if(!cur)return '';const [ad,sy]=FXN[cur],cd=cur;
  return `<div class="fxtabs" data-nofx role="tablist" aria-label="Para birimi"><button role="tab" data-cm="TL" aria-selected="${cm==='TL'}">TL bazlı</button><button role="tab" data-cm="FX" aria-selected="${cm==='FX'}">${cd} bazlı</button><button role="tab" data-cm="CMP" aria-selected="${cm==='CMP'}">TL – ${cd} karşılaştırma</button><span class="fxtabs-n">${esc(c.t)}'nin fonksiyonel para birimi ${esc(ad)}${cm==='FX'?` · rakamlar ${sy}; şirketin kendi döviz tablosu varsa o, yoksa Sonar çevrimi (rozetler)`:''}</span></div>`}
function fxTabsBind(c){document.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{state.cm=state.cm||{};state.cm[c.t]=b.dataset.cm;renderCompany(c);window.scrollTo({top:0})})}
function renderFXCmp(c){const cur=FXC[c.t],[ad,sy]=FXN[cur],X=fxClone(c,cur);setSum(c);
  document.documentElement.style.setProperty('--co',c.color);document.documentElement.style.setProperty('--co-dk',lift(c.color));
  const P=c.periods,p=P[P.length-1],p0=(+p.slice(0,4)-1)+p.slice(4),M=[['revenue','Hasılat','q'],['gross_profit','Brüt kâr','q'],['favok','FAVÖK','q'],[c.fin.net_profit_parent?'net_profit_parent':'net_profit','Net kâr','q'],['equity','Özkaynak','v'],['assets','Toplam varlık','v'],['nd','Net borç','r']].filter(m=>!(fxNoRev(c)&&(m[0]==='revenue'||m[0]==='gross_profit'))&&!(fxNoFv(c)&&m[0]==='favok'));
  const val=(o,k,pp,md)=>{if(k==='favok'){const a=o.fin.operating_profit?.[pp]?.q,b=o.fin.dep?.[pp]?.q;return a!=null&&b!=null?a+Math.abs(b):null}if(md==='r')return (o.rat||[]).find(r=>r.p===pp)?.nd??null;return o.fin[k]?.[pp]?.[md]??null};
  const g=(a,b)=>a!=null&&b!=null&&b>0?(a/b-1)*100:null,ch=v=>v==null?'—':`<span style="color:${v<0?'var(--down)':'var(--up)'}">${v>0?'+':''}%${nf(v,1)}</span>`,pt=v=>v==null?'—':(v>0?'+':'')+nf(v,1)+' puan';
  const ra=fxRate(cur,p,isSemi(c)?6:3),ra0=fxRate(cur,p0,isSemi(c)?6:3),re=fxRate(cur,p,0),re0=fxRate(cur,p0,0);
  const rows=M.map(([k,l,md])=>{const t1=val(c,k,p,md),t0=val(c,k,p0,md),f1=val(X,k,p,md),f0=val(X,k,p0,md),gt=g(t1,t0),gf=g(f1,f0),src=k==='favok'?X.fin.operating_profit?.[p]?.fx:md==='r'?((DATA.fxco||{})[c.t]?.b?.nd?.[p]!=null?'co':'fxs'):X.fin[k]?.[p]?.fx;
    return `<tr><td>${esc(l)}</td><td>${fmtM(t1)} TL</td><td>${ch(gt)}</td><td>${fmtM(f1)} ${sy}</td><td>${ch(gf)}</td><td>${gt!=null&&gf!=null?pt(gt-gf):'—'}</td><td style="font-family:var(--f-body)"><span class="badge" style="color:${PROV[src||'fxs'][1]}">${esc(PROV[src||'fxs'][0])}</span></td></tr>`}).join('');
  const st=state.fxC||'revenue',ML=M.find(m=>m[0]===st)||M[0];
  app.innerHTML=fxTabs(c,'CMP')+heroHTML(c,counts(c))+`<div class="grid">
  <div class="panel s12"><div class="ph"><h2>TL ve ${esc(cur)} · ${esc(QL(p))}, bir yıl öncesine göre</h2><span class="sub">Aynı dönemin TL ve ${esc(ad)} büyümesi yan yana. "Kur etkisi" iki büyüme arasındaki fark: TL'deki büyümenin ne kadarının kurdan geldiği. Gelir tablosu kalemleri tek ${isSemi(c)?'altı ay':'çeyrek'}, bilanço kalemleri dönem sonu.</span></div>
   <div class="tw"><table class="t" style="margin-top:6px"><thead><tr><th>Kalem</th><th>TL</th><th>Yıllık · TL</th><th>${esc(cur)}</th><th>Yıllık · ${esc(cur)}</th><th>Kur etkisi</th><th>${esc(cur)} kaynağı</th></tr></thead><tbody>${rows}
   <tr style="color:var(--muted)"><td>Ortalama kur (TL/${sy})</td><td>${nf(ra,2)}</td><td>${ch(g(ra,ra0))}</td><td colspan="4" style="text-align:left;font-family:var(--f-body)">Dönem sonu kuru ${nf(re,2)} (${ch(g(re,re0))})</td></tr></tbody></table></div></div>
  <div class="panel s12" id="fxcpanel"><div class="ph"><h2>TL ve ${esc(cur)} seyri · ${esc(ML[1])}</h2><div class="controls"><span role="group">${M.map(m=>`<button class="chip" data-fxc="${m[0]}" aria-pressed="${m[0]===ML[0]}">${esc(m[1])}</button>`).join('')}</span></div><span class="sub">İki seri de ilk dönem = 100 olacak şekilde endekslendi; aradaki açılma kurun etkisidir.</span></div><div class="chart" id="fxcchart"></div><div class="legend"><span><i class="sw" style="background:#8a94a6"></i>TL</span><span><i class="sw" style="background:var(--co-ui)"></i>${esc(cur)}</span></div></div>
  ${fxHTML(c)}</div>`;
  const ps=P.filter(z=>val(c,ML[0],z,ML[2])!=null&&val(X,ML[0],z,ML[2])!=null),b0=ps.find(z=>val(c,ML[0],z,ML[2])>0&&val(X,ML[0],z,ML[2])>0);
  if(b0){const pp=ps.slice(ps.indexOf(b0)),t0=val(c,ML[0],b0,ML[2]),f0=val(X,ML[0],b0,ML[2]);lineChart($('#fxcchart'),[{name:'TL',color:'#8a94a6',v:pp.map(z=>val(c,ML[0],z,ML[2])/t0*100)},{name:cur,color:'var(--co-ui)',v:pp.map(z=>val(X,ML[0],z,ML[2])/f0*100)}],{labels:pp.map(QS),fmt:v=>nf(v,0),height:240,ps:pp})}else $('#fxcchart').innerHTML='<p class="note">Endeks için pozitif başlangıç değeri yok.</p>';
  document.querySelectorAll('[data-fxc]').forEach(b=>b.onclick=()=>{state.fxC=b.dataset.fxc;renderFXCmp(c)});
  renderFX(c);fxTabsBind(c)}
const FXM=[['rev','Hasılat'],['gp','Brüt kâr'],['fv','FAVÖK'],['np','Net kâr'],['eq','Özkaynak'],['nd','Net borç'],['as','Toplam varlık']];
const fxNoRev=c=>!!c.noMargin,fxNoFv=c=>!!c.noMargin||c.grp==='Gayrimenkul';
function fxHTML(c){const cur=FXC[c.t];if(!cur||INS(c)||BANK(c))return '';const R=fxRows(c);if(R.length<2)return '';const [ad]=FXN[cur];
  const ms=FXM.filter(([k])=>R.some(r=>r[k]!=null)&&!(fxNoRev(c)&&(k==='rev'||k==='gp'))&&!(fxNoFv(c)&&k==='fv'));
  return `<div class="panel s12" id="fxpanel"><div class="ph"><h2 id="fxtitle">Döviz bazlı görünüm · ${esc(ad)}</h2><div class="controls"><span role="group" aria-label="Kalem">${ms.map(([k,l])=>`<button class="chip" data-fx="${k}">${esc(l)}</button>`).join('')}</span></div><span class="sub">${esc(c.t)}'nin fonksiyonel para birimi ${esc(ad)}: şirket kayıtlarını ${esc(ad)} ile tutar, TL tabloları çevrimle sunar ve TMS 29 (enflasyon muhasebesi) uygulamaz. Bu yüzden TL rakamlardaki büyümenin bir kısmı kurdan gelir; bu panel KAP'taki TL tabloları ${esc(FXN[cur][3])} geri çevirir.</span></div><div class="chart" id="fxchart"></div><div class="tw" id="fxtable"></div><p class="note" id="fxnote"></p></div>`}
function renderFX(c){if(!$('#fxchart'))return;const cur=FXC[c.t],[ad,sy]=FXN[cur],R=fxRows(c),btn=[...document.querySelectorAll('[data-fx]')];
  const k=btn.some(b=>b.dataset.fx===state.fxM)?state.fxM:btn[0].dataset.fx;btn.forEach(b=>{b.setAttribute('aria-pressed',b.dataset.fx===k);b.onclick=()=>{state.fxM=b.dataset.fx;renderFX(c)}});
  const L=FXM.find(x=>x[0]===k)[1],bal=k==='eq'||k==='nd'||k==='as',per=c.semi?'altı ay':'çeyrek',fm=v=>v==null?'—':fmtM(v)+' '+sy;
  $('#fxtitle').textContent=`Döviz bazlı görünüm · ${L} (${sy})`;
  barChart($('#fxchart'),R.map(r=>({p:r.p,label:QS(r.p),v:r[k],cl:{src:'calc'},tip:(bal?'Dönem sonu kuru ':'Dönem ortalama kuru ')+nf(bal?r.re:r.ra,4)+' TL/'+sy})),{fmt:fm,height:230,noSel:1});
  const T=R.slice(-8).reverse(),yo=(r,x)=>{const p0=(+r.p.slice(0,4)-1)+r.p.slice(4),o=R.find(z=>z.p===p0);return o&&o[x]!=null&&r[x]!=null&&o[x]>0?(r[x]/o[x]-1)*100:null};
  const ch=v=>v==null?'—':`<span style="color:${v<0?'var(--down)':'var(--up)'}">${v>0?'+':''}%${nf(v,1)}</span>`;
  const yoTL=r=>{const p0=(+r.p.slice(0,4)-1)+r.p.slice(4),o=R.find(z=>z.p===p0);return o&&o.revTL>0&&r.revTL!=null?(r.revTL/o.revTL-1)*100:null};
  const nR=fxNoRev(c),nF=fxNoFv(c);
  $('#fxtable').innerHTML=`<table class="t" style="margin-top:10px"><thead><tr><th>Dönem</th><th>Ort. kur</th>${nR?'':`<th>Hasılat (${sy})</th><th>Yıllık · ${sy}</th><th>Yıllık · TL</th>`}${nF?'':`<th>FAVÖK (${sy})</th><th>FAVÖK marjı</th>`}<th>Net kâr (${sy})</th><th>Özkaynak (${sy})</th>${nR?`<th>Özkaynak yıllık · ${sy}</th>`:''}</tr></thead><tbody>${T.map(r=>`<tr><td>${esc(QL(r.p))}</td><td>${nf(r.ra,2)}</td>${nR?'':`<td>${fm(r.rev)}</td><td>${ch(yo(r,'rev'))}</td><td>${ch(yoTL(r))}</td>`}${nF?'':`<td>${fm(r.fv)}</td><td>${r.fv!=null&&r.rev>0?'%'+nf(r.fv/r.rev*100,1):'—'}</td>`}<td>${fm(r.np)}</td><td>${fm(r.eq)}</td>${nR?`<td>${ch(yo(r,'eq'))}</td>`:''}</tr>`).join('')}</tbody></table>`;
  const coS=(DATA.fxco||{})[c.t];$('#fxnote').innerHTML=`${coS&&coS.cur===cur?`"Şirket açıklaması" rozetli kalemler şirketin kendi döviz tablosundan (${esc(coS.src.ad)}); diğerleri Sonar çevrimi. `:''}Sonar çevriminde gelir tablosu kalemleri (tek ${per}) dönemin ortalama kuruyla, bilanço kalemleri dönem sonu kuruyla çevrildi; kur: ay sonu ${FXN[cur][4]} kurları (Sonar makro verisi); ${per} ortalaması, ay sonu kurlarının ağırlıklı ortalaması. ${nF?'':'FAVÖK = esas faaliyet kârı + amortisman. '}Sonar çevrimiyle şirketin açıkladığı rakam arasında küçük fark olabilir (THYAO hasılatında %0,3'ün altında). ${nR?' Yatırım holdinginde hasılat ve marjlar gösterilmez.':'"Yıllık · TL" sütunu aynı dönemin TL büyümesi: iki sütun arasındaki fark kurun etkisidir.'}${c.grp==='Gayrimenkul'?' GYO\'da esas faaliyet kârı değerleme kazançlarını içerdiği için FAVÖK gösterilmez.':''}`}
/* ---------- havayolu: RASK – CASK makası (c.lines.unit) ---------- */
function spreadData(c){const L=c.lines?.unit;if(!L)return null;const R=k=>Object.keys(L.data[0]?.g||{}).find(n=>new RegExp(k).test(n));const kr=R('RASK'),kc=R('\\(CASK\\)')||R('CASK');if(!kr||!kc)return null;
  const D=L.data.filter(o=>o.g[kr]!=null&&o.g[kc]!=null).sort((a,b)=>a.p<b.p?-1:1).map(o=>({p:o.p,r:o.g[kr],c:o.g[kc],s:o.g[kr]-o.g[kc],src:o.src}));return D.length>=4?{L,D}:null}
function spreadHTML(c){const S=spreadData(c);if(!S)return '';const u=S.L.unit,l=S.D.at(-1),py=S.D.find(x=>x.p===(+l.p.slice(0,4)-1)+l.p.slice(4));
  return `<div class="panel s12" id="spreadpanel"><div class="ph"><h2>RASK – CASK makası</h2><span class="sub">Koltuk-km başına gelir (RASK) ve gider (CASK), ${esc(u)}. Çubuklar aradaki fark: pozitifse her koltuk-km kâr, negatifse zarar bırakıyor. ${esc(QL(l.p))}: RASK ${nf(l.r,2)}, CASK ${nf(l.c,2)} → makas ${l.s>=0?'+':'−'}${nf(Math.abs(l.s),2)}${py?` (bir yıl önce ${py.s>=0?'+':'−'}${nf(Math.abs(py.s),2)})`:''}.</span></div><div class="chart" id="spreadline"></div><div class="chart" id="spreadbar"></div><div class="legend" id="spreadleg"></div><p class="note">Arka plan: yaz sezonu (Ç2–Ç3, Nisan–Eylül) açık yeşil, kış sezonu (Ç1, Ç4) açık kırmızı; havayolu gelirleri yaz aylarında yükselir. Lejanttaki RASK ya da CASK'a tıklayınca o çizgi öne çıkar, öteki silikleşir; yeniden tıklayınca ikisi birden görünür. Kaynak: şirketin çeyreklik yatırımcı sunumları; son dönem <a href="${esc(l.src)}" target="_blank" rel="noopener">${esc(srcName(l.src)||'sunum')} ↗</a>. Sektöre özgü göstergelerdeki "Birim kâr" ile aynı hesap.</p></div>`}
const SP_HI='rgba(46,160,90,.09)',SP_LO='rgba(214,69,65,.08)',SP_R='#1f9d55',SP_C='#d64541';
function spBands(D,ml,bw,mt,h){return D.map((x,i)=>`<rect x="${ml+i*bw}" y="${mt}" width="${bw}" height="${h}" fill="${/-(06|09)$/.test(x.p)?SP_HI:SP_LO}"/>`).join('')}
function renderSpread(c){const S=spreadData(c);if(!S||!$('#spreadline'))return;const D=S.D,lab=D.map(x=>QS(x.p)),sel=(state.spSel||{})[c.t]||null;
  const ev=W=>Math.ceil(D.length/(W<560?6:12));
  // çizgiler
  {const el=$('#spreadline'),W=Math.max(320,el.clientWidth||700),H=210,ml=52,mr=12,mt=10,mb=26,bw=(W-ml-mr)/D.length,all=D.flatMap(x=>[x.r,x.c]),T=niceTicks(Math.min(...all),Math.max(...all)),t0=T[0],t1=T[T.length-1],y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb),x=i=>ml+i*bw+bw/2;
   let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="RASK ve CASK">`+spBands(D,ml,bw,mt,H-mt-mb);
   T.forEach(t=>{g+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-6}" y="${y(t)+4}" text-anchor="end">${esc(nf(t,1))}</text></g>`});
   const line=(k,col,on)=>`<polyline fill="none" stroke="${col}" stroke-width="${on?2.6:1.6}" stroke-opacity="${on?1:.22}" points="${D.map((d,i)=>x(i)+','+y(d[k])).join(' ')}"/>`+D.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d[k])}" r="${on?2.6:1.8}" fill="${col}" fill-opacity="${on?1:.22}"/>`).join('');
   const onR=!sel||sel==='r',onC=!sel||sel==='c';g+=(sel==='r'?line('c',SP_C,onC)+line('r',SP_R,onR):line('r',SP_R,onR)+line('c',SP_C,onC));
   D.forEach((d,i)=>{if(i%ev(W)===0||i===D.length-1)g+=`<g class="axis"><text x="${x(i)}" y="${H-6}" text-anchor="middle">${esc(lab[i])}</text></g>`});
   el.innerHTML=g+`<rect x="${ml}" y="${mt}" width="${W-ml-mr}" height="${H-mt-mb}" fill="transparent"/></svg>`;const sv=el.querySelector('svg');
   sv.addEventListener('mousemove',e=>{const r=sv.getBoundingClientRect(),i=Math.floor((svgVX(sv,e.clientX,W)-ml)/bw),d=D[i];if(!d){hideTip();return}
     showTip(e,`<div class="eyebrow">${esc(QL(d.p))} · ${/-(06|09)$/.test(d.p)?'yaz sezonu':'kış sezonu'}</div><span style="color:${SP_R}">RASK</span> <b>${nf(d.r,2)}</b> · <span style="color:${SP_C}">CASK</span> <b>${nf(d.c,2)}</b><br>Makas <b style="color:${d.s>=0?'var(--up)':'var(--down)'}">${d.s>=0?'+':'−'}${nf(Math.abs(d.s),2)}</b> ${esc(S.L.unit)}`)});sv.addEventListener('mouseleave',()=>{hideTip();qhSet(sv,null)})}
  // makas çubukları
  {const el=$('#spreadbar'),W=Math.max(320,el.clientWidth||700),H=150,ml=52,mr=12,mt=10,mb=26,vs=D.map(x=>x.s),T=niceTicks(Math.min(0,...vs),Math.max(0,...vs)),t0=T[0],t1=T[T.length-1],y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb),bw=(W-ml-mr)/D.length;
   let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="RASK eksi CASK">`+spBands(D,ml,bw,mt,H-mt-mb)+qbands(D.map(d=>d.p),0,i=>ml+i*bw,bw,mt,H-mt-mb);T.forEach(t=>{g+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-6}" y="${y(t)+4}" text-anchor="end">${esc(nf(t,1))}</text></g>`});
   g+=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)"/>`;
   D.forEach((x,i)=>{const yy=Math.min(y(x.s),y(0)),hh=Math.max(1,Math.abs(y(x.s)-y(0)));g+=`<rect class="bar" data-pk="${qkey(x.p)}" x="${ml+i*bw+bw*.18}" y="${yy}" width="${Math.max(2,bw*.64)}" height="${hh}" rx="1.5" fill="${x.s>=0?'var(--up)':'var(--down)'}"/>`;
     if(i%ev(W)===0||i===D.length-1)g+=`<g class="axis"><text x="${ml+i*bw+bw/2}" y="${H-6}" text-anchor="middle">${esc(lab[i])}</text></g>`});
   el.innerHTML=g+'</svg>';const sv=el.querySelector('svg');sv.addEventListener('mousemove',e=>{const r=sv.getBoundingClientRect(),i=Math.floor((svgVX(sv,e.clientX,W)-ml)/bw),x=D[i];if(!x){hideTip();qhSet(sv,null);return}qhSet(sv,qkey(x.p));
    showTip(e,`<div class="eyebrow">${esc(QL(x.p))}</div>RASK <b>${nf(x.r,2)}</b> · CASK <b>${nf(x.c,2)}</b><br>Makas <b style="color:${x.s>=0?'var(--up)':'var(--down)'}">${x.s>=0?'+':'−'}${nf(Math.abs(x.s),2)}</b> ${esc(S.L.unit)}`)});sv.addEventListener('mouseleave',()=>{hideTip();qhSet(sv,null)})}
  // lejant
  const it=(k,col,t)=>{const on=!sel||sel===k;return `<button type="button" class="spleg" data-sp="${k}" aria-pressed="${sel===k}" style="opacity:${on?1:.4};font-weight:${sel===k?700:500}"><i class="sw" style="background:${col}"></i>${t}</button>`};
  $('#spreadleg').innerHTML=it('r',SP_R,'RASK (birim gelir)')+it('c',SP_C,'CASK (birim maliyet)')+`<span><i class="sw" style="background:var(--up)"></i>Makas pozitif</span><span><i class="sw" style="background:var(--down)"></i>Makas negatif</span><span><i class="sw" style="background:${SP_HI};outline:1px solid rgba(46,160,90,.35)"></i>Yaz sezonu</span><span><i class="sw" style="background:${SP_LO};outline:1px solid rgba(214,69,65,.35)"></i>Kış sezonu</span>`;
  document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{state.spSel=state.spSel||{};state.spSel[c.t]=state.spSel[c.t]===b.dataset.sp?null:b.dataset.sp;renderSpread(c)})}
/* ---------- şirket sitesindeki yatırımcı sunumları (bekçi: bekci/sunum.py → açık depo bekci/sunumlar.json) ---------- */
const SNM_URL='https://raw.githubusercontent.com/cagriakkoc-dev/sonar/main/bekci/sunumlar.json';let SNM=null,snmP=null;
function snmLoad(){if(!snmP)snmP=VERI('sunumlar.json',SNM_URL).then(j=>SNM=j&&typeof j==='object'?j:{});return snmP}
function snmFill(){const el=document.getElementById('snm-slot');if(!el)return;const t=el.dataset.t;snmLoad().then(()=>{const e=document.getElementById('snm-slot');if(!e||e.dataset.t!==t)return;const S=SNM[t];
  // liste önce sitedeki sunum özetlerinden (YI takibi; 8 Ara 2026), eski bekçi listesi (S.liste) yalnız eksikleri tamamlar
  const C=BY[t],nk=n=>{const m=/^(\d{2})\.(\d{2})\.(\d{4})/.exec(n.date||'');return (m?m[3]+m[2]+m[1]:'')+String(n.id).padStart(11,'0')};
  const AYL=['ocak','şubat','mart','nisan','mayıs','haziran','temmuz','ağustos','eylül','ekim','kasım','aralık'];
  const ay=x=>{const m=/(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\s*(20\d\d)/i.exec(x||'');return m?m[2]+String(AYL.indexOf(m[1].toLocaleLowerCase('tr'))+1).padStart(2,'0'):null};
  const sk=n=>(ay(n.title)||nk(n).slice(0,6))+nk(n);  // sunumun ayı başlıkta varsa ona göre (geçmiş sunumlar aynı gün eklenmiş olabilir)
  const NS=(C?.news||[]).filter(n=>n.sunum).sort((a,b)=>sk(b)<sk(a)?-1:sk(b)>sk(a)?1:0),nOf=u=>NS.find(n=>n.sunum===u);
  const L0=NS.map(n=>({t:n.title,u:n.sunum,d:n.date,n}));
  (S?.liste||[]).forEach(x=>{if(L0.some(y=>y.u===x.u||(ay(y.t)&&ay(y.t)===ay(x.t))))return;L0.push(x)});
  if(!L0.length){e.innerHTML='';return}
  const L=L0.slice(0,4),sayfa=NS[0]?.sources?.[1]?.u||S?.sayfa||'';
  const N0=L[0].n||nOf(L[0].u);
  if(N0?.cards?.length&&!N0.social){snmOzet(e,t,C,N0,L,sayfa,S);return}   // sunum özeti infografikli (YI takibi, 8 Ara 2026)
  const F=N0?(N0.social?.tweets?N0.social.tweets.map(x=>x.card):(N0.cards||[])).filter(c=>c&&c.type==='facts'):[];
  e.innerHTML=`<div class="panel s12 nwl snm"><div class="ph"><h2>Yatırımcı sunumları</h2>${sayfa?`<a class="chip" href="${esc(sayfa)}" target="_blank" rel="noopener" style="text-decoration:none">Şirket sitesi ↗</a>`:''}</div>${S?.not?`<p class="note" style="margin:-4px 0 12px">${esc(S.not)}</p>`:''}${F.length?`<div class="snm-h"><div class="snm-hh"><b>Sunumdan öne çıkanlar · ${esc(N0.title.replace(/^Yatırımcı Sunumu\s*/,'').replace(/[()]/g,''))}</b><button class="chip" data-go="HABER-${t}-${N0.id}">Özeti oku →</button></div><div class="snm-cards">${F.map(c=>`<div class="snm-c"><span class="eyebrow">${esc(c.title)}</span>${c.rows.map(r=>`<div class="snm-r"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>`).join('')}</div></div>`:''}<div class="nwl-l">${L.map((x,i)=>{const n=x.n||nOf(x.u);const ey=`<span class="eyebrow">${i===0?'Son sunum':'Önceki'}${x.d?' · '+esc(x.d):x.g?' · eklendi '+esc(duyTarih(x.g)):''}${n?' · özetlendi':''}</span>`;
    return n?`<button class="nwl-i" data-go="HABER-${t}-${n.id}">${ey}<b>${esc(x.t)}</b><span>Özeti oku · <a href="${esc(x.u)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">sunumu aç ↗</a></span></button>`
      :`<a class="nwl-i" href="${esc(x.u)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">${ey}<b>${esc(x.t)} ↗</b><span>${x.kap?'KAP bildirimi':'Şirketin yatırımcı ilişkileri sayfası'}</span></a>`}).join('')}</div></div>`;
  e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))})}
/* Yatırımcı sunumu özeti paneli: son sunumun başlık cümlesi, infografik kartları (drawCardAt; bilanço özeti kartlarıyla aynı çizici)
   ve önceki sunumlar. Kartlar haber kaydının cards alanında (ir_takip.py; rakamlar sunum metniyle denetlenmiş). */
function snmOzet(e,t,C,N0,L,sayfa,S){
  const ay=(N0.title||'').replace(/^Yatırımcı Sunumu\s*/i,'').replace(/[()]/g,'');
  const ey=(x,i)=>`<span class="eyebrow">${i===0?'Son sunum':'Önceki'}${x.d?' · '+esc(x.d):x.g?' · eklendi '+esc(duyTarih(x.g)):''}${(x.n||null)?' · özetlendi':''}</span>`;
  const onc=L.slice(1).map((x,i)=>x.n?`<button class="nwl-i" data-go="HABER-${t}-${x.n.id}">${ey(x,i+1)}<b>${esc(x.t)}</b><span>Özeti oku · <a href="${esc(x.u)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">sunumu aç ↗</a></span></button>`
    :`<a class="nwl-i" href="${esc(x.u)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">${ey(x,i+1)}<b>${esc(x.t)} ↗</b><span>Şirketin yatırımcı ilişkileri sayfası</span></a>`).join('');
  e.innerHTML=`<div class="panel s12 snm snmoz"><div class="ph"><h2>Yatırımcı sunumu özeti${ay?' · '+esc(ay):''}</h2><span class="badge" style="color:var(--accent)">Yapay zekâ desteğiyle · ${esc(N0.date||'')}</span>${sayfa?`<a class="chip" href="${esc(sayfa)}" target="_blank" rel="noopener" style="text-decoration:none">Şirket sitesi ↗</a>`:''}</div>
    <p class="ozt-h" style="margin:0 0 14px">${esc(N0.headline)}</p>
    <div class="snmoz-k">${N0.cards.map((k,i)=>`<figure><canvas data-snc="${i}" width="1080" height="1350" role="img" aria-label="${esc(k.title||'')}"></canvas></figure>`).join('')}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 4px"><button class="chip" data-go="HABER-${t}-${N0.id}">Özeti aç · tüm maddeler →</button><a class="chip" href="${esc(N0.sunum)}" target="_blank" rel="noopener" style="text-decoration:none">Sunumu aç ↗</a></div>
    <p class="note" style="margin:6px 0 0">${esc(N0.note||'')} Kaynak: şirketin yatırımcı sunumu.</p>
    ${onc?`<h3 style="margin:18px 0 8px;font-size:15px">Önceki sunumlar</h3><div class="nwl-l">${onc}</div>`:''}</div>`;
  e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  const HS={...N0,social:{tweets:N0.cards.map(card=>({card}))}};
  (document.fonts?.ready||Promise.resolve()).then(()=>{const k=C.summary;C.summary=HS;try{N0.cards.forEach((_,i)=>{const cv=e.querySelector(`[data-snc="${i}"]`);if(cv)drawCardAt(C,i,cv)})}catch(x){console.warn('sunum kartı',x)}C.summary=k})}
function newsPanelHTML(c){const AY=['ocak','şubat','mart','nisan','mayıs','haziran','temmuz','ağustos','eylül','ekim','kasım','aralık'];const sa=n=>{const m=n.sunum&&/(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\s*(20\d\d)/i.exec(n.title||'');return m?m[2]+String(AY.indexOf(m[1].toLocaleLowerCase('tr'))+1).padStart(2,'0'):'000000'};const nk=n=>{const m=/^(\d{2})\.(\d{2})\.(\d{4})/.exec(n.date||'');return (m?m[3]+m[2]+m[1]:'')+sa(n)+String(n.id).padStart(11,'0')};  /* aynı gün eklenen geçmiş sunumlar ayına göre */const N=(c.news||[]).slice().sort((a,b)=>nk(b)<nk(a)?-1:nk(b)>nk(a)?1:0).slice(0,4);if(!N.length)return '';
  return `<div class="panel s12 nwl"><div class="ph"><h2>${N.some(n=>n.sunum)?'Son haberler ve sunum özetleri':N.some(n=>n.ir)?'Son haberler':'KAP\'tan son haberler'}</h2><button class="chip" data-go="HABERLER-${c.t}">Tüm ${esc(c.t)} yazıları →</button></div><div class="nwl-l">${N.map(n=>`<button class="nwl-i" data-go="HABER-${c.t}-${n.id}"><span class="eyebrow">${esc(n.date)} · ${esc(n.tur||'Haber')}</span><b>${esc(newsTitle(c,n))}</b><span>${esc(n.headline)}</span></button>`).join('')}</div></div>`}
/* ---------- ANHYT ---------- */
function anhytPanels(c){
  const po=c.peerOther,pn=PEERN[po]||po,sn=PEERN[c.t]||c.t,pc=BY[po]?.color||'#e44825';
  return `${c.mon?.length?`<div class="panel s12" id="monpanel"><div class="ph"><h2 id="montitle">Prim üretimi</h2><div class="controls"><span role="group" aria-label="Görünüm"><button class="chip" data-mv="yil">Yıllar karşılaştırmalı</button><button class="chip" data-mv="ay">Aylık</button></span><select id="monsel" aria-label="Dönem"></select></div></div><div class="chart" id="monchart"></div><div class="legend" id="monleg"></div><p class="note" id="monnote"></p></div>`:''}
  <div class="panel s12" id="techpanel"><div class="ph"><h2 id="techtitle">Teknik gelir</h2><div class="controls"><button class="chip" data-tk="gelir">Teknik gelir</button><button class="chip" data-tk="kar">Teknik kâr</button><span style="width:10px"></span><button class="chip" data-tm="q">Tek çeyrek</button><button class="chip" data-tm="ytd">Yılbaşından birikimli</button></div></div><div class="chart" id="techchart"></div><div class="legend" id="techleg"></div><p class="note" id="technote"></p></div>
  <div class="panel s12"><div class="ph"><h2>Değerleme</h2></div><div class="smalls" id="valsm"></div><ul class="list" style="margin-top:10px"><li><b>Hayat teknik marjı</b>: son 4 çeyrek hayat teknik kârı / son 4 çeyrek hayat net kazanılmış primi.</li><li><b>Emeklilik teknik marjı</b>: son 4 çeyrek emeklilik teknik kârı / son 4 çeyrek emeklilik teknik geliri. İki marj da raporlarda ayrı bir kalem olarak geçmez; raporlanan kalemlerden hesaplanır.</li>${c.unavailable.map(u=>`<li><b>${esc(u[0])}</b>: ${esc(u[1])}</li>`).join('')}</ul></div>
  <div class="panel s12"><div class="ph"><h2>Rakiple karşılaştır · ${esc(pn)}</h2><div class="controls"><select id="peersel" aria-label="Gösterge">${c.peerMetrics.map(m=>`<option value="${esc(m.key)}">${esc(m.label)}</option>`).join('')}</select></div></div><div class="chart" id="peerchart"></div><div class="legend"><span><i class="sw" style="background:var(--co-ui)"></i>${esc(sn)}</span><span><i class="sw" style="background:${pc}"></i>${esc(pn)}</span></div><p class="note" id="peernote"></p></div>`;
}
const AYL=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
function drawMon(c){
  const M=c.mon,mv=state.monView||'yil',last=M[M.length-1],lm=+last.p.slice(5);const sel=$('#monsel');
  document.querySelectorAll('[data-mv]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.mv===mv);b.onclick=()=>{state.monView=b.dataset.mv;drawMon(c)}});
  const srcL=u=>u?` <a href="${esc(u)}" target="_blank" rel="noopener">Kaynak: aylık prim üretimi özel durum açıklaması ↗</a>`:'';
  if(mv==='ay'){sel.hidden=true;$('#montitle').textContent='Aylık prim üretimi';$('#monleg').innerHTML='';
    barChart($('#monchart'),M.map(m=>({p:m.p,label:m.p.slice(2).replace('-','/'),v:m.m,cl:{src:'sr'}})),{color:c.color,height:220});
    $('#monnote').innerHTML=`Hayat + hayat dışı. Şirketin aylık açıklamalarındaki birikimli tutarların farkı; ${M.length} ay, boşluk yok.`+srcL(last.src);return}
  sel.hidden=false;const n=state.monN||lm;
  sel.innerHTML=AYL.map((a,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${i===0?'Ocak':'Ocak–'+a} · ${i+1} aylık</option>`).join('');sel.onchange=()=>{state.monN=+sel.value;drawMon(c)};
  const yrs=[...new Set(M.map(m=>+m.p.slice(0,4)))].sort();
  const rows=yrs.map(y=>{const ms=M.filter(m=>+m.p.slice(0,4)===y&&+m.p.slice(5)<=n);const full=ms.length===n;
    const life=ms.reduce((a,m)=>a+(m.life||0),0),non=ms.reduce((a,m)=>a+(m.nonlife||0),0),tot=ms.length?ms[ms.length-1].cum:null;return {y,full,life,non,tot:full?tot:null,src:ms.length?ms[ms.length-1].src:null}});
  rows.forEach((r,i)=>{const pv=rows[i-1];r.yoy=pv&&pv.tot&&r.tot!=null?(r.tot/pv.tot-1)*100:null});
  $('#montitle').textContent=`Prim üretimi · ${n===1?'Ocak':'Ocak–'+AYL[n-1]} (${n} aylık), yıllara göre`;
  const el=$('#monchart'),W=Math.max(320,el.clientWidth||700),H=250,ml=54,mr=10,mt=24,mb=40;const R=rows.filter(r=>r.tot!=null);
  const tk=niceTicks(0,Math.max(...R.map(r=>r.tot),1),5),T1=tk[tk.length-1],yv=v=>mt+(T1-v)/T1*(H-mt-mb),bw=(W-ml-mr)/rows.length,cl='var(--co-ui)',cn='#d58a20';
  let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Yıllara göre birikimli prim üretimi">`;
  tk.forEach(t=>{g+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${yv(t)}" y2="${yv(t)}"/><g class="axis"><text x="${ml-6}" y="${yv(t)+4}" text-anchor="end">${T1>=1000?nf(t/1000,T1>=5000?0:1)+' Mr':nf(t,0)+' Mn'}</text></g>`});
  rows.forEach((r,i)=>{const x=ml+i*bw+bw*.2,w=bw*.6,cx=x+w/2;
    if(r.tot==null){g+=`<g class="axis"><text x="${cx}" y="${H-mb+16}" text-anchor="middle">${r.y}</text><text x="${cx}" y="${yv(0)-6}" text-anchor="middle" style="fill:var(--muted)">veri yok</text></g>`;return}
    const y1=yv(r.life),y2=yv(r.life+r.non);
    g+=`<rect x="${x}" y="${y1}" width="${w}" height="${yv(0)-y1}" rx="2" fill="${cl}"/>`;if(r.non>0)g+=`<rect x="${x}" y="${y2}" width="${w}" height="${Math.max(.8,y1-y2)}" fill="${cn}"/>`;
    g+=`<text x="${cx}" y="${yv(r.tot)-6}" text-anchor="middle" style="font:600 11px var(--f-mono);fill:var(--fg)">${fmtM(r.tot)}</text>`;
    g+=`<g class="axis"><text x="${cx}" y="${H-mb+16}" text-anchor="middle">${r.y}</text></g>`;
    if(r.yoy!=null)g+=`<text x="${cx}" y="${H-mb+31}" text-anchor="middle" style="font:600 10.5px var(--f-mono);fill:var(${r.yoy>=0?'--up':'--down'})">${r.yoy>=0?'+':'−'}%${nf(Math.abs(r.yoy),1)}</text>`});
  el.innerHTML=g+'</svg>';const svg=el.querySelector('svg');
  svg.addEventListener('mousemove',e=>{const b=svg.getBoundingClientRect(),i=Math.floor((svgVX(svg,e.clientX,W)-ml)/bw),r=rows[i];if(!r||r.tot==null){hideTip();return}
    showTip(e,`<div class="eyebrow">${r.y} · ${n===1?'Ocak':'Ocak–'+AYL[n-1]}</div><div>Toplam: <b>${fmtM(r.tot)} TL</b></div><div><span class="sw" style="background:${cl}"></span> Hayat: ${fmtM(r.life)} TL</div><div><span class="sw" style="background:${cn}"></span> Hayat dışı: ${fmtM(r.non)} TL</div>${r.yoy!=null?`<div>Önceki yılın aynı dönemine göre: <b class="${r.yoy>=0?'up':'down'}">${r.yoy>=0?'+':'−'}%${nf(Math.abs(r.yoy),1)}</b></div>`:''}<div class="note" style="margin-top:4px;color:var(--muted)">Kaynak: ${r.y} aylık prim üretimi açıklaması</div>`)});
  svg.addEventListener('mouseleave',hideTip);
  $('#monleg').innerHTML=`<span><i class="sw" style="background:${cl}"></i>Hayat</span><span><i class="sw" style="background:${cn}"></i>Hayat dışı</span>`;
  const miss=rows.filter(r=>r.tot==null).map(r=>r.y);
  $('#monnote').innerHTML=`Yılbaşından seçilen aya kadar birikimli brüt prim üretimi, nominal TL. Sütun altındaki oran önceki yılın aynı dönemine göre değişim. ${miss.length?`${miss.join(', ')} için bu dönemin verisi henüz açıklanmadı. `:''}`+srcL(last.src);
}
function renderAnhyt(c){
  if(c.mon?.length)drawMon(c);
  const tm=state.techMode||'q',tk0=state.techKind||'gelir';
  document.querySelectorAll('[data-tm]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tm===tm);b.onclick=()=>{state.techMode=b.dataset.tm;drawTech()}});
  document.querySelectorAll('[data-tk]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tk===tk0);b.onclick=()=>{state.techKind=b.dataset.tk;drawTech()}});
  function drawTech(){const tm=state.techMode||'q',kind=state.techKind||'gelir';
   document.querySelectorAll('[data-tm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tm===tm));document.querySelectorAll('[data-tk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tk===kind));
   const el=$('#techchart');let rows,ser;
   if(kind==='gelir'){ser=[{k:'bes',n:'BES (emeklilik teknik geliri)',c:'var(--co-ui)'},{k:'nonbes',n:'BES dışı (hayat + hayat dışı)',c:'#d58a20'}];rows=c.tech.map(t=>({p:t.p,bes:t.bes,nonbes:t.nonbes}));
     if(tm==='ytd'){const acc={};rows=rows.map(r=>{const y=r.p.slice(0,4);acc[y]=acc[y]||{b:0,n:0};acc[y].b+=r.bes;acc[y].n+=r.nonbes;return {p:r.p,bes:acc[y].b,nonbes:acc[y].n}})}
     $('#technote').textContent=c.techNote||'Teknik gelir: BES = emeklilik teknik geliri; BES dışı = hayat ve hayat dışı teknik gelir.';}
   else{ser=[{k:'lt',n:'Hayat teknik kârı',c:'var(--co-ui)'},{k:'pt',n:'Emeklilik teknik kârı',c:'#d58a20'}];rows=c.periods.map(p=>({p,lt:val(c,'life_technical_profit',p,tm==='q'?'q':'ytd'),pt:val(c,'pension_technical_profit',p,tm==='q'?'q':'ytd')}));
     $('#technote').textContent='Teknik kâr (teknik bölüm dengesi): hayat ve emeklilik branşlarının teknik gelirlerinden teknik giderler düşüldükten sonra kalan tutar. Konsolide rapor.';}
   $('#techtitle').textContent=(kind==='gelir'?'Teknik gelir: BES ve BES dışı':'Teknik kâr: hayat ve emeklilik')+' · '+(tm==='q'?'tek çeyrek':'yılbaşından birikimli');
   $('#techleg').innerHTML=ser.map(x=>`<span><i class="sw" style="background:${x.c}"></i>${esc(x.n)}</span>`).join('');
   const pos=r=>ser.reduce((a,x)=>a+Math.max(0,r[x.k]||0),0),neg=r=>ser.reduce((a,x)=>a+Math.min(0,r[x.k]||0),0);
   const W=Math.max(320,el.clientWidth||800),H=240,ml=56,mr=8,mb=26,mt=12;const tk=niceTicks(Math.min(0,...rows.map(neg)),Math.max(...rows.map(pos)));const t0=tk[0],t1=tk[tk.length-1];const bw=(W-ml-mr)/rows.length;const y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb);
   let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${kind==='gelir'?'Teknik gelir':'Teknik kâr'} grafiği">`;tk.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-6}" y="${y(t)+4}" text-anchor="end">${fmtC(t)}</text></g>`});
   s+=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)"/>`;
   const every=Math.ceil(rows.length/(W<560?5:10));const QV=qvaried(rows.map(r=>r.p));if(QV)s+=qbands(rows.map(r=>r.p),0,i=>ml+i*bw,bw,mt,H-mt-mb);
   rows.forEach((r,i)=>{const x=ml+i*bw+bw*.15,w=bw*.7;let up=0,dn=0;const pk=QV?` data-pk="${qkey(r.p)}"`:'';ser.forEach(se=>{const v=r[se.k];if(v==null)return;if(v>=0){s+=`<rect${pk} x="${x}" y="${y(up+v)}" width="${w}" height="${Math.max(.5,y(up)-y(up+v))}" fill="${se.c}"/>`;up+=v}else{s+=`<rect${pk} x="${x}" y="${y(dn)}" width="${w}" height="${Math.max(.5,y(dn+v)-y(dn))}" fill="${se.c}" fill-opacity=".7"/>`;dn+=v}});
     if((i%every===0&&rows.length-1-i>=every*.6)||i===rows.length-1)s+=`<g class="axis"><text x="${x+w/2}" y="${H-6}" text-anchor="middle">${QS(r.p)}</text></g>`});
   el.innerHTML=s+'</svg>';const svg=el.querySelector('svg');
   svg.addEventListener('mousemove',e=>{const rr=svg.getBoundingClientRect();const i=Math.floor((svgVX(svg,e.clientX,W)-ml)/bw);const r=rows[i];if(!r){hideTip();qhSet(svg,null);return}if(QV)qhSet(svg,qkey(r.p));const tot=ser.reduce((a,x)=>a+(r[x.k]||0),0);
     showTip(e,`<div class="eyebrow">${esc(QL(r.p))} · ${tm==='q'?'tek çeyrek':'birikimli'}</div>`+ser.map(x=>`<div><span class="sw" style="background:${x.c}"></span> ${esc(x.n)}: <b>${esc(fmtM(r[x.k]))}</b>${tot>0&&r[x.k]!=null?` <span style="color:var(--muted)">(%${nf(r[x.k]/tot*100,1)})</span>`:''}</div>`).join('')+`<div style="margin-top:4px">Toplam: <b>${esc(fmtM(tot))}</b></div>`)});
   svg.addEventListener('mouseleave',hideTip);}
  drawTech();
  const V=c.val;$('#valsm').innerHTML=[['pe','F/K','x'],['pb','PD/DD','x'],['dy','Temettü verimi','%'],['roe','Özkaynak kârlılığı','%'],['lm','Hayat teknik marjı','%'],['pm','Emeklilik teknik marjı','%'],['eps','Hisse başı kâr','TL']].map(([k,l,u])=>{const last=[...V].reverse().find(v=>v[k]!=null);const firstNull=V.filter(v=>v[k]==null).length;return `<div class="small"><h4>${l}</h4><div class="v">${last?nf(last[k],2)+(u==='TL'?' TL':u):'—'}</div>${spark(V.map(v=>v[k]),{w:200,h:56,labels:V.map(v=>QL(v.p)),unit:u==='TL'?' TL':u})}<div class="note" style="margin:0">${last?QL(last.p):''}${firstNull?` · ilk ${firstNull} dönem: son 12 ay için 2020 verisi gerekir`:''}</div></div>`}).join('');
  {const lv=V[V.length-1];if(lv.note)$('#valsm').insertAdjacentHTML('afterend',`<p class="note">${esc(QL(lv.p))}: ${esc(lv.note)}</p>`)}
  const ps=$('#peersel');ps.value=state.peer;const draw=()=>{state.peer=ps.value;const P=c.periods;const get=co=>c.peers.find(x=>x.co===co&&x.key===ps.value)?.s||{};const po=c.peerOther;const a=get(c.t),b=get(po);const ac=c.peers.find(x=>x.co===c.t&&x.key===ps.value)?.cons||{};const L=P[P.length-1];
    const sers=[{name:PEERN[c.t]||c.t,color:'var(--co-ui)',v:P.map(p=>a[p]??null)},{name:PEERN[po]||po,color:BY[po]?.color||'#e44825',v:P.map(p=>b[p]??null),na:P.map(p=>p===L&&b[p]==null?'Henüz açıklanmadı':null)}];
    if(ac[L]!=null&&a[L]==null){const vv=P.map(p=>p===L?ac[L]:p===P[P.length-2]?a[p]??null:null);sers.push({name:(PEERN[c.t]||c.t)+' · konsolide (solo rapor bekleniyor)',color:'var(--co-ui)',v:vv,mark:P.map(p=>p===L?'var(--panel)':null),dash:true})}
    lineChart($('#peerchart'),sers,{labels:P.map(QS),fmt:v=>fmtM(v),ps:P});
    $('#peernote').textContent=c.peerNote||'Konsolide olmayan raporlar; iki şirket aynı kapsamda. Akım kalemleri tek çeyrek tutarıdır.'};ps.onchange=draw;draw();
}
/* ---------- rakiple karşılaştır (sanayi şirketleri) ---------- */
const PEERM=[['revenue','Hasılat · tek çeyrek','tl'],['gross_profit','Brüt kâr · tek çeyrek','tl'],['operating_profit','Esas faaliyet kârı · tek çeyrek','tl'],['net_profit','Dönem net kârı · tek çeyrek','tl'],
 ['gm_q','Brüt marj · tek çeyrek','%'],['om_q','Esas faaliyet marjı · tek çeyrek','%'],['nm_q','Net marj · tek çeyrek','%'],
 ['assets','Toplam varlıklar','tl'],['equity','Toplam özkaynak','tl'],['cash','Nakit ve benzerleri','tl'],
 ['r_mcap','Piyasa değeri (çeyrek sonu)','tl'],['r_pddd','PD/DD','x'],['r_fk','F/K · son 4 çeyrek','x'],['r_eqr','Özkaynak / varlık','%'],
 ['x_exp','Yurt dışı satışların net satışa payı · YB','%'],
 ['k_Üretim · tek çeyrek','Üretim adedi · tek çeyrek','adet'],['k_Yurt içi satış · tek çeyrek','Yurt içi satış adedi · tek çeyrek','adet'],['k_İhracat · tek çeyrek','İhracat adedi · tek çeyrek','adet']];
function peerVal(c,key,p){
  const q=m=>val(c,m,p,'q');
  if(key==='gm_q'||key==='om_q'||key==='nm_q'){const r=q('revenue'),n=q({gm_q:'gross_profit',om_q:'operating_profit',nm_q:c.fin.net_profit_parent?'net_profit_parent':'net_profit'}[key]);return r&&n!=null?n/r*100:null}
  if(key.startsWith('r_')){const R=(c.rat||[]).find(r=>r.p===p);return R?R[key.slice(2)]??null:null}
  if(key==='x_exp'){const M=(c.mix||[]).find(m=>m.p===p&&m.k==='y'&&m.meas==='revenue');if(!M)return null;const g=M.g,yd=g['Yurt dışı satış'],yi=g['Yurt içi satış'];if(yd==null||yi==null)return null;const net=Object.entries(g).filter(([k])=>!/Finans/.test(k)).reduce((a,[,v])=>a+v,0);return net?yd/net*100:null}
  if(key.startsWith('k_')){const K=(c.kpi||[]).find(k=>k.p===p&&k.m===key.slice(2));return K?K.v:null}
  if(BAL.has(key))return val(c,key,p,'b');
  return q(key);
}
function peerHTML(c){const o=BY[c.peerOther];if(!o||INS(c))return '';
  const avail=PEERM.filter(([k])=>[c,o].every(x=>x.periods.some(p=>peerVal(x,k,p)!=null)));
  return `<div class="panel s12" id="peerpanel"><div class="ph"><h2>Rakiple karşılaştır · ${esc(o.name)}</h2><div class="controls"><select id="peersel2" aria-label="Gösterge">${avail.map(([k,l])=>`<option value="${esc(k)}">${esc(l)}</option>`).join('')}</select><button class="chip" data-go="${o.t}">${esc(o.t)} sayfası →</button></div></div>
   <div class="chart" id="peerchart2"></div><div class="legend"><span><i class="sw" style="background:${c.color}"></i>${esc(c.name)}</span><span><i class="sw" style="background:${o.color}"></i>${esc(o.name)}</span></div>
   <div class="tw" style="margin-top:14px"><table class="t" id="peertab"></table></div><p class="note" id="peernote2"></p></div>`}
function renderPeerInd(c){const o=BY[c.peerOther];const sel=$('#peersel2');if(!o||!sel)return;
  $('#peerpanel').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  const P=[...new Set([...c.periods,...o.periods])].sort();
  if(state.peerInd&&[...sel.options].some(x=>x.value===state.peerInd))sel.value=state.peerInd;
  const draw=()=>{state.peerInd=sel.value;const k=sel.value,u=(PEERM.find(m=>m[0]===k)||[])[2];
    const fmt=u==='tl'?(v=>Math.abs(v)>=1000?nf(v/1000,1)+' Mr':nf(v,0)+' Mn'):u==='%'?(v=>nf(v,1)+'%'):u==='x'?(v=>nf(v,2)+'x'):(v=>nf(v,1)+' bin');
    lineChart($('#peerchart2'),[{name:c.name,color:c.color,v:P.map(p=>peerVal(c,k,p))},{name:o.name,color:o.color,v:P.map(p=>peerVal(o,k,p))}],{labels:P.map(QS),fmt,ps:P})};
  sel.onchange=draw;draw();
  // son ortak dönem tablosu
  const L=P.filter(p=>c.periods.includes(p)&&o.periods.includes(p)).pop();
  const s4=(x,m)=>{const i=x.periods.indexOf(L);const q=x.periods.slice(i-3,i+1).map(p=>val(x,m,p,'q'));return i>=3&&q.every(v=>v!=null)?q.reduce((a,b)=>a+b,0):null};
  const lastDiv=x=>{const d=(x.div||[]).filter(d=>!d.part).pop();return d?d.gy:null};
  const lastMs=x=>{const s=(x.ms||[]).filter(s=>s.obs?.length);const t=s.find(s=>/T[üu]rkiye/.test(s.label)&&!/\(.*kadar\)/.test(s.label))||s[0];return t?[t.obs[t.obs.length-1][1],t.obs[t.obs.length-1][0],t.label]:null};
  const rows=[['Hasılat · son 4 çeyrek',x=>fmtM(s4(x,'revenue'))],['Net kâr · son 4 çeyrek',x=>fmtM(s4(x,x.fin.net_profit_parent?'net_profit_parent':'net_profit'))],
   ['Net marj · son 4 çeyrek',x=>{const r=s4(x,'revenue'),n=s4(x,x.fin.net_profit_parent?'net_profit_parent':'net_profit');return r&&n!=null?nf(n/r*100,1)+'%':'—'}],
   ['Brüt marj · '+QS(L)+' tek çeyrek',x=>{const v=peerVal(x,'gm_q',L);return v==null?'—':nf(v,1)+'%'}],
   ['Esas faaliyet marjı · '+QS(L)+' tek çeyrek',x=>{const v=peerVal(x,'om_q',L);return v==null?'—':nf(v,1)+'%'}],
   ['Yurt dışı satış payı · '+QS(L)+' YB',x=>{const v=peerVal(x,'x_exp',L);return v==null?'—':nf(v,1)+'%'}],
   ['Toplam özkaynak',x=>fmtM(val(x,'equity',L,'b'))],['Özkaynak / varlık',x=>{const v=peerVal(x,'r_eqr',L);return v==null?'—':nf(v,1)+'%'}],
   ['Piyasa değeri ('+QS(L)+' sonu)',x=>fmtM(peerVal(x,'r_mcap',L))],['PD/DD',x=>{const v=peerVal(x,'r_pddd',L);return v==null?'—':nf(v,2)+'x'}],['F/K · son 4 çeyrek',x=>{const v=peerVal(x,'r_fk',L);return v==null?'—':nf(v,1)+'x'}],
   ['Son temettü verimi (brüt)',x=>{const v=lastDiv(x);return v==null?'—':nf(v,2)+'%'}],
   ['Türkiye pazar payı (son açıklama)',x=>{const m=lastMs(x);return m?nf(m[0],1)+'% · '+esc(m[1]):'—'}]];
  $('#peertab').innerHTML=`<thead><tr><th>${esc(QL(L))}</th><th>${esc(c.t)}</th><th>${esc(o.t)}</th></tr></thead><tbody>${rows.map(([l,f])=>`<tr><td>${l}</td><td>${f(c)}</td><td>${f(o)}</td></tr>`).join('')}</tbody>`;
  $('#peernote2').textContent=(c.peerNote||'')+' Akım kalemleri tek çeyrek tutarıdır; TMS 29 dönemlerinde her rapor kendi tarihinin fiyat esasındadır. Pazar payı satırında iki şirketin kaynağı ve kapsamı farklı olabilir (şirket sayfasındaki notlara bakın).';
}
/* ---------- compare ---------- */
const CMP={A1CAP:'#2f6db5',A1YEN:'#4338ca',AAGYO:'#9e372d',ACSEL:'#b91c1c',ADEL:'#4338ca',ADESE:'#a16207',ADGYO:'#2d9e62',AEFES:'#a15a2a',AFYON:'#c08a4a',AGESA:'#f18220',AGHOL:'#a1912a',AGROT:'#7c2d12',AGYO:'#9c2d9e',AHGAZ:'#542aa1',AHSGY:'#9e2d46',AKBNK:'#d71920',AKCNS:'#e0664a',AKENR:'#b91c1c',AKFGY:'#9e2d39',AKFIS:'#b91c1c',AKFYE:'#2aa16b',AKGRT:'#8a4baf',AKHAN:'#c2410c',AKMGY:'#539e2d',AKSA:'#1fae6b',AKSEN:'#322aa1',AKSGY:'#c2185b',AKSUE:'#155e75',AKYHO:'#155e75',ALARK:'#442aa1',ALBRK:'#8c1d40',ALBTN:'#8a4baf',ALCAR:'#155e75',ALCTL:'#4d7c0f',ALFAS:'#c2410c',ALGYO:'#7c9e2d',ALKA:'#4338ca',ALKIM:'#4338ca',ALKLC:'#c2410c',ALTNY:'#9b2aa1',ALVES:'#1f6feb',ANELE:'#a16207',ANGEN:'#be185d',ANHYT:'#3d8bff',ANSGR:'#00248f',ARASE:'#b91c1c',ARCLK:'#e2001a',ARDYZ:'#4338ca',ARENA:'#15803d',ARFYE:'#1f6feb',ARMGD:'#8a4baf',ARSAN:'#c2410c',ARTMS:'#15803d',ARZUM:'#be185d',ASELS:'#004b87',ASGYO:'#9e762d',ASTOR:'#a12a75',ASUZU:'#6d4c9f',ATAGY:'#859e2d',ATAKP:'#be185d',ATATP:'#6d28d9',ATATR:'#155e75',ATEKS:'#4d7c0f',ATLAS:'#6d28d9',ATSYH:'#7c2d12',AVGYO:'#9e2d76',AVHOL:'#b91c1c',AVOD:'#4338ca',AVPGY:'#9b7be0',AVTUR:'#c2410c',AYCES:'#7c2d12',AYDEM:'#4d7c0f',AYEN:'#0369a1',AYES:'#8d6e63',AYGAZ:'#003da5',AZTEK:'#c2410c',BAGFS:'#1f6feb',BAHKM:'#155e75',BAKAB:'#4338ca',BALAT:'#c2410c',BALSU:'#0369a1',BANVT:'#8a4baf',BARMA:'#a16207',BASCM:'#8a9a3c',BASGZ:'#699e2d',BAYRK:'#0e7c86',BEGYO:'#2d9e42',BERA:'#4338ca',BESLR:'#0e7c86',BESTE:'#0e7c86',BETAE:'#155e75',BEYAZ:'#a16207',BFREN:'#ad1457',BIENY:'#a16207',BIGCH:'#be185d',BIGEN:'#1f6feb',BIGTK:'#7c2d12',BIMAS:'#e30613',BINBN:'#be185d',BINHO:'#a12a7f',BIOEN:'#1f6feb',BIZIM:'#be185d',BKRGY:'#9e2d51',BLCYT:'#0e7c86',BLUME:'#1f6feb',BMSCH:'#00897b',BMSTL:'#00796b',BNTAS:'#0e7c86',BOBET:'#c2410c',BORLS:'#4338ca',BORSK:'#0369a1',BOSSA:'#6d28d9',BRISA:'#d84315',BRKO:'#0369a1',BRKSN:'#b91c1c',BRKVY:'#a16207',BRLSM:'#6d28d9',BRMEN:'#0369a1',BRSAN:'#0b5d3b',BRYAT:'#2a5ca1',BSOKE:'#a35fb8',BTCIM:'#5b8def',BUCIM:'#2e9e8f',BULGS:'#4338ca',BURCE:'#a0522d',BURVA:'#15803d',BVSAN:'#15803d',BYDNR:'#15803d',CANTE:'#2a8da1',CASA:'#1f6feb',CATES:'#c2410c',CCOLA:'#e41e2b',CELHA:'#37474f',CEMAS:'#0e7c86',CEMTS:'#6a4c93',CEMZY:'#4d7c0f',CEOEM:'#155e75',CGCAM:'#7c2d12',CIMSA:'#3a6fb0',CLEBI:'#0e7c86',CMBTN:'#4338ca',CMENT:'#d4a72c',CONSE:'#0e7c86',COSMO:'#4338ca',CRDFA:'#0e7c86',CRFSA:'#a16207',CUSAN:'#4338ca',CVKMD:'#772aa1',CWENE:'#a12a64',DAGI:'#0e7c86',DAPGM:'#be185d',DARDL:'#a16207',DCTTR:'#15803d',DENGE:'#15803d',DERHL:'#155e75',DERIM:'#be185d',DESA:'#be185d',DESPC:'#155e75',DEVA:'#0369a1',DGATE:'#4d7c0f',DGGYO:'#8f9e2d',DGNMO:'#b91c1c',DIRIT:'#6d28d9',DITAS:'#5d7a2a',DMRGD:'#b91c1c',DMSAS:'#4338ca',DNISI:'#0369a1',DOAS:'#1f4e9c',DOFER:'#155e75',DOFRB:'#15803d',DOGUB:'#4e7d2b',DOHOL:'#2aa15a',DOKTA:'#455a64',DSTKF:'#c2410c',DUNYH:'#be185d',DURDO:'#0e7c86',DURKN:'#4d7c0f',DYOBY:'#0e7c86',DZGYO:'#9e2d49',EBEBK:'#15803d',ECILC:'#8fa12a',ECOGR:'#155e75',ECZYT:'#6da12a',EDATA:'#0369a1',EDIP:'#0e7c86',EFOR:'#4338ca',EGEEN:'#2e7d32',EGEGY:'#9e2d57',EGEPO:'#0e7c86',EGGUB:'#a1852a',EGPRO:'#0369a1',EGSER:'#4338ca',EKDMR:'#7b5e2a',EKGYO:'#2d9e8d',EKIM:'#a16207',EKIZ:'#be185d',EKOS:'#0369a1',EKSUN:'#be185d',ELITE:'#0e7c86',EMKEL:'#155e75',EMNIS:'#4d7c0f',EMPAE:'#7c2d12',ENDAE:'#8a4baf',ENERY:'#2a34a1',ENJSA:'#e2001a',ENKAI:'#77a12a',ENPRA:'#155e75',ENSRI:'#0369a1',ENTRA:'#2a50a1',EPLAS:'#be185d',ERBOS:'#9c6b00',ERCB:'#b5651d',EREGL:'#1a4f8b',ERSU:'#4338ca',ESCAR:'#1f6feb',ESCOM:'#8a4baf',ESEN:'#155e75',ETILR:'#4338ca',ETYAT:'#6d28d9',EUHOL:'#0369a1',EUKYO:'#8a4baf',EUPWR:'#1f6feb',EUREN:'#a12a77',EUYO:'#6d28d9',EYGYO:'#9e2d78',FADE:'#0369a1',FLAP:'#4338ca',FMIZP:'#8d6e63',FONET:'#6d28d9',FORMT:'#15803d',FORTE:'#0e7c86',FRIGO:'#8a4baf',FRMPL:'#8a4baf',FROTO:'#4fb3e8',FZLGY:'#9e2d6b',GARAN:'#00a67e',GARFA:'#155e75',GATEG:'#15803d',GEDIK:'#c0392b',GEDZA:'#7c2d12',GENIL:'#0e7c86',GENKM:'#155e75',GENTS:'#c2410c',GEREL:'#4338ca',GESAN:'#8a4baf',GIPTA:'#c2410c',GLBMD:'#1f8a70',GLCVY:'#c2410c',GLRMK:'#642aa1',GLRYH:'#15803d',GLYHO:'#2a65a1',GMTAS:'#0e7c86',GOKNR:'#15803d',GOLDA:'#0369a1',GOLTS:'#7fb03f',GOODY:'#1565c0',GOZDE:'#0369a1',GRNYO:'#15803d',GRSEL:'#a12a3a',GRTHO:'#155e75',GSDDE:'#15803d',GSDHO:'#a16207',GUBRF:'#2aa146',GUNDG:'#a16207',GWIND:'#a12a5a',GZNMI:'#15803d',HALKB:'#00539f',HATEK:'#6d28d9',HATSN:'#a16207',HDFGS:'#a16207',HEDEF:'#0e7c86',HEKTS:'#2aa15e',HKTM:'#7c2d12',HLGYO:'#9e2d94',HOROZ:'#6d28d9',HRKET:'#4338ca',HTTBT:'#6d28d9',HUBVC:'#7c2d12',HUNER:'#4d7c0f',HURGZ:'#c2410c',ICBCT:'#a16207',ICUGS:'#b91c1c',IDGYO:'#2d539e',IEYHO:'#15803d',IHAAS:'#8a4baf',IHEVA:'#be185d',IHGZT:'#8a4baf',IHLAS:'#15803d',IHLGM:'#8a4baf',IHYAY:'#7c2d12',IMASM:'#a16207',INDES:'#b91c1c',INFO:'#e08e0b',INGRM:'#4338ca',INTEK:'#6d28d9',INTEM:'#15803d',INVEO:'#a16207',INVES:'#1f6feb',ISBIR:'#1f6feb',ISCTR:'#0b2f6b',ISDMR:'#2f6db5',ISFIN:'#155e75',ISGSY:'#0369a1',ISGYO:'#1d4f91',ISKPL:'#0369a1',ISMEN:'#e3a21a',ISSEN:'#be185d',ISVEA:'#0369a1',ISYAT:'#8a4baf',IZENR:'#1f6feb',IZFAS:'#a16207',IZINV:'#1f6feb',IZMDC:'#16708a',JANTS:'#f9a825',KAPLM:'#7c2d12',KARCL:'#4d7c0f',KAREL:'#c2410c',KARSN:'#0e7c86',KARTN:'#8a4baf',KATMR:'#a1992a',KAYSE:'#0369a1',KBORU:'#be185d',KCAER:'#c0392b',KCHOL:'#1a3e74',KENT:'#be185d',KERVN:'#c2410c',KFEIN:'#4d7c0f',KGYO:'#809e2d',KIMMR:'#be185d',KLGYO:'#2d9e57',KLKIM:'#0e7c86',KLMSN:'#6d28d9',KLNMA:'#6d28d9',KLRHO:'#a16207',KLSER:'#155e75',KLSYN:'#c2410c',KLYPV:'#a16207',KMPUR:'#6d28d9',KNFRT:'#7c2d12',KOCMT:'#5b6770',KONKA:'#155e75',KONTR:'#8a4baf',KONYA:'#c45a8a',KOPOL:'#a16207',KORDS:'#2aa18b',KOTON:'#15803d',KPEKS:'#6d28d9',KRDMD:'#8b1a1a',KRGYO:'#2d9e42',KRONT:'#7c2d12',KRPLS:'#0e7c86',KRSTL:'#1f6feb',KRTEK:'#a16207',KRVGD:'#0e7c86',KSTUR:'#155e75',KTLEV:'#b91c1c',KTSKR:'#c2410c',KUTPO:'#c2410c',KUVVA:'#7c2d12',KUYAS:'#4338ca',KZBGY:'#2d6b9e',KZGYO:'#9e2d5a',LIDER:'#15803d',LIDFA:'#4d7c0f',LILAK:'#be185d',LINK:'#4d7c0f',LKMNH:'#15803d',LMKDC:'#6e7f99',LOGO:'#b91c1c',LRSHO:'#15803d',LUKSK:'#155e75',LXGYO:'#3c2d9e',LYDHO:'#4d7c0f',LYDYE:'#be185d',MAALT:'#4338ca',MACKO:'#b91c1c',MAGEN:'#7c2d12',MAKIM:'#b91c1c',MAKTK:'#0369a1',MANAS:'#15803d',MARBL:'#155e75',MARMR:'#0369a1',MARTI:'#6d28d9',MASFN:'#155e75',MAVI:'#2aa13e',MCARD:'#0e7c86',MEDTR:'#0369a1',MEGAP:'#be185d',MEGMT:'#155e75',MEKAG:'#4338ca',MEPET:'#155e75',MERCN:'#c2410c',MERIT:'#b91c1c',MERKO:'#1f6feb',METEN:'#4d7c0f',METRO:'#1f6feb',MEYSU:'#7c2d12',MGROS:'#f39200',MHRGY:'#9e512d',MIATK:'#0e7c86',MMCAS:'#8a4baf',MNDRS:'#4338ca',MNDTR:'#6d28d9',MOBTL:'#0369a1',MOGAN:'#155e75',MOPAS:'#b91c1c',MPARK:'#2a34a1',MRGYO:'#679e2d',MRSHL:'#4d7c0f',MSGYO:'#2d9e74',MTRKS:'#a16207',MTRYO:'#0369a1',MZHLD:'#c2410c',NATEN:'#15803d',NETAS:'#c2410c',NETCD:'#a16207',NIBAS:'#0369a1',NTGAZ:'#a16207',NTHOL:'#6d28d9',NUGYO:'#9e2d78',NUHCM:'#4a9fd1',OBAMS:'#2a52a1',OBASE:'#4d7c0f',ODAS:'#a1342a',ODINE:'#c2410c',OFSYM:'#0e7c86',ONCSM:'#4d7c0f',ONRYT:'#0e7c86',ORCAY:'#4d7c0f',ORGE:'#6d28d9',ORMA:'#7c2d12',ORZAX:'#8a4baf',OSMEN:'#7b4fa0',OSTIM:'#b91c1c',OTKAR:'#c62828',OTTO:'#4d7c0f',OYAKC:'#d0743c',OYAYO:'#c2410c',OYLUM:'#6d28d9',OYYAT:'#d0743c',OZATD:'#8a4baf',OZGYO:'#9e2d74',OZKGY:'#6b2d9e',OZRDN:'#15803d',OZSUB:'#6d28d9',OZYSR:'#4d7c0f',PAGYO:'#2d679e',PAHOL:'#a1a12a',PAMEL:'#8a4baf',PAPIL:'#1f6feb',PARSN:'#00838f',PASEU:'#4d7c0f',PATEK:'#4338ca',PCILT:'#6d28d9',PEKGY:'#5c2d9e',PENGD:'#7c2d12',PENTA:'#4338ca',PETKM:'#0067b1',PETUN:'#0369a1',PGSUS:'#fdb913',PINSU:'#155e75',PKART:'#6d28d9',PKENT:'#15803d',PLTUR:'#b91c1c',PNLSN:'#be185d',PNSUT:'#a16207',POLHO:'#1f6feb',POLTK:'#15803d',PRDGS:'#a16207',PRKAB:'#0369a1',PRKME:'#a16207',PRZMA:'#15803d',PSDTC:'#1f6feb',PSGYO:'#2d6d9e',QNBFK:'#15803d',QNBTR:'#0369a1',QUAGR:'#4338ca',QUICK:'#7c2d12',RALYH:'#7c2d12',RAYSG:'#1f6feb',REEDR:'#6d28d9',RGYAS:'#e0782b',RNPOL:'#155e75',RODRG:'#155e75',RTALB:'#6d28d9',RUBNS:'#be185d',RUZYE:'#4338ca',RYGYO:'#379e2d',RYSAS:'#a12a34',SAFKR:'#be185d',SAHOL:'#003b71',SAMAT:'#4d7c0f',SANEL:'#a16207',SANFM:'#7c2d12',SANKO:'#be185d',SARAE:'#a16207',SARKY:'#4d7c0f',SASA:'#322aa1',SAYAS:'#0369a1',SDTTR:'#7c2d12',SEGMN:'#a16207',SEGYO:'#679e2d',SEKFK:'#4d7c0f',SEKUR:'#6d28d9',SELEC:'#4338ca',SELVA:'#b91c1c',SERNT:'#be185d',SEYKM:'#be185d',SILVR:'#155e75',SISE:'#00539b',SKBNK:'#a16207',SKTAS:'#be185d',SKYLP:'#155e75',SKYMD:'#8a4baf',SMART:'#0e7c86',SMRTG:'#7c2d12',SMRVA:'#0369a1',SNGYO:'#9e2d96',SNICA:'#0e7c86',SNPAM:'#b91c1c',SODSN:'#a16207',SOHOE:'#4d7c0f',SOKE:'#15803d',SOKM:'#692aa1',SONME:'#be185d',SRVGY:'#4b2d9e',SSAAT:'#1f6feb',SUMAS:'#be185d',SUNTK:'#0e7c86',SURGY:'#929e2d',SUWEN:'#0e7c86',SVGYO:'#2d699e',TABGD:'#2aa175',TARKM:'#4338ca',TATEN:'#b91c1c',TATGD:'#b91c1c',TAVHL:'#2a3ca1',TBORG:'#c2410c',TCELL:'#ffc72c',TCKRC:'#7ba12a',TDGYO:'#9e2d67',TEHOL:'#be185d',TEKTU:'#155e75',TERA:'#3a9bd9',TEZOL:'#a16207',TGSAS:'#be185d',THYAO:'#c8102e',TKFEN:'#542aa1',TKNKA:'#be185d',TKNSA:'#4338ca',TLMAN:'#0369a1',TMPOL:'#8a4baf',TMSN:'#0e7c86',TNZTP:'#155e75',TOASO:'#d6457a',TRALT:'#a1402a',TRCAS:'#b91c1c',TRENJ:'#a13c2a',TRGYO:'#2e8b57',TRHOL:'#6d28d9',TRILC:'#6d28d9',TRMET:'#a12a3a',TSGYO:'#9e2d74',TSKB:'#00788a',TTKOM:'#0a2a87',TTRAK:'#22b8cf',TUCLK:'#1f6feb',TUKAS:'#362aa1',TUPRS:'#e5484d',TUREX:'#8a4baf',TURGG:'#7c2d12',TURSG:'#d81e1e',UCAYM:'#8a4baf',UFUK:'#4338ca',ULAS:'#c2410c',ULKER:'#e30613',ULUFA:'#155e75',ULUSE:'#15803d',ULUUN:'#6d28d9',UMPAS:'#c2410c',UNLU:'#0369a1',USAK:'#155e75',USHOL:'#155e75',VAKBN:'#f1b434',VAKFA:'#4338ca',VAKFN:'#0e7c86',VAKKO:'#15803d',VANGD:'#15803d',VBTYZ:'#be185d',VERTU:'#8a4baf',VERUS:'#8a4baf',VESBE:'#7c2d12',VESTL:'#562aa1',VEYAS:'#4d7c0f',VKFYO:'#4d7c0f',VKGYO:'#2d339e',VKING:'#0e7c86',VRGYO:'#3c9e2d',VSNMD:'#8a4baf',YAPRK:'#c2410c',YATAS:'#8a4baf',YAYLA:'#15803d',YBTAS:'#0369a1',YEOTK:'#155e75',YESIL:'#4d7c0f',YGGYO:'#9e2d4f',YIGIT:'#a16207',YKBNK:'#004990',YKSLN:'#546e7a',YONGA:'#7c2d12',YUNSA:'#7c2d12',YYAPI:'#4338ca',YYLGD:'#155e75',ZEDUR:'#7c2d12',ZERGY:'#2d9e66',ZGYO:'#8d2d9e',ZOREN:'#a1952a',ZRGYO:'#2d3c9e'};
/* ---------- karşılaştırma seçimi (sektör içi, elle) ---------- */
const SSEL=(()=>{try{return JSON.parse(localStorage.getItem('sonar-secsel')||'{}')||{}}catch(e){return {}}})();
const topMc=(all,n)=>{const mc=c=>{const r=(c.rat||[]).at(-1)||{};return r.mcap??(c.val||[]).at(-1)?.mcap??0};return [...all].sort((a,b)=>mc(b)-mc(a)).slice(0,n).map(c=>c.t)};
const selOf=(k,all)=>{const s=(SSEL[k]||[]).filter(t=>all.some(c=>c.t===t));if(s.length)return s;return all.length>12?topMc(all,10):all.map(c=>c.t)};
const selSave=(k,arr,all)=>{if(arr.length>=all.length&&all.length<=12)delete SSEL[k];else SSEL[k]=arr;try{localStorage.setItem('sonar-secsel',JSON.stringify(SSEL))}catch(e){}};
function selPickHTML(k,all,sel){if(all.length<2)return '';const n=sel.length,N=all.length;
  return `<div class="spick" role="group" aria-label="Karşılaştırılacak şirketler"><div class="sph"><b>Karşılaştır</b><span>${n===N?`${N} şirketin tümü seçili`:`${n} / ${N} şirket seçili`}</span>${N>12?`<button class="chip" data-spt="1">Piyasa değerine göre ilk 10</button>`:''}<button class="chip" data-spa="1"${n===N?' disabled':''}>Tümünü seç</button></div>
   <div class="spl">${all.map(c=>{const on=sel.includes(c.t);return `<button class="tk spk" style="--c:${c.color}" data-sp="${c.t}" aria-pressed="${on}" title="${esc(c.name)} · ${on?'karşılaştırmadan çıkar':'karşılaştırmaya ekle'}"><i class="ck" aria-hidden="true">${on?'✓':''}</i><i class="dot"></i>${c.t}</button>`}).join('')}</div>
   <p class="note" style="margin:6px 0 0">Şirkete tıklayarak ekleyin ya da çıkarın; çift tıklayınca yalnız o şirket seçili kalır. Tablo, grafikler ve oran analizi seçime göre yenilenir; seçim bu tarayıcıda hatırlanır.${N>12?' Kalabalık sektörlerde başlangıçta piyasa değeri en büyük 10 şirket seçilidir.':''}</p></div>`}
function selPickBind(k,all,re){const root=app.querySelector('.spick');if(!root)return;let tm=null;
  root.querySelectorAll('[data-sp]').forEach(b=>{b.onclick=()=>{clearTimeout(tm);tm=setTimeout(()=>{const t=b.dataset.sp;let s=selOf(k,all);s=s.includes(t)?s.filter(x=>x!==t):[...s,t];if(!s.length)return;selSave(k,all.map(c=>c.t).filter(x=>s.includes(x)),all);re()},220)};
    b.ondblclick=()=>{clearTimeout(tm);selSave(k,[b.dataset.sp],all);re()}});
  const a=root.querySelector('[data-spa]');if(a)a.onclick=()=>{selSave(k,all.map(c=>c.t),all);re()};const tp=root.querySelector('[data-spt]');if(tp)tp.onclick=()=>{selSave(k,topMc(all,10),all);re()}}
function renderCompare(){
  document.documentElement.style.setProperty('--co','var(--accent)');
  const gAll=state.cmpg?COS.filter(c=>!INS(c)&&grpKey(c.grp||'')===state.cmpg):[];const gSel=state.cmpg?selOf(state.cmpg,gAll):[];
  const inds=COS.filter(c=>!INS(c)&&(!state.cmpg||grpKey(c.grp||'')===state.cmpg&&gSel.includes(c.t)));
  const row=c=>{const P=c.periods,L=P[P.length-1],R=c.rat[c.rat.length-1];const np=c.fin.net_profit_parent?'net_profit_parent':'net_profit';const sumQ=m=>{const q=P.slice(isSemi(c)?-2:-4).map(p=>val(c,m,p,'q'));return q.every(v=>v!=null)?q.reduce((a,b)=>a+b,0):null};
    return {c,L,rev4:sumQ(BANK(c)?'nii':NL(c)?'gross_written_premiums':'revenue'),np4:sumQ(np),R}};
  const rows=inds.map(row);const allB=inds.length&&inds.every(BANK),allN=inds.length&&inds.every(NL);
  const insr=COS.filter(c=>INS(c)&&(!state.cmpg||grpKey(c.grp||'')===state.cmpg)).map(c=>({c,av:c.val[c.val.length-1]}));
  app.innerHTML=`<section class="hero"><div><div class="eyebrow">${NUMTR(COS.length)} şirket · son açıklanan dönem</div><h1>Yan yana <span>karşılaştırma</span></h1><p class="intro">Son dört çeyrek toplamları, değerleme çarpanları ve marjlar. Sigorta şirketleri (Anadolu Hayat, AgeSA) farklı bilanço yapısı nedeniyle ayrı satırlarda, kendi göstergeleriyle verilir.</p><div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px" role="group" aria-label="Şirket grubu"><button class="chip" data-cg="" aria-pressed="${!state.cmpg}">Tümü</button>${GRPS.filter(g=>COS.filter(c=>c.grp===g&&!INS(c)).length>1).map(g=>`<button class="chip" data-cg="${grpKey(g)}" aria-pressed="${state.cmpg===grpKey(g)}">${esc(g)}</button>`).join('')}</div>${state.cmpg?selPickHTML(state.cmpg,gAll,gSel):'<p class="note" style="margin:8px 0 0">Bir sektör seçin; ardından karşılaştırılacak şirketleri tek tek işaretleyebilirsiniz.</p>'}</div><div class="integrity"><h3>Not</h3><p class="note" style="margin:0">TMS 29 sonrası dönemlerde her rapor kendi tarihinin alım gücüyle yayımlanır. Son dört çeyrek toplamı farklı fiyat esaslarındaki çeyrekleri içerebilir; karşılaştırma yönü göstermek içindir.</p></div></section>
  <div class="grid"><div class="panel s12"><div class="ph"><h2>Özet tablo</h2></div><div class="tw"><table class="t"><thead><tr><th>Şirket</th><th>Dönem</th><th>${allB?'Net faiz geliri':allN?'Brüt yazılan prim':'Hasılat'} · son 4Ç</th><th>Net kâr · son 4Ç</th><th>Net marj · 4Ç</th><th>PD/DD</th><th>F/K</th><th>Özkaynak/varlık</th><th>Piyasa değeri</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><button class="tk" style="--c:${r.c.color}" data-go="${r.c.t}"><i class="dot"></i>${r.c.t}</button></td><td>${QS(r.L)}</td><td${BANK(r.c)&&!allB?' title="Bankada net faiz geliri"':NL(r.c)&&!allN?' title="Sigortada brüt yazılan prim"':''}>${fmtM(r.rev4)}${BANK(r.c)&&!allB?' <small style="color:var(--muted)">NFG</small>':NL(r.c)&&!allN?' <small style="color:var(--muted)">BYP</small>':''}</td><td>${fmtM(r.np4)}</td><td>${BANK(r.c)?'<span title="Bankalarda hasılat tanımı yok; özkaynak kârlılığı banka sayfasında">n/a</span>':NL(r.c)?'<span title="Sigortada hasılat tanımı yok; birleşik oran şirket sayfasında">n/a</span>':r.c.grp==='Aracı kurum'?'<span title="Aracı kurum hasılatı menkul kıymet işlem tutarını içerir">n/a</span>':r.c.noMargin?'<span title="Yatırım holdingi: kâr iştiraklerden gelir, hasılata oranı anlamlı değil">n/a</span>':pct(r.rev4&&r.np4!=null?r.np4/r.rev4*100:null)}</td><td>${r.R.pddd==null?'—':nf(r.R.pddd,2)+'x'}</td><td>${r.R.fk==null?'—':nf(r.R.fk,1)+'x'}</td><td>${pct(r.R.eqr)}</td><td>${fmtM(r.R.mcap)}</td></tr>`).join('')}
  ${insr.map(({c:an,av})=>`<tr><td><button class="tk" style="--c:${an.color}" data-go="${an.t}"><i class="dot"></i>${an.t}</button></td><td>${QS(av.p)}</td><td colspan="2" style="font-family:var(--f-body);text-align:left;color:var(--muted)">Sigorta: prim ve teknik kâr ölçüleri için şirket sayfası</td><td>—</td><td>${nf(av.pb,2)}x</td><td>${nf(av.pe,1)}x</td><td>—</td><td>${fmtM(av.mcap)}</td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="panel s6"><div class="ph"><h2>PD/DD tarihçesi</h2></div><div class="chart" id="cmp1"></div><div class="legend">${inds.map(c=>`<span><i class="sw" style="background:${CMP[c.t]}"></i>${c.t}</span>`).join('')}</div></div>
  <div class="panel s6"><div class="ph"><h2>Net marj · yılbaşından birikimli</h2><span class="sub">Aracı kurumlar hariç.</span></div><div class="chart" id="cmp2"></div><div class="legend">${inds.filter(c=>c.grp!=='Aracı kurum'&&!BANK(c)&&!NL(c)).map(c=>`<span><i class="sw" style="background:${CMP[c.t]}"></i>${c.t}</span>`).join('')}</div></div></div>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));app.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>{state.cmpg=b.dataset.cg;renderCompare();renderSide()});
  if(state.cmpg)selPickBind(state.cmpg,gAll,()=>renderCompare());
  const P=[...new Set(inds.flatMap(c=>c.periods))].sort();const pv=(c,k)=>P.map(p=>c.rat.find(r=>r.p===p)?.[k]??null);
  lineChart($('#cmp1'),inds.map(c=>({name:c.t,color:CMP[c.t],v:pv(c,'pddd')})),{labels:P.map(QS),fmt:v=>nf(v,2)+'x',ps:P});
  lineChart($('#cmp2'),inds.filter(c=>c.grp!=='Aracı kurum'&&!BANK(c)&&!NL(c)).map(c=>({name:c.t,color:CMP[c.t],v:pv(c,'nm')})),{labels:P.map(QS),fmt:v=>nf(v,1)+'%',ps:P});
}
/* ---------- sektör ---------- */
const GRPS=[...new Set(COS.map(c=>c.grp).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
const grpKey=g=>g.toLocaleUpperCase('tr').replace(/Ç/g,'C').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/İ/g,'I').replace(/[^A-Z0-9]+/g,'');
const isSemi=c=>c.periods.every(p=>/-(06|12)$/.test(p));
function secRow(c){const P=c.periods,L=P[P.length-1],ins=INS(c),R=ins?(()=>{const v=(c.val||[]).at(-1)||{};return {pddd:v.pb,fk:v.pe,mcap:v.mcap}})():(c.rat||[]).at(-1)||{},n=isSemi(c)?2:4,np=c.fin.net_profit_parent?'net_profit_parent':'net_profit',rk=ins||NL(c)?'gross_written_premiums':BANK(c)?'nii':'revenue';
  const sQ=m=>{const q=P.slice(-n).map(p=>val(c,m,p,'q'));return q.length===n&&q.every(v=>v!=null)?q.reduce((a,b)=>a+b,0):null};
  const prevY=String(+L.slice(0,4)-1)+L.slice(4);const r1=val(c,rk,L,'q'),r0=T29(c)?prevAdj(c,rk,prevY,L,'q',val(c,rk,prevY,'q')).v:(c.fin[rk]?.[L]?.qp??val(c,rk,prevY,'q'));
  const rev=sQ(rk),net=sQ(np),gq=ins||BANK(c)||NL(c)?null:val(c,'gross_profit',L,'q');
  const eq=val(c,c.fin.equity_parent?'equity_parent':'equity',L,'v');
  return {c,L,rev,net,roe:(BANK(c)||NL(c))&&R.roe!=null?R.roe:eq>0&&net!=null?net/eq*100:null,nm:c.noMargin||NL(c)?null:rev&&net!=null?net/rev*100:null,gm:c.noMargin?null:r1&&gq!=null?gq/r1*100:null,yoy:r0&&r1!=null&&r0>0?(r1/r0-1)*100:null,pddd:R.pddd??null,fk:R.fk??null,mcap:R.mcap??null,semi:n===2}}
/* ---------- sektör oran analizi ---------- */
const SMG=[['deg','Değerleme'],['kar','Kârlılık'],['buy','Büyüme'],['bil','Bilanço'],['ver','Verimlilik'],['tem','Temettü'],['enf','Enflasyon etkisi'],['ozel','Sektöre özel']];
const BUY_NOTE=' TMS 29 uygulayan şirketlerde reel (geçen yılın tutarı aynı fiyat esasında; enflasyon düşülmüş). Bankalar, sigortacılar ve TMS 29 uygulamayan şirketlerde nominal.';
const SMET=[
 {k:'comb',g:'kar',l:'Birleşik oran',u:'%',lo:1,nl:1,d:'Son 4 çeyrek (gerçekleşen tazminat + faaliyet giderleri) / kazanılmış prim, hayat dışı, reasürör payı düşülmüş. 100\'ün altı teknik kâr demektir.'},
 {k:'lr',g:'kar',l:'Hasar/prim',u:'%',lo:1,nl:1,d:'Son 4 çeyrek gerçekleşen tazminat / kazanılmış prim (hayat dışı, net).'},
 {k:'er',g:'ver',l:'Gider oranı',u:'%',lo:1,nl:1,d:'Son 4 çeyrek faaliyet giderleri / kazanılmış prim (hayat dışı).'},
 {k:'ret',g:'bil',l:'Prim tutma oranı',u:'%',neu:1,nl:1,d:'Son 4 çeyrek brüt yazılan primin reasüröre devredilmeyen payı.'},
 {k:'g_gwp',g:'buy',l:'Brüt prim · yıllık',u:'%c',nl:1,d:'Son çeyreğin brüt yazılan primi, geçen yılın aynı çeyreğine göre.'},
 {k:'nim',g:'kar',l:'Net faiz geliri / aktif',u:'%',bank:1,d:'Son 4 çeyrek net faiz geliri / ortalama toplam aktif. Bankanın faiz marjının yaklaşık ölçüsü.'},
 {k:'cir',g:'ver',l:'Gider / gelir',u:'%',lo:1,bank:1,d:'Yılbaşından bu yana personel ve diğer faaliyet giderleri / faaliyet brüt kârı. Düşük değer daha verimli demektir.'},
 {k:'cor',g:'bil',l:'Risk maliyeti',u:'%',lo:1,bank:1,d:'Son 4 çeyrek beklenen zarar karşılıkları / ortalama krediler.'},
 {k:'ldr',g:'bil',l:'Kredi / mevduat',u:'%',neu:1,bank:1,d:'Dönem sonu krediler / mevduat.'},
 {k:'g_nii',g:'buy',l:'Net faiz geliri · yıllık',u:'%c',bank:1,d:'Son çeyreğin net faiz geliri, geçen yılın aynı çeyreğine göre.'},
 {k:'g_fee',g:'buy',l:'Ücret ve komisyon · yıllık',u:'%c',bank:1,d:'Son çeyreğin net ücret ve komisyon gelirleri, geçen yılın aynı çeyreğine göre.'},
 {k:'fk',g:'deg',l:'F/K',u:'x',lo:1,d:'Piyasa değeri / son 4 çeyrek ana ortaklık net kârı. Düşük değer, kâra göre ucuz demektir. Zarar eden şirkette hesaplanmaz.'},
 {k:'pddd',g:'deg',l:'PD/DD',u:'x',lo:1,d:'Piyasa değeri / ana ortaklık özkaynağı (defter değeri).'},
 {k:'fdfavok',g:'deg',l:'FD/FAVÖK',u:'x',lo:1,nb:1,d:'Şirket değeri (piyasa değeri + net borç) / son 4 çeyrek FAVÖK. Borç yapısından bağımsız değerleme ölçüsü.'},
 {k:'fds',g:'deg',l:'FD/Satışlar',u:'x',lo:1,nb:1,d:'Şirket değeri / son 4 çeyrek hasılat.'},
 {k:'mcap',g:'deg',l:'Piyasa değeri',u:'TL',neu:1,d:'Çeyrek sonu son işlem günü piyasa değeri, milyon TL.'},
 {k:'gm',g:'kar',l:'Brüt marj',u:'%',nb:1,d:'Son 4 çeyrek brüt kâr / hasılat.'},
 {k:'fm',g:'kar',l:'FAVÖK marjı',u:'%',nb:1,d:'Son 4 çeyrek FAVÖK (esas faaliyet kârı + amortisman) / hasılat.'},
 {k:'om',g:'kar',l:'Esas faaliyet marjı',u:'%',nb:1,d:'Son 4 çeyrek esas faaliyet kârı / hasılat.'},
 {k:'nm',g:'kar',l:'Net marj',u:'%',nb:1,d:'Son 4 çeyrek net kâr / hasılat.'},
 {k:'roe',g:'kar',l:'Özkaynak kârlılığı (ROE)',u:'%',d:'Son 4 çeyrek ana ortaklık net kârı / dönem sonu ana ortaklık özkaynağı (bankalarda ve sigorta şirketlerinde ortalama özkaynak).'},
 {k:'roa',g:'kar',l:'Aktif kârlılığı (ROA)',u:'%',d:'Son 4 çeyrek net kâr / dönem sonu toplam varlıklar.'},
 {k:'g_rev',g:'buy',l:'Hasılat · yıllık',u:'%c',d:'Son çeyreğin hasılatı, geçen yılın aynı çeyreğine göre (raporun karşılaştırma sütunu, aynı fiyat esası).'},
 {k:'g_gp',g:'buy',l:'Brüt kâr · yıllık',u:'%c',nb:1,d:'Son çeyreğin brüt kârı, geçen yılın aynı çeyreğine göre.'},
 {k:'g_op',g:'buy',l:'Esas faaliyet kârı · yıllık',u:'%c',d:'Son çeyreğin esas faaliyet kârı, geçen yılın aynı çeyreğine göre. Önceki dönem zararsa hesaplanmaz.'},
 {k:'g_np',g:'buy',l:'Net kâr · yıllık',u:'%c',d:'Son çeyreğin net kârı, geçen yılın aynı çeyreğine göre. Önceki dönem zararsa hesaplanmaz.'},
 {k:'ndf',g:'bil',l:'Net borç / FAVÖK',u:'x',lo:1,nb:1,d:'Net borç / son 4 çeyrek FAVÖK. Eksi değer net nakit demektir.'},
 {k:'nde',g:'bil',l:'Net borç / özkaynak',u:'x',lo:1,nb:1,d:'Net borç / toplam özkaynak.'},
 {k:'eqr',g:'bil',l:'Özkaynak / varlık',u:'%',d:'Toplam özkaynak / toplam varlıklar. Yüksek değer düşük kaldıraç demektir.'},
 {k:'lev',g:'bil',l:'Yükümlülük / özkaynak',u:'x',lo:1,d:'(Kısa + uzun vadeli yükümlülükler) / toplam özkaynak.'},
 {k:'cr',g:'bil',l:'Cari oran',u:'x',d:'Dönen varlıklar / kısa vadeli yükümlülükler.'},
 {k:'cashr',g:'bil',l:'Nakit oranı',u:'x',d:'Nakit ve benzerleri / kısa vadeli yükümlülükler.'},
 {k:'at',g:'ver',l:'Aktif devir hızı',u:'x',nb:1,d:'Son 4 çeyrek hasılat / toplam varlıklar. Varlıkların ne kadar satış ürettiğini gösterir.'},
 {k:'dy',g:'tem',l:'Temettü verimi',u:'%',snap:1,d:'Son tamamlanan yıl ödenen brüt temettü / bir önceki yıl sonu piyasa değeri.'},
 {k:'po',g:'tem',l:'Dağıtma oranı',u:'%',snap:1,d:'Bir yılda ödenen toplam nakit temettü / bir önceki yılın ana ortaklık net kârı.'},
 {k:'mgp',g:'enf',l:'Parasal kazanç / net kâr',u:'%',neu:1,d:'Son 4 çeyrek net parasal pozisyon kazancı (kaybı) / net kâr. TMS 29 etkisinin kârdaki payı; eksi değer kayıp demektir.'}];
SMET.push(
 {k:'fdcap',g:'ozel',l:'FD / klinker kapasitesi',u:'TLt',lo:1,d:'Şirket değeri (piyasa değeri + net borç) / yıllık klinker üretim kapasitesi; ton başına TL. Çimentoda büyüklükten bağımsız en yaygın değerleme ölçüsü. Kapasite şirketin son faaliyet raporundan veya finansal raporundan.'},
 {k:'cap',g:'ozel',l:'Klinker kapasitesi',u:'mt',neu:1,snap:1,d:'Yıllık klinker üretim kapasitesi, milyon ton (şirketin raporlarından; kaynak tablonun altında).'},
 {k:'rpu',g:'ozel',l:'Araç başına hasılat',u:'bTL',d:'Son çeyrek hasılat / satılan araç (yurt içi + ihracat), bin TL. Ürün karması ve fiyatlamayı gösterir.'},
 {k:'exu',g:'ozel',l:'İhracat payı · adet',u:'%',neu:1,d:'Son çeyrekte ihracat / toplam satış adedi.'},
 {k:'exr',g:'ozel',l:'İhracat payı · hasılat',u:'%',neu:1,d:'Son dönemde yurt dışı satış / toplam satış hasılatı (şirketin hasılat dipnotu).'},
 {k:'msh',g:'ozel',l:'Türkiye pazar payı',u:'%',d:'Markanın Türkiye otomobil + hafif ticari pazarındaki payı, çeyreğin son ayı (ODMD).'},
 {k:'nadi',g:'ozel',l:'Özkaynağa göre iskonto',u:'%c',neu:1,d:'1 − PD/DD. GYO\'larda yatırım amaçlı gayrimenkuller gerçeğe uygun değerle izlendiği için özkaynak net aktif değere yakındır; artı değer iskonto, eksi prim demektir.'},
 {k:'ry',g:'ozel',l:'Brüt kira getirisi',u:'%',snap:1,d:'Yılbaşından bu yana kira geliri, yıllığa çevrilmiş / yatırım amaçlı gayrimenkul portföyü (satış amaçlılar dahil).'},
 {k:'occ',g:'ozel',l:'Doluluk · AVM ortalaması',u:'%',d:'AVM doluluk oranlarının ortalaması (yatırımcı sunumları ve faaliyet raporları).'});
SMET.forEach(m=>{if(m.g==='buy'&&m.d&&!m.d.includes('TMS 29'))m.d+=BUY_NOTE});
const SMBY=Object.fromEntries(SMET.map(m=>[m.k,m]));
/* aşırı uç değerler (çok küçük payda) karşılaştırmayı bozmasın diye gösterilmez: % metriklerde |değer|>%300, kat metriklerde >150x, büyümede >%1000 */
const smFmt=(m,v)=>v==null||!isFinite(v)?'—':m.u==='TLt'?nf(v,0)+' TL/t':m.u==='mt'?nf(v,2)+' Mt':m.u==='bTL'?nf(v,0)+' bin TL':m.u==='x'?nf(v,2)+'x':m.u==='%'?'%'+nf(v,1):m.u==='%c'?(v>=0?'+':'−')+'%'+nf(Math.abs(v),1):fmtM(v);
function secMet(c){if(c._sm)return c._sm;const P=c.periods,semi=isSemi(c),n=semi?2:4,np=c.fin.net_profit_parent?'net_profit_parent':'net_profit',eqk=c.fin.equity_parent?'equity_parent':'equity',brk=c.grp==='Aracı kurum';
  const sQ=(m,i)=>{if(!c.fin[m]||i<n-1)return null;const q=P.slice(i-n+1,i+1).map(p=>val(c,m,p,'q'));return q.every(v=>v!=null)?q.reduce((a,b)=>a+b,0):null};
  const R={};(c.rat||[]).forEach(r=>R[r.p]=r);const out={};
  const yoy=(m,p)=>{const p0=String(+p.slice(0,4)-1)+p.slice(4);const cur=val(c,m,p,'q');const cl=c.fin[m]?.[p];const base=T29(c)?prevAdj(c,m,p0,p,'q',val(c,m,p0,'q')).v:(cl?.qp??val(c,m,p0,'q'));return cur!=null&&base!=null&&base>0?(cur/base-1)*100:null};
  P.forEach((p,i)=>{const r=R[p]||{};const rev=sQ('revenue',i),gp=sQ('gross_profit',i),op=sQ('operating_profit',i),npv=sQ(np,i),npt=sQ('net_profit',i),mg=sQ('monetary_gain',i),dp=sQ('dep',i);
    const fav=r.favok4??(op!=null&&dp!=null?op+dp:null);const A=val(c,'assets',p,'v'),E=val(c,eqk,p,'v'),ET=val(c,'equity',p,'v'),SL=val(c,'short_liabilities',p,'v'),LL=val(c,'long_liabilities',p,'v'),CA=r.ca,CS=val(c,'cash',p,'v');
    const fd=r.mcap!=null&&r.nd!=null?r.mcap+r.nd:null;const d=(a,b)=>a!=null&&b!=null&&b!==0?a/b:null;
    out[p]={fk:r.fk??null,pddd:r.pddd??null,mcap:r.mcap??null,fdfavok:fav>0?d(fd,fav):null,fds:rev>0?d(fd,rev):null,
      gm:rev>0&&gp!=null?gp/rev*100:null,fm:rev>0&&fav!=null?fav/rev*100:null,om:rev>0&&op!=null?op/rev*100:null,nm:rev>0&&npt!=null?npt/rev*100:null,
      roe:E>0&&npv!=null?npv/E*100:null,roa:A>0&&npt!=null?npt/A*100:null,
      g_rev:yoy('revenue',p),g_gp:yoy('gross_profit',p),g_op:yoy('operating_profit',p),g_np:yoy(np,p),
      ndf:fav>0?d(r.nd,fav):null,nde:ET>0?d(r.nd,ET):null,eqr:A>0&&ET!=null?ET/A*100:null,lev:ET>0&&SL!=null&&LL!=null?(SL+LL)/ET:null,cr:SL>0&&CA!=null?CA/SL:null,cashr:SL>0&&CS!=null?CS/SL:null,
      at:A>0&&rev!=null?rev/A:null,mgp:npt&&mg!=null&&Math.abs(npt)>0?mg/Math.abs(npt)*100:null};
    if(BANK(c)){const o=out[p],ni=sQ('nii',i),ec=sQ('ecl',i),Lo=val(c,'loans',p,'v'),De=val(c,'deposits',p,'v');const oi=val(c,'op_income',p,'ytd')??val(c,'op_income',p,'v'),ox=(val(c,'personnel',p,'ytd')??val(c,'personnel',p,'v')),oo=(val(c,'other_opex',p,'ytd')??val(c,'other_opex',p,'v'));
      Object.assign(o,{nim:r.nim??(A>0&&ni!=null?ni/A*100:null),ldr:r.ldr??(De>0&&Lo!=null?Lo/De*100:null),cir:r.cir??(oi>0&&ox!=null&&oo!=null?-(ox+oo)/oi*100:null),cor:r.cor??(Lo>0&&ec!=null?-ec/Lo*100:null),roe:r.roe??o.roe,roa:r.roa??o.roa,g_nii:yoy('nii',p),g_fee:yoy('fee_income',p)});
      ['gm','fm','om','nm','g_rev','g_gp','g_op','ndf','nde','lev','cr','cashr','at','fdfavok','fds'].forEach(k=>o[k]=null)}
    if(c.noMargin){const o=out[p];['gm','fm','om','nm','fds','at'].forEach(k=>o[k]=null)}
    if(NL(c)){const o=out[p];Object.assign(o,{comb:r.cr??null,lr:r.lr??null,er:r.er??null,ret:r.ret??null,roe:r.roe??o.roe,roa:r.roa??o.roa,g_gwp:yoy('gross_written_premiums',p)});['gm','fm','om','nm','g_rev','g_gp','g_op','ndf','nde','lev','cr','cashr','at','fdfavok','fds'].forEach(k=>o[k]=null)}
    {const o=out[p],K=c.kpi||[];const kv=(m)=>K.find(x=>x.p===p&&x.k==='q'&&x.m===m)?.v;const ys=kv('Yurt içi satış · tek çeyrek'),ex=kv('İhracat · tek çeyrek'),rq=val(c,'revenue',p,'q');
      if(ys!=null&&ex!=null&&ys+ex>0){o.exu=ex/(ys+ex)*100;if(rq!=null)o.rpu=rq/(ys+ex)}
      const mx=(c.mix||[]).filter(x=>x.p===p&&x.meas==='revenue');const mr=mx.find(x=>x.k==='q')||mx.find(x=>x.k==='y');if(mr&&mr.g['Yurt dışı satış']!=null){const tot=Object.entries(mr.g).filter(([k,v])=>v>0&&k!=='Finans sektörü hasılatı').reduce((a,[k,v])=>a+v,0);if(tot>0)o.exr=mr.g['Yurt dışı satış']/tot*100}
      const od=(c.ms||[]).find(x=>/^odmd-[a-z]+$/.test(x.id||''));const ob=od&&od.obs.find(x=>x[0]===p);if(ob)o.msh=ob[1];
      if(c.cap?.mt&&fd!=null)o.fdcap=fd*1e6/(c.cap.mt*1e6);
      if(c.grp==='Gayrimenkul'&&r.pddd!=null)o.nadi=(1-r.pddd)*100;
      const oc=c.lines?.occ?.data?.find(x=>x.p===p);if(oc){const v=Object.entries(oc.g).filter(([k])=>/AVM/.test(k)).map(([,v])=>v);if(v.length)o.occ=v.reduce((a,b)=>a+b,0)/v.length}}
    const o=out[p];SMET.forEach(m=>{const v=o[m.k];if(v==null)return;if(!isFinite(v)||(m.u==='%'&&Math.abs(v)>300)||(m.u==='x'&&Math.abs(v)>150)||(m.u==='%c'&&Math.abs(v)>1000))o[m.k]=null});
    if(brk)['fdfavok','fds','gm','fm','om','nm','g_gp','ndf','nde','at'].forEach(k=>out[p][k]=null)});
  const L=P[P.length-1];if(out[L]&&c.cap?.mt)out[L].cap=c.cap.mt;
  if(out[L]&&c.iag?.p===L){const ry=(c.mix||[]).find(x=>x.p===L&&x.meas==='revenue'&&x.k==='y');const mo=+L.slice(5);if(ry&&ry.g.Kira)out[L].ry=ry.g.Kira*12/mo/c.iag.v*100}
  if(out[L]){const D=(c.div||[]).filter(d=>!d.part&&d.y);const last=D.filter(d=>d.g>0).pop()||D.pop();
    if(last){out[L].dy=last.gy??0;const lr=(c.rat||[]).at(-1);const sh=lr?.mcap&&lr?.price?.close?lr.mcap/lr.price.close:null;const npy=c.fin[np]?.[`${last.y-1}-12`]?.v;out[L].po=sh&&npy>0&&last.g!=null?last.g*sh/npy*100:null}}
  return c._sm=out}
function median(a){const v=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);if(!v.length)return null;const h=v.length>>1;return v.length%2?v[h]:(v[h-1]+v[h])/2}
function secMetList(cs){const brk=cs.every(c=>c.grp==='Aracı kurum'),bnk=cs.every(BANK),nl=cs.every(NL);return SMET.filter(m=>!(m.bank&&!bnk)&&!(m.nl&&!nl)&&!(brk&&['fdfavok','fds','gm','fm','om','nm','g_gp','ndf','nde','at'].includes(m.k))&&cs.some(c=>{const o=secMet(c);return (cs.length===1?c.periods.slice(-8):[c.periods.at(-1)]).some(p=>o[p]&&o[p][m.k]!=null)}))}
function secRatiosHTML(cs,g){if(cs.every(INS))return '';const ML=secMetList(cs);const grs=SMG.filter(([k])=>ML.some(m=>m.g===k));if(!grs.length)return '';
  const one=cs.length===1;state.smg=grs.find(x=>x[0]===state.smg)?state.smg:grs[0][0];
  return `<div class="panel s12" id="smpanel"><div class="ph"><h2>Oran analizi</h2><span class="sub">${one?'Sektörde şimdilik tek şirket var; oranlar şirketin kendi geçmişiyle verilir. Şirket eklendikçe karşılaştırma oluşur.':'Büyüklükten bağımsız karşılaştırma için oranlar. Her şirketin son açıklanan dönemi; son 4 çeyrek toplamları (6 aylık rapor yayımlayanlarda son 2 yarıyıl). Yeşil: sektörde en iyi, kırmızı: en zayıf değer.'}</span></div>
   <div class="controls" role="tablist" style="margin-bottom:8px">${grs.map(([k,l])=>`<button class="chip" data-smg="${k}" role="tab">${l}</button>`).join('')}</div>
   <div class="tw"><table class="t smt" id="smtab"></table></div><p class="note" id="smnote"></p></div>
   <div class="panel ${one?'s12':'s7'}"><div class="ph"><h2>Oran · çeyrekler boyunca</h2><div class="controls"><select id="smts" aria-label="Metrik">${ML.filter(m=>!m.snap).map(m=>`<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></div></div><div class="chart" id="smchart"></div><div class="legend" id="smleg"></div><p class="note" id="smtsnote"></p></div>
   ${one?'':`<div class="panel s5"><div class="ph"><h2>Karşılaştırma haritası</h2><div class="controls"><select id="smx" aria-label="Yatay eksen">${ML.map(m=>`<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select><span style="color:var(--muted)">×</span><select id="smy" aria-label="Dikey eksen">${ML.map(m=>`<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></div></div><div class="chart" id="smsc"></div><p class="note" id="smscnote"></p></div>
   <div class="panel s12"><div class="ph"><h2>Sıralama ısı haritası</h2><span class="sub">Her hücre şirketin o metrikte sektör içindeki sırası (1 = en iyi). Koyu yeşil en iyi, koyu kırmızı en zayıf.</span></div><div class="tw"><table class="t smh" id="smheat"></table></div></div>`}`}
function renderSecRatios(cs){if(!$('#smpanel'))return;const ML=secMetList(cs),L=c=>c.periods.at(-1),one=cs.length===1;
  const best=(m,vals)=>{if(m.neu)return [null,null];const v=vals.filter(x=>x!=null&&isFinite(x));if(v.length<2)return [null,null];return m.lo?[Math.min(...v.filter(x=>m.k==='ndf'||m.k==='nde'?true:x>0)),Math.max(...v)]:[Math.max(...v),Math.min(...v)]};
  const drawTab=()=>{const g=state.smg;document.querySelectorAll('[data-smg]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.smg===g);b.onclick=()=>{state.smg=b.dataset.smg;drawTab()}});
    const ms=ML.filter(m=>m.g===g);const sk=state.smSort&&ms.find(m=>m.k===state.smSort[0])?state.smSort:[ms[0].k,ms[0].lo?1:-1];
    let rows=one?(()=>{const c=cs[0],o=secMet(c);return c.periods.slice(-8).reverse().map(p=>({c,p,o:o[p]||{}}))})():cs.map(c=>({c,p:L(c),o:secMet(c)[L(c)]||{}}));
    if(!one)rows.sort((a,b)=>{const x=a.o[sk[0]],y=b.o[sk[0]];if(x==null)return 1;if(y==null)return -1;return (x-y)*sk[1]});
    const BW=Object.fromEntries(ms.map(m=>[m.k,best(m,rows.map(r=>r.o[m.k]))]));
    const th=ms.map(m=>`<th data-smk="${m.k}" title="${esc(m.d)}" style="cursor:${one?'help':'pointer'}">${esc(m.l)}${!one&&sk[0]===m.k?(sk[1]>0?' ▲':' ▼'):''}</th>`).join('');
    const td=(m,v)=>{const [b,w]=BW[m.k];const cl=one||v==null?'':v===b?'smb':v===w?'smw':'';return `<td class="${cl}">${smFmt(m,v)}</td>`};
    $('#smtab').innerHTML=`<thead><tr><th>${one?'Dönem':'Şirket'}</th>${one?'':'<th>Dönem</th>'}${th}</tr></thead><tbody>${rows.map(r=>`<tr><td>${one?QS(r.p):`<button class="tk" style="--c:${r.c.color}" data-go="${r.c.t}"><i class="dot"></i>${r.c.t}</button>`}</td>${one?'':`<td>${QS(r.p)}</td>`}${ms.map(m=>td(m,r.o[m.k])).join('')}</tr>`).join('')}${one?'':`<tr class="smmed"><td>Sektör medyanı</td><td></td>${ms.map(m=>`<td>${smFmt(m,median(rows.map(r=>r.o[m.k])))}</td>`).join('')}</tr>`}</tbody>`;
    if(!one)$('#smtab').querySelectorAll('[data-smk]').forEach(h=>h.onclick=()=>{const k=h.dataset.smk,m=SMBY[k];state.smSort=[k,sk[0]===k?-sk[1]:(m.lo?1:-1)];drawTab()});
    $('#smtab').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
    $('#smnote').innerHTML=ms.map(m=>`<b>${esc(m.l)}</b>: ${esc(m.d)}`).join(' · ')+(g==='buy'?' Büyüme oranları nominaldir; TMS 29 dönemlerinde raporun karşılaştırma sütunu aynı fiyat esasındadır.':'')+(g==='ozel'&&cs.some(c=>c.cap)?`<br>Kapasite kaynakları: ${cs.filter(c=>c.cap).map(c=>`<b>${c.t}</b> ${esc(c.cap.note)} (<a href="${esc(c.cap.u)}" target="_blank" rel="noopener">KAP · Sayfa ${c.cap.pg}</a>)`).join(' · ')}. ${cs.filter(c=>!c.cap).map(c=>c.t).join(', ')} için kapasite henüz eklenmedi.`:'')};
  drawTab();
  const ts=$('#smts');ts.value=state.smts&&ML.find(m=>m.k===state.smts)?state.smts:(ML.find(m=>m.k==='roe')||ML.find(m=>!m.snap)).k;
  const drawTS=()=>{const m=SMBY[ts.value];state.smts=ts.value;const P=[...new Set(cs.flatMap(c=>c.periods))].sort().filter(p=>cs.some(c=>secMet(c)[p]?.[m.k]!=null));
    const S=cs.map(c=>({name:c.t,color:CMP[c.t]||c.color,v:P.map(p=>secMet(c)[p]?.[m.k]??null)}));if(!one)S.push({name:'Medyan',color:'var(--fg)',v:P.map(p=>median(cs.map(c=>secMet(c)[p]?.[m.k])))});
    lineChart($('#smchart'),S,{labels:P.map(QS),fmt:v=>smFmt(m,v),height:240,ps:P});$('#smleg').innerHTML=S.map(s=>`<span><i class="sw" style="background:${s.color}"></i>${esc(s.name)}</span>`).join('');$('#smtsnote').textContent=m.d};
  ts.onchange=drawTS;drawTS();
  if(one)return;
  const sx=$('#smx'),sy=$('#smy');sx.value=state.smx||(ML.find(m=>m.k==='roe')?'roe':ML[0].k);sy.value=state.smy||(ML.find(m=>m.k==='pddd')?'pddd':ML[1].k);
  const drawSc=()=>{state.smx=sx.value;state.smy=sy.value;const mx=SMBY[sx.value],my=SMBY[sy.value];const pts=cs.map(c=>{const o=secMet(c)[L(c)]||{};return {c,x:o[mx.k],y:o[my.k]}}).filter(p=>p.x!=null&&p.y!=null&&isFinite(p.x)&&isFinite(p.y));
    const el=$('#smsc'),W=Math.max(300,el.clientWidth||420),H=280,ml=48,mr=14,mt=12,mb=34;if(pts.length<2){el.innerHTML='<p class="note">Bu iki metrik için yeterli veri yok.</p>';return}
    const tx=niceTicks(Math.min(0,...pts.map(p=>p.x)),Math.max(...pts.map(p=>p.x)),4),ty=niceTicks(Math.min(0,...pts.map(p=>p.y)),Math.max(...pts.map(p=>p.y)),4);
    const X=v=>ml+(v-tx[0])/(tx.at(-1)-tx[0])*(W-ml-mr),Y=v=>mt+(ty.at(-1)-v)/(ty.at(-1)-ty[0])*(H-mt-mb);
    let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(mx.l)} ve ${esc(my.l)}">`;ty.forEach(t=>s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${Y(t)}" y2="${Y(t)}"/><g class="axis"><text x="${ml-6}" y="${Y(t)+4}" text-anchor="end">${smFmt(my,t)}</text></g>`);
    tx.forEach(t=>s+=`<g class="axis"><text x="${X(t)}" y="${H-mb+16}" text-anchor="middle">${smFmt(mx,t)}</text></g>`);
    const mxm=median(pts.map(p=>p.x)),mym=median(pts.map(p=>p.y));s+=`<line x1="${X(mxm)}" x2="${X(mxm)}" y1="${mt}" y2="${H-mb}" stroke="var(--muted)" stroke-dasharray="3 3"/><line x1="${ml}" x2="${W-mr}" y1="${Y(mym)}" y2="${Y(mym)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
    pts.forEach(p=>s+=`<g data-go="${p.c.t}" style="cursor:pointer"><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" fill="${CMP[p.c.t]||p.c.color}" stroke="var(--panel)" stroke-width="1.5"><title>${p.c.t} · ${mx.l}: ${smFmt(mx,p.x)} · ${my.l}: ${smFmt(my,p.y)}</title></circle>${X(p.x)+8+p.c.t.length*6.6>W-2?`<text x="${X(p.x)-8}" y="${Y(p.y)+4}" text-anchor="end" style="font:600 10.5px var(--f-mono);fill:var(--fg)">${p.c.t}</text>`:`<text x="${X(p.x)+8}" y="${Y(p.y)+4}" style="font:600 10.5px var(--f-mono);fill:var(--fg)">${p.c.t}</text>`}</g>`);
    s+=`<text x="${W-mr}" y="${H-4}" text-anchor="end" style="font:500 11px var(--f-body);fill:var(--muted)">${esc(mx.l)} →</text><text x="${ml}" y="${mt-2}" style="font:500 11px var(--f-body);fill:var(--muted)">↑ ${esc(my.l)}</text></svg>`;
    el.innerHTML=s;el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('#smscnote').textContent=`Kesikli çizgiler sektör medyanları. Her şirketin son açıklanan dönemi. ${cs.length-pts.length?`${cs.length-pts.length} şirket bu metriklerde veri olmadığı için yok.`:''}`};
  sx.onchange=drawSc;sy.onchange=drawSc;drawSc();
  const HM=ML.filter(m=>!m.neu&&m.k!=='mcap');const rk={};HM.forEach(m=>{const v=cs.map(c=>({t:c.t,v:secMet(c)[L(c)]?.[m.k]})).filter(x=>x.v!=null&&isFinite(x.v)&&!(m.lo&&['fk','pddd','fdfavok','fds'].includes(m.k)&&x.v<=0));v.sort((a,b)=>m.lo?a.v-b.v:b.v-a.v);v.forEach((x,i)=>{(rk[x.t]=rk[x.t]||{})[m.k]=[i+1,v.length,x.v]})});
  const col=(r,n)=>{if(n<2)return 'transparent';const f=(r-1)/(n-1);const a=Math.abs(f-.5)*2;return f<.5?`rgba(15,154,108,${.12+.5*a})`:`rgba(214,74,58,${.12+.5*a})`};
  $('#smheat').innerHTML=`<thead><tr><th>Şirket</th>${HM.map(m=>`<th title="${esc(m.d)}">${esc(m.l)}</th>`).join('')}<th title="Şirketin metriklerdeki sıralarının ortalaması, sektördeki şirket sayısına göre (düşük = daha iyi)">Ortalama sıra yüzdeliği</th></tr></thead><tbody>${cs.map(c=>{const R=rk[c.t]||{};const avg=HM.map(m=>R[m.k]?R[m.k][0]/R[m.k][1]:null).filter(x=>x!=null);return {c,R,avg:avg.length?avg.reduce((a,b)=>a+b,0)/avg.length:9}}).sort((a,b)=>a.avg-b.avg).map(({c,R,avg})=>`<tr><td><button class="tk" style="--c:${c.color}" data-go="${c.t}"><i class="dot"></i>${c.t}</button></td>${HM.map(m=>{const x=R[m.k];return x?`<td style="background:${col(x[0],x[1])}" title="${esc(m.l)}: ${smFmt(m,x[2])}">${x[0]}</td>`:'<td>—</td>'}).join('')}<td>${avg<9?nf(avg*100,0)+'%':'—'}</td></tr>`).join('')}</tbody>`;
  $('#smheat').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
}
function renderSector(k){const g=GRPS.find(x=>grpKey(x)===k);if(!g){renderHome();return}
  document.documentElement.style.setProperty('--co','var(--accent)');
  const all=COS.filter(c=>c.grp===g),sel=selOf(k,all),cs=all.filter(c=>sel.includes(c.t));let rows=cs.map(secRow);
  const allIns=cs.every(INS),bnk=cs.every(BANK),nlg=cs.every(NL),brk=g==='Aracı kurum'||bnk||nlg;const COLS=[['c','Şirket'],['L','Dönem'],['rev',allIns||nlg?'Brüt yazılan prim · son 12 ay':bnk?'Net faiz geliri · son 12 ay':'Hasılat · son 12 ay'],['net','Net kâr · son 12 ay'],...(brk?[['roe','Özkaynak kârlılığı · 12 ay']]:[['nm','Net marj · 12 ay']]),...(allIns||brk?[]:[['gm','Brüt marj · son çeyrek']]),['yoy',(allIns||nlg?'Prim':bnk?'Net faiz geliri':'Hasılat')+' · geçen yılın aynı dönemine göre'],['pddd','PD/DD'],['fk','F/K'],['mcap','Piyasa değeri']];
  state.secSort=state.secSort||['mcap',-1];
  const fmt={rev:fmtM,net:fmtM,mcap:fmtM,roe:v=>v==null?'—':nf(v,1)+'%',nm:v=>v==null?'—':nf(v,1)+'%',gm:v=>v==null?'—':nf(v,1)+'%',yoy:v=>v==null?'—':`<span class="${v>=0?'up':'down'}">${v>=0?'+':'−'}%${nf(Math.abs(v),1)}</span>`,pddd:v=>v==null?'—':nf(v,2)+'x',fk:v=>v==null?'—':nf(v,1)+'x'};
  const qsP=[...new Set(cs.filter(c=>!isSemi(c)&&!INS(c)).flatMap(c=>c.periods))].sort();
  const agg=qsP.map(p=>{let r=0,gp=0,n=0,nt=0;const ms=[];cs.filter(c=>!isSemi(c)&&!INS(c)).forEach(c=>{const a=val(c,'revenue',p,'q'),b=val(c,'gross_profit',p,'q'),d=val(c,'net_profit',p,'q');if(a>0&&b!=null){r+=a;gp+=b;ms.push(b/a*100);if(d!=null){nt+=d;n++}}});ms.sort((a,b)=>a-b);
    const nmv=r?nt/r*100:null;return {p,gm:r?gp/r*100:null,nm:nmv!=null&&Math.abs(nmv)<=300?nmv:null,med:ms.length?ms[Math.floor(ms.length/2)]:null,k:ms.length}});
  const pdOf=c=>INS(c)?(c.val||[]).map(v=>({p:v.p,pddd:v.pb})):(c.rat||[]);const pdP=[...new Set(cs.flatMap(c=>pdOf(c).map(r=>r.p)))].sort();
  app.innerHTML=`<section class="hero"><div><div class="eyebrow">Sektör · ${cs.length<all.length?cs.length+' / '+all.length+' şirket karşılaştırılıyor':cs.length+' şirket'} · son açıklanan dönem</div><h1>${esc(g)} <span>sektörü</span></h1><p class="intro">Borsa İstanbul'daki ${all.length} ${esc(g.toLocaleLowerCase('tr'))} şirketi yan yana: son 12 ayın ${allIns||nlg?'primi':bnk?'net faiz geliri':'hasılatı'} ve kârı, ${allIns?'':brk?'özkaynak kârlılığı, ':'son çeyreğin brüt marjı, '}değerleme çarpanları.${bnk?' Bankalarda hasılat, brüt marj ve FAVÖK gibi sanayi ölçüleri anlamlı olmadığı için net faiz geliri, özkaynak kârlılığı, kredi/mevduat ve PD/DD verilir.':nlg?' Sigortada hasılat ve brüt kâr yoktur; yerine brüt yazılan prim, teknik denge, hasar/prim ve birleşik oran okunur. Hayat ve emeklilik şirketleri (Anadolu Hayat, AgeSA) Sigorta sektöründedir.':brk?' Aracı kurum hasılatı menkul kıymet alım-satım tutarını içerdiği için hasılat bazlı marjlar yerine özkaynak kârlılığı verilir.':''} Tutarlar milyon TL ve her şirketin son raporunun fiyat esasındadır.</p>
   ${all.length>1?selPickHTML(k,all,sel):`<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px">${cs.map(c=>`<button class="tk" style="--c:${c.color}" data-go="${c.t}"><i class="dot"></i>${c.t}</button>`).join('')}</div>`}</div></section>
  <div class="grid"><div class="panel s12"><div class="ph"><h2>Özet tablo</h2><span class="sub">Sütun başlığına tıklayarak sıralayın.</span></div><div class="tw"><table class="t" id="sectab"></table></div>
   <p class="note">Son 12 ay: son dört çeyreğin toplamı${cs.some(isSemi)?' (yalnız 6 aylık rapor yayımlayan şirketlerde son iki yarıyıl)':''}. Net kâr: varsa ana ortaklık payı. ${bnk||nlg?(bnk?'Bankalar':'Sigorta şirketleri')+' TMS 29 uygulamaz; tutarlar nominaldir. Özkaynak kârlılığı son 4 çeyrek kârının ortalama özkaynağa oranıdır.':'TMS 29 dönemlerinde her çeyrek kendi raporunun fiyat esasındadır; son 12 ay toplamı bu nedenle yaklaşıktır.'} Piyasa değeri ve çarpanlar şirketin son finansal dönem sonu kapanışıyla. ${bnk?'Net faiz geliri':nlg?'Prim':'Hasılat'} değişimi, raporun kendi karşılaştırma sütunundan (geçen yılın aynı dönemi, aynı fiyat esasında)${cs.some(isSemi)?'; 6 aylık rapor yayımlayanlarda yarıyıl':''}.</p></div>
  <div class="panel s6"${allIns||brk?' hidden':''}><div class="ph"><h2>Brüt marj · tek çeyrek</h2><span class="sub">Toplam: şirketlerin brüt kâr toplamı / hasılat toplamı. Medyan: şirket marjlarının ortancası.${g==='Gayrimenkul'?' Net marj, değer artışları nedeniyle %300\'ü aşan çeyreklerde gösterilmez.':''}</span></div><div class="chart" id="sec1"></div><div class="legend"><span><i class="sw" style="background:var(--co-ui)"></i>Sektör toplamı</span><span><i class="sw" style="background:#d58a20"></i>Medyan şirket</span><span><i class="sw" style="background:#7a67bd"></i>Net marj · toplam</span></div><p class="note">Çeyreklik rapor yayımlayan şirketler; her çeyrekte rapor veren şirket sayısı farklı olabilir ${g==='Çimento'?" (Limak 2024'ten, Batıçim 2022'den itibaren)":''}.</p></div>
  <div class="panel ${brk||allIns?'s12':'s6'}"><div class="ph"><h2>PD/DD · çeyrek sonu</h2></div><div class="chart" id="sec2"></div><div class="legend">${cs.map(c=>`<span><i class="sw" style="background:${CMP[c.t]||c.color}"></i>${c.t}</span>`).join('')}</div></div>${secRatiosHTML(cs,g)}${secDataHTML(g)}${yaziLinks(g)}</div>`;
  const drawT=()=>{const [k,d]=state.secSort;rows.sort((a,b)=>{const x=k==='c'?a.c.t:a[k],y=k==='c'?b.c.t:b[k];if(x==null)return 1;if(y==null)return -1;return (x<y?-1:x>y?1:0)*d});
    $('#sectab').innerHTML=`<thead><tr>${COLS.map(([k2,l])=>`<th data-sk="${k2}" style="cursor:pointer">${esc(l)}${state.secSort[0]===k2?(state.secSort[1]>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td><button class="tk" style="--c:${r.c.color}" data-go="${r.c.t}"><i class="dot"></i>${r.c.t}</button></td><td>${QS(r.L)}${r.semi?' <span class="note" style="margin:0">6A</span>':''}</td>${COLS.slice(2).map(([k2])=>`<td>${fmt[k2](r[k2])}</td>`).join('')}</tr>`).join('')}</tbody>`;
    $('#sectab').querySelectorAll('[data-sk]').forEach(h=>h.onclick=()=>{const k2=h.dataset.sk;state.secSort=[k2,state.secSort[0]===k2?-state.secSort[1]:(k2==='c'?1:-1)];drawT()});
    $('#sectab').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))};
  selPickBind(k,all,()=>{const y=scrollY;renderSector(k);scrollTo({top:y})});drawT();app.querySelectorAll('.hero [data-go],.yzl [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  if(!allIns)lineChart($('#sec1'),[{name:'Sektör toplamı',color:'var(--co-ui)',v:agg.map(a=>a.gm)},{name:'Medyan şirket',color:'#d58a20',v:agg.map(a=>a.med)},{name:'Net marj · toplam',color:'#7a67bd',v:agg.map(a=>a.nm)}],{labels:qsP.map(QS),fmt:v=>nf(v,1)+'%',ps:qsP});
  lineChart($('#sec2'),cs.map(c=>({name:c.t,color:CMP[c.t]||c.color,v:pdP.map(p=>pdOf(c).find(r=>r.p===p)?.pddd??null)})),{labels:pdP.map(QS),fmt:v=>nf(v,2)+'x',ps:pdP});
  renderSecRatios(cs);
}
function secDataHTML(g){const S=(DATA.sektor||{})[g];if(!S||!S.series?.length)return '';
  const yo=x=>{const o=x.obs,l=o[o.length-1];const k=String(+l[0].slice(0,4)-1)+l[0].slice(4);const pv=o.find(z=>z[0]===k);return pv&&pv[1]?(l[1]/pv[1]-1)*100:null};
  const fv=(v,u)=>u==='%'?'%'+nf(v,1):nf(v,v>=100?0:1)+(u?' '+u:'');
  return `<div class="panel s12 secdata"><div class="ph"><h2>Sektörel veriler</h2><span class="sub"><span class="badge" style="color:var(--accent)">Sektörel veri</span> ${esc(S.note||'Sektör kuruluşlarının yayımladığı istatistikler; şirket raporlarından ayrıdır.')}</span></div><div class="smalls">${S.series.map(x=>{if(x.fact)return `<div class="small"><h4>${esc(x.label)}</h4><div class="v ${x.dn?'down':x.up?'up':''}">${esc(x.value)}</div><div class="note" style="margin:4px 0 0">${esc(x.sub||'')}<br>Kaynak: ${x.u?`<a href="${esc(x.u+(x.pg&&/\.pdf($|\?)/i.test(x.u)?'#page='+x.pg:''))}" target="_blank" rel="noopener">${esc(x.src)}${x.pg?' · Sayfa '+x.pg:''}</a>`:esc(x.src)+(x.pg?' · Sayfa '+x.pg:'')}</div></div>`;const o=x.obs;if(!o?.length)return '';const l=o[o.length-1],y=yo(x),last=o.slice(-36);
    return `<div class="small"><h4>${esc(x.label)}</h4><div class="v">${fv(l[1],x.unit)}</div>${spark(last.map(z=>z[1]),{w:200,h:56,labels:last.map(z=>z[0]),unit:x.unit==='%'?'%':' '+(x.unit||'')})}<div class="note" style="margin:0">${esc(l[0])}${y!=null&&x.unit!=='%'?` · <span class="${y>=0?'up':'down'}">${y>=0?'+':'−'}%${nf(Math.abs(y),1)}</span> geçen yılın aynı ayına göre`:''}<br>Kaynak: ${x.u?`<a href="${esc(x.u+(x.pg&&/\.pdf($|\?)/i.test(x.u)?'#page='+x.pg:''))}" target="_blank" rel="noopener">${esc(x.src)}${x.pg?' · Sayfa '+x.pg:''}</a>`:esc(x.src)+(x.pg?' · Sayfa '+x.pg:'')}${x.note?' · '+esc(x.note):''}</div></div>`}).join('')}</div></div>`}
function yaziLinks(g){const Y=(DATA.yazilar||[]).filter(y=>(y.sektor===g)&&!(PUB&&y.gizli));if(!Y.length)return '';
  return `<div class="panel s12 yzl"><div class="ph"><h2>Sektör yazıları</h2></div><div class="nwl-l">${Y.map(y=>`<button class="nwl-i" data-go="YAZI-${esc(y.id)}"><span class="eyebrow">${esc(y.date||'')} · ${esc(y.tur||'İnceleme')}</span><b>${esc(y.title)}</b><span>${esc(y.headline||'')}</span></button>`).join('')}</div></div>`}
/* ---------- favoriler · yan menü ---------- */
function favGet(){try{const x=JSON.parse(localStorage.getItem('sonar-fav')||'[]');return Array.isArray(x)?x.filter(t=>BY[t]):[]}catch(e){return []}}
function favSet(a){try{localStorage.setItem('sonar-fav',JSON.stringify(a))}catch(e){}HSP.degisti()}
const coShort=c=>c.name.replace(' Emeklilik','').replace(' Akrilik','');
function accGet(){try{const x=JSON.parse(localStorage.getItem('sonar-acc')||'[]');return Array.isArray(x)?x:[]}catch(e){return []}}
function accSet(a){try{localStorage.setItem('sonar-acc',JSON.stringify(a))}catch(e){}}
function sideCos(v){const F=favGet(),A=accGet();
  const curG=BY[v]?.grp||(v.startsWith('SEKTOR-')?GRPS.find(g=>'SEKTOR-'+grpKey(g)===v):null)||(v.startsWith('OZET-')?BY[v.slice(5)]?.grp:null)||(v.startsWith('HABER-')?BY[v.split('-')[1]]?.grp:null);
  const item=c=>{const on=F.includes(c.t);return `<div class="slrow" data-q="${esc(norm(c.t+' '+c.name+' '+(c.grp||'')))}"><button class="star" data-fav="${c.t}" aria-pressed="${on}" aria-label="${on?'Favorilerden çıkar':'Favorilere ekle'}: ${esc(c.name)}" title="${on?'Favorilerden çıkar':'Favorilere ekle'}">${on?'★':'☆'}</button><button class="sl" data-v="${c.t}" style="--c:${c.color}" aria-current="${v===c.t}" title="${esc(c.name)}"><i class="dot"></i><span class="nm">${esc(c.grp==='Çimento'?coShort(c).replace(/ Çimento$/,''):coShort(c))}</span><small>${c.t}</small></button></div>`};
  let h=F.length?`<div class="acc fav"><h5>Favoriler <span class="h5n">${F.length}</span></h5><nav>${F.map(t=>item(BY[t])).join('')}</nav></div>`:'';
  h+=`<div class="accs"><h5>Sektörler</h5>`;
  GRPS.forEach(g=>{const cs=COS.filter(c=>c.grp===g);const k=grpKey(g),open=A.includes(k)||g===curG;
    h+=`<div class="acc" data-acc="${k}" data-q="${esc(norm(g))}"><button class="acch" aria-expanded="${open}" data-acct="${k}"><span class="chev" aria-hidden="true">▸</span>${esc(g)}<small>${cs.length}</small></button><nav ${open?'':'hidden'}><button class="sl sub" data-v="SEKTOR-${k}" aria-current="${v==='SEKTOR-'+k}">Sektör görünümü</button>${cs.map(item).join('')}</nav></div>`});
  return h+'</div>'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-acct]');if(!b)return;const k=b.dataset.acct,box=b.parentElement,nav=box.querySelector('nav');const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',open);nav.hidden=!open;const A=accGet().filter(x=>x!==k);accSet(open?[...A,k]:A)});
function sideFilter(q){const side=$('#side');if(!side)return;const n=norm(q.trim());side.classList.toggle('filtering',!!n);
  side.querySelectorAll('.accs .acc').forEach(a=>{const gm=n&&a.dataset.q.includes(n);let any=false;a.querySelectorAll('.slrow').forEach(r=>{const m=!n||gm||r.dataset.q.includes(n);r.hidden=!m;any=any||m});
    const nav=a.querySelector('nav'),b=a.querySelector('.acch');if(n){a.hidden=!any&&!gm;nav.hidden=!(any||gm)}else{a.hidden=false;nav.hidden=b.getAttribute('aria-expanded')!=='true'}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fav]');if(!b)return;e.preventDefault();e.stopPropagation();const t=b.dataset.fav;const F=favGet();favSet(F.includes(t)?F.filter(x=>x!==t):[...F,t]);renderSide()},true);
/* ---------- arama ---------- */
const norm=s=>(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ]/g,'');
function searchIndex(){const L=[];
  COS.forEach(c=>L.push({k:'co',v:c.t,t:c.t,n:c.name,s:(c.sector||'').toLocaleLowerCase('tr').startsWith((c.grp||'').toLocaleLowerCase('tr'))?c.sector:(c.grp+(c.sector?' · '+c.sector:'')),keys:[c.t,c.name,c.grp||'',c.sector||'']}));
  GRPS.forEach(g=>{const n=COS.filter(c=>c.grp===g).length;if(n>=1)L.push({k:'sec',v:'SEKTOR-'+grpKey(g),t:g+' sektörü',n:n+' şirket · sektör görünümü',keys:[g]})});
  [['GIRIS','Ana sayfa'],['HISSE','Hisse'],['FON','Fonlar'],['ABD','ABD hisseleri'],['HABERLER','Haberler'],['OZET','Dönem özetleri'],['KARSILASTIR','Karşılaştır']].filter(x=>!pasif(x[0])).forEach(([v,t])=>L.push({k:'view',v,t,n:'Sayfa',keys:[t]}));
  (DATA.yazilar||[]).filter(y=>!(PUB&&y.gizli)).forEach(y=>{const t=y.substack?.title||y.headline||'';L.push({k:'yazi',v:'YAZI-'+y.id,t,n:'Yazı · '+(y.date||''),keys:[t,y.headline||'']})});
  return L}
function searchRun(q){q=norm(q.trim());if(!q)return [];
  const sc=e=>{let b=0;e.keys.forEach((k,i)=>{const x=norm(k);if(!x)return;
    if(e.k==='co'&&i===0&&x.startsWith(q))b=Math.max(b,100-x.length);else if(x.startsWith(q))b=Math.max(b,80);
    else if(x.split(/[\s·\-\/]+/).some(w=>w.startsWith(q)))b=Math.max(b,60);else if(q.length>1&&x.includes(q))b=Math.max(b,40)});
    return b?b+(e.k==='co'?5:e.k==='sec'?9:0):0};
  return searchIndex().map(e=>[sc(e),e]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1].t.localeCompare(b[1].t,'tr')).slice(0,12).map(x=>x[1])}
function makeSearch(){const box=document.createElement('div');box.className='srch';box.setAttribute('role','combobox');box.setAttribute('aria-expanded','false');
  box.innerHTML=`<input type="search" placeholder="Şirket, kod veya sektör ara" aria-label="Şirket, kod veya sektör ara" autocomplete="off" spellcheck="false"><ul class="srch-dd" role="listbox" hidden></ul>`;
  const inp=box.querySelector('input'),dd=box.querySelector('ul');let res=[],sel=0;
  const ico=e=>e.k==='sec'?'▦':e.k==='yazi'?'✎':'→';
  const draw=()=>{const q=inp.value.trim();res=searchRun(q);sel=0;
    if(!q){dd.hidden=true;box.setAttribute('aria-expanded','false');return}
    dd.innerHTML=res.length?res.map((e,i)=>`<li role="option" data-i="${i}" aria-selected="${i===0}">${e.k==='co'?`<span class="srch-logo"><img src="${LOGOS[e.t]||''}" alt=""></span><b>${esc(e.t)}</b><span>${esc(e.n)}</span><small>${esc(e.s)}</small>`:`<span class="srch-ic">${ico(e)}</span><b style="font-family:var(--f-body)">${esc(e.t)}</b><span></span><small>${esc(e.n)}</small>`}</li>`).join(''):'<li class="srch-none">Sonuç yok</li>';
    dd.hidden=false;box.setAttribute('aria-expanded','true')};
  const mark=()=>dd.querySelectorAll('[data-i]').forEach(li=>{const on=+li.dataset.i===sel;li.setAttribute('aria-selected',String(on));if(on)li.scrollIntoView({block:'nearest'})});
  const pick=i=>{const e=res[i];if(!e)return;inp.value='';dd.hidden=true;box.setAttribute('aria-expanded','false');inp.blur();go(e.v)};
  inp.addEventListener('input',draw);inp.addEventListener('focus',draw);
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(res.length-1,sel+1);mark();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);mark();e.preventDefault()}else if(e.key==='Enter'){pick(sel);e.preventDefault()}else if(e.key==='Escape'){inp.value='';dd.hidden=true;inp.blur()}});
  dd.addEventListener('mousedown',e=>{const li=e.target.closest('[data-i]');if(li){e.preventDefault();pick(+li.dataset.i)}});
  inp.addEventListener('blur',()=>setTimeout(()=>{dd.hidden=true;box.setAttribute('aria-expanded','false')},150));
  return box}
let SRCH_SIDE=null;
/* ---------- audit ---------- */
function renderAudit(){
  document.documentElement.style.setProperty('--co','var(--accent)');
  const NEWK=COS.filter(c=>!c.ins&&!Object.values(c.fin).some(r=>Object.values(r).some(x=>x&&x.src==='sr')));const tot={sr:0,kap:0,pdf:0,calc:0,fix:0,ext:0,pend:0,na:0};const per=COS.map(c=>{const k=counts(c);Object.keys(k).forEach(x=>tot[x]+=k[x]);return [c,k]});
  const items=[];COS.forEach(c=>Object.entries(c.fin).forEach(([m,o])=>Object.entries(o).forEach(([p,cl])=>{const pv=provOf(cl);if(pv!=='sr')items.push({c,m,p,cl,pv})})));
  const groups={};items.forEach(it=>{if(it.pv==='na')return;const key=it.c.t+'|'+it.m+'|'+it.pv;(groups[key]=groups[key]||[]).push(it)});
  const naGroups={};items.filter(i=>i.pv==='na').forEach(it=>{const key=it.c.t+'|'+it.m;(naGroups[key]=naGroups[key]||[]).push(it)});
  app.innerHTML=`<section class="hero"><div><div class="eyebrow">Yöntem ve kayıt</div><h1>Veri <span>denetimi</span></h1><p class="intro">SmartRadar'daki ${tot.sr+tot.fix-counts(BY.ANHYT).sr} finansal hücre (sigorta formatı nedeniyle Anadolu Hayat hariç) KAP'taki XBRL tablolarla tek tek karşılaştırıldı. ${tot.fix} hücre düzeltildi, ${tot.kap+tot.pdf+tot.calc-NEWK.reduce((a,c)=>a+counts(c).kap,0)} boş hücre birincil kaynaktan dolduruldu.${NEWK.length?` ${NEWK.map(c=>c.t).join(', ')} SmartRadar'da yoktu; ${NEWK.reduce((a,c)=>a+counts(c).kap,0)} hücresinin tamamı doğrudan KAP finansal rapor bildirimlerinden (XBRL) alındı.`:''} Kural gereği bulunmayan ${tot.na} hücre boş bırakılmadı; nedeniyle işaretlendi.</p></div>
  <div class="integrity"><h3>Tüm şirketler</h3><div class="pbar">${Object.keys(PROV).map(p=>tot[p]?`<i style="width:${tot[p]/Object.values(tot).reduce((a,b)=>a+b,0)*100}%;background:${p==='na'?'repeating-linear-gradient(45deg,var(--p-na) 0 2px,transparent 2px 4px)':PROV[p][1]}"></i>`:'').join('')}</div><div class="legend">${legendHTML(tot)}</div></div></section>
  <div class="grid"><div class="panel s12"><div class="ph"><h2>Şirket bazında</h2></div><div class="tw"><table class="t"><thead><tr><th>Şirket</th>${Object.keys(PROV).map(p=>`<th>${PROV[p][0]}</th>`).join('')}<th>Boş hücre</th></tr></thead><tbody>${per.map(([c,k])=>`<tr><td>${c.t}</td>${Object.keys(PROV).map(p=>`<td>${k[p]}</td>`).join('')}<td style="color:${k.pend?'#f2b55c':'var(--up)'}">${k.pend}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="panel s7"><div class="ph"><h2>Doldurulan ve düzeltilen hücreler</h2></div><div class="tw"><table class="t"><thead><tr><th>Şirket · kalem</th><th>Dönemler</th><th>Kaynak</th></tr></thead><tbody>${Object.values(groups).map(g=>{const it=g[0];return `<tr><td style="font-family:var(--f-body)">${it.c.t} · ${esc(LABEL[it.m]||it.m)}${it.cl.note?`<div class="note" style="margin:2px 0 0">${esc(it.cl.note)}</div>`:''}</td><td>${g.map(x=>QS(x.p)).join(', ')}</td><td><span class="badge" style="color:${PROV[it.pv][1]}">${PROV[it.pv][0]}</span></td></tr>`}).join('')}</tbody></table></div></div>
  <div class="panel s5"><div class="ph"><h2>Kural gereği bulunmayan kalemler</h2></div><ul class="list">${Object.values(naGroups).map(g=>`<li><b>${g[0].c.t} · ${esc(LABEL[g[0].m])}</b> (${g.length} dönem: ${QS(g[0].p)} – ${QS(g[g.length-1].p)}). ${esc(g[0].cl.note||'')}</li>`).join('')}</ul>
  <div class="ph" style="margin-top:16px"><h2>Yöntem</h2></div><ul class="list"><li>Temel veri: SmartRadar'ın şirket raporlarından derlediği seri (aynen korundu).</li><li>Doğrulama ve tamamlama: KAP finansal rapor bildirimlerindeki XBRL etiketleri (ör. ifrs-full_Revenue, ifrs-full_CurrentLiabilities). Her raporun birim ölçeği (TL / bin TL) ayrı belirlendi.</li><li>KAP'ta XBRL olmayan dönemler: şirketin yayımladığı PDF raporlar (Avrupakent 2021–2022, Anadolu Hayat nakit akış satırı).</li><li>Kapsam etiketi: SmartRadar bazı raporları "solo" olarak etiketlemişti; KAP karşılaştırması bunların aynı konsolide rapor olduğunu gösterdi, seri tek kapsamda birleştirildi.</li><li>Tek çeyrek değeri raporda yoksa: KAP 3 aylık sütunu, o da yoksa birikimli tutarların farkı.</li><li>Oranlar: SmartRadar'da yalnız yıl sonu verilen F/K, son dört çeyrek kârından her dönem için hesaplandı.</li></ul></div></div>`;
}
/* canlı makro: bildirim worker'ının /makro ucu (piyasa fiyatı, ~10 dk önbellek). Yanıt yoksa günlük veri kalır. */
let _MK=null;
async function makroCanli(){try{const C=await pushCfg();if(!C||!C.api)return;if(!_MK)_MK=fetch(C.api+'/makro').then(r=>r.ok?r.json():null).catch(()=>null);const J=await _MK;if(!J)return;
  [['usd','USD/TRY'],['eur','EUR/TRY'],['brent','Brent']].forEach(([k])=>{const x=J[k],el=document.querySelector(`#macro [data-mk="${k}"]`);if(!x||x.v==null||!el)return;
    const t=new Date(x.t*1000);el.querySelector('.v').textContent=nf(x.v,2);el.querySelector('.note').textContent=`${t.toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · piyasa (gecikmeli)`})}catch(e){}}
function renderMacro(){
  const M=DATA.macro;const LB={'TÜFE · yıllık':M.cpi.map(x=>x[0]),'TCMB politika faizi':M.policy.map(x=>x[0]),'USD/TRY · ay sonu':M.fx.map(x=>x[0]),'EUR/TRY · ay sonu':M.fx.map(x=>x[0]),'Brent · USD/varil':M.brent.map(x=>x[0])};const blocks=[['TÜFE · yıllık',M.cpi.map(x=>x[1]),M.cpi[M.cpi.length-1],'%',x=>x[0]],['TCMB politika faizi',M.policy.map(x=>x[1]),M.policy[M.policy.length-1],'%',x=>x[0]],['USD/TRY · ay sonu',M.fx.map(x=>x[1]),M.fx[M.fx.length-1],'',x=>x[0]],['EUR/TRY · ay sonu',M.fx.map(x=>x[2]),M.fx[M.fx.length-1],'',x=>x[0]],['Brent · USD/varil',M.brent.map(x=>x[1]),M.brent[M.brent.length-1],'',x=>x[0]]];
  const SN=M.son||{},sk=l=>l.startsWith('USD')?'usd':l.startsWith('EUR')?'eur':l.startsWith('Brent')?'brent':null;
  $('#macro').innerHTML=`<div class="ph"><h2>Makro çerçeve</h2><span class="sub">TÜİK (TCMB yayını), TCMB gösterge kurları (grafik: ay sonu; büyük rakam: son iş günü), Brent vadeli (ICE). Veri her gün otomatik güncellenir${SN.guncelleme?' · son: '+esc(SN.guncelleme.slice(0,10).split('-').reverse().join('.')):''}. Finansal tablolara otomatik enflasyon düzeltmesi uygulanmaz.</span></div><div class="smalls">${blocks.map(([l,vs,last,u,d])=>{const k=sk(l),sv=k&&SN[k];const v=sv?sv[1]:(l.startsWith('USD')?last[1]:l.startsWith('EUR')?last[2]:last[1]);
    const nt=sv?(k==='brent'?sv[0].split('-').reverse().join('.')+' kapanış':sv[0]+' · TCMB'):d(last);
    return `<div class="small"${k?` data-mk="${k}"`:''}><h4>${l.replace(' · ay sonu','')}</h4><div class="v">${nf(v,2)}${u}</div>${spark(vs,{w:200,h:56,color:'var(--accent)',labels:LB[l],unit:u})}<div class="note" style="margin:0">${esc(nt)}</div></div>`}).join('')}</div>`;
  makroCanli();
  $('#foot').innerHTML=`Kaynaklar: KAP finansal rapor bildirimleri, şirket yatırımcı ilişkileri raporları${PUB?'':`, SmartRadar veri seti (${esc(DATA.generated)} itibarıyla)`}. Tutarlar milyon TL ve ilgili raporun kendi fiyat esasındadır. Bu sayfa yatırım tavsiyesi değildir. <a href="/hakkinda/" data-go="HAKKINDA" id="hkbtn">Hakkında, yöntem ve yasal uyarı</a> · <a href="/gizlilik/">Gizlilik ve KVKK</a> · <a href="/kullanim-sartlari/">Kullanım şartları</a>${GA_ON()?' · <a href="#" id="cerezbtn">Çerez tercihleri</a>':''}`;
}
/* sparkline hover: değerleri göster */
const SPC=new WeakMap();
function spFmt(v,u){if(v==null)return '—';if(u==='M')return fmtM(v)+' TL';if(u==='x')return nf(v,2)+'x';if(u==='%')return nf(v,2)+'%';return nf(v,2)+(u||'')}
function spMove(e){const svg=e.target.closest&&e.target.closest('svg[data-spark]');if(!svg){return}let m=SPC.get(svg);if(!m){try{m=JSON.parse(svg.dataset.spark)}catch(_){return}SPC.set(svg,m)}
  const n=m.v.length;if(n<2)return;const xv=svgVX(svg,e.clientX,m.w);let i=Math.round((xv-4)/((m.w-8)/(n-1)));i=Math.max(0,Math.min(n-1,i));
  if(m.v[i]==null){let best=-1;for(let d=1;d<n;d++){if(m.v[i-d]!=null){best=i-d;break}if(m.v[i+d]!=null){best=i+d;break}}if(best<0)return;i=best}
  const hv=svg.querySelector('.hv');const x=4+i*(m.w-8)/(n-1);if(hv){hv.setAttribute('x1',x);hv.setAttribute('x2',x);hv.setAttribute('opacity',1)}
  showTip(e,`<div class="eyebrow">${esc(m.l[i]||'')}</div><b>${esc(spFmt(m.v[i],m.u))}</b>${m.r?`<div class="note" style="margin:2px 0 0">Sektör medyanı: ${esc(spFmt(m.r[i],m.u))}</div>`:''}`)}
function spLeave(e){const svg=e.target.closest&&e.target.closest('svg[data-spark]');if(!svg)return;const hv=svg.querySelector('.hv');if(hv)hv.setAttribute('opacity',0);hideTip()}
document.addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('svg[data-spark]'))spMove(e)});
document.addEventListener('pointerout',e=>{const svg=e.target.closest&&e.target.closest('svg[data-spark]');if(svg&&!svg.contains(e.relatedTarget))spLeave(e)});
/* ---------- Dönem özeti ---------- */
const GLOSS={
 efektif:['Efektif vergi oranı','Vergi giderinin vergi öncesi kâra oranı. Örnek: 858 ÷ 3.167 = %27,1. Finans sektöründe yasal kurumlar vergisi oranı %30; aradaki fark vergiden istisna gelirler ve ertelenmiş vergi etkisinden doğar.'],
 ertvergi:['Ertelenmiş vergi','Muhasebe kârı ile vergi matrahı arasındaki zamanlama farklarından doğan, ileride ödenecek ya da indirilecek vergi. Gelir olarak yazıldığında dönemin vergi yükünü azaltır.'],
 teknikkar:['Teknik kâr (teknik bölüm dengesi)','Sigortacılık faaliyetinin kârı: teknik gelirler (prim, branşa aktarılan yatırım geliri, fon gelirleri) eksi teknik giderler (tazminat, karşılık değişimi, faaliyet gideri).'],
 kazprim:['Kazanılmış prim','Yazılan primin poliçe süresine yayıldıktan sonra bu döneme düşen kısmı; reasüröre devredilen pay düşülmüş.'],
 hayatyat:['Hayat branşı yatırım geliri','Hayat poliçeleri karşılığında tutulan varlıkların getirisinden teknik bölüme aktarılan kısım. Birikimli ürünlerde poliçe sahibine ait karşılık artışıyla birlikte hareket eder.'],
 matkar:['Matematik karşılık','Hayat poliçelerinde gelecekte ödenecek tazminat ve birikimler için ayrılan karşılık. Dönem içindeki artışı gelir tablosunda gider olarak yer alır.'],
 fonisl:['Fon işletim geliri','BES fonlarının toplam değeri üzerinden alınan yönetim ücreti. Fon büyüklüğü arttıkça artar.'],
 ykesinti:['Yönetim gideri kesintisi','BES katkı paylarından sözleşme şartlarına göre yapılan kesinti.'],
 giris:['Giriş aidatı','BES sözleşmesi kapsamında katılımcıdan alınan aidat geliri.'],
 degerleme:['Finansal yatırımların değerlemesi','Elde tutulan finansal yatırımların dönem sonu değerine göre yeniden ölçülmesinden doğan, henüz satışla gerçekleşmemiş kazanç veya kayıp.'],
 kambiyo:['Kambiyo kârı/zararı','Döviz cinsinden varlık ve yükümlülüklerin kur değişiminden doğan kâr veya zarar.'],
 reel:['Reel / nominal','Reel değişim: iki dönem aynı fiyat esasında karşılaştırılır; enflasyon muhasebesi (TMS 29) uygulayan şirketlerde geçen yılın tutarı cari raporun fiyatlarına taşınır, enflasyon etkisi düşülmüş olur. Nominal değişim: dönemler kendi fiyatlarıyla karşılaştırılır; fark enflasyonu da içerir.'],
 tolyg:['Yatırım gelirleri (teknik olmayan)','Teknik bölüme aktarılmayan, şirketin özkaynak ve diğer varlıklarından elde ettiği yatırım geliri. Gelir tablosunda teknik bölüm dengesinin altında yer alır.']
};
const ICONS={
 coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.6-1.6-2.8-1.6-1.6 0-2.8.9-2.8 2.1 0 2.9 5.7 1.4 5.7 4.3 0 1.2-1.3 2.2-2.9 2.2-1.3 0-2.4-.6-2.9-1.7M12 6v1.6M12 16.4V18"/>',
 shield:'<path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z"/><path d="M12 9.2c-1-1.3-3.4-.9-3.4 1 0 1.7 2.2 3 3.4 4 1.2-1 3.4-2.3 3.4-4 0-1.9-2.4-2.3-3.4-1z"/>',
 piggy:'<path d="M5 11.5c0-3 3-5 7-5s7 2 7 5c0 1.7-.9 3.1-2.4 4v2.5h-2.4v-1.6c-.7.2-1.5.3-2.2.3s-1.5-.1-2.2-.3V18H7.4v-2.5C5.9 14.6 5 13.2 5 11.5z"/><path d="M19 10.5h1.5M9.5 6.9 8.6 4.5l2.6 1.4M15 10.2h.01"/>',
 chart:'<path d="M4 19.5h16"/><path d="M6.5 16v-4M11 16V8.5M15.5 16v-6M20 5l-4.5 4-4-3L6.5 9.5"/>',
 growth:'<path d="M4 18 9.5 12.5l3.5 3.5L20 9"/><path d="M15 9h5v5"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z"/>',
 x:'<path d="M5 4.5h3.6L19 19.5h-3.6zM18.6 4.5 13.4 10.4M5.4 19.5l5.3-6"/>'
};
const ico=(k,cls='ic')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||''}</svg>`;
// [[key|text]] -> glossary button (text is escaped)
const gtx=s=>esc(s).replace(/\[\[([a-z]+)\|([^\]]+)\]\]/g,(m,k,t)=>GLOSS[k]?`<button type="button" class="term" data-g="${k}">${t}</button>`:t);
const gplain=s=>String(s).replace(/\[\[[a-z]+\|([^\]]+)\]\]/g,'$1');
const pchg=(a,b)=>a==null||b==null||a<=0||b<0?null:(b/a-1)*100;
function dpill(a,b,lbl,{exp,pp}={}){
  if(a==null||b==null)return '';
  if(pp){const d=b-a;const good=exp?d<=0:d>=0;return `<span class="dp ${Math.abs(d)<.05?'':good?'up':'down'}"><b>${d>=0?'▲':'▼'} ${nf(Math.abs(d),1)} puan</b>${lbl?`<i>${lbl}</i>`:''}</span>`}
  const p=pchg(a,b),d=b-a;const good=exp?d<=0:d>=0;
  const main=p==null?`${d>=0?'+':'−'}${nf(Math.abs(d),1)} Mn`:`${d>=0?'▲':'▼'} %${nf(Math.abs(p),p!=null&&Math.abs(p)>=100?0:1)}`;
  return `<span class="dp ${good?'up':'down'}" title="${d>=0?'+':'−'}${nf(Math.abs(d),1)} Mn TL"><b>${main}</b>${lbl?`<i>${lbl}</i>`:''}</span>`;
}
const fmtMn=v=>v==null?'—':nf(v,1)+' Mn';const fmtS=(v,pp)=>v==null?'—':pp?'%'+nf(v,1):nf(v,1);
function summaryHTML(c){const S=c.summary;if(!S)return '';const n=S.kpis[0];
  return `<div class="panel s12 oz-teaser" id="summary"><div class="ph"><h2>Dönem özeti · ${esc(QL(S.p))}</h2><span class="badge" style="color:var(--accent)">Claude ile özetlendi · ${esc(S.date)}</span>${KARS.filter(K=>(K.a===c.t||K.b===c.t)&&K.p===S.p).map(K=>`<button class="chip" data-kgo="KARS-${K.id}">${K.a}–${K.b} karşılaştırma →</button>`).join('')}</div>
   <div class="ozt"><div><p class="ozt-h">${esc(S.headline)}</p><div class="ozt-k">${S.kpis.map(k=>`<div><span>${esc(gplain(k.k))}</span><b>${fmtMn(k.c)} TL</b><div class="dps">${dpill(k.y,k.c,'yıllık')}${dpill(k.q,k.c,'çeyreklik')}</div></div>`).join('')}</div>${estMini(c,S)}</div>
   <button class="ozt-go" data-oz="${c.t}">Özeti aç<span>Grafikler, kalem kalem tablo, terimler${PUB?'':' ve X taslağı'} →</span></button></div></div>`}

/* ---------- aracı kurum beklentileri (c.est; Matriks Haber bilanço anketi) ---------- */
function estAct(c,p,f,S){const q=m=>c.fin[m]?.[p]?.q;
  if(f==='np'){const k=S?.kpis?.find(x=>/net_profit/.test(x.m||''));if(k&&k.c!=null&&S.p===p)return k.c;return q(c.fin.net_profit_parent?'net_profit_parent':'net_profit')}
  if(f==='ns')return BANK(c)||INS(c)||NL(c)?null:q('revenue');
  if(f==='favok'){const o=q('operating_profit'),d=q('dep');return o!=null&&d!=null&&!BANK(c)?o+d:null}return null}
function estStat(L){const v=L.map(x=>x[1]).sort((a,b)=>a-b),n=v.length;if(!n)return null;const avg=v.reduce((a,b)=>a+b,0)/n,med=n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2;return {n,avg,med,min:v[0],max:v[n-1]}}
function estDev(a,ref){if(a==null||ref==null||!ref)return null;return (a-ref)/Math.abs(ref)*100}
function estPill(d){if(d==null)return '';const up=d>=0;return `<span class="estp ${up?'up':'down'}">${up?'▲':'▼'} ortalamanın %${nf(Math.abs(d),1)} ${up?'üstünde':'altında'}</span>`}
const ESTF={np:'Net kâr',ns:'Hasılat',favok:'FAVÖK'};
function estHTML(c,S){const E=c.est?.[S.p];
  if(!E)return `<div class="panel s12" id="ozest"><div class="ph"><h2>Aracı kurum beklentileri</h2></div><p class="note" style="margin:0">Bu dönemin aracı kurum anketinde ${esc(c.t)} için net kâr tahmini yok (Matriks Haber bilanço anketi; kurumlar genelde BIST 100'ün büyük şirketlerini tahmin ediyor).</p></div>`;
  const F=Object.keys(ESTF).filter(f=>E[f]?.length);if(!F.length)return '';
  if(!state.estf||!F.includes(state.estf))state.estf=F[0];
  return `<div class="panel s12" id="ozest"><div class="ph"><h2>Aracı kurum beklentileri</h2>${F.length>1?`<div class="controls" role="group" aria-label="Kalem">${F.map(f=>`<button class="chip" data-estf="${f}">${ESTF[f]}</button>`).join('')}</div>`:''}</div><div id="ozestb"></div>
   <p class="note">Kaynak: <a href="${esc(E.src.u)}" target="_blank" rel="noopener">${esc(E.src.l)} ↗</a> (kurumların bilanço öncesi tahminleri, milyon TL, ${esc(QL(S.p))} tek çeyrek). Ortalama ve medyan Sonar hesabı. Net kâr ana ortaklık payıdır. Kurumların hasılat ve FAVÖK tanımları şirketin raporuyla birebir aynı olmayabilir. Yatırım tavsiyesi değildir.</p></div>`}
function renderEst(c,S){const el=$('#ozestb');if(!el)return;const E=c.est[S.p],f=state.estf,L=E[f].slice().sort((a,b)=>b[1]-a[1]),st=estStat(L),act=estAct(c,S.p,f,S),dv=estDev(act,st.avg);
  document.querySelectorAll('[data-estf]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.estf===f);b.onclick=()=>{state.estf=b.dataset.estf;renderEst(c,S)}});
  const all=[...L.map(x=>x[1]),st.avg,act??st.avg,0],lo=Math.min(...all),hi=Math.max(...all),X=v=>(v-lo)/((hi-lo)||1)*100;
  const tile=(l,v,x)=>`<div class="estk"><span>${l}</span><b>${v==null?'—':fmtMn(v)}</b>${x||''}</div>`;
  const beat=L.filter(x=>act!=null&&act>=x[1]).length;
  el.innerHTML=`<div class="estks">${tile('Açıklanan',act,estPill(dv))}${tile(`Ortalama · ${st.n} kurum`,st.avg)}${tile('Medyan',st.med)}${tile('En düşük – en yüksek',null).replace('<b>—</b>',`<b>${fmtMn(st.min)} – ${fmtMn(st.max)}</b>`)}</div>
   ${act!=null?`<p class="oztake" style="margin:12px 0 4px">${esc(ESTF[f])} ${fmtMn(act)} TL açıklandı; ${st.n} kurumun ortalama beklentisi ${fmtMn(st.avg)} TL${dv!=null?` (fark %${nf(Math.abs(dv),1)} ${dv>=0?'yukarı':'aşağı'})`:''}. ${st.n} tahminin ${beat} tanesi açıklanan rakamın altında ya da ona eşit.</p>`:''}
   <div class="estl">${L.map(x=>{const a=Math.min(X(0),X(x[1])),w=Math.abs(X(x[1])-X(0));return `<div class="estr"><span class="en">${esc(x[0])}</span><span class="eb"><i style="left:${a}%;width:${Math.max(w,.6)}%" class="${x[1]<0?'neg':''}"></i><em class="eavg" style="left:${X(st.avg)}%"></em>${act!=null?`<em class="eact" style="left:${X(act)}%"></em>`:''}</span><span class="ev">${nf(x[1],1)}${act!=null?`<small class="${act>=x[1]?'up':'down'}">${act>=x[1]?'▲':'▼'}%${nf(Math.abs(estDev(act,x[1])),1)}</small>`:''}</span></div>`}).join('')}</div>
   <div class="estleg"><span><em class="eavg"></em>Ortalama</span>${act!=null?'<span><em class="eact"></em>Açıklanan</span><span>Sağdaki yüzde: açıklanan rakamın o kurumun tahminine göre farkı</span>':''}</div>`}
function estMini(c,S){const E=c.est?.[S.p];if(!E?.np?.length)return '';const st=estStat(E.np),act=estAct(c,S.p,'np',S);if(!st)return '';const dv=estDev(act,st.avg);
  return `<div class="estmini"><span>Aracı kurum beklentisi (net kâr, ${st.n} kurum ortalaması): <b>${fmtMn(st.avg)} TL</b></span>${estPill(dv)}</div>`}

/* ---------- tarayıcı bildirimleri (Web Push; worker/index.js, sw.js) ---------- */
const PUSHOK=('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
let PUSHCFG=null;
const PKIND={ozet:'Yeni dönem özeti',haber:'Önemli KAP haberleri',temettu:'Temettü önerisi ve kararları',yazi:'Karşılaştırma ve analiz yazıları'};
async function pushCfg(){if(PUSHCFG!==null)return PUSHCFG;try{const r=await fetch('/push.json',{cache:'no-cache'});PUSHCFG=r.ok?await r.json():false}catch(e){PUSHCFG=false}return PUSHCFG}
function pushTop(){try{return JSON.parse(localStorage.getItem('sonar_bildirim')||'null')}catch(e){return null}}
function pushTopSet(t){try{t?localStorage.setItem('sonar_bildirim',JSON.stringify(t)):localStorage.removeItem('sonar_bildirim')}catch(e){}}
function pushU8(b){b=b.replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const r=atob(b);return Uint8Array.from(r,c=>c.charCodeAt(0))}
async function pushSave(t){const C=await pushCfg();if(!C||!C.api)return 'hata';
  if(!t.all&&!t.tickers.length){await pushOff();return 'kapali'}
  if(Notification.permission==='denied')return 'izin';
  if(Notification.permission!=='granted'){const p=await Notification.requestPermission();if(p!=='granted')return 'izin'}
  try{const reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(!sub){const k=(await (await fetch(C.api+'/vapid')).json()).key;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushU8(k)})}
    const r=await fetch(C.api+'/abone',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),topics:t})});if(!r.ok)return 'hata';
    pushTopSet(t);pushSync();return 'ok'}catch(e){return 'hata'}}
async function pushOff(){const C=await pushCfg();try{const reg=await navigator.serviceWorker.getRegistration('/sw.js');const sub=reg&&await reg.pushManager.getSubscription();
  if(sub){try{await fetch(C.api+'/iptal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})})}catch(e){}await sub.unsubscribe()}}catch(e){}pushTopSet(null);pushSync()}
const PMSG={izin:'Tarayıcı bildirim iznini engellemiş. Adres çubuğundaki site ayarlarından izin verip tekrar deneyin.',hata:'Kaydedilemedi; biraz sonra tekrar deneyin.',ok:'Kaydedildi. Bildirimler bu tarayıcıya gelecek.',kapali:'Bildirimler kapatıldı.'};
function pushSync(){const T=pushTop(),on=!!T&&(T.all||T.tickers.length);const d=(window.__bell||document.getElementById('bellbtn'))?.querySelector('.bdot');if(d)d.hidden=!on;
  document.querySelectorAll('[data-pushco]').forEach(b=>{const f=!!T&&T.tickers.includes(b.dataset.pushco);b.setAttribute('aria-pressed',f);b.innerHTML=(f?'🔔 Bildirimler açık':'🔔 Bildirim al');b.title=f?'Bu şirketin bildirimlerini kapat':'Bu şirketin dönem özeti, KAP haberi, temettü ve yazı bildirimlerini al'})}
function pushDlg(){let d=$('#pushdlg');if(!d){d=document.createElement('dialog');d.id='pushdlg';d.className='pushdlg';document.body.appendChild(d)}
  const T=pushTop()||{all:false,kinds:Object.keys(PKIND),tickers:[]},ios=/iP(hone|ad|od)/.test(navigator.userAgent)&&!matchMedia('(display-mode: standalone)').matches;
  d.innerHTML=`<h2>Bildirimler</h2><p>Sonar'da yeni içerik yayımlanınca bu tarayıcıya bildirim gelir. Kişisel bilgi istenmez; abonelik yalnız bu tarayıcıyı tanır, istediğiniz an kapatabilirsiniz.</p>
   ${ios?'<p><b>iPhone/iPad:</b> önce paylaş menüsünden "Ana Ekrana Ekle" ile Sonar\'ı ekleyin, sonra oradan açıp bildirimleri açın.</p>':''}
   <fieldset><legend>Ne zaman?</legend>${Object.entries(PKIND).map(([k,l])=>`<label><input type="checkbox" data-pk="${k}" ${T.kinds.includes(k)?'checked':''}> ${l}</label>`).join('')}</fieldset>
   <fieldset><legend>Hangi şirketler?</legend><label><input type="checkbox" id="pall" ${T.all?'checked':''}> Tüm şirketler</label><div style="font-size:12.5px;color:var(--muted);margin-top:4px">Ya da yalnız takip ettikleriniz (şirket sayfasındaki "Bildirim al" düğmesi):</div>
   <div class="ptk">${T.tickers.length?T.tickers.map(t=>`<button type="button" data-prm="${t}" title="Çıkar">${t} ×</button>`).join(''):'<span style="font-size:12.5px;color:var(--muted)">Henüz şirket seçilmedi.</span>'}</div></fieldset>
   <div class="pbtns"><button class="chip" id="pkapat" type="button">Bildirimleri kapat</button><span><button class="chip" id="pvazgec" type="button">Vazgeç</button> <button class="chip" id="pkaydet" type="button" style="border-color:var(--accent);color:var(--accent)">Kaydet</button></span></div><p class="pst" id="pst"></p>`;
  const st=m=>{$('#pst').textContent=PMSG[m]||m};
  d.querySelectorAll('[data-prm]').forEach(b=>b.onclick=()=>{T.tickers=T.tickers.filter(x=>x!==b.dataset.prm);b.remove()});
  $('#pvazgec').onclick=()=>d.close();
  $('#pkapat').onclick=async()=>{await pushOff();st('kapali')};
  $('#pkaydet').onclick=async()=>{const t={all:$('#pall').checked,kinds:[...d.querySelectorAll('[data-pk]:checked')].map(x=>x.dataset.pk),tickers:T.tickers};
    if(!t.kinds.length){st('En az bir bildirim türü seçin.');return}if(!t.all&&!t.tickers.length){st('"Tüm şirketler"i seçin ya da şirket sayfalarından takip edin.');return}st('Kaydediliyor…');st(await pushSave(t))};
  d.showModal()}
if('serviceWorker' in navigator&&!window.__SP&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));   // PWA: çevrimdışı açılış ve kurulabilirlik (sw.js)
async function pushInit(){if(!PUSHOK)return;const C=await pushCfg();if(!C||!C.api)return;document.documentElement.dataset.push='1';pushSync();
  const bb=window.__bell||(window.__bell=document.getElementById('bellbtn'));if(bb)bb.onclick=pushDlg;
  document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-pushco]');if(!b)return;const t0=b.dataset.pushco,T=pushTop()||{all:false,kinds:Object.keys(PKIND),tickers:[]};
    const on=T.tickers.includes(t0);T.tickers=on?T.tickers.filter(x=>x!==t0):[...T.tickers,t0];b.textContent='…';const r=await pushSave(T);pushSync();if(r!=='ok'&&r!=='kapali'){b.title=PMSG[r]||'';if(r==='izin')pushDlg()}})}
function bridgeSVG(B,W){
  const rows=B.rows?B.rows.map(r=>({...r})):[{k:B.from+' net kâr',v:B.a,t:'total'},...B.steps.map(s=>({k:s[0],v:s[1],t:'d'})),{k:B.to+' net kâr',v:B.b,t:'total'}];
  let run=0;rows.forEach(r=>{if(r.t==='total'){r.x0=0;r.x1=r.v;run=r.v}else{r.x0=run;r.x1=run+r.v;run=r.x1}});
  const ext=rows.flatMap(r=>[r.x0,r.x1]);const tk=niceTicks(Math.min(0,...ext),Math.max(...ext),W<520?3:5);const t0=tk[0],t1=tk[tk.length-1];
  const lw=B.rows?Math.min(W<520?150:300,Math.max(W<520?128:190,14+Math.max(...rows.map(r=>r.k.length))*(W<520?6.6:7.4))):W<520?128:190,rw=W<520?62:84,rh=W<520?30:34,mt=22,H=mt+rows.length*rh+6;const x=v=>lw+(v-t0)/(t1-t0)*(W-lw-rw);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net kâr değişim köprüsü">`;
  tk.forEach(t=>{s+=`<line class="gridline" x1="${x(t)}" x2="${x(t)}" y1="${mt-4}" y2="${H-4}"/><g class="axis"><text x="${x(t)}" y="${mt-8}" text-anchor="middle">${esc(fmtC(t))}</text></g>`});
  rows.forEach((r,i)=>{const y=mt+i*rh,bh=rh-12,a=Math.min(x(r.x0),x(r.x1)),w=Math.max(2,Math.abs(x(r.x1)-x(r.x0)));
    const col=r.sub?'color-mix(in srgb,var(--co-ui) 40%,#8a94a6)':r.t==='total'?'var(--co-ui)':r.v>=0?'var(--up)':'var(--down)';
    s+=`<text x="${lw-10}" y="${y+bh/2+10}" text-anchor="end" class="bl ${r.t==='total'?'bt':''}">${esc(r.k)}</text>`;
    s+=`<rect x="${a}" y="${y+6}" width="${w}" height="${bh}" rx="3" fill="${col}" ${r.t==='total'?'':'fill-opacity=".9"'}/>`;
    if(i<rows.length-1){const xe=x(r.x1);s+=`<line x1="${xe}" x2="${xe}" y1="${y+6+bh}" y2="${y+rh+6}" stroke="var(--muted)" stroke-dasharray="2 2"/>`}
    const lbl=r.t==='total'?fmtMn(r.v):(r.v>=0?'+':'−')+nf(Math.abs(r.v),1);
    s+=`<text x="${Math.max(x(r.x0),x(r.x1))+6}" y="${y+bh/2+10}" class="bv ${r.t==='total'?'bt':r.v>=0?'up':'down'}">${esc(lbl)}</text>`});
  return s+'</svg>';
}

/* ---------- karşılaştırma yazıları ---------- */
const KARS=DATA.comparisons||[];
function karsLink(K){const P=K.substack.published;return P?P.url.replace(/^https?:\/\//,''):'[Substack linki · yayından sonra]'}
function renderKars(id){const K=KARS.find(x=>x.id===id);if(!K)return renderOzetIndex();const A=BY[K.a],B=BY[K.b],U=K.substack;
  document.documentElement.style.setProperty('--co','var(--accent)');
  const abs=u=>new URL(u,location.href).href;
  const body=U.blocks.map(b=>blockHTML(b,{abs:1})).join('');
  const imgs=U.blocks.filter(b=>b.url);const T=K.social?.tweets||[];
  app.innerHTML=`<div class="ozbar"><button class="chip" data-back="OZET-${K.a}">← ${K.a} özeti</button><button class="chip" data-back="OZET-${K.b}">← ${K.b} özeti</button><button class="chip" data-back="HABERLER-${K.a}">${K.a} haberleri</button><button class="chip" data-back="HABERLER-${K.b}">${K.b} haberleri</button><button class="chip" data-back="HABERLER">Tüm haberler</button></div>
   <section class="ozhero kars"><div class="klogos"><span class="logo"><img src="${LOGOS[K.a]}" alt=""></span><span class="logo"><img src="${LOGOS[K.b]}" alt=""></span></div><div><div class="eyebrow">Karşılaştırma · ${esc(K.a)} ve ${esc(K.b)} · ${esc(QL(K.p))}</div><h1>${esc(K.headline)}</h1>
    <div class="ozbasis"><span class="badge" style="color:var(--accent)">Claude ile hazırlandı · ${esc(K.date)}</span>${K.basis.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div></section>
   <div class="grid"><div class="panel s12" id="ozsub"><div class="ph"><h2>${PUB?(U.published?`Yazı · <a href="${esc(U.published.url)}" target="_blank" rel="noopener" style="color:var(--accent)">Substack'te de yayında ↗</a>`:'Yazı'):`Substack yazısı · ${U.published?`<a href="${esc(U.published.url)}" target="_blank" rel="noopener" style="color:var(--accent)">yayında (${esc(U.published.date)}) ↗</a>`:`taslak${U.draft?` · <a href="${esc(U.draft)}" target="_blank" rel="noopener" style="color:var(--accent)">Substack'te aç ↗</a>`:''}`}`}</h2><div class="controls dev"><button class="chip" id="subcp">Biçimli kopyala (görsellerle)</button><button class="chip" id="submd">Markdown kopyala</button><button class="chip" id="subdl">Görselleri indir (${imgs.length})</button></div></div>
    <nav class="ktoc" aria-label="Yazının bölümleri">${U.blocks.filter(isHead).map((b,j)=>`<button class="chip" data-kh="${j}">${esc(headTxt(b).split(':')[0])}</button>`).join('')}<button class="chip dev" data-kh="x">X taslağı</button></nav>
    <article class="subart"><h1>${esc(U.title)}</h1><p class="subt">${esc(U.subtitle)}</p><p class="subby">Smart Cüzdan yazısı · yazarın kişisel görüşlerini içerebilir, yatırım tavsiyesi değildir.</p>${body}<p class="subsrc"><b>Kaynaklar:</b> ${U.sources.map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)}</a>`).join(' · ')}</p><p class="subsrc"><i>${esc(U.disclaimer)}</i></p></article>
    <p class="note dev">Görseller 1920×1080. [ÖNERİ] işaretli bölümler senin dolduracağın kısımlar.</p></div>
   <div class="panel s12 dev" id="ozsoc"><div class="ph"><h2>${ico('x','ic')} X taslağı · @SmartCuzdan · tek görsel</h2></div>
    <p class="note">Sıra: önce Substack yazısı yayımlanır, sonra ana tweet görselle, altına yanıt olarak link.</p>
    <ol class="tw-list">${T.map((t,i)=>{const R='Okumak için: '+karsLink(K);return `<li><div class="tw-t"><div class="tw-n">Ana tweet</div><pre>${esc(t.t)}</pre><div class="tw-f"><span class="${[...t.t].length>280?'down':''}">${[...t.t].length}/280 karakter</span><span><button class="chip" data-kcp="${i}">Metni kopyala</button> <a class="chip" href="${esc(t.img)}" download>Görseli indir</a></span></div>
     <div class="tw-n" style="margin-top:14px">↳ yanıt</div><pre>${esc(R)}</pre><div class="tw-f"><span>${[...R].length}/280 karakter</span><span><button class="chip" data-kcr="${i}">Metni kopyala</button></span></div></div>
     <figure><img src="${esc(t.img)}" alt="X görseli" style="width:100%;border-radius:10px;border:1px solid var(--line)"></figure></li>`}).join('')}</ol>
    <p class="note">Görsel 1080×1350 (4:5). Taslak; göndermeden önce gözden geçirin.</p></div></div><p class="note">${esc(K.note||'')}</p>`;
  app.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(b.dataset.back));
  app.querySelectorAll('[data-kh]').forEach(b=>b.onclick=()=>{const t=b.dataset.kh==='x'?$('#ozsoc'):app.querySelectorAll('.subart h2')[+b.dataset.kh];t?.scrollIntoView({behavior:'smooth',block:'start'})});
  app.querySelectorAll('[data-kcp]').forEach(b=>b.onclick=()=>copyTxt(T[+b.dataset.kcp].t,b));
  app.querySelectorAll('[data-kcr]').forEach(b=>b.onclick=()=>copyTxt('Okumak için: '+karsLink(K),b));
  const md=()=>`# ${U.title}\n\n*${U.subtitle}*\n\n`+U.blocks.map(b=>{const t=x=>String(x??'').replace(/<[^>]+>/g,'');return isHead(b)?`## ${headTxt(b)}`:b.h3!=null?`### ${t(b.h3)}`:b.p!=null?t(b.p):b.ul?b.ul.map(x=>'- '+t(x)).join('\n'):b.ol?b.ol.map((x,i)=>(i+1)+'. '+t(x)).join('\n'):b.q!=null?'> '+t(b.q):b.hr?'---':b.cta!=null?t(b.cta):b.embed?b.embed:b.url?`![${b.alt||''}](${abs(b.url)})`:''}).join('\n\n')+`\n\n**Kaynaklar:** `+U.sources.map(x=>`[${x.l}](${x.u})`).join(' · ')+`\n\n*${U.disclaimer}*\n`;
  $('#submd').onclick=e=>copyTxt(md(),e.currentTarget);
  $('#subcp').onclick=async e=>{const btn=e.currentTarget;const html=$('.subart').outerHTML;try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([md()],{type:'text/plain'})})]);const o=btn.textContent;btn.textContent='Kopyalandı';setTimeout(()=>btn.textContent=o,1400)}catch(_){const r=document.createRange();r.selectNode($('.subart'));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);try{document.execCommand('copy');btn.textContent='Kopyalandı'}catch(__){}sl.removeAllRanges()}};
  $('#subdl').onclick=async()=>{for(const b of imgs){const a=document.createElement('a');a.href=b.url;a.download=b.url.split('/').pop();document.body.appendChild(a);a.click();a.remove();await new Promise(r=>setTimeout(r,350))}};
}
const YAZI=DATA.yazilar||[];
function yaziLink(K){const P=K.substack.published;return P?P.url.replace(/^https?:\/\//,''):'[Substack linki · yayından sonra]'}
function renderYazi(id){const K=YAZI.find(x=>x.id===id);if(!K)return renderHaberler('');const A=BY[K.tags[0]],U=K.substack;
  document.documentElement.style.setProperty('--co','var(--accent)');
  const abs=u=>new URL(u,location.href).href;
  const body=U.blocks.map(b=>blockHTML(b,{abs:1})).join('');
  const imgs=U.blocks.filter(b=>b.url);const T=K.social?.tweets||[];
  app.innerHTML=`<div class="ozbar">${K.sektor?`<button class="chip" data-back="SEKTOR-${grpKey(K.sektor)}">← ${esc(K.sektor)} sektörü</button>`:K.tags.map(t=>`<button class="chip" data-back="${t}">← ${t} sayfası</button><button class="chip" data-back="HABERLER-${t}">${t} yazıları</button>`).join('')}<button class="chip" data-back="HABERLER">Tüm yazılar</button></div>
   <section class="ozhero kars"><div class="klogos">${K.tags.slice(0,K.sektor?3:9).map(t=>`<span class="logo"><img src="${LOGOS[t]}" alt=""></span>`).join('')}</div><div><div class="eyebrow">${esc(K.tur||'Analiz')} · ${esc(K.sektor?K.sektor+' · '+K.tags.length+' şirket':K.tags.join(', '))} · ${esc(K.date)}</div><h1>${esc(K.headline)}</h1>
    <div class="ozbasis"><span class="badge" style="color:var(--accent)">Claude ile hazırlandı · ${esc(K.date)}</span>${K.basis.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div></section>
   <div class="grid"><div class="panel s12" id="ozsub"><div class="ph"><h2>${PUB?(U.published?`Yazı · <a href="${esc(U.published.url)}" target="_blank" rel="noopener" style="color:var(--accent)">Substack'te de yayında ↗</a>`:'Yazı'):`Substack yazısı · ${U.published?`<a href="${esc(U.published.url)}" target="_blank" rel="noopener" style="color:var(--accent)">yayında (${esc(U.published.date)}) ↗</a>`:`taslak${U.draft?` · <a href="${esc(U.draft)}" target="_blank" rel="noopener" style="color:var(--accent)">Substack'te aç ↗</a>`:''}`}`}</h2><div class="controls dev"><button class="chip" id="subcp">Biçimli kopyala (görsellerle)</button><button class="chip" id="submd">Markdown kopyala</button><button class="chip" id="subdl">Görselleri indir (${imgs.length})</button></div></div>
    <nav class="ktoc" aria-label="Yazının bölümleri">${U.blocks.filter(isHead).map((b,j)=>`<button class="chip" data-kh="${j}">${esc(headTxt(b).split(':')[0])}</button>`).join('')}<button class="chip dev" data-kh="x">X taslağı</button></nav>
    <article class="subart"><h1>${esc(U.title)}</h1><p class="subt">${esc(U.subtitle)}</p><p class="subby">Smart Cüzdan yazısı · yazarın kişisel görüşlerini içerebilir, yatırım tavsiyesi değildir.</p>${body}<p class="subsrc"><b>Kaynaklar:</b> ${U.sources.map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)}</a>`).join(' · ')}</p><p class="subsrc"><i>${esc(U.disclaimer)}</i></p></article>
    <p class="note dev">[ÖNERİ] işaretli bölümler senin dolduracağın kısımlar.</p></div>
   <div class="panel s12 dev" id="ozsoc"><div class="ph"><h2>${ico('x','ic')} X taslağı · @SmartCuzdan · tek görsel</h2></div>
    <p class="note">Sıra: önce Substack yazısı yayımlanır, sonra ana tweet görselle, altına yanıt olarak link.</p>
    <ol class="tw-list">${T.map((t,i)=>{const R='Okumak için: '+yaziLink(K);return `<li><div class="tw-t"><div class="tw-n">Ana tweet</div><pre>${esc(t.t)}</pre><div class="tw-f"><span class="${[...t.t].length>280?'down':''}">${[...t.t].length}/280 karakter</span><span><button class="chip" data-kcp="${i}">Metni kopyala</button> <a class="chip" href="${esc(t.img)}" download>Görseli indir</a></span></div>
     <div class="tw-n" style="margin-top:14px">↳ yanıt</div><pre>${esc(R)}</pre><div class="tw-f"><span>${[...R].length}/280 karakter</span><span><button class="chip" data-kcr="${i}">Metni kopyala</button></span></div></div>
     <figure><img src="${esc(t.img)}" alt="X görseli" style="width:100%;border-radius:10px;border:1px solid var(--line)"></figure></li>`}).join('')}</ol>
    <p class="note">Görsel 1080×1350 (4:5). Taslak; göndermeden önce gözden geçirin.</p></div></div><p class="note">${esc(K.note||'')}</p>`;
  app.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(b.dataset.back));
  app.querySelectorAll('[data-kh]').forEach(b=>b.onclick=()=>{const t=b.dataset.kh==='x'?$('#ozsoc'):app.querySelectorAll('.subart h2')[+b.dataset.kh];t?.scrollIntoView({behavior:'smooth',block:'start'})});
  app.querySelectorAll('[data-kcp]').forEach(b=>b.onclick=()=>copyTxt(T[+b.dataset.kcp].t,b));
  app.querySelectorAll('[data-kcr]').forEach(b=>b.onclick=()=>copyTxt('Okumak için: '+yaziLink(K),b));
  const md=()=>`# ${U.title}\n\n*${U.subtitle}*\n\n`+U.blocks.map(b=>{const t=x=>String(x??'').replace(/<[^>]+>/g,'');return isHead(b)?`## ${headTxt(b)}`:b.h3!=null?`### ${t(b.h3)}`:b.p!=null?t(b.p):b.ul?b.ul.map(x=>'- '+t(x)).join('\n'):b.ol?b.ol.map((x,i)=>(i+1)+'. '+t(x)).join('\n'):b.q!=null?'> '+t(b.q):b.hr?'---':b.cta!=null?t(b.cta):b.embed?b.embed:b.url?`![${b.alt||''}](${abs(b.url)})`:''}).join('\n\n')+`\n\n**Kaynaklar:** `+U.sources.map(x=>`[${x.l}](${x.u})`).join(' · ')+`\n\n*${U.disclaimer}*\n`;
  $('#submd').onclick=e=>copyTxt(md(),e.currentTarget);
  $('#subcp').onclick=async e=>{const btn=e.currentTarget;const html=$('.subart').outerHTML;try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([md()],{type:'text/plain'})})]);const o=btn.textContent;btn.textContent='Kopyalandı';setTimeout(()=>btn.textContent=o,1400)}catch(_){const r=document.createRange();r.selectNode($('.subart'));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);try{document.execCommand('copy');btn.textContent='Kopyalandı'}catch(__){}sl.removeAllRanges()}};
  $('#subdl').onclick=async()=>{for(const b of imgs){const a=document.createElement('a');a.href=b.url;a.download=b.url.split('/').pop();document.body.appendChild(a);a.click();a.remove();await new Promise(r=>setTimeout(r,350))}};
}
/* ---------- haberler (blog: vitrin, kategoriler, şirket etiketleri) ---------- */
const TUR={haber:'Haber özeti',ozet:'Dönem özeti',kars:'Karşılaştırma',analiz:'Analiz'};
const KAT={ozet:{l:'Bilanço özetleri',d:'Her çeyrek açıklanan finansal raporların kalem kalem özeti.',i:'M4 19V9M10 19V5M16 19v-7M22 19H2'},
 haber:{l:'KAP haberleri',d:'Önemli KAP açıklamalarının kısa ve kaynaklı özeti.',i:'M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 4h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5'},
 kars:{l:'Karşılaştırmalar',d:'Aynı sektördeki şirketler aynı esasla yan yana.',i:'M7 4v16M17 4v16M3 8h8M13 16h8'},
 analiz:{l:'Analizler',d:'Soru-cevap ve açıklayıcı yazılar.',i:'M12 18h.01M9.1 9a3 3 0 1 1 4.2 2.7c-.8.4-1.3 1.2-1.3 2.1V14'}};
const stripT=t=>String(t||'').replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g,'$1');
const readMin=parts=>Math.max(1,Math.round(parts.join(' ').split(/\s+/).filter(Boolean).length/200));
function feedItems(){const pd=d=>{const m=/^(\d{2})\.(\d{2})\.(\d{4})/.exec(d||'');return m?m[3]+m[2]+m[1]:''};
  const txt=b=>(b||[]).flatMap(x=>typeof x==='string'?[x]:Object.values(x||{}).flat(3)).filter(x=>typeof x==='string');
  const I=[];COS.forEach(c=>{(c.news||[]).forEach(n=>I.push({k:'haber',tags:[c.t],title:newsTitle(c,n),head:n.headline,date:n.date,sk:pd(n.date)+String(n.id).padStart(11,'0'),go:'HABER-'+c.t+'-'+n.id,sub:n.tur||'Haber',
      cover:{label:(n.sunum?'Şirket sunumu':n.ir?'Şirket sitesi':'KAP')+' · '+(n.tur||'Bildirim'),big:n.title},min:readMin([n.headline,...(n.bullets||[]),n.context||'',...(n.body||[]).map(b=>b.p||b.h||b.h3||(b.ul||b.ol||[]).join(' ')||'')])}));
    (c.summaries||[]).forEach(S=>{const k0=(S.kpis||[])[0];const yoy=k0&&k0.y>0&&k0.c>=0?(k0.c/k0.y-1)*100:null;const yd=k0&&yoy==null&&k0.y!=null?k0.c-k0.y:null;
      I.push({k:'ozet',tags:[c.t],title:c.t+' '+S.p.slice(0,4)+'/'+(+S.p.slice(5,7))+' bilanço özeti',head:S.headline,date:S.date,sk:pd(S.date)+'0',go:'OZET-'+c.t+'-'+S.p,sub:QL(S.p),pub:S.substack&&S.substack.published,
        cover:{label:'Bilanço · '+QL(S.p),stat:k0?nf(k0.c)+' Mn TL':'',statL:k0?stripT(k0.k):'',delta:yoy,dabs:yd},min:readMin(txt(S.substack&&S.substack.blocks).concat([S.headline]))})})});
  KARS.forEach(K=>I.push({k:'kars',tags:[K.a,K.b],title:K.substack.title,head:K.headline,date:K.date,sk:pd(K.date)+'1',go:'KARS-'+K.id,sub:QL(K.p),pub:K.substack.published,
    cover:{label:'Karşılaştırma · '+QL(K.p)},min:readMin(txt(K.substack.blocks).concat([K.headline]))}));
  YAZI.forEach(K=>I.push({k:'analiz',tags:K.tags,title:K.substack.title,head:K.headline,date:K.date,sk:pd(K.date)+'2',go:'YAZI-'+K.id,sub:K.tur||'Analiz',pub:K.substack.published,
    cover:{label:(K.tur||'Analiz'),big:(K.cover&&K.cover.big)||K.substack.title},min:readMin(txt(K.substack.blocks).concat([K.headline]))}));
  return I.sort((a,b)=>b.sk.localeCompare(a.sk))}
function coverHTML(x,size){const C=x.cover||{},t=x.tags||[],c1=BY[t[0]]?.color||'#0B2545',c2=(BY[t[1]]||BY[t[0]])?.color||'#19C3B1';
  const logos=t.length?(t.length>4?t.slice(0,3).concat(['+'+(t.length-3)]):t).map(k=>k[0]==='+'?`<span class="bl-logo" style="display:grid;place-items:center;font:600 12px var(--f-mono);color:var(--muted)">${k}</span>`:`<span class="bl-logo"><img src="${LOGOS[k]}" alt="${esc(k)}"></span>`).join(x.k==='kars'?'<b class="bl-vs">vs</b>':''):'<span class="bl-logo"><img src="/marka/sonar-ikon.svg" alt="Sonar"></span>';
  let mid='';if(x.k==='ozet'&&C.stat)mid=`<div class="bl-stat"><small>${esc(C.statL)}</small><strong>${esc(C.stat)}</strong>${C.delta!=null?`<em class="${C.delta>=0?'up':'dn'}">${C.delta>=0?'▲':'▼'} %${nf(Math.abs(C.delta))} yıllık</em>`:C.dabs!=null?`<em class="${C.dabs>=0?'up':'dn'}">${C.dabs>=0?'+':'−'}${nf(Math.abs(C.dabs))} Mn TL yıllık</em>`:''}</div>`;
  else if(x.k==='haber'||x.k==='analiz')mid=`<div class="bl-stat"><strong class="bl-q">${esc(C.big)}</strong></div>`;
  else if(x.k==='kars')mid=`<div class="bl-stat"><strong class="bl-q">${esc(t[0])} ile ${esc(t[1])}</strong><small>aynı esasla, kalem kalem</small></div>`;
  return `<div class="bl-cover ${size||''}" style="--c1:${c1};--c2:${c2}"><i class="bl-rings" aria-hidden="true"></i><div class="bl-logos">${logos}</div>${mid}<span class="bl-lab">${esc(C.label)}</span></div>`}
function metaHTML(x){return `<span class="bl-meta">${x.tags.map(t=>`<span class="bl-tag" style="--c:${BY[t].color}"><i class="dot"></i>${t}</span>`).join('')}<span>${esc(x.date)}</span><span>${x.min} dk okuma</span>${x.pub?'<span class="bl-pub">Substack\'te yayında</span>':''}</span>`}
function cardHTML(x,cls){return `<button class="bl-card ${cls||''}" data-hgo="${esc(x.go)}">${coverHTML(x)}<span class="bl-body"><span class="bl-kat">${esc(KAT[x.k].l)}</span><b>${esc(x.title)}</b><span class="bl-ex">${esc(x.head)}</span>${metaHTML(x)}</span></button>`}
function renderHaberler(tag){{const r=$('.rail');document.documentElement.style.setProperty('--railh',(r&&r.offsetHeight||0)+'px')}document.documentElement.style.setProperty('--co',BY[tag]?.color||'var(--accent)');
  const I=feedItems(),tur=state.htur||'',q=(state.hq||'').trim().toLocaleLowerCase('tr');
  const L=I.filter(x=>(!tag||x.tags.includes(tag))&&(!tur||x.k===tur)&&(!q||(x.title+' '+x.head+' '+x.tags.join(' ')).toLocaleLowerCase('tr').includes(q)));
  const cnt=t=>I.filter(x=>x.tags.includes(t)).length,kc=k=>I.filter(x=>(!tag||x.tags.includes(tag))&&x.k===k).length;
  const vitrin=!tur&&!q&&L.length>0;const F=vitrin?L[0]:null,side=vitrin?L.slice(1,4):[],rest=vitrin?L.slice(4):L;
  const tabs=[['', 'Tümü',I.filter(x=>!tag||x.tags.includes(tag)).length],...Object.keys(KAT).filter(k=>I.some(x=>x.k===k)).map(k=>[k,KAT[k].l,kc(k)])];
  const head=tag?`${esc(BY[tag].name)} <em>yazıları</em>`:`Haberler ve <em>yazılar</em>`;
  app.innerHTML=`<section class="bl-hero"><div><div class="eyebrow">Sonar · ${tag?esc(BY[tag].sector):'Blog'}</div><h1>${head}</h1><p>KAP açıklamalarının özetleri, bilanço özetleri ve karşılaştırmalar. Yorum yok, her rakamın kaynağı var.</p></div>
   <label class="bl-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="blq" placeholder="Yazılarda ara" value="${esc(state.hq||'')}" aria-label="Yazılarda ara"></label></section>
  <nav class="bl-nav" aria-label="Kategoriler"><div class="bl-tabs">${tabs.map(([k,l,n])=>`<button class="bl-tab" data-tur="${k}" aria-pressed="${tur===k}">${l}<span>${n}</span></button>`).join('')}<button class="bl-tab" data-go="DUYURU">SPK ve Borsa İstanbul${DUY?`<span>${DUY.length}</span>`:''}</button></div>
   <div class="bl-cos"><button class="bl-co" data-tag="" aria-pressed="${!tag}">Tüm şirketler</button>${COS.filter(c=>cnt(c.t)).map(c=>`<button class="bl-co" data-tag="${c.t}" aria-pressed="${tag===c.t}" style="--c:${c.color}"><i class="dot"></i>${c.t}<span>${cnt(c.t)}</span></button>`).join('')}</div></nav>
  ${vitrin?`<section class="bl-vitrin" aria-label="Vitrin"><button class="bl-feat" data-hgo="${esc(F.go)}">${coverHTML(F,'big')}<span class="bl-body"><span class="bl-kat">Öne çıkan · ${esc(KAT[F.k].l)}</span><b>${esc(F.title)}</b><span class="bl-ex">${esc(F.head)}</span>${metaHTML(F)}<span class="bl-more">Yazıyı oku →</span></span></button>
    ${side.length?`<div class="bl-side"><h3>Son eklenenler</h3>${side.map(x=>`<button class="bl-mini" data-hgo="${esc(x.go)}">${coverHTML(x,'mini')}<span><span class="bl-kat">${esc(KAT[x.k].l)}</span><b>${esc(x.title)}</b><span class="bl-meta"><span>${esc(x.date)}</span><span>${x.min} dk</span></span></span></button>`).join('')}</div>`:''}</section>
   <section class="bl-kats" aria-label="Kategoriler">${Object.entries(KAT).filter(([k])=>kc(k)).map(([k,K])=>`<button class="bl-katc" data-tur="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${K.i}"/></svg><b>${K.l}</b><span>${K.d}</span><em>${kc(k)} yazı →</em></button>`).join('')}</section>`:''}
  ${!tur&&!q?duyBand(tag):''}
  ${rest.length?`<section class="bl-sec"><div class="bl-sh"><h2>${vitrin?'Diğer yazılar':q?'Arama sonuçları':tur?esc(KAT[tur].l):'Yazılar'}</h2><span>${rest.length} yazı</span></div><div class="bl-grid">${rest.map(x=>cardHTML(x)).join('')}</div></section>`:(!vitrin?`<p class="note" style="margin:24px 0">Bu seçimde henüz yazı yok.</p>`:'')}
  <section class="bl-foot"><div class="panel"><h3>Şirketler</h3><div class="bl-colist">${COS.map(c=>`<button class="bl-corow" data-tag="${cnt(c.t)?c.t:''}" data-co="${c.t}" style="--c:${c.color}"><span class="bl-logo sm"><img src="${LOGOS[c.t]}" alt=""></span><span><b>${esc(c.name)}</b><small>${esc(c.sector)}</small></span><em>${cnt(c.t)?cnt(c.t)+' yazı':'şirket sayfası →'}</em></button>`).join('')}</div></div>
   <div class="panel bl-sub"><img src="/marka/sonar-ikon.svg" alt="" width="44" height="44"><h3>Yazılar Substack'te de</h3><p>Bilanço özetleri ve karşılaştırmalar smartcuzdan Substack'te yayımlanıyor. Yeni yazılar e-postana gelsin.</p><a class="bl-cta" href="https://smartcuzdan.substack.com" target="_blank" rel="noopener">smartcuzdan.substack.com →</a></div></section>`;
  app.querySelectorAll('[data-hgo]').forEach(b=>b.onclick=()=>go(b.dataset.hgo));duyBind(app);app.querySelectorAll('.bl-nav [data-go],.dy-band [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  app.querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>{const t=b.dataset.tag;if(!t&&b.dataset.co)return go(b.dataset.co);go(t?'HABERLER-'+t:'HABERLER')});
  app.querySelectorAll('[data-tur]').forEach(b=>b.onclick=()=>{state.htur=b.dataset.tur;renderHaberler(tag);renderSide();const n=$('.bl-nav');if(n&&n.getBoundingClientRect().top<0)n.scrollIntoView({block:'start'})});
  const qi=$('#blq');if(qi){qi.oninput=()=>{state.hq=qi.value;const p=qi.selectionStart;renderHaberler(tag);const n=$('#blq');n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}
}
/* ---------- SPK ve Borsa İstanbul duyuruları (bekçi: bekci/duzenleyici.py → açık depo bekci/duyurular.json) ---------- */
/* bekçi verisi sitenin kendi adresinden (/veri/, Render) okunur; yoksa açık depodan (raw) */
const VERI=(f,raw)=>fetch('/veri/'+f+'?v='+Math.floor(Date.now()/3e5),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>raw?fetch(raw+'?v='+Math.floor(Date.now()/3e5),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null):null);
const DUY_URL='https://raw.githubusercontent.com/cagriakkoc-dev/sonar/main/bekci/duyurular.json';
const DUYK={'spk-bulten':{l:'SPK bülteni',c:'#c2410c'},'spk-basin':{l:'SPK duyurusu',c:'#b45309'},'bist':{l:'Borsa İstanbul',c:'#1d4ed8'}};
let DUY=null,duyP=null;
const DUZ_URL='https://raw.githubusercontent.com/cagriakkoc-dev/sonar/main/bekci/duyuru_duzelt.json';
/* panel düzeltmeleri (duyuru_duzelt.json): {"<id>":{gizli,t,kod_ekle,kod_cikar},"ekle":[kayıt]}; bekçideki duzelt() ile aynı kural */
function duyDuzelt(L,D){D=D&&typeof D==='object'?D:{};const E=(Array.isArray(D.ekle)?D.ekle:[]).filter(e=>e&&e.id&&e.t&&e.u).map(e=>({...e,elle:true}));
  return L.concat(E).flatMap(x=>{const o=x.id[0]!=='_'?D[x.id]:null;if(!o||typeof o!=='object')return [x];if(o.gizli)return [];
    const y={...x};if(o.t)y.t=o.t;const k=(x.kod||[]).filter(t=>!(o.kod_cikar||[]).includes(t));(o.kod_ekle||[]).forEach(t=>{if(!k.includes(t))k.push(t)});y.kod=k;
    if(x.bol)y.bol=Object.fromEntries(Object.entries(x.bol).filter(([t])=>k.includes(t)));return [y]}).sort((a,b)=>((b.d||'')+b.id).localeCompare((a.d||'')+a.id))}
function duyLoad(){if(duyP)return duyP;
  duyP=Promise.all([VERI('duyurular.json',DUY_URL),VERI('duyuru_duzelt.json',DUZ_URL)]).then(([L,D])=>{DUY=duyDuzelt((Array.isArray(L)?L:[]).filter(x=>x&&x.id&&x.t&&x.u),D);
  const v=state.view||'';if(v==='DUYURU'||v==='HABERLER'||v.startsWith('HABERLER-'))render();return DUY});return duyP}
const duyTarih=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d||'');return m?m[3]+'.'+m[2]+'.'+m[1]:''};
function duyRow(x,full){const K=DUYK[x.k]||{l:x.k,c:'#64748b'},kod=(x.kod||[]).filter(t=>BY[t]),bol=x.bol||{},N=full?kod.length:6;
  return `<div class="dy-i"><span class="dy-d">${esc(duyTarih(x.d))}</span><div class="dy-b"><span class="dy-k" style="--dk:${K.c}">${esc(K.l)}</span><a class="dy-t" href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a>
   ${kod.length?`<div class="dy-tags">${kod.slice(0,N).map(t=>`<button class="dy-tag" data-dyco="${t}" style="--c:${BY[t].color}" title="${esc(BY[t].name)}"><i class="dot"></i>${t}${bol[t]?`<small>${esc(bol[t])}</small>`:''}</button>`).join('')}${kod.length>N?`<button class="dy-more" data-dyall="1">+${kod.length-N} şirket</button>`:''}</div>`:''}</div></div>`}
function duyBind(root){root.querySelectorAll('[data-dyco]').forEach(b=>b.onclick=()=>go(b.dataset.dyco));root.querySelectorAll('[data-dyall]').forEach(b=>b.onclick=()=>go('DUYURU'))}
function duyBand(tag){if(DUY==null){duyLoad();return ''}const L=DUY.filter(x=>!tag||(x.kod||[]).includes(tag)).slice(0,tag?8:5);if(!L.length)return '';
  return `<section class="bl-sec dy-band"><div class="bl-sh"><h2>${tag?esc(tag)+' · SPK ve Borsa İstanbul':'SPK ve Borsa İstanbul duyuruları'}</h2><button class="chip" data-go="DUYURU">Tümü →</button></div><div class="dy-l">${L.map(x=>duyRow(x)).join('')}</div></section>`}
function renderDuyurular(){document.documentElement.style.setProperty('--co','var(--accent)');
  if(DUY==null){app.innerHTML=`<section class="bl-hero"><div><div class="eyebrow">Sonar · Haberler</div><h1>SPK ve Borsa İstanbul <em>duyuruları</em></h1><p>Yükleniyor…</p></div></section>`;duyLoad();return}
  const k=state.dyk||'',co=state.dyco||'',q=(state.dyq||'').trim().toLocaleLowerCase('tr');
  const L=DUY.filter(x=>(!k||x.k===k)&&(!co||(x.kod||[]).includes(co))&&(!q||(x.t+' '+(x.kod||[]).join(' ')+' '+Object.values(x.bol||{}).join(' ')).toLocaleLowerCase('tr').includes(q)));
  const cnt={};DUY.forEach(x=>(x.kod||[]).forEach(t=>{if(BY[t])cnt[t]=(cnt[t]||0)+1}));const cos=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b));
  app.innerHTML=`<div class="ozbar"><button class="chip" data-back="HABERLER">← Haberler</button></div>
  <section class="bl-hero"><div><div class="eyebrow">Sonar · Haberler</div><h1>SPK ve Borsa İstanbul <em>duyuruları</em></h1><p>SPK haftalık bültenleri, SPK basın duyuruları ve Borsa İstanbul duyuruları. Başlık kaynağa gider; bülten ve duyuruda adı geçen Sonar şirketleri etiketlenir.</p></div>
   <label class="bl-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="dyq" placeholder="Duyurularda ara" value="${esc(state.dyq||'')}" aria-label="Duyurularda ara"></label></section>
  <nav class="bl-nav" aria-label="Kaynaklar"><div class="bl-tabs">${[['','Tümü',DUY.length],...Object.entries(DUYK).map(([kk,K])=>[kk,K.l==='SPK bülteni'?'SPK bültenleri':K.l==='SPK duyurusu'?'SPK duyuruları':K.l,DUY.filter(x=>x.k===kk).length])].map(([kk,l,n])=>`<button class="bl-tab" data-dyk="${kk}" aria-pressed="${k===kk}">${l}<span>${n}</span></button>`).join('')}</div>
   ${cos.length?`<div class="bl-cos"><button class="bl-co" data-dyf="" aria-pressed="${!co}">Tüm şirketler</button>${cos.map(t=>`<button class="bl-co" data-dyf="${t}" aria-pressed="${co===t}" style="--c:${BY[t].color}"><i class="dot"></i>${t}<span>${cnt[t]}</span></button>`).join('')}</div>`:''}</nav>
  <section class="bl-sec">${L.length?`<div class="dy-l">${L.slice(0,200).map(x=>duyRow(x,true)).join('')}</div>`:`<p class="note" style="margin:24px 0">Bu seçimde duyuru yok.</p>`}
   <p class="dy-note">Kaynak: spk.gov.tr ve borsaistanbul.com; liste gün içinde otomatik güncellenir. Şirket etiketleri metindeki şirket adlarından otomatik eşleştirilir, eksik veya fazla olabilir; bültendeki bölüm adı yanında yazar. Yatırım tavsiyesi değildir.</p></section>`;
  app.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(b.dataset.back));duyBind(app);
  app.querySelectorAll('[data-dyk]').forEach(b=>b.onclick=()=>{state.dyk=b.dataset.dyk;renderDuyurular()});
  app.querySelectorAll('[data-dyf]').forEach(b=>b.onclick=()=>{state.dyco=b.dataset.dyf;renderDuyurular()});
  const qi=$('#dyq');if(qi){qi.oninput=()=>{state.dyq=qi.value;const p=qi.selectionStart;renderDuyurular();const n=$('#dyq');n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}}
/* ---------- hakkında, yöntem ve yasal uyarı ---------- */

/* ---------- Temettü hesapla: hisse + lot → yıllık / aylık brüt ve net temettü (son ödenen yıl ve Sonar 2027 tahmini) ---------- */
const TMT_K='sonar_temettu';
function tmtOku(){try{const a=JSON.parse(localStorage.getItem(TMT_K)||'[]');return Array.isArray(a)?a.filter(x=>x&&BY[x.t]&&x.l>0):[]}catch(e){return []}}
function tmtYaz(a){try{localStorage.setItem(TMT_K,JSON.stringify(a))}catch(e){}}
function tmtFiyat(c){const P=PFV.son?pfFiyat(c.t):null;if(P)return {v:P.v,p:P.d};const R=(c.rat||[]).filter(r=>r.price&&r.price.close).at(-1);if(R)return {v:R.price.close,p:R.p};const V=(c.val||[]).filter(v=>v.price).at(-1);return V?{v:V.price,p:V.p}:null}
const TMT_AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
function tmtSatir(c,lot){const D=(c.div||[]).filter(d=>d.g>0);const L=D.at(-1)||null,T=c.divT,F=tmtFiyat(c);
  const sonG=L?L.g:0,sonN=L?(L.n??L.g*.85):0;const tG=T?(T.k==='zarar'?0:T.g):null;
  let aylar=[];if(L){if(L.odeme&&L.odeme.length)aylar=L.odeme.map(o=>[+o[0].slice(5,7),o[1]]);else{const s=[L.note||'',...(L.src||[])].join(' ');const M=(s.match(/Ödeme:?\s*(\d{2})\.(\d{2})\.(\d{4})/g)||[]).map(m=>+m.match(/\.(\d{2})\./)[1]).filter(Boolean);aylar=M.map(k=>[k,1/M.length])}}
  return {c,lot,L,T,F,sonG,sonN,tG,yB:lot*sonG,yN:lot*sonN,tB:tG==null?null:lot*tG,tN:tG==null?null:lot*tG*(sonG?sonN/sonG:.85),tutar:F?lot*F.v:null,ver:F&&sonG?sonG/F.v*100:null,tver:F&&tG?tG/F.v*100:null,aylar}}
const TMT_PAL=['#2f6fd6','#d58a20','#3fb37f','#bf4f74','#7a67bd','#4aa8c9','#a3a948','#e07b39','#8d6e63','#5c7cfa','#e0567a','#3fb8af'];
const TMT_AK='sonar_temettu_ayar';
function tmtAyar(){let a={};try{a=JSON.parse(localStorage.getItem(TMT_AK)||'{}')||{}}catch(e){}return {esas:a.esas==='brut'?'brut':'net',gor:a.gor==='sirket'?'sirket':'toplam',htur:a.htur==='yil'?'yil':'ay',htutar:+a.htutar>0?+a.htutar:0,hesas:a.hesas==='son'?'son':'tah',hyil:+a.hyil>=1&&+a.hyil<=40?Math.round(+a.hyil):10,hek:+a.hek>0?+a.hek:0,hgy:a.hgy!==false,henf:a.henf!=null&&a.henf!==''&&isFinite(+a.henf)?+a.henf:12,hgr:a.hgr!=null&&a.hgr!==''&&isFinite(+a.hgr)?+a.hgr:null,hnom:a.hnom===true}}
function tmtAyarYaz(p){const a=Object.assign(tmtAyar(),p);try{localStorage.setItem(TMT_AK,JSON.stringify(a))}catch(e){}return a}
const tmtRenk=i=>TMT_PAL[i%TMT_PAL.length];
/* şirket kırılımı ipucu: büyükten küçüğe */
function tmtKirilim(baslik,parca){const T=parca.reduce((a,x)=>a+x.v,0);const P=parca.filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  return `<div class="eyebrow">${esc(baslik)}</div><table style="border-collapse:collapse;font-size:12px;margin-top:4px">${P.map(x=>`<tr><td style="padding:2px 8px 2px 0"><span class="sw" style="background:${x.col}"></span> ${x.t}</td><td style="text-align:right;font-family:var(--f-mono);padding-right:8px">${nf(x.v,0)} TL</td><td style="text-align:right;font-family:var(--f-mono);color:var(--muted)">%${nf(T?x.v/T*100:0,1)}</td></tr>`).join('')}<tr><td style="padding-top:4px"><b>Toplam</b></td><td style="text-align:right;font-family:var(--f-mono);padding-right:8px;padding-top:4px"><b>${nf(T,0)} TL</b></td><td></td></tr></table>`}
function tmtPasta(S,k,baslik){const R=S.map((r,i)=>({t:r.c.t,v:r[k]||0,col:tmtRenk(i)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);const T=R.reduce((a,x)=>a+x.v,0);if(!T)return '';
  const C=60,r=58,rw=15,cx=C,cy=C;let a0=-Math.PI/2,p='';
  R.forEach(x=>{const a=x.v/T*Math.PI*2,a1=a0+a;if(R.length===1){p+=`<circle cx="${cx}" cy="${cy}" r="${r-rw/2}" fill="none" stroke="${x.col}" stroke-width="${rw}"><title>${x.t} · %100</title></circle>`}else{const L=a>Math.PI?1:0,ro=r,ri=r-rw,P=(rr,aa)=>[cx+rr*Math.cos(aa),cy+rr*Math.sin(aa)].map(v=>v.toFixed(2)).join(' ');
    p+=`<path d="M ${P(ro,a0)} A ${ro} ${ro} 0 ${L} 1 ${P(ro,a1)} L ${P(ri,a1)} A ${ri} ${ri} 0 ${L} 0 ${P(ri,a0)} Z" fill="${x.col}"><title>${x.t} · %${nf(x.v/T*100,1)} · ${nf(x.v,0)} TL</title></path>`}a0=a1});
  return `<div class="tmtp"><h4>${esc(baslik)}</h4><div class="tmtpi"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(baslik)}: şirketlerin temettüdeki payı">${p}<text x="60" y="55" text-anchor="middle" font-size="8" fill="var(--muted)">toplam</text><text x="60" y="68" text-anchor="middle" font-size="${T>=1e6?8.5:10}" font-weight="700" fill="var(--fg)">${nf(T,0)} TL</text></svg>
   <ul>${R.map(x=>`<li><i style="background:${x.col}"></i><b>${x.t}</b><span>%${nf(x.v/T*100,1)}</span><em>${nf(x.v,0)} TL</em></li>`).join('')}</ul></div></div>`}
/* sütun: toplam ya da şirket renklerine göre yığılmış; data-tk ile ipucu */
function tmtSutun(parca,mx,yigin,cls){const T=parca.reduce((a,x)=>a+x.v,0);if(!yigin||!T)return `<i class="${cls||''}" style="height:${T/mx*100}%"></i>`;
  return `<div class="tst" style="height:${T/mx*100}%">${parca.filter(x=>x.v>0).sort((a,b)=>b.v-a.v).map(x=>`<i style="height:${x.v/T*100}%;background:${x.col}"></i>`).join('')}</div>`}
/* son 5 ödeme yılı: bu lotlarla alınacak temettü (pay başı tutarlar bedelsiz/bölünmeye göre düzeltilmiş) + 2027 tahmini */
function tmtGecmis(S,ay,TK){const Y=[...new Set(S.flatMap(r=>(r.c.div||[]).filter(d=>d.g>0).map(d=>d.y)))].sort();if(!Y.length)return '';const son=Y.at(-1),yil=[];for(let y=son-4;y<=son;y++)yil.push(y);
  const brut=ay.esas==='brut',tutar=d=>d?(brut?d.g:(d.n??d.g*.85)):0;const satir=S.map((r,i)=>({t:r.c.t,col:tmtRenk(i),v:yil.map(y=>{const d=(r.c.div||[]).find(x=>x.y===y);return r.lot*tutar(d)}),part:yil.map(y=>!!(r.c.div||[]).find(x=>x.y===y)?.part),tah:brut?r.tB:r.tN}));
  const top=yil.map((_,i)=>satir.reduce((a,x)=>a+x.v[i],0)),varT=S.some(r=>r.tN!=null),tah=varT?satir.reduce((a,x)=>a+(x.tah||0),0):null;const kis=yil.map((_,i)=>satir.some(x=>x.part[i]&&x.v[i]>0));
  const deg=(a,b)=>b>0?((a/b-1)*100):null,dh=v=>v==null?'':`<span style="color:${v>=0?'var(--up)':'var(--down)'}">${v>=0?'▲':'▼'} %${nf(Math.abs(v),1)}</span>`;
  const B=[...yil.map((y,i)=>({l:String(y)+(kis[i]?'*':''),bas:String(y)+(kis[i]?' (kısmi yıl)':''),v:top[i],c:i?deg(top[i],top[i-1]):null,t:0,p:satir.map(x=>({t:x.t,col:x.col,v:x.v[i]}))})),...(varT?[{l:'2027 T',bas:'2027 · Sonar tahmini',v:tah,c:deg(tah,top.at(-1)),t:1,p:satir.map(x=>({t:x.t,col:x.col,v:x.tah||0}))}]:[])];const mx=Math.max(...B.map(b=>b.v))||1;
  const lb=brut?'brüt':'net';
  return `<h3 style="margin:18px 0 6px;font-size:15px">Son 5 yıl · bu lotlarla alınacak ${lb} temettü</h3><p class="note" style="margin:0 0 10px">Lot sayıların 5 yıldır aynı olsaydı her ödeme yılında hesabına geçecek ${lb} temettü ve bir önceki yıla göre değişim. Sütunun üzerine gel (mobilde dokun): şirket kırılımı.</p>
   <div class="tmtyil">${B.map(b=>{const k=TK.push(tmtKirilim(b.bas+' · '+lb,b.p))-1;return `<div class="ty${b.t?' tah':''}" data-tk="${k}"><span class="tc">${b.c==null?'&nbsp;':dh(b.c)}</span><b>${nf(b.v,0)}</b><div class="tb">${tmtSutun(b.p,mx,ay.gor==='sirket')}</div><span>${b.l}</span></div>`}).join('')}</div>
   <div class="tw" style="margin-top:10px"><table class="t tmt"><thead><tr><th>Hisse</th>${yil.map(y=>`<th>${y}</th>`).join('')}${varT?'<th>2027 T</th>':''}</tr></thead><tbody>
   ${satir.map(x=>`<tr><td style="text-align:left"><span class="sw" style="background:${x.col}"></span> <b>${x.t}</b></td>${x.v.map((v,i)=>`<td>${v?nf(v,0):'—'}${x.part[i]&&v?'*':''}</td>`).join('')}${varT?`<td>${x.tah!=null?nf(x.tah,0):'—'}</td>`:''}</tr>`).join('')}
   <tr><td style="text-align:left"><b>Toplam</b></td>${top.map((v,i)=>`<td><b>${nf(v,0)}</b><div class="note" style="margin:0">${i?dh(deg(v,top[i-1])):''}</div></td>`).join('')}${varT?`<td><b>${nf(tah,0)}</b><div class="note" style="margin:0">${dh(deg(tah,top.at(-1)))}</div></td>`:''}</tr></tbody></table></div>
   <p class="note">Tutarlar TL, ${brut?'brüt (stopaj öncesi)':'net (%15 stopaj ya da şirketin açıkladığı net)'}, nominal — enflasyondan arındırılmadı. * kısmi yıl: o yılın ödemeleri henüz tamamlanmamış olabilir. 2027 T: Sonar tahmini.</p>`}
/* Enflasyon varsayımı: TCMB Piyasa Katılımcıları Anketi (12 ve 24 ay sonrası TÜFE beklentisi), sonra uzun vade oranına doğrusal iniş (5. yıl) */
const TMT_ENF={kaynak:'TCMB Piyasa Katılımcıları Anketi (Kasım 2026)',y1:24.04,y2:18.02};
function tmtEnfYol(n,uz){const o=[];for(let t=1;t<=n;t++){let v;if(t===1)v=TMT_ENF.y1;else if(t===2)v=TMT_ENF.y2;else if(t>=5)v=uz;else v=TMT_ENF.y2+(uz-TMT_ENF.y2)*(t-2)/3;o.push(v)}return o}
/* Portföyün son 5 yıldaki reel (TÜFE'den arındırılmış) temettü büyümesi: aynı lotlarla, kısmi yıllar hariç */
function tmtReelBuyume(S,ay){const brut=ay.esas==='brut',tut=d=>d?(brut?d.g:(d.n??d.g*.85)):0;const Y=[...new Set(S.flatMap(r=>(r.c.div||[]).filter(d=>d.g>0).map(d=>d.y)))].sort();if(Y.length<2)return null;
  const son=Y.at(-1),yil=[];for(let y=son-4;y<=son;y++)yil.push(y);const top=yil.map(y=>({y,v:S.reduce((a,r)=>a+r.lot*tut((r.c.div||[]).find(x=>x.y===y)),0),kis:S.some(r=>(r.c.div||[]).find(x=>x.y===y)?.part)})).filter(x=>!x.kis&&x.v>0);
  if(top.length<2)return null;const a=top[0],b=top.at(-1),n=b.y-a.y;const C=DATA.macro?.cpi||[];const dec=y=>{const r=C.find(x=>x[0]===y+'-12')||C.filter(x=>x[0].startsWith(y+'-')).at(-1);return r?r[1]:null};
  let def=1;for(let y=a.y+1;y<=b.y;y++){const e=dec(y);if(e==null)return null;def*=1+e/100}
  const nom=Math.pow(b.v/a.v,1/n)-1,reel=Math.pow(b.v/a.v/def,1/n)-1;return {a:a.y,b:b.y,nom:nom*100,reel:reel*100,enf:(Math.pow(def,1/n)-1)*100}}
/* reel (bugünün parası) yıllık gelir yolu: I(t+1)=I(t)·(1+g)+v·(12·C [+ I(t) geri yatırılırsa]) */
function tmtYol(I0,g,v,C,gy,n){const o=[I0];let I=I0;for(let t=1;t<=n;t++){I=I*(1+g)+v*(12*C+(gy?I:0));o.push(I)}return o}
function tmtProj(S,ay,T,deger,yillik){if(!yillik||!T||!deger)return '';const brut=ay.esas==='brut',lb=brut?'brüt':'net',v=T/deger,N=ay.hyil,gy=ay.hgy,C=ay.hek;
  const RB=tmtReelBuyume(S,ay);const gOto=RB?Math.max(-3,Math.min(3,RB.reel)):0;const gP=ay.hgr!=null?ay.hgr:gOto,g=gP/100;
  const ayl=ay.htur==='ay',bol=ayl?12:1,birim=ayl?'aylık':'yıllık';
  // gereken aylık ek yatırım (N yılda): I_N doğrusal C'ye göre
  const a0=tmtYol(T,g,v,0,gy,N)[N],a1=tmtYol(T,g,v,1,gy,N)[N];const Creq=a0>=yillik?0:(a1>a0?(yillik-a0)/(a1-a0):null);
  // varış yılı (kullanıcının katkısıyla), 40 yıla kadar
  const UZ=40,yP=tmtYol(T,g,v,C,gy,UZ);let var_=yP.findIndex(x=>x>=yillik);if(var_<0)var_=null;
  const H=Math.min(UZ,Math.max(N,var_!=null?var_:N)),yR=Creq?tmtYol(T,g,v,Creq,gy,H):null,enf=tmtEnfYol(H,ay.henf),K=[1];enf.forEach(e=>K.push(K.at(-1)*(1+e/100)));
  const Y0=new Date().getFullYear(),nom=ay.hnom===true;const f=(x,t)=>(nom?x*K[t]:x)/bol;
  const ser=[{ad:'Hedef',col:'var(--muted)',d:'4 4',v:Array.from({length:H+1},(_,t)=>f(yillik,t))},{ad:'Bugünkü planla gelir'+(C?' (ayda '+nf(C,0)+' TL)':' (ek yatırım yok)'),col:'var(--accent)',v:yP.slice(0,H+1).map((x,t)=>f(x,t))}];
  if(yR&&Math.abs(Creq-C)>1)ser.push({ad:N+' yılda hedefe: ayda '+nf(Creq,0)+' TL',col:'#3fb37f',d:'6 3',v:yR.map((x,t)=>f(x,t))});
  const mx=Math.max(...ser.flatMap(s=>s.v))*1.08||1,W=1000,Hh=290,pl=64,pr=12,pt=12,pb=26,X=t=>pl+(W-pl-pr)*t/H,Yv=x=>pt+(Hh-pt-pb)*(1-x/mx);
  const tk=[0,.25,.5,.75,1].map(q=>mx/1.08*q),kis=v=>v>=1e6?nf(v/1e6,1)+' mn':v>=1e3?nf(v/1e3,0)+' bin':nf(v,0);
  const adim=H<=12?1:H<=24?2:5;let svg=`<svg viewBox="0 0 ${W} ${Hh}" class="tmtpj" role="img" aria-label="Temettü geliri projeksiyonu">${tk.map(x=>`<line x1="${pl}" x2="${W-pr}" y1="${Yv(x)}" y2="${Yv(x)}" stroke="var(--line)"/><text x="${pl-6}" y="${Yv(x)+4}" text-anchor="end" font-size="11" fill="var(--muted)">${kis(x)}</text>`).join('')}`;
  for(let t=0;t<=H;t+=adim)svg+=`<text x="${X(t)}" y="${Hh-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${Y0+t}</text>`;
  ser.forEach(s=>{svg+=`<polyline fill="none" stroke="${s.col}" stroke-width="2.2" ${s.d?`stroke-dasharray="${s.d}"`:''} points="${s.v.map((x,t)=>X(t).toFixed(1)+','+Yv(x).toFixed(1)).join(' ')}"/>`});
  if(var_!=null&&var_<=H)svg+=`<circle cx="${X(var_)}" cy="${Yv(ser[1].v[var_])}" r="5" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>`;
  const TK=[];for(let t=0;t<=H;t++){const k=TK.push(`<div class="eyebrow">${Y0+t} · ${birim} ${lb} · ${nom?'nominal':'bugünün parasıyla'}</div><table style="border-collapse:collapse;font-size:12px;margin-top:4px">${ser.map(s=>`<tr><td style="padding:2px 8px 2px 0"><span class="sw" style="background:${s.col}"></span> ${esc(s.ad)}</td><td style="text-align:right;font-family:var(--f-mono)">${nf(s.v[t],0)} TL</td></tr>`).join('')}</table>${t?`<div class="note" style="margin:4px 0 0">${t}. yıl enflasyon varsayımı %${nf(enf[t-1],1)}</div>`:''}`)-1;const x0=t?(X(t-1)+X(t))/2:pl,x1=t<H?(X(t)+X(t+1))/2:W-pr;svg+=`<rect x="${x0}" y="${pt}" width="${x1-x0}" height="${Hh-pt-pb}" fill="transparent" data-pk="${k}"/>`}
  svg+='</svg>';
  const reelNot=gP<=0&&!C&&!gy?`<p class="note" style="color:var(--down);margin-top:8px"><b>Bu varsayımlarla hedefe ulaşılmıyor:</b> reel temettü büyümesi %${nf(gP,1)} — gelir enflasyonun ${gP<0?'gerisinde kalıyor':'ancak yetişiyor'}. Ek yatırım ya da temettülerin geri yatırılması gerekir.</p>`:'';
  const varis=var_==null?`<div class="v" style="color:var(--down)">40 yılda yok</div><div class="note">bu planla hedefe ulaşılmıyor</div>`:var_===0?`<div class="v">Ulaşıldı</div><div class="note">bugünkü lotlar yetiyor</div>`:`<div class="v">${Y0+var_}</div><div class="note">${var_} yıl sonra${C?' · ayda '+nf(C,0)+' TL ek yatırımla':' · ek yatırım olmadan'}</div>`;
  const gerek=Creq==null?`<div class="v">—</div><div class="note">bu varsayımlarla hesaplanamıyor</div>`:Creq===0?`<div class="v">0 TL</div><div class="note">${N} yılda ek yatırımsız ulaşılıyor</div>`:`<div class="v">${nf(Creq,0)} TL</div><div class="note">ayda, bugünün parasıyla · ${N} yıl (${Y0+N})</div>`;
  const hedN=yillik*K[Math.min(N,H)]/bol;
  return {Creq,html:`<h3 style="margin:18px 0 6px;font-size:15px">Hedefe ne zaman ulaşırsın?</h3>
   <div class="tmtk"><div class="small"><h4>Tahmini varış</h4>${varis}</div>
    <div class="small"><h4>${N} yılda ulaşmak için gereken</h4>${gerek}</div>
    <div class="small"><h4>Hedefin ${Y0+N} karşılığı</h4><div class="v">${nf(hedN,0)} TL</div><div class="note">${birim} ${lb}, nominal · bugünkü ${nf(yillik/bol,0)} TL'nin alım gücü</div></div>
    <div class="small"><h4>Reel temettü büyümesi</h4><div class="v">%${nf(gP,1)}</div><div class="note">${ay.hgr!=null?'senin varsayımın':RB?`${RB.a}–${RB.b}: nominal %${nf(RB.nom,1)}/yıl, TÜFE %${nf(RB.enf,1)}/yıl${RB.reel!==gOto?' · uzun vade için ±%3 ile sınırlandı; geçmiş: %'+nf(RB.reel,1)+')':''}`:'geçmiş veri yetersiz; %0 varsayıldı'}</div></div></div>
   ${reelNot}
   <div class="tmtbar" style="margin:0 0 6px;margin-left:0"><div class="seg" role="group" aria-label="Para birimi"><button type="button" class="chip" data-hnom="0" aria-pressed="${!nom}">Bugünün parasıyla</button><button type="button" class="chip" data-hnom="1" aria-pressed="${nom}">Nominal TL</button></div></div>
   <div class="tmtpjw">${svg}</div><div class="legend" style="margin-top:4px">${ser.map(s=>`<span><i class="sw" style="background:${s.col}"></i>${esc(s.ad)}</span>`).join('')}</div>
   <p class="note">${nom?'Nominal: hedef ve gelir enflasyon varsayımıyla büyütüldü; hedef çizgisi yükselir.':'Bugünün parasıyla: tüm tutarlar enflasyondan arındırıldı; hedef düz çizgi, gelir eğrisi onu kestiği yıl hedefe ulaşırsın.'} Varsayımlar: temettü verimi sabit (hisse fiyatı temettüyle aynı hızda artar; bugünkü verim %${nf(v*100,2)} ${lb}), aylık ek yatırım her yıl enflasyon kadar artırılır, ${gy?'temettüler aynı hisselere geri yatırılır':'temettüler harcanır, geri yatırılmaz'}. Enflasyon: 1. yıl %${nf(TMT_ENF.y1,1)}, 2. yıl %${nf(TMT_ENF.y2,1)} (${TMT_ENF.kaynak}, 12 ve 24 ay sonrası beklenti), 5. yıldan itibaren %${nf(ay.henf,1)} (uzun vade varsayımı).</p>`,TK}}
/* "Ne kadar pasif gelire ihtiyacın var?": hedef gelir için aynı hisselerden, mevcut temettü ağırlıklarıyla paket */
function tmtHedef(S,ay){const brut=ay.esas==='brut',lb=brut?'brüt':'net';const kp=ay.hesas==='son'?(brut?'sonG':'sonN'):'tah';
  const ps=r=>kp==='tah'?(r.tG==null?null:(brut?r.tG:r.tG*(r.sonG?r.sonN/r.sonG:.85))):r[kp];const yillik=ay.htutar?(ay.htur==='ay'?ay.htutar*12:ay.htutar):0;
  const R=S.map((r,i)=>({r,col:tmtRenk(i),ps:ps(r)||0,f:r.F?r.F.v:null,v:(ps(r)||0)*r.lot})).filter(x=>x.ps>0&&x.f);
  const T=R.reduce((a,x)=>a+x.v,0);let paket='';
  const ilerle=yillik?(()=>{const p=T/yillik*100;return `<div class="tmtilk"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:12px"><b>Hedefin tamamlanan kısmı: %${nf(Math.min(p,999),1)}</b><span class="note" style="margin:0">bugünkü lotlarla yıllık ${nf(T,0)} TL / hedef ${nf(yillik,0)} TL${p<100?' · kalan '+nf(yillik-T,0)+' TL':''}</span></div><div class="tmtbarh" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(p,100))}"><i style="width:${Math.min(p,100)}%"></i></div></div>`})():'';
  const deger=R.reduce((a,x)=>a+x.r.lot*x.f,0),PJ=tmtProj(S,ay,T,deger,yillik)||{html:'',TK:[],Creq:null};
  if(yillik&&T){const k=yillik/T;const P=R.map(x=>{const lot=Math.ceil(x.r.lot*k);return {...x,lot,gel:lot*x.ps,tut:lot*x.f,ek:Math.max(0,lot-x.r.lot)}});const gel=P.reduce((a,x)=>a+x.gel,0),tut=P.reduce((a,x)=>a+x.tut,0),ekTut=P.reduce((a,x)=>a+x.ek*x.f,0);
    paket=`<div class="tmtk" style="margin-top:12px"><div class="small"><h4>Gereken portföy değeri</h4><div class="v">${nf(tut,0)} TL</div><div class="note">bugünkü portföyün ${nf(tut/Math.max(1,R.reduce((a,x)=>a+x.r.lot*x.f,0)),1)} katı</div></div>
     <div class="small"><h4>Ek alım tutarı</h4><div class="v">${nf(ekTut,0)} TL</div><div class="note">eldeki lotların üstüne</div></div>
     <div class="small"><h4>Beklenen yıllık ${lb} temettü</h4><div class="v">${nf(gel,0)} TL</div><div class="note">aylık ~${nf(gel/12,0)} TL</div></div>
     <div class="small"><h4>Portföy verimi (${lb})</h4><div class="v">%${nf(tut?gel/tut*100:0,2)}</div><div class="note">${ay.hesas==='son'?'son ödenen temettüye göre':'2027 Sonar tahminine göre'}</div></div></div>
     <div class="tw"><table class="t tmt"><thead><tr><th>Hisse</th><th>Eldeki lot</th><th>Paketteki lot</th><th>Ek alınacak lot</th><th>Ek alım tutarı</th><th>Pay başı ${lb} temettü</th><th>Yıllık ${lb} temettü</th><th>Gelirdeki payı</th>${PJ.Creq?`<th>Aylık birikim · ${ay.hyil} yıl</th>`:''}</tr></thead><tbody>
     ${P.sort((a,b)=>b.gel-a.gel).map(x=>`<tr><td style="text-align:left"><span class="sw" style="background:${x.col}"></span> <b>${x.r.c.t}</b></td><td>${nf(x.r.lot,0)}</td><td><b>${nf(x.lot,0)}</b></td><td>${nf(x.ek,0)}</td><td>${nf(x.ek*x.f,0)} TL</td><td>${nf(x.ps,2)} TL</td><td>${nf(x.gel,0)} TL</td><td>%${nf(gel?x.gel/gel*100:0,1)}</td>${PJ.Creq?`<td>${nf(PJ.Creq*x.tut/tut,0)} TL</td>`:''}</tr>`).join('')}</tbody></table></div>${PJ.Creq?`<p class="note">İki yol: ya bugün tek seferde ek alım tutarı kadar alırsın, ya da ${ay.hyil} yıl boyunca ayda ~${nf(PJ.Creq,0)} TL'yi (bugünün parasıyla; her yıl enflasyon kadar artırarak) son sütundaki dağılımla aynı hisselere yatırırsın.</p>`:''}`}
  else if(yillik&&!T)paket='<p class="note">Seçili hisselerde bu esasa göre temettü verisi yok.</p>';
  tmtHedef.TK=PJ.TK;
  return `<div class="panel s12" id="tmthedef"><div class="ph"><h2>Ne kadar pasif gelire ihtiyacın var?</h2><span class="sub">Hedefini bugünün parasıyla gir; ne zaman ulaşacağını, belli bir sürede ulaşmak için ayda ne kadar yatırman gerektiğini ve aynı hisselerden gereken paketi hesaplayalım.</span></div>
   <form id="tmthf" class="tmtf" autocomplete="off"><input id="tmtht" type="number" min="0" step="any" inputmode="numeric" placeholder="Hedef tutar (TL)" value="${ay.htutar||''}" aria-label="Hedef tutar">
   <div class="seg" role="group" aria-label="Dönem"><button type="button" class="chip" data-htur="ay" aria-pressed="${ay.htur==='ay'}">Aylık</button><button type="button" class="chip" data-htur="yil" aria-pressed="${ay.htur==='yil'}">Yıllık</button></div>
   <div class="seg" role="group" aria-label="Temettü esası"><button type="button" class="chip" data-hesas="tah" aria-pressed="${ay.hesas==='tah'}">2027 tahmini</button><button type="button" class="chip" data-hesas="son" aria-pressed="${ay.hesas==='son'}">Son ödenen</button></div>
   <button class="chip" type="submit">Hesapla</button>
   <div class="tmtv"><label>Süre (yıl)<input id="tmthy" type="number" min="1" max="40" step="1" value="${ay.hyil}"></label><label>Aylık ek yatırım (TL)<input id="tmthe" type="number" min="0" step="any" value="${ay.hek||''}" placeholder="0"></label>
   <label class="tmtcb"><input id="tmthg" type="checkbox" ${ay.hgy?'checked':''}> Temettüleri geri yatır</label>
   <details${ay.hgr!=null||ay.henf!==12?' open':''}><summary>Gelişmiş varsayımlar</summary><label>Reel temettü büyümesi (%/yıl)<input id="tmthr" type="number" step="any" value="${ay.hgr??''}" placeholder="geçmişe göre"></label><label>Uzun vade enflasyon (%)<input id="tmthi" type="number" step="any" min="0" value="${ay.henf}"></label></details></div></form>
   ${ilerle}${PJ.html}${yillik?`<p class="note" style="margin-top:8px">Hedef: ${ay.htur==='ay'?'aylık '+nf(ay.htutar,0)+' TL (yıllık '+nf(yillik,0)+' TL)':'yıllık '+nf(yillik,0)+' TL'} ${lb} temettü, bugünün parasıyla · üstteki Net/Brüt anahtarına göre.</p>`:''}${paket}
   <p class="note"><b>Yatırım tavsiyesi değildir.</b> Bu paket yalnız bir hesap örneğidir: senin girdiğin hisseleri, aralarındaki bugünkü temettü ağırlığını koruyarak büyütür. Geçmiş temettüler ve Sonar tahminleri gelecekteki ödemeleri garanti etmez; şirketler temettüyü azaltabilir ya da hiç dağıtmayabilir. Fiyat son çeyrek sonu kapanışıdır, güncel fiyat farklı olabilir. Tek bir şirkete yoğunlaşma, vergi ve işlem maliyetleri dikkate alınmamıştır. Projeksiyon varsayımlara dayanır; enflasyon, temettü büyümesi ve fiyatlar farklı gerçekleşebilir.</p></div>`}
/* ===== Portföy Takip (2 Ara 2026) · basic: 1 portföy, işlem defteri, pozisyonlar, dağılım, değer grafiği; Temettü sekmesi =====
   Veri: localStorage "sonar_portfoy" {v:1,i:[{id,t,k:'al'|'sat',d:'YYYY-MM-DD',l,f,m}]} (yalnız bu tarayıcı).
   Fiyat: açık depo public/veri/fiyat/ (fiyat.yml): son.json (son 10 gün + son olaylar), g/<T>.json (haftalık kapanış + tüm olaylar).
   Olaylar hak kullanım gününde, işlemlerden önce işlenir: "t" brüt temettü/pay (lot × tutar), "b" bedelsiz/bölünme (lot × oran), "r" bedelli (yalnız bilgi). */
const PF_K='sonar_portfoy',PF_AK='sonar_pf_ayar',PF_RAW='https://raw.githubusercontent.com/cagriakkoc-dev/sonar/main/public/veri/fiyat/';
const PFV={son:undefined,g:{},bek:{}};
function pfOku(){try{const o=JSON.parse(localStorage.getItem(PF_K)||'{}');return Array.isArray(o.i)?o.i.filter(x=>x&&BY[x.t]&&(x.k==='al'||x.k==='sat')&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&x.l>0&&x.f>=0):[]}catch(e){return []}}
function pfYaz(a){try{localStorage.setItem(PF_K,JSON.stringify({v:1,i:a}))}catch(e){}HSP.degisti()}
function pfAyar(){let a={};try{a=JSON.parse(localStorage.getItem(PF_AK)||'{}')||{}}catch(e){}return {tmt:a.tmt==='elle'?'elle':'pf',sat:a.sat===true}}
function pfAyarYaz(p){const a=Object.assign(pfAyar(),p);try{localStorage.setItem(PF_AK,JSON.stringify(a))}catch(e){}HSP.degisti();return a}
const pfBugun=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const pfTr=d=>d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'—';
const pfTL=(v,d=0)=>v==null||isNaN(v)?'—':nf(v,d)+' TL';
const pfIs=v=>v==null||isNaN(v)?'':`color:${v>0.0001?'var(--up)':v<-0.0001?'var(--down)':'var(--muted)'}`;
const pfYuz=v=>v==null||!isFinite(v)?'—':(v>0.00001?'+':v<-0.00001?'−':'')+'%'+nf(Math.abs(v),2);
/* stopaj: GYO, menkul kıymet ve girişim sermayesi yatırım ortaklıklarında yok; 22.12.2024'ten itibaren %15, öncesi %10 */
const PF_STOPAJSIZ=new Set(['Gayrimenkul','Menkul kıymet yatırım ortaklığı','Girişim sermayesi']);
const pfNetOran=(t,d)=>PF_STOPAJSIZ.has(BY[t]?.grp)?1:(d>='2024-12-22'?.85:.9);
function pfJson(ad){const v='?v='+Math.floor(Date.now()/3e5);return fetch(PF_RAW+ad+v,{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch('/veri/fiyat/'+ad+v,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null))}
function pfHazir(T){return PFV.son!==undefined&&T.every(t=>t in PFV.g)}
function pfYukle(T){const P=[];if(PFV.son===undefined&&!PFV.bek.son){PFV.bek.son=1;P.push(pfJson('son.json').then(j=>{PFV.son=j}))}
  T.forEach(t=>{if(!(t in PFV.g)&&!PFV.bek[t]){PFV.bek[t]=1;P.push(pfJson('g/'+t+'.json').then(j=>{PFV.g[t]=j}))}});return Promise.all(P)}
function pfOlay(t){const M=new Map();[...(PFV.g[t]?.o||[]),...(PFV.son?.h?.[t]?.o||[])].forEach(o=>M.set(o[0]+o[1],o));return [...M.values()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:(a[1]==='b'?-1:1))}
function pfFiyat(t){const c=PFV.son?.h?.[t]?.c||[];const L=c.at(-1),P=c.at(-2);if(L)return {v:L[1],d:L[0],p:P?P[1]:null};const w=PFV.g[t]?.w||[];const W=w.at(-1);return W?{v:W[1],d:W[0],p:null}:null}
/* bir hissenin işlem + olay akışı: her adımdan sonraki durum (zaman çizgisi) ve özet */
function pfAkis(t,I){const Ix=I.filter(x=>x.t===t).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);if(!Ix.length)return null;const ilk=Ix[0].d;
  const O=pfOlay(t).filter(o=>o[0]>ilk);const A=[...O.map(o=>({d:o[0],o})),...Ix.map(x=>({d:x.d,x}))].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.o&&!b.o?-1:!a.o&&b.o?1:0));
  let lot=0,mal=0,ger=0,tB=0,tN=0,hata=null;const Z=[],K=[],B=[];
  for(const s of A){if(s.o){const [d,k,v]=s.o;if(lot<=0)continue;
      if(k==='b'){const yeni=Math.floor(lot*v+1e-6);K.push({d,t,tur:'b',v,lot0:lot,lot1:yeni});lot=yeni}
      else if(k==='t'){const b=lot*v,n=b*pfNetOran(t,d);tB+=b;tN+=n;K.push({d,t,tur:'t',v,lot0:lot,b,n})}
      else if(k==='r'){B.push({d,t,v,lot0:lot});K.push({d,t,tur:'r',v,lot0:lot})}}
    else{const x=s.x;if(x.k==='al'){lot+=x.l;mal+=x.l*x.f+(x.m||0)}else{if(x.l>lot+1e-9){hata={x,lot};continue}const o=lot?mal/lot:0;ger+=x.l*x.f-(x.m||0)-x.l*o;mal-=x.l*o;lot-=x.l;if(lot<1e-9){lot=0;mal=0}}}
    Z.push({d:s.d,lot,mal})}
  const F=pfFiyat(t),deg=F?lot*F.v:null;
  return {t,c:BY[t],lot,mal,ort:lot?mal/lot:null,F,deg,kz:deg!=null?deg-mal:null,kzY:deg!=null&&mal?(deg/mal-1)*100:null,gun:F&&F.p&&lot?lot*(F.v-F.p):null,gunY:F&&F.p?(F.v/F.p-1)*100:null,ger,tB,tN,K,B,Z,hata,ilk}}
function pfHesap(I){const T=[...new Set(I.map(x=>x.t))];const R=T.map(t=>pfAkis(t,I)).filter(Boolean);const ac=R.filter(r=>r.lot>0);
  const top=(L,k)=>L.reduce((a,r)=>a+(r[k]||0),0);const deg=top(ac,'deg'),mal=top(ac,'mal');
  const gunP=ac.reduce((a,r)=>a+(r.F&&r.F.p?r.lot*r.F.p:0),0);
  return {R,ac,deg,mal,kz:deg-mal,kzY:mal?(deg/mal-1)*100:null,ger:top(R,'ger'),tB:top(R,'tB'),tN:top(R,'tN'),gun:top(ac,'gun'),gunY:gunP?top(ac,'gun')/gunP*100:null,
    fiyatYok:ac.filter(r=>!r.F).map(r=>r.t),sonGun:ac.map(r=>r.F?.d).filter(Boolean).sort().at(-1)||null}}
/* üst başlık ve sekmeler */
function pfBas(v){const S=[['PORTFOY','Özet'],['PORTFOY-ISLEM','İşlemler'],['TEMETTU','Temettü']];
  return `<section class="home-hero pfhero"><div class="eyebrow">Sonar · araç</div><h1>Portföy <em>takip</em></h1><p>Alım ve satımlarını gir; güncel değeri, kâr/zararı, aldığın temettüleri ve dağılımı Sonar hesaplasın. Bedelsiz ve temettüler otomatik işlenir. ${HSP.acik()?'Hesabına giriş yaptığın için kayıtların hesabına da kaydedilir; başka cihazdan girince aynısını görürsün.':'Veriler yalnız bu tarayıcıda saklanır.'}</p>
  <nav class="pftab" aria-label="Portföy bölümleri">${S.map(([k,l])=>`<a href="${pathOf(k)}" data-go="${k}" aria-current="${v===k?'page':'false'}">${l}</a>`).join('')}</nav></section>`}
const PF_PAL=['#2f6fd6','#d58a20','#3fb37f','#bf4f74','#7a67bd','#4aa8c9','#a3a948','#e07b39','#8d6e63','#5c7cfa','#e0567a','#3fb8af'];
function pfHalka(R,baslik){const T=R.reduce((a,x)=>a+x.v,0);if(!T)return '';const C=60,r=58,rw=15;let a0=-Math.PI/2,p='';
  R.forEach(x=>{const a=x.v/T*Math.PI*2,a1=a0+a;if(R.length===1){p+=`<circle cx="${C}" cy="${C}" r="${r-rw/2}" fill="none" stroke="${x.col}" stroke-width="${rw}"></circle>`}else{const L=a>Math.PI?1:0,P=(rr,aa)=>[C+rr*Math.cos(aa),C+rr*Math.sin(aa)].map(v=>v.toFixed(2)).join(' ');
    p+=`<path d="M ${P(r,a0)} A ${r} ${r} 0 ${L} 1 ${P(r,a1)} L ${P(r-rw,a1)} A ${r-rw} ${r-rw} 0 ${L} 0 ${P(r-rw,a0)} Z" fill="${x.col}"><title>${esc(x.t)} · %${nf(x.v/T*100,1)}</title></path>`}a0=a1});
  return `<div class="tmtp"><h4>${esc(baslik)}</h4><div class="tmtpi"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(baslik)}">${p}</svg><ul>${R.map(x=>`<li><i style="background:${x.col}"></i><b>${esc(x.t)}</b><span>%${nf(x.v/T*100,1)}</span><em>${pfTL(x.v)}</em></li>`).join('')}</ul></div></div>`}
/* değer ve maliyet: haftalık kapanışlarla, son nokta güncel */
function pfSeri(H){if(!H.R.length)return [];const ilk=H.R.map(r=>r.ilk).sort()[0];const G=new Set();H.R.forEach(r=>(PFV.g[r.t]?.w||[]).forEach(w=>{if(w[0]>=ilk)G.add(w[0])}));
  const D=[...G].sort();const bug=H.sonGun;const out=[];
  const durum=(r,d)=>{let s=null;for(const z of r.Z){if(z.d<=d)s=z;else break}return s};
  const fiy=(r,d)=>{let v=null;for(const w of (PFV.g[r.t]?.w||[])){if(w[0]<=d)v=w[1];else break}return v};
  for(const d of D){if(bug&&d>=bug)break;let deg=0,mal=0,eks=0;for(const r of H.R){const s=durum(r,d);if(!s||!s.lot)continue;const f=fiy(r,d);if(f==null){eks=1;continue}deg+=s.lot*f;mal+=s.mal}if(mal||deg)out.push({d,deg,mal,eks})}
  if(bug)out.push({d:bug,deg:H.deg,mal:H.mal,eks:H.fiyatYok.length?1:0});return out}
function pfGrafik(S,TK){if(S.length<2)return `<p class="note">Grafik için en az iki haftalık veri gerekiyor.</p>`;const W=720,Hh=220,l=56,r=10,t=10,b=24;
  const mx=Math.max(...S.map(s=>Math.max(s.deg,s.mal)))*1.05||1,mn=0;const X=i=>l+i*(W-l-r)/(S.length-1),Y=v=>t+(1-(v-mn)/(mx-mn))*(Hh-t-b);
  const yol=k=>S.map((s,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(s[k]).toFixed(1)).join(' ');
  const ad=[0,.25,.5,.75,1].map(f=>mn+(mx-mn)*f);const yil=[];S.forEach((s,i)=>{if(!i||s.d.slice(0,4)!==S[i-1].d.slice(0,4))yil.push(i)});
  const kisa=v=>v>=1e6?nf(v/1e6,1)+' mn':v>=1e3?nf(v/1e3,0)+' bin':nf(v,0);
  const bant=S.map((s,i)=>{const k=TK.push(`<div class="eyebrow">${pfTr(s.d)}</div><div>Değer <b>${pfTL(s.deg)}</b></div><div>Maliyet <b>${pfTL(s.mal)}</b></div><div style="${pfIs(s.deg-s.mal)}">Kâr/zarar ${pfTL(s.deg-s.mal)}</div>`)-1;const x0=i?(X(i-1)+X(i))/2:l,x1=i<S.length-1?(X(i)+X(i+1))/2:W-r;return `<rect x="${x0.toFixed(1)}" y="${t}" width="${(x1-x0).toFixed(1)}" height="${Hh-t-b}" fill="transparent" data-tk="${k}"></rect>`}).join('');
  return `<div class="legend" style="margin-bottom:6px"><span><i class="sw" style="background:var(--accent)"></i>Portföy değeri</span><span><i class="sw" style="background:var(--muted)"></i>Maliyet (yatırdığın, açık pozisyonlar)</span></div>
  <svg class="pfg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Portföy değeri ve maliyet, haftalık">${ad.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"></line><text x="${l-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--muted)">${kisa(v)}</text>`).join('')}
  ${yil.map(i=>`<text x="${X(i).toFixed(1)}" y="${Hh-6}" font-size="10" fill="var(--muted)">${S[i].d.slice(0,4)}</text>`).join('')}
  <path d="${yol('mal')}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"></path><path d="${yol('deg')}" fill="none" stroke="var(--accent)" stroke-width="2"></path>${bant}</svg>`}
const pfGoBagla=()=>app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)});
function pfTipBagla(TK){pfGoBagla();app.querySelectorAll('[data-tk]').forEach(el=>{const h=e=>showTip(e,TK[+el.dataset.tk]);el.addEventListener('mousemove',h);el.addEventListener('mouseleave',hideTip);el.addEventListener('click',e=>{e.stopPropagation();h(e)})})}
function pfYukleniyor(v,T){app.innerHTML=pfBas(v)+`<div class="grid"><div class="panel s12"><p class="note">Fiyatlar yükleniyor…</p></div></div>`;pfGoBagla();pfYukle(T).then(()=>{if(state.view===v)render()})}
function renderPortfoy(){document.documentElement.style.setProperty('--co','var(--accent)');const I=pfOku(),T=[...new Set(I.map(x=>x.t))];
  if(!I.length){app.innerHTML=pfBas('PORTFOY')+`<div class="grid"><div class="panel s12"><div class="ph"><h2>Portföyün boş</h2></div><p>İlk alımını <a href="${pathOf('PORTFOY-ISLEM')}" data-go="PORTFOY-ISLEM">İşlemler</a> sekmesinden ekle: hisse, tarih, lot ve fiyat yeterli. Aldığın temettüleri ve bedelsizleri Sonar kendisi işler.</p></div></div>`;pfGoBagla();return}
  if(!pfHazir(T))return pfYukleniyor('PORTFOY',T);
  const H=pfHesap(I),ay=pfAyar(),TK=[];
  const sira=H.ac.slice().sort((a,b)=>(b.deg||0)-(a.deg||0));const renk={};sira.forEach((r,i)=>renk[r.t]=PF_PAL[i%PF_PAL.length]);
  const sat=H.R.filter(r=>r.lot<=0);const sek={};H.ac.forEach(r=>{const g=r.c.grp||'Diğer';sek[g]=(sek[g]||0)+(r.deg||0)});
  const SK=Object.entries(sek).sort((a,b)=>b[1]-a[1]).map(([t,v],i)=>({t,v,col:PF_PAL[i%PF_PAL.length]}));
  const topGet=H.kz+H.ger+H.tN;const seri=pfSeri(H);const B=H.R.flatMap(r=>r.B);
  app.innerHTML=pfBas('PORTFOY')+`<div class="grid">
  ${!PFV.son?`<div class="panel s12"><p class="note">Fiyat verisi şu an alınamadı; değerler boş görünebilir. Biraz sonra yeniden dene.</p></div>`:''}
  <div class="panel s12"><div class="ph"><h2>Özet</h2><span class="note">Son kapanış ${pfTr(H.sonGun)} · fiyatlar seans sonunda güncellenir</span></div>
   <div class="tmtk pfk">
    <div class="small"><h4>Portföy değeri</h4><div class="v">${pfTL(H.deg)}</div><div class="note">Elindeki lotlar × son kapanış</div></div>
    <div class="small"><h4>Maliyet</h4><div class="v">${pfTL(H.mal)}</div><div class="note">Elindeki hisseler için ödediğin tutar (komisyon dahil)</div></div>
    <div class="small"><h4>Kâr / zarar</h4><div class="v" style="${pfIs(H.kz)}">${pfTL(H.kz)}</div><div class="note">${pfYuz(H.kzY)} · değer − maliyet</div></div>
    <div class="small"><h4>Bugün</h4><div class="v" style="${pfIs(H.gun)}">${pfTL(H.gun)}</div><div class="note">${pfYuz(H.gunY)} · bir önceki kapanışa göre</div></div>
    <div class="small"><h4>Alınan temettü (net)</h4><div class="v">${pfTL(H.tN)}</div><div class="note">brüt ${pfTL(H.tB)} · hak kullanım tarihindeki lotlarınla</div></div>
    <div class="small"><h4>Toplam getiri</h4><div class="v" style="${pfIs(topGet)}">${pfTL(topGet)}</div><div class="note">kâr/zarar + satışlardan ${pfTL(H.ger)} + net temettü</div></div>
   </div>
   ${H.fiyatYok.length?`<p class="note">Fiyatı bulunamayan: ${H.fiyatYok.join(', ')} (değere katılmadı).</p>`:''}
   ${B.length?`<div class="pfuy">${B.map(b=>`<p><b>${b.t}</b> · ${pfTr(b.d)} bedelli sermaye artırımı: her 1 lot için ${nf(b.v-1,4)} yeni pay hakkı (o gün ${nf(b.lot0,0)} lot). Rüçhan hakkını kullandıysan alımı İşlemler'e “Al” olarak rüçhan fiyatından (çoğunlukla 1 TL) ekle.</p>`).join('')}</div>`:''}</div>
  <div class="panel s12"><div class="ph"><h2>Hisselerim</h2><label class="note pfchk"><input type="checkbox" id="pfsat" ${ay.sat?'checked':''}> Satılanları göster (${sat.length})</label></div>
   <div class="tw"><table class="t pft"><thead><tr><th>Hisse</th><th>Lot</th><th>Ort. maliyet</th><th>Son fiyat</th><th>Değer</th><th>Kâr / zarar</th><th>Bugün</th><th>Alınan temettü (net)</th><th>Pay</th><th></th></tr></thead><tbody>
   ${sira.map(r=>`<tr><td style="text-align:left"><span class="sw" style="background:${renk[r.t]}"></span> <a href="/sirket/${r.t.toLowerCase()}/" data-go="${r.t}"><b>${r.t}</b></a><div class="note" style="margin:0">${esc(r.c.name)}</div></td>
    <td>${nf(r.lot,0)}</td><td>${nf(r.ort,2)}</td><td>${r.F?nf(r.F.v,2):'—'}</td><td>${pfTL(r.deg)}</td>
    <td style="${pfIs(r.kz)}">${pfTL(r.kz)}<div class="note" style="margin:0;${pfIs(r.kz)}">${pfYuz(r.kzY)}</div></td><td style="${pfIs(r.gunY)}">${pfYuz(r.gunY)}</td>
    <td>${r.tN?pfTL(r.tN):'—'}</td><td>${H.deg&&r.deg!=null?'%'+nf(r.deg/H.deg*100,1):'—'}</td><td><button class="chip" data-pfpoz="${r.t}" aria-label="${r.t} pozisyonunu sil">Sil</button></td></tr>`).join('')}
   ${ay.sat?sat.map(r=>`<tr class="pfsold"><td style="text-align:left"><b>${r.t}</b><div class="note" style="margin:0">satıldı</div></td><td>0</td><td>—</td><td>${r.F?nf(r.F.v,2):'—'}</td><td>—</td><td style="${pfIs(r.ger)}">${pfTL(r.ger)}<div class="note" style="margin:0">satıştan</div></td><td>—</td><td>${r.tN?pfTL(r.tN):'—'}</td><td>—</td><td><button class="chip" data-pfpoz="${r.t}" aria-label="${r.t} kayıtlarını sil">Sil</button></td></tr>`).join(''):''}
   </tbody></table></div>
   <p class="note" id="pfozmsg" role="status"></p>
   <p class="note">Ortalama maliyet: alımların toplam tutarı (komisyon dahil) ÷ lot; bedelsizde lot artar, toplam maliyet aynı kalır. Satışta kâr ortalama maliyete göre hesaplanır.</p></div>
  <div class="panel s12"><div class="ph"><h2>Dağılım</h2></div><div class="tmtpie">${pfHalka(sira.map(r=>({t:r.t,v:r.deg||0,col:renk[r.t]})),'Hisse bazında')}${pfHalka(SK,'Sektör bazında')}</div></div>
  <div class="panel s12"><div class="ph"><h2>Değer ve maliyet</h2><span class="note">haftalık kapanışlarla</span></div>${pfGrafik(seri,TK)}
   <p class="note">Değer çizgisi maliyetin üstündeyse portföyün kârda. Satış yaptığın haftalarda maliyet düşer; temettüler bu grafiğe katılmaz.</p></div>
  <p class="note s12" style="grid-column:span 12">Fiyatlar: İş Yatırım günlük kapanış verisi, gecikmeli. Temettü ve bedelsizler hak kullanım günlerinde düzeltilmiş fiyattan otomatik çıkarılır; aracı kurumundaki tutarlarla küçük farklar olabilir. Yatırım tavsiyesi değildir.</p></div>`;
  pfTipBagla(TK);const cb=$('#pfsat');if(cb)cb.onchange=()=>{pfAyarYaz({sat:cb.checked});render()};
  app.querySelectorAll('[data-pfpoz]').forEach(b=>b.onclick=()=>{const t=b.dataset.pfpoz,A=pfOku(),X=A.filter(x=>x.t===t);if(!X.length)return;
    if(!confirm(`${t} pozisyonu silinsin mi? ${X.length} işlem kaldırılır; bu hisseye ait otomatik temettü ve bedelsiz kayıtları da hesaptan çıkar.`))return;
    pfYaz(A.filter(x=>x.t!==t));render();const m=$('#pfozmsg');
    if(m){m.innerHTML=`${t} pozisyonu silindi (${X.length} işlem). <button type="button" class="chip" id="pfpozgeri">Geri al</button>`;$('#pfpozgeri').onclick=()=>{pfYaz([...pfOku(),...X]);render()}}})}
function pfIndir(ad,metin,tur){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([metin],{type:tur}));a.download=ad;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function renderPortfoyIslem(){document.documentElement.style.setProperty('--co','var(--accent)');const I=pfOku(),T=[...new Set(I.map(x=>x.t))];
  if(!pfHazir(T))return pfYukleniyor('PORTFOY-ISLEM',T);
  const H=pfHesap(I),bug=pfBugun();const K=H.R.flatMap(r=>r.K.filter(k=>k.tur!=='r'));
  const L=[...I.map(x=>({d:x.d,x})),...K.map(k=>({d:k.d,k}))].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.x&&!b.x?-1:1));
  const hata=H.R.filter(r=>r.hata);
  app.innerHTML=pfBas('PORTFOY-ISLEM')+`<div class="grid"><div class="panel s12" id="pfformp"><div class="ph"><h2 id="pfbaslik">İşlem ekle</h2></div>
   <form id="pff" class="pff" autocomplete="off">
    <label class="pfl">Hisse<input id="pft" list="pftl" placeholder="Kod ya da ad (ör. FROTO)" required></label><datalist id="pftl">${COS.slice().sort((a,b)=>a.t<b.t?-1:1).map(c=>`<option value="${c.t}">${esc(c.name)}</option>`).join('')}</datalist>
    <div class="pfl">İşlem<div class="seg" role="group" aria-label="İşlem türü"><button type="button" class="chip" data-pfk="al" aria-pressed="true">Al</button><button type="button" class="chip" data-pfk="sat" aria-pressed="false">Sat</button></div></div>
    <label class="pfl">Tarih<input id="pfd" type="date" min="2021-01-01" max="${bug}" value="${bug}" required></label>
    <label class="pfl">Lot<input id="pfn" type="number" min="1" step="1" placeholder="adet" required></label>
    <label class="pfl">Fiyat (TL)<input id="pfp" type="number" min="0" step="0.0001" placeholder="pay başı" required></label>
    <label class="pfl">Komisyon (TL)<input id="pfm" type="number" min="0" step="0.01" placeholder="isteğe bağlı"></label>
    <button class="chip pfkay" type="submit" id="pfkay">Kaydet</button><button class="chip" type="button" id="pfvaz" hidden>Vazgeç</button></form>
   <p class="note" id="pfmsg" style="margin-top:8px">Temettü ve bedelsizleri girmene gerek yok; hak kullanım günündeki lotlarına göre otomatik eklenir.</p></div>
  ${hata.length?`<div class="panel s12 pfuy">${hata.map(r=>`<p><b>${r.t}</b> · ${pfTr(r.hata.x.d)} satışı (${nf(r.hata.x.l,0)} lot) o gün elindeki lottan (${nf(r.hata.lot,0)}) fazla; hesaba katılmadı. Tarihi ya da lotu kontrol et.</p>`).join('')}</div>`:''}
  <div class="panel s12"><div class="ph"><h2>Geçmiş</h2><div class="seg"><button type="button" class="chip" id="pfcsv">CSV indir</button><button type="button" class="chip" id="pfdis">Yedeği indir</button><button type="button" class="chip" id="pfice">Yedekten yükle</button><input type="file" id="pfdosya" accept="application/json,.json" hidden></div></div>
   ${L.length?`<div class="tw"><table class="t pft"><thead><tr><th style="text-align:left">Tarih</th><th style="text-align:left">İşlem</th><th style="text-align:left">Hisse</th><th>Lot</th><th>Fiyat</th><th>Tutar</th><th></th></tr></thead><tbody>
   ${L.map(s=>{if(s.x){const x=s.x,tut=x.l*x.f+(x.k==='al'?1:-1)*(x.m||0);return `<tr><td style="text-align:left">${pfTr(x.d)}</td><td style="text-align:left"><span class="pfr ${x.k}">${x.k==='al'?'Alış':'Satış'}</span></td><td style="text-align:left"><b>${x.t}</b></td><td>${nf(x.l,0)}</td><td>${nf(x.f,4)}</td><td>${pfTL(tut,2)}${x.m?`<div class="note" style="margin:0">komisyon ${pfTL(x.m,2)}</div>`:''}</td><td style="white-space:nowrap"><button class="chip" data-pfduz="${esc(x.id)}" aria-label="${x.t} ${pfTr(x.d)} işlemini düzenle">Düzenle</button> <button class="chip" data-pfsil="${esc(x.id)}" aria-label="${x.t} ${pfTr(x.d)} işlemini sil">Sil</button></td></tr>`}
     const k=s.k;return k.tur==='t'?`<tr class="pfoto"><td style="text-align:left">${pfTr(k.d)}</td><td style="text-align:left"><span class="pfr t">Temettü</span></td><td style="text-align:left"><b>${k.t}</b></td><td>${nf(k.lot0,0)}</td><td>${nf(k.v,4)}<div class="note" style="margin:0">brüt / pay</div></td><td>${pfTL(k.n,2)}<div class="note" style="margin:0">net · brüt ${pfTL(k.b,2)}</div></td><td><span class="note">otomatik</span></td></tr>`
      :`<tr class="pfoto"><td style="text-align:left">${pfTr(k.d)}</td><td style="text-align:left"><span class="pfr b">Bedelsiz</span></td><td style="text-align:left"><b>${k.t}</b></td><td>${nf(k.lot0,0)} → ${nf(k.lot1,0)}</td><td>×${nf(k.v,4)}</td><td>—</td><td><span class="note">otomatik</span></td></tr>`}).join('')}
   </tbody></table></div>`:`<p class="note">Henüz işlem yok.</p>`}
   <p class="note">Yedeği indir: tüm işlemlerin tek dosyada; başka tarayıcıya ya da cihaza “Yedekten yükle” ile taşıyabilirsin. ${HSP.acik()?'Hesabına giriş yaptığın için işlemlerin hesabında da duruyor.':'Sonar hesabıyla giriş yapanların işlemleri hesaplarına da kaydedilir.'}</p></div></div>`;
  pfGoBagla();let tur='al',duz=null;const msg=t=>{const m=$('#pfmsg');if(m)m.textContent=t};
  const turSec=k=>{tur=k;app.querySelectorAll('[data-pfk]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pfk===k)))};
  app.querySelectorAll('[data-pfk]').forEach(b=>b.onclick=()=>turSec(b.dataset.pfk));
  const duzKapat=()=>{duz=null;$('#pfbaslik').textContent='İşlem ekle';$('#pfkay').textContent='Kaydet';$('#pfvaz').hidden=true;$('#pff').reset();$('#pfd').value=bug;turSec('al')};
  $('#pfvaz').onclick=()=>{duzKapat();msg('')};
  app.querySelectorAll('[data-pfduz]').forEach(b=>b.onclick=()=>{const x=pfOku().find(y=>y.id===b.dataset.pfduz);if(!x)return;duz=x.id;
    $('#pft').value=x.t;$('#pfd').value=x.d;$('#pfn').value=x.l;$('#pfp').value=x.f;$('#pfm').value=x.m||'';turSec(x.k);
    $('#pfbaslik').textContent=`İşlemi düzenle · ${x.t} ${pfTr(x.d)}`;$('#pfkay').textContent='Güncelle';$('#pfvaz').hidden=false;msg('Bilgileri değiştirip Güncelle\'ye bas.');
    $('#pfformp').scrollIntoView({behavior:'smooth',block:'start'});$('#pfn').focus({preventScroll:true})});
  const oner=()=>{const t=($('#pft').value||'').trim().toUpperCase(),d=$('#pfd').value,p=$('#pfp');if(!BY[t]||!p)return;const c=PFV.son?.h?.[t]?.c||[];const k=c.find(x=>x[0]===d);p.placeholder=k?'kapanış '+nf(k[1],2):'pay başı'};
  $('#pft').onchange=oner;$('#pfd').onchange=oner;
  $('#pff').onsubmit=e=>{e.preventDefault();const q=$('#pft').value.trim().toUpperCase();const c=BY[q]||COS.find(x=>x.name.toLocaleUpperCase('tr').includes(q.toLocaleUpperCase('tr')));
    if(!c)return msg('Hisse bulunamadı. Listeden seç.');const d=$('#pfd').value,l=Math.floor(+$('#pfn').value),f=+$('#pfp').value,m=+$('#pfm').value||0;
    if(!d||d>bug||d<'2021-01-01')return msg('Tarih 2021 başı ile bugün arasında olmalı.');if(!(l>0))return msg('Lot 1 ya da daha fazla olmalı.');if(!(f>0))return msg('Fiyatı gir.');
    if(duz){const O=pfOku(),eski=O.find(y=>y.id===duz);if(!eski){duzKapat();return msg('Düzenlenen işlem bulunamadı (silinmiş olabilir).')}
      const yen={id:duz,t:c.t,k:tur,d,l,f,m:m>0?m:0},A=O.map(y=>y.id===duz?yen:y),TT=[...new Set([eski.t,c.t])];
      pfYukle(TT).then(()=>{const kotu=TT.map(t=>[t,pfAkis(t,O),pfAkis(t,A)]).find(([t,a,b])=>b&&b.hata&&!(a&&a.hata&&a.hata.x.id===b.hata.x.id));
        if(kotu){const h=kotu[2].hata;return msg(`${kotu[0]}: bu değişiklikle ${pfTr(h.x.d)} satışı (${nf(h.x.l,0)} lot) o gün elindeki lottan (${nf(h.lot,0)}) fazla oluyor. Lotu ya da tarihi kontrol et.`)}
        pfYaz(A);render();const m2=$('#pfmsg');if(m2){m2.innerHTML=`${yen.t} · ${pfTr(yen.d)} işlemi güncellendi. <button type="button" class="chip" id="pfgeri">Geri al</button>`;$('#pfgeri').onclick=()=>{pfYaz(pfOku().map(y=>y.id===eski.id?eski:y));render()}}});return}
    const yeni={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:c.t,k:tur,d,l,f,m:m>0?m:0};const A=[...pfOku(),yeni];
    if(tur==='sat'){pfYukle([c.t]).then(()=>{const r=pfAkis(c.t,A);if(r&&r.hata&&r.hata.x.id===yeni.id)return msg(`${c.t}: ${pfTr(d)} tarihinde elinde ${nf(r.hata.lot,0)} lot var; daha fazlasını satamazsın.`);pfYaz(A);render()});return}
    pfYaz(A);pfYukle([c.t]).then(()=>render())};
  app.querySelectorAll('[data-pfsil]').forEach(b=>b.onclick=()=>{const A=pfOku(),x=A.find(y=>y.id===b.dataset.pfsil);if(!x)return;pfYaz(A.filter(y=>y.id!==x.id));render();
    msg('');const m=$('#pfmsg');if(m){m.innerHTML=`${x.t} · ${pfTr(x.d)} işlemi silindi. <button type="button" class="chip" id="pfgeri">Geri al</button>`;$('#pfgeri').onclick=()=>{pfYaz([...pfOku(),x]);render()}}});
  $('#pfcsv').onclick=()=>{const S=[['tarih','islem','hisse','lot','fiyat','komisyon','net_temettu','brut_temettu','bedelsiz_oran'].join(';')];
    L.slice().reverse().forEach(s=>{if(s.x){const x=s.x;S.push([x.d,x.k==='al'?'alis':'satis',x.t,x.l,String(x.f).replace('.',','),String(x.m||0).replace('.',','),'','',''].join(';'))}else if(s.k.tur==='t'){const k=s.k;S.push([k.d,'temettu',k.t,k.lot0,String(k.v).replace('.',','),'',k.n.toFixed(2).replace('.',','),k.b.toFixed(2).replace('.',','),''].join(';'))}else{const k=s.k;S.push([k.d,'bedelsiz',k.t,k.lot1,'','','','',String(k.v).replace('.',',')].join(';'))}});
    pfIndir('sonar-portfoy-'+bug+'.csv','﻿'+S.join('\n'),'text/csv;charset=utf-8')};
  $('#pfdis').onclick=()=>pfIndir('sonar-portfoy-yedek-'+bug+'.json',JSON.stringify({v:1,i:pfOku()},null,1),'application/json');
  $('#pfice').onclick=()=>$('#pfdosya').click();
  $('#pfdosya').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(s=>{let o;try{o=JSON.parse(s)}catch(_){return msg('Dosya okunamadı.')}const Y=(o&&Array.isArray(o.i)?o.i:[]).filter(x=>x&&BY[x.t]&&(x.k==='al'||x.k==='sat')&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&x.l>0&&x.f>=0);
    if(!Y.length)return msg('Dosyada geçerli işlem yok.');const A=pfOku(),ids=new Set(A.map(x=>x.id));const ek=Y.filter(x=>!ids.has(x.id)).map(x=>({id:String(x.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6)),t:x.t,k:x.k,d:x.d,l:+x.l,f:+x.f,m:+x.m||0}));
    pfYaz([...A,...ek]);render();msg(`${ek.length} işlem eklendi${Y.length-ek.length?`, ${Y.length-ek.length} işlem zaten vardı`:''}.`)})}}
/* Temettü sekmesi: lotlar portföyden (varsayılan, portföy doluysa) ya da elle */
function pfTmtLot(){const I=pfOku();if(!I.length)return null;const T=[...new Set(I.map(x=>x.t))];if(!pfHazir(T))return undefined;return pfHesap(I).ac.map(r=>({t:r.t,l:r.lot}))}

function renderTemettu(){document.documentElement.style.setProperty('--co','var(--accent)');
  const ay=tmtAyar(),brut=ay.esas==='brut',lb=brut?'brüt':'net',kS=brut?'yB':'yN',kT=brut?'tB':'tN';
  const pa=pfAyar(),PI=pfOku(),PM=!!PI.length&&pa.tmt==='pf';let PL=null;if(PM){PL=pfTmtLot();if(PL===undefined)return pfYukleniyor('TEMETTU',[...new Set(PI.map(x=>x.t))])}
  if(PFV.son===undefined)pfYukle([]).then(()=>{if(state.view==='TEMETTU')render()});
  const A=PM?PL.filter(x=>BY[x.t]&&x.l>0):tmtOku(),S=A.map(x=>tmtSatir(BY[x.t],x.l));const tl=v=>v==null?'—':nf(v,2)+' TL',tl0=v=>v==null?'—':nf(v,0)+' TL';
  const top=k=>S.reduce((a,r)=>a+(r[k]||0),0),varT=S.some(r=>r.tB!=null),tutar=top('tutar'),vS=tutar?top(kS)/tutar*100:null,vT=tutar&&varT?top(kT)/tutar*100:null;const TK=[];
  app.innerHTML=`${pfBas('TEMETTU')}
  <div class="grid">${PI.length?`<div class="panel s12"><div class="ph"><h2>Lotlar nereden gelsin?</h2><div class="seg" role="group" aria-label="Lot kaynağı"><button type="button" class="chip" data-pftmt="pf" aria-pressed="${PM}">Portföyümden</button><button type="button" class="chip" data-pftmt="elle" aria-pressed="${!PM}">Elle girdiklerim</button></div></div><p class="note" style="margin:0">${PM?'Lotlar Özet sekmesindeki açık pozisyonlarından geliyor; bedelsizler işlenmiş. Değiştirmek için İşlemler sekmesini kullan.':'Bu liste yalnız bu sekmede; portföyündeki işlemleri etkilemez.'}</p></div>`:''}${PM?'':`<div class="panel s12"><div class="ph"><h2>Hisse ekle</h2></div>
   <form id="tmtf" class="tmtf" autocomplete="off"><input id="tmtt" list="tmtl" placeholder="Hisse kodu ya da adı (ör. TUPRS)" aria-label="Hisse" required><datalist id="tmtl">${COS.slice().sort((a,b)=>a.t<b.t?-1:1).map(c=>`<option value="${c.t}">${esc(c.name)}</option>`).join('')}</datalist>
   <input id="tmtn" type="number" min="1" step="1" placeholder="Lot (adet)" aria-label="Lot" required><button class="chip" type="submit">Ekle</button></form><p class="note" id="tmtm" style="margin-top:8px"></p></div>`}
  ${S.length?`<div class="panel s12"><div class="ph"><h2>Temettü gelirim</h2>
   <div class="tmtbar"><label class="tsw" title="Net ya da brüt temettü"><span class="${brut?'':'on'}">Net</span><button type="button" role="switch" aria-checked="${brut}" aria-label="Brüt göster" id="tmtesas"><i></i></button><span class="${brut?'on':''}">Brüt</span></label>
   <div class="seg" role="group" aria-label="Görünüm"><button type="button" class="chip" data-gor="toplam" aria-pressed="${ay.gor==='toplam'}">Toplam</button><button type="button" class="chip" data-gor="sirket" aria-pressed="${ay.gor==='sirket'}">Şirket kırılımlı</button></div></div></div>
   <p class="note" style="margin:-4px 0 12px">Brüt: şirketin pay başına ödediği tutar × lot. Net: %15 stopaj sonrası (son yılda şirketin açıkladığı net tutar). Aylık: yıllık ÷ 12.</p>
   <div class="tmtk"><div class="small"><h4>Yıllık ${lb} · son ödenen</h4><div class="v">${tl0(top(kS))}</div><div class="note">aylık ~${tl0(top(kS)/12)} · ${brut?'net '+tl0(top('yN')):'brüt '+tl0(top('yB'))}</div></div>
   ${varT?`<div class="small"><h4>Yıllık ${lb} · 2027 tahmini</h4><div class="v">${tl0(top(kT))}</div><div class="note">aylık ~${tl0(top(kT)/12)} · ${brut?'net '+tl0(top('tN')):'brüt '+tl0(top('tB'))}</div></div>`:''}
   <div class="small"><h4>Portföy değeri</h4><div class="v">${tl0(tutar)}</div><div class="note">${PFV.son?'son kapanışla':'son çeyrek sonu kapanışıyla'}</div></div>
   <div class="small"><h4>Temettü verimi (${lb})</h4><div class="v">${vS==null?'—':'%'+nf(vS,2)}</div><div class="note">${vT!=null?'2027 tahmini %'+nf(vT,2):'son ödenen yıla göre'}</div></div></div>
   <div class="tmtpie">${tmtPasta(S,kS,'Son ödenen yıl · '+lb)}${varT?tmtPasta(S,kT,'2027 tahmini · '+lb):''}</div>
   <div class="tw"><table class="t tmt"><thead><tr><th>Hisse</th><th>Lot</th><th>Son ödenen (pay başı)</th><th>Yıllık brüt</th><th>Yıllık net</th><th>Aylık ${lb}</th><th>2027 tahmini (pay başı)</th><th>Yıllık ${lb} · 2027</th><th>Verim</th><th>Ödeme ayı</th><th></th></tr></thead><tbody>
   ${S.map((r,i)=>`<tr><td style="text-align:left"><span class="sw" style="background:${tmtRenk(i)}"></span> <a href="/sirket/${r.c.t.toLowerCase()}/" data-go="${r.c.t}"><b>${r.c.t}</b></a><div class="note" style="margin:0">${esc(r.c.name)}</div></td>
    <td>${PM?nf(r.lot,0):`<input class="tmtlot" data-i="${i}" type="number" min="1" step="1" value="${r.lot}" aria-label="${r.c.t} lot">`}</td>
    <td>${r.L?nf(r.sonG,3)+' TL<div class="note" style="margin:0">'+r.L.y+(r.L.part?' · kısmi yıl':'')+'</div>':'<span class="note">temettü yok</span>'}</td>
    <td>${tl(r.yB)}</td><td>${tl(r.yN)}</td><td>${tl(r[kS]/12)}</td>
    <td>${r.T?(r.T.k==='zarar'?'0 <div class="note" style="margin:0">2026 tahmini zarar</div>':'~'+nf(r.tG,2)+' TL<div class="note" style="margin:0">aralık '+nf(r.T.lo,2)+'–'+nf(r.T.hi,2)+'</div>'):'—'}</td>
    <td>${tl(r[kT])}</td><td>${r.ver!=null?'%'+nf(brut?r.ver:r.ver*(r.sonG?r.sonN/r.sonG:1),2):'—'}${r.tver!=null?'<div class="note" style="margin:0">2027 ~%'+nf(brut?r.tver:r.tver*(r.sonG?r.sonN/r.sonG:.85),2)+'</div>':''}</td>
    <td>${r.aylar.length?[...new Set(r.aylar.map(a=>a[0]))].map(m=>TMT_AY[m-1]).join(', '):'—'}</td><td>${PM?'':`<button class="chip" data-tmtdel="${i}" aria-label="${r.c.t} sil">Sil</button>`}</td></tr>`).join('')}</tbody></table></div>
   ${tmtGecmis(S,ay,TK)}
   <div id="tmtcal"></div>
   <p class="note">Son ödenen: şirketin en son temettü yılı (kısmi yıl ise o yıl ödenenler). 2027 tahmini: Sonar hesabı, 2026 kârından ödenebilecek brüt temettü (şirket sayfasındaki Temettü bölümünde yöntem). Fiyat: ${PFV.son?'son kapanış (İş Yatırım, gecikmeli)':'son çeyrek sonu kapanışı'}. Bedelsiz ve bölünmeye göre düzeltilmiş pay başı tutarlar; lot sayın güncel pay adedine göredir. Yatırım tavsiyesi değildir.</p></div>
   ${tmtHedef(S,ay)}`:`<div class="panel s12"><p class="note">${PM?'Portföyünde açık pozisyon yok.':'Henüz hisse eklemedin. Yukarıdan hisse ve lot girerek başla.'}</p></div>`}</div>`;
  // ödeme takvimi (son yıldaki ödeme aylarına göre; şirket kırılımı ipucu)
  if(S.some(r=>r.aylar.length)){const ayP=Array.from({length:12},()=>S.map((r,i)=>({t:r.c.t,col:tmtRenk(i),v:0})));S.forEach((r,i)=>r.aylar.forEach(([m,f])=>ayP[m-1][i].v+=r[kS]*f));const ayT=ayP.map(p=>p.reduce((a,x)=>a+x.v,0)),mx=Math.max(...ayT)||1;const AYL=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
    $('#tmtcal').innerHTML=`<h3 style="margin:16px 0 8px;font-size:15px">Ödeme takvimi · son yıla göre (${lb})</h3><div class="tmtcal">${ayT.map((v,i)=>{const k=v?TK.push(tmtKirilim(AYL[i]+' · '+lb,ayP[i]))-1:-1;return `<div class="tc"${k>=0?` data-tk="${k}"`:''}><div class="tb">${tmtSutun(ayP[i],mx,ay.gor==='sirket')}</div><b>${v?nf(v,0):''}</b><span>${TMT_AY[i]}</span></div>`}).join('')}</div><p class="note">Son temettü yılındaki ödeme tarihlerine göre; taksitli ödemelerde KAP bildirimindeki taksit tutarlarıyla bölündü (tutar yoksa eşit). ${S.filter(r=>r.L&&!r.aylar.length).length?'Ödeme tarihi kaydı olmayan: '+S.filter(r=>r.L&&!r.aylar.length).map(r=>r.c.t).join(', ')+'.':''}</p>`}
  if(ay.gor==='sirket'&&S.length){const lg=`<div class="legend" style="margin-top:6px">${S.map((r,i)=>`<span><i class="sw" style="background:${tmtRenk(i)}"></i>${r.c.t}</span>`).join('')}</div>`;app.querySelectorAll('.tmtyil,.tmtcal').forEach(el=>el.insertAdjacentHTML('afterend',lg))}
  // ipucu: üzerine gelince / dokununca
  app.querySelectorAll('[data-tk]').forEach(el=>{const h=e=>showTip(e,TK[+el.dataset.tk]);el.addEventListener('mousemove',h);el.addEventListener('mouseleave',hideTip);el.addEventListener('click',e=>{e.stopPropagation();h(e)})});
  const kaydet=a=>{tmtYaz(a);render()};
  const esb=$('#tmtesas');if(esb)esb.onclick=()=>{tmtAyarYaz({esas:brut?'net':'brut'});render()};
  app.querySelectorAll('[data-gor]').forEach(b=>b.onclick=()=>{tmtAyarYaz({gor:b.dataset.gor});render()});
  const hOku=()=>{const n=id=>{const e=$(id);return e?e.value.trim():''};const r=n('#tmthr'),i=n('#tmthi');return {htutar:+n('#tmtht')||0,hyil:Math.min(40,Math.max(1,Math.round(+n('#tmthy')||10))),hek:Math.max(0,+n('#tmthe')||0),hgy:!!$('#tmthg')?.checked,hgr:r===''?null:+r,henf:i===''?12:Math.max(0,+i)}};
  app.querySelectorAll('[data-pk]').forEach(el=>{const h=e=>showTip(e,(tmtHedef.TK||[])[+el.dataset.pk]);el.addEventListener('mousemove',h);el.addEventListener('mouseleave',hideTip);el.addEventListener('click',e=>{e.stopPropagation();h(e)})});
  app.querySelectorAll('[data-hnom]').forEach(b=>b.onclick=()=>{tmtAyarYaz(Object.assign(hOku(),{hnom:b.dataset.hnom==='1'}));render();$('#tmthedef')?.scrollIntoView({block:'start'})});
  const hg=$('#tmthg');if(hg)hg.onchange=()=>{tmtAyarYaz(hOku());render();$('#tmthedef')?.scrollIntoView({block:'start'})};
  app.querySelectorAll('[data-htur]').forEach(b=>b.onclick=()=>{tmtAyarYaz(Object.assign(hOku(),{htur:b.dataset.htur}));render();$('#tmthedef')?.scrollIntoView({block:'start'})});
  app.querySelectorAll('[data-hesas]').forEach(b=>b.onclick=()=>{tmtAyarYaz(Object.assign(hOku(),{hesas:b.dataset.hesas}));render();$('#tmthedef')?.scrollIntoView({block:'start'})});
  const hf=$('#tmthf');if(hf)hf.onsubmit=e=>{e.preventDefault();tmtAyarYaz(hOku());render();$('#tmthedef')?.scrollIntoView({block:'start'})};
  app.querySelectorAll('[data-pftmt]').forEach(b=>b.onclick=()=>{pfAyarYaz({tmt:b.dataset.pftmt});render()});
  if($('#tmtf'))$('#tmtf').onsubmit=e=>{e.preventDefault();const q=$('#tmtt').value.trim().toUpperCase(),l=Math.floor(+$('#tmtn').value);const c=BY[q]||COS.find(x=>x.name.toLocaleUpperCase('tr').includes(q.toLocaleUpperCase('tr')));
    if(!c){$('#tmtm').textContent='Hisse bulunamadı.';return}if(!(l>0)){$('#tmtm').textContent='Lot girin.';return}const a=tmtOku();const ix=a.findIndex(x=>x.t===c.t);if(ix>=0)a[ix].l+=l;else a.push({t:c.t,l});
    grpYukle(c.grp).catch(()=>{}).then(()=>kaydet(a))};
  app.querySelectorAll('.tmtlot').forEach(inp=>inp.onchange=()=>{const a=tmtOku(),v=Math.floor(+inp.value);if(v>0){a[+inp.dataset.i].l=v;kaydet(a)}});
  app.querySelectorAll('[data-tmtdel]').forEach(b=>b.onclick=()=>{const a=tmtOku();a.splice(+b.dataset.tmtdel,1);kaydet(a)});
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go)})}

function renderHakkinda(){document.documentElement.style.setProperty('--co','var(--accent)');
  app.innerHTML=`<section class="bl-hero"><div><div class="eyebrow">Sonar</div><h1>Hakkında ve <em>yasal uyarı</em></h1><p>Sonar, Borsa İstanbul şirketlerinin finansal tablolarını, gelir kırılımlarını, oranlarını ve temettülerini tek yerde ve kaynağıyla gösteren bir veri sitesidir. Smart Cüzdan tarafından hazırlanır.</p></div></section>
  <article class="hk">
   <h2>Veriler nereden gelir?</h2><ul>
    <li>Finansal tablolar: şirketlerin Kamuyu Aydınlatma Platformu'nda (KAP) yayımladığı finansal raporlar. Her rakamın yanında kaynak bildirime bağlantı vardır.</li>
    <li>Gelir kırılımları ve sektör verileri: finansal rapor dipnotları, faaliyet raporları ve şirketlerin yatırımcı sunumları.</li>
    <li>Haberler: KAP özel durum açıklamaları; SPK bültenleri ve duyuruları; Borsa İstanbul duyuruları.</li>
    <li>Fiyat ve piyasa değeri: dönem sonu kapanış fiyatları. Enflasyon: TÜİK tüketici fiyat endeksi.</li></ul>
   <h2>Rakamlar nasıl okunmalı?</h2><ul>
    <li>Tutarlar milyon TL'dir ve her raporun kendi fiyat esasındadır. TMS 29 (enflasyon muhasebesi) uygulayan şirketlerde geçmiş dönemler raporlandığı tarihin fiyatıyla gösterilir.</li>
    <li>Yıllık kıyaslarda "reel" etiketi, geçen yılın tutarının cari raporun karşılaştırma sütunundan (aynı fiyat esası) alındığını; "nominal" etiketi raporlandığı gibi alındığını gösterir.</li>
    <li>Şirketler birikimli (3, 6, 9 ve 12 aylık) rapor yayımlar. Tek çeyrek değerler raporların üç aylık sütunlarından alınır; 4. çeyrek, yıllık tutardan 9 aylık tutarın enflasyonla güncellenmiş hali çıkarılarak yaklaşık hesaplanır.</li>
    <li>Bankalar ve sigorta şirketleri farklı tablo yapısıyla raporlar; bu şirketlerde hasılat, brüt marj ve net borç yerine kendi göstergeleri kullanılır.</li></ul>
   <h2>Yapay zekâ kullanımı</h2>
   <p>KAP haber özetleri, bilanço özetleri ve yatırımcı sunumu özetleri, kaynak bağlantısı verilen belgelerden yapay zekâ (Claude) desteğiyle hazırlanır. Rakamlar belgelerden alınır; özetlerde yorum ve tahmin yer almaz. Yine de hata olabilir: karar vermeden önce kaynağı kontrol edin. "Dikkat edilecekler / güçlü yönler" kartları sabit kurallarla otomatik üretilir ve değerlendirme değildir.</p>
   <h2>Yazılar</h2>
   <p>Analiz ve karşılaştırma yazıları Smart Cüzdan'ın yazılarıdır ve yazarın kişisel görüşlerini içerebilir.</p>
   <h2>Yasal uyarı</h2>
   <p class="yu">Burada yer alan yatırım bilgi, yorum ve tavsiyeleri yatırım danışmanlığı kapsamında değildir. Yatırım danışmanlığı hizmeti; aracı kurumlar, portföy yönetim şirketleri, mevduat kabul etmeyen bankalar ile müşteri arasında imzalanacak yatırım danışmanlığı sözleşmesi çerçevesinde sunulmaktadır. Burada yer alan yorum ve tavsiyeler, yorum ve tavsiyede bulunanların kişisel görüşlerine dayanmaktadır. Bu görüşler mali durumunuz ile risk ve getiri tercihlerinize uygun olmayabilir. Bu nedenle, sadece burada yer alan bilgilere dayanılarak yatırım kararı verilmesi beklentilerinize uygun sonuçlar doğurmayabilir.</p>
   <p>Veriler özenle derlenir ancak doğruluğu ve güncelliği garanti edilmez; resmî kaynak KAP'tır. Sonar, bu verilerin kullanımından doğabilecek zararlardan sorumlu tutulamaz.</p>
   <h2>Bildirimler</h2>
   <p>Bildirimleri yalnız siz açarsanız (zil düğmesi ya da şirket sayfasındaki "Bildirim al") tarayıcınız izin ister. Abonelik kaydında ad, e-posta gibi kişisel bilgi yoktur: yalnız tarayıcının bildirim adresi ve seçtiğiniz türler/şirketler Cloudflare üzerinde saklanır, yalnız Sonar bildirimleri için kullanılır. "Bildirimleri kapat" ile ya da tarayıcı ayarlarından izni kaldırarak kayıt silinir.</p>
<h2>Çerezler ve iletişim</h2>
   <p>Site, yalnız onay verirseniz Google Analytics çerezleri kullanır; reklam ve kişiselleştirme yoktur. Tercihinizi sayfanın altındaki "Çerez tercihleri" bağlantısından değiştirebilirsiniz. Hatalı bir veri görürseniz <a href="https://x.com/SmartCuzdan" target="_blank" rel="noopener">X'te @SmartCuzdan</a> hesabına yazabilirsiniz.</p>
  </article>`}
function renderOzetIndex(){COS.forEach(c=>setSum(c));
  document.documentElement.style.setProperty('--co','var(--accent)');
  app.innerHTML=`<section class="home-hero" style="padding-bottom:12px"><div class="eyebrow">Dönem özetleri</div><h1 style="font-size:clamp(28px,4vw,40px)">Son bilanço, <em>neden</em> böyle?</h1><p>Her yeni finansal rapor KAP'ta açıklandığında, finansal rapor ve faaliyet raporu okunarak kalem kalem yazılır. Yıllık ve çeyreklik karşılaştırma ayrı gösterilir.</p></section>
  <div class="cards">${COS.map(c=>{const S=c.summary;return `<button class="card" ${S?`data-oz="${c.t}"`:'disabled'} style="--c:${c.color};--c-dk:${lift(c.color)};${S?'':'opacity:.6;cursor:default'}"><div class="top"><span class="logo"><img src="${LOGOS[c.t]}" alt=""></span><span class="tk" style="--c:${c.color};pointer-events:none"><i class="dot"></i>${c.t}</span></div><div><h2>${esc(c.name)}</h2></div>
   ${S?`<div class="sec">${esc(QL(S.p))} · ${esc(S.date)}${c.summaries.length>1?` · arşivde ${c.summaries.length-1} özet daha`:''}</div><p style="margin:0;font-size:13.5px;line-height:1.5">${esc(S.headline)}</p><span class="go">Özeti aç →</span>`:`<div class="sec">2026 Ç3 raporu bekleniyor</div><p class="note" style="margin:0">Rapor KAP'ta açıklanınca özet eklenecek. Son veri: ${QL(c.periods[c.periods.length-1])}.</p>`}</button>`}).join('')}</div>`;
  app.insertAdjacentHTML('beforeend',`<div class="home-views" style="margin-bottom:22px"><button class="hv-card" data-go="HABERLER"><b>Haberler ve yazılar →</b><span>Haber özetleri ve karşılaştırmalar artık ayrı sayfada; şirket etiketleriyle süzülür.</span></button></div>`);app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  app.querySelectorAll('[data-kr]').forEach(b=>b.onclick=()=>go('KARS-'+b.dataset.kr));
  app.querySelectorAll('[data-oz]').forEach(b=>b.onclick=()=>go('OZET-'+b.dataset.oz));app.querySelectorAll('[data-hb]').forEach(b=>b.onclick=()=>go('HABER-'+b.dataset.hb));
}
const newsTitle=(c,n)=>{const t=(n.title||'').trim();return c&&!new RegExp('^'+c.t+'\\b').test(t)?c.t+': '+t:t};
function renderHaber(t,id){const c=BY[t],n=(c?.news||[]).find(x=>String(x.id)===String(id));if(!n)return renderOzetIndex();
  document.documentElement.style.setProperty('--co',c.color);document.documentElement.style.setProperty('--co-dk',lift(c.color));
  const CT=(n.social?.tweets||(n.cards||[]).map(card=>({card}))).filter(t=>t&&t.card);const HS={...n,social:{...(n.social||{}),tweets:CT}};c.summary=n;const lk=a=>(a||[]).map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)} ↗</a>`).join(' · ');
  app.innerHTML=`<div class="ozbar"><button class="chip" data-back="${c.t}">← ${esc(c.t)} sayfası</button><button class="chip" data-back="HABERLER-${c.t}">${esc(c.t)} haberleri</button><button class="chip" data-back="HABERLER">Tüm haberler</button></div>
   <section class="ozhero"><span class="logo"><img src="${LOGOS[c.t]}" alt=""></span><div><div class="eyebrow">${esc(c.name)} · ${esc(n.tur||'Haber')} · ${esc(n.date)}</div><h1>${esc(n.headline)}</h1>
   <div class="ozbasis"><span class="badge" style="color:var(--accent)">${n.ir?'Şirket sitesinden otomatik':'Yapay zekâ desteğiyle özetlendi'}</span><span>${esc(newsTitle(c,n))}</span></div></div></section>
   <div class="grid"><div class="panel s12"><div class="ph"><h2>${n.ir?'Ne eklendi?':'Ne açıklandı?'}</h2></div>${CT.length?`<div class="hfigs">${CT.map((t,i)=>`<figure><canvas data-hc="${i}" width="1080" height="1350" role="img" aria-label="${esc(t.card.title||n.title)}"></canvas></figure>`).join('')}</div>`:''}${n.body?.length?`<div class="subart hbody">${n.body.map(b=>blockHTML(b)).join('')}</div>`:`<ul class="hbul">${(n.bullets||[]).map(b=>`<li>${gtx(b)}</li>`).join('')}</ul>${n.context?`<div class="ozctx" style="margin-top:12px"><p>${gtx(n.context)}</p></div>`:''}`}<div style="clear:both"></div><p class="src" style="margin-top:12px">Kaynak: ${lk(n.sources)}</p></div>
   ${n.social?socialHTML(c):''}</div><p class="note">${esc(n.note||'')}</p>`;
  app.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(b.dataset.back));if(CT.length)(document.fonts?.ready||Promise.resolve()).then(()=>{const k=c.summary;c.summary=HS;CT.forEach((t,i)=>{const cv=$(`[data-hc="${i}"]`);if(cv)drawCardAt(c,i,cv)});c.summary=k});if(n.social)wireSocial(c);
}
function renderOzet(t,p){
  const c=BY[t];if(!c||!c.summaries.length)return renderOzetIndex();const S=setSum(c,p);const arch=c.summaries.slice().reverse();
  document.documentElement.style.setProperty('--co',c.color);document.documentElement.style.setProperty('--co-dk',lift(c.color));
  if(!state.ozm)state.ozm='yoy';
  const lk=a=>(a||[]).map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)} ↗</a>`).join(' · ');
  const P=c.periods,last8=P.slice(P.indexOf(S.p)-7,P.indexOf(S.p)+1);
  const YK=!T29(c)?'nominal':/karşılaştırma sütunu/.test(S.basis||'')?'reel':'nominal',QK='nominal';
  const kp=S.kpis.map(k=>`<div class="ozk"><div class="ozk-h">${ico(k.icon)}<span>${gtx(k.k)}</span></div><div class="ozk-v">${nf(k.c,1)} <small>Mn TL</small></div>
     <div class="dps">${dpill(k.y,k.c,'yıllık · '+QS(S.yago)+"'e göre"+esasTag(YK))}${dpill(k.q,k.c,'çeyreklik · '+QS(S.prev)+"'ye göre"+esasTag(QK))}</div>
     ${k.m&&c.fin[k.m]?spark(last8.map(p=>val(c,k.m,p,'q')),{w:200,h:40,labels:last8.map(QL),unit:'M'}):''}<div class="note" style="margin:0">Son 8 çeyrek, tek çeyrek</div></div>`).join('');
  const hd=`<tr><th>Kalem</th><th>${QL(S.yago)}</th><th>${QL(S.prev)}</th><th class="cur">${QL(S.p)}</th><th>Yıllık${esasTag(YK)}<small>${QL(S.yago)}'e göre</small></th><th>Çeyreklik${esasTag(QK)}<small>${QL(S.prev)}'ye göre</small></th></tr>`;
  const card=C=>`<article class="ozc"><header>${ico(C.icon,'ic big')}<h3>${esc(C.title)}</h3></header><p>${gtx(C.take)}</p>
     ${C.rows?`<div class="tw"><table class="ozt-tb"><thead>${hd}</thead><tbody>${C.rows.map(r=>{const o=r[4]||{};return `<tr class="${o.b?'b':''}"><td>${gtx(r[0])}${o.exp?' <span class="gx">gider</span>':''}</td><td>${fmtS(r[1],o.pp)}</td><td>${fmtS(r[2],o.pp)}</td><td class="cur">${fmtS(r[3],o.pp)}</td><td>${dpill(r[1],r[3],'',o)}</td><td>${dpill(r[2],r[3],'',o)}</td></tr>`}).join('')}</tbody></table></div>`:''}
     ${C.meters?`<div class="ozm">${C.meters.map(m=>`<div><span>${esc(m[0])}</span><div class="mt"><i style="width:${Math.min(100,m[1]/25*100)}%"></i></div><b>%${nf(m[1],1)}</b></div>`).join('')}<div class="note" style="margin:0">Ölçek: %0–25 · ${esc(C.metersNote||'')}</div></div>`:''}
     ${C.facts?`<div class="ozf">${C.facts.map(f=>`<div><b>${esc(f[1])}</b><span>${esc(f[0])}</span></div>`).join('')}</div>`:''}
     <footer class="src">Kaynak: ${lk(C.s)}</footer></article>`;
  app.innerHTML=`<div class="ozbar"><button class="chip" data-back="${c.t}">← ${esc(c.t)} sayfası</button><button class="chip" data-back="OZET">Tüm özetler</button>${S.substack?.published?`<a class="chip" href="${esc(S.substack.published.url)}" target="_blank" rel="noopener">Substack'te oku ↗</a>`:''}${KARS.filter(K=>(K.a===c.t||K.b===c.t)&&K.p===S.p).map(K=>`<button class="chip" data-back="KARS-${K.id}">${K.a}–${K.b} karşılaştırma →</button>`).join('')}${arch.length>1?`<span class="sub" style="margin-left:8px">Özet arşivi:</span>${arch.map(x=>`<button class="chip" data-back="OZET-${c.t}-${x.p}" aria-pressed="${x.p===S.p}">${x.p.slice(0,4)}/${+x.p.slice(5,7)}</button>`).join('')}`:''}</div>
   <section class="ozhero" style="--c:${c.color}"><span class="logo"><img src="${LOGOS[c.t]}" alt=""></span><div><div class="eyebrow">${esc(c.name)} · Dönem özeti · ${esc(QL(S.p))}</div><h1>${esc(S.headline)}</h1>
    <div class="ozbasis"><span class="badge" style="color:var(--accent)">Claude ile özetlendi · ${esc(S.date)}</span><span><b>Yıllık</b> = geçen yılın aynı çeyreği (${QL(S.yago)})</span><span><b>Çeyreklik</b> = bir önceki çeyrek (${QL(S.prev)})</span><span>${esc(S.basis)}</span><span><b>Esas</b>: yıllık ${esasTag(YK)} · çeyreklik ${esasTag(QK)}${YK==='reel'?' — yıllık kıyasta iki dönem aynı fiyat esasında, enflasyon düşülmüş; çeyreklikte önceki çeyrek kendi fiyatında, enflasyon düşülmemiş.':T29(c)?' — tablolar her raporun kendi fiyat esasında; enflasyon düşülmemiş.':' — şirket TMS 29 uygulamıyor; tutarlar nominal.'}</span></div></div></section>
   <div class="ozkpis">${kp}</div>
   <div class="grid">
    ${estHTML(c,S)}
    <div class="panel s12" id="ozbr"><div class="ph"><h2>Net kâr nereden geldi?</h2><div class="controls" role="group" aria-label="Karşılaştırma"><button class="chip" data-ozm="yoy">Yıllık · ${QS(S.yago)} → ${QS(S.p)}${esasTag(YK)}</button><button class="chip" data-ozm="qoq">Çeyreklik · ${QS(S.prev)} → ${QS(S.p)}${esasTag(QK)}</button>${ozLvl(c,S)?`<button class="chip" data-ozm="lvl">Sıfırdan · ${QS(S.p)} hasılattan net kâra</button>`:''}</div></div>
     <div class="chart" id="ozbrc"></div><p class="oztake" id="oztake"></p><p class="note">Yeşil: kârı artıran, kırmızı: azaltan değişim (milyon TL). Kalemler gelir tablosundaki sırayla; toplamları iki net kâr arasındaki farka eşit.</p></div>
    <div class="panel s12"><div class="ph"><h2>Kalem kalem</h2><span class="sub">Altı çizili terimlere dokunun: kısa açıklama açılır.</span></div><div class="ozcards">${S.cards.map(card).join('')}</div></div>
    ${S.context?`<div class="panel s12 ozctx">${ico(S.context.icon||'globe','ic big')}<div><h2 style="margin:0 0 6px">Dönem koşulları</h2><p>${gtx(S.context.t)}</p><div class="src">Kaynak: ${lk(S.context.s)}</div></div></div>`:''}
    ${S.social?socialHTML(c):''}${S.substack?.blocks?substackHTML(c):''}
   </div><p class="note">${esc(S.note)}</p>`;
  app.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>go(b.dataset.back));
  renderOzBridge(c);if(c.est?.[S.p])renderEst(c,S);if(S.social)wireSocial(c);if(S.substack?.blocks)wireSubstack(c);
}
function ozLvl(c,S){let st=bridgeSteps(c,S.p,'q');if(!st)return null;const rev=st[0]?.v;
  const SK={'Faaliyet gider ve gelirleri (amortisman hariç)':'Faaliyet giderleri (net)','Faaliyet giderleri ve diğer faaliyet gelir/gideri':'Faaliyet giderleri (net)','Net parasal pozisyon kazancı (TMS 29)':'Parasal pozisyon','Net parasal pozisyon (TMS 29)':'Parasal pozisyon','Yatırım, finansman, vergi ve azınlık payları':'Yatırım, finansman, vergi','Diğer brüt kâr kalemleri':'Diğer brüt kâr','İştirakler, azınlık payları ve diğer':'İştirakler ve diğer','Net ücret ve komisyon gelirleri':'Ücret ve komisyon'};
  const rows=[];let run=0;st=st.map(x=>({...x,k:SK[x.k]||x.k}));st.forEach(x=>{if(x.t==='sub'||x.t==='total'){rows.push({k:x.k,v:x.v,t:'total',sub:x.t==='sub'});run=x.v}else{rows.push({k:x.k,v:x.v,t:'d'});run+=x.v}});
  const f=k=>st.find(x=>x.m===k)?.v,npv=st[st.length-1].v,mg=v=>v!=null&&rev>0?'%'+nf(v/rev*100,1):null;
  const base=BANK(c)?'net faiz gelirinin':NL(c)?'kazanılmış primin':INS(c)?null:'hasılatın';
  let tk=`${QL(S.p)} tek çeyrek: sıfırdan başlayıp gelir tablosu kalemleriyle ${fmtMn(npv)} TL net kâra.`;
  if(base&&!BANK(c)&&!NL(c)){const g=mg(f('gross_profit')),o=mg(f('operating_profit')),n=mg(npv);if(g&&o&&n)tk+=` Marjlar: brüt kâr ${g}, esas faaliyet kârı ${o}, net kâr ${n}.`}
  return {rows,take:tk}}
function renderOzBridge(c){const S=c.summary,el=$('#ozbrc');if(!el)return;if(state.ozm==='lvl'&&!ozLvl(c,S))state.ozm='yoy';const m=state.ozm;
  document.querySelectorAll('[data-ozm]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.ozm===m);b.onclick=()=>{state.ozm=b.dataset.ozm;renderOzBridge(c)}});
  const B=m==='lvl'?ozLvl(c,S):S.bridge[m];el.innerHTML=bridgeSVG(B,Math.max(300,el.clientWidth||800));$('#oztake').innerHTML=gtx(B.take||'');const nt=$('#ozbr .note');if(nt)nt.textContent=m==='lvl'?'Sıfırdan başlar: gelirler yeşil, giderler kırmızı; ara toplamlar (brüt kâr, esas faaliyet kârı) açık renkli, son çubuk net kâr. Milyon TL, tek çeyrek, raporlandığı fiyat esasında.':'Yeşil: kârı artıran, kırmızı: azaltan değişim (milyon TL). Kalemler gelir tablosundaki sırayla; toplamları iki net kâr arasındaki farka eşit.';}
function subLink(c){const P=c.summary.substack&&c.summary.substack.published;return P?P.url.replace(/^https?:\/\//,''):'[Substack linki · yayından sonra]'}
function seriReply(c,i){const L=subLink(c);return i===0?L:'Okumak için: '+L}
function socialHTML(c){const T=c.summary.social.tweets;
  if(c.summary.social.mode==='ikili'){const pub=!!(c.summary.substack&&c.summary.substack.published);
  return `<div class="panel s12" id="ozsoc"><div class="ph"><h2>${ico('x','ic')} X taslağı · @SmartCuzdan · ikili seriler</h2><div class="controls"><button class="chip" id="cpall">Tüm metni kopyala</button><button class="chip" id="dlall">Tüm görselleri indir (${T.filter(t=>t.card).length})</button></div></div>
   <p class="note">Sıra: önce Substack yazısı yayımlanır${pub?' (yayında)':' (henüz yayımlanmadı; link yayından sonra gelir)'}, sonra her seri ayrı paylaşılır. Ana tweet görselle, altına yanıt olarak link.</p>
   <ol class="tw-list">${T.map((t,i)=>{const R=seriReply(c,i),ek=t.ek;return `<li><div class="tw-t"><div class="tw-n">Seri ${i+1} · ana tweet</div><pre>${esc(t.t)}</pre><div class="tw-f"><span class="${[...t.t].length>280?'down':''}">${[...t.t].length}/280 karakter</span><span><button class="chip" data-cp="${i}">Metni kopyala</button>${t.card?` <button class="chip" data-dl="${i}">Görseli indir</button>`:''}</span></div>
     ${ek?`<div class="tw-n" style="margin-top:14px">↳ ek tweet</div><pre>${esc(ek)}</pre><div class="tw-f"><span class="${[...ek].length>280?'down':''}">${[...ek].length}/280 karakter</span><span><button class="chip" data-cpe="${i}">Metni kopyala</button></span></div>`:''}
     <div class="tw-n" style="margin-top:14px">↳ yanıt</div><pre>${esc(R)}</pre><div class="tw-f"><span>${[...R].length}/280 karakter</span><span><button class="chip" data-cpr="${i}">Metni kopyala</button></span></div></div>
     ${t.card?`<figure><canvas data-cv="${i}" width="1080" height="1350" aria-label="Seri ${i+1} görseli"></canvas></figure>`:'<figure class="nofig">Görselsiz</figure>'}</li>`}).join('')}</ol>
   <p class="note">Görseller 1080×1350 (4:5). Taslak; göndermeden önce gözden geçirin. Rakamlar KAP raporlarından.</p></div>`}
return socialChainHTML(c)}
function socialChainHTML(c){const T=c.summary.social.tweets;
  return `<div class="panel s12" id="ozsoc"><div class="ph"><h2>${ico('x','ic')} X taslağı · @SmartCuzdan</h2><div class="controls"><button class="chip" id="cpall">Tüm metni kopyala</button><button class="chip" id="dlall">Tüm görselleri indir (${T.filter(t=>t.card).length})</button></div></div>
   <ol class="tw-list">${T.map((t,i)=>`<li><div class="tw-t"><div class="tw-n">${i+1}/${T.length}</div><pre>${esc(t.t)}</pre><div class="tw-f"><span class="${[...t.t].length>280?'down':''}">${[...t.t].length}/280 karakter</span><span><button class="chip" data-cp="${i}">Metni kopyala</button>${t.card?` <button class="chip" data-dl="${i}">Görseli indir</button>`:''}</span></div></div>
     ${t.card?`<figure><canvas data-cv="${i}" width="1080" height="1350" aria-label="${i+1}. tweet görseli"></canvas></figure>`:'<figure class="nofig">Görselsiz</figure>'}</li>`).join('')}</ol>
   <p class="note">Görseller 1080×1350 (4:5). Taslak; göndermeden önce gözden geçirin. Rakamlar KAP raporlarından.</p></div>`}
function copyTxt(t,btn){const done=()=>{const o=btn.textContent;btn.textContent='Kopyalandı';setTimeout(()=>btn.textContent=o,1400)};
  try{navigator.clipboard.writeText(t).then(done,()=>fallback())}catch(e){fallback()}
  function fallback(){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(_){}ta.remove()}}
function dlCanvas(cv,name){return new Promise(res=>cv.toBlob(b=>{if(!b)return res();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();res()},400)},'image/png'))}
function wireSocial(c){const T=c.summary.social.tweets,IK=c.summary.social.mode==='ikili',nm=i=>IK?`${c.t}-${c.summary.p}-seri${i+1}.png`:`${c.t}-${c.summary.p}-${i+1}of${T.length}.png`;
  document.querySelectorAll('[data-cpr]').forEach(b=>b.onclick=()=>copyTxt(seriReply(c,+b.dataset.cpr),b));document.querySelectorAll('[data-cpe]').forEach(b=>b.onclick=()=>copyTxt(T[+b.dataset.cpe].ek,b));
  document.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>copyTxt(T[+b.dataset.cp].t,b));
  document.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dl;dlCanvas($(`[data-cv="${i}"]`),nm(i))});
  $('#cpall').onclick=e=>copyTxt(IK?T.map((t,i)=>`Seri ${i+1}\n\nAna tweet:\n${t.t}${t.ek?`\n\nEk tweet:\n${t.ek}`:''}\n\nYanıt:\n${seriReply(c,i)}`).join('\n\n———\n\n'):T.map(t=>t.t).join('\n\n———\n\n'),e.currentTarget);
  $('#dlall').onclick=async()=>{for(let i=0;i<T.length;i++){if(!T[i].card)continue;await dlCanvas($(`[data-cv="${i}"]`),nm(i));await new Promise(r=>setTimeout(r,350))}};
  (document.fonts?.ready||Promise.resolve()).then(()=>T.forEach((t,i)=>{if(t.card)drawTweetCard(c,i)}));}
function drawTweetCard(c,i){const cv=$(`[data-cv="${i}"]`);if(cv)drawCardAt(c,i,cv)}
function drawCardAt(c,i,cv){const g=cv.getContext('2d'),S=c.summary,T=S.social.tweets,C=T[i].card,W=cv.width,H=cv.height,land=W>H,M=land?96:72,SC=land?1.12:1;
  const F='"Plus Jakarta Sans","Segoe UI",Arial,sans-serif',up='#3fd4a0',dn='#ff7d6e',fg='#e7ecf3',mu='#8a97aa',pn='#1b2431',co=lift(c.color)||'#7cc4ff';
  const t=(s,x,y,sz,w=600,col=fg,al='left')=>{g.font=`${w} ${Math.round(sz*SC)}px ${F}`;g.fillStyle=col;g.textAlign=al;g.fillText(s,x,y)};
  const tw=(s,sz,w)=>{g.font=`${w} ${Math.round(sz*SC)}px ${F}`;return g.measureText(s).width};
  const tf=(s,x,y,sz,w,col,mw)=>{s=String(s);if(tw(s,sz,w)>mw)s=s.replace(/'y?e göre/,'');while(sz>14&&tw(s,sz,w)>mw)sz--;t(s,x,y,sz,w,col)};
  const rr=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
  const pc=(a,b)=>{const p=pchg(a,b);return p==null?null:(b>=a?'+':'−')+'%'+nf(Math.abs(p),Math.abs(p)>=100?0:1)};
  const num=v=>nf(v,1);const sgc=v=>/^\s*[−–-]/.test(String(v))?dn:up;
  g.fillStyle='#0f141c';g.fillRect(0,0,W,H);g.fillStyle=co;g.fillRect(0,0,W,12);
  t(C.head||(c.t+' · '+S.p.slice(0,4)+'/'+(+S.p.slice(5,7))+' bilanço'),M,96,30,700,co);
  if(S.social.mode!=='ikili'){rr(W-M-110,60,110,52,26,pn);t((i+1)+' / '+T.length,W-M-55,96,26,700,fg,'center')}
  /* başlık: sığmazsa önce küçülür, yine sığmazsa iki satıra sarılır (kesilmez) */
  const tl=String(C.title||''),tmw=W-2*M;let tsz=58;while(tsz>40&&tw(tl,tsz,800)>tmw)tsz-=2;let TL=[tl];
  if(tw(tl,tsz,800)>tmw){const wr=z=>{const L=[];let cur='';tl.split(' ').forEach(x=>{const n=cur?cur+' '+x:x;if(cur&&tw(n,z,800)>tmw){L.push(cur);cur=x}else cur=n});if(cur)L.push(cur);return L};
    while(tsz>30&&wr(tsz).length>2)tsz-=2;TL=wr(tsz);if(TL.length>2){TL=TL.slice(0,2);while(TL[1].length>1&&tw(TL[1]+'…',tsz,800)>tmw)TL[1]=TL[1].replace(/\s*\S+$/,'');TL[1]+='…'}}
  const tlh=Math.round(tsz*1.18*SC);TL.forEach((x,i)=>t(x,M,(land?190:200)+i*tlh,tsz,800,fg));let y=(land?250:262)+(TL.length-1)*tlh;
  /* reel / nominal esas (TMS 29): yıllık = cari raporun karşılaştırma sütunuyla reel, çeyreklik nominal */
  const YK=!T29(c)?'nominal':/karşılaştırma sütunu/.test(S.basis||'')?'reel':'nominal',QK='nominal',ecol=k=>k==='reel'?up:'#e0a640';
  // sunum özeti kartlarında (haber kaydı) yago/prev yok: reel/nominal etiketi konmaz
  const esOf=lb=>S.yago&&(lb===QL(S.yago)||lb===QS(S.yago))?YK:S.prev&&(lb===QL(S.prev)||lb===QS(S.prev))?QK:null;
  const addEs=s=>{s=String(s);if(S.yago&&(s.includes(QL(S.yago))||s.includes(QS(S.yago))))return s+' · '+YK;if(S.prev&&(s.includes(QL(S.prev))||s.includes(QS(S.prev))))return s+' · '+QK;return s};
  const ES=C.type==='compare'&&C.labels?esOf(C.labels[0]):C.type==='peers'?'nominal':null;
  if(C.unit){t(C.unit,M,y+4,24,500,mu);if(ES)t(' · '+ES+(C.type==='peers'?' · raporlandığı gibi':''),M+tw(C.unit,24,500),y+4,24,700,ecol(ES));y+=44}else y+=20;
  const BOT=H-150;
  // paired bars block in [x0,x1] from y
  const bars=(rows,labels,x0,x1,y,yb)=>{t(labels[0],x1-300*SC,y,22,600,mu,'right');rr(x1-290*SC,y-17,18,18,4,'#3a4659');t(labels[1],x1-30*SC,y,22,600,fg,'right');rr(x1-20*SC,y-17,18,18,4,co);y+=30;
    const vals=rows.flatMap(r=>[r[1],r[2]]);const mx=Math.max(...vals.map(Math.abs));const bw=(x1-x0)-170*SC;const sc=v=>Math.abs(v)/mx*bw;
    const rh=Math.min(200,(yb-y)/rows.length),bh=Math.min(40,Math.max(24,(rh-58*SC)/2.3));
    rows.forEach(r=>{const o=r[3]||{};t(r[0],x0,y+30*SC,27,o.b?800:600,fg);const d=pc(r[1],r[2]);const good=o.exp?r[2]<=r[1]:r[2]>=r[1];
      t(d||((r[2]-r[1]>=0?'+':'−')+num(Math.abs(r[2]-r[1]))),x1,y+30*SC,26,800,good?up:dn,'right');
      const b1=y+44*SC,b2=b1+bh+7;rr(x0,b1,Math.max(4,sc(r[1])),bh,6,r[1]<0?'#6b3a36':'#3a4659');rr(x0,b2,Math.max(4,sc(r[2])),bh,6,r[2]<0?dn:co);
      t(num(r[1]),x0+Math.max(4,sc(r[1]))+12,b1+bh/2+8,22,600,mu);t(num(r[2]),x0+Math.max(4,sc(r[2]))+12,b2+bh/2+8,23,800,fg);y+=rh})};
  const sbars=(rows,labels,x0,x1,y,yb)=>{t(labels[0],x1-300*SC,y,22,600,mu,'right');rr(x1-290*SC,y-17,18,18,4,'#3a4659');t(labels[1],x1-30*SC,y,22,600,fg,'right');rr(x1-20*SC,y-17,18,18,4,co);y+=24;
    const lw=(x1-x0)*0.3,bx=x0+lw,bw=x1-bx-260;const vals=rows.flatMap(r=>[r[1],r[2]]);const mx=Math.max(...vals.map(Math.abs));const sc=v=>Math.abs(v)/mx*bw;
    const rh=(yb-y)/rows.length,bh=Math.min(36,(rh-24)/2);
    rows.forEach((r,j)=>{const o=r[3]||{},cy=y+rh/2;if(j)g.fillStyle='#1d2633',g.fillRect(x0,y,x1-x0,1);t(r[0],x0,cy+10,26,o.b?800:600,fg);const d=pc(r[1],r[2]);const good=o.exp?r[2]<=r[1]:r[2]>=r[1];
      t(d||((r[2]-r[1]>=0?'+':'−')+num(Math.abs(r[2]-r[1]))),x1,cy+12,30,800,good?up:dn,'right');
      const b1=cy-bh-3,b2=cy+3;rr(bx,b1,Math.max(4,sc(r[1])),bh,6,r[1]<0?'#6b3a36':'#3a4659');rr(bx,b2,Math.max(4,sc(r[2])),bh,6,r[2]<0?dn:co);
      t(num(r[1]),bx+Math.max(4,sc(r[1]))+12,b1+bh/2+8,22,600,mu);t(num(r[2]),bx+Math.max(4,sc(r[2]))+12,b2+bh/2+8,23,800,fg);y+=rh})};
  const qbars=(x0,x1,y,yb)=>{const P=c.periods,k=P.indexOf(S.p),ps=P.slice(Math.max(0,k-7),k+1),vs=ps.map(p=>val(c,'net_profit',p,'q'));t('Net kâr · son 8 çeyrek',x0,y,24,600,mu);y+=30;const top=y+30,bot=yb-36,vv=vs.filter(v=>v!=null),mx=Math.max(0,...vv),mn=Math.min(0,...vv),bw=(x1-x0)/ps.length,Y=v=>top+(mx-v)/((mx-mn)||1)*(bot-top-(mn<0?30:0)),y0=Y(0);
    if(mn<0){g.fillStyle='#3a4659';g.fillRect(x0,y0,x1-x0,2)}
    ps.forEach((p,j)=>{const v=vs[j];if(v==null)return;const yv=Y(v),h=Math.max(3,Math.abs(y0-yv)),neg=v<0,last=j===ps.length-1;rr(x0+j*bw+8,neg?y0:yv,bw-16,h,8,last?(neg?dn:co):(neg?'#6b3a36':'#3a4659'));t(nf(v,0),x0+j*bw+bw/2,neg?y0+h+26:yv-10,20,700,last?fg:mu,'center');t(QS(p),x0+j*bw+bw/2,bot+30,19,500,mu,'center')})};
  const dvc=(a,b)=>pc(a,b)||((b-a>=0?'+':'−')+nf(Math.abs(b-a),1)+' Mn');const pill=(big,sub,x,yy,w,col)=>{rr(x,yy,w,124*SC,18,pn);t(big,x+28,yy+56*SC,44,800,col);t(sub,x+28,yy+98*SC,23,500,mu)};
  const kpiTiles=(x0,x1,y,h)=>{const K=S.kpis.slice(1),gap=16,w=(x1-x0-gap*(K.length-1))/K.length;K.forEach((k,j)=>{const x=x0+j*(w+gap);rr(x,y,w,h,18,'#151c27');g.fillStyle=co;g.fillRect(x,y,6,h);
     t(gplain(k.k).replace(' (teknik olmayan)',''),x+24,y+42*SC,22,500,mu);t(nf(k.c,1),x+24,y+98*SC,40,800,fg);
     const dv=(a,b)=>pc(a,b)||((b-a>=0?'+':'−')+nf(Math.abs(b-a),1)+' Mn');tf(dv(k.y,k.c)+' yıllık '+YK,x+24,y+138*SC,21,700,k.c>=k.y?up:dn,w-36);tf(dv(k.q,k.c)+' çeyreklik '+QK,x+24,y+170*SC,21,700,k.c>=k.q?up:dn,w-36)})};
  if(C.type==='cover'){const n=S.kpis[0];
    if(land){const xm=W*0.52;t(nf(n.c,1),M,y+110,120,800);t('Mn TL',M+tw(nf(n.c,1),120,800)+18,y+110,40,600,mu);
      const pw=(xm-M-60)/2;pill(dvc(n.y,n.c),QL(S.yago)+"'e göre · "+YK,M,y+150,pw,n.c>=n.y?up:dn);pill(dvc(n.q,n.c),QL(S.prev)+"'ye göre · "+QK,M+pw+20,y+150,pw,n.c>=n.q?up:dn);
      qbars(M,xm-60,y+340,BOT);
      const K=S.kpis.slice(1),gap=18,h=(BOT-y-gap*(K.length-1))/K.length;K.forEach((k,j)=>{const yy=y+j*(h+gap),x=xm;rr(x,yy,W-M-x,h,18,'#151c27');g.fillStyle=co;g.fillRect(x,yy,6,h);
        t(gplain(k.k).replace(' (teknik olmayan)',''),x+30,yy+h/2-14,24,500,mu);t(nf(k.c,1),x+30,yy+h/2+40,46,800,fg);
        t((pc(k.y,k.c)||((k.c-k.y>=0?'+':'−')+nf(Math.abs(k.c-k.y),1)+' Mn'))+'  '+QS(S.yago)+"'e göre · "+YK,W-M-30,yy+h/2-6,24,700,k.c>=k.y?up:dn,'right');t((pc(k.q,k.c)||((k.c-k.q>=0?'+':'−')+nf(Math.abs(k.c-k.q),1)+' Mn'))+'  '+QS(S.prev)+"'ye göre · "+QK,W-M-30,yy+h/2+34,24,700,k.c>=k.q?up:dn,'right')});
    }else{t(nf(n.c,1),M,y+100,120,800);t('Mn TL',M+tw(nf(n.c,1),120,800)+18,y+100,40,600,mu);y+=150;
      const pw=(W-2*M-20)/2;pill(dvc(n.y,n.c),"yıllık · "+QL(S.yago)+"'e göre · "+YK,M,y,pw,n.c>=n.y?up:dn);pill(dvc(n.q,n.c),"çeyreklik · "+QL(S.prev)+"'ye göre · "+QK,M+pw+20,y,pw,n.c>=n.q?up:dn);y+=164;
      kpiTiles(M,W-M,y,196);y+=240;qbars(M,W-M,y,BOT)}
  }
  if(C.type==='hero'){const h=C.hero,f1=v=>(v<0?'−':'')+nf(Math.abs(v),1),tc=k=>k==='up'?up:k==='dn'?dn:mu;
    const gbars=(x0,x1,yy,yb)=>{const G=C.groups,lt=G.title;t(lt,x0,yy,24,600,mu);let lx=x0+tw(lt,24,600)+40;[[G.legend[0],co],[G.legend[1],'#3a4659']].forEach(([l,cl])=>{rr(lx,yy-17,18,18,4,cl);t(l,lx+26,yy,21,600,fg);lx+=26+tw(l,21,600)+30});
      const top=yy+60,bot=yb-36,mx=Math.max(...G.rows.flatMap(r=>[r[1],r[2]]))*1.1,gw=(x1-x0)/G.rows.length,bw=(gw-60)/2;
      G.rows.forEach((q,j)=>{const gx=x0+j*gw+20;[[q[1],co],[q[2],'#3a4659']].forEach(([v,cl],k)=>{const hh=Math.max(3,(Math.max(0,v)/mx)*(bot-top)),x=gx+k*(bw+8);rr(x,bot-hh,bw,hh,8,cl);t(nf(v,1),x+bw/2,bot-hh-10,20,700,k?mu:fg,'center')});t(q[0],gx+bw+4,bot+30,19,500,mu,'center')})};
    const pill2=(p,x,yy,w)=>{rr(x,yy,w,124*SC,18,pn);t(p[0],x+28,yy+56*SC,44,800,tc(p[2]));t(addEs(p[1]),x+28,yy+98*SC,23,500,mu)};const tEs=s=>/%/.test(s)?addEs(s):s;
    if(land){const xm=W*0.52;t(nf(h.v,1),M,y+110,120,800);t(h.unit||'Mn TL',M+tw(nf(h.v,1),120,800)+18,y+110,40,600,mu);
      const pw=(xm-M-60)/2;C.pills.forEach((p,k)=>pill2(p,M+k*(pw+20),y+150,pw));gbars(M,xm-60,y+340,BOT);
      const K=C.tiles,gap=18,hh=(BOT-y-gap*(K.length-1))/K.length;K.forEach((k,j)=>{const yy=y+j*(hh+gap),x=xm;rr(x,yy,W-M-x,hh,18,'#151c27');g.fillStyle=co;g.fillRect(x,yy,6,hh);
        t(k[0],x+30,yy+hh/2-14,24,500,mu);t(f1(k[1]),x+30,yy+hh/2+40,46,800,fg);t(tEs(k[2]),W-M-30,yy+hh/2-6,24,700,tc(k[4]),'right');t(tEs(k[3]),W-M-30,yy+hh/2+34,24,700,tc(k[4]),'right')})}
    else{t(nf(h.v,1),M,y+100,120,800);t(h.unit||'Mn TL',M+tw(nf(h.v,1),120,800)+18,y+100,40,600,mu);y+=150;
      const pw=(W-2*M-20)/2;C.pills.forEach((p,k)=>pill2(p,M+k*(pw+20),y,pw));y+=164;
      const K=C.tiles,gap=16,w=(W-2*M-gap*(K.length-1))/K.length,th=196;K.forEach((k,j)=>{const x=M+j*(w+gap);rr(x,y,w,th,18,'#151c27');g.fillStyle=co;g.fillRect(x,y,6,th);
        t(k[0],x+24,y+42,21,500,mu);t(f1(k[1]),x+24,y+102,40,800,fg);tf(tEs(k[2]),x+24,y+142,19,700,tc(k[4]),w-36);tf(tEs(k[3]),x+24,y+172,19,700,tc(k[4]),w-36)});
      y+=240;gbars(M,W-M,y,BOT)}
  }
  if(C.type==='compare'){
    if(land&&C.hero){const h=C.hero,xm=W*0.36;rr(M,y,xm-M-40,330,20,pn);t(h[0],M+32,y+60,26,500,mu);t(h[1]+'  →',M+32,y+150,52,800,mu);t(h[2],M+32,y+270,96,800,h[3]||fg);
      sbars(C.rows,C.labels,xm+20,W-M,y+10,BOT)}
    else if(land){sbars(C.rows,C.labels,M,W-M,y,BOT)}
    else{if(C.hero){const h=C.hero;rr(M,y-10,W-2*M,150,20,pn);t(h[0],M+32,y+38,26,500,mu);t(h[1],M+32,y+108,56,800,mu);const w1=tw(h[1],56,800);t('→',M+32+w1+24,y+106,48,700,mu);t(h[2],M+32+w1+90,y+108,56,800,h[3]||fg);y+=190}
      bars(C.rows,C.labels,M,W-M,y,BOT)}
  }
  if(C.type==='stats'){const nb=C.big.length;
    if(land){const full=!C.meters.length,xm=full?W-M+24:W*0.5;C.big.forEach((b,k)=>{const x=M+k*((xm-M)/nb),w=(xm-M)/nb-24;rr(x,y,w,360,20,pn);t(b[0],x+28,y+56,25,500,mu);t(b[2],x+28,y+190,96,800,fg);t(b[1]+' → '+b[2],x+28,y+250,26,500,mu);t(b[3],x+28,y+300,26,800,sgc(b[3]))});
      let yy=y+20;if(!full)t('Pazar payı · '+C.asof,xm+20,yy,26,700,fg);yy+=36;const mg=(BOT-yy)/C.meters.length;C.meters.forEach(m=>{t(m[0],xm+20,yy+36,28,500,mu);t('%'+nf(m[1],1),W-M,yy+36,36,800,fg,'right');rr(xm+20,yy+58,W-M-xm-20,32,16,pn);rr(xm+20,yy+58,(W-M-xm-20)*m[1]/25,32,16,co);yy+=mg})}
    else if(!C.meters.length){const gp=24,bh=Math.min(400,(BOT-y-gp*(nb-1))/nb);C.big.forEach((b,k)=>{const yy=y+k*(bh+gp);rr(M,yy,W-2*M,bh,20,pn);g.fillStyle=co;g.fillRect(M,yy,8,bh);t(b[0],M+40,yy+70,28,500,mu);t(b[2],M+40,yy+bh/2+60,120,800,fg);t(b[1]+' → '+b[2],M+40,yy+bh-70,28,500,mu);t(b[3],M+40,yy+bh-30,28,800,sgc(b[3]))})}
    else{C.big.forEach((b,k)=>{const x=M+k*((W-2*M+20)/nb),w=(W-2*M+20)/nb-20;rr(x,y,w,300,20,pn);t(b[0],x+28,y+56,25,500,mu);t(b[2],x+28,y+150,80,800,fg);t(b[1]+' → '+b[2],x+28,y+206,26,500,mu);t(b[3],x+28,y+256,26,800,sgc(b[3]))});y+=370;
      if(C.meters.length)t('Pazar payı · '+C.asof,M,y,26,700,fg);y+=40;const mg=Math.min(150,(BOT-y)/C.meters.length);C.meters.forEach(m=>{t(m[0],M,y+32,28,500,mu);t('%'+nf(m[1],1),W-M,y+32,34,800,fg,'right');rr(M,y+52,W-2*M,30,15,pn);rr(M,y+52,(W-2*M)*m[1]/25,30,15,co);y+=mg})}
  }
  if(C.type==='peers'){const P=c.peers.filter(p=>p.key===C.key).sort((x,y)=>(y.co===c.t)-(x.co===c.t)),oc=P[1]&&BY[P[1].co]?lift(BY[P[1].co].color):'#f2b55c',cols=[co,(()=>{const h=x=>{x=String(x).replace('#','');return[0,2,4].map(i=>parseInt(x.slice(i,i+2),16))},A=h(oc),B=h(co);return oc===co||A.some(isNaN)||A.reduce((s,v,i)=>s+Math.abs(v-B[i]),0)<120})()?'#f2b55c':oc];const per=[...new Set(P.flatMap(p=>Object.keys(p.s)))].sort();
    const vs=P.flatMap(p=>Object.values(p.s));const mx=Math.max(...vs)*1.08;const x0=M+70,x1=W-M-(land?150:110),top=y+70,bot=BOT-50;const X=i=>x0+i*(x1-x0)/(per.length-1),Y=v=>bot-(v/mx)*(bot-top);
    P.forEach((p,k)=>{rr(M+k*(land?320:300),y,22,22,5,cols[k]);t(p.co,M+k*(land?320:300)+34,y+20,26,700,fg)});
    niceTicks(0,mx,4).forEach(tk=>{if(tk>mx)return;g.fillStyle='#1d2633';g.fillRect(x0,Y(tk),x1-x0,1);t(nf(tk,0),x0-12,Y(tk)+7,19,500,mu,'right')});
    per.forEach((p,i)=>{if(p.endsWith('-12'))t(p.slice(0,4),X(i),bot+36,20,500,mu,'center')});
    P.forEach((p,k)=>{g.strokeStyle=cols[k];g.lineWidth=land?5:4;g.beginPath();let st=false,last=null;per.forEach((q,i)=>{const v=p.s[q];if(v==null){st=false;return}st?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v));st=true;last=[i,v,q]});g.stroke();
      if(last){const lv=P.map(pp=>{const ks=Object.keys(pp.s).sort();return pp.s[ks[ks.length-1]]});const top=lv[k]>=Math.max(...lv);g.fillStyle=cols[k];g.beginPath();g.arc(X(last[0]),Y(last[1]),8,0,7);g.fill();t(nf(last[1],0),X(last[0])+14,Y(last[1])+(top?-30:30),24,800,cols[k]);t(QS(last[2]),X(last[0])+14,Y(last[1])+(top?-6:54),18,500,mu)}});
  }
  if(C.type==='div'){const k=C.meas||'n',D=(c.div||[]).slice(-(C.years||5)),acc='#f2b55c',f2=v=>v.toFixed(2).replace('.',',');
    const rows=D.map(d=>({d,v:d[k]||0,pv:d.prop?(d.prop[k]||0):0,pr:divRefPrice(c,d)}));const hasP=rows.some(r=>r.pv);
    const x0=M+10,x1=W-M-10,n=rows.length,bw=(x1-x0)/n,cx=i=>x0+i*bw+bw/2;
    rr(M,y,20,20,4,co);t(C.legL||'Net temettü · TL/pay',M+32,y+18,24,600,fg);const lx=M+(land?420:380);g.fillStyle=acc;g.fillRect(lx,y+8,26,5);t(C.legR||'Hisse fiyatı · TL',lx+36,y+18,24,600,fg);
    if(hasP){g.save();g.globalAlpha=.35;rr(M,y+40,20,20,4,co);g.restore();g.save();g.setLineDash([5,4]);g.strokeStyle=co;g.lineWidth=2;g.strokeRect(M,y+40,20,20);g.restore();t('Öneri · genel kurul onayı bekliyor',M+32,y+58,22,500,mu)}
    const pTop=y+(hasP?130:100),pBot=pTop+230,bTop=pBot+90,bot=BOT-(C.foot?80:60);
    const prs=rows.map(r=>r.pr?.v).filter(v=>v!=null),pmx=Math.max(...prs),pmn=Math.min(...prs),yr=v=>pBot-(v-pmn)/((pmx-pmn)||1)*(pBot-pTop);
    const mxL=Math.max(...rows.map(r=>r.v+r.pv)),yl=v=>bot-v/mxL*(bot-bTop);
    g.strokeStyle=acc;g.lineWidth=5;g.beginPath();let st=false;rows.forEach((r,i)=>{if(!r.pr){st=false;return}st?g.lineTo(cx(i),yr(r.pr.v)):g.moveTo(cx(i),yr(r.pr.v));st=true});g.stroke();
    rows.forEach((r,i)=>{if(!r.pr)return;g.fillStyle='#0f141c';g.beginPath();g.arc(cx(i),yr(r.pr.v),9,0,7);g.fill();g.strokeStyle=acc;g.lineWidth=4;g.stroke();t(nf(r.pr.v,1),cx(i),yr(r.pr.v)-22,24,800,acc,'center')});
    g.fillStyle='#273243';g.fillRect(x0,bot,x1-x0,2);
    rows.forEach((r,i)=>{const w=bw*.56,x=cx(i)-w/2,yb=yl(r.v);rr(x,yb,w,bot-yb,8,co);
      if(r.pv){const yp=yl(r.v+r.pv);g.save();g.globalAlpha=.35;g.fillStyle=co;g.fillRect(x,yp,w,yb-yp);g.restore();g.save();g.setLineDash([8,6]);g.strokeStyle=co;g.lineWidth=3;g.strokeRect(x,yp,w,yb-yp);g.restore();
        t('+'+f2(r.pv),cx(i),yp+(yb-yp)/2+9,22,700,fg,'center');t(f2(r.v),cx(i),yb+(bot-yb)/2+9,22,700,'#0f141c','center')}
      t(f2(r.v+r.pv)+(r.pv?'*':''),cx(i),yl(r.v+r.pv)-16,30,800,fg,'center');
      t(String(r.d.y),cx(i),bot+40,26,700,i===n-1?fg:mu,'center')});
    if(C.foot)t(C.foot,M,BOT+8,19,500,mu)}
  if(C.type==='facts'){const n=C.rows.length,cols=land&&n>2?2:1,gap=20,w=(W-2*M-gap*(cols-1))/cols,rows=Math.ceil(n/cols),h=Math.min(230,(BOT-y-gap*(rows-1))/rows);
    C.rows.forEach((r,k)=>{const x=M+(k%cols)*(w+gap),yy=y+Math.floor(k/cols)*(h+gap);rr(x,yy,w,h,18,pn);g.fillStyle=co;g.fillRect(x,yy,6,h);const lm=/^(.*?)\s*·\s*([+−–-]\s*%?[\d.,]+.*)$/.exec(r[0]);if(lm){t(lm[1]+' · ',x+30,yy+h/2-18,24,500,mu);t(lm[2],x+30+tw(lm[1]+' · ',24,500),yy+h/2-18,24,800,sgc(lm[2]))}else t(r[0],x+30,yy+h/2-18,24,500,mu);
      let fs=48;while(fs>24&&tw(r[1],fs,800)>w-60)fs-=2;t(r[1],x+30,yy+h/2+fs*0.9,fs,800,fg)})}
  g.fillStyle='#273243';g.fillRect(M,H-112,W-2*M,2);
  t(S.kaynak||'Kaynak: KAP',W-M,H-56,22,500,mu,'right');
}
function substackHTML(c){const U=c.summary.substack;
  const body=U.blocks.map(b=>blockHTML(b,{subimg:1})).join('');
  return `<div class="panel s12" id="ozsub"><div class="ph"><h2>Substack yazısı${U.published?` · <a href="${esc(U.published.url)}" target="_blank" rel="noopener" style="color:var(--accent)">yayında (${esc(U.published.date)}) ↗</a>`:' · taslak'}</h2><div class="controls"><button class="chip" id="subcp">Biçimli kopyala (görsellerle)</button><button class="chip" id="submd">Markdown kopyala</button><button class="chip" id="subdl">Görselleri indir (1920×1080)</button></div></div>
   <div hidden>${c.summary.social.tweets.map((t,i)=>t.card?`<canvas data-scv="${i}" width="1920" height="1080"></canvas>`:'').join('')}</div><article class="subart"><h1>${esc(U.title)}</h1><p class="subt">${esc(U.subtitle)}</p><p class="subby">Smart Cüzdan yazısı · yazarın kişisel görüşlerini içerebilir, yatırım tavsiyesi değildir.</p>${body}<p class="subsrc"><b>Kaynaklar:</b> ${U.sources.map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)}</a>`).join(' · ')}</p><p class="subsrc"><i>${esc(U.disclaimer)}</i></p></article>
   <p class="note">Biçimli kopyala, başlıkları ve görselleri birlikte panoya alır; Substack editörüne yapıştırınca görseller gelmezse "Görselleri indir" ile alıp ilgili yerlere ekleyin (sıra numaralı).</p></div>`}
function wireSubstack(c){const U=c.summary.substack,T=c.summary.social.tweets;
  const fill=()=>document.querySelectorAll('[data-subimg]').forEach(im=>{const cv=$(`[data-scv="${im.dataset.subimg}"]`);if(cv)im.src=cv.toDataURL('image/png')});
  (document.fonts?.ready||Promise.resolve()).then(()=>{document.querySelectorAll('[data-scv]').forEach(cv=>drawCardAt(c,+cv.dataset.scv,cv));fill()});
  const md=()=>`# ${U.title}\n\n*${U.subtitle}*\n\n`+U.blocks.map(b=>b.h?`## ${b.h}`:b.p?b.p:b.cta?b.cta:b.url?`![${b.alt||''}](${b.url})`:`![Görsel ${b.img+1}](${c.t}-${c.summary.p}-substack-${b.img+1}.png)`).join('\n\n')+`\n\n**Kaynaklar:** `+U.sources.map(s=>`[${s.l}](${s.u})`).join(' · ')+`\n\n*${U.disclaimer}*\n`;
  $('#submd').onclick=e=>copyTxt(md(),e.currentTarget);
  $('#subcp').onclick=async e=>{const btn=e.currentTarget;fill();const html=$('.subart').outerHTML;try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([md()],{type:'text/plain'})})]);const o=btn.textContent;btn.textContent='Kopyalandı';setTimeout(()=>btn.textContent=o,1400)}catch(_){const r=document.createRange();r.selectNode($('.subart'));const s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');btn.textContent='Kopyalandı'}catch(__){}s.removeAllRanges()}};
  $('#subdl').onclick=async()=>{for(const cv of document.querySelectorAll('[data-scv]')){await dlCanvas(cv,`${c.t}-${c.summary.p}-substack-${+cv.dataset.scv+1}.png`);await new Promise(r=>setTimeout(r,350))}};}
/* glossary popover */
(function(){const pop=document.createElement('div');pop.className='gpop';pop.hidden=true;pop.setAttribute('role','tooltip');document.body.appendChild(pop);let pin=null;
  let cur=null;const show=b=>{const G=GLOSS[b.dataset.g];if(!G)return;cur=b;pop.innerHTML=`<b>${esc(G[0])}</b><span>${esc(G[1])}</span>`;pop.hidden=false;const r=b.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;let top=r.bottom+8;if(top+h>innerHeight-8)top=r.top-h-8;pop.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';pop.style.top=Math.max(8,top)+'px'};
  const hide=()=>{pop.hidden=true;pin=null};
  document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('.term');if(b&&e.pointerType==='mouse'&&!pin)show(b)});
  document.addEventListener('pointerout',e=>{const b=e.target.closest&&e.target.closest('.term');if(b&&e.pointerType==='mouse'&&!pin&&!b.contains(e.relatedTarget))pop.hidden=true});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.term');if(b){e.preventDefault();if(pin===b){hide()}else{pin=b;show(b)}return}if(!pop.contains(e.target))hide()});
  document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('term'))show(e.target)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});addEventListener('scroll',()=>{if(pop.hidden)return;const b=pin||cur;if(!b||!b.isConnected){hide();return}const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)hide();else show(b)},{passive:true});
})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ozt-go');if(b)go('OZET-'+b.dataset.oz);const k=e.target.closest&&e.target.closest('[data-kgo]');if(k)go(k.dataset.kgo)});

function renderSide(){
  const el=$('#side');if(!el)return;const v=state.view;
  const secs=[];document.querySelectorAll('#app .hero, #app .panel').forEach((x,i)=>{if(PUB&&x.closest('.dev'))return;let t=x.classList.contains('hero')?'Özet':(x.querySelector('.ph h2')?.textContent||'').split(' · ')[0];if(!t)return;x.id=x.id||('s-'+i);secs.push([x.id,t]);if((v.startsWith('KARS-')||v.startsWith('YAZI-'))&&x.id==='ozsub')x.querySelectorAll('.subart h2').forEach((h,j)=>{h.id='kh-'+j;secs.push([h.id,'· '+h.textContent.split(':')[0]])})});secs.push(['macro','Makro çerçeve']);
  el.innerHTML=`<div class="brand"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><defs><clipPath id="snc2"><rect x="3" y="3" width="58" height="58" rx="15"/></clipPath></defs><rect x="3" y="3" width="58" height="58" rx="15" fill="#0B2545"/><g clip-path="url(#snc2)" fill="none" stroke="#fff" stroke-width="2.5" opacity=".2"><circle cx="12" cy="52" r="14"/><circle cx="12" cy="52" r="27"/><circle cx="12" cy="52" r="40"/></g><rect x="3" y="3" width="58" height="58" rx="15" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/><path stroke="#fff" fill="none" stroke-width="2.5" stroke-linecap="round" d="M20 33V50M32 26V50"/><rect x="16.5" y="38" width="7" height="8" rx="2" fill="#fff"/><rect x="28.5" y="30" width="7" height="12" rx="2" fill="#fff"/><path stroke="#19C3B1" fill="none" stroke-width="2.5" stroke-linecap="round" d="M44 14V50"/><rect x="40" y="19" width="8" height="20" rx="2" fill="#19C3B1"/></svg><div><b>sonar</b></div><button class="mclose" id="mclose" type="button" aria-label="Menüyü kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
  <nav><button class="sl" data-v="GIRIS" aria-current="${v==='GIRIS'}">Ana sayfa</button><button class="sl" data-v="HISSE" aria-current="${v==='HISSE'}">Hisse</button>${PASIF.has('FON')?'':`<button class="sl" data-v="FON" aria-current="${v==='FON'||v.startsWith('FON-')}">Fon</button>`}${PASIF.has('ABD')?'':`<button class="sl" data-v="ABD" aria-current="${v==='ABD'||v.startsWith('ABD-')}">ABD</button>`}<button class="sl" data-v="HABERLER" aria-current="${v.startsWith('HABER')}">Haberler</button>${BESOK()?`<button class="sl" data-v="BES" aria-current="${v==='BES'}">BES fonlarım</button>`:''}<button class="sl" data-v="PORTFOY" aria-current="${v==='TEMETTU'||v.startsWith('PORTFOY')}">Portföy takip</button><button class="sl" data-v="DUYURU" aria-current="${v==='DUYURU'}">SPK ve Borsa İstanbul</button><button class="sl" data-v="OZET" aria-current="${v.startsWith('OZET')}">Dönem özetleri</button></nav>
  ${sideCos(v)}
  <div><h5>Görünümler</h5><nav>${KARS.map(K=>`<button class="sl" data-v="KARS-${K.id}" aria-current="${v==='KARS-'+K.id}"><i class="dot" style="background:${BY[K.a].color}"></i>${K.a}–${K.b} ${K.p.slice(0,4)}/${+K.p.slice(5,7)}<small>yazı</small></button>`).join('')}<button class="sl" data-v="KARSILASTIR" aria-current="${v==='KARSILASTIR'}">Karşılaştır</button><button class="sl dev" data-v="DENETIM" aria-current="${v==='DENETIM'}">Veri denetimi</button></nav></div>
  <div><h5>Bu sayfada</h5><nav class="sec">${secs.map(([id,t])=>`<a href="#${id}" data-sec="${id}">${esc(t)}</a>`).join('')}</nav></div>`;
  if(!SRCH_SIDE)SRCH_SIDE=makeSearch();el.querySelector('.brand')?.after(SRCH_SIDE);{const inp=SRCH_SIDE.querySelector('input');if(inp&&!inp.dataset.sf){inp.dataset.sf=1;inp.addEventListener('input',()=>sideFilter(inp.value))}if(inp&&inp.value)sideFilter(inp.value)}
  const tb=window.__theme||(window.__theme=document.getElementById('themebtn'));if(tb)el.appendChild(tb);{const bb=window.__bell||(window.__bell=document.getElementById('bellbtn'));if(bb){tb?tb.before(bb):el.appendChild(bb)}}const mc=$('#mclose');if(mc)mc.onclick=()=>menuSet(false);
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v));
  el.querySelectorAll('[data-sec]').forEach(a=>a.onclick=e=>{e.preventDefault();menuSet(false);document.getElementById(a.dataset.sec)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
  spy();
}
function spy(){const links=[...document.querySelectorAll('#side [data-sec]')];if(!links.length)return;let cur=links[0].dataset.sec;for(const a of links){const t=document.getElementById(a.dataset.sec);if(t&&t.getBoundingClientRect().top<140)cur=a.dataset.sec}links.forEach(a=>a.classList.toggle('on',a.dataset.sec===cur))}
addEventListener('scroll',()=>requestAnimationFrame(spy),{passive:true});
addEventListener('resize',()=>{const tb=$('#themebtn'),side=$('#side'),rail=$('.rail .wrap');if(!tb)return;if(matchMedia('(min-width:1100px)').matches){if(tb.parentElement!==side)side.appendChild(tb)}else if(tb.parentElement!==rail)rail.appendChild(tb);const bb=window.__bell||document.getElementById('bellbtn');if(bb&&bb.nextElementSibling!==tb)tb.before(bb)});
/* ---------- ana sayfa filtresi ---------- */
const HF=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('sonar-hf')||'{}')}catch(e){}const u=new URLSearchParams(location.search);
  if(u.has('q')||u.has('sek')||u.has('fav')||u.has('son')||u.has('sira')||u.has('gor'))o={q:u.get('q')||'',sek:(u.get('sek')||'').split(',').filter(Boolean),fav:u.get('fav')==='1',son:u.get('son')==='1',sira:u.get('sira')||'sektor',gor:u.get('gor')||'kart'};
  return Object.assign({q:'',sek:[],fav:false,son:false,sira:'sektor',gor:'kart'},o)})();
const LASTP=()=>COS.flatMap(c=>c.periods).sort().pop();
function homeFilterHTML(){const lp=LASTP();
  return `<div class="hfbar" id="hfbar"><div class="hfrow"><div class="hfq"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="hq" type="search" placeholder="Şirket, ticker veya sektör ara" aria-label="Şirketleri filtrele" autocomplete="off" spellcheck="false"></div>
   <select id="hsira" aria-label="Sıralama"><option value="sektor">Sektöre göre</option><option value="ad">Ada göre</option><option value="pd">Piyasa değerine göre</option><option value="rapor">Son rapora göre</option></select>
   <span class="hfview" role="group" aria-label="Görünüm"><button class="chip" data-gor="kart">Kart</button><button class="chip" data-gor="liste">Liste</button></span></div>
   <div class="hfchips"><button class="chip" data-hf="tum">Tümü</button><button class="chip" data-hf="fav">★ Favorilerim</button><button class="chip" data-hf="son">${QL(lp)} raporu gelenler</button><span class="hfsep"></span>${GRPS.map(g=>`<button class="chip" data-sek="${grpKey(g)}">${esc(g)} <small>${COS.filter(c=>c.grp===g).length}</small></button>`).join('')}</div>
   <div class="hfn" id="hfn" aria-live="polite"></div></div>`}
function homeFilterBind(){const q=$('#hq');if(!q)return;q.value=HF.q;$('#hsira').value=HF.sira;
  q.oninput=()=>{HF.q=q.value;drawHome()};$('#hsira').onchange=e=>{HF.sira=e.target.value;drawHome()};
  document.querySelectorAll('[data-gor]').forEach(b=>b.onclick=()=>{HF.gor=b.dataset.gor;drawHome()});
  document.querySelectorAll('[data-hf]').forEach(b=>b.onclick=()=>{const k=b.dataset.hf;if(k==='tum'){HF.sek=[];HF.fav=false;HF.son=false;HF.q='';q.value=''}else HF[k]=!HF[k];drawHome()});
  document.querySelectorAll('[data-sek]').forEach(b=>b.onclick=()=>{const k=b.dataset.sek;HF.sek=HF.sek.includes(k)?HF.sek.filter(x=>x!==k):[...HF.sek,k];drawHome()})}
function homeLast(c){const R=INS(c)?(c.val||[]).at(-1)||{}:(c.rat||[]).at(-1)||{};return {fk:INS(c)?R.pe:R.fk,pddd:INS(c)?R.pb:R.pddd,mcap:R.mcap}}
function drawHome(){const box=$('#homegrps');if(!box)return;const F=favGet(),lp=LASTP(),n=norm(HF.q.trim());
  try{localStorage.setItem('sonar-hf',JSON.stringify(HF))}catch(e){}
  const u=new URLSearchParams();if(HF.q)u.set('q',HF.q);if(HF.sek.length)u.set('sek',HF.sek.join(','));if(HF.fav)u.set('fav','1');if(HF.son)u.set('son','1');if(HF.sira!=='sektor')u.set('sira',HF.sira);if(HF.gor!=='kart')u.set('gor',HF.gor);
  try{history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:'')+location.hash)}catch(e){}
  const ok=c=>(!n||norm(c.t+' '+c.name+' '+(c.grp||'')+' '+(c.sector||'')).includes(n))&&(!HF.sek.length||HF.sek.includes(grpKey(c.grp||'')))&&(!HF.fav||F.includes(c.t))&&(!HF.son||c.periods.at(-1)===lp);
  let L=COS.filter(ok);
  const lastRep=c=>c.periods.at(-1);
  if(HF.sira==='ad')L.sort((a,b)=>a.name.localeCompare(b.name,'tr'));
  else if(HF.sira==='pd')L.sort((a,b)=>(homeLast(b).mcap||0)-(homeLast(a).mcap||0));
  else if(HF.sira==='rapor')L.sort((a,b)=>lastRep(a)<lastRep(b)?1:lastRep(a)>lastRep(b)?-1:a.t.localeCompare(b.t));
  document.querySelectorAll('[data-gor]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gor===HF.gor));
  document.querySelectorAll('[data-sek]').forEach(b=>b.setAttribute('aria-pressed',HF.sek.includes(b.dataset.sek)));
  document.querySelector('[data-hf="tum"]')?.setAttribute('aria-pressed',!HF.sek.length&&!HF.fav&&!HF.son&&!n);
  document.querySelector('[data-hf="fav"]')?.setAttribute('aria-pressed',HF.fav);document.querySelector('[data-hf="son"]')?.setAttribute('aria-pressed',HF.son);
  $('#hfn').textContent=L.length===COS.length?`${COS.length} şirket`:`${L.length} / ${COS.length} şirket`;
  if(!L.length){box.innerHTML=`<p class="note" style="padding:24px 0">Filtreye uyan şirket yok.${HF.fav&&!F.length?' Henüz favori eklemediniz; sol menüde şirketin yanındaki ☆ ile ekleyebilirsiniz.':''}</p>`;return}
  const list=cs=>HF.gor==='liste'?`<div class="tw"><table class="t hlist"><thead><tr><th>Şirket</th><th>Sektör</th><th>Son dönem</th><th>F/K</th><th>PD/DD</th><th>Piyasa değeri</th></tr></thead><tbody>${cs.map(c=>{const R=homeLast(c);return `<tr data-go="${c.t}" tabindex="0"><td><span class="tk" style="--c:${c.color}"><i class="dot"></i>${c.t}</span> ${esc(c.name)}</td><td style="font-family:var(--f-body);text-align:left">${esc(c.grp||'')}</td><td>${QS(lastRep(c))}</td><td>${R.fk==null?'—':nf(R.fk,1)+'x'}</td><td>${R.pddd==null?'—':nf(R.pddd,2)+'x'}</td><td>${fmtM(R.mcap)}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="cards">${cs.map(c=>window.__CARD[c.t]).join('')}</div>`;
  box.innerHTML=HF.sira==='sektor'?GRPS.map(g=>{const cs=L.filter(c=>c.grp===g);if(!cs.length)return '';return `<h3 class="homegrp">${esc(g)}<button data-go="SEKTOR-${grpKey(g)}">Sektör görünümü →</button></h3>${list(cs)}`}).join(''):list(L);
  box.querySelectorAll('[data-go]').forEach(b=>{b.onclick=()=>go(b.dataset.go);if(b.tagName==='TR')b.onkeydown=e=>{if(e.key==='Enter')go(b.dataset.go)}})}
function renderHome(){
  document.documentElement.style.setProperty('--co','var(--accent)');
  const all={sr:0,kap:0,pdf:0,calc:0,fix:0,ext:0,pend:0,na:0};
  const card=c=>{const k=counts(c);Object.keys(k).forEach(x=>all[x]+=k[x]);const P=c.periods,L=P[P.length-1],last12=P.slice(-12);const m=c.fin.revenue?'revenue':c.fin.nii?'nii':'gross_written_premiums';const lbl=c.fin.revenue?'Hasılat':c.fin.nii?'Net faiz geliri':'Brüt yazılan prim';const v=val(c,m,L,'q'),ch=yoyQ(c,m,L);const filled=k.kap+k.pdf+k.calc+k.fix;
    return `<button class="card" data-go="${c.t}" style="--c:${c.color};--c-dk:${lift(c.color)}" aria-label="${esc(c.name)} şirket sayfasını aç"><div class="top"><span class="logo"><img src="${LOGOS[c.t]}" alt=""></span><span class="tk" style="--c:${c.color};pointer-events:none"><i class="dot"></i>${c.t}</span></div>
     <div><h2>${esc(c.name)}</h2></div><div class="sec">${esc(c.sector)}</div>
     <div class="row"><span class="l">${lbl} · ${QL(L)}</span><span class="v">${fmtM(v)}</span></div>
     ${spark(last12.map(p=>val(c,m,p,'q')),{w:200,h:46,color:'var(--cui)',labels:last12.map(QL),unit:'M'})}
     <div class="row"><span class="l ${ch==null?'':ch>=0?'up':'down'}" style="font-family:var(--f-mono)">${ch==null?'':(ch>=0?'▲ ':'▼ ')+nf(Math.abs(ch),1)+'% yıllık'}</span><span class="l">${QL(P[0])} – ${QL(L)}</span></div>
     <div class="chipline">${k.pend?`<span class="badge" style="color:#f2b55c">${k.pend} hücre kaynak bekliyor</span>`:'<span class="badge" style="color:var(--up)">Boş hücre 0</span>'}${filled?`<span class="badge" style="color:var(--p-kap)">${filled} hücre tamamlandı</span>`:''}${k.na?`<span class="badge" style="color:var(--muted)">${k.na} kural gereği yok</span>`:''}</div>
     <span class="go">Şirketi incele →</span></button>`};
  const CARD={};COS.forEach(c=>CARD[c.t]=card(c));
  app.innerHTML=`<section class="home-hero"><div class="eyebrow">Sonar · 2021 Ç1 – ${QL(COS.flatMap(c=>c.periods).sort().pop())}</div><h1>Şirketi tanı.<br><em>Aktif</em> takip et.</h1><p>${NUMTR(COS.length)} Borsa İstanbul şirketinin finansal tabloları, gelir kırılımları, oranları ve temettüleri. ${PUB?'Veriler KAP finansal rapor bildirimlerinden ve şirketlerin yayımladığı raporlardan derlendi.':'SmartRadar verisi KAP ile tek tek doğrulandı; eksik dönemler KAP ve şirket raporlarından tamamlandı. Her değerin kaynağı görünür.'}</p></section>
  ${homeFilterHTML()}<div class="homegrps" id="homegrps"></div>
  <div class="home-views"><button class="hv-card" data-go="KARSILASTIR"><b>Karşılaştır →</b><span>${NUMTR(COS.length)} şirket yan yana: son dört çeyrek hasılat ve kâr, PD/DD, F/K, marjlar.</span></button>${KARS.slice(-1).map(K=>`<button class="hv-card" data-go="KARS-${K.id}"><b>${K.a}–${K.b} karşılaştırma →</b><span>${esc(K.headline)}</span></button>`).join('')}<button class="hv-card dev" data-go="DENETIM"><b>Veri denetimi →</b><span>${all.kap+all.pdf+all.calc} hücre tamamlandı, ${all.fix} hücre düzeltildi, ${all.na} kalem gerekçesiyle işaretlendi. Yöntem ve tam liste.</span></button></div>
  <p class="note" style="margin-bottom:8px">2021'den itibaren açıklanan veriler. Tutarlar milyon TL ve her raporun kendi fiyat esasında. Eksik değer sıfırla doldurulmaz; kural gereği bulunmayan kalemler gerekçesiyle gösterilir.</p>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  window.__CARD=CARD;homeFilterBind();drawHome();
}
/* ---------- giriş ekranı (Hisse / Fon) ve Fon bölümü ----------
   Veri: /veri/fon/fonlar.json (açık depoda bekci/fon/dizin.py yazar; aylık KAP Portföy Dağılım Raporları).
   Görünümler: GIRIS (iki büyük düğme), HISSE (eski ana sayfa), FON (fon listesi), FON-<KOD> (fon sayfası). */
let FONV=null,FONY=null;
function fonYukle(){if(FONV||FONY)return FONY;FONY=fetch('/veri/fon/fonlar.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{FONV=d||{fonlar:[],hisse:{}};if(FONV.km)FONV.fonlar=FONV.fonlar.concat(FONV.km);FONY=null;
    const v=state.view;if(v==='GIRIS'||v==='FON'||v.startsWith('FON-')||BY[v])render();return FONV});return FONY}
const FONBY=k=>(FONV?.fonlar||[]).find(f=>f.kod===k);
const fonTL=v=>v==null?'—':Math.abs(v)>=1e9?nf(v/1e9,2)+' milyar TL':nf(v/1e6,1)+' milyon TL';
const fonDon=p=>{if(!p)return '';const A=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];return A[+p.slice(5)-1]+' '+p.slice(0,4)};
const fonAd=a=>String(a||'').replace(/\s*\(HİSSE SENEDİ YOĞUN FON\)\s*/,' ').replace(/\s+/g,' ').trim();
const fonGet=v=>v==null?'—':`<span class="${v>=0?'up':'down'}">${v>=0?'+':'−'}%${nf(Math.abs(v),1)}</span>`;
(function fonStil(){if(document.getElementById('fonstil'))return;document.head.insertAdjacentHTML('beforeend',`<style id="fonstil">
.giris{min-height:calc(100vh - 220px);display:flex;flex-direction:column;justify-content:center;gap:28px;padding-block:32px 40px}
.giris h1{font-family:var(--f-display);font-weight:800;font-size:clamp(32px,5vw,56px);line-height:1.02;margin:6px 0 0;letter-spacing:-.015em}
.giris p.alt{color:var(--muted);margin:0;max-width:640px}
.gbtn{display:grid;grid-template-columns:1fr 1fr;gap:20px}@media(max-width:700px){.gbtn{grid-template-columns:1fr}}
.gb{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:18px;min-height:260px;padding:30px 30px 26px;border-radius:22px;border:1px solid var(--line);background:var(--panel);transition:transform .15s,border-color .15s,box-shadow .15s;text-decoration:none;color:var(--fg)}
.gb:hover,.gb:focus-visible{transform:translateY(-3px);border-color:var(--accent);box-shadow:0 10px 30px rgba(0,0,0,.18)}
.gb .gi{width:56px;height:56px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent)}
.gb b{display:block;font-family:var(--f-display);font-weight:800;font-size:clamp(40px,6vw,64px);line-height:1;letter-spacing:-.02em}
.gb span.d{display:block;color:var(--muted);font-size:15px;margin-top:10px;line-height:1.45}
.gb span.go{font-weight:700;color:var(--accent);font-size:15px}
.fon-ara{width:100%;max-width:420px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:15px var(--f-body)}
.fontab{width:100%;border-collapse:collapse;font-size:14px}.fontab th,.fontab td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
.fontab th{color:var(--muted);font-weight:600;font-size:12px}.fontab th:nth-child(-n+2),.fontab td:nth-child(-n+2){text-align:left}.fontab td:nth-child(2){white-space:normal;min-width:220px}
.fontab tr[data-go]{cursor:pointer}.fontab tr[data-go]:hover td{background:var(--panel2)}.fontab .fk{font-weight:800;color:var(--accent)}
.fonwrap{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--panel)}
.fbar{display:grid;grid-template-columns:76px 1fr 64px;gap:10px;align-items:center;font-size:14px;padding:4px 0}
.fbar .t{height:14px;border-radius:4px;background:var(--panel2);overflow:hidden}.fbar .t i{display:block;height:100%;background:var(--accent);border-radius:4px}
.fbar a,.fbar b{font-weight:700;color:var(--fg);text-decoration:none}.fbar a:hover{color:var(--accent)}.fbar .p{text-align:right;font-variant-numeric:tabular-nums}
.fstat{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:16px 0}
.fstat div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.fstat span{display:block;color:var(--muted);font-size:12px}.fstat b{font-size:20px}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:800px){.fgrid{grid-template-columns:1fr}}
.fpan{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin-top:16px}.fpan h3{margin:0 0 10px;font-size:16px}
.fpan ul{margin:0;padding-left:18px}.fpan li{margin:3px 0}.ftag{display:inline-block;padding:2px 8px;border-radius:6px;border:1px solid var(--line);margin:2px 4px 2px 0;font-size:13px}
.fonkutu{margin-top:18px}</style>`)})();
function renderGiris(){document.documentElement.style.setProperty('--co','var(--accent)');fonYukle();abdYukle();
  const nF=FONV?.fonlar?.length,ico=(p)=>`<span class="gi"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  app.innerHTML=`<section class="giris"><div><div class="eyebrow">Sonar · Borsa İstanbul ve ABD</div><h1>Ne incelemek istersin?</h1></div>
  <div class="gbtn g3"><a class="gb" href="/hisse/" data-go="HISSE" aria-label="Hisse bölümünü aç">${ico('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>')}<div><b>Hisse</b><span class="d">${COS.length} Borsa İstanbul şirketinin finansal tabloları, oranları, temettüleri ve dönem özetleri.</span></div><span class="go">Hisselere git →</span></a>
  <a class="gb" href="/fon/" data-go="FON" aria-label="Fon bölümünü aç">${ico('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.5 6.2"/>')}<div><b>Fon</b><span class="d">${nF?nF+' fonun':'Fonların'} içinde ne var: hisse yoğun fonlarda hisseler, kıymetli maden fonlarında altın ve gümüş; aylık dağılım ve değişim.</span></div><span class="go">Fonlara git →</span></a>
  <a class="gb" href="/abd/" data-go="ABD" aria-label="ABD bölümünü aç">${ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>')}<div><b>ABD</b><span class="d">${ABDV?.sirketler?.length||7} ABD şirketinin (ilk grup: Muhteşem 7) SEC raporlarından finansalları, marjları, değerlemesi ve hissedara dönüşü.</span></div><span class="go">ABD hisselerine git →</span></a></div>
  <p class="note" style="margin:0">Veriler KAP'tan ve SEC EDGAR'dan derlenir. Yatırım tavsiyesi değildir.</p></section>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)})}
function renderFonIndex(){document.documentElement.style.setProperty('--co','var(--accent)');
  if(!FONV){app.innerHTML='<section class="home-hero"><h1>Fonlar</h1><p>Yükleniyor…</p></section>';fonYukle();return}
  const TUM=FONV.fonlar||[],q=(state.fonq||'').toLocaleUpperCase('tr'),tur=state.fontur==='km'?'km':'hisse';
  const AKT=TUM.filter(f=>!f.tasfiye),TAS=TUM.filter(f=>f.tasfiye),HS=AKT.filter(f=>f.tur!=='km'),KM=AKT.filter(f=>f.tur==='km'),L=tur==='km'?KM:HS;
  const ara=f=>!q||f.kod.includes(q)||fonAd(f.ad).toLocaleUpperCase('tr').includes(q)||(f.kurucu||'').toLocaleUpperCase('tr').includes(q)||(f.h||[]).some(h=>String(h[0]).toLocaleUpperCase('tr')===q);
  const fad=f=>`<td class="fk">${f.kod}</td><td>${esc(fonAd(f.ad))}<div class="note" style="margin:2px 0 0">${esc(f.kurucu||'')}</div></td><td>${fonTL(f.toplam)}</td>`;
  const son=f=>`<td>${fonGet(f.getiri?.['1a'])}</td><td>${fonGet(f.getiri?.['1y'])}</td><td>${fonDon(f.donem)}</td>`;
  const rowH=f=>`<tr data-go="FON-${f.kod}">${fad(f)}<td>%${nf(f.hisse_ag,1)}</td><td>${f.n??'—'}</td><td style="text-align:left">${(f.h||[]).slice(0,3).map(h=>`${h[0]} %${nf(h[1],1)}`).join(', ')}</td>${son(f)}</tr>`;
  const md=(f,m)=>f.maden&&f.maden[m]>0.05?'%'+nf(f.maden[m],1):'—';
  const rowK=f=>`<tr data-go="FON-${f.kod}">${fad(f)}<td>%${nf(f.km_ag,1)}</td><td>${md(f,'Altın')}</td><td>${md(f,'Gümüş')}</td><td style="text-align:left">${(f.h||[]).slice(0,2).map(h=>`${esc(h[0])} %${nf(h[1],1)}`).join(', ')}</td>${son(f)}</tr>`;
  const thH='<th>Kod</th><th>Fon</th><th>Büyüklük</th><th>Hisse payı</th><th>Hisse sayısı</th><th style="text-align:left">En büyük 3 hisse</th><th>1 ay</th><th>1 yıl</th><th>Rapor</th>';
  const thK='<th>Kod</th><th>Fon</th><th>Büyüklük</th><th>Maden payı</th><th>Altın</th><th>Gümüş</th><th style="text-align:left">En büyük 2 kalem</th><th>1 ay</th><th>1 yıl</th><th>Rapor</th>';
  const F=L.filter(ara),T=TAS.filter(ara),row=tur==='km'?rowK:rowH,th=tur==='km'?thK:thH,nc=tur==='km'?10:9;
  const acik=tur==='km'?`TEFAS'ta ve KAP'ta raporlanan ${KM.length} kıymetli maden fonunun (altın, gümüş, fon sepeti, katılım) varlık dağılımı: fiziki maden, altına dayalı kira sertifikası, BYF, fon payları ve nakit.`:`TEFAS'ta işlem gören ${HS.length} hisse senedi yoğun fonun portföyündeki hisseler ve ağırlıkları.`;
  app.innerHTML=`<section class="home-hero"><div class="eyebrow">Sonar · Fon</div><h1>Fonların içinde<br><em>ne var?</em></h1><p>${acik} Kaynak: fonların KAP'ta yayımladığı aylık Portföy Dağılım Raporları; ay sonundan ~6 iş günü sonra güncellenir.</p></section>
  <div class="fsek" role="tablist"><button role="tab" data-tur="hisse" aria-selected="${tur==='hisse'}">Hisse yoğun <span>${HS.length}</span></button><button role="tab" data-tur="km" aria-selected="${tur==='km'}">Kıymetli maden <span>${KM.length}</span></button></div>
  <p><input class="fon-ara" id="fonara" type="search" placeholder="${tur==='km'?'Fon kodu, adı ya da kurucu (ör. altın, gümüş)':'Fon kodu, adı, kurucu ya da hisse kodu (ör. THYAO)'}" value="${esc(state.fonq||'')}"></p>
  <div class="fonwrap"><table class="fontab"><thead><tr>${th}</tr></thead><tbody>${F.map(row).join('')||`<tr><td colspan="${nc}">Eşleşen fon yok.</td></tr>`}</tbody></table></div>
  <p class="note">${tur==='km'?'Maden payı = fiziki altın/gümüş, madene dayalı kira sertifikası ve tahvil, maden BYF ve fonlarının toplamı ÷ fon toplam değeri.':'Ağırlık = hissenin piyasa değeri ÷ fon toplam değeri (rapor tarihindeki).'} Getiriler TEFAS'tan. Yatırım tavsiyesi değildir.</p>
  ${TAS.length?`<section class="fpan panel ftas"><h3>Tasfiye kapsamındaki fonlar</h3><p class="note" style="margin-top:0">Bu fonlar ana listede gösterilmez; son yayımlanan raporları aşağıdadır.</p><div class="fonwrap"><table class="fontab"><thead><tr><th>Kod</th><th>Fon</th><th>Büyüklük</th><th>Son rapor</th></tr></thead><tbody>${(T.length?T:TAS).map(f=>`<tr data-go="FON-${f.kod}">${fad(f)}<td>${fonDon(f.donem)}</td></tr>`).join('')}</tbody></table></div></section>`:''}`;
  app.querySelectorAll('tr[data-go]').forEach(t=>t.onclick=()=>go(t.dataset.go));
  app.querySelectorAll('[data-tur]').forEach(b=>b.onclick=()=>{state.fontur=b.dataset.tur;renderFonIndex()});
  const i=$('#fonara');i.oninput=()=>{state.fonq=i.value;const p=i.selectionStart;renderFonIndex();const j=$('#fonara');j.focus();try{j.setSelectionRange(p,p)}catch(e){}}}
function renderFon(k){document.documentElement.style.setProperty('--co','var(--accent)');
  if(!FONV){app.innerHTML=`<section class="home-hero"><h1>${esc(k)}</h1><p>Yükleniyor…</p></section>`;fonYukle();return}
  const f=FONBY(k);if(!f){app.innerHTML=`<section class="home-hero"><h1>${esc(k)}</h1><p>Bu fonun portföy verisi henüz yok.</p><p><a href="/fon/" data-go="FON">← Fonlar</a></p></section>`;app.querySelector('[data-go]').onclick=e=>{e.preventDefault();go('FON')};return}
  const km=f.tur==='km',mx=Math.max(...f.h.map(h=>h[1]||0),1),hl=t=>BY[t]?`<a href="/sirket/${t.toLowerCase()}/" data-go="${t}">${t}</a>`:`<b>${esc(t)}</b>`;
  const bars=f.h.map(h=>`<div class="fbar">${hl(h[0])}<span class="t"><i style="width:${(100*(h[1]||0)/mx).toFixed(1)}%"></i></span><span class="p">%${nf(h[1],2)}</span></div>`).join('');
  const D=f.degisim,lst=(a,s)=>a&&a.length?a.map(x=>`<span class="ftag">${hl(x[0])} ${s?`<span class="${x[1]>=0?'up':'down'}">${x[1]>=0?'+':'−'}${nf(Math.abs(x[1]),2)} puan</span>`:''}</span>`).join(''):'<span class="note">—</span>';
  const isl=(a)=>a&&a.length?'<ul>'+a.map(x=>`<li>${hl(x[0])} · ${fonTL(x[1])}</li>`).join('')+'</ul>':'<p class="note">Bu ay yok.</p>';
  const md=m=>f.maden&&f.maden[m]>0.05?'%'+nf(f.maden[m],1):'—';
  const stat=km?`<div><span>Fon büyüklüğü</span><b>${fonTL(f.toplam)}</b></div><div><span>Maden payı</span><b>%${nf(f.km_ag,1)}</b></div><div><span>Altın · Gümüş</span><b style="font-size:17px">${md('Altın')} <span class="note">·</span> ${md('Gümüş')}</b></div><div><span>Getiri · 1 ay / 1 yıl</span><b style="font-size:17px">${fonGet(f.getiri?.['1a'])} <span class="note">·</span> ${fonGet(f.getiri?.['1y'])}</b></div><div><span>Rapor dönemi</span><b>${fonDon(f.donem)}</b></div>`
    :`<div><span>Fon büyüklüğü</span><b>${fonTL(f.toplam)}</b></div><div><span>Hisse payı</span><b>%${nf(f.hisse_ag,1)}</b></div><div><span>Hisse sayısı</span><b>${f.n}</b></div><div><span>Getiri · 1 ay / 1 yıl</span><b style="font-size:17px">${fonGet(f.getiri?.['1a'])} <span class="note">·</span> ${fonGet(f.getiri?.['1y'])}</b></div><div><span>Rapor dönemi</span><b>${fonDon(f.donem)}</b></div>`;
  app.innerHTML=`<section class="home-hero"><div class="eyebrow"><a href="/fon/" data-go="FON">Fonlar</a> · ${km?'Kıymetli maden · ':''}${esc(f.kurucu||'')}</div><h1>${f.kod}</h1><p>${esc(fonAd(f.ad))}</p>${f.tasfiye?'<p class="ftasrozet">Tasfiye kapsamında</p>':''}</section>
  <div class="fstat">${stat}</div>
  <div class="fgrid">${fonDonut(f)}<section class="fpan panel" id="fonalan"><h3>Pay fiyatı</h3><p class="note">Yükleniyor…</p></section></div>
  ${fonYigin(f)}
  <section class="fpan panel"><h3>${km?'Tüm varlık kalemleri':'Tüm hisseler'} · ${fonDon(f.donem)} sonu</h3>${bars}<p class="note">Ağırlık = ${km?'kalemin':'hissenin'} değeri ÷ fon toplam değeri. Kaynak: <a href="https://www.kap.org.tr/tr/Bildirim/${f.bildirim}" target="_blank" rel="noopener">KAP Portföy Dağılım Raporu</a>.</p></section>
  ${D?`<section class="fpan panel"><h3>${fonDon(D.onceki)} → ${fonDon(f.donem)} değişim</h3><div class="fgrid"><div><p><b>${km?'Yeni kalemler':'Portföye girenler'}</b><br>${lst(D.eklenen.map(x=>[x]))}</p><p><b>${km?'Çıkan kalemler':'Portföyden çıkanlar'}</b><br>${lst(D.cikan.map(x=>[x]))}</p></div><div><p><b>Ağırlığı en çok artanlar</b><br>${lst(D.artan,1)}</p><p><b>Ağırlığı en çok azalanlar</b><br>${lst(D.azalan,1)}</p></div></div></section>`:''}
  ${km?'':`<div class="fgrid"><section class="fpan panel"><h3>${fonDon(f.donem)} içinde alışlar</h3>${isl(f.alis)}</section><section class="fpan panel"><h3>${fonDon(f.donem)} içinde satışlar</h3>${isl(f.satis)}</section></div>`}
  <p class="note">${km?'Varlık dağılımı':'Hisse bazında içerik'} aylık açıklanır; ay içindeki değişimler bir sonraki raporda görünür. Yatırım tavsiyesi değildir.</p>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)});fonAlan(f.kod)}
(function(){if(document.getElementById('fonsekstil'))return;document.head.insertAdjacentHTML('beforeend',`<style id="fonsekstil">
.fsek{display:inline-flex;gap:2px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--fg) 6%,transparent);margin:4px 0 12px}
.fsek button{all:unset;cursor:pointer;font-size:14px;font-weight:600;padding:8px 14px;border-radius:9px;color:var(--muted)}.fsek button:hover{color:var(--fg)}
.fsek button[aria-selected="true"]{background:var(--panel);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.2)}.fsek button span{font-weight:500;font-size:12px;margin-left:4px;opacity:.7}
.ftas{margin-top:22px}.ftas h3{margin-bottom:6px}.ftasrozet{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:color-mix(in srgb,#e66767 18%,transparent);color:#e66767}</style>`)})();
/* fon sayfası grafikleri: portföy dağılımı (halka) ve pay fiyatı (çizgi + alan). Fiyat: /veri/fon/fiyat/<KOD>.json (TEFAS). Görünüm aylık dağılım grafiğiyle aynı dilde. */
const FONPAL=['#3987e5','#d95926','#199e70','#c98500','#d55181','#2f9a2f','#9085e9','#e66767','#86b6ef','#f0a07a'];
function fonDonut(f){
  const km=f.tur==='km',H=(f.h||[]).filter(h=>h[1]>0),top=H.slice(0,8),rest=H.slice(8).reduce((s,h)=>s+(h[1]||0),0),ana=km?(f.km_ag||0):(f.hisse_ag||0),dis=km?0:Math.max(0,100-ana);
  const S=top.map((h,i)=>[h[0],h[1],FONPAL[i],'h']);if(rest>0.005)S.push([km?'Diğer kalemler':'Diğer '+(H.length-8)+' hisse',rest,'','d']);if(dis>0.005)S.push(['Hisse dışı (nakit, repo vb.)',dis,'','x']);
  const T=Math.max(100,S.reduce((s,x)=>s+x[1],0)),R=78,C=2*Math.PI*R,gap=S.length>1?2.2:0;let off=0;
  const arcs=S.map(([k,v,c,tur],j)=>{const L=Math.max(0.6,C*v/T-gap),a=`<circle data-j="${j}" class="fdk-${tur}" r="${R}" cx="110" cy="110" fill="none"${c?` stroke="${c}"`:''} stroke-width="24" stroke-dasharray="${L.toFixed(2)} ${(C-L).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 110 110)"></circle>`;off+=C*v/T;return a}).join('');
  const leg=S.map(([k,v,c,tur],j)=>`<li data-j="${j}"><i class="fdk-${tur}"${c?` style="background:${c}"`:''}></i><span>${BY[k]?`<a href="/sirket/${k.toLowerCase()}/" data-go="${k}">${k}</a>`:/^(Diğer|Hisse dışı)/.test(k)?esc(k):`<b>${esc(k)}</b>`}</span><b>%${nf(v,1)}</b></li>`).join('');
  setTimeout(()=>{const el=document.getElementById('fondon');if(!el)return;const sv=el.querySelector('svg'),v=el.querySelector('.fdon-v'),l=el.querySelector('.fdon-l'),v0=v.textContent,l0=l.textContent;
    const odak=j=>{el.classList.toggle('fdodak',j>=0);el.querySelectorAll('[data-j]').forEach(x=>x.classList.toggle('on',+x.dataset.j===j));if(j>=0){v.textContent='%'+nf(S[j][1],1);l.textContent=S[j][0].length>18?S[j][0].slice(0,17)+'…':S[j][0]}else{v.textContent=v0;l.textContent=l0}};
    el.querySelectorAll('[data-j]').forEach(x=>{x.addEventListener('mouseenter',()=>odak(+x.dataset.j));x.addEventListener('mouseleave',()=>odak(-1))})},0);
  return `<section class="fpan panel" id="fondon"><h3>Portföy dağılımı · ${fonDon(f.donem)} sonu</h3><div class="fdon"><svg viewBox="0 0 220 220" role="img" aria-label="${f.kod} portföy dağılımı halka grafiği">${arcs}<text x="110" y="108" text-anchor="middle" class="fdon-v">%${nf(ana,1)}</text><text x="110" y="128" text-anchor="middle" class="fdon-l">${km?'kıymetli maden':'hisse senedi'}</text></svg><ul class="fleg">${leg}</ul></div></section>`}
function fonAlan(kod){const el=document.getElementById('fonalan');if(!el)return;
  fetch('/veri/fon/fiyat/'+kod+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{const el=document.getElementById('fonalan');if(!el)return;
    const T=(d&&d.f||[]).filter(x=>x[1]>0);if(T.length<5){el.innerHTML='<h3>Pay fiyatı</h3><p class="note">Fiyat verisi henüz yok.</p>';return}
    /* TEFAS'taki dönemler: Haftalık, Aylık, 3 Aylık, 6 Aylık, 1 Yıllık, 3 Yıllık, 5 Yıllık (son fiyat tarihinden geriye) */
    const DON=[['1H','1H','Haftalık',0,7],['1A','1A','Aylık',1],['3A','3A','3 aylık',3],['6A','6A','6 aylık',6],['1Y','1Y','1 yıllık',12],['3Y','3Y','3 yıllık',36],['5Y','5Y','5 yıllık',60]];
    const son=new Date(T.at(-1)[0]+'T00:00:00'),bas=([,,, ay,gun])=>{const t=new Date(son);if(gun)t.setDate(t.getDate()-gun);else t.setMonth(t.getMonth()-ay);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
    const ilk=T[0][0],eksik=x=>(new Date(ilk)-new Date(bas(x)))/864e5>7;window.__fonDon=window.__fonDon||'1Y';
    const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],lbl=s=>+s.slice(8)+' '+AY[+s.slice(5,7)-1]+' '+s.slice(2,4),lblK=(s,uz)=>uz?AY[+s.slice(5,7)-1]+' '+s.slice(2,4):+s.slice(8)+' '+AY[+s.slice(5,7)-1];
    const adim=(a,b,n)=>{const r=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(r))),m=r/p,s=(m<1.5?1:m<3?2:m<7?5:10)*p;return s};
    el.innerHTML=`<div class="fyb"><h3>Pay fiyatı <span class="fpd"></span></h3><div class="fyz" role="group" aria-label="Dönem">${DON.map(x=>`<button data-fd="${x[0]}"${eksik(x)&&x!==DON.find(eksik)?' disabled title="Bu dönem için fiyat geçmişi yok"':''}>${x[1]}</button>`).join('')}</div></div>
     <div class="fal2"><svg role="img"></svg><div class="fyt" hidden></div></div><p class="fynot"></p>`;
    const svg=el.querySelector('svg'),tt=el.querySelector('.fyt'),kut=el.querySelector('.fal2'),pd=el.querySelector('.fpd'),not=el.querySelector('.fynot');let S=null;
    const ciz=()=>{const D=DON.find(x=>x[0]===window.__fonDon)||DON[4],b0=bas(D),P0=T.filter(x=>x[0]>=b0),P=P0.length>=2?P0:T.slice(-2),kisa=eksik(D);
      const W=Math.max(300,Math.round(kut.clientWidth||640)),dar=W<560,H=dar?220:260,pr=12,pt=14,pb=28;
      const ys=P.map(x=>x[1]),mn=Math.min(...ys),mx=Math.max(...ys),st=adim(mn,mx,4)||mx*0.01,lo=Math.floor(mn/st)*st,hi=Math.ceil(mx/st)*st||mx*1.01;
      const dec=Math.max(0,Math.min(6,-Math.floor(Math.log10(st))+(st/Math.pow(10,Math.floor(Math.log10(st)))<1.5?0:0))),tick=[];for(let v=lo;v<=hi+st/2;v+=st)tick.push(+v.toFixed(8));
      const pl=Math.max(...tick.map(v=>nf(v,dec).length))*6.4+12;
      const X=i=>pl+(W-pl-pr)*i/(P.length-1),Y=v=>pt+(H-pt-pb)*(1-(v-lo)/((hi-lo)||1));
      const line=P.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(''),area=line+`L${X(P.length-1).toFixed(1)} ${H-pb}L${X(0).toFixed(1)} ${H-pb}Z`;
      const ch=100*(P.at(-1)[1]/P[0][1]-1),up=ch>=0,col=up?'var(--up,#2fae6b)':'var(--down,#e66767)';
      const gun=(new Date(P.at(-1)[0])-new Date(P[0][0]))/864e5,uz=gun>200,nx=dar?3:5,xi=[...new Set(Array.from({length:nx},(_,j)=>Math.round(j*(P.length-1)/(nx-1))))];
      const xt=xi.map((i,j)=>`<text x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="${j===0?'start':j===xi.length-1?'end':'middle'}" class="fy-x">${lblK(P[i][0],uz)}</text>`).join('');
      const gy=tick.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="fy-g${v===tick[0]?' fy-g0':''}"/><text x="${pl-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" class="fy-x">${nf(v,dec)}</text>`).join('');
      const iMx=ys.indexOf(mx),iMn=ys.indexOf(mn),isr=(i,v,ust)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.5" class="fp-m"/><text x="${(X(i)+(X(i)>W/2?-7:7)).toFixed(1)}" y="${(Y(v)+(ust?4:0)).toFixed(1)}" text-anchor="${X(i)>W/2?'end':'start'}" class="fp-mt">${ust?'en yüksek ':'en düşük '}${nf(v,4)}</text>`;
      svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);svg.setAttribute('aria-label',`${kod} pay fiyatı, ${D[2]}`);
      svg.innerHTML=`<defs><linearGradient id="falg2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${up?'#2fae6b':'#e66767'}" stop-opacity=".22"/><stop offset="1" stop-color="${up?'#2fae6b':'#e66767'}" stop-opacity="0"/></linearGradient></defs>${gy}<path d="${area}" fill="url(#falg2)"/><line x1="${pl}" x2="${W-pr}" y1="${Y(P[0][1]).toFixed(1)}" y2="${Y(P[0][1]).toFixed(1)}" class="fp-b"/><path d="${line}" fill="none" stroke="${col}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/>${P.length>8?isr(iMx,mx,true)+(iMn!==iMx?isr(iMn,mn,false):''):''}${xt}<line class="fy-c" x1="0" x2="0" y1="${pt}" y2="${H-pb}" visibility="hidden"/><circle class="fy-d" r="4" visibility="hidden" style="stroke:${col}"/><rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
      pd.innerHTML=`${D[2]} <b class="${up?'art':'az'}">${up?'+':'−'}%${nf(Math.abs(ch),2)}</b>`;
      not.textContent=`Günlük pay fiyatı, kaynak TEFAS. ${lbl(P[0][0])} – ${lbl(P.at(-1)[0])}${kisa?' (fonun fiyat geçmişi daha kısa)':''}. Kesikli çizgi dönem başı fiyatı.`;
      el.querySelectorAll('[data-fd]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fd===D[0])));S={P,X,Y,W,H,pl,col}};
    el.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{window.__fonDon=b.dataset.fd;ciz()});
    const mv=e=>{if(!S)return;const b=svg.getBoundingClientRect(),cx=((e.touches?e.touches[0].clientX:e.clientX)-b.left)*S.W/b.width;let i=Math.round((cx-S.pl)/(S.W-S.pl-12)*(S.P.length-1));i=Math.max(0,Math.min(S.P.length-1,i));
      const c=svg.querySelector('.fy-c'),dt=svg.querySelector('.fy-d'),x=S.X(i),y=S.Y(S.P[i][1]);c.setAttribute('x1',x);c.setAttribute('x2',x);c.setAttribute('visibility','visible');dt.setAttribute('cx',x);dt.setAttribute('cy',y);dt.setAttribute('visibility','visible');
      const fk=100*(S.P[i][1]/S.P[0][1]-1);tt.hidden=false;tt.innerHTML=`<div class="fyt-a">${lbl(S.P[i][0])}</div><div class="fyt-k"><span>Fiyat</span><b>${nf(S.P[i][1],6)}</b></div><div class="fyt-f ${fk>=0?'art':'az'}">${fk>=0?'+':'−'}%${nf(Math.abs(fk),2)} dönem başından</div>`;
      const px=x*b.width/S.W,py=y*b.height/S.H;tt.style.top=Math.max(0,Math.min(b.height-tt.offsetHeight,py-tt.offsetHeight-12))+'px';tt.style.left=(px>b.width/2?Math.max(0,px-tt.offsetWidth-14):px+14)+'px'};
    svg.addEventListener('pointermove',mv);svg.addEventListener('touchmove',mv,{passive:true});svg.addEventListener('pointerleave',()=>{svg.querySelector('.fy-c')?.setAttribute('visibility','hidden');svg.querySelector('.fy-d')?.setAttribute('visibility','hidden');tt.hidden=true});
    if(window.ResizeObserver){let gw=0;new ResizeObserver(()=>{const w=Math.round(kut.clientWidth);if(w&&w!==gw){gw=w;ciz()}}).observe(kut)}
    ciz()})}
(function(){if(document.getElementById('fongrafstil2'))return;document.head.insertAdjacentHTML('beforeend',`<style id="fongrafstil2">
#fonalan,#fondon{--fy-ink:var(--fg);--fy-mut:var(--muted);--fy-yuz:var(--panel)}
#fonalan .fyb{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;margin-bottom:10px}#fonalan .fyb h3{margin:0}
.fpd{font-weight:500;color:var(--fy-mut);font-size:13px;margin-left:6px}.fpd b{font-variant-numeric:tabular-nums}.fpd b.art,.fyt-f.art{color:#2fae6b}.fpd b.az,.fyt-f.az{color:#e66767}
#fonalan .fyz button[disabled]{opacity:.35;cursor:default}
.fal2{position:relative}.fal2 svg{display:block;width:100%;cursor:crosshair;touch-action:pan-y;user-select:none}
.fp-b{stroke:color-mix(in srgb,var(--fy-ink) 30%,transparent);stroke-dasharray:2 4;stroke-width:1}.fp-m{fill:var(--fy-yuz);stroke:color-mix(in srgb,var(--fy-ink) 55%,transparent);stroke-width:1.5}.fp-mt{font-size:10.5px;fill:var(--fy-mut);font-variant-numeric:tabular-nums}
.fdon{display:flex;gap:22px;align-items:center;flex-wrap:wrap}.fdon svg{width:200px;height:200px;flex:none}.fdon svg circle{transition:opacity .15s,stroke-width .15s}
.fdon-v{font:700 26px var(--f-display,inherit);fill:var(--fy-ink);font-variant-numeric:tabular-nums}.fdon-l{font:500 12px var(--f-body,inherit);fill:var(--fy-mut)}
circle.fdk-d{stroke:color-mix(in srgb,var(--fy-ink) 20%,var(--fy-yuz))}circle.fdk-x{stroke:color-mix(in srgb,var(--fy-ink) 8%,var(--fy-yuz))}
.fleg i.fdk-d{background:color-mix(in srgb,var(--fy-ink) 20%,var(--fy-yuz))}.fleg i.fdk-x{background:color-mix(in srgb,var(--fy-ink) 8%,var(--fy-yuz));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-ink) 20%,transparent)}
.fleg{list-style:none;margin:0;padding:0;flex:1;min-width:190px;font-size:13px}.fleg li{display:grid;grid-template-columns:8px 1fr auto;gap:10px;align-items:center;padding:5px 0;border-bottom:1px solid color-mix(in srgb,var(--fy-ink) 6%,transparent);transition:opacity .15s;cursor:default}.fleg li:last-child{border-bottom:0}
.fleg i{width:8px;height:8px;border-radius:50%}.fleg a{color:var(--fy-ink);font-weight:600;text-decoration:none}.fleg a:hover{text-decoration:underline}.fleg b{font-variant-numeric:tabular-nums;font-weight:600}.fleg span{color:var(--fy-mut)}
#fondon.fdodak svg circle{opacity:.25}#fondon.fdodak svg circle.on{opacity:1;stroke-width:28}#fondon.fdodak .fleg li{opacity:.4}#fondon.fdodak .fleg li.on{opacity:1}
@media(max-width:560px){.fdon{justify-content:center}.fdon svg{width:180px;height:180px}}</style>`)})();

/* aylara göre portföy dağılımı: yığılmış alan grafiği, 5 yıla kadar; tekerlekle yakınlaştırma, sürükleyerek kaydırma, üzerine gelinen hisse vurgulanır.
   Veri: /veri/fon/gecmis/<KOD>.json {ay:[YYYY-MM], h:{hisse:[% her ay]}, disi:[%]}. Görünen aralıkta ortalama ağırlığı en yüksek K hisse ayrı katman (K: 8–12). */
const FONRENK=['#3987e5','#d95926','#199e70','#c98500','#d55181','#2f9a2f','#9085e9','#e66767','#86b6ef','#f0a07a','#6fd3ab','#c2bbf5'];
function fonYigin(f){setTimeout(()=>fonYiginYukle(f.kod),0);return `<section class="fpan panel" id="fonyigin"><h3>Aylara göre portföy dağılımı</h3><p class="note">Yükleniyor…</p></section>`}
function fonYiginMono(P){/* monoton kübik eğri (Fritsch–Carlson): taşma yapmaz, katmanlar düzgün akar */
  const n=P.length;if(n<2)return '';const m=[],t=[];for(let k=0;k<n-1;k++)m.push((P[k+1][1]-P[k][1])/(P[k+1][0]-P[k][0]||1));
  t[0]=m[0];t[n-1]=m[n-2];for(let k=1;k<n-1;k++)t[k]=m[k-1]*m[k]<=0?0:(m[k-1]+m[k])/2;
  for(let k=0;k<n-1;k++){if(m[k]===0){t[k]=t[k+1]=0;continue}const a=t[k]/m[k],b=t[k+1]/m[k],s=a*a+b*b;if(s>9){const q=3/Math.sqrt(s);t[k]=q*a*m[k];t[k+1]=q*b*m[k]}}
  let d='';for(let k=0;k<n-1;k++){const dx=(P[k+1][0]-P[k][0])/3;d+=`C${(P[k][0]+dx).toFixed(1)} ${(P[k][1]+t[k]*dx).toFixed(1)} ${(P[k+1][0]-dx).toFixed(1)} ${(P[k+1][1]-t[k+1]*dx).toFixed(1)} ${P[k+1][0].toFixed(1)} ${P[k+1][1].toFixed(1)}`}return d}
function fonYiginYukle(kod){fetch('/veri/fon/gecmis/'+kod+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(G=>{const el=document.getElementById('fonyigin');if(!el)return;
  if(!G||!G.ay||G.ay.length<2){el.innerHTML=`<h3>Aylara göre portföy dağılımı</h3><p class="note">Bu grafik için en az iki aylık rapor gerekiyor.</p>`;return}
  const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],al=p=>AY[+p.slice(5)-1]+' '+p.slice(2,4);
  const O=G.ay.map(p=>+p.slice(0,4)*12+(+p.slice(5)-1)),n=O.length,K0=Object.keys(G.h);
  const ort=k=>G.h[k].reduce((s,v)=>s+v,0)/n,sira=[...K0].sort((a,b)=>ort(b)-ort(a)),renk={};sira.forEach((k,i)=>renk[k]=FONRENK[i%FONRENK.length]);
  let w0=Math.max(O[0],O[n-1]-11),w1=O[n-1];const enAz=2;
  el.innerHTML=`<div class="fyb"><h3>Aylara göre portföy dağılımı <span class="fyar"></span></h3><div class="fyz" role="group" aria-label="Dönem"><button data-z="12">1Y</button><button data-z="36">3Y</button><button data-z="60">5Y</button><button data-z="0">Tümü</button><span class="fyay"></span><button data-zz="0.6" aria-label="Yakınlaştır">+</button><button data-zz="1.6" aria-label="Uzaklaştır">−</button></div></div>
   <div class="fyig"><svg role="img" aria-label="${kod} aylara göre portföy dağılımı yığılmış alan grafiği"></svg><div class="fyt" hidden></div></div>
   <div class="fyleg"></div><p class="fynot">Her ay sonu Portföy Dağılım Raporu'ndan (${al(G.ay[0])} – ${al(G.ay[n-1])}, ${n} rapor). Tekerlekle yakınlaştırın, sürükleyerek kaydırın; katmanlar görünen dönemde ortalama ağırlığı en yüksek hisseler. %100 = fon toplam değeri.</p>`;
  const svg=el.querySelector('svg'),tt=el.querySelector('.fyt'),leg=el.querySelector('.fyleg'),ar=el.querySelector('.fyar'),kut=el.querySelector('.fyig');let son=null,W=640,H=300;
  const pl=46,pr=12,pt=12,pb=28;
  const sinirla=()=>{const tam=O[n-1]-O[0];let sp=Math.max(enAz,Math.min(tam,w1-w0));if(w1-w0!==sp){const c=(w0+w1)/2;w0=c-sp/2;w1=c+sp/2}if(w0<O[0]){w1+=O[0]-w0;w0=O[0]}if(w1>O[n-1]){w0-=w1-O[n-1];w1=O[n-1]}w0=Math.max(O[0],w0)};
  const ciz=()=>{sinirla();W=Math.max(300,Math.round(kut.clientWidth||640));const dar=W<560;H=dar?250:300;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);
    const X=o=>pl+(o-w0)/(w1-w0)*(W-pl-pr),Y=v=>pt+(H-pt-pb)*(1-v/100);
    const gor=O.map((o,i)=>i).filter(i=>O[i]>=w0-1e-9&&O[i]<=w1+1e-9),ic=[Math.max(0,gor[0]-1),Math.min(n-1,gor.at(-1)+1)],idx=[];for(let i=ic[0];i<=ic[1];i++)idx.push(i);
    const K=Math.max(8,Math.min(12,Math.round(6+gor.length/8))),om=k=>gor.reduce((s,i)=>s+G.h[k][i],0)/gor.length;
    const ust=K0.map(k=>[k,om(k)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,K).map(x=>x[0]);
    const diger=G.ay.map((_,i)=>K0.reduce((s,k)=>s+(ust.includes(k)?0:G.h[k][i]),0));
    const kul=new Set(),rk=ust.map(k=>{let c=renk[k];if(kul.has(c))c=FONRENK.find(x=>!kul.has(x))||c;kul.add(c);return c});
    const L=[...ust.map((k,j)=>[k,G.h[k],rk[j],'h']),[G.tur==='km'?'Diğer kalemler':'Diğer hisseler',diger,'','d'],...(G.disi.some(v=>v>0)?[['Hisse dışı',G.disi,'','x']]:[])];
    const tot=G.ay.map((_,i)=>Math.max(100,L.reduce((s,l)=>s+(l[1][i]||0),0)));let alt=G.ay.map(()=>0);
    const B=[];const kat=L.map(([k,v,c,tur],j)=>{const u=alt.map((a,i)=>a+100*(v[i]||0)/tot[i]);B.push([alt,u]);
      const ust_=idx.map(i=>[X(O[i]),Y(u[i])]),alt_=[...idx].reverse().map(i=>[X(O[i]),Y(alt[i])]);
      const d='M'+ust_[0][0].toFixed(1)+' '+ust_[0][1].toFixed(1)+fonYiginMono(ust_)+'L'+alt_[0][0].toFixed(1)+' '+alt_[0][1].toFixed(1)+fonYiginMono(alt_)+'Z';alt=u;
      return `<path data-j="${j}" class="fyk-${tur}" d="${d}"${c?` fill="${c}"`:''}></path>`}).join('');
    const gy=[0,25,50,75,100].map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="fy-g${v===0?' fy-g0':''}"/><text x="${pl-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" class="fy-x">%${v}</text>`).join('');
    const ad=Math.max(1,Math.ceil(gor.length/(dar?4:7)));let xt='';gor.forEach((i,j)=>{if(j%ad&&j!==gor.length-1)return;if(j!==gor.length-1&&gor.length-1-j<ad&&j!==0)return;const x=X(O[i]);xt+=`<text x="${x.toFixed(1)}" y="${H-8}" text-anchor="${x<pl+24?'start':x>W-pr-24?'end':'middle'}" class="fy-x">${al(G.ay[i])}</text>`});
    svg.innerHTML=`<defs><clipPath id="fyk"><rect x="${pl}" y="${pt-1}" width="${W-pl-pr}" height="${H-pt-pb+2}"/></clipPath></defs>${gy}<g clip-path="url(#fyk)" class="fy-k">${kat}</g>${xt}<line class="fy-c" x1="0" x2="0" y1="${pt}" y2="${H-pb}" visibility="hidden"/><g class="fy-n"></g><rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    ar.textContent=al(G.ay[gor[0]])+' – '+al(G.ay[gor.at(-1)]);el.querySelector('.fyay').textContent=gor.length+' ay';
    const ren=(c,tur)=>tur==='h'?`background:${c}`:'';
    leg.innerHTML=L.map(([k,v,c,tur],j)=>`<span data-j="${j}"><i class="fyk-${tur}" style="${ren(c,tur)}"></i>${BY[k]?`<a href="/sirket/${k.toLowerCase()}/" data-go="${k}">${k}</a>`:esc(k)}</span>`).join('');
    leg.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)});
    leg.querySelectorAll('span[data-j]').forEach(s=>{s.onmouseenter=()=>odak(+s.dataset.j);s.onmouseleave=()=>odak(-1)});son={X,Y,L,gor,B};
    el.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.z?Math.round(w1-w0)+1===+b.dataset.z:w0<=O[0]&&w1>=O[n-1])))};
  const odak=j=>{svg.classList.toggle('fyodak',j>=0);svg.querySelectorAll('path[data-j]').forEach(p=>{const o=+p.dataset.j===j;p.classList.toggle('on',o);if(o)p.parentNode.appendChild(p)});leg.classList.toggle('fyodak',j>=0);leg.querySelectorAll('span[data-j]').forEach(s=>s.classList.toggle('on',+s.dataset.j===j))};
  let raf=0;const yeniden=()=>{if(raf)return;if(document.hidden){ciz();return}raf=requestAnimationFrame(()=>{raf=0;ciz()})};
  const oX=e=>{const b=svg.getBoundingClientRect();return w0+(svgVX(svg,e.clientX,W)-pl)/(W-pl-pr)*(w1-w0)};
  const yakin=(f,c)=>{c=c??(w0+w1)/2;const a=c-(c-w0)*f,b=c+(w1-c)*f;w0=a;w1=b;yeniden()};
  svg.addEventListener('wheel',e=>{e.preventDefault();yakin(Math.exp(e.deltaY*0.0015),oX(e))},{passive:false});
  let sur=null;svg.addEventListener('pointerdown',e=>{sur={x:e.clientX,a:w0,b:w1};svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointerup',()=>sur=null);svg.addEventListener('pointercancel',()=>sur=null);
  const nokta=svg=>svg.querySelector('.fy-n');
  svg.addEventListener('pointermove',e=>{const bb=svg.getBoundingClientRect();
    if(sur){const d=(e.clientX-sur.x)*W/bb.width/(W-pl-pr)*(sur.b-sur.a);w0=sur.a-d;w1=sur.b-d;tt.hidden=true;yeniden();return}
    if(!son)return;const o=oX(e);let i=son.gor.reduce((m,j)=>Math.abs(O[j]-o)<Math.abs(O[m]-o)?j:m,son.gor[0]);const x=son.X(O[i]);
    const c=svg.querySelector('.fy-c');c.setAttribute('x1',x);c.setAttribute('x2',x);c.setAttribute('visibility','visible');
    const py=(e.clientY-bb.top)*H/bb.height,yv=(1-(py-pt)/(H-pt-pb))*100,j=son.B.findIndex(([lo,up])=>yv>=lo[i]&&yv<up[i]);odak(j);
    const g=nokta(svg);g.innerHTML=j>=0?`<circle cx="${x}" cy="${son.Y(son.B[j][1][i])}" r="4" class="fy-d"/>`:'';
    const sw=(cc,tur)=>`<i class="fyk-${tur}" style="${tur==='h'?'background:'+cc:''}"></i>`;
    tt.hidden=false;if(j>=0){const [k,v,cc,tur]=son.L[j],dg=v[i]||0,on=i>0?v[i-1]||0:null,fk=on!=null?dg-on:null;
      tt.innerHTML=`<div class="fyt-a">${al(G.ay[i])}</div><div class="fyt-k">${sw(cc,tur)}<span>${esc(k)}</span><b>%${nf(dg,1)}</b></div>`+(fk!=null?`<div class="fyt-f ${fk>0.05?'art':fk<-0.05?'az':''}">${fk>=0?'+':'−'}${nf(Math.abs(fk),1)} puan · önceki ay %${nf(on,1)}</div>`:'')}
    else tt.innerHTML=`<div class="fyt-a">${al(G.ay[i])}</div>`+son.L.map(([k,v,cc,tur])=>`<div class="fyt-s">${sw(cc,tur)}<span>${esc(k)}</span><b>%${nf(v[i]||0,1)}</b></div>`).reverse().join('');
    const px=x*bb.width/W,ust=Math.max(0,Math.min(bb.height-tt.offsetHeight,py*bb.height/H-tt.offsetHeight/2));tt.style.top=ust+'px';tt.style.left=(px>bb.width/2?Math.max(0,px-tt.offsetWidth-14):px+14)+'px'});
  svg.addEventListener('pointerleave',()=>{tt.hidden=true;odak(-1);nokta(svg).innerHTML='';const c=svg.querySelector('.fy-c');if(c)c.setAttribute('visibility','hidden')});
  el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(z){w1=O[n-1];w0=w1-(z-1)}else{w0=O[0];w1=O[n-1]}ciz()});
  el.querySelectorAll('[data-zz]').forEach(b=>b.onclick=()=>yakin(+b.dataset.zz));
  if(window.ResizeObserver){let gw=0;new ResizeObserver(()=>{const w=Math.round(kut.clientWidth);if(w&&w!==gw){gw=w;yeniden()}}).observe(kut)}
  ciz()})}
(function(){if(document.getElementById('fonyiginstil'))return;document.head.insertAdjacentHTML('beforeend',`<style id="fonyiginstil">
#fonyigin{--fy-ink:var(--fg);--fy-mut:var(--muted);--fy-yuz:var(--panel)}
#fonyigin .fyb{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;margin-bottom:10px}
#fonyigin .fyb h3{margin:0}.fyar{font-weight:500;color:var(--fy-mut);font-size:13px;margin-left:6px;font-variant-numeric:tabular-nums}
.fyz{display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:10px;background:color-mix(in srgb,var(--fy-ink) 6%,transparent)}
.fyz button{all:unset;cursor:pointer;font-size:12px;font-weight:600;line-height:1;padding:6px 10px;border-radius:7px;color:var(--fy-mut);transition:background .15s,color .15s}
.fyz button:hover{color:var(--fy-ink)}.fyz button[aria-pressed="true"]{background:var(--fy-yuz);color:var(--fy-ink);box-shadow:0 1px 2px rgba(0,0,0,.25)}
.fyz button:focus-visible{outline:2px solid #3987e5;outline-offset:1px}.fyay{font-size:11px;color:var(--fy-mut);padding:0 8px;border-left:1px solid color-mix(in srgb,var(--fy-ink) 12%,transparent);margin-left:4px;font-variant-numeric:tabular-nums}
.fyig{position:relative}.fyig svg{display:block;width:100%;cursor:crosshair;touch-action:pan-y;user-select:none}.fyig svg:active{cursor:grabbing}
.fy-g{stroke:color-mix(in srgb,var(--fy-ink) 8%,transparent);stroke-width:1}.fy-g0{stroke:color-mix(in srgb,var(--fy-ink) 22%,transparent)}
.fy-x{font-size:11px;fill:var(--fy-mut);font-variant-numeric:tabular-nums}
.fy-k path{stroke:var(--fy-yuz);stroke-width:1.5;stroke-linejoin:round;transition:opacity .15s}
path.fyk-d{fill:color-mix(in srgb,var(--fy-ink) 20%,var(--fy-yuz))}path.fyk-x{fill:color-mix(in srgb,var(--fy-ink) 8%,var(--fy-yuz))}
.fyleg i.fyk-d,.fyt i.fyk-d{background:color-mix(in srgb,var(--fy-ink) 20%,var(--fy-yuz))}.fyleg i.fyk-x,.fyt i.fyk-x{background:color-mix(in srgb,var(--fy-ink) 8%,var(--fy-yuz));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-ink) 20%,transparent)}
.fyig svg.fyodak .fy-k path{opacity:.18}.fyig svg.fyodak .fy-k path.on{opacity:1}
.fy-c{stroke:color-mix(in srgb,var(--fy-ink) 45%,transparent);stroke-width:1}.fy-d{fill:var(--fy-yuz);stroke:var(--fy-ink);stroke-width:2}
.fyt{position:absolute;top:0;pointer-events:none;min-width:150px;max-width:240px;padding:8px 10px;border-radius:10px;font-size:12px;line-height:1.45;background:color-mix(in srgb,var(--fy-yuz) 92%,transparent);backdrop-filter:blur(6px);border:1px solid color-mix(in srgb,var(--fy-ink) 12%,transparent);box-shadow:0 8px 24px rgba(0,0,0,.28);color:var(--fy-ink)}
.fyt-a{font-size:11px;color:var(--fy-mut);margin-bottom:4px;font-weight:600;letter-spacing:.02em}
.fyt-k,.fyt-s{display:flex;align-items:center;gap:6px}.fyt-k span,.fyt-s span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fyt-k b,.fyt-s b{font-variant-numeric:tabular-nums}
.fyt-k{font-size:14px;font-weight:600}.fyt-f{font-size:11px;color:var(--fy-mut);margin-top:2px;font-variant-numeric:tabular-nums}.fyt-f.art{color:#2fae6b}.fyt-f.az{color:#e66767}
.fyt i,.fyleg i{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none}
.fyleg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;margin-top:12px;color:var(--fy-mut)}.fyleg span{display:inline-flex;align-items:center;gap:6px;transition:opacity .15s;cursor:default}
.fyleg a{color:var(--fy-ink);font-weight:600;text-decoration:none}.fyleg a:hover{text-decoration:underline}.fyleg.fyodak span{opacity:.35}.fyleg.fyodak span.on{opacity:1}
.fynot{font-size:11px;color:var(--fy-mut);margin:10px 0 0;line-height:1.5}
@media(max-width:560px){.fyt{font-size:11px;min-width:120px}.fyz button{padding:6px 8px}}</style>`)})();
function fonKutu(t){if(!FONV){fonYukle();return}const L=FONV.hisse?.[t];if(!L||!L.length||!app)return;
  const el=document.createElement('section');el.className='panel fpan fonkutu';
  el.innerHTML=`<h3>Bu hisseyi tutan fonlar</h3><p class="note" style="margin-top:0">${L.length} hisse senedi yoğun fonun portföyünde. Ağırlık: fondaki payı, son aylık rapor.</p>`+L.slice(0,15).map(r=>{const f=FONBY(r[0]);return `<div class="fbar"><a href="/fon/${r[0].toLowerCase()}/" data-go="FON-${r[0]}">${r[0]}</a><span class="note" style="margin:0">${esc(fonAd(f?.ad||''))}</span><span class="p">%${nf(r[1],2)}</span></div>`}).join('')+(L.length>15?`<p class="note">+${L.length-15} fon daha</p>`:'');
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)});
  app.appendChild(el)}

/* ---------- BES fonlarım (özel; yalnız şifreli panelde, 17 Kas 2026) ----------
   Veri: DATA.bes (bekci/araclar/bes/bes_isle.py; TEFAS fiyat/büyüklük/getiri + KAP aylık Portföy Dağılım Raporu). Açık sitede yayin.py DATA.bes'i siler. */
const BESOK=()=>!PUB&&!!(DATA.bes&&DATA.bes.fonlar&&DATA.bes.fonlar.length);
const BESPAL=['#3987e5','#d95926','#199e70','#c98500','#d55181','#2f9a2f','#9085e9','#e66767','#86b6ef','#f0a07a','#7a8aa0'];
const BESAR=[['1A',31],['3A',92],['6A',183],['YB',0],['1Y',366],['3Y',1096],['Tümü',99999]];
function besAralik(F,ar){const son=F[F.length-1][0];let bas;if(ar==='YB')bas=son.slice(0,4)+'-01-01';else{const g=(BESAR.find(x=>x[0]===ar)||[0,99999])[1];const d=new Date(son);d.setDate(d.getDate()-g);bas=d.toISOString().slice(0,10)}return F.filter(x=>x[0]>=bas)}
const besTL=v=>v==null?'—':v>=1e9?nf(v/1e9,1)+' mr TL':v>=1e6?nf(v/1e6,0)+' mn TL':nf(v,0)+' TL';
const besP=v=>v==null?'—':`<span class="${v>=0?'up':'down'}">${v>=0?'+':'−'}%${nf(Math.abs(v),1)}</span>`;
const besTar=t=>{const[y,m,d]=t.split('-');return `${+d} ${['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'][+m-1]} ${y}`};
const besAy=t=>{const[y,m]=t.split('-');return `${['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][+m-1]} ${y}`};
/* çizgi grafik: seriler [{ad,renk,F:[[tarih,değer]]}], norm=1 ise her seri ilk değerine göre 100 */
function besCizgi(id,S,o){o=o||{};const W=900,Hh=o.h||280,L=58,R=16,T=14,B=28;const tum=[...new Set(S.flatMap(s=>s.F.map(x=>x[0])))].sort();if(tum.length<2)return `<p class="note">Bu aralıkta veri yok.</p>`;
  const ix=Object.fromEntries(tum.map((t,i)=>[t,i])),X=i=>L+(W-L-R)*i/(tum.length-1);
  const V=S.map(s=>{const b=s.F[0]?.[1];return s.F.map(x=>[x[0],o.norm?x[1]/b*100:x[1]])});const all=V.flat().map(x=>x[1]);let mn=Math.min(...all),mx=Math.max(...all);if(mx===mn){mx+=1;mn-=1}const pad=(mx-mn)*0.06;mn-=pad;mx+=pad;const Y=v=>T+(Hh-T-B)*(1-(v-mn)/(mx-mn));
  let g='';for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/><text x="${L-6}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--muted)">${o.norm?nf(v,0):nf(v,v<1?4:2)}</text>`}
  const nt=Math.min(6,tum.length);for(let k=0;k<nt;k++){const i=Math.round((tum.length-1)*k/(nt-1));g+=`<text x="${X(i).toFixed(1)}" y="${Hh-8}" text-anchor="${k===0?'start':k===nt-1?'end':'middle'}" font-size="11" fill="var(--muted)">${besTar(tum[i])}</text>`}
  const yol=V.map((v,j)=>{const d=v.map((x,k)=>(k?'L':'M')+X(ix[x[0]]).toFixed(1)+' '+Y(x[1]).toFixed(1)).join('');const alan=o.alan&&S.length===1?`<path d="${d}L${X(ix[v[v.length-1][0]]).toFixed(1)} ${Hh-B}L${X(ix[v[0][0]]).toFixed(1)} ${Hh-B}Z" fill="${S[j].renk}" opacity=".12"/>`:'';return alan+`<path d="${d}" fill="none" stroke="${S[j].renk}" stroke-width="2"/>`}).join('');
  setTimeout(()=>{const el=document.getElementById(id);if(!el)return;const sv=el.querySelector('svg'),tip=el.querySelector('.bestip'),ln=el.querySelector('.besln');if(!sv)return;
    sv.onmousemove=e=>{const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,i=Math.max(0,Math.min(tum.length-1,Math.round((x-L)/(W-L-R)*(tum.length-1)))),t=tum[i];
      ln.setAttribute('x1',X(i));ln.setAttribute('x2',X(i));ln.style.display='';
      tip.innerHTML=`<b>${besTar(t)}</b>`+S.map((s,j)=>{const p=V[j].find(z=>z[0]===t);return p?`<div><i style="background:${s.renk}"></i>${esc(s.ad)} <b>${o.norm?nf(p[1]-100,1)+'%':nf(p[1],p[1]<1?6:4)}</b></div>`:''}).join('');tip.style.display='block';
      const px=(X(i)/W)*r.width;tip.style.left=(px>r.width*0.6?px-tip.offsetWidth-12:px+12)+'px'};
    sv.onmouseleave=()=>{tip.style.display='none';ln.style.display='none'}},0);
  return `<div class="besgr"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.etiket||'Fiyat grafiği')}">${g}${yol}<line class="besln" y1="${T}" y2="${Hh-B}" stroke="var(--muted)" stroke-dasharray="3 3" style="display:none"/></svg><div class="bestip"></div></div>`}
function besHalka(K){const T=K.reduce((s,x)=>s+x[1],0)||1,R=70,C=2*Math.PI*R;let off=0;
  const a=K.map((x,i)=>{const Lg=Math.max(0.5,C*x[1]/T-1.5),s=`<circle r="${R}" cx="100" cy="100" fill="none" stroke="${BESPAL[i%BESPAL.length]}" stroke-width="26" stroke-dasharray="${Lg.toFixed(2)} ${(C-Lg).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 100 100)"><title>${esc(x[0])} %${nf(x[1],1)}</title></circle>`;off+=C*x[1]/T;return s}).join('');
  return `<div class="beshalka"><svg viewBox="0 0 200 200" role="img" aria-label="Varlık dağılımı">${a}</svg><div>${K.map((x,i)=>`<div class="besleg"><i style="background:${BESPAL[i%BESPAL.length]}"></i><span>${esc(x[0])}</span><b>%${nf(x[1],1)}</b></div>`).join('')}</div></div>`}
function besYigin(G){if(!G||G.length<2)return '';const ad=[...new Set(G.flatMap(g=>g.s.map(x=>x[0])))];const W=900,Hh=220,L=40,B=26,bw=(W-L-10)/G.length;
  let s='';G.forEach((g,i)=>{let y=Hh-B;ad.forEach((a,j)=>{const v=(g.s.find(x=>x[0]===a)||[0,0])[1],h=(Hh-B-10)*v/100;y-=h;if(h>0)s+=`<rect x="${(L+i*bw+2).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-4).toFixed(1)}" height="${h.toFixed(1)}" fill="${BESPAL[j%BESPAL.length]}"><title>${besAy(g.d)} · ${esc(a)} %${nf(v,1)}</title></rect>`});
    if(G.length<=14||i%2===0)s+=`<text x="${(L+i*bw+bw/2).toFixed(1)}" y="${Hh-8}" text-anchor="middle" font-size="10" fill="var(--muted)">${g.d.slice(2).replace('-','/')}</text>`});
  for(let k=0;k<=4;k++){const y=10+(Hh-B-10)*(1-k/4);s+=`<text x="${L-6}" y="${y+4}" text-anchor="end" font-size="10" fill="var(--muted)">%${k*25}</text>`}
  return `<section class="fpan panel"><h3>Varlık dağılımı · aylık</h3><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Aylık varlık dağılımı">${s}</svg><div class="besleg2">${ad.map((a,j)=>`<span><i style="background:${BESPAL[j%BESPAL.length]}"></i>${esc(a)}</span>`).join('')}</div><p class="note">TEFAS varlık dağılımı; her ayın son kaydı. Geçmiş, Kasım 2026'dan itibaren alınan kayıtlarla birikir.</p></section>`}
function besKap(f){const K=f.kap||[];if(!K.length)return `<section class="fpan panel"><h3>Hisseler</h3><p class="note">Bu fonun KAP raporlarında hisse bazında portföy tablosu bulunamadı.</p></section>`;
  const k=K.find(x=>x.d===state.besKapD)||K[K.length-1];
  const lst=(L,yurt)=>{if(!L.length)return '<p class="note">Yok.</p>';const mx=Math.max(...L.map(x=>x[1]),1);return L.slice(0,state.besKapTum?999:20).map(x=>`<div class="fbar besbar2"><b>${yurt&&BY[x[0]]?`<a href="#${x[0].toLowerCase()}" data-go="${x[0]}">${x[0]}</a>`:esc(x[0])}</b><span class="t"><i style="width:${(100*x[1]/mx).toFixed(1)}%"></i></span><span class="p">%${nf(x[1],2)}</span></div>`).join('')};
  const top=(L)=>nf(L.reduce((s,x)=>s+x[1],0),1);const cok=k.yi.length>20||k.yd.length>20;
  return `<section class="fpan panel" id="beskap"><h3>Hisseler · ${besAy(k.d)} sonu</h3><div class="fsek" role="tablist">${K.map(x=>`<button role="tab" data-beskd="${x.d}" aria-selected="${x.d===k.d}">${x.d.slice(0,4)}/${x.d.slice(5)==='06'?'6':'12'}</button>`).join('')}</div>
  <div class="fgrid"><div><p><b>Yurt içi hisseler</b> · ${k.yi.length} hisse · toplam %${top(k.yi)}</p>${lst(k.yi,1)}</div><div><p><b>Yabancı menkul kıymetler</b> · ${k.yd.length} kalem · toplam %${top(k.yd)}</p>${lst(k.yd,0)}</div></div>
  ${cok?`<p><button class="besdaha" data-bestum="1">${state.besKapTum?'İlk 20\'yi göster':'Tümünü göster'}</button></p>`:''}
  <p class="note">Oran = fon toplam değerine (raporun ait olduğu gün). Kaynak: fonun KAP'ta yayımladığı 6 aylık / yıllık rapor ekindeki portföy değeri tablosu (<a href="https://www.kap.org.tr/tr/Bildirim/${k.b}" target="_blank" rel="noopener">bildirim</a>). Emeklilik fonları hisse bazında dağılımı yalnız bu raporlarda, yılda iki kez açıklıyor; aradaki alım satımlar görünmez. Yabancı kalemlerde hisse dışında borsa yatırım fonu da olabilir.</p></section>`}
function renderBes(){document.documentElement.style.setProperty('--co','var(--accent)');
  if(!BESOK()){app.innerHTML='<section class="home-hero"><h1>BES fonlarım</h1><p>Veri henüz yok.</p></section>';return}
  const B=DATA.bes,FL=B.fonlar,sel=FL.find(f=>f.kod===state.besSel)||FL[0];state.besSel=sel.kod;const ar=state.besAr||'1Y',arK=state.besArK||'1Y';
  const son=f=>f.f[f.f.length-1],gun=f=>{const n=f.f.length;return n>1?(f.f[n-1][1]/f.f[n-2][1]-1)*100:null};
  const row=f=>`<tr class="${f.kod===sel.kod?'sec':''}" data-bes="${f.kod}"><td style="text-align:left"><b>${f.kod}</b><div class="note" style="margin:0">${esc(f.kisa||'')}</div></td><td>${nf(son(f)[1],6)}</td><td>${gun(f)==null?'—':`<span class="${gun(f)>=0?'up':'down'}">${gun(f)>=0?'+':'−'}%${nf(Math.abs(gun(f)),2)}</span>`}</td><td>${besP(f.g?.['1a'])}</td><td>${besP(f.g?.['3a'])}</td><td>${besP(f.g?.yb)}</td><td>${besP(f.g?.['1y'])}</td><td>${besP(f.g?.['3y'])}</td><td>${besTL(f.buyukluk)}</td><td>${f.yatirimci!=null?nf(f.yatirimci,0):'—'}</td><td>${f.risk||'—'}</td></tr>`;
  const arB=(k,cur)=>`<div class="fsek" role="tablist">${BESAR.map(([a])=>`<button role="tab" data-${k}="${a}" aria-selected="${a===cur}">${a}</button>`).join('')}</div>`;
  const kars=FL.map((f,i)=>({ad:f.kod,renk:BESPAL[i],F:besAralik(f.f,arK)}));
  const D=sel.dag,O=sel.dagO,dagH=D?besHalka(D.s):`<p class="note">Varlık dağılımı henüz alınmadı (her gün TEFAS'tan çekilir).</p>`;
  const kal=D?(()=>{const mx=Math.max(...D.s.map(x=>x[1]),1),onc=O?Object.fromEntries(O.s):null;return D.s.map(x=>{const d=onc?x[1]-(onc[x[0]]||0):null;return `<div class="fbar besbar"><b>${esc(x[0])}</b><span class="t"><i style="width:${(100*x[1]/mx).toFixed(1)}%"></i></span><span class="p">%${nf(x[1],2)}${d!=null&&Math.abs(d)>=0.05?` <span class="${d>=0?'up':'down'}" style="font-size:11px">${d>=0?'+':'−'}${nf(Math.abs(d),1)}</span>`:''}</span></div>`}).join('')+(O?`<p class="note">Küçük rakam: ${besTar(O.d)} tarihine göre puan değişimi.</p>`:'')})():'';
  const P=sel.profil||{};
  app.innerHTML=`<section class="home-hero"><div class="eyebrow">Özel · yalnız panelde görünür</div><h1>BES fonlarım</h1><p>Emeklilik fonlarının fiyatı, getirisi, büyüklüğü ve varlık dağılımı. Kaynak: TEFAS. Fiyat, getiri, büyüklük ve yatırımcı sayısı her iş günü kendiliğinden güncellenir; varlık dağılımı TEFAS fon sayfasından ayrıca alınır (tarihi bölüm başlığında). Son güncelleme ${esc((B.guncel||'').slice(0,16).replace('T',' '))} UTC.</p></section>
  <section class="fpan panel"><div class="tblwrap"><table class="bestbl"><thead><tr><th style="text-align:left">Fon</th><th>Fiyat</th><th>Gün</th><th>1 ay</th><th>3 ay</th><th>Yılbaşı</th><th>1 yıl</th><th>3 yıl</th><th>Büyüklük</th><th>Yatırımcı</th><th>Risk</th></tr></thead><tbody>${FL.map(row).join('')}</tbody></table></div><p class="note">Satıra tıklayınca aşağıda o fonun ayrıntısı açılır. Getiriler TEFAS'ın dönem getirileri.</p></section>
  <section class="fpan panel" id="beskars"><h3>Getiri karşılaştırması</h3>${arB('besark',arK)}<div class="besleg2" style="margin:0 0 6px">${FL.map((f,i)=>`<span><i style="background:${BESPAL[i]}"></i><b>${f.kod}</b> ${(()=>{const F=besAralik(f.f,arK);return F.length>1?besP((F[F.length-1][1]/F[0][1]-1)*100):''})()}</span>`).join('')}</div>${besCizgi('beskars',kars,{norm:1,etiket:'Getiri karşılaştırması'})}<p class="note">Her fon seçilen aralığın ilk gününde 100 kabul edildi; ipucunda dönem başından bu yana değişim.</p></section>
  <div class="fsek" role="tablist" style="margin-top:8px">${FL.map(f=>`<button role="tab" data-besf="${f.kod}" aria-selected="${f.kod===sel.kod}">${f.kod}</button>`).join('')}</div>
  <section class="home-hero" style="padding-top:4px"><div class="eyebrow">${esc(sel.kurucu||'')} · ${esc(sel.tur||'')}</div><h2 style="margin:4px 0">${sel.kod}</h2><p>${esc(sel.ad||'')}</p></section>
  <div class="fstat"><div><span>Son fiyat · ${besTar(son(sel)[0])}</span><b>${nf(son(sel)[1],6)}</b></div><div><span>Fon büyüklüğü</span><b>${besTL(sel.buyukluk)}</b></div><div><span>Yatırımcı</span><b>${sel.yatirimci!=null?nf(sel.yatirimci,0):'—'}</b></div><div><span>Kategori sırası</span><b>${sel.derece?sel.derece+' / '+sel.kfs:'—'}</b></div><div><span>Risk değeri</span><b>${sel.risk||'—'} / 7</b></div><div><span>1 yıl · 3 yıl</span><b style="font-size:17px">${besP(sel.g?.['1y'])} · ${besP(sel.g?.['3y'])}</b></div></div>
  <section class="fpan panel" id="besfiyat"><h3>Pay fiyatı</h3>${arB('besar',ar)}${besCizgi('besfiyat',[{ad:sel.kod,renk:BESPAL[FL.indexOf(sel)],F:besAralik(sel.f,ar)}],{alan:1,etiket:sel.kod+' pay fiyatı'})}<p class="note">Seçili aralıkta değişim: ${(()=>{const F=besAralik(sel.f,ar);return F.length>1?besP((F[F.length-1][1]/F[0][1]-1)*100):'—'})()}</p></section>
  <div class="fgrid"><section class="fpan panel"><h3>Varlık dağılımı${D?' · '+besTar(D.d):''}</h3>${dagH}${D?`<p class="note">Kaynak: TEFAS fon sayfası, Fon Varlık Dağılımı (portföy değerine oran).</p>`:''}</section>
  <section class="fpan panel"><h3>Varlık türleri${D?' · '+besTar(D.d):''}</h3>${kal||'<p class="note">—</p>'}</section></div>
  ${besYigin(sel.dagG)}
  ${besKap(sel)}
  <section class="fpan panel"><h3>Fon bilgileri</h3><div class="besinfo"><div><span>ISIN</span><b>${esc(P.isinKodu||'—')}</b></div><div><span>İşlem saatleri</span><b>${esc((P.basIsSaat||'')+'–'+(P.sonIsSaat||''))}</b></div><div><span>Alış / satış valörü</span><b>${P.fonSatisValor??'—'} / ${P.fonGeriAlisValor??'—'} gün</b></div><div><span>Faiz içeriği</span><b>${esc(P.faizIcerigi||'—')}</b></div><div><span>Pazar payı</span><b>${sel.pazar!=null?'%'+nf(sel.pazar,2):'—'}</b></div><div><span>KAP</span><b>${P.kapLink?`<a href="${esc(P.kapLink)}" target="_blank" rel="noopener">Fon sayfası ↗</a>`:'—'}</b></div></div></section>
  <p class="note">Bu sayfa yalnız yönetim panelinde görünür; açık sitede yoktur. Yatırım tavsiyesi değildir.</p>`;
  const set=(k,v)=>{state[k]=v;renderBes()};
  app.querySelectorAll('[data-bes]').forEach(t=>t.onclick=()=>{set('besSel',t.dataset.bes);document.querySelector('[data-besf]')?.scrollIntoView({behavior:'smooth'})});
  app.querySelectorAll('[data-besf]').forEach(b=>b.onclick=()=>set('besSel',b.dataset.besf));
  app.querySelectorAll('[data-besar]').forEach(b=>b.onclick=()=>set('besAr',b.dataset.besar));
  app.querySelectorAll('[data-besark]').forEach(b=>b.onclick=()=>set('besArK',b.dataset.besark));
  app.querySelectorAll('[data-beskd]').forEach(b=>b.onclick=()=>set('besKapD',b.dataset.beskd));
  app.querySelectorAll('[data-bestum]').forEach(b=>b.onclick=()=>set('besKapTum',!state.besKapTum));
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go)})}
(function(){if(document.getElementById('besstil'))return;document.head.insertAdjacentHTML('beforeend',`<style id="besstil">
.besgr{position:relative}.besgr svg{width:100%;height:auto;display:block}.bestip{position:absolute;top:8px;display:none;pointer-events:none;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:12px;min-width:150px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.bestip div{display:flex;gap:6px;align-items:center}.bestip i,.besleg i,.besleg2 i{display:inline-block;width:10px;height:10px;border-radius:3px}
.beshalka{display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:center}.beshalka svg{width:200px;height:200px}.besleg{display:grid;grid-template-columns:14px 1fr auto;gap:8px;align-items:center;font-size:13px;padding:3px 0}
.besleg2{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted);margin-top:6px}.besleg2 span{display:inline-flex;gap:6px;align-items:center}
.bestbl{width:100%;border-collapse:collapse;font-size:13px}.bestbl th{color:var(--muted);font-weight:600;padding:8px;border-bottom:1px solid var(--line);text-align:right}.bestbl td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:right}.bestbl tr[data-bes]{cursor:pointer}.bestbl tr.sec td{background:color-mix(in srgb,var(--accent) 10%,transparent)}
.besinfo{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.besinfo span{display:block;color:var(--muted);font-size:12px}.besbar{grid-template-columns:150px 1fr 64px}.besbar2{grid-template-columns:76px 1fr 60px}.besdaha{all:unset;cursor:pointer;color:var(--accent);font-weight:600;font-size:13px}
@media(max-width:640px){.beshalka{grid-template-columns:1fr}.beshalka svg{margin:auto}.besbar{grid-template-columns:96px 1fr 56px}}</style>`)})();

/* ---------- ABD bölümü (Sonar ABD · SEC EDGAR) ----------
   Veri: /veri/abd/abd.json (liste) ve /veri/abd/<T>.json (şirket); açık depoda bekci/abd/edgar.py yazar.
   Görünümler: ABD (şirket listesi), ABD-<T> (şirket sayfası). Tutarlar milyon USD, US GAAP, nominal. */
let ABDV=null,ABDY=null;const ABDC={},ABDCY={};
function abdYukle(){if(ABDV||ABDY)return ABDY;ABDY=fetch('/veri/abd/abd.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{ABDV=d||{sirketler:[]};ABDY=null;
  const v=state.view;if(v==='GIRIS'||v==='ABD'||v.startsWith('ABD-'))render();return ABDV});return ABDY}
function abdSirket(t){if(ABDC[t]||ABDCY[t])return;ABDCY[t]=fetch('/veri/abd/'+t+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{ABDC[t]=d||{yok:1};delete ABDCY[t];if(state.view==='ABD-'+t)render()})}
const usd=v=>v==null||isNaN(v)?'—':Math.abs(v)>=1e6?nf(v/1e6,2)+' tr $':Math.abs(v)>=1000?nf(v/1000,1)+' mr $':nf(v,0)+' mn $';
const usdK=v=>v==null||isNaN(v)?'—':Math.abs(v)>=1e6?nf(v/1e6,2)+' tr':Math.abs(v)>=1000?nf(v/1000,1)+' mr':nf(v,0)+' mn';
const abdPct=(v,d=1)=>v==null||isNaN(v)?'—':'%'+nf(v,d);
const abdChg=v=>v==null||isNaN(v)?'—':`<span class="${v>=0?'up':'down'}">${v>=0?'▲':'▼'} %${nf(Math.abs(v),1)}</span>`;
const abdQL=p=>p?`MY${String(p.fy).slice(2)} Ç${p.q}`:'';
const abdTar=s=>{if(!s)return '';const A=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];return (+s.slice(8))+' '+A[+s.slice(5,7)-1]+' '+s.slice(0,4)};
(function abdStil(){if(document.getElementById('abdstil'))return;document.head.insertAdjacentHTML('beforeend',`<style id="abdstil">
.gbtn.g3{grid-template-columns:repeat(3,1fr)}@media(max-width:900px){.gbtn.g3{grid-template-columns:1fr}}
.abdtab td.t{font-weight:800}.abdtab td.t a{color:var(--fg);text-decoration:none}.abdtab td.t i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px;vertical-align:middle}
.abdsec{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.abdsec button{all:unset;cursor:pointer;padding:6px 11px;border-radius:999px;border:1px solid var(--line);font-size:13px;background:var(--panel)}
.abdsec button[aria-pressed="true"]{background:var(--co,var(--accent));border-color:var(--co,var(--accent));color:#fff;font-weight:700}
.abdsvg{width:100%;height:auto;display:block}.abdsvg text{fill:var(--muted);font-size:11px;font-family:var(--f-body)}
.abdtt{position:fixed;pointer-events:none;z-index:50;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-size:13px;box-shadow:0 6px 18px rgba(0,0,0,.18);display:none}
.abdtbl{width:100%;border-collapse:collapse;font-size:13.5px}.abdtbl th,.abdtbl td{padding:7px 9px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.abdtbl th:first-child,.abdtbl td:first-child{text-align:left;position:sticky;left:0;background:var(--panel)}.abdtbl tr.b td{font-weight:700}.abdtbl th{color:var(--muted);font-size:12px;font-weight:600}
.abdbas li{margin:4px 0}.abdrozet{display:inline-block;font-size:11px;padding:1px 7px;border-radius:6px;border:1px solid var(--line);color:var(--muted);margin-left:6px}
</style>`)})();
function abdTT(){let t=$('#abdtt');if(!t){t=document.createElement('div');t.id='abdtt';t.className='abdtt';document.body.appendChild(t)}return t}
function abdBind(root){root.querySelectorAll('[data-tt]').forEach(el=>{el.onmousemove=e=>{const t=abdTT();t.innerHTML=el.dataset.tt;t.style.display='block';const w=t.offsetWidth;t.style.left=Math.min(e.clientX+14,innerWidth-w-8)+'px';t.style.top=(e.clientY+14)+'px'};el.onmouseleave=()=>{abdTT().style.display='none'}})}
/* çeyreklik çubuk grafik: aynı mali çeyrekler koyu, diğerleri silik */
function abdBar(P,k,fmt,renk){const L=P.filter(p=>p[k]!=null);if(!L.length)return '<p class="note">Bu kalem için veri yok.</p>';
  const W=720,H=230,pl=48,pb=26,pt=12,n=L.length,bw=(W-pl-8)/n,vals=L.map(p=>p[k]),mx=Math.max(0,...vals),mn=Math.min(0,...vals),rg=(mx-mn)||1,y=v=>pt+(mx-v)/rg*(H-pt-pb),sq=L.at(-1).q;
  let s=`<svg class="abdsvg" viewBox="0 0 ${W} ${H}" role="img">`;[mx,(mx+mn)/2,mn].forEach(g=>{s+=`<line x1="${pl}" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(g)+4}" text-anchor="end">${fmt(g)}</text>`});
  L.forEach((p,i)=>{const v=p[k],x=pl+i*bw+bw*.14,h=Math.abs(y(v)-y(0)),yy=Math.min(y(v),y(0)),o=p.q===sq?1:.45,j=i-4,pv=j>=0&&L[j].q===p.q?L[j][k]:null,g=pv?100*(v-pv)/Math.abs(pv):null;
    s+=`<rect x="${x}" y="${yy}" width="${bw*.72}" height="${Math.max(h,1)}" rx="2" fill="${v<0?'#d94f5c':renk}" opacity="${o}" data-tt="<b>${abdQL(p)}</b> · ${abdTar(p.son)}<br>${fmt(v)}${g!=null?'<br>Geçen yılın aynı çeyreğine göre '+(g>=0?'+':'−')+'%'+nf(Math.abs(g),1):''}"/>`;
    if(p.q===1||i===0)s+=`<text x="${x}" y="${H-8}">MY${String(p.fy).slice(2)}</text>`});
  return s+'</svg>'}
function abdLine(P,keys,fmt){const W=720,H=210,pl=44,pb=24,pt=12;const L=P.filter(p=>keys.some(([k])=>p.r&&p.r[k]!=null));if(L.length<2)return '<p class="note">Yeterli veri yok (en az 4 çeyrek gerekir).</p>';
  const all=L.flatMap(p=>keys.map(([k])=>p.r[k]).filter(v=>v!=null)),mx=Math.max(...all),mn=Math.min(0,...all),rg=(mx-mn)||1,n=L.length,x=i=>pl+i*(W-pl-10)/(n-1),y=v=>pt+(mx-v)/rg*(H-pt-pb);
  let s=`<svg class="abdsvg" viewBox="0 0 ${W} ${H}">`;[mx,(mx+mn)/2,mn].forEach(g=>{s+=`<line x1="${pl}" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(g)+4}" text-anchor="end">${fmt(g)}</text>`});
  keys.forEach(([k,ad,c])=>{const pts=L.map((p,i)=>p.r[k]!=null?`${x(i)},${y(p.r[k])}`:null).filter(Boolean);s+=`<polyline fill="none" stroke="${c}" stroke-width="2.4" points="${pts.join(' ')}"/>`;
    L.forEach((p,i)=>{if(p.r[k]!=null)s+=`<circle cx="${x(i)}" cy="${y(p.r[k])}" r="4" fill="${c}" data-tt="<b>${abdQL(p)}</b> · ${ad}: ${fmt(p.r[k])}"/>`})});
  L.forEach((p,i)=>{if(p.q===1)s+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">MY${String(p.fy).slice(2)}</text>`});
  return s+'</svg><div class="note" style="display:flex;gap:14px;flex-wrap:wrap">'+keys.map(([k,ad,c])=>`<span><i style="display:inline-block;width:12px;height:3px;background:${c};vertical-align:middle;margin-right:5px"></i>${ad}</span>`).join('')+'</div>'}
function abdFiyat(G,renk){if(!G||G.length<20)return '<p class="note">Fiyat verisi yok.</p>';const W=720,H=200,pl=44,pb=22,pt=10,L=G.filter((_,i)=>i%3===0||i===G.length-1),v=L.map(g=>g[1]),mx=Math.max(...v),mn=Math.min(...v),rg=(mx-mn)||1,n=L.length,x=i=>pl+i*(W-pl-6)/(n-1),y=c=>pt+(mx-c)/rg*(H-pt-pb);
  let s=`<svg class="abdsvg" viewBox="0 0 ${W} ${H}">`;[mx,(mx+mn)/2,mn].forEach(g=>{s+=`<line x1="${pl}" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(g)+4}" text-anchor="end">${nf(g,0)}</text>`});
  s+=`<path d="M${x(0)},${H-pb} ${L.map((g,i)=>`L${x(i)},${y(g[1])}`).join(' ')} L${x(n-1)},${H-pb}Z" fill="${renk}" opacity=".12"/><polyline fill="none" stroke="${renk}" stroke-width="2" points="${L.map((g,i)=>`${x(i)},${y(g[1])}`).join(' ')}"/>`;
  let yil='';L.forEach((g,i)=>{const yy=g[0].slice(0,4);if(yy!==yil){yil=yy;if(i>0)s+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">${yy}</text>`}});
  const st=Math.max(1,Math.floor(n/120));L.forEach((g,i)=>{if(i%st===0)s+=`<rect x="${x(i)-3}" y="${pt}" width="6" height="${H-pt-pb}" fill="transparent" data-tt="${abdTar(g[0])}: <b>${nf(g[1],2)} $</b>"/>`});
  return s+'</svg>'}
/* ABD şirket sayfası · kırılımlar, sektöre özgü göstergeler, nasıl izlenir, dikkat / güçlü yönler */
const ABDPAL=['#2f6fde','#e8833a','#2fa37a','#d94f5c','#8a63d2','#c9a227','#1fa2b8','#b8578f','#6d8f3c','#7b8794','#ff7ac8','#4b5563'];
function abdOlcu(S,k){/* → {ad,birim,seri:{p:v},kaynak,aciklama,ters} */const P=S.periods||[];
  if(k.startsWith('r:')){const kk=k.slice(2),A={gpm:['Brüt marj · son 4Ç','%'],opm:['Faaliyet marjı · son 4Ç','%'],nim:['Net marj · son 4Ç','%'],fk:['F/K','x'],gav:['Geri alım getirisi · son 4Ç','%'],fcfv:['Serbest nakit akışı getirisi','%'],tv:['Temettü verimi','%'],capex_s:['Yatırım harcaması / hasılat · son 4Ç','%'],inv_gun:['Stok günü','gün'],sbc_s:['Hisse bazlı ödeme / hasılat','%'],roe:['Özkaynak kârlılığı','%']}[kk]||[kk,''];
    const seri={};P.forEach(p=>{if(p.r&&p.r[kk]!=null)seri[p.p]=p.r[kk]});return {ad:A[0],birim:A[1],seri,sonar:1,ters:kk==='inv_gun'||kk==='capex_s'||kk==='sbc_s'}}
  if(k==='g:rev'){const seri={};P.forEach(p=>{if(p.r&&p.r.g_rev!=null)seri[p.p]=p.r.g_rev});return {ad:'Hasılat · yıllık büyüme (tek çeyrek)',birim:'%',seri,sonar:1,buyume:1}}
  if(k==='pay'){const seri={};P.forEach(p=>{if(p.pay!=null)seri[p.p]=p.pay});return {ad:'Ödenmemiş pay sayısı',birim:'milyon',seri,ters:1}}
  const K=(S.kpi||{})[k];if(!K)return null;return {ad:K.ad||k,birim:K.birim||'',seri:K.seri||{},kaynak:K.kaynak,aciklama:K.aciklama,sonar:K.turev,buyume:/_g$/.test(k)}}
const abdFmt=(v,b)=>v==null||isNaN(v)?'—':b==='%'?'%'+nf(v,1):b==='mn $'?usd(v):b==='$'?nf(v,Math.abs(v)>=1000?0:2)+' $':b==='x'?nf(v,1):b==='bin $'?nf(v,1)+' bin $':b==='milyar'?nf(v,2)+' milyar':b==='kişi'?nf(v,0):b==='gün'?nf(v,0)+' gün':nf(v,v>=100?0:1)+(b?' '+b:'');
function abdKart(S,k,pord){const O=abdOlcu(S,k);if(!O||!Object.keys(O.seri).length)return `<div class="abdkpi bos"><b>${esc(O?.ad||k)}</b><p class="note">Sonar bu veriyi henüz izlemiyor.</p></div>`;
  const ps=pord.filter(p=>O.seri[p.p]!=null),L=ps.at(-1),v=O.seri[L.p],y=ps.find(p=>p.fy===L.fy-1&&p.q===L.q),vy=y?O.seri[y.p]:null;
  let deg='';if(vy!=null){if(O.birim==='%'||O.buyume){const d=v-vy;deg=`<span class="${(d>=0)!==!!O.ters?'up':'down'}">${d>=0?'▲':'▼'} ${nf(Math.abs(d),1)} puan</span>`}else if(vy){const d=100*(v-vy)/Math.abs(vy);deg=`<span class="${(d>=0)!==!!O.ters?'up':'down'}">${d>=0?'▲':'▼'} %${nf(Math.abs(d),1)}</span>`}}
  const S12=ps.slice(-12),vals=S12.map(p=>O.seri[p.p]),cubuk=!(O.birim==='%'||O.birim==='x'||O.birim==='$'||O.birim==='gün'||O.birim==='milyar'||O.birim==='kişi'||O.birim==='milyon'),v0=Math.max(...vals),v1=Math.min(...vals),pad=(v0-v1)*.15||Math.abs(v0)*.05||1,mx=cubuk?Math.max(0,v0):v0+pad,mn=cubuk?Math.min(0,v1):v1-pad,rg=(mx-mn)||1,W=240,H=64,bw=W/S12.length,yy=t=>4+(mx-t)/rg*(H-8);
  let g=`<svg viewBox="0 0 ${W} ${H}" class="abdsvg" style="margin-top:6px">`;if(cubuk)S12.forEach((p,i)=>{const t=O.seri[p.p];g+=`<rect x="${i*bw+bw*.15}" y="${Math.min(yy(t),yy(0))}" width="${bw*.7}" height="${Math.max(1,Math.abs(yy(t)-yy(0)))}" rx="1.5" fill="${t<0?'#d94f5c':'var(--co)'}" opacity="${p.q===L.q?1:.45}" data-tt="<b>${abdQL(p)}</b>: ${abdFmt(t,O.birim)}"/>`});
  else{g+=`<polyline fill="none" stroke="var(--co)" stroke-width="2" points="${S12.map((p,i)=>`${i*bw+bw/2},${yy(O.seri[p.p])}`).join(' ')}"/>`;S12.forEach((p,i)=>{g+=`<circle cx="${i*bw+bw/2}" cy="${yy(O.seri[p.p])}" r="${p.q===L.q?3.4:2.4}" fill="var(--co)" opacity="${p.q===L.q?1:.55}" data-tt="<b>${abdQL(p)}</b>: ${abdFmt(O.seri[p.p],O.birim)}"/>`})}
  g+='</svg>';const src=O.kaynak&&O.kaynak[L.p];
  return `<div class="abdkpi"><b title="${esc(O.aciklama||'')}">${esc(O.ad)}</b><div class="v">${abdFmt(v,O.birim)}</div><div class="note" style="margin:0">${abdQL(L)}${deg?' · '+deg:''}${vy!=null?` <span class="note">(bir yıl önce ${abdFmt(vy,O.birim)})</span>`:''}</div>${g}${O.aciklama?`<p class="note" style="margin:4px 0 0">${esc(O.aciklama)}</p>`:''}<p class="note" style="margin:2px 0 0">${O.sonar?'Sonar hesabı · SEC XBRL':src?`<a href="${esc(src)}" target="_blank" rel="noopener">Kaynak: ${L.q===4?'10-K':'10-Q'} ↗</a>`:''}</p></div>`}
function abdKpiHTML(S){const K=S.kpi||{},ks=Object.keys(K);if(!ks.length)return '';const P=S.periods||[];
  return `<section class="fpan panel"><h3>Sektöre özgü göstergeler</h3><div class="abdkpis">${ks.map(k=>abdKart(S,k,P)).join('')}</div><p class="note">Çubuklarda son çeyrekle aynı mali çeyrekler koyu. Yüzde ölçülerde değişim puan olarak. Kaynak: şirketin 10-Q/10-K raporları (XBRL ve metin); "Sonar hesabı" olanlar raporlanan kalemlerden hesaplandı.</p></section>`}
function abdMixHTML(S){const M=S.mix||{},G=Object.entries(M).filter(([k,g])=>(g.olcu==='rev'||g.olcu==='op')&&(g.parca||[]).length>=2);if(!G.length)return '';
  const sec=state.abdmix&&M[state.abdmix]?state.abdmix:G[0][0],g=M[sec],mod=state.abdmod||'tutar',pc=p=>(g.parca_p&&g.parca_p[p.p])||(g.olcu==='rev'&&g.parca_p?[]:g.parca),P=(S.periods||[]).filter(p=>pc(p).some(u=>g.kalem[u].seri[p.p]!=null)).slice(-16);
  const W=720,H=260,pl=50,pb=26,pt=10,bw=(W-pl-8)/Math.max(P.length,1);const top=p=>pc(p).reduce((a,u)=>a+Math.max(0,g.kalem[u].seri[p.p]||0),0);
  const mx=mod==='pay'?100:Math.max(...P.map(top),1),y=v=>pt+(1-v/mx)*(H-pt-pb);let s=`<svg class="abdsvg" viewBox="0 0 ${W} ${H}">`;
  [0,.5,1].forEach(f=>{const v=mx*f;s+=`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end">${mod==='pay'?'%'+nf(v,0):usdK(v)}</text>`});
  const sq=P.at(-1)?.q;P.forEach((p,i)=>{let acc=0;const T=top(p);const tt=`<b>${abdQL(p)}</b><br>`+pc(p).map(u=>`${esc(g.kalem[u].ad)}: ${usd(g.kalem[u].seri[p.p])}${T?' (%'+nf(100*(g.kalem[u].seri[p.p]||0)/T,1)+')':''}`).join('<br>');
    pc(p).forEach(u=>{const j=g.parca.indexOf(u);const v0=Math.max(0,g.kalem[u].seri[p.p]||0),v=mod==='pay'&&T?100*v0/T:v0;s+=`<rect x="${pl+i*bw+bw*.14}" y="${y(acc+v)}" width="${bw*.72}" height="${Math.max(0,y(acc)-y(acc+v))}" fill="${ABDPAL[j%12]}" opacity="${p.q===sq?1:.72}" data-tt="${tt}"/>`;acc+=v});
    if(p.q===1||i===0)s+=`<text x="${pl+i*bw+bw*.14}" y="${H-8}">MY${String(p.fy).slice(2)}</text>`});s+='</svg>';
  const L=P.at(-1),Y=L&&(S.periods||[]).find(p=>p.fy===L.fy-1&&p.q===L.q),T=L?top(L):0;
  const tbl=L?`<table class="abdtbl" style="margin-top:8px"><thead><tr><th>${esc(g.ad)}</th><th>${abdQL(L)}</th><th>Pay</th><th>Bir yıl önce</th><th>Yıllık değişim</th></tr></thead><tbody>${pc(L).map(u=>{const j=g.parca.indexOf(u);const v=g.kalem[u].seri[L.p],vy=Y?g.kalem[u].seri[Y.p]:null;return `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${ABDPAL[j%12]};margin-right:6px"></i>${esc(g.kalem[u].ad)}</td><td>${usd(v)}</td><td>${g.olcu==='rev'&&T?'%'+nf(100*(v||0)/T,1):'—'}</td><td>${usd(vy)}</td><td>${vy?abdChg(100*(v-vy)/Math.abs(vy)):'—'}</td></tr>`}).join('')}</tbody></table>`:'';
  const diger=Object.keys(g.kalem).filter(u=>!g.parca.includes(u));
  return `<section class="fpan panel" id="abdmix"><h3>Gelir ve kâr kırılımı</h3><div class="abdsec">${G.map(([k,x])=>`<button data-mx="${k}" aria-pressed="${k===sec}">${esc(x.ad)}</button>`).join('')}</div>
  ${g.olcu==='rev'?`<div class="abdsec"><button data-md="tutar" aria-pressed="${mod!=='pay'}">Tutar</button><button data-md="pay" aria-pressed="${mod==='pay'}">Pay</button></div>`:''}${s}
  <div class="note" style="display:flex;gap:12px;flex-wrap:wrap">${g.parca.map((u,j)=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${ABDPAL[j%12]};margin-right:5px"></i>${esc(g.kalem[u].ad)}</span>`).join('')}</div>${tbl}
  <p class="note">Tek çeyrek, milyon $. Kaynak: 10-Q/10-K XBRL (bölüm, ürün ve coğrafya kırılımları); 4. çeyrek yıllık − 9 ay farkı. ${g.olcu==='op'?'Bölüm faaliyet kârlarının toplamı şirket faaliyet kârına eşit olmayabilir (merkezi giderler). ':''}${diger.length?'Alt kalem ya da eski sınıflama olarak ayrıca açıklananlar: '+diger.map(u=>esc(g.kalem[u].ad)).join(', ')+'.':''}</p></section>`}
function abdIzleHTML(S){const I=S.izle||[];if(!I.length)return '';const P=S.periods||[];
  return `<section class="fpan panel"><h3>Bu şirket nasıl izlenir?</h3>${I.map(x=>`<div class="abdizle"><b>${esc(x.b)}</b><p>${esc(x.m)}</p><div class="abdkpis">${(x.o||[]).map(k=>abdKart(S,k,P)).join('')}</div></div>`).join('')}</section>`}
function abdSigHTML(S){const P=S.periods||[],L=P.at(-1),Y=P.length>4?P[P.length-5]:null;if(!L||!L.r)return '';const R=L.r,RY=Y&&Y.r||{},D=[],G=[];
  const LS=(ABDV?.sirketler||[]).filter(x=>x.t!==S.t),med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null};
  if(R.g_rev!=null){if(R.g_rev>=15)G.push(`Hasılat geçen yılın aynı çeyreğine göre %${nf(R.g_rev,1)} büyüdü.`);else if(R.g_rev<0)D.push(`Hasılat geçen yılın aynı çeyreğine göre %${nf(-R.g_rev,1)} azaldı.`)}
  if(R.g_ni!=null){if(R.g_ni>=20)G.push(`Net kâr geçen yılın aynı çeyreğine göre %${nf(R.g_ni,1)} arttı.`);else if(R.g_ni<=-20)D.push(`Net kâr geçen yılın aynı çeyreğine göre %${nf(-R.g_ni,1)} azaldı.`)}
  if(R.opm!=null&&RY.opm!=null){const d=R.opm-RY.opm;if(d>=3)G.push(`Faaliyet marjı (son 4Ç) bir yılda ${nf(d,1)} puan arttı: %${nf(RY.opm,1)} → %${nf(R.opm,1)}.`);else if(d<=-3)D.push(`Faaliyet marjı (son 4Ç) bir yılda ${nf(-d,1)} puan geriledi: %${nf(RY.opm,1)} → %${nf(R.opm,1)}.`)}
  if(R.gpm!=null&&RY.gpm!=null){const d=R.gpm-RY.gpm;if(d<=-2)D.push(`Brüt marj (son 4Ç) bir yılda ${nf(-d,1)} puan geriledi.`);else if(d>=2)G.push(`Brüt marj (son 4Ç) bir yılda ${nf(d,1)} puan arttı.`)}
  if(R.netborc!=null){if(R.netborc<0)G.push(`Net nakit pozisyonu: ${usd(-R.netborc)}.`);else if(R.nb_favok!=null&&R.nb_favok>=2)D.push(`Net borç / FAVÖK ${nf(R.nb_favok,1)} kat.`)}
  if(R.fcf4!=null&&R.ni4>0){const c=R.fcf4/R.ni4;if(c<0.5)D.push(`Serbest nakit akışı net kârın yalnız %${nf(100*c,0)}'i (son 4Ç); yatırım harcaması yüksek.`);else if(c>=1.1)G.push(`Serbest nakit akışı net kârın %${nf(100*c,0)}'i (son 4Ç): kâr nakde dönüşüyor.`)}
  if(R.capex_s!=null&&RY.capex_s!=null&&R.capex_s-RY.capex_s>=5)D.push(`Yatırım harcamasının hasılata oranı bir yılda %${nf(RY.capex_s,1)}'den %${nf(R.capex_s,1)}'e çıktı.`);
  if(R.sbc_s!=null&&R.sbc_s>=8)D.push(`Hisse bazlı ödemeler hasılatın %${nf(R.sbc_s,1)}'i (seyrelme baskısı).`);
  if(R.gav!=null&&R.gav>=2)G.push(`Son 4 çeyrekte piyasa değerinin %${nf(R.gav,1)}'i kadar hisse geri alındı.`);
  if(Y&&L.pay&&Y.pay){const d=100*(L.pay-Y.pay)/Y.pay;if(d<=-1.5)G.push(`Pay sayısı bir yılda %${nf(-d,1)} azaldı.`);else if(d>=2)D.push(`Pay sayısı bir yılda %${nf(d,1)} arttı (seyrelme).`)}
  const fk=S.anlik?.fk,mfk=med(LS.map(x=>x.fk));if(fk&&mfk){if(fk>=1.5*mfk)D.push(`F/K ${nf(fk,1)}, gruptaki diğer şirketlerin medyanının (${nf(mfk,1)}) ${nf(fk/mfk,1)} katı — değerleme yargısı değil, yalnız konum.`);else if(fk<=0.75*mfk)G.push(`F/K ${nf(fk,1)}, grup medyanının (${nf(mfk,1)}) altında — değerleme yargısı değil, yalnız konum.`)}
  const K=S.kpi||{};Object.entries(K).forEach(([k,o])=>{if(!/_g$/.test(k))return;const ps=P.filter(p=>o.seri[p.p]!=null);const v=ps.length?o.seri[ps.at(-1).p]:null;if(v==null)return;if(v<0)D.push(`${o.ad}: ${abdQL(ps.at(-1))} %${nf(v,1)}.`)});
  const kut=(baslik,L_,cls,ik)=>`<div class="sigc ${cls}"><h4>${ik} ${baslik} <span class="rz">${L_.length}</span></h4>${L_.length?'<ul>'+L_.map(x=>`<li>${x}</li>`).join('')+'</ul>':'<p class="note">Kurallara takılan madde yok.</p>'}</div>`;
  return `<div class="abdsig">${kut('Dikkat edilecekler',D,'d','⚠')}${kut('Güçlü yönler',G,'g','✓')}</div><p class="note" style="margin-top:4px">Maddeler otomatik kurallarla üretilir (son çeyrek ve son 4 çeyrek, bir yıl öncesiyle); yorum ya da yatırım tavsiyesi değildir.</p>`}
(function abdStil2(){if(document.getElementById('abdstil2'))return;document.head.insertAdjacentHTML('beforeend',`<style id="abdstil2">
.abdkpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:8px}
.abdkpi{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--panel2,var(--panel))}.abdkpi b{font-size:13px;display:block}.abdkpi .v{font-size:22px;font-weight:800;margin:4px 0 2px;font-variant-numeric:tabular-nums}.abdkpi.bos{opacity:.7}
.abdizle{border-top:1px solid var(--line);padding:12px 0 6px}.abdizle:first-of-type{border-top:0}.abdizle p{margin:4px 0 6px;color:var(--muted)}
.abdsig{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}@media(max-width:800px){.abdsig{grid-template-columns:1fr}}
.abdsig .sigc{border:1px solid var(--line);border-left:4px solid;border-radius:12px;padding:12px 16px}.abdsig .d{border-left-color:#d94f5c;background:color-mix(in srgb,#d94f5c 7%,var(--panel))}.abdsig .g{border-left-color:#2fa37a;background:color-mix(in srgb,#2fa37a 7%,var(--panel))}
.abdsig h4{margin:0 0 6px;font-size:15px}.abdsig .rz{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:0 7px;margin-left:4px}.abdsig ul{margin:0;padding-left:18px}.abdsig li{margin:4px 0}
</style>`)})();

function renderAbdIndex(){document.documentElement.style.setProperty('--co','var(--accent)');
  if(!ABDV){app.innerHTML='<section class="home-hero"><h1>ABD</h1><p>Yükleniyor…</p></section>';abdYukle();return}
  const L=ABDV.sirketler||[],G=(ABDV.gruplar||[])[0];
  const row=s=>`<tr data-go="ABD-${s.t}"><td class="t"><a href="/abd/${s.t.toLowerCase()}/" data-go="ABD-${s.t}"><i style="background:${s.renk||'var(--accent)'}"></i>${s.t}</a></td><td style="text-align:left;white-space:normal;min-width:180px">${esc(s.ad)}<div class="note" style="margin:2px 0 0">${esc(s.sektor||'')}</div></td><td>${s.fiyat!=null?nf(s.fiyat,2)+' $':'—'}</td><td>${usd(s.pd)}</td><td>${s.fk?nf(s.fk,1):'—'}</td><td>${usd(s.rev4)}</td><td>${abdChg(s.g_rev)}</td><td>${usd(s.ni4)}</td><td>${abdPct(s.opm)}</td></tr>`;
  app.innerHTML=`<section class="home-hero"><div class="eyebrow">Sonar · ABD</div><h1>ABD borsaları<br><em>${G?esc(G.ad.split(' (')[0]):''}</em></h1><p>${esc(G?.aciklama||'')} Finansallar şirketlerin SEC'e verdiği 10-Q ve 10-K raporlarından (XBRL), yeni raporlar geldikçe güncellenir.</p></section>
  <div class="fonwrap"><table class="fontab abdtab"><thead><tr><th>Kod</th><th style="text-align:left">Şirket</th><th>Fiyat</th><th>Piyasa değeri</th><th>F/K</th><th>Hasılat · son 4Ç</th><th>Hasılat · yıllık</th><th>Net kâr · son 4Ç</th><th>Faaliyet marjı</th></tr></thead><tbody>${L.map(row).join('')||'<tr><td colspan="9">Veri hazırlanıyor.</td></tr>'}</tbody></table></div>
  <p class="note">Tutarlar ABD doları, US GAAP, raporlandığı gibi (nominal). "Son 4Ç" = son dört çeyreğin toplamı. Yıllık değişim: son çeyrek ile geçen yılın aynı mali çeyreği. Fiyat: ${esc((ABDV.sirketler[0]||{}).fiyat_t?abdTar(ABDV.sirketler[0].fiyat_t)+' kapanışı':'son kapanış')}, gecikmeli. Güncelleme: ${esc(ABDV.guncel||'')}. Yatırım tavsiyesi değildir.</p>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)})}
const ABDK=[['rev','Hasılat',usd],['gp','Brüt kâr',usd],['op','Faaliyet kârı',usd],['ni','Net kâr',usd],['eps','Hisse başı kâr (seyreltilmiş)',v=>nf(v,2)+' $'],['ocf','İşletme nakit akışı',usd],['capex','Yatırım harcaması',usd],['rnd','Ar-Ge gideri',usd],['buyb','Hisse geri alımı',usd],['divp','Ödenen temettü',usd]];
function renderAbd(t){const S=ABDC[t];if(!S){app.innerHTML=`<section class="home-hero"><h1>${esc(t)}</h1><p>Yükleniyor…</p></section>`;abdSirket(t);return}
  if(S.yok){app.innerHTML=`<section class="home-hero"><h1>${esc(t)}</h1><p>Bu şirketin verisi henüz yok.</p><p><a href="/abd/" data-go="ABD">← ABD</a></p></section>`;app.querySelector('[data-go]').onclick=e=>{e.preventDefault();go('ABD')};return}
  const P=S.periods||[],L=P.at(-1)||{},R=L.r||{},A=S.anlik||{},renk=S.renk||'var(--accent)';document.documentElement.style.setProperty('--co',renk);
  const k0=state.abdk||'rev',KK=ABDK.find(x=>x[0]===k0)||ABDK[0];
  const stat=(a,b,c)=>`<div><span>${a}</span><b>${b}</b>${c?`<span>${c}</span>`:''}</div>`;
  const P8=P.slice(-8),satir=(ad,k,f,b)=>`<tr${b?' class="b"':''}><td>${ad}</td>${P8.map(p=>`<td>${f(p,k)}</td>`).join('')}</tr>`,mv=(p,k)=>p[k]!=null?nf(p[k],0):'—',rv=(p,k)=>p.r&&p.r[k]!=null?(k.endsWith('m')||k==='roe'?'%'+nf(p.r[k],1):nf(p.r[k],k==='fk'||k==='pddd'||k==='pdsat'||k==='nb_favok'||k==='fd_favok'?1:0)):'—',ev=(p,k)=>p[k]!=null?nf(p[k],2):'—';
  const nb=R.netborc;
  app.innerHTML=`<section class="home-hero"><div class="eyebrow"><a href="/abd/" data-go="ABD">ABD</a> · ${esc(S.borsa)} · ${esc(S.sektor)}</div><h1>${esc(S.t)} <span style="font-weight:600;font-size:.5em;color:var(--muted)">${esc(S.ad)}</span></h1><p>${esc(S.intro)}</p></section>
  <div class="fstat">${stat('Son kapanış',S.fiyat?.son!=null?nf(S.fiyat.son,2)+' $':'—',S.fiyat?.t?abdTar(S.fiyat.t):'')}${stat('Piyasa değeri',usd(A.pd))}${stat('F/K · son 4Ç',A.fk?nf(A.fk,1):'—')}${stat('PD/DD',A.pddd?nf(A.pddd,1):'—')}${stat('PD/Satış',A.pdsat?nf(A.pdsat,1):'—')}</div>
  <div class="fstat">${stat('Hasılat · son 4Ç',usd(R.rev4),'Yıllık '+(R.g_rev!=null?(R.g_rev>=0?'+':'−')+'%'+nf(Math.abs(R.g_rev),1):'—')+' (son çeyrek)')}${stat('Net kâr · son 4Ç',usd(R.ni4),'Net marj '+abdPct(R.nim))}${stat('Faaliyet marjı · son 4Ç',abdPct(R.opm),'Brüt marj '+abdPct(R.gpm))}${stat('Serbest nakit akışı · son 4Ç',usd(R.fcf4),'Getiri '+abdPct(R.fcfv))}${stat(nb!=null&&nb<0?'Net nakit':'Net borç',usd(nb!=null?Math.abs(nb):null),R.roe!=null?'Özkaynak kârlılığı '+abdPct(R.roe):'')}</div>${abdSigHTML(S)}
  <section class="fpan panel"><h3>Çeyreklik · ${esc(KK[1])}</h3><div class="abdsec">${ABDK.map(([k,ad])=>`<button data-k="${k}" aria-pressed="${k===KK[0]}">${ad}</button>`).join('')}</div>${abdBar(P,KK[0],KK[2],renk)}
  <p class="note">Son çeyreğin (${abdQL(L)}) mali çeyreği koyu, diğerleri silik. Mali yıl: ${esc(S.mali_yil)}; "MY26 Ç1" = 2026 mali yılının ilk çeyreği. Bir çeyreğin ayrı açıklanmadığı yerlerde (çoğunlukla 4. çeyrek ve nakit akışı) birikimli tutarların farkı alınır.</p></section>
  ${abdMixHTML(S)}${abdKpiHTML(S)}${abdIzleHTML(S)}
  <div class="fgrid"><section class="fpan panel"><h3>Marjlar · son 4 çeyrek</h3>${abdLine(P,[['gpm','Brüt marj','#2fa37a'],['opm','Faaliyet marjı',renk],['nim','Net marj','#8a63d2']],v=>'%'+nf(v,0))}</section>
  <section class="fpan panel"><h3>Hisse fiyatı · son 5 yıl ($)</h3>${abdFiyat(S.fiyat?.gunluk,renk)}<p class="note">Günlük kapanış · kaynak: ${esc(S.fiyat?.kaynak||'—')}, gecikmeli.</p></section></div>
  <div class="fgrid"><section class="fpan panel"><h3>Değerleme · çeyrek sonu</h3>${abdLine(P,[['fk','F/K',renk]],v=>nf(v,0))}</section>
  <section class="fpan panel"><h3>Hissedara dönüş · son 4 çeyrek</h3>${abdLine(P,[['gav','Geri alım getirisi','#e8833a'],['tv','Temettü verimi','#2fa37a'],['fcfv','Serbest nakit akışı getirisi',renk]],v=>'%'+nf(v,1))}<p class="note">Piyasa değerine oranla. ABD'de kâr dağıtımının asıl yolu hisse geri alımıdır.</p></section></div>
  <section class="fpan panel"><h3>Son 8 çeyrek · milyon $</h3><div style="overflow-x:auto"><table class="abdtbl"><thead><tr><th></th>${P8.map(p=>`<th>${abdQL(p)}<br><span style="font-weight:400">${abdTar(p.son)}</span></th>`).join('')}</tr></thead><tbody>
  ${satir('Hasılat','rev',mv,1)}${satir('Satışların maliyeti','cogs',mv)}${satir('Brüt kâr','gp',mv,1)}${satir('Ar-Ge','rnd',mv)}${satir('Satış, genel ve yönetim','sga',mv)}${satir('Faaliyet kârı','op',mv,1)}${satir('Vergi öncesi kâr','pbt',mv)}${satir('Vergi','tax',mv)}${satir('Net kâr','ni',mv,1)}${satir('Hisse başı kâr (seyreltilmiş, $)','eps',ev)}
  ${satir('İşletme nakit akışı','ocf',mv,1)}${satir('Yatırım harcaması','capex',mv)}${satir('Hisse geri alımı','buyb',mv)}${satir('Ödenen temettü','divp',mv)}
  ${satir('Toplam varlıklar','assets',mv,1)}${satir('Nakit ve benzerleri','cash',mv)}${satir('Kısa vadeli yatırımlar','sti',mv)}${satir('Uzun vadeli borç','ltd',mv)}${satir('Özkaynak','eq',mv,1)}${satir('Ödenmemiş pay (milyon)','pay',mv)}
  ${satir('Brüt marj · son 4Ç','gpm',rv)}${satir('Faaliyet marjı · son 4Ç','opm',rv)}${satir('Net marj · son 4Ç','nim',rv)}${satir('Özkaynak kârlılığı','roe',rv)}${satir('F/K','fk',rv)}${satir('PD/DD','pddd',rv)}${satir('Net borç / FAVÖK','nb_favok',rv)}
  </tbody></table></div><p class="note">Kaynak: şirketin SEC'e verdiği 10-Q/10-K XBRL verisi (US GAAP, nominal). Bilanço çeyrek sonu, gelir ve nakit akışı tek çeyrek. Oranlar çeyrek sonu kapanış fiyatıyla. <a href="${esc(S.sec)}" target="_blank" rel="noopener">SEC EDGAR'da tüm raporlar ↗</a></p></section>
  <section class="fpan panel"><h3>Son SEC başvuruları</h3><ul class="abdbas">${(S.basvuru||[]).slice(0,10).map(b=>`<li>${abdTar(b.t)} · <a href="${esc(b.u)}" target="_blank" rel="noopener">${b.f==='10-Q'?'Çeyrek raporu (10-Q)':b.f==='10-K'?'Yıllık rapor (10-K)':'8-K'+(b.items.includes('2.02')?' · kazanç duyurusu':b.items.includes('5.02')?' · yönetici değişikliği':b.items.includes('1.01')?' · önemli sözleşme':b.items.includes('2.01')?' · satın alma/satış':' · duyuru')}</a>${b.d?`<span class="abdrozet">dönem ${abdTar(b.d)}</span>`:''}</li>`).join('')||'<li class="note">—</li>'}</ul></section>
  <p class="note">Veri güncellemesi: ${esc(S.guncel||'')}. Yatırım tavsiyesi değildir.</p>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{if(navKey(e))return;e.preventDefault();go(b.dataset.go)});
  app.querySelectorAll('.abdsec [data-k]').forEach(b=>b.onclick=()=>{state.abdk=b.dataset.k;const y=scrollY;renderAbd(t);scrollTo(0,y)});
  app.querySelectorAll('[data-mx]').forEach(b=>b.onclick=()=>{state.abdmix=b.dataset.mx;const y=scrollY;renderAbd(t);scrollTo(0,y)});app.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{state.abdmod=b.dataset.md;const y=scrollY;renderAbd(t);scrollTo(0,y)});
  if(!ABDV)abdYukle();abdBind(app)}

function render(){fxOff();if(pasif(state.view)){go('GIRIS',{replace:1});return}const v=state.view;{const gg=gerekGrup(v);if(gg.length){app.innerHTML='<section class="home-hero"><p class="note">Yükleniyor…</p></section>';Promise.all(gg.map(grpYukle)).then(()=>{if(state.view===v){render();setMeta()}}).catch(()=>{if(state.view===v)app.innerHTML='<section class="home-hero"><h1>Veri yüklenemedi</h1><p>Bağlantıyı kontrol edip sayfayı yenileyin.</p></section>'});return}}const _mc=$('#macro');if(_mc)_mc.hidden=(v==='BES'||(v==='GIRIS'&&!(PASIF.has('FON')&&PASIF.has('ABD')))||v==='FON'||v.startsWith('FON-')||v==='ABD'||v.startsWith('ABD-'));if(v==='GIRIS')(PASIF.has('FON')&&PASIF.has('ABD')?renderHome():renderGiris());else if(v==='ABD')renderAbdIndex();else if(v.startsWith('ABD-'))renderAbd(v.slice(4));else if(v==='HISSE')renderHome();else if(v==='BES')renderBes();else if(v==='FON')renderFonIndex();else if(v.startsWith('FON-'))renderFon(v.slice(4));else if(v==='HABERLER'||v.startsWith('HABERLER-'))renderHaberler(v.split('-')[1]||'');else if(v.startsWith('HABER-'))renderHaber(v.split('-')[1],v.split('-')[2]);else if(v==='OZET')renderOzetIndex();else if(v.startsWith('KARS-'))renderKars(v.slice(5));else if(v.startsWith('YAZI-'))renderYazi(v.slice(5));else if(v.startsWith('OZET-'))renderOzet(v.slice(5,v.length).split('-')[0],v.slice(5).split('-').slice(1).join('-'));else if(v==='KARSILASTIR')renderCompare();else if(v==='DUYURU')renderDuyurular();else if(v==='HAKKINDA')renderHakkinda();else if(v==='TEMETTU')renderTemettu();else if(v==='PORTFOY')renderPortfoy();else if(v==='PORTFOY-ISLEM')renderPortfoyIslem();else if(v.startsWith('SEKTOR-'))renderSector(v.slice(7));else if(v==='DENETIM')(PUB?renderHome():renderAudit());else{renderCompany(BY[v]);if(!PASIF.has('FON'))fonKutu(v)}renderSide();if(document.documentElement.dataset.push)pushSync()}
/* mobilde kaydırırken adres çubuğu açılıp kapanınca yalnız yükseklik değişir: o durumda sayfa yeniden çizilmez (aksi halde içerik zıplıyordu). Yalnız genişlik değişince (döndürme, pencere) çizilir. */
let rT,rW=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-rW)<2)return;rW=innerWidth;clearTimeout(rT);rT=setTimeout(render,200)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.brand'))go('GIRIS')});
pushInit();
(function themeInit(){const root=document.documentElement,btn=$('#themebtn'),lbl=$('#themelbl');
  const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  const sync=()=>{lbl.textContent=isDark()?'Açık tema':'Koyu tema';btn.setAttribute('aria-pressed',String(!isDark()))};
  try{const t=localStorage.getItem('fr-theme');if(t==='light'||t==='dark')root.dataset.theme=t}catch(e){}
  btn.onclick=()=>{const next=isDark()?'light':'dark';root.dataset.theme=next;try{localStorage.setItem('fr-theme',next)}catch(e){}sync()};
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',sync)}catch(e){}sync()})();
(function(){const h=$('#srchtop');if(h&&!h.firstChild)h.appendChild(makeSearch())})();
gaParam();
(function init(){const h=(location.hash||'').slice(1).toUpperCase();let v='GIRIS';
  if(PATHMODE){v=viewOfPath(location.pathname);if(location.pathname==='/'&&okView(h))v=h;try{const p=pathOf(v);if(location.pathname!==p||location.hash)history.replaceState({v},'',p+(v==='GIRIS'?location.search:''))}catch(e){}}
  else if(okView(h))v=h;
  state.view=v;renderTickers();render();renderMacro();setMeta();gaBoot()})();
