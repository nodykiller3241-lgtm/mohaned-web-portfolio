(()=>{
'use strict'
const data=window.STUDIO_DATA, {fields,brands,highlight,phone,linktree,ai,total}=data;
const $=(s,q=document)=>q.querySelector(s), $$=(s,q=document)=>[...q.querySelectorAll(s)];
const main=$('#main'), nav=$('#nav'), popup=$('#popup'), doc=document.documentElement;
const field=s=>fields.find(f=>f.id===s), brand=s=>brands.find(b=>b.slug===s);
const find=k=>fields.find(f=>f.brands.includes(k));
const all=fields.flatMap(f=>f.brands);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const read=k=>{try{return localStorage.getItem('mm-'+k)}catch{}};
const save=(k,v)=>{try{localStorage.setItem('mm-'+k,v)}catch{}};
let lang=read('lang')==='ar'?'ar':'en',finish='marble',motion=!reduce.matches&&read('motion')!=='off';
const t=(en,ar)=>lang==='ar'?ar:en, tr=f=>t(f.title,f.ar);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const asset=s=>window.STUDIO_ASSET?window.STUDIO_ASSET(s):'assets/'+s;
const paths={
 menu:'<path d="M2 8h20M2 16h20"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
 chat:'<path d="M21 11.8a9 9 0 0 1-9.2 9c-1.5 0-3-.3-4.3-1l-5 1.4 1.5-4.8A9 9 0 1 1 21 11.8Z"/><path d="M8 12h.1m3.8 0h.1m3.8 0h.1" stroke-width="2.5"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',zoom:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5M7 10h6m-3-3v6"/>',
 spark:'<path d="M12 0C13.2 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z" stroke="none" fill="currentColor"/>',
 globe:'<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 fullscreen:'<path d="M9 3H3v6M15 3h6v6m0 6v6h-6m-6 0H3v-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.4"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
};
const ico=(n,s=20)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[n]+'</svg>';
const direction=()=>t('right','left');
const button=(attrs,s,cl='')=>'<button type="button" '+attrs+' class="'+cl+'">'+s+'</button>';
const action=(id,s,cl='',al='')=>button('data-do="'+id+'"'+(al?' aria-label="'+safe(al)+'"':''),s,cl);
const go=(id,s,cl='',extra='')=>'<a href="#'+id+'" class="'+cl+'" '+extra+'>'+s+'</a>';
const external=(url,s,cl='')=>'<a href="'+safe(url)+'" rel="noopener noreferrer" target="_blank" class="'+cl+'">'+s+'</a>';
const image=(path,alt='',cl='',prio='lazy',extra='')=>'<img class="'+cl+'" src="'+asset(path)+'" alt="'+safe(alt)+'" draggable="false" loading="'+prio+'" decoding="async" '+extra+'>';
const logo=()=>go('home',image('images/white.png',t('Mohaned Mohamed · Home','مهند محمد · الرئيسية'),'','eager'),'monogram');
const bName=b=>'<bdi lang="'+(/[\u0600-\u06FF]/.test(b.name)?'ar':'en')+'">'+safe(b.name)+'</bdi>';
const count=(n,kind='design')=>t(n+' '+kind+(n===1?'':'s'),n+' '+(kind==='design'?(n>2&&n<11?'تصميمات':'تصميمًا'):(n>2&&n<11?'علامات':'علامة')));
const wa=(b=null)=>'https://wa.me/'+phone+(b?'?text='+encodeURIComponent(t('Hi Mohaned, I saw your work for '+b.name+' and would like to discuss a project.','أهلًا مهند، شوفت شغلك مع '+b.name+' وحابب نتكلم عن مشروع.')):'');
const theme=()=>{$('.skip').textContent=t('Skip to content','انتقل إلى المحتوى');doc.dataset.motion=motion?'on':'off';doc.dir=t('ltr','rtl');doc.lang=lang};
const word=(s,c='')=>'<span class="mask '+c+'"><span>'+s+'</span></span>';
function part(){let s=location.hash.slice(1);return ['home','work','industries','about'].includes(s)||field(s)||brand(s)?s:'home'}
let route=part(), searchText='', observer, lastCaller, light, popKind='';
let busy=0, noticeTimer, postScroll=0;
const sounds=()=>action('motion','<i class="waves" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></i><span>'+ (motion?t('Motion on','الحركة مفعّلة'):t('Motion off','الحركة متوقّفة'))+'</span>','motion',motion?t('Turn motion off','إيقاف الحركة'):t('Turn motion on','تشغيل الحركة'));
const talk=(s=t('Let’s talk','تواصل معي'),cl='')=>action('contact',ico('chat',18)+s,'pill silver talk '+cl);
function navigation(){
 const links=go('work',t('Selected work','أعمال مختارة'))+go('industries',t('Industries','المجالات'))+go('about',t('About','عنّي'))+external(ai,ico('spark',15)+t('AI portfolio','أعمال الذكاء الاصطناعي'),'ai');
 nav.innerHTML='<div class="shell bar">'+logo()+'<nav aria-label="'+t('Main menu','القائمة الرئيسية')+'">'+links+'</nav><div class="tools">'+action('lang','<bdi lang="'+t('ar','en')+'">'+t('عربي','EN')+'</bdi>','lang',t('التبديل للعربية','Switch to English'))+talk()+action('menu',ico('menu',24),'icon hamb',t('Open menu','القائمة'))+'</div></div>';
 active(route)
}
function active(id){$$('nav a',nav).forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
function material(){
 return '<div class="finish" role="group" aria-label="'+t('Sculpture finish','خامة التمثال')+'">'+['marble','chrome'].map((f,i)=>button('data-finish="'+f+'" aria-pressed="'+(f===finish)+'"','<i></i>'+ (i?t('Chrome','كروم'):t('Marble','رخام')))).join('')+'</div>'
}
function hero(){
 return '<section class="hero" aria-label="'+t('Introduction','مقدمة')+'"><div class="shell heroInner">'+
 '<div class="exhibit"><div class="bust" data-stone="'+finish+'">'+image('images/marble.webp','','stone','eager','fetchpriority="high"')+image('images/chrome.webp','','metal','eager')+'<div class="lustre"></div><span class="spec"></span><i class="glow"></i></div></div>'+
 '<div class="intro"><div class="role cap">'+ico('spark',23)+t('Social Media Designer','مصمم سوشيال ميديا')+'</div>'+
 '<h1 aria-label="'+t('Mohaned Mohamed','مهند محمد')+'">'+word(t('MOHANED','مهند'))+word(t('MOHAMED','محمد'),'silverType')+'</h1>'+
 '<p>'+t('Social campaigns for <strong>'+brands.length+' brands</strong> across <strong>'+fields.length+' industries.</strong>','حملات سوشيال ميديا لـ<strong>'+brands.length+' براند</strong> في <strong>'+fields.length+' مجال.</strong>')+'</p>'+
 '<div class="actions">'+go('work',ico('layers',20)+t('Explore work','شاهد الأعمال'),'pill silver')+go('industries',ico('grid',18)+t('Browse industries','تصفّح المجالات'),'pill outline')+'</div></div>'+
 '<div class="heroFoot">'+sounds()+material()+'</div></div></section>'
}
function artImg(b,index,cl='',eager=false){
 const [w,h]=b.aspectRatios[index];
 return image('work/'+b.art[index]+'.jpg',b.name+' · '+t(b.tags[index],'تصميم '+(index+1)),cl,eager?'eager':'lazy','width="'+w+'" height="'+h+'"')
}
function highlights(){
 return '<section id="work" class="workSection whiteBlock"><div class="shell"><div class="headrow"><h2>'+t('SELECTED WORK','أعمال مختارة')+'</h2><div class="workOptions"><span class="quiet">'+t('10 campaigns','١٠ حملات')+'</span>'+action('layout',ico('grid',17)+t('View all','عرض الكل'),'link layout')+'<div class="steps">'+carouselButtons()+'</div></div></div>'+
 '<div class="film" tabindex="0" role="region" aria-label="'+t('Selected campaigns','حملات مختارة')+'">'+highlight.map((id,j)=>{
 const b=brand(id);return go(id,'<div class="preview">'+artImg(b,b.art.indexOf(data.first[j]),'',j<4)+'<span class="hoverDot">'+ico('plus',25)+'</span></div><div class="subhead"><div><h3>'+bName(b)+'</h3><p>'+tr(field(b.field))+'</p></div>'+ico('plus')+'</div>','feature reveal','style="--delay:'+(j%4)*60+'ms" data-source="work"')}).join('')+'</div><div class="sliderTrack"><i></i></div></div></section>'
}
const carouselButtons=()=>action('previous',ico(t('left','right')),'icon circle',t('Previous campaigns','الحملات السابقة'))+action('following',ico(direction()),'icon circle',t('Next campaigns','الحملات التالية'));
const synonyms=['agriculture food dates produce fresh citrus تمور زراعة فاكهة أغذية اغذيه برتقال','مطعم مطاعم حلويات طعام كافيه مخبوزات restaurant bakery café','شحن توصيل نقل دولي logistics freight courier','معدات ثقيلة نقل لوابد لوجستيات transport logistics cranes trucks','السيارات صيانة قطع غيار دراجات موتوسيكلات car garage motorcycle','تساقط الشعر شعر عناية haircare','appliances electrical air conditioning الأجهزة الكهربائية تكييف','finance تمويل شخصي عقاري مالي خدمات مالية قروض','نظافة تنظيف منازل منزلية cleaning home','medical عيادة عيادات تجميل صحة طب اسنان','kids play children اطفال ترفيه ملاهي','الأدوات معدات شبكات عدد tools cables gaming','منتجات منزلية تجزئة منظفات أغذية قهوة بلاستيك products retail packaging','سفر سياحة طيران عمرة رحلات trips airline','جمعية تبرعات جمعيات خيرية آبار donation water','عود عطر العطور بخور perfume oud fragrances','ساعات حلي ذهب مجوهرات jewelry jewellery accessories','مقاولات انشاءات هندسة مباني بناء صيانة contractor construction','مستحضرات تجميل عناية شخصية صيدلية البشرة cosmetics beauty skincare'];
const also={albehery:'el behery al behery',lowbed:'لوبيد لوبد ستيشن low bed station',koliandro:'كولياندرو كولديرانو',zardaki:'الزردكي',noormed:'نور ميد',levisage:'لي فيزاج',sheikha:'شيخة العود والعود',khamsa:'خمسه وخميسه',aljouna:'الجونه',sonaa:'صناع الحياه',itqan:'مسار الإتقان',wtv:'دبليو تي في'};
const fold=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,'').replace(/[ة]/g,'ه').replace(/ى/g,'ي').replace(/[^a-z0-9\u0621-\u064a]/g,'');
const byIndustry=f=>f.brands.reduce((n,s)=>n+brand(s).art.length,0);
function directory(){
 return '<section id="industries" class="directory"><div class="shell"><div class="headrow"><h2>'+t('INDUSTRIES','المجالات')+'</h2>'+
 '<div class="searchbar">'+ico('search',21)+'<input id="query" type="search" autocomplete="off" aria-label="'+t('Search by industry or brand','البحث باسم المجال أو البراند')+'" placeholder="'+t('Find an industry or brand','ابحث باسم المجال أو البراند')+'" value="'+safe(searchText)+'">'+action('clear',ico('close'),'icon',t('Clear search','مسح البحث'))+'<kbd>/</kbd></div></div>'+
 '<div class="results"><div class="matches"></div><div class="fieldGrid">'+fields.map((f,i)=>go(f.id,'<small class="serial" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</small><div class="object">'+image('icons/'+f.id+'.jpg','','prop','lazy','data-icon="'+f.id+'"')+'</div><h3>'+tr(f)+'</h3><span>'+count(f.brands.length,'brand')+' <i> / </i> '+count(byIndustry(f))+'</span>','tile','data-field="'+f.id+'"')).join('')+
 action('contact',ico('spark',33)+'<strong>'+t('LET’S WORK<br>TOGETHER','خلّينا نشتغل<br>مع بعض')+'</strong>','getIn')+'</div></div><div class="sr" aria-live="polite" id="amount"></div></div></section>'
}
function filter(){
 const raw=searchText.trim().split(/\s+/).map(fold).filter(Boolean);
 const match=s=>!!raw.length&&raw.every(word=>fold(s).includes(word));
 const bs=brands.filter(b=>match([b.name,b.alias,also[b.slug]||'',b.slug].join(' ')));
 let n=0;$$('[data-field]').forEach((el,i)=>{
  const f=fields[i];const terms=f.brands.map(k=>[brand(k).name,brand(k).alias,also[k]||'',k].join(' ')).join(' ');
  el.hidden=!!searchText.trim()&&!match([f.title,f.ar,synonyms[i],terms].join(' ')); if(!el.hidden)n++
 });
 $('#query').dir=/[\u0600-\u06ff]/.test(searchText)?'rtl':t('ltr','rtl');
 $('.getIn').hidden=!!searchText.trim();$('.searchbar').classList.toggle('typed',!!searchText);
 $('#amount').textContent=t(n+(n===1?' industry':' industries')+(bs.length?', '+bs.length+' matching brand'+(bs.length===1?'':'s'):''),n+' مجال'+(bs.length?'، '+bs.length+' نتيجة للبراندات':''));
 $('.matches').innerHTML=bs.length?'<div class="byBrand">'+bs.map(b=>go(b.slug,bName(b)+ico(direction(),16),'found','data-source="industries"')).join('')+'</div>':n?'':'<div class="empty"><h3>'+t('No matches found','مفيش نتائج بالاسم ده')+'</h3><p>'+t('Try an industry or brand name in Arabic or English.','جرّب اسم مجال أو براند بالعربي أو الإنجليزي.')+'</p>'+action('clear',t('Show all industries','عرض كل المجالات'),'pill silver')+'</div>';
}
function end(){
 return '<footer><div class="shell"><div class="final"><div><div class="role cap">'+ico('spark')+t('Available for freelance projects','متاح لمشاريع جديدة')+'</div><h2>'+t('LET’S WORK<br>TOGETHER','خلّينا نشتغل<br>مع بعض')+'</h2><div class="actions">'+external(wa(),ico('chat')+t('WhatsApp','واتساب'),'pill silver')+external(linktree,'Linktree','pill outline')+'</div></div>'+image('images/chrome.webp','','endBust')+'</div><div class="baseline">'+logo()+'<span dir="ltr">Mohaned Mohamed © 2026</span>'+external(ai,ico('spark',16)+t('AI portfolio','أعمال الذكاء الاصطناعي'),'ai')+go('home',t('Back to top','أول الصفحة'))+'</div></div></footer>'
}
function about(){
 return '<section id="about" class="whiteBlock"><div class="shell bio"><div><h2>'+t('ABOUT ME','عنّي')+'</h2><p>'+t('I’m Mohaned Mohamed, a social media designer. I turn products and services into campaigns, from the first visual idea to the last post.','أنا مهند محمد، مصمم سوشيال ميديا. بحوّل فكرة المنتج أو الخدمة لحملة متكاملة، من أول فكرة بصرية لآخر بوست.')+'</p><p>'+t('My work spans '+total+' designs for '+brands.length+' brands, from heavy equipment and logistics to fragrance and food.','هنا هتلاقي '+total+' تصميم لـ'+brands.length+' براند، من المعدات الثقيلة والنقل للعطور والأغذية.')+'</p>'+external(ai,ico('spark',19)+t('Explore my AI portfolio','شوف شغلي بالذكاء الاصطناعي'),'pill dark')+'</div>'+
 action('cover',image('images/cover.jpg',t('Original portfolio cover','غلاف البورتفوليو الأصلي'))+'<span>'+ico('fullscreen',18)+'</span>','signatureArt')+'</div></section>'
}
function up(dest,s){return go(dest,ico(t('left','right'),18)+s,'back','data-back="1"')}
function industry(f){
 const next=fields[(fields.indexOf(f)+1)%fields.length];
 return '<section class="fieldView"><div class="shell">'+up('industries',t('All industries','كل المجالات'))+
 '<div class="fieldHero"><div><div class="cap">'+count(f.brands.length,'brand')+' &nbsp; / &nbsp; '+count(byIndustry(f))+'</div><h1>'+tr(f)+'</h1><p>'+t(f.ar,f.title)+'</p></div>'+
 image('icons/'+f.id+'.jpg','','largeIcon','eager','data-icon="'+f.id+'"')+'</div></div>'+
 '<div class="brandRail size'+f.brands.length+(f.rail?' hasRail':'')+'"><div class="shell logos">'+f.brands.map(s=>{
  const b=brand(s);return go(s,'<div class="symbol">'+image('brand/'+s+'.png','','','eager','style="width:'+Math.min(190,98*b.aspect,100*Math.sqrt(b.aspect))+'px"')+'</div><h3>'+bName(b)+'</h3><span>'+count(b.art.length)+ico(direction(),14)+'</span>','brandLink','data-source="'+f.id+'"')
 }).join('')+'</div></div><div class="shell footnav">'+go('industries',ico('grid',16)+t('Industries','المجالات'))+go(next.id,tr(next)+ico(direction(),16),'','data-source="industries"')+'</div></section>'+end()
}
function brandPage(b){
 const f=field(b.field),from=history.state?.from,fromFeatured=from==='work',next=fromFeatured?highlight[(highlight.indexOf(b.slug)+1)%10]:all[(all.indexOf(b.slug)+1)%all.length];
 const services=b.slug==='lowbed'?t('Art Direction · Social Media Design · Motion Graphics','إخراج فني · تصميم سوشيال ميديا · موشن جرافيك'):t('Social Media Design','تصميم سوشيال ميديا');
 return '<article class="project whiteBlock"><div class="shell"><div class="crumbs">'+up(from||f.id,fromFeatured?t('Selected work','أعمال مختارة'):from==='industries'?t('Search results','نتائج البحث'):tr(f))+
  (from!==f.id?go(f.id,tr(f)+ico('grid',15),'parentField','data-source="industries"'):'')+'</div>'+
 '<div class="projectHead"><div><div class="cap">'+count(b.art.length)+'</div><h1>'+bName(b)+'</h1></div><div><p>'+t(b.desc,b.ar)+'</p><small>'+services+'</small></div></div>'+
 '<div class="folio">'+b.groups.map((g,j)=>{
 const dimensions=g.art.map(a=>b.aspectRatios[b.art.indexOf(a)]),r=dimensions.map(([w,h])=>w/h);
 return '<section class="row pieces'+g.art.length+' '+(r[0]<.65?'vertical':'')+'">'+(g.art.length===1?'<p>'+t(g.title,b.ar)+'</p>':'')+
 g.art.map((a,i)=>{
  const idx=b.art.indexOf(a),label=t(b.tags[idx],'تصميم '+(idx+1));
  return '<button class="poster reveal" data-art="'+idx+'" style="--ratio:'+r[i]+';--delay:'+i*60+'ms" aria-label="'+t('Enlarge ','تكبير ')+safe(label)+'"><span>'+artImg(b,idx,'',j===0)+'<i>'+ico('zoom')+'</i></span><small>'+safe(label)+'</small></button>'}).join('')+'</section>'
 }).join('')+'</div><div class="nextRow">'+talk(t('Discuss a similar project','نتكلم عن مشروع مشابه'),'invert')+
 go(next,'<span>'+t(fromFeatured?'Next project':'Next brand',fromFeatured?'المشروع التالي':'البراند التالي')+'</span><strong>'+bName(brand(next))+'</strong>'+ico(direction(),26),'follow','data-source="'+(fromFeatured?'work':brand(next).field)+'"')+'</div></div></article>'+end()
}
const isHome=r=>!field(r)&&!brand(r)
function progress(){
 const film=$('.film'); if(!film)return;
 const dist=film.scrollWidth-film.clientWidth,offset=Math.abs(film.scrollLeft)
 $('.sliderTrack i').style.width=100*film.clientWidth/Math.max(1,film.scrollWidth)+'%';
 $('.sliderTrack i').style.insetInlineStart=100*offset/Math.max(1,film.scrollWidth)+'%';
 $('[data-do="previous"]').disabled=offset<=2;$('[data-do="following"]').disabled=offset>=dist-2;
}
function position(){
 const y=scrollY;
 nav.classList.toggle('down',y>8)
 if(!isHome(route))return;
 const hero=$('.hero');
 if(hero&&motion&&y<hero.offsetHeight+80)hero.style.setProperty('--scroll',Math.min(1,y/hero.offsetHeight))
 active(['about','industries','work'].find(s=>$('#'+s)?.getBoundingClientRect().top<innerHeight*.37)||'home');
}
function observe(){
 observer?.disconnect()
 if(motion&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){
    if(!e.target.classList.contains('sharedPoster'))e.target.classList.add('appear')
    observer.unobserve(e.target)
   }
  }),{rootMargin:'56px 0px',threshold:0.01})
  $$('.reveal,.tile,.bio,.final,.brandLink').forEach((e,i)=>{if(e.classList.contains('tile'))e.style.setProperty('--delay',(i%4)*45+'ms');observer.observe(e)})
 }
}
function snapshot(){
 if(popKind)return;
 history.replaceState({...history.state,route,y:scrollY,film:$('.film')?.scrollLeft||0,query:searchText,layout:$('.workSection')?.classList.contains('expanded')||false},'');
}
function expand(on){
 $('.workSection').classList.toggle('expanded',on);
 $('.layout').innerHTML=ico(on?'layers':'grid',17)+(on?t('Carousel','شريط'):t('View all','عرض الكل'));
 $('.layout').setAttribute('aria-pressed',on);
 progress()
}
function anchor(id,instant=false){
 const el=$('#'+id)
 const to=el?el.getBoundingClientRect().top+scrollY-nav.offsetHeight+1:0
 window.scrollTo({top:Math.max(0,to),behavior:motion&&!instant?'smooth':'instant'})
}
function render(s,restore=false){
 theme();navigation();
 const b=brand(route), f=field(route);
 const brandTitle=b?b.name:f?tr(f):t('Social Media Designer','مصمم سوشيال ميديا');
 document.title=t('Mohaned Mohamed','مهند محمد')+' · '+brandTitle;
 doc.dataset.page=b?'brand':f?'field':'home';
 main.innerHTML=b?brandPage(b):f?industry(f):hero()+highlights()+directory()+about()+end();
 if(!b&&!f){
  filter();expand(!!s?.layout);$('.film').addEventListener('scroll',progress,{passive:true});
  if(s?.film)$('.film').scrollLeft=s.film;
  progress();
 }
 const focus=s?.focus?document.getElementById(s.focus):null
 main.focus({preventScroll:true});
 if(restore&&s?.y!=null)window.scrollTo({top:s.y,behavior:'instant'});
 else if(isHome(route))anchor(route,true);else window.scrollTo({top:0,behavior:'instant'});
 if(focus)focus.focus({preventScroll:true});
 position();observe()
}
function transition(change,common,back=false){
 const ix=++busy;
 const shared=()=>{
  if(!common)return;
  const card=brand(common)
  const e=card?$('.feature[href="#'+common+'"] img')||$('[data-art="0"] img'):$('[data-icon="'+common+'"]')
  if(e&&!e.closest('[hidden]')){
   const r=e.getBoundingClientRect()
   if(r.bottom>nav.offsetHeight && r.top<innerHeight && r.left<innerWidth && r.right>0){
    e.style.viewTransitionName=card?'campaign':'sector'
    if(card)e.closest('.reveal').classList.add('sharedPoster')
   }
  }
 }
 if(!motion){change();return}
 if(document.startViewTransition){
  shared();doc.dataset.toward=back?'back':'in';
  const anim=document.startViewTransition(()=>{change();shared()});
  anim.finished.catch(()=>{}).finally(()=>{if(ix===busy){$$('[data-icon],.sharedPoster img').forEach(e=>e.style.viewTransitionName='');$$('.sharedPoster').forEach(e=>e.classList.remove('sharedPoster'))}})
 }else {
  const panel=$('.curtain');panel.classList.remove('drop');void panel.offsetHeight;panel.classList.add('drop');setTimeout(()=>{if(ix===busy)change()},190)
 }
}
function visit(dest,from,back=false,replaceMenu=false){
 if(back&&(history.state?.parent===dest||history.state?.origin===dest)){history.back();return}
 const old=route;
 if(!replaceMenu) snapshot()
 let source=from||(brand(dest)?brand(dest).field:field(dest)?'industries':'');
 const move=()=>{
  const s={route:dest,from:source,parent:old,query:searchText,origin:isHome(old)?from:null}
  if(replaceMenu || old===dest) history.replaceState(s,'','#'+dest)
  else history.pushState(s,'','#'+dest)
  route=dest
 }
 if(isHome(old)&&isHome(dest)){
  move();anchor(dest);return
 }
 const common=isHome(old)&&(field(dest)||from==='work')?dest:isHome(dest)&&field(old)?old:null;
 transition(()=>{move();render(history.state)},common,back)
}
function restore(s){
 const old=route,next=part();
 if(popKind){hideInstant();if(old===next)return}
 if(s?.modal&&old===next){openPanel(s.modal,s.number||0,true);return}
 searchText=s?.query||'';
 const run=()=>{route=next;render(s,true)}
 if(isHome(old)&&isHome(next)){run();return}
 transition(run,isHome(next)&&(field(old)||highlight.includes(old))?old:isHome(old)&&(field(next)||s?.from==='work')?next:null,true)
}
function notify(text){const n=$('.notice');if(popup.open)popup.append(n);n.textContent=text;n.classList.add('shown');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('shown'),2000)}
function setMotion(state,remember=true){motion=state;theme();if(remember)save('motion',motion?'on':'off');
 $$('.motion').forEach(b=>b.outerHTML=sounds());observe();position()}
