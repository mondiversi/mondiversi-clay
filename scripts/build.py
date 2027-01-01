"""Build the fully static Mondiversi course. Python 3.10+ and standard library."""
from html import escape
import json
from pathlib import Path
from catalog import LANGS, PAGES, PHOTOS, CORRECT, SOURCES, icon as I

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://mondiversi.github.io/mondiversi-clay/'
def read(path):
    return json.loads((ROOT/path).read_text(encoding='utf-8'))
def save(path,text):
    file=ROOT/path
    file.parent.mkdir(exist_ok=True,parents=True)
    cleaned='\n'.join(line.rstrip() for line in text.strip().split('\n'))
    file.write_text(cleaned+'\n',encoding='utf8',newline='\n')
def html(text):
    return escape(text,quote=True)
def join(iterable):
    return ''.join(iterable)
def link(n):
    return PAGES[n]+'.html'
def image(n):
    return '../assets/images/'+images[str(n)]
images = read('content/images.json')
originals = read('content/originals.json')
tabs = [(0,'grid','route'),(10,'lab','lab'),(11,'photos','photos'),(12,'refs','sources')]

def figure(n):
    caption=t['f'+str(n)]
    return f'''<figure><a href="{image(n)}" data-photo="{n}"><img width="{'800' if n>=37 else '1024'}" height="{'600' if n>=37 else '576'}" src="{image(n)}" alt="{caption}" loading="lazy">{I('zoom')}</a><figcaption>{caption}</figcaption></figure>'''

def gallery(photos):
    return f'<div class="gallery g{len(photos)}">'+join(map(figure,photos))+'</div>'

def navigation(page):
    def active(n):
        return ' aria-current="page"' if n==page else ''
    def item(n,k,v):
        return f'<a href="{link(n)}"{active(n)}>{I(k)}{t[v]}</a>'
    toc=''
    for i in range(3):
        toc+=f'<details class="section" data-group="{i}" {"open" if i==max(page-1,0)//3 else ""}><summary><span>0{i+1}</span>{t["m"+str(i+1)]}{I("down")}</summary>'
        for n in range(3*i+1,3*i+4):
            toc+=f'<a href="{link(n)}"{active(n)} data-lesson="{n}"><b>0{n}</b>{t[str(n)+"t"]}</a>'
        toc+='</details>'
    return f'''<aside id="side" aria-label="{t["menu"]}">
    <div class="track"><strong>{t["progress"]}<span id="percent">0%</span></strong>
    <progress id="progress" max="9" value="0"></progress><small><bdi id="count">0 / 9</bdi> · {t["lessons"]}</small></div>
    <nav>{item(0,'book','overview')}<h3>{t['mods']}</h3>{toc}
    <h3>{t['resources']}</h3>{join(item(*tup) for tup in tabs[1:])}
    <button id="reset">{I('reset')}{t['reset']}</button></nav></aside>'''

def home():
    cards=''
    for i,pic in enumerate((3,7,28)):
        n=1+i*3
        k=str(i+1)
        cards+=f'''<article class="card"><a class="cover" href="{link(n)}">
        <img src="{image(pic)}" alt="{t['f'+str(pic)]}"><span>{t['mod']} 0{k}</span></a>
        <div><small>{I('book')}3 {t['lessons']}</small>
        <h2><a href="{link(n)}">{t['m'+k]}</a></h2><p>{t['d'+k]}</p></div>
        <div class="cardlist">{join(f'<a href="{link(j)}" data-lesson="{j}"><b>0{j}</b>{t[str(j)+"t"]}{I("right")}</a>' for j in range(n,n+3))}</div></article>'''
    title=t['title']
    if lang in ('it','en'):
        a,b=title.rsplit(' ',1)
        title=a+' <em>'+b+'</em>'
    return f'''<section class="hero"><div class="eyebrow">{t["interactive"]}</div>
    <h1>{title}</h1><p>{t["intro"]}</p><div class="actions">
    <a class="btn primary" href="{link(1)}" id="start"><span>{t['start']}</span>{I('right')}</a>
    <a class="btn" href="{link(10)}">{I('lab')}{t["lab"]}</a></div></section>
    <nav class="tabs">{join(f'<a href="{link(n)}">{I(k)}{t[label]}</a>' for n,k,label in tabs)}</nav>
    <div class="between"><h2>{t["path"]}</h2><span>3 {t['mods'].lower()} · 9 {t['lessons']}</span></div>
    <section class="cards">{cards}</section>{warning()}'''

