"""Verify the publication tree without network access (Python 3.10+)."""
import json,re,os
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
from catalog import LANGS, PAGES, PHOTOS, CORRECT
from build import BASE, ROOT, read

def main():
    allids={}
    anchors=[]
    images=read('content/images.json')
    assert set(images)=={str(n) for group in PHOTOS for n in group}|{'41'}
    assert [n for group in PHOTOS for n in group]==list(range(41))
    for code,article in read('content/originals.json').items():
        blocks=article['blocks']
        assert sum(b[0]=='heading' for b in blocks)==8,code
        assert sum(b[0]=='photos' for b in blocks)==19,code
        assert [n for b in blocks if b[0]=='photos' for n in b[2]]==list(range(41)),code
        for b in blocks:
            if b[0]=='text':
                assert '<' not in re.sub(r'</?(?:strong|p|li|ul|ol|blockquote|em|br)>','',b[1]),code
    for f in images.values():
        raw=(ROOT/'assets/images'/f).read_bytes()
        assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP'
        pos=12
        while pos<len(raw):
            assert raw[pos:pos+4] not in (b'EXIF',b'XMP '),f
            size=int.from_bytes(raw[pos+4:pos+8],'little')
            pos+=8+size+size%2
        assert pos==len(raw)
    en=read('content/en.json')
    paths={'index.html','404.html'}
    for lang in LANGS:
        strings=read(f'content/{lang}.json')
        assert set(strings)==set(en),lang
        for key,text in strings.items():
            assert text.strip() and not any(sym in text for sym in ['|','�','<think>','/no_think','\n','://']),(lang,key)
        for i in range(1,10):
            assert len({strings[str(i)+v] for v in 'xyw'})==3,(lang,i)
        for i,slug in enumerate(PAGES):
            name=lang+'/'+slug+'.html'
            paths.add(name)
            text=(ROOT/name).read_text('utf8')
            direction='rtl' if lang in ('he','ar','fa') else 'ltr'
            assert f'lang="{lang}" dir="{direction}"' in text,name
            assert f'rel="canonical" href="{BASE}{name}"' in text,name
            for code in LANGS:
                assert f'hreflang="{code}" href="{BASE}{code}/{slug}.html"' in text
            ids=re.findall(' id="([^"]+)"',text)
            assert 'main' in ids and 'lang' in ids and len(ids)==len(set(ids)),name
            if 1<=i<=9:
                assert 'experiment' in ids and text.count('class="instruction"')==3,name
                assert [int(n) for n in re.findall(r'data-photo="(\d+)"',text)]==PHOTOS[i],name
                assert f'data-answer="{CORRECT[i-1]}"' in text
                assert re.findall(' data-option="(.)"',text)==list('xyw')
            elif slug=='gallery':
                assert [int(n) for n in re.findall(r'data-photo="(\d+)"',text)]==list(range(41)),name
            elif slug=='sources':
                assert {'originals','original-it','original-en'}<=set(ids),name
            data=json.loads(text.split('id="data">',1)[1].split('</script>',1)[0])
            assert data['index']==i and len(data['search'])==len(PAGES)
            dest=ROOT/name
            allids[dest]=ids
            for url in re.findall(' (?:href|src)="([^"]+)"',text):
                u=urlsplit(url)
                if u.scheme=='https':continue
                assert not u.scheme and not u.netloc,url
                path=Path(os.path.normpath(dest.parent/u.path)) if u.path else dest
                assert path.is_relative_to(ROOT) and path.is_file(),(name,url)
                if u.fragment:anchors.append((path,u.fragment))
    for path,anchor in anchors:
        assert anchor in allids[path],(path,anchor)
    assert paths=={p.relative_to(ROOT).as_posix() for p in ROOT.rglob('*.html')}
    sm=ElementTree.parse(ROOT/'sitemap.xml')
    urls={el.text for el in sm.findall('.//{*}loc')}
    assert urls=={BASE}|{BASE+n for n in paths if '/' in n}
    assert (ROOT/'.nojekyll').is_file()
    print('OK:',len(LANGS),'languages,',len(allids),'pages,',len(images),'images,',len(anchors),'fragment links.')
if __name__=='__main__':main()