function flip(f){
 if(f===finish)return
 finish=f;const bust=$('.bust')
 bust.dataset.stone=f;$$('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.finish===f));
 if(motion){$('.lustre').getAnimations().forEach(a=>a.cancel());$('.lustre').animate([{transform:'translateX(-10%) skewX(-16deg)',opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.68},{transform:'translateX(110%) skewX(-16deg)',opacity:0}],{duration:700,easing:'cubic-bezier(.66,0,.27,1)',direction:f==='chrome'?'normal':'reverse'})}
}
function closeBtn(){return action('close',ico('close',24),'icon close',t('Close','إغلاق'))}
function contact(){
 const b=brand(route);
 return '<div class="panel contactBox">'+closeBtn()+'<div class="contactArt">'+image('images/chrome.webp','','','eager')+'</div><div class="dialogCopy"><div class="cap">'+t('Mohaned Mohamed','مهند محمد')+'</div><h2>'+t('LET’S TALK','خلّينا نتكلم')+'</h2><p>'+ (b?t('Have a project like ','عندك مشروع زي ')+bName(b)+t('? Let’s discuss it.','؟ احكيلي عنه.'):t('Available for freelance projects and remote collaborations.','متاح لمشاريع مستقلة وتعاون عن بُعد.'))+'</p>'+
 external(wa(b),ico('chat',20)+t('Chat on WhatsApp','اتواصل على واتساب'),'pill silver')+
 '<div class="phone"><span dir="ltr">+20 114 550 8140</span>'+action('copy',ico('copy',17),'icon',t('Copy number','نسخ الرقم'))+'</div>'+
 '<div class="altLinks">'+external(linktree,'Linktree')+external(ai,ico('spark',15)+t('AI portfolio','أعمال الذكاء الاصطناعي'),'ai')+'</div></div></div>'
}
function menu(){
 return '<div class="panel menuBox">'+closeBtn()+logo()+'<nav>'+go('home',t('Home','الرئيسية'))+go('work',t('Selected work','أعمال مختارة'))+go('industries',t('Industries','المجالات'))+go('about',t('About me','عنّي'))+external(ai,ico('spark',22)+t('AI portfolio','أعمال الذكاء الاصطناعي'),'ai')+'</nav>'+sounds()+'</div>'
}
function lightbox(idx,cover){
 const b=brand(route)
 light={b,idx,cover,zoom:1,x:0,y:0};
 return '<div class="viewer"><div class="viewTop"><h3>'+(cover?t('Original portfolio','البورتفوليو الأصلي'):bName(b))+'</h3><div class="vTools">'+action('zoom',ico('zoom',23),'icon',t('Zoom','تكبير'))+closeBtn()+'</div></div>'+
 '<div class="stage"></div><div class="viewBottom">'+action('prevArt',ico('left',23),'circle icon',t('Previous','السابق'))+'<div class="counter" aria-live="polite"></div>'+action('nextArt',ico('right',23),'circle icon',t('Next','التالي'))+'</div></div>'
}
function showArt(offset=0){
 const {b,cover}=light,n=cover?2:b.art.length;
 light.idx=(light.idx+offset+n)%n;light.zoom=1;light.x=light.y=0;
 const idx=light.idx
 const stage=$('.stage');stage.classList.remove('zoomed')
 stage.innerHTML=cover?image('images/'+(idx===0?'cover':'closing')+'.jpg',idx===0?'Cover':'Contact','full','eager'):artImg(b,idx,'full',true);
 $('.counter').innerHTML='<bdi>'+(idx+1)+' / '+n+'</bdi><span>'+ (cover?t(idx?'Contact':'Cover',idx?'ختام':'غلاف'):t(safe(b.tags[idx]),'تصميم '+(idx+1)))+'</span>';
 $('[data-do="zoom"]').innerHTML=ico('zoom',23)
 $('[data-do="zoom"]').setAttribute('aria-label',t('Zoom in','تكبير'))
 const pic=$('.full')
 const size=cover?[16,9]:b.aspectRatios[idx]
 pic.style.aspectRatio=size[0]+' / '+size[1]
 pic.style.width='min(100%, '+(100*size[0]/size[1])+'cqh)'
 if(motion){
  const src=$('[data-art="'+idx+'"] img')||$('.signatureArt img')
  let r=src?.getBoundingClientRect()
  if(!offset&&r&&r.bottom>0&&r.top<innerHeight){
   const q=pic.getBoundingClientRect()
   pic.animate([{transform:'translate('+(r.left+r.width/2-q.left-q.width/2)+'px,'+(r.top+r.height/2-q.top-q.height/2)+'px) scale('+(q.width?r.width/q.width:.6)+')',opacity:.6},{transform:'none',opacity:1}],{duration:330,easing:'cubic-bezier(.2,.8,.15,1)'})
  }else pic.animate([{opacity:.28,transform:'translateX('+(offset*50)+'px)'},{opacity:1,transform:'none'}],{duration:235,easing:'ease-out'})
 }
 if(history.state?.modal)history.replaceState({...history.state,number:idx},'')
 if(!cover){const warm=new Image();warm.src=asset('work/'+b.art[(idx+1)%n]+'.jpg')}
}
function zoomAt(e){
 if(!light)return;
 const target=$('.stage'),r=target.getBoundingClientRect(),inward=light.zoom===1;
 light.zoom=inward?2.2:1;light.x=inward&&e?(r.x+r.width/2-e.clientX)*1.2:0;light.y=inward&&e?(r.y+r.height/2-e.clientY)*1.2:0;
 target.classList.toggle('zoomed',inward);$('[data-do="zoom"]').innerHTML=ico(inward?'minus':'zoom',23);
 $('[data-do="zoom"]').setAttribute('aria-label',inward?t('Zoom out','تصغير'):t('Zoom in','تكبير'))
 applyZoom()
}
function applyZoom(){
 const p=$('.full'),area=$('.stage')
 if(!p)return;
 const dx=Math.max(0,(p.offsetWidth*light.zoom-area.offsetWidth)/2),dy=Math.max(0,(p.offsetHeight*light.zoom-area.offsetHeight)/2)
 light.x=Math.max(-dx,Math.min(dx,light.x));light.y=Math.max(-dy,Math.min(dy,light.y))
 p.style.transform='translate3d('+light.x+'px,'+light.y+'px,0) scale('+light.zoom+')'
}
function openPanel(kind,number=0,popped=false){
 if(popKind)return
 lastCaller=document.activeElement
 if(!popped){snapshot();history.pushState({...history.state,modal:kind,number},'')}
 popKind=kind;popup.className=kind;
 popup.setAttribute('aria-label',kind==='menu'?t('Menu','القائمة'):kind==='contact'?t('Contact','تواصل'):t('Design viewer','معاينة التصميم'))
 popup.innerHTML=kind==='menu'?menu():kind==='contact'?contact():lightbox(number,kind==='cover');
 doc.classList.add('modalOpen');popup.showModal();$('.close',popup).focus({preventScroll:true})
 if(light)showArt()
}
function hideInstant(){
 if(!popKind)return;popKind='';light=null;pointer=null;if($('.notice',popup)){const n=$('.notice',popup);n.classList.remove('shown');document.body.append(n)}popup.close();popup.innerHTML='';doc.classList.remove('modalOpen')
 if(lastCaller?.isConnected)lastCaller.focus({preventScroll:true})
}
function closePanel(){
 if(!popKind)return;
 if(history.state?.modal){history.back()}else hideInstant()
}
let pointer=null
popup.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
popup.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.stage')||!light)return;
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,u:light.x,v:light.y}
 $('.stage').setPointerCapture(e.pointerId)
})
popup.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId||!light||light.zoom<=1)return
 $('.stage').classList.add('dragging')
 light.x=pointer.u+e.clientX-pointer.x;light.y=pointer.v+e.clientY-pointer.y;applyZoom()
})
popup.addEventListener('pointercancel',()=>{pointer=null;$('.stage')?.classList.remove('dragging')})
popup.addEventListener('pointerup',e=>{
 if(!light||!pointer||e.pointerId!==pointer.id)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
 $('.stage').classList.remove('dragging')
 if(Math.hypot(dx,dy)<9){const r=$('.full').getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)zoomAt(e);else closePanel()}
 else if(light.zoom===1&&Math.abs(dx)>43&&Math.abs(dx)>Math.abs(dy))showArt(dx<0?1:-1)
 else if(light.zoom===1&&dy>98&&dy>Math.abs(dx))closePanel()
})
function copyNumber(){
 const done=()=>notify(t('Number copied','تم نسخ الرقم'))
 const old=()=>{const el=document.createElement('textarea');el.value='+'+phone;popup.append(el);el.select();if(document.execCommand('copy'))done();else notify('+'+phone);el.remove()}
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText('+'+phone).then(done,old);else old()
}
function handleAction(id){
 switch(id){
  case 'lang':snapshot();lang=t('ar','en');save('lang',lang);render(history.state,true);break;
  case 'motion':setMotion(!motion);break;
  case 'previous':case 'following':{
   const f=$('.film'),d=$('.feature').getBoundingClientRect().width+parseFloat(getComputedStyle(f).columnGap)
   f.scrollBy({left:(id==='previous'?-1:1)*t(1,-1)*d*Math.max(1,Math.floor((f.clientWidth+25)/d)),behavior:motion?'smooth':'instant'});break
  }
  case 'layout':{
   const grid=$('.workSection'), opening=!grid.classList.contains('expanded')
   const items=$$('.feature')
   const before=items.map(e=>e.getBoundingClientRect())
   expand(opening)
   if(motion)items.forEach((el,i)=>{
    const a=before[i],z=el.getBoundingClientRect()
    if(z.y>=innerHeight||z.right<=0||z.left>=innerWidth)return
    const wasVisible=a.left<innerWidth&&a.right>0&&a.top<innerHeight
    el.animate([wasVisible?{translate:(a.left-z.left)+'px '+(a.top-z.top)+'px'}:{translate:'0 22px',opacity:0},{translate:'0 0',opacity:1}],{duration:430,delay:wasVisible?0:(i%4)*30,easing:'cubic-bezier(.2,.8,.2,1)'})
   })
   break
  }
  case 'clear':$('#query').value=searchText='';filter();$('#query').focus({preventScroll:true});break;
  case 'contact':case 'menu':case 'cover':openPanel(id);break;
  case 'close':closePanel();break;
  case 'copy':copyNumber();break;
  case 'prevArt':showArt(-1);break;
  case 'nextArt':showArt(1);break;
  case 'zoom':zoomAt();break
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do],[data-art],[data-finish],a[href^="#"]')
 if(e.target===popup){closePanel();return}
 if(!target)return
 if(target.hasAttribute('data-art')){openPanel('art',+target.dataset.art);return}
 if(target.dataset.finish){flip(target.dataset.finish);return}
 if(target.dataset.do){handleAction(target.dataset.do);return}
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault();let dest=target.hash.slice(1)
 if(dest==='main'){main.focus();return}
 const fromMenu=!!popKind
 if(fromMenu)hideInstant()
 visit(dest,target.dataset.source,!!target.dataset.back,fromMenu)
})
document.addEventListener('input',e=>{
 if(e.target.id==='query'){searchText=e.target.value;filter()}
})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
 if(light){if(['ArrowRight','ArrowLeft','+','=','-'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))showArt(e.key==='ArrowRight'?1:-1);else if((e.key==='-')===(light.zoom>1))zoomAt()}return}
 if(popKind)return
 if(e.target.id==='query'){
  if(e.key==='Escape'){e.preventDefault();handleAction('clear')}
  if(e.key==='Enter'){e.preventDefault();($('.found')||$('.tile:not([hidden])'))?.click()}
 }else if(e.key==='/'){
  e.preventDefault();if(!isHome(route)){visit('industries');setTimeout(()=>$('#query')?.focus(),530)}else{anchor('industries',true);$('#query')?.focus({preventScroll:true})}
 }
})
document.addEventListener('pointermove',e=>{
 if(!motion||e.pointerType!=='mouse'||popKind)return
 const panel=e.target.closest('.hero')
 if(panel){
  const r=panel.getBoundingClientRect();
  panel.style.setProperty('--x',((e.clientX-r.x)/r.width-.5).toFixed(4));panel.style.setProperty('--y',((e.clientY-r.y)/r.height-.5).toFixed(4))
 }
 let node=e.target.closest('.feature,.tile,.pill')
 if(node){let r=node.getBoundingClientRect();node.style.setProperty('--mx',(e.clientX-r.left)+'px');node.style.setProperty('--my',(e.clientY-r.top)+'px');node.style.setProperty('--turn',(e.clientX-r.left-r.width/2)*.065+'deg');node.style.setProperty('--dx',(e.clientX-r.left-r.width/2)+'px');node.style.setProperty('--dy',(e.clientY-r.top-r.height/2)+'px')}
},{passive:true})
window.addEventListener('scroll',()=>{if(!postScroll)postScroll=requestAnimationFrame(()=>{postScroll=0;position()})},{passive:true})
window.addEventListener('resize',()=>{progress();position();if(light)applyZoom()})
if(reduce.addEventListener)reduce.addEventListener('change',e=>setMotion(!e.matches&&read('motion')!=='off',false))
history.scrollRestoration='manual';
window.addEventListener('popstate',e=>restore(e.state));
history.replaceState({route,from:brand(route)?.field||null},'');
render(history.state)
})()