def warning():
    return f'<section class="notice"><strong>{I("shield")}{t["safety"]}</strong><p>{t["warning"]}</p></section>'

def actions():
    return f'''<div class="utilities"><button data-print title="{t["print"]}" aria-label="{t["print"]}">{I("print")}</button>
    <button id="copy" title="{t["share"]}" aria-label="{t["share"]}">{I("copy")}</button></div>'''

def jar():
    return f'''<section class="demo" id="jar"><div class="jarview" aria-hidden="true">
    <div class="vessel" data-state="0"><div class="liquid"></div><div class="sediment"></div><i></i><b>A</b></div></div>
    <div><h2>{t["jar"]}</h2><p>{t["imagine"]}</p>
    <div class="steps">{join(f'<button data-state="{i}" aria-pressed="{str(i==0).lower()}">{i+1} · {t["jt"+str(i)]}</button>' for i in range(3))}</div>
    <p id="observe" aria-live="polite">{t['j0']}</p><noscript><p>{t['j1']}</p><p>{t['j2']}</p></noscript></div></section>'''

def experiment(n):
    """Put the relevant part of the author's account beside the original photos."""
    k=str(n)
    def step(i):
        return f'<div class="instruction" id="step-{i}"><b>0{i}</b><p>{t[k+"abc"[i-1]]}</p></div>'
    def paras(*keys):
        return join(f'<p>{t[k+key]}</p>' for key in keys)
    def diary(*keys):
        return f'<section class="diary" id="experiment"><h2>{I("note")}{t["story"]}</h2>{paras(*keys)}</section>'
    def shots(start=0,end=None):
        return gallery(PHOTOS[n][start:end])
    if n==1:
        return diary('p','r','s')+shots()+step(1)+step(2)+step(3)
    if n==2:
        return step(1)+diary('p','r')+shots()+step(2)+step(3)
    if n==3:
        return step(1)+step(2)+shots()+diary('p')+step(3)
    if n==4:
        return step(1)+step(2)+shots()+diary('p','r')+step(3)
    if n==5:
        return step(1)+shots(0,3)+diary('p','r')+shots(3)+step(2)+step(3)
    if n==6:
        cases=join(f'<li>{t["6"+key]}</li>' for key in 'rsu')
        passage=f'<section class="diary" id="experiment"><h2>{I("note")}{t["story"]}</h2>{paras("p")}<ol>{cases}</ol>{paras("v")}</section>'
        return step(1)+shots(0,2)+passage+step(2)+shots(2)+step(3)
    if n==7:
        return step(1)+shots(0,4)+diary('p','r')+step(2)+shots(4,6)+step(3)+shots(6)
    if n==8:
        return diary('p','r','s','u')+shots(0,2)+step(1)+step(2)+shots(2)+step(3)
    # Keep the workshop demonstration distinct from the historical firing account.
    firing=f'<section class="diary" id="experiment"><h2>{I("note")}{t["story"]}</h2>{paras("p","r","s")}</section>'
    details=f'<section class="science" id="science"><h2>{t["science"]}</h2>{paras("m","n")}{shots(6,8)}{step(2)}{paras("o")}{shots(8)}{step(3)}{paras("t2")}</section>'
    return firing+shots(0,3)+paras('u')+shots(3,6)+f'<blockquote>{t["9v"]}</blockquote>'+step(1)+details


