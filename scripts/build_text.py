"""从公版的古登堡文本生成 app/data/text/章号.json：每章按段落排好，标上通用行号。
行号是和带行号的 TEI 版逐词对齐得来的；TEI 的文字有版权声明，这里只借行号，一个字也不写进输出。
重跑：python3 -I scripts/build_text.py [章号…]，不写章号就全做"""
import re, os, sys, json, difflib, html
from concurrent.futures import ProcessPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t = open(R+'/source/gutenberg/pg4300.txt', encoding='utf-8-sig').read().replace('\r','')
t = t[t.index('*** START'):t.index('*** END')]
t = t[t.index('— I —', t.index('[ 18 ]')):]
ch = re.split(r'\n\[ *(\d+) *\]\n', t)
chap = {int(ch[i]): ch[i+1] for i in range(1, len(ch), 2)}
W = lambda s: re.findall(r"[a-z0-9]+", s.lower().replace('’','').replace("'",''))
VERSE = {1: [105, 110, 112, 130, 169, 170, 171, 216, 217, 288, 290, 292, 364], 2: [34, 42, 53, 135, 157, 175], 3: [2, 54, 60, 76],
         4: [86, 136, 143, 145, 170], 5: [8, 44, 51, 73, 84], 6: [75, 169, 338], 7: [28, 218, 241, 270, 293, 373], 8: [6, 15, 17, 25, 57, 147, 325, 330],
         9: [10, 13, 37, 44, 53, 67, 110, 120, 274, 276, 344, 435, 445, 457, 462, 481],
         10: [526]} # 要保留换行的诗和歌
TEI = {1: 'u01_telemachus', 2: 'u02_nestor', 3: 'u03_proteus', 4: 'u04_calypso', 5: 'u05_lotus-eaters', 6: 'u06_hades', 7: 'u07_aeolus', 8: 'u08_lestrygonians', 9: 'u09_scylla', 10: 'u10_wandering_rocks', 11: 'u11_sirens', 12: 'u12_cyclops', 13: 'u13_nausica', 14: 'u14_oxen', 15: 'u15_circe', 16: 'u16_eumaeus', 17: 'u17_ithaca', 18: 'u18_penelope'}
PIC = {9: '[music: Gloria in excelsis Deo]', 17: '[music: Little Harry Hughes]'} # 书里的乐谱，古登堡文本里只写着 [Illustration]
def build(n):
    raw = [p for p in re.split(r'\n\s*\n', chap[n]) if p.strip() and not re.fullmatch(r'\s*(— I+ —|\*\s+\*\s+\*)\s*', p)] # 第十章片段之间的三个星号不算一段
    raw = [p.replace('[Illustration]', PIC.get(n, '[Illustration]')) for p in raw]
    if n == 18: # 原书全章只有八个不分段的长句；为了好读，按 split18.txt 里的开头切成小段，一个字不改
        cuts = [b.split('\n') for b in open(R+'/scripts/split18.txt', encoding='utf-8').read().strip().split('\n\n')]
        out = []
        for k, p in enumerate(raw):
            p = ' '.join(p.split()); at = [0]
            for c in cuts[k] if k < len(cuts) else []:
                j = p.find(c, at[-1] + 1)
                if j < 0: raise SystemExit(f'第 {k+1} 句里找不到：{c}')
                at.append(j)
            out += [p[x:y].strip() for x, y in zip(at, at[1:] + [len(p)])]
        assert ' '.join(out) == ' '.join(' '.join(p.split()) for p in raw); raw = out
    paras = [' '.join(p.split()) for p in raw]
    x = open(f'{R}/source/tei/{TEI[n]}.xml', encoding='utf-8').read()
    toks, cur = [], None
    for m in re.finditer(r'<lb n="(\d+)"/>|<[^>]+>|([^<]+)', x[x.index('<div type="episode"'):]):
        if m[1]: cur = int(m[1][2:])
        elif m[2]: toks += [(w, cur) for w in W(m[2])]
    g = [(w, i) for i, p in enumerate(paras) for w in W(p.replace('_',''))]
    line = {}
    for a, c, k in difflib.SequenceMatcher(None, [w for w,_ in g], [w for w,_ in toks], autojunk=False).get_matching_blocks():
        for j in range(k): line.setdefault(g[a+j][1], []).append(toks[c+j][1])
    P = []
    for i, p in enumerate(paras):
        L = [v for v in line.get(i, []) if v]
        v = i in VERSE.get(n, [])
        src = '\n'.join(s.strip() for s in raw[i].strip().split('\n')) if v else p
        h = re.sub(r'_([^_]+)_', r'<i>\1</i>', html.escape(src, quote=False)).replace('_','')
        P.append(dict(i=i, a=min(L) if L else None, b=max(L) if L else None, t=h, **({'v': 1} if v else {}), **({'h': 1} if n == 7 and (p.isupper() or p == '???' or 'KEY(E)S' in p) else {}))) # h：第七章的报纸标题
    bad = [(p['i'], p['a'], q['a']) for p, q in zip(P, P[1:]) if p['a'] and q['a'] and q['a'] < p['a']]
    json.dump(P, open(f'{R}/app/data/text/{n}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    return (n, len(P), '段，末行', max(p['b'] or 0 for p in P), '缺行号', [p['i'] for p in P if not p['a']], '倒序', bad)
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as pool:
        for r in pool.map(build, [int(a) for a in sys.argv[1:]] or TEI): print(*r)
