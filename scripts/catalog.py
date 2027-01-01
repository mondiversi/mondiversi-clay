"""Shared lesson structure, language names and references."""
LANGS = {
    'ar': 'العربية', 'de': 'Deutsch', 'el': 'Ελληνικά', 'en': 'English',
    'es': 'Español', 'fa': 'فارسی', 'fr': 'Français', 'he': 'עברית',
    'hi': 'हिन्दी', 'id': 'Bahasa Indonesia', 'it': 'Italiano', 'ja': '日本語',
    'ko': '한국어', 'nl': 'Nederlands', 'pl': 'Polski', 'pt': 'Português',
    'ru': 'Русский', 'sw': 'Kiswahili', 'tr': 'Türkçe', 'zh': '简体中文'
}
PAGES = ['index','workbench','soil-test','mixing','first-pour','cloth-filter',
         'settling','coil-test','shrinkage','ceramics','lab','gallery','sources']
PHOTOS = [[],[0,1],[2,3,4],[5,6],[7,8,9],[10,11,12,13,14],[15,16,17,18],
          [19,20,21,22,23,24,25,26],[27,28,29,30],[31,32,33,34,35,36,37,38,39,40]]
CORRECT = 'yxwyxwxyw'
SOURCES = [
    ('soil','Colorado State University Extension','Estimating Soil Texture','https://extension.colostate.edu/resource/estimating-soil-texture-sandy-loamy-or-clayey/'),
    ('soil','US EPA','Healthy Gardening Practices','https://www.epa.gov/lead/healthy-gardening-practices-reduce-exposure-lead-contaminated-soil'),
    ('soil','USGS','Illite Group Minerals','https://pubs.usgs.gov/of/2001/of01-041/htmldocs/clays/illite.htm'),
    ('soil','Southern Regional Aquaculture Center','Control of Clay Turbidity in Ponds','https://srac.tamu.edu/fact-sheets/serve/108'),
    ('labref','Ceramic Arts Network','How to Process Clay for Pottery','https://ceramicartsnetwork.org/daily/article/Going-Local-How-to-Dig-and-Process-Your-Own-Clay'),
    ('refmeasure','Digitalfire','Drying Shrinkage Test','https://digitalfire.com/test/dshr'),
    ('refmeasure','Digitalfire','Shrinkage and Absorption Test','https://digitalfire.com/test/49'),
    ('refmeasure','Digitalfire','Firing and ceramic changes','https://digitalfire.com/article/200'),
    ('protect','Columbia University','Safely Handling Clays and Glazes','https://research.columbia.edu/ehs/safely-handling-clays-and-glazes'),
    ('protect','Western Carolina University','Ceramics Safety','https://www.wcu.edu/discover/campus-services-and-operations/facilities-management/safety-and-risk-management/visual-arts-theatre-safety/ceramics-safety.aspx'),
    ('protect','New York Academy of Art','Student Resources','https://nyaa.edu/student-resources/')
]
ICONS = {
'book':'M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15',
'grid':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'lab':'M8 3h8 M10 3v7L4 19q-1 2 1 2h14q2 0 1-2l-6-9V3 M8 14h8',
'photos':'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
'refs':'M7 3h10v18H5V3h2 M9 7h4 M9 11h4 M9 15h3 M3 7h3 M3 11h3 M3 15h3',
'search':'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
'globe':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
'screen':'M2 4h20v13H2z M8 21h8 M12 17v4',
'menu':'M3 5h18 M3 12h18 M3 19h18',
'right':'M4 12h16 M13 5l7 7-7 7','left':'M20 12H4 M11 5l-7 7 7 7',
'down':'M6 9l6 6 6-6', 'close':'M5 5l14 14 M19 5L5 19',
'reset':'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
'print':'M6 8V3h12v5 M6 17H2V9h20v8h-4 M6 14h12v7H6z',
'check':'M4 12l5 5L20 6',
'copy':'M9 8h11v13H9z M5 16H3V3h12v2',
'save':'M12 3v13 M6 10l6 6 6-6 M3 16v5h18v-5',
'note':'M4 4h12v3 M20 15v5H4V4 M9 16l1-4L20 2l3 3-10 10z',
'zoom':'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
'shield':'M12 2l9 4v5q0 7-9 11-9-4-9-11V6z M8 12l3 3 5-6',
}
def icon(key):
    return f'<svg class="icon {key}" viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[key]}"/></svg>'