def lesson(n):
    k=str(n)
    m=str((n-1)//3+1)
    quiz=join(f'<button class="choice" data-option="{v}"><b>{label}</b>{t[k+v]}</button>' for v,label in zip('xyw','ABC'))
    return f'''<article class="reader">
    <div class="between"><a class="eyebrow" href="index.html">{t['mod']} 0{m} · {t["m"+m]}</a>{actions()}</div>
    <div class="number">{t["les"]} <bdi>0{n} / 09</bdi></div>
    <h1>{t[k+"t"]}</h1><p class="lead">{t[k+"i"]}</p>
    {warning() if n in (1,9) else ''}
    {experiment(n)}
    <section class="notice"><strong>{I('book')}{t["why"] if n not in (1,8,9) else t["safety"]}</strong><p>{t[k+'d']}</p></section>
    {jar() if n==6 else ''}
    <a class="textlink" href="lab.html#sheet">{I('lab')}{t["book"]}{I("right")}</a>
    <section class="quiz panel" id="quiz" data-answer="{CORRECT[n-1]}"><div class="eyebrow">{t["test"]}</div>
    <h2>{t[k+"q"]}</h2>{quiz}<div role="status" id="feedback"></div>
    <details id="solution"><summary>{t["again"]}</summary><p>{t[k+"z"]}</p></details></section>
    <section class="notes"><label for="notes">{I("note")}{t["notes"]}</label>
    <textarea id="notes" rows="3" maxlength="8000"></textarea><div class="between"><small data-local>{t["local"]}</small>
    <button data-notes>{I("save")}{t["txt"]}</button></div></section>
    <div class="actions lessonend"><a class="btn" href="{link(n-1)}">{I("left")}{t['previous']}</a>
    <button class="btn" id="done" aria-pressed="false">{I('check')}<span>{t["done"]}</span></button>
    <a class="btn primary" href="{link(n+1)}">{t['next'] if n<9 else t["lab"]}{I("right")}</a></div>
    </article>'''

def lab():
    def field(key,kind='text',unit=''):
        return f'<label>{t[key]}{(" ("+unit+")") if unit else ""}<input type="{kind}" name="{key}" {"inputmode=decimal" if unit else ""} maxlength="120"></label>'
    def calc(first,second,result,unit,formula):
        return f'''<section class="calc"><h3>{t[result]}</h3>
        {field(first,unit=unit)}{field(second,unit=unit)}
        <output id="{result}">—</output><small dir="ltr">{formula}</small></section>'''
    return f'''<div class="between"><h1>{t["lab"]}</h1>{actions()}</div>{jar()}
    <form class="panel" id="sheet" autocomplete="off">
    <h2>{t['book']}</h2><p>{t["calc"]}</p><div class="fields">{field("sample")}{field("place")}{field("date","date")}</div>
    <div class="twocol">{calc('dry','mass','yield','g','40 ÷ 200 × 100 = 20%')}
    {calc('long','short','shrink','mm','(50 − 46) ÷ 50 × 100 = 8%')}</div>
    <label>{t['obs']}<textarea name="obs" rows="4" maxlength="8000"></textarea></label>
    <small data-local>{t["local"]}</small><div class="actions">
    <button class="btn primary" type="button" id="csv">{I('save')}{t["download"]}</button>
    <button class="btn" type="button" data-print>{I("print")}{t["print"]}</button>
    <button type="button" id="clear">{I('reset')}{t["clear"]}</button></div></form>
    <div class="panel"><h2>{t["notes"]}</h2><div id="allnotes"></div><button class="btn" data-notes>{I("save")}{t["txt"]}</button></div>'''

def original(code):
    """Keep the original captions, photo order and paragraphs together."""
    doc=originals[code]
    notice={
        'it': 'Testo storico del 15 gennaio 2026. La prova nella stufa e la levigatura descrivono il mio esperimento. Per la cottura rivolgiti a un laboratorio di ceramica ed evita di carteggiare a secco. Il pezzo cotto può ancora assorbire acqua.',
        'en': 'Original article from 15 January 2026. The wood stove and sanding were part of my experiment. Use a ceramics studio for firing and avoid dry sanding. Fired clay can still absorb water.'
    }[code]
    copy=read(f'content/{code}.json')
    paragraphs=[]
    for kind,value,*rest in doc['blocks']:
        if kind=='heading':
            paragraphs.append(f'<h3>{html(value)}</h3>')
        elif kind=='photos':
            photos=join(f'<a href="{image(n)}"><img src="{image(n)}" alt="{html(copy["f"+str(n)])}" loading="lazy"></a>' for n in rest[0])
            paragraphs.append(f'<figure><div>{photos}</div><figcaption>{html(value)}</figcaption></figure>')
        elif kind=='text':
            # The archive contains only paragraph, emphasis, quotation and list markup.
            paragraphs.append(value)
    return f'''<details class="original" id="original-{code}" lang="{code}" dir="ltr">
    <summary><b>{LANGS[code]}</b> · {html(doc["title"])}</summary>
    <article><p class="notice">{notice}</p>{join(paragraphs)}</article></details>'''

def resources(page):
    if page==10:
        return lab()
    if page==11:
        sections=join(f'<section><h2><a href="{link(n)}">0{n} · {t[str(n)+"t"]} {I("right")}</a></h2>{gallery(PHOTOS[n])}</section>' for n in range(1,10))
        return f'<div class="between"><h1>{t["full"]}</h1>{actions()}</div><p>{t["hint"]}</p>'+sections
    refs=''
    group=None
    for cat,author,name,url in SOURCES:
        if group!=cat:
            refs+=f'<h2>{t[cat]}</h2>'
            group=cat
        refs+=f'<a class="resource" href="{url}" target="_blank" rel="noopener noreferrer"><span dir="ltr"><b>{author}</b> · {name}</span>↗</a>'
    return f'''<div class="between"><h1>{t['sources']}</h1>{actions()}</div>
    <section class="panel archive"><img src="{image(41)}" alt=""><div><h2>{t["archive"]}</h2>
    <p>{t["origin"]}</p><cite lang="it">Mondiversi · Come realizzare un lingottino di argilla da zero · 15.01.2026</cite>
    <a class="textlink" href="gallery.html">{t["photos"]}{I("right")}</a></div></section>
    <section id="originals">{join(original(c) for c in (('en','it') if lang=='en' else ('it','en')))}</section>
    {warning()}<section class="refs">{refs}<h2>{t["related"]}</h2>
    <a class="resource" href="https://mondiversi.github.io/mondiversi-gold/{lang}/index.html">{t["gold"]} ↗</a>
    <a class="resource" href="https://mondiversi.github.io/mondiversi-epigenetics/{lang}/index.html">{t["epig"]} ↗</a></section>'''


def embed(payload):
    return json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')

def render(page):
    name=names[page]
    title=name+' · '+(t['title']+' · ' if page else '')+'Mondiversi'
    desc=t[str(page)+'i'] if 1<=page<=9 else t['intro']
    alts=join(f'<link rel="alternate" hreflang="{code}" href="{BASE}{code}/{link(page)}">\n' for code in LANGS)
    alts+=f'<link rel="alternate" hreflang="x-default" href="{BASE}en/{link(page)}">'
    opts=join(f'<option value="{code}" lang="{code}" {"selected" if lang==code else ""}>{label}</option>' for code,label in LANGS.items())
    theme=join(f'<option value="{code}">{t[code]}</option>' for code in ('system','light','dark'))
    body=home() if not page else lesson(page) if page<=9 else resources(page)
    controls={key:v[key] for key in 'resume again none temporary reset confirm right wrong done finished copied invalid clearq j0 j1 j2 sample date place dry mass yield long short shrink obs notes title exercise'.split() if key in v}
    data=embed(dict(index=page,labels=controls,search=search,langs=list(LANGS)))
    canonical=f'{BASE}{lang}/{link(page)}'
    pic=images[str(PHOTOS[page][0] if page in range(1,10) else 41)]
    return f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if lang in ('ar','he','fa') else 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{canonical}">
{alts}
<meta property="og:type" content="website"><meta property="og:title" content="{title}">
<meta property="og:url" content="{canonical}"><meta property="og:description" content="{desc}">
<meta property="og:image" content="{BASE}assets/images/{pic}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/terracotta.svg">
<script>try{{document.documentElement.dataset.theme=localStorage.getItem('clay.theme')||'system'}}catch{{}}</script>
<link rel="stylesheet" href="../assets/css/course.css?v=2">
<script type="application/json" id="data">{data}</script>
<script defer src="../assets/js/course.js?v=2"></script></head>
<body class="p{page}"><a href="#main" class="skip">{t["skip"]}</a>
<header><button id="menu" aria-label="{t["menu"]}" aria-controls="side" aria-expanded="false">{I("menu")}</button>
<a class="brand" href="index.html"><img src="../assets/terracotta.svg" width="38" height="38" alt="">Mondiversi</a>
<a class="coursename" href="index.html">{t['title']}</a><div class="toptools">
<button id="search" aria-label="{t["search"]}">{I("search")}<span>{t["search"]}</span><kbd>/</kbd></button>
<label class="select">{I('globe')}<bdi>{lang.upper()}</bdi>{I("down")}<select id="lang" aria-label="{t["lang"]}"><option value="auto">{t["automatic"]}</option>{opts}</select></label>
<label class="select">{I('screen')}<span id="themeLabel">{t["system"]}</span>{I("down")}<select id="theme" aria-label="{t["theme"]}">{theme}</select></label></div></header>
<div id="shade"></div>{navigation(page)}
<div class="content"><main id="main" tabindex="-1">{body}</main>
<footer><a href="https://www.mondiversi.me/">© Mondiversi</a><a href="../it/{link(page)}">{t["original"] if lang in ('it','en') else t["translated"]}</a><a href="sources.html">{t["sources"]}</a></footer></div>
<dialog id="find" aria-label="{t["search"]}"><div class="query">{I("search")}<input type="search" aria-label="{t["search"]}" placeholder="{t["search"]}" id="query"><button data-close aria-label="{t["close"]}">{I("close")}</button></div><div id="results"></div></dialog>
<dialog id="viewer" aria-label="{t["photos"]}"><div class="between"><bdi id="position"></bdi><button data-close aria-label="{t["close"]}">{I("close")}</button></div>
<img id="photo" alt=""><div class="between"><button id="prev" aria-label="{t["previous"]}">{I('left')}</button>
<span id="caption"></span><button id="next" aria-label="{t["next"]}">{I('right')}</button></div></dialog>
<div id="toast" role="status"></div></body></html>'''

if __name__=='__main__':
    urls=[BASE]
    for lang in LANGS:
        v=read(f'content/{lang}.json')
        t={k:html(value) for k,value in v.items()}
        keys=['title']+[str(i)+'t' for i in range(1,10)]+['lab','full','sources']
        names=[t[k] for k in keys]
        search=[]
        for n,k in enumerate(keys):
            extra=['intro','d1','d2','d3'] if n==0 else [x for x in v if x.startswith(str(n)) and x[1:] not in ('x','y','w','z','t')]+['f'+str(x) for x in PHOTOS[n]] if n<=9 else ['calc','book','jar','yield','shrink'] if n==10 else [i for i in v if i[0]=='f' and i[1:].isdigit()] if n==11 else ['origin','soil','protect','refmeasure']
            search.append([v[k],link(n),' '.join(v[i] for i in extra)])
            urls.append(BASE+lang+'/'+link(n))
        for n in range(len(PAGES)):
            save(lang+'/'+link(n),render(n))
    choices=join(f'<a href="{c}/index.html" lang="{c}">{label}</a> ' for c,label in LANGS.items())
    save('index.html',f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>From soil to clay · Mondiversi</title><link rel="canonical" href="{BASE}">
    <meta property="og:image" content="{BASE}assets/images/{images["41"]}">
    <script>const languages={embed(list(LANGS))};let code;
    try{{code=localStorage.getItem('clay.lang')}}catch{{}}
    if(!languages.includes(code))code=(navigator.languages?.[0]||navigator.language||'en').split(/[-_]/)[0].toLowerCase();
    location.replace((languages.includes(code)?code:'en')+'/index.html'+location.search+location.hash)</script>
    <style>body{{max-width:48rem;margin:10vh auto;padding:2rem;color:#43251d;background:#faf6ed}}a{{color:#9a4324;display:inline-block;padding:.65rem}}</style></head>
    <body><h1>Mondiversi · From soil to clay</h1>{choices}</body></html>''')
    save('404.html',f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 · Mondiversi</title></head>
    <body style="text-align:center;padding:12vh 1rem;background:#faf6ed;color:#422416"><h1>404 · Mondiversi</h1><p><a href="{BASE}">From soil to clay · Dalla terra all’argilla</a></p></body></html>''')
    save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+join(f'<url><loc>{url}</loc></url>\n' for url in urls)+'</urlset>')
    print('Built',len(urls)-1,'localized pages in',len(LANGS),'languages.')
