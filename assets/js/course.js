'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const {index,labels:t,search,langs} = JSON.parse($('#data').textContent);
  const root = document.documentElement;
  const rtl = root.dir === 'rtl';
  const fallback = {};
  function temporary() {
    all('[data-local]').forEach(node => node.textContent=t.temporary);
  }
  function get(key) {
    try {return fallback[key] ?? localStorage.getItem('clay.'+key) ?? ''}
    catch {temporary(); return fallback[key] || ''}
  }
  function put(key,value) {
    fallback[key]=value;
    try {localStorage.setItem('clay.'+key,value)}
    catch {temporary()}
  }
  function obj(key,empty) {
    try {return JSON.parse(get(key)) ?? empty}
    catch {return empty}
  }
  function applyTheme(mode) {
    if (!['light','dark','system'].includes(mode)) mode='system';
    root.dataset.theme=mode;
    $('#theme').value=mode;
    $('#themeLabel').textContent=$('#theme').selectedOptions[0].textContent;
  }
  applyTheme(get('theme'));
  $('#theme').onchange=e=>{put('theme',e.target.value);applyTheme(e.target.value)};
  $('#lang').onchange=e=>{
    let lang=e.target.value;
    put('lang',lang);
    if(lang==='auto')lang=(navigator.languages?.[0]||navigator.language||'en').split(/[-_]/)[0].toLowerCase();
    if(!langs.includes(lang))lang='en';
    location.assign('../'+lang+'/'+search[index][1]+location.search+location.hash);
  };
  // Keep the index separate from the reading position. History owns the
  // current page's view; a single-use handoff follows an index link.
  const sidebar = $('#side');
  const sections = all('#side details.section');
  const railKey = 'clay.sidebar.v1';
  sidebar.style.overflowAnchor = 'none';
  function indexView(link) {
    return {
      top: sidebar.scrollTop,
      groups: sections.map(el=>el.open),
      target: link?.href,
      offset: link && link.getBoundingClientRect().top-sidebar.getBoundingClientRect().top
    };
  }
  function applyView(view) {
    if (!Array.isArray(view?.groups) || view.groups.length!==sections.length || !Number.isFinite(view.top)) return;
    sections.forEach((el,i)=>el.open=view.groups[i]===true);
    if(!sidebar.clientHeight)return; // A mobile drawer is laid out only when opened.
    sidebar.scrollTop=view.top;
    const link=view.target && all('#side nav a').find(a=>a.href===view.target);
    if(link && Number.isFinite(view.offset) && link.getClientRects().length){
      const offset=link.getBoundingClientRect().top-sidebar.getBoundingClientRect().top;
      sidebar.scrollTop+=offset-view.offset;
    }
  }
  let arrival=history.state?.[railKey];
  function rememberView(){
    if(sidebar.clientHeight)arrival=indexView();
    if(arrival)try{history.replaceState({...history.state,[railKey]:arrival},'')}catch{}
  }
  sidebar.addEventListener('scrollend',rememberView);
  sidebar.addEventListener('toggle',rememberView,true);
  sidebar.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a || event.defaultPrevented || event.button!==0 || event.metaKey || event.shiftKey ||
       event.altKey || event.ctrlKey || a.target || a.hasAttribute('download'))return;
    rememberView();
    if(a.origin!==location.origin || a.pathname===location.pathname)return;
    try{sessionStorage.setItem(railKey,JSON.stringify(indexView(a)))}catch{}
  });
  try{
    const pending=JSON.parse(sessionStorage.getItem(railKey));
    sessionStorage.removeItem(railKey);
    if(pending?.target===location.href)arrival=pending;
  }catch{}
  if(arrival){
    applyView(arrival);
    rememberView();
    window.addEventListener('pageshow',e=>{
      if(!e.persisted)applyView(arrival);
    },{once:true});
  }

  function menu(open) {
    if(!open)rememberView();
    document.body.classList.toggle('open',open);
    $('#menu').setAttribute('aria-expanded',String(open));
    if(open) {
      applyView(arrival);
      const active=sidebar.querySelector('a[aria-current="page"]');
      const focus=active && active.getClientRects().length ? active : sidebar;
      if(focus===sidebar)sidebar.tabIndex=-1;
      focus.focus({preventScroll:true});
    }
    else $('#menu').focus();
  }
  $('#menu').onclick=()=>menu(!document.body.classList.contains('open'));
  $('#shade').onclick=()=>menu(false);
  all('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
  all('dialog').forEach(el=>el.addEventListener('click',e=>{
    if(e.target!==el)return;
    const r=el.getBoundingClientRect();
    if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)el.close();
  }));
  function normalize(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase(root.lang);
  }
  function displayResults() {
    const q=normalize($('#query').value).trim();
    const list=$('#results');
    list.replaceChildren();
    for(const [name,url,body] of search){
      if(!normalize(name+' '+body).includes(q))continue;
      const a=document.createElement('a');
      a.href=url;
      const b=document.createElement('b');
      b.textContent=name;
      const small=document.createElement('small');
      const start=Math.max(0,normalize(body).indexOf(q)-25);
      small.textContent=(start?'…':'')+body.slice(start,start+115)+(body.length>start+115?'…':'');
      a.append(b,small);
      list.append(a);
    }
    if(!list.children.length)list.textContent=t.none;
  }
  $('#search').onclick=()=>{
    $('#query').value=''; displayResults(); $('#find').showModal(); $('#query').focus();
  };
  $('#query').oninput=displayResults;
  $('#query').onkeydown=e=>{if(e.key==='Enter')$('#results a')?.click()};
  const photos=all('[data-photo]');
  let current=0;
  function show(n){
    current=(n+photos.length)%photos.length;
    const pic=photos[current],alt=pic.querySelector('img').alt;
    $('#photo').src=pic.href;$('#photo').alt=alt;
    $('#caption').textContent=alt;$('#position').textContent=(current+1)+' / '+photos.length;
    if(!$('#viewer').open)$('#viewer').showModal();
  }
  photos.forEach((pic,n)=>pic.onclick=e=>{e.preventDefault();show(n)});
  $('#prev').onclick=()=>show(current-1);
  $('#next').onclick=()=>show(current+1);
  document.addEventListener('keydown',e=>{
    if($('#viewer').open){
      if(e.key==='ArrowRight')show(current+(rtl?-1:1));
      if(e.key==='ArrowLeft')show(current+(rtl?1:-1));
      return;
    }
    if(e.key==='Escape'&&document.body.classList.contains('open'))menu(false);
    if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key==='/'&&!e.target.matches('input,textarea,select')){
      e.preventDefault();$('#search').click();
    }
  });
  let completed=new Set(obj('progress',[]));
  function refresh(){
    const total=completed.size;
    $('#progress').value=total;$('#count').textContent=total+' / 9';
    $('#percent').textContent=Math.round(100*total/9)+'%';
    all('[data-lesson]').forEach(a=>{
      const n=Number(a.dataset.lesson);
      a.classList.toggle('complete',completed.has(n));
      a.querySelector('b').textContent=completed.has(n)?'✓':'0'+n;
    });
    if($('#done')){
      $('#done').setAttribute('aria-pressed',String(completed.has(index)));
      $('#done span').textContent=completed.has(index)?t.finished:t.done;
    }
    if($('#start')){
      const n=search.findIndex((a,i)=>i>0&&i<10&&!completed.has(i));
      $('#start').href=search[n<0?1:n][1];
      if(total)$('#start span').textContent=total===9?t.again:t.resume;
    }
  }
  function mark(n,value){
    completed=new Set(obj('progress',[]));
    if(value)completed.add(n);else completed.delete(n);
    put('progress',JSON.stringify([...completed]));refresh();
  }
  refresh();
  window.addEventListener('pageshow',()=>{
    completed=new Set(obj('progress',[]));refresh();
    $('#lang').value=root.lang;applyTheme(get('theme'));
  });
  $('#reset').onclick=()=>{
    if(!confirm(t.confirm))return;
    put('progress','[]');location.reload();
  };
  if($('#done'))$('#done').onclick=()=>mark(index,!completed.has(index));
  all('.choice').forEach(el=>el.onclick=()=>{
    const ok=el.dataset.option===$('#quiz').dataset.answer;
    all('.choice').forEach(b=>b.removeAttribute('data-status'));
    el.dataset.status=ok?'right':'wrong';
    $('#feedback').textContent=ok?t.right:t.wrong;
    $('#solution').open=ok;
    if(ok)mark(index,true);
  });
  all('.steps button').forEach(btn=>btn.onclick=()=>{
    const n=btn.dataset.state;
    all('.steps button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    $('.vessel').dataset.state=n;$('.vessel b').textContent=n==='2'?'B':'A';
    $('#observe').textContent=t['j'+n];
  });
  function download(name,contents,type) {
    const url=URL.createObjectURL(new Blob(['\ufeff',contents],{type:type+';charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='mondiversi-clay-'+name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  if($('#notes')){
    $('#notes').value=get('note.'+index);
    $('#notes').oninput=e=>put('note.'+index,e.target.value);
  }
  function notes(){
    return search.slice(1,10).map(([name],i)=>(i+1)+' · '+name+'\n'+get('note.'+(i+1))).join('\n\n');
  }
  if($('#allnotes'))$('#allnotes').textContent=notes();
  all('[data-notes]').forEach(el=>el.onclick=()=>download('notes.txt',t.title+'\n\n'+notes(),'text/plain'));
  all('[data-print]').forEach(el=>el.onclick=()=>window.print());
  if($('#copy'))$('#copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(location.href);
      $('#toast').textContent=t.copied;setTimeout(()=>$('#toast').textContent='',2400);
    }catch{window.prompt(t.title,location.href)}
  };
  const form=$('#sheet');
  if(form){
    form.onsubmit=e=>e.preventDefault();
    const fields=all('#sheet input,#sheet textarea');
    const data=()=>Object.fromEntries(fields.map(el=>[el.name,el.value.trim()]));
    function parse(s) {
      const v=s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[,٫]/g,'.');
      return /^(?:\d+\.?\d*|\.\d+)$/.test(v)?Number(v):NaN;
    }
    const fmt=new Intl.NumberFormat(root.lang,{maximumFractionDigits:2,style:'percent'});
    function compute() {
      const d=data();
      for(const [a,b,key] of [['dry','mass','yield'],['long','short','shrink']]){
        const out=$('#'+key),x=parse(d[a]),y=parse(d[b]);
        const bad=x<=0||y<0||!Number.isFinite(x+y)||y>x||(key==='shrink'&&y===0);
        out.classList.toggle('error',!!(d[a]&&d[b]&&bad));
        out.value=!d[a]||!d[b]?'—':bad?t.invalid:fmt.format(key==='yield'?y/x:(x-y)/x);
      }
    }
    const stored=obj('sheet',{});
    fields.forEach(el=>el.value=stored[el.name]||'');
    form.oninput=()=>{put('sheet',JSON.stringify(data()));compute()};
    compute();
    $('#clear').onclick=()=>{
      if(confirm(t.clearq)){fields.forEach(el=>el.value='');form.oninput()}
    };
    $('#csv').onclick=()=>{
      const values={...data(),yield:$('#yield').value,shrink:$('#shrink').value};
      const cell=value=>{
        let s=String(value||'');
        if(/^\s*[=+\-@]/.test(s))s="'"+s;
        return '"'+s.replaceAll('"','""')+'"';
      };
      const header=Object.keys(values).map(k=>t[k]+(['mass','dry'].includes(k)?' (g)':['long','short'].includes(k)?' (mm)':''));
      const csv=[header,Object.values(values)].map(row=>row.map(cell).join(',')).join('\r\n');
      download('lab.csv',csv,'text/csv');
    };
  }
  window.addEventListener('beforeprint',()=>all('textarea').forEach(el=>{
    const p=document.createElement('p');p.className='printnote';p.textContent=el.value;el.after(p);
  }));
  window.addEventListener('afterprint',()=>all('.printnote').forEach(el=>el.remove()));
})();

