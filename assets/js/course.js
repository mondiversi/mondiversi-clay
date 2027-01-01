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
  function menu(open) {
    document.body.classList.toggle('open',open);
    $('#menu').setAttribute('aria-expanded',String(open));
    if(open) $('#side a').focus();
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
