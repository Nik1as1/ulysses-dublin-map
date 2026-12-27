"""下载照片原图（source/photos/，不进 git），生成网页用的版本（app/photos/）和署名（app/data/photos.json）。
五组新老照片按两个共同的地标缩放、平移对齐，再裁到共同的画面。改了照片就重跑：python3 scripts/build_photos.py"""
import json, os, re, subprocess, sys, html, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = R + '/source/photos/', R + '/app/photos/'
UA = 'Mozilla/5.0'
# key: (维基共享资源的文件名, 下载宽度, 说明里的年代)
F = {
 'tower_old': ('Sandycove, Dublin.jpg', 0, '约 1900 年'),
 'tower_now': ('Sandycove with James Joyce Tower.JPG', 1920, '2011 年'),
 'tower_close': ('James Joyce Tower 01.JPG', 1280, '2011 年'),
 'tower_room': ('James Joyce Tower and Museum, living area (1).jpg', 1280, '2019 年'),
 'tower_roof': ('View from joyce tower1.JPG', 0, '2009 年 6 月 16 日'),
 'fortyfoot_now': ('Steps at the Forty Foot Bathing Place - geograph.org.uk - 6312431.jpg', 1280, '2018 年'),
 'kingstown_old': ('Dún Laoghaire - Kingsown Harbour circa 1903.jpg', 1280, '约 1903 年'),
 'kingstown_now': ('View of Dun Laoghaire from Ferris Wheel.JPG', 1280, '2013 年'),
 'mailboat_old': ('Robert French - Royal Mail Steam Ship Ulster.jpg', 1280, '1896–1914 年'),
 'goat_old': ("Goat Castle and Queen's Hotel, Dalkey.jpg", 1920, '1865–1914 年'),
 'goat_now': ('Castles of Leinster, Goat Castle, Dalkey, Co. Dublin - geograph.org.uk - 5029167.jpg', 0, '2016 年'),
 'sorrento_old': ('Sorrento Terrace, Dalkey (and Dalkey Island) (21431963489).jpg', 1920, '1880–1900 年'),
 'sorrento_now': ('Sorrento Terrace, Dalkey - geograph.org.uk - 3302638.jpg', 1280, '1993 年'),
 'island_old': ('Dalkey Island - DPLA - 571796f9fb9677be8094963522b7b055.jpg', 1920, '1913 年'),
 'island_now': ('Dalkey Island from Coliemore Harbour 2.jpg', 1920, '2006 年'),
 'howth_old': ('General View, Dalkey, Co. Dublin (36593797624).jpg', 1920, '约 1894–1897 年'),
 'howth_now': ('Baie de Dublin.jpg', 3840, '2010 年'),
 'bray_old': ('Bray, II. County Wicklow, Ireland-LCCN2002717310.jpg', 1920, '1890–1900 年'),
 'bray_now': ('Esplanade, Bray Co. Wicklow.JPG', 0, '2008 年'),
 'strand_old': ('Tram on Strand Road, Sandymount, Dublin.jpg', 1280, '1890–1910 年'),
 'strand_now': ('IMG SandymountStrabd1461.jpg', 1280, '2007 年'),
 'pigeon_old': ('Pigeon-House, looking from the Light-House, South Wall, Dublin, 1835 (IA jstor-30003665) (page 1 crop).jpg', 1280, '1835 年版画'),
 'pigeon_now': ('Poolbeg Generating Station - geograph.org.uk - 7493922.jpg', 1280, '2023 年'),
 # 第 4–8 章
 'eccles_now': ('Eccles Street, Dublin September 2018.jpg', 1280, '2018 年'),
 'eccles_door': ('Entrance to 7 Eccles Street at the James Joyce Centre Dublin.jpg', 1280, '2008 年'),
 'stgeorge_now': ("ST. GEORGE'S CHURCH (DUBLIN CITY) REF-1085778.jpg", 1280, '2015 年'),
 'hallows_old': ("St. Andrew's Church, Westland Row, Dublin (Come on lads, let's be having you?).jpg", 1280, '约 1865–1914 年'),
 'hallows_now': ("St. Andrew's Church Dublin 2018.jpg", 1280, '2018 年'),
 'sweny_now': ("Sweny's Pharmacy, Lincoln Place, Dublin.jpg", 1280, '2020 年'),
 'sweny_in': ("The interior of Sweny's pharmacy, Lincoln Place, Dublin, Ireland 01.jpg", 1280, '2023 年'),
 'westland_old': ('Waiting on Westland Row (8505718647).jpg', 1280, '1917 年 6 月'),
 'ocstatue_old': ("Written out of history O'Connell Monument Dublin (7095659849).jpg", 1280, '1889–1892 年'),
 'octower_now': ('GlasnevinCem Dublin OConnellTower NW 155 IMG 20250804 0915.jpg', 1280, '2025 年'),
 'ocvault_now': ("Entrance to Daniel O'Connell's vault in Glasnevin Cemetery - geograph.org.uk - 8162114.jpg", 1280, '2025 年'),
 'gpo_old': ("G.P.O. and Nelson's Pillar, Sackville St, Dublin by Lawrence.jpg", 1280, '约 1900 年'),
 'pillar_top': ("View from top of Nelson's Pillar, Sackville Street (O'Connell Street), Dublin (5786212550).jpg", 1280, '约 1921 年'),
 'metropole_old': ('Metropole Hotel, Dublin.jpg', 1280, '1893–1900 年'),
 'ocbridge_old': ("Sackville Street and O'Connell Bridge, Dublin. County Dublin, Ireland-LCCN2002717398.jpg", 1280, '1890–1900 年'),
 'ballast_now': ('Ballast House, Aston Quay.jpg', 1280, '2023 年'),
 'college_old': ('College Green, Dublin. County Dublin, Ireland-LCCN2002717401.jpg', 1280, '1890–1900 年'),
 'brownthomas_old': ('Brown Thomas 1887.jpg', 1280, '1887 年版画'),
 'davy_now': ('DavyByrnesPubDublin.jpg', 1280, '2004 年'),
 'museum_now': ('Irisches Nationalmuseum für Archäologie in Dublin, Irland (außen) 2024-07-22.jpg', 1280, '2024 年'),
 # 第 9 章
 'nli_old': ('Dublin, Nationalbiblioteket, Nordisk familjebok.jpg', 0, '1907 年出版'),
 'nli_portico': ('20130810 dublin216.JPG', 1280, '2013 年'),
 'nli_stairs': ('Dublino, national library of ireland, atrio 01.jpg', 1280, '2020 年'),
 'nli_dome': ('NLI Reading Room.jpg', 0, '2023 年'),
 'kildare_old': ('Kildare Street, Dublin.jpg', 1280, '1897–1904 年'),
 'cottage_old': ("Ann Hathaway's Cottage, Stratford-on-Avon, England-LCCN2002708134.jpg", 1280, '1890–1900 年'),
 'cottage_now': ("Anne Hathaway's Cottage - geograph.org.uk - 7228019.jpg", 1280, '2022 年'),
 'globe_old': ('The Globe Theatre from the Long Antwerp View of London.jpg', 1280, '十七世纪版画'),
 'globe_plaque': ('Plaque marking the Location of the Globe Theatre (01).jpg', 1280, '2021 年'),
 'newplace_now': ('Knot Garden in New Place - geograph.org.uk - 7753629.jpg', 1280, '2024 年'),
}
# 对齐：老照片按宽 960 量的两个地标，新照片上同样的两个地标（(x,y) 和量的时候的图宽）；crop 是新照片先裁的一块
A = {
 'island': dict(o=[(622,279),(775,340)], n=[(558,253),(659,298)], nw=960),
 'sorrento': dict(o=[(504,278),(831,272)], n=[(369,302),(846,312)], nw=960),
 'bray': dict(o=[(141,312),(420,137)], n=[(99,417),(473,193)], nw=960),
 'howth': dict(o=[(415,266),(708,287)], n=[(880,155),(1205,185)], nw=1594, crop=(1504,478,1504+1594,478+935)),
 'goat': dict(s=0.749, off=(-62,126), nw=1024),
}
EDGE = {'island': (32,36,40,36), 'bray': (12,20,8,8), 'sorrento': (2,215,2,2), 'howth': (20,190,2,20)}
# 共享资源页面上写的是上传账号，不是作者，按图上的字和说明改过来
AUTHOR = {'tower_old': 'William Lawrence 照相馆', 'mailboat_old': 'Robert French', 'pigeon_old': 'A. Duncan 画，Clayton 刻',
          'westland_old': 'Keogh Brothers 照相馆', 'ocstatue_old': 'William Lawrence 照相馆', 'gpo_old': 'William Lawrence 照相馆', 'pillar_top': '作者不详，爱尔兰国家图书馆藏',
          'ocbridge_old': '作者不详，美国国会图书馆藏', 'college_old': '作者不详，美国国会图书馆藏', 'brownthomas_old': '《都柏林的工商业》插图，W. Miller 画', 'eccles_door': 'Pointillist',
          'nli_old': '瑞典《北欧百科全书》插图', 'kildare_old': 'J. J. Clarke', 'cottage_old': '作者不详，美国国会图书馆藏', 'globe_old': '可能是 C. J. Visscher'}