/* Mondiversi shared course controls */
(() => {
  const ui={"it":["Cerca nel corso","Lingua","Tema","Auto","Chiaro","Scuro","Lingua del browser","Nessun risultato","Chiudi","Epigenetica"],"en":["Search the course","Language","Theme","Auto","Light","Dark","Browser language","No results","Close","Epigenetics"],"es":["Buscar en el curso","Idioma","Tema","Auto","Claro","Oscuro","Idioma del navegador","Sin resultados","Cerrar","Epigenética"],"fr":["Rechercher dans le cours","Langue","Thème","Auto","Clair","Sombre","Langue du navigateur","Aucun résultat","Fermer","Épigénétique"],"de":["Kurs durchsuchen","Sprache","Design","Auto","Hell","Dunkel","Browsersprache","Keine Ergebnisse","Schließen","Epigenetik"],"pt":["Buscar no curso","Idioma","Tema","Auto","Claro","Escuro","Idioma do navegador","Nenhum resultado","Fechar","Epigenética"],"nl":["Zoek in de cursus","Taal","Thema","Auto","Licht","Donker","Taal van browser","Geen resultaten","Sluiten","Epigenetica"],"pl":["Szukaj w kursie","Język","Motyw","Auto","Jasny","Ciemny","Język przeglądarki","Brak wyników","Zamknij","Epigenetyka"],"ru":["Поиск по курсу","Язык","Тема","Авто","Светлая","Тёмная","Язык браузера","Нет результатов","Закрыть","Эпигенетика"],"el":["Αναζήτηση στο μάθημα","Γλώσσα","Θέμα","Αυτόματο","Φωτεινό","Σκούρο","Γλώσσα προγράμματος περιήγησης","Κανένα αποτέλεσμα","Κλείσιμο","Επιγενετική"],"tr":["Kursta ara","Dil","Tema","Otomatik","Açık","Koyu","Tarayıcı dili","Sonuç yok","Kapat","Epigenetik"],"zh":["搜索课程","语言","主题","自动","浅色","深色","浏览器语言","没有结果","关闭","表观遗传学"],"ja":["コース内を検索","言語","テーマ","自動","ライト","ダーク","ブラウザの言語","結果なし","閉じる","エピジェネティクス"],"ko":["강좌 검색","언어","테마","자동","라이트","다크","브라우저 언어","검색 결과 없음","닫기","후성유전학"],"ar":["ابحث في الدورة","اللغة","المظهر","تلقائي","فاتح","داكن","لغة المتصفح","لا توجد نتائج","إغلاق","علم التخلّق"],"he":["חיפוש בקורס","שפה","מראה","אוטומטי","בהיר","כהה","שפת הדפדפן","אין תוצאות","סגירה","אפיגנטיקה"],"fa":["جستجو در دوره","زبان","پوسته","خودکار","روشن","تیره","زبان مرورگر","نتیجه‌ای یافت نشد","بستن","اپی‌ژنتیک"],"hi":["पाठ्यक्रम में खोजें","भाषा","थीम","स्वचालित","हल्की","गहरी","ब्राउज़र की भाषा","कोई परिणाम नहीं","बंद करें","एपिजेनेटिक्स"],"id":["Cari dalam kursus","Bahasa","Tema","Otomatis","Terang","Gelap","Bahasa peramban","Tidak ada hasil","Tutup","Epigenetika"],"sw":["Tafuta kwenye kozi","Lugha","Mwonekano","Otomatiki","Angavu","Giza","Lugha ya kivinjari","Hakuna matokeo","Funga","Epijenetiki"]}, languages={"ar":"العربية","de":"Deutsch","el":"Ελληνικά","en":"English","es":"Español","fa":"فارسی","fr":"Français","he":"עברית","hi":"हिन्दी","id":"Bahasa Indonesia","it":"Italiano","ja":"日本語","ko":"한국어","nl":"Nederlands","pl":"Polski","pt":"Português","ru":"Русский","sw":"Kiswahili","tr":"Türkçe","zh":"简体中文"};
  const byId=id=>document.getElementById(id);
  const fromScript=new URL('../',document.currentScript.src);
  const paths={
    find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
    auto:'M2 4h20v13H2zM8 21h8M12 17v4',
    light:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    dark:'M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12Z',
    down:'M6 9l6 6 6-6',close:'M5 5l14 14M19 5 5 19'
  };
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[key]);svg.append(path);return svg
  }
  function make(tag,cls='',str=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=str;return el
  }
  function local(){return document.documentElement.lang.split('-')[0]}
  function start(){
    const gold=!!byId('searchOpen'), clay=!!byId('themeLabel'), reader=!!document.querySelector('.reader-banner');
    const epi=reader||!!byId('languageSelect');
    if(!epi&&!gold&&!clay)return;
    const toolbar=reader?make('header'):document.querySelector('body>header');
    if(!toolbar)return;
    const oldTitle=reader?document.querySelector('.reader-banner a'):toolbar.querySelector('.coursename,.brandline,#brand');
    const name=oldTitle?.textContent;
    const logo=epi?'images/logo.svg':gold?'moneta.svg':'terracotta.svg';
    const brand=gold||clay?toolbar.querySelector('.brand'):make('a');
    brand.className='mv-home';brand.dir='ltr';
    const pic=make('img');pic.alt='';pic.width=pic.height=42;pic.src=new URL(logo,fromScript);
    brand.replaceChildren(pic,make('strong','','Mondiversi'));
    const title=make('a','mv-title',name);
    const tools=make('div','mv-tools');
    const menu=byId(gold?'openNav':'menu');
    const btn=epi?make('button'):byId(gold?'searchOpen':'search');
    btn.className='mv-find';btn.type='button';
    const btnText=make('span');
    btn.replaceChildren(icon('find'),btnText,make('kbd','','/'));
    const selects=reader?[make('select'),make('select')]:epi?[byId('languageSelect'),byId('themeSelect')]:[byId('lang'),byId('theme')];
    const [langs,themes]=selects;
    if(reader){
      langs.id='languageSelect';themes.id='themeSelect';
      themes.add(new Option('Auto','auto'));themes.add(new Option('Light','light'));themes.add(new Option('Dark','dark'));
      themes.value=window.epiTheme.get();
      themes.onchange=()=>window.epiTheme.set(themes.value);
      langs.onchange=()=>{
        let code=langs.value;
        try{localStorage.setItem('epigenetics-language',code)}catch{}
        if(code==='auto')code=(navigator.languages?.[0]||navigator.language||'en').split(/[-_]/)[0].toLowerCase();
        if(!languages[code])code='en';
        const target=new URL(location.href);
        target.pathname=target.pathname.replace(/\/[a-z]{2}\/([^/]*)$/,'/'+code+'/$1');
        if(target.hash.startsWith('#'+local()+'/'))target.hash='#'+code+target.hash.slice(3);
        location.assign(target);
      };
      document.querySelector('.reader-banner').hidden=true;
      document.body.prepend(toolbar);
    }
    const choice=langs.value;
    langs.replaceChildren(new Option('Auto','auto'));
    for(const [code,label] of Object.entries(languages)){
      const opt=new Option(label,code);opt.lang=code;opt.dir='auto';langs.add(opt)
    }
    langs.value=reader?local():choice;
    function control(el,key,tag){
      el.hidden=false;el.removeAttribute('tabindex');el.removeAttribute('aria-hidden');
      const box=make('label','mv-control mv-'+key);
      const face=make('span','code');face.setAttribute('aria-hidden','true');
      if(tag)face.id=tag;
      box.append(icon(key==='lang'?'globe':'auto'),face,icon('down'),el);
      return box;
    }
    const language=control(langs,'lang'),theme=control(themes,'theme',clay?'themeLabel':null);
    if(gold){
      const ti=make('span');ti.id='themeI';ti.hidden=true;theme.append(ti);
    }
    tools.append(btn,language,theme);
    const inner=make('div','mv-bar');
    if(menu){menu.classList.add('mv-menu');inner.append(menu)}
    inner.append(brand,title,tools);
    if(epi&&!reader){
      // The application updates its original settings nodes when a lesson changes.
      const legacy=make('div','mv-legacy');legacy.hidden=true;
      legacy.append(...toolbar.childNodes);toolbar.append(inner,legacy);
    }else toolbar.replaceChildren(inner);
    toolbar.classList.add('mv-header',gold?'mv-gold':clay?'mv-clay':'mv-epi');
    function paint(){
      const code=local(), word=ui[code]||ui.en;
      if(epi){
        title.textContent=word[9];
        brand.href=reader?'../'+code+'/index.html':'#'+code+'/introduction';
      }
      title.href=brand.href;
      btnText.textContent=word[0];btn.setAttribute('aria-label',word[0]);btn.title=word[0]+' (/)';
      langs.setAttribute('aria-label',word[1]);themes.setAttribute('aria-label',word[2]);
      langs.options[0].textContent=word[6];
      for(const choice of themes.options)choice.textContent=word[choice.value==='dark'?5:choice.value==='light'?4:3];
      language.querySelector('.code').textContent=code.toUpperCase();
      theme.querySelector('.code').textContent=themes.selectedOptions[0]?.textContent||word[3];
      theme.firstElementChild.replaceWith(icon(['light','dark'].includes(themes.value)?themes.value:'auto'));
      langs.title=word[1]+' · '+languages[code];themes.title=word[2]+' · '+theme.querySelector('.code').textContent;
    }
    paint();themes.addEventListener('change',()=>queueMicrotask(paint));
    window.addEventListener('pageshow',()=>queueMicrotask(paint));
    if(epi){
      if(!reader)new MutationObserver(paint).observe(byId('languageFace11'),{childList:true});
      setupSearch(btn,reader);
    }
  }
  function setupSearch(btn,reader){
    const dialog=make('dialog','mv-dialog'),row=make('div','mv-query'),input=make('input'),close=make('button'),list=make('div','mv-results');
    input.type='search';input.autocomplete='off';close.type='button';close.append(icon('close'));
    row.append(icon('find'),input,close);dialog.append(row,list);document.body.append(dialog);
    const loaded={};window.mvCourseIndex={};
    function load(code){
      if(!loaded[code])loaded[code]=new Promise((resolve,reject)=>{
        const el=make('script');
        el.src=new URL('search/'+code+'.js',fromScript);
        el.onload=()=>resolve(window.mvCourseIndex[code]);
        el.onerror=()=>{delete loaded[code];reject()};
        document.head.append(el);
      });
      return loaded[code]
    }
    const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLocaleLowerCase(local()).normalize('NFC');
    let serial=0;
    async function renderResults(){
      const id=++serial,code=local(),text=normalize(input.value.trim());
      let rows;
      try{rows=await load(code)}catch{
        rows=[...document.querySelectorAll('#nav button[data-index], #nav button[data-i]')].map(a=>[a.textContent,'','',a.dataset.index||a.dataset.i]);
        if(!rows.length){const a=make('a','',ui[code][9]);a.href=(reader?'../':'')+code+'/index.html';list.replaceChildren(a);return}
      }
      if(id!==serial)return;
      const terms=text.split(/\s+/).filter(Boolean);
      const output=[];
      for(const [name,url,body,chapter] of rows){
        const hay=normalize(name+' '+body);
        if(!terms.every(q=>hay.includes(q)))continue;
        const target=make('a'),caption=make('strong','',name);
        const offset=Math.max(0,normalize(body).indexOf(terms[0]||'')-42);
        const part=(offset?'…':'')+body.slice(offset,offset+146)+(body.length>offset+146?'…':'');
        target.href=reader?url:'#'+code+'/'+chapter;
        target.append(caption,make('small','',part));
        target.addEventListener('click',()=>dialog.close());
        output.push([normalize(name).includes(text)?0:1,target]);
      }
      list.replaceChildren(...output.sort((a,b)=>a[0]-b[0]).map(pair=>pair[1]));
      if(!output.length)list.textContent=ui[code][7];
      list.scrollTop=0;
    }
    btn.onclick=()=>{
      const word=ui[local()]||ui.en;
      dialog.setAttribute('aria-label',word[0]);input.placeholder=word[0];input.setAttribute('aria-label',word[0]);close.setAttribute('aria-label',word[8]);
      input.value='';list.textContent='…';dialog.showModal();input.focus();renderResults()
    };
    close.onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    input.oninput=renderResults;
    dialog.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();dialog.close();return}
      if(e.key==='Enter'&&e.target===input)list.querySelector('a')?.click();
      if(['ArrowDown','ArrowUp'].includes(e.key)){
        e.preventDefault();const links=[input,...list.querySelectorAll('a')];
        links[(links.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus()
      }
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]')){
        e.preventDefault();btn.click()
      }
    });
  }
  if(document.readyState==='complete')start();
  else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
