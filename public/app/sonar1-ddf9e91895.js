
'use strict';
const DATA=window.__SD;delete window.__SD;
/* açık site verisi küçültülmüş gelir (yayin.py kucult): KAP bağlantısı yalnız numara, tekrarlanan notlar sözlükte, kaynak 'sr' varsayılan */
function finPrep(c){if(!DATA.kucuk)return;const QN=DATA.qnotes||[];Object.values(c.fin||{}).forEach(cells=>Object.values(cells||{}).forEach(cl=>{if(!cl)return;if(typeof cl.u==='number')cl.u='https://www.kap.org.tr/tr/Bildirim/'+cl.u;if(cl.qn!=null){cl.qnote=QN[cl.qn];delete cl.qn}if(cl.src==null)cl.src='sr'}))}
(DATA.companies||[]).forEach(finPrep);
const $=(s,r=document)=>r.querySelector(s);
/* yazı blokları: {h|h2}, {h3}, {p:html}, {ul:[html]}, {ol:[html]}, {q:html}, {url,alt,cap}, {embed:url}, {hr:1}, {cta} */
const INL=new Set(['B','STRONG','I','EM','A','BR','CODE','U','S']);
function inl(h){h=String(h??'');if(!/[<&]/.test(h))return h.replace(/>/g,'&gt;');const d=new DOMParser().parseFromString('<div>'+h+'</div>','text/html').body.firstChild;
  const walk=n=>[...n.childNodes].map(x=>{if(x.nodeType===3)return x.textContent.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));if(x.nodeType!==1)return '';const t=x.tagName,inner=walk(x);if(!INL.has(t))return inner;
    if(t==='BR')return '<br>';if(t==='A'){const u=x.getAttribute('href')||'';return /^(https?:|mailto:|#)/i.test(u)?`<a href="${u.replace(/"/g,'&quot;')}"${/^https?:/i.test(u)?' target="_blank" rel="noopener"':''}>${inner}</a>`:inner}const m={STRONG:'b',EM:'i'}[t]||t.toLowerCase();return `<${m}>${inner}</${m}>`}).join('');return walk(d)}
function embedSrc(u){u=String(u||'').trim();let m=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);if(m)return 'https://www.youtube-nocookie.com/embed/'+m[1];m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);if(m)return 'https://player.vimeo.com/video/'+m[1];return /^https:\/\//.test(u)?u:''}
function vizHTML(v){const E=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const N=(x,d=1)=>x==null?'—':Number(x).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const F=(x,u,d)=>x==null?'—':u==='%'?(x<0?'−':'')+'%'+N(Math.abs(x),d??1):u==='pp'?(x<0?'−':'+')+N(Math.abs(x),d??1)+' puan':u==='x'?N(x,d??2)+'x':(x<0?'−':'')+N(Math.abs(x),d??1)+(u?' '+u:'');
  const UP='var(--up)',DN='var(--down)',CO='var(--co-ui,var(--accent))',MU='color-mix(in srgb,var(--muted) 45%,transparent)';
  let body='';
  if(v.type==='kpis'){body=`<div class="viz-k">${v.items.map(k=>`<div><span>${E(k.l)}</span><b>${E(k.v)}</b>${k.d!=null?`<i style="color:${k.d<0?DN:UP}">${k.d<0?'▼':'▲'} ${F(Math.abs(k.d),'%')}</i>`:''}${k.dl?`<small>${E(k.dl)}</small>`:''}</div>`).join('')}</div>`}
  else if(v.type==='hbar'){const R=v.rows,W=680,rh=26,ml=92,mr=86,H=R.length*rh+8;const vals=R.map(r=>r[1]).filter(x=>x!=null);const mn=Math.min(0,...vals),mx=Math.max(0,...vals);const sc=x=>ml+(x-mn)/((mx-mn)||1)*(W-ml-mr);
    let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(v.title)}"><line x1="${sc(0)}" x2="${sc(0)}" y1="0" y2="${H}" stroke="var(--line)"/>`;
    R.forEach((r,i)=>{const y=4+i*rh,x0=sc(Math.min(0,r[1]??0)),x1=sc(Math.max(0,r[1]??0));const col=v.sign?(r[1]<0?DN:UP):(r[2]?CO:MU);
      g+=`<text x="${ml-10}" y="${y+16}" text-anchor="end" style="font:600 12.5px var(--f-mono);fill:var(--fg)">${E(r[0])}</text>${r[1]==null?`<text x="${sc(0)+6}" y="${y+16}" style="font:12px var(--f-body);fill:var(--muted)">${E(v.na||'—')}</text>`:`<rect x="${x0}" y="${y+4}" width="${Math.max(1,x1-x0)}" height="${rh-10}" rx="3" fill="${col}"/><text x="${r[1]<0?x0-6:x1+6}" y="${y+16}" text-anchor="${r[1]<0?'end':'start'}" style="font:600 12px var(--f-mono);fill:var(--fg)">${F(r[1],v.unit,v.dec)}</text>`}`});
    body=g+'</svg>'}
  else if(v.type==='pairs'){const R=v.rows,W=680,rh=40,ml=92,mr=90,H=R.length*rh+8;const vals=R.flatMap(r=>[r[1],r[2]]).filter(x=>x!=null);const mn=Math.min(0,...vals),mx=Math.max(0,...vals);const sc=x=>ml+(x-mn)/((mx-mn)||1)*(W-ml-mr);
    let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(v.title)}"><line x1="${sc(0)}" x2="${sc(0)}" y1="0" y2="${H}" stroke="var(--line)"/>`;
    R.forEach((r,i)=>{const y=4+i*rh;[[r[1],MU,0],[r[2],null,1]].forEach(([x,c,k])=>{if(x==null)return;const x0=sc(Math.min(0,x)),x1=sc(Math.max(0,x));const col=c||(v.sign?(x<0?DN:UP):CO);const yy=y+3+k*15;
      g+=`<rect x="${x0}" y="${yy}" width="${Math.max(1,x1-x0)}" height="12" rx="2" fill="${col}"/><text x="${x<0?x0-5:x1+5}" y="${yy+10}" text-anchor="${x<0?'end':'start'}" style="font:${k?600:400} 11.5px var(--f-mono);fill:${k?'var(--fg)':'var(--muted)'}">${F(x,v.unit,v.dec)}</text>`});
      g+=`<text x="${ml-10}" y="${y+21}" text-anchor="end" style="font:600 12.5px var(--f-mono);fill:var(--fg)">${E(r[0])}</text>`});
    body=g+`</svg><div class="viz-l"><span><i style="background:${MU}"></i>${E(v.legend?.[0]||'')}</span><span><i style="background:${v.sign?UP:CO}"></i>${E(v.legend?.[1]||'')}</span></div>`}
  return `<figure class="viz"><figcaption><b>${E(v.title)}</b>${v.sub?`<span>${E(v.sub)}</span>`:''}</figcaption>${body}<footer>${E(v.src||'Kaynak: KAP')}</footer></figure>`}