# 竖着的照片在卡片里会被裁掉上下，这里定露出哪一段（CSS 的 object-position）
# 扫描时带进来的白边、底片黑边：(左, 上, 右, 下)，按下载的那一版量的
CROP = {'ocbridge_old': (28, 28, 1244, 918), 'college_old': (36, 34, 1246, 930),
        'cottage_old': (30, 30, 1254, 928), 'kildare_old': (0, 12, 1240, 940)}
POS = {'ocstatue_old': '50% 21%', 'octower_now': '50% 42%', 'eccles_door': '50% 16%', 'globe_old': '50% 0%'}
def curl(*a): return subprocess.run(['curl','-sfL','-A',UA,'--max-time','45','--retry','3','--retry-delay','4',*a], capture_output=True)
def meta():
    T = [v[0] for v in F.values()]; res = {}
    for i in range(0, len(T), 20):
        r = curl('--data-urlencode','titles='+'|'.join('File:'+t for t in T[i:i+20]),'-d','action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata','https://commons.wikimedia.org/w/api.php')
        for p in json.loads(r.stdout)['query']['pages'].values(): res[p['title'][5:]] = p['imageinfo'][0]
    return res
def clean(s): return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s or ''))).strip()
def fetch(k, M):
    t, w, _ = F[k]; i = M[t]; dst = SRC + k + '.img'
    if not os.path.exists(dst):
        u = i['url'].split('?')[0]
        if w and w < i['width']: u = u.replace('/commons/','/commons/thumb/') + '/%dpx-%s' % (w, u.rsplit('/',1)[1])
        r = curl('-o', dst, u)
        if r.returncode: return k + ' 下载失败 ' + u
    return None