function blockHTML(b,o={}){const src=x=>{if(typeof x==='string'&&/^(icerik|marka)\//.test(x))x='/'+x;return o.abs?new URL(x,location.href).href:x};
  if(b.viz)return vizHTML(b.viz);
  if(b.h!=null||b.h2!=null)return `<h2>${inl(b.h??b.h2)}</h2>`;if(b.h3!=null)return `<h3>${inl(b.h3)}</h3>`;if(b.p!=null)return `<p>${inl(b.p)}</p>`;
  if(b.ul)return `<ul>${b.ul.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`;if(b.ol)return `<ol>${b.ol.map(x=>`<li>${inl(x)}</li>`).join('')}</ol>`;if(b.q!=null)return `<blockquote>${inl(b.q)}</blockquote>`;
  if(b.hr)return '<hr>';if(b.cta!=null)return `<p class="subcta">${inl(b.cta)} <span>[Abone ol]</span></p>`;
  if(b.embed){const e=embedSrc(b.embed);return e?`<figure class="embed"><iframe src="${e.replace(/"/g,'&quot;')}" title="${(b.alt||'Video').replace(/"/g,'&quot;')}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></figure>`:''}
  if(b.url)return `<figure><img src="${String(src(b.url)).replace(/"/g,'&quot;')}" alt="${String(b.alt||'').replace(/"/g,'&quot;')}" loading="lazy">${b.cap?`<figcaption>${inl(b.cap)}</figcaption>`:''}</figure>`;
  if(b.img!=null&&o.subimg)return `<figure><img data-subimg="${b.img}" alt="Görsel ${b.img+1}"></figure>`;return ''}
const isHead=b=>b.h!=null||b.h2!=null;const headTxt=b=>String(b.h??b.h2??'').replace(/<[^>]+>/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(v,d=1)=>v==null||isNaN(v)?'—':Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0});
const nfx=(v,d)=>Number(v).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtM=v=>{if(v==null)return '—';const a=Math.abs(v);return a>=1000?nfx(v/1000,3)+' Mr':nfx(v,1)+' Mn'};
const fmtCell=v=>{if(v==null)return '—';const a=Math.abs(v);return a>=1000?nfx(v/1000,3)+' Mr':nfx(v,1)};
const fmtC=v=>{if(v==null)return '—';const a=Math.abs(v);return a>=1000?nf(v/1000,a>=100000?0:1)+'Mr':nf(v,a>=100?0:1)};
const pct=(v,d=1)=>v==null?'—':nf(v,d)+'%';
const QL=p=>{const m=+p.slice(5,7);return p.slice(0,4)+' Ç'+(m/3)};
const QS=p=>"'"+p.slice(2,4)+' Ç'+(+p.slice(5,7)/3);
const LABEL={interest_income:'Faiz gelirleri',interest_expense:'Faiz giderleri',nii:'Net faiz geliri',fee_income:'Net ücret ve komisyon gelirleri',trading:'Ticari kâr / zarar (net)',op_income:'Faaliyet brüt kârı',ecl:'Beklenen zarar karşılıkları',personnel:'Personel giderleri',other_opex:'Diğer faaliyet giderleri',net_op:'Net faaliyet kârı',pretax:'Vergi öncesi kâr',tax:'Vergi karşılığı',loans:'Krediler',deposits:'Mevduat',dep:'Amortisman ve itfa (nakit akış)',assets:'Toplam varlıklar',cash:'Nakit ve benzerleri',short_liabilities:'Kısa vadeli yükümlülükler',long_liabilities:'Uzun vadeli yükümlülükler',equity:'Toplam özkaynak',equity_parent:'Ana ortaklık özkaynağı',paid_capital:'Ödenmiş sermaye',revenue:'Hasılat',cost_of_sales:'Satışların maliyeti',gross_profit:'Brüt kâr',operating_profit:'Esas faaliyet kârı',net_profit:'Dönem net kârı',net_profit_parent:'Ana ortaklık net kârı',monetary_gain:'Net parasal pozisyon kazancı',financial_net_income:'Finans sektörü hasılatı',securities_gross_profit:'Ticari faaliyet brüt kârı',gross_written_premiums:'Brüt yazılan prim',net_earned_premiums:'Net kazanılmış prim',life_technical_profit:'Hayat teknik kârı',pension_technical_profit:'Emeklilik teknik kârı',investment_income:'Yatırım gelirleri',ceded_premiums:'Reasüröre devredilen prim',claims:'Gerçekleşen tazminat (net)',opex:'Faaliyet giderleri',inv_transfer:'Teknik bölüme aktarılan yatırım geliri',tech_nonlife:'Teknik denge · hayat dışı',tech_total:'Genel teknik denge',investment_expense:'Yatırım giderleri',gwp_life:'Brüt yazılan prim · hayat',fin_assets:'Finansal yatırımlar',tech_reserves:'Sigortacılık teknik karşılıkları',tr_current:'Teknik karşılıklar · kısa vade',tr_noncurrent:'Teknik karşılıklar · uzun vade',operating_cash_flow:'İşletme faaliyetleri nakit akışı',investing_cash_flow:'Yatırım faaliyetleri nakit akışı',financing_cash_flow:'Finansman faaliyetleri nakit akışı',cash_change:'Nakitteki net değişim',cash_exchange_effect:'Kur farkının nakde etkisi'};
const ORDER=['gross_written_premiums','gwp_life','ceded_premiums','net_earned_premiums','claims','opex','inv_transfer','tech_nonlife','tech_total','investment_income','investment_expense','interest_income','interest_expense','nii','fee_income','trading','op_income','ecl','personnel','other_opex','net_op','pretax','tax','revenue','cost_of_sales','gross_profit','securities_gross_profit','financial_net_income','life_technical_profit','pension_technical_profit','operating_profit','dep','monetary_gain','net_profit','net_profit_parent','assets','loans','deposits','cash','fin_assets','tech_reserves','short_liabilities','long_liabilities','tr_current','tr_noncurrent','equity','equity_parent','paid_capital','operating_cash_flow','investing_cash_flow','financing_cash_flow','cash_change','cash_exchange_effect'];
const BAL=new Set(['fin_assets','tech_reserves','loans','deposits','assets','cash','short_liabilities','long_liabilities','equity','equity_parent','paid_capital','tr_current','tr_noncurrent']);
const PROV={sr:['Şirket raporu','var(--p-sr)','SmartRadar verisi; KAP XBRL ile karşılaştırıldı, birebir aynı.'],kap:['KAP XBRL','var(--p-kap)','KAP finansal rapor bildiriminden (XBRL) alındı.'],pdf:['Şirket PDF','var(--p-pdf)','Eksik hücre şirketin yayımladığı PDF rapordan dolduruldu.'],calc:['Hesaplanan','var(--p-calc)','Raporlanan kalemlerden muhasebe kimliğiyle hesaplandı.'],fix:['Düzeltildi','var(--p-fix)','SmartRadar değeri KAP ile uyuşmadı; KAP değeri kullanıldı.'],ext:['Fintables','#4fb3e8','Doğrudan KAP\'a erişilemediği dönemde Fintables tablosundan alındı (KAP türevi).'],pend:['Kaynak bekleniyor','#f2b55c','Bu hücre için birincil kaynak henüz okunamadı; nedeni hücrede yazılı.'],na:['Uygulanmaz','var(--p-na)','Bu dönemde kalem raporlama kuralı gereği yok; nedeni hücrede yazılı.'],co:['Şirket açıklaması','#d58a20','Şirketin kendi döviz bazlı tablosundan (yatırımcı ilişkileri) alındı.'],fxs:['Sonar çevrimi','var(--p-calc)','KAP\'taki TL tablo dönem kuruyla dövize çevrildi (Sonar hesabı).']};
const PUB=document.documentElement.dataset.pub==='1';if(PUB)PROV.sr=['Şirket raporu','var(--p-sr)','Şirketin KAP\'ta yayımladığı finansal rapor.'];
const provOf=cl=>!cl?'na':cl.fx?cl.fx:PUB?(cl.src==='na'?'na':'sr'):cl.src==='kap'&&cl.note&&/uyuşmadı/.test(cl.note)?'fix':cl.src;
function lift(h){const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return h;const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;const L=(0.2126*r+0.7152*g+0.0722*b)/255;if(L>=0.32)return h;const t=L<0.18?.55:.35;const f=x=>Math.round(x+(255-x)*t);return 'rgb('+f(r)+','+f(g)+','+f(b)+')'}
const COS=DATA.companies, BY=Object.fromEntries(COS.map(c=>[c.t,c]));
const INS=c=>!!(c&&c.ins);const BANK=c=>!!(c&&c.bank);const NL=c=>!!(c&&c.nonlife);const PEERN={ANHYT:'Anadolu Hayat',AGESA:'AgeSA'};const NUMTR=n=>['Sıfır','Bir','İki','Üç','Dört','Beş','Altı','Yedi','Sekiz','Dokuz','On'][n]||String(n);
/* dönem özetleri arşivi: c.summaries (eski→yeni); c.summary = gösterilen (varsayılan en yeni) */
COS.forEach(c=>{if(!c.summaries)c.summaries=c.summary?[c.summary]:[];c.summaries.sort((a,b)=>a.p<b.p?-1:1);c.summary=c.summaries[c.summaries.length-1]||null});
/* kırılım: gelir ve kâr görünümleri — eksik olanlar gelir tablosundan türetilir (tek çeyrek) */
const MIXG=['revenue','product_units','product_yield','segment_revenue','operating_revenue','operating_revenue_detail','rent','calc_gelir'],MIXK=['adjusted_segment_ebitda','segment_gross_profit','segment_operating_profit','segment_net_profit','property_revaluation','calc_kar','calc_teknik'];
function mixPrep(c){c.mix=c.mix||[];const q=(m,p)=>{const cl=c.fin[m]?.[p];return cl?.q??null};const add=(meas,g,p)=>{if(Object.values(g).some(v=>v!=null))c.mix.push({p,k:'q',meas,g:Object.fromEntries(Object.entries(g).filter(([,v])=>v!=null)),u:'TRY',calc:1})};
  c.periods.forEach(p=>{
    if(c.fin.life_technical_profit){add('calc_teknik',{'Hayat teknik kârı':q('life_technical_profit',p),'Emeklilik teknik kârı':q('pension_technical_profit',p),'Yatırım gelirleri (teknik olmayan)':q('investment_income',p)},p);
      if(!c.mix.some(m=>MIXG.includes(m.meas)&&!m.calc))add('calc_gelir',{'Net kazanılmış prim':q('net_earned_premiums',p),'Yatırım gelirleri':q('investment_income',p)},p)}})}
COS.forEach(c=>{if(!c._lite)mixPrep(c)});
/* ---------- hafif veri (17 Kas 2026): açık sitede ağır alanlar (fin, rat, div, wc, kpi, mix, drivers…) sektör grubu dosyalarında (DATA.gf: grup → /veri/g/…json).
   Şirket, sektör, özet, haber ve karşılaştırma görünümleri açılmadan önce gereken grup(lar) indirilir (besle). Panelde veri bölünmez (c._lite yok). */
const GYUK=new Set(),GBEK={};
function grpYukle(g){if(!DATA.gf||!DATA.gf[g]||GYUK.has(g))return Promise.resolve();if(GBEK[g])return GBEK[g];
  GBEK[g]=fetch(DATA.gf[g]).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(M=>{Object.entries(M).forEach(([t,a])=>{const c=BY[t];if(!c)return;Object.assign(c,a);delete c._lite;delete c._sm;finPrep(c);mixPrep(c)});GYUK.add(g)}).catch(e=>{console.error('grup verisi alınamadı',g,e);delete GBEK[g];throw e});return GBEK[g]}
function gerekGrup(v){if(!DATA.gf)return [];if(v==='TEMETTU')return [...new Set([...tmtOku(),...pfOku()].map(x=>BY[x.t]?.grp).filter(g=>g&&DATA.gf[g]&&!GYUK.has(g)))];const G=new Set(),co=t=>{const c=BY[t];if(!c)return;G.add(c.grp);[c.peerOther,...(c.peers||[]).map(x=>x.co)].filter(Boolean).forEach(x=>BY[x]&&G.add(BY[x].grp))};
  if(BY[v])co(v);else if(v.startsWith('SEKTOR-')){const g=GRPS.find(g=>'SEKTOR-'+grpKey(g)===v);if(g)G.add(g)}
  else if(v.startsWith('OZET-'))co(v.slice(5).split('-')[0]);else if(v.startsWith('HABER-'))co(v.split('-')[1]);
  else if(v.startsWith('KARS-')){const x=v.split('-');co(x[1]);co(x[2])}
  else if(v==='KARSILASTIR'&&state.cmpg){const g=GRPS.find(g=>grpKey(g)===state.cmpg);if(g)G.add(g)}
  else if(v.startsWith('YAZI-')){const K=(DATA.yazilar||[]).find(k=>k.id===v.slice(5));(K?.tags||[]).forEach(co)}
  else if(v==='DENETIM')Object.keys(DATA.gf).forEach(g=>G.add(g));
  return [...G].filter(g=>DATA.gf[g]&&!GYUK.has(g))}
function setSum(c,p){c.summary=(p&&c.summaries.find(s=>s.p===p))||c.summaries[c.summaries.length-1]||null;return c.summary}
const tip=$('#tip');
function showTip(e,html){tip.innerHTML=html;tip.style.left='0px';tip.style.top='0px';tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight,G=14,M=8;let x=e.clientX+G;if(x+w>innerWidth-M)x=e.clientX-G-w;if(x<M)x=Math.min(M,innerWidth-w-M);let y=e.clientY+G;if(y+h>innerHeight-M)y=e.clientY-G-h;if(y<M)y=M;tip.style.left=x+'px';tip.style.top=y+'px'}
function hideTip(){tip.hidden=true}
/* aynı çeyrek vurgusu: üzerine gelinen dönemle aynı çeyreğin (aylıkta aynı ayın) bütün yılları --qh renginde, diğerleri silik */
function qkey(p,m){if(!p||p.length<7)return null;const mo=+p.slice(5,7);return m?'M'+mo:(mo%3?null:'Q'+mo/3)}
function qvaried(ps,m){return new Set(ps.map(p=>qkey(p,m)).filter(Boolean)).size>1}
function qbands(ps,m,X,w,y0,h){return ps.map((p,i)=>{const k=qkey(p,m);return k?`<rect class="qband" data-pk="${k}" x="${X(i).toFixed(1)}" y="${y0}" width="${w.toFixed(1)}" height="${h}"/>`:''}).join('')}
function qhSet(svg,k){if(!svg)return;svg.classList.toggle('qh-on',!!k);if(svg._qk===k)return;svg._qk=k;svg.querySelectorAll('[data-pk]').forEach(e=>e.classList.toggle('qm',!!k&&e.dataset.pk===k))}
const LOGOS=JSON.parse(document.getElementById('logos').textContent);
const state={view:'GIRIS',metric:{},mode:'q',sel:null,mix:{},peer:'net_profit|COMPANY'};

/* ---------- value helpers ---------- */
function val(c,m,p,mode){const cl=c.fin[m]?.[p];if(!cl)return null;if(BAL.has(m)||cl.kind==='b')return cl.v??null;if(mode==='q')return cl.q??null;return cl.v??null}
function series(c,m,mode){
  const P=c.periods;
  if(mode==='y'){const out=[];const years=[...new Set(P.map(p=>p.slice(0,4)))];years.forEach(y=>{const ps=P.filter(p=>p.startsWith(y));const last=ps[ps.length-1];const cl=c.fin[m]?.[last];out.push({p:last,label:y+(last.endsWith('12')?'':' (kısmi '+(+last.slice(5,7)/3)+'Ç)'),v:BAL.has(m)||cl?.kind==='b'?cl?.v:cl?.v,cl,partial:!last.endsWith('12')})});return out}
  return P.map(p=>({p,label:QS(p),v:val(c,m,p,mode),cl:c.fin[m]?.[p]}))
}
function counts(c){const k={sr:0,kap:0,pdf:0,calc:0,fix:0,ext:0,pend:0,na:0,co:0,fxs:0};if(c._lite&&c.ck){Object.entries(c.ck).forEach(([a,b])=>k[a]=(k[a]||0)+b);return k}Object.values(c.fin).forEach(o=>Object.values(o).forEach(cl=>{k[provOf(cl)]++}));return k}

/* ---------- small svg helpers ---------- */
function spark(vals,{w=200,h=30,color='var(--co-ui)',dots,labels,unit,ref}={}){
  const pts=vals.map((v,i)=>[i,v]).filter(d=>d[1]!=null);if(pts.length<2)return '<svg viewBox="0 0 200 30"></svg>';
  const rv=(ref||[]).filter(v=>v!=null&&isFinite(v));  // ref: sektör medyanı (kesikli çizgi)
  const xs=i=>4+i*(w-8)/(vals.length-1);const mn=Math.min(...pts.map(d=>d[1]),...rv),mx=Math.max(...pts.map(d=>d[1]),...rv);const ys=v=>h-4-(mx===mn?.5:(v-mn)/(mx-mn))*(h-8);
  let d='',seg=false;vals.forEach((v,i)=>{if(v==null){seg=false;return}d+=(seg?'L':'M')+xs(i).toFixed(1)+' '+ys(v).toFixed(1);seg=true});
  const area=`M${xs(pts[0][0])} ${h} `+pts.map(([i,v])=>`L${xs(i).toFixed(1)} ${ys(v).toFixed(1)}`).join(' ')+` L${xs(pts[pts.length-1][0])} ${h}Z`;
  const last=pts[pts.length-1];
  let dd='';if(dots)dots.forEach((c2,i)=>{if(c2&&vals[i]!=null)dd+=`<circle cx="${xs(i)}" cy="${ys(vals[i])}" r="2.4" fill="${c2}"/>`});
  let rd='',rs=false;if(ref)ref.forEach((v,i)=>{if(v==null||!isFinite(v)){rs=false;return}rd+=(rs?'L':'M')+xs(i).toFixed(1)+' '+ys(v).toFixed(1);rs=true});
  const meta=esc(JSON.stringify({v:vals,l:labels||vals.map(()=>''),u:unit||'',w,...(ref?{r:ref}:{})}));
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" data-spark="${meta}" style="cursor:crosshair"><line class="hv" x1="0" x2="0" y1="0" y2="${h}" stroke="var(--muted)" stroke-dasharray="2 2" vector-effect="non-scaling-stroke" opacity="0"/><path d="${area}" fill="${color}" fill-opacity=".12"/>${rd?`<path d="${rd}" fill="none" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`:''}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>${dd}<circle cx="${xs(last[0])}" cy="${ys(last[1])}" r="3" fill="${color}"/></svg>`
}
function niceTicks(mn,mx,n=4){if(mn===mx){mx=mn+1}const span=mx-mn,step0=span/n,mag=Math.pow(10,Math.floor(Math.log10(step0))),f=step0/mag,step=(f<1.5?1:f<3?2:f<7?5:10)*mag;const t=[];let v=Math.floor(mn/step+1e-9)*step;for(let i=0;i<60;i++){t.push(+v.toFixed(10));if(v>=mx-step*1e-6)break;v+=step}return t}


/* ---------- yakınlaştır / kaydır (tüm zaman grafikleri) ---------- */
const ZS={};
function zoomable(el,n,minN,draw,lab,{anchor=null,unit='dönem'}={}){
  const key=(typeof state!=='undefined'?state.view:'')+'|'+(el.id||'')+'|'+n+'|'+(lab?lab(0)+'~'+lab(n-1):'');
  const z=ZS[key]||(ZS[key]={a:0,b:n});z.n=n;z.minN=Math.min(minN,n);z.anchor=anchor;
  const clamp=(a,b)=>{if(a<0){b-=a;a=0}if(b>n){a-=b-n;b=n}return [Math.max(0,a),Math.min(n,b)]};
  const paint=()=>{const a=Math.round(z.a),b=Math.max(a+1,Math.round(z.b));draw(a,b);
    if(n<=z.minN)return;const zoomed=a>0||b<n;const t=document.createElement('div');t.className='zbar';
    t.innerHTML=`<span class="zr">${zoomed?esc(lab(a)+' – '+lab(b-1))+` <small>${b-a} / ${n} ${unit}</small>`:`<small class="zh">Tekerlekle yakınlaştır · yatay kaydır veya sürükle: ileri-geri</small>`}</span><span class="zb"><button type="button" data-z="-1" aria-label="Uzaklaştır" ${!zoomed?'disabled':''}>−</button><button type="button" data-z="1" aria-label="Yakınlaştır" ${b-a<=z.minN?'disabled':''}>+</button>${zoomed?'<button type="button" data-z="0">Tümünü göster</button>':''}</span>`;
    t.querySelectorAll('[data-z]').forEach(bt=>bt.onclick=()=>{const k=+bt.dataset.z;if(!k){z.a=0;z.b=n}else zoomBy(k>0?.7:1/.7,anchor==null?.5:anchor);paint()});el.appendChild(t)};
  const zoomBy=(f,fx)=>{const sp=z.b-z.a,ns=Math.max(z.minN,Math.min(n,sp*f));if(Math.abs(ns-sp)<1e-6)return false;const pv=z.a+fx*sp;[z.a,z.b]=clamp(pv-fx*ns,pv-fx*ns+ns);return true};
  const panBy=d=>{const sp=z.b-z.a;const [a,b]=clamp(z.a+d,z.a+d+sp);const ch=a!==z.a;z.a=a;z.b=b;return ch};
  const rp=(a0,b0)=>{if(Math.round(z.a)!==a0||Math.round(z.b)!==b0){hideTip();paint()}};
  el._zw={z,zoomBy,panBy,rp,anchor};paint();
  if(el._zb)return;el._zb=1;el.classList.add('zoomable');
  el.addEventListener('wheel',e=>{const Q=el._zw;if(!Q||Q.z.n<=Q.z.minN)return;const z=Q.z,r=el.getBoundingClientRect(),k=e.deltaMode===1?16:e.deltaMode===2?r.height:1;
    let dx=e.deltaX*k,dy=e.deltaY*k;if(e.shiftKey&&!dx){dx=dy;dy=0}
    const a0=Math.round(z.a),b0=Math.round(z.b);
    if(Math.abs(dx)>Math.abs(dy)){e.preventDefault();Q.panBy(dx/r.width*(z.b-z.a));Q.rp(a0,b0);return}
    if(!dy)return;const fx=Q.anchor==null?Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)):Q.anchor;
    if(Q.zoomBy(Math.exp(dy*(e.ctrlKey?.01:.002)),fx)){e.preventDefault();Q.rp(a0,b0)}else if(e.ctrlKey)e.preventDefault()},{passive:false});
  let px=null,moved=0;
  el.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.zbar'))return;px=e.clientX;moved=0});
  el.addEventListener('pointermove',e=>{const Q=el._zw;if(px==null||!Q)return;const d=e.clientX-px;if(!moved&&Math.abs(d)<6)return;
    if(!moved){moved=1;try{el.setPointerCapture(e.pointerId)}catch(_){}}const z=Q.z,a0=Math.round(z.a),b0=Math.round(z.b);px=e.clientX;Q.panBy(-d/el.getBoundingClientRect().width*(z.b-z.a));Q.rp(a0,b0)});
  const up=()=>{px=null;if(moved)el._drag=1;moved=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{if(el._drag){el._drag=0;e.stopPropagation();e.preventDefault()}},true);
}
function barChart(el,data,o){zoomable(el,data.length,4,(a,b)=>barChart0(el,data.slice(a,b),o),i=>data[i].label)}
function lineChart(el,seriesList,o={}){const L=o.labels||[];zoomable(el,L.length,3,(a,b)=>lineChart0(el,seriesList.map(s=>({...s,v:s.v.slice(a,b),mark:s.mark&&s.mark.slice(a,b),na:s.na&&s.na.slice(a,b)})),{...o,labels:L.slice(a,b),ps:o.ps&&o.ps.slice(a,b)}),i=>L[i])}
/* bar chart with provenance */
function barChart0(el,data,{fmt=fmtM,color='var(--co-ui)',height=260,noSel=0}={}){
  const W=Math.max(320,el.clientWidth||800),H=height,ml=58,mr=10,mt=12,mb=34;
  const vs=data.map(d=>d.v).filter(v=>v!=null);const mn=Math.min(0,...vs),mx=Math.max(0,...vs);const ticks=niceTicks(mn,mx);const t0=ticks[0],t1=ticks[ticks.length-1];
  const y=v=>mt+(t1-v)/(t1-t0)*(H-mt-mb);const bw=(W-ml-mr)/data.length;const x=i=>ml+i*bw;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Çubuk grafik">`;
  ticks.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-8}" y="${y(t)+4}" text-anchor="end">${esc(fmtC(t))}</text></g>`});
  s+=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)" stroke-width="1"/>`;
  const every=Math.ceil(data.length/(W<560?6:12));const QV=qvaried(data.map(d=>d.p||''));
  data.forEach((d,i)=>{const pv=provOf(d.cl);const bx=x(i)+bw*.16,bwid=Math.max(2,bw*.68);
    if(d.v==null){s+=`<rect x="${bx}" y="${mt}" width="${bwid}" height="${H-mt-mb}" fill="url(#hatch)" opacity=".55" data-i="${i}" class="bar"/>`}
    else{const yy=Math.min(y(d.v),y(0)),hh=Math.max(1,Math.abs(y(d.v)-y(0)));const fill=pv==='sr'||pv==='fxs'||pv==='co'?color:PROV[pv][1];s+=`<rect class="bar qb" ${QV&&qkey(d.p)?`data-pk="${qkey(d.p)}"`:''} data-i="${i}" x="${bx}" y="${yy}" width="${bwid}" height="${hh}" rx="1.5" fill="${fill}" ${d.partial?'fill-opacity=".55"':''}/>`;
      if(pv!=='sr'&&pv!=='fxs')s+=`<circle cx="${bx+bwid/2}" cy="${H-mb+8}" r="2.6" fill="${PROV[pv][1]}"/>`}
    if((i%every===0&&data.length-1-i>=every*.6)||i===data.length-1)s+=`<g class="axis"><text x="${x(i)+bw/2}" y="${H-6}" text-anchor="middle">${esc(d.label)}</text></g>`});
  s+=`<rect x="${ml}" y="${mt}" width="${W-ml-mr}" height="${H-mt-mb}" fill="transparent" class="hit"/><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="transparent"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--p-na)" stroke-width="2"/></pattern></defs></svg>`;
  el.innerHTML=s;const svg=el.querySelector('svg');
  svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();const xx=svgVX(svg,e.clientX,W);const i=Math.floor((xx-ml)/bw);if(i<0||i>=data.length){hideTip();qhSet(svg,null);return}const d=data[i],pv=provOf(d.cl);if(QV)qhSet(svg,qkey(d.p));
    showTip(e,`<div class="eyebrow">${esc(d.label)}</div><b>${d.v==null?(d.cl?.qna?'Çeyrek açıklanmadı':'Uygulanmaz'):esc(fmt(d.v))}</b><div style="margin-top:4px">${d.tip?esc(d.tip):`<span class="sw" style="background:${PROV[pv][1]}"></span> ${esc(PROV[pv][0])}`}${d.cl?.qs==='diff'?' · çeyrek, dönem farkından':d.cl?.qs==='cpi'?' · Ç4, TÜFE düzeltmeli fark':''}</div>${d.v==null&&d.cl?.qna?`<div class="note" style="margin-top:4px">${esc(d.cl.qna)}</div>`:''}${d.cl?.note?`<div class="note" style="margin-top:4px">${esc(d.cl.note)}</div>`:''}`)});
  svg.addEventListener('mouseleave',()=>{hideTip();qhSet(svg,null)});
  if(!noSel)svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect();const i=Math.floor((svgVX(svg,e.clientX,W)-ml)/bw);if(data[i]){state.sel={m:state.metric[state.view],p:data[i].p};renderMatrixSel()}});
}
function lineChart0(el,seriesList,{height=220,fmt=v=>nf(v),labels,ps,freq}={}){
  const W=Math.max(320,el.clientWidth||700),H=height,ml=52,mr=12,mt=10,mb=28;const n=labels.length;
  const all=seriesList.flatMap(s=>s.v.filter(v=>v!=null));if(!all.length){el.innerHTML='<p class="note">Veri yok.</p>';return}
  const ticks=niceTicks(Math.min(...all),Math.max(...all));const t0=ticks[0],t1=ticks[ticks.length-1];
  const x=i=>ml+(n<=1?0:i*(W-ml-mr)/(n-1)),y=v=>mt+(t1-v)/(t1-t0||1)*(H-mt-mb);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`;ticks.forEach(t=>{s+=`<line class="gridline" x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}"/><g class="axis"><text x="${ml-8}" y="${y(t)+4}" text-anchor="end">${esc(fmt(t))}</text></g>`});
  const every=Math.ceil(n/(W<560?5:10));labels.forEach((l,i)=>{if((i%every===0&&n-1-i>=every*.6)||i===n-1)s+=`<g class="axis"><text x="${x(i)}" y="${H-6}" text-anchor="middle">${esc(l)}</text></g>`});
  const QV=false;const stp=n<=1?20:(W-ml-mr)/(n-1);if(QV)s+=qbands(ps,freq==='m',i=>x(i)-stp/2,stp,mt,H-mt-mb);
  seriesList.forEach(sr=>{let d='',on=false;sr.v.forEach((v,i)=>{if(v==null){on=false;return}d+=(on?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);on=true});s+=`<path d="${d}" fill="none" stroke="${sr.color}" stroke-width="2" ${sr.dash?'stroke-dasharray="5 4"':''}/>`;sr.v.forEach((v,i)=>{if(v!=null&&(sr.mark?.[i]))s+=`<circle cx="${x(i)}" cy="${y(v)}" r="${sr.dash?4:3}" fill="${sr.mark[i]}" ${sr.dash?`stroke="${sr.color}" stroke-width="2"`:''}/>`})});
  if(QV)seriesList.forEach(sr=>sr.v.forEach((v,i)=>{const k=qkey(ps[i],freq==='m');if(v!=null&&k)s+=`<circle class="qdot" data-pk="${k}" cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" stroke="var(--panel)" stroke-width="1.5"/>`}));
  s+=`<line id="hl" x1="0" x2="0" y1="${mt}" y2="${H-mb}" stroke="var(--muted)" stroke-dasharray="3 3" opacity="0"/></svg>`;el.innerHTML=s;const svg=el.querySelector('svg'),hl=svg.querySelector('#hl');
  svg.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect();const xx=svgVX(svg,e.clientX,W);const i=Math.round((xx-ml)/((W-ml-mr)/(n-1||1)));if(i<0||i>=n){hideTip();qhSet(svg,null);return}if(QV)qhSet(svg,qkey(ps[i],freq==='m'));hl.setAttribute('x1',x(i));hl.setAttribute('x2',x(i));hl.setAttribute('opacity',1);
    showTip(e,`<div class="eyebrow">${esc(labels[i])}</div>`+seriesList.map(sr=>`<div><span class="sw" style="background:${sr.color}"></span> ${esc(sr.name)}: <b>${sr.v[i]==null?(sr.na?.[i]||'—'):esc(fmt(sr.v[i]))}</b></div>`).join(''))});
  svg.addEventListener('mouseleave',()=>{hideTip();hl.setAttribute('opacity',0);qhSet(svg,null)});
}