def save(im, k, W=1200, q=84):
    if im.width > W: im = im.resize((W, round(im.height*W/im.width)), Image.LANCZOS)
    im.save(OUT+k+'.jpg', quality=q, optimize=True, progressive=True); return im.size
def main():
    os.makedirs(SRC, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    M = meta()
    with ThreadPoolExecutor(3) as ex: bad = [x for x in ex.map(lambda k: fetch(k, M), F) if x]
    if bad: sys.exit('\n'.join(bad))
    im = {k: ImageOps.exif_transpose(Image.open(SRC+k+'.img')).convert('RGB') for k in F}
    size = {}; done = set()
    for n, a in A.items():
        o, w = im[n+'_old'], im[n+'_now']
        if 'crop' in a: w = w.crop(a['crop'])
        if n == 'sorrento': w = w.point([round(255*(v/255)**.62) for v in range(256)]*3)   # 1993 年那张太暗，提亮
        if n == 'island': o = ImageOps.autocontrast(ImageOps.grayscale(o), cutoff=1).convert('RGB')
        fo, fn = o.width/960, w.width/a['nw']            # 换算到实际像素
        if 's' in a: s, (ox, oy) = a['s'], a['off']
        else:
            (x1,y1),(x2,y2) = a['o']; (u1,v1),(u2,v2) = a['n']
            s = ((x2-x1)**2+(y2-y1)**2)**.5 / ((u2-u1)**2+(v2-v1)**2)**.5
            ox = ((x1-u1*s)+(x2-u2*s))/2; oy = ((y1-v1*s)+(y2-v2*s))/2
        nw, nh = a['nw']*s, w.height/fn*s                 # 新照片在 960 坐标里的大小
        l, tp, r, b = EDGE.get(n, (2,2,2,2))               # 老照片四边各去掉多少（底片黑边、空白的天）
        L, T = max(l, ox), max(tp, oy); Rr, B = min(960-r, ox+nw), min(o.height/fo-b, oy+nh)
        oc = o.crop([round(v*fo) for v in (L,T,Rr,B)])
        nc = w.crop([round(v/s*fn) for v in (L-ox,T-oy,Rr-ox,B-oy)])
        W = min(1200, max(oc.width, nc.width)); H = round(W*(B-T)/(Rr-L))
        for k, c in ((n+'_old', oc), (n+'_now', nc)):
            size[k] = save(c.resize((W,H), Image.LANCZOS), k); done.add(k)
        print(n, 'scale %.3f' % s, 'crop', [round(v) for v in (L,T,Rr,B)], (W,H))
    for k in F:
        if k not in done: size[k] = save(im[k].crop(CROP[k]) if k in CROP else im[k], k)
    P = {}
    for k, (t, w, date) in F.items():
        e = M[t]['extmetadata']; g = lambda x: clean(e.get(x,{}).get('value',''))
        P[k] = dict(src='photos/%s.jpg' % k, w=size[k][0], h=size[k][1], date=date, author=AUTHOR.get(k) or g('Artist').replace('User: (WT-shared) ','').replace(' at wts wikivoyage','')[:90] or '作者不详',
                    licence=g('LicenseShortName'), licence_url=e.get('LicenseUrl',{}).get('value',''), page=M[t]['descriptionurl'],
                    changed='裁切、缩放' + {'island_old':'，转成黑白','sorrento_now':'，提亮'}.get(k,'') if k in done else '裁边、缩小' if k in CROP else '缩小', **({'pos': POS[k]} if k in POS else {}))
    open(R+'/app/data/photos.js','w').write('// 由 scripts/build_photos.py 生成，别手改\nexport default '+json.dumps(P, ensure_ascii=False, indent=1)+'\n')
    print(len(P), '张', sum(os.path.getsize(OUT+k+'.jpg') for k in F)//1024, 'KB')
    for k, v in P.items(): print(k, v['w'], v['h'], '|', v['author'], '|', v['licence'])
main()
