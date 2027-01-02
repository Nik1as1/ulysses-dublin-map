"""检查内容数据：注释原词、引文、行号、地点引用、照片是否都对得上。改了 app/data/ 里的内容就跑：python3 -I scripts/check.py"""
import json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = """const u = p => import('file://%s/app/data/' + p), P = (await u('places.js')).default, c = await u('chapters.js'), F = (await u('photos.js')).default, E = {}
for (const x of c.default) if (x.done === 'full') E[x.n] = (await u(`ep${String(x.n).padStart(2, '0')}.js`)).default
console.log(JSON.stringify({ E, P, F, C: c.default, R: c.routes }))""" % R
r = subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr)
D = json.loads(r.stdout); E, P, F, C = D['E'], D['P'], D['F'], D['C']
P = {k: {**P[p['same']], **p} if 'same' in p else p for k, p in P.items()}
T = {f.split('.')[0]: json.load(open(f'{R}/app/data/text/{f}')) for f in os.listdir(R + '/app/data/text')}
strip = lambda s: re.sub('<[^>]+>', '', s).replace('&amp;', '&'); han = lambda o: len(re.findall('[\u4e00-\u9fff]', json.dumps(o, ensure_ascii=False)))
ids = re.findall(r'^  (\w+): \{', open(R + '/app/data/places.js').read(), re.M)
bad = [f'地点重名，后面的会盖掉前面的：{k}' for k in sorted({k for k in ids if ids.count(k) > 1})]
lines = lambda n: sum(r['ep'] == int(n) for r in D['R'])
for n, e in E.items():
    t = T[n]; nxt = notes = beats = 0; seen = set(); say = lambda m: bad.append(f'第 {n} 章 {m}')
    for s in e['scenes']:
        a, b = s['p']; ids = [x[0] for x in s['notes']]
        if a != nxt: say(f"{s['id']} 段号没接上：应从 {nxt} 开始，写的是 {a}")
        nxt = b + 1
        if len(set(ids)) != len(ids): say(s['id'] + ' 注释 id 重复')
        for x in s['notes']:
            notes += 1
            if not a <= x[1] <= b: say(f"{s['id']}/{x[0]} 段号 {x[1]} 不在本场景")
            elif x[2] not in strip(t[x[1]]['t']): say(f"{s['id']}/{x[0]} 原文第 {x[1]} 段里没有 “{x[2]}”")
            elif x[2] not in t[x[1]]['t'].replace('&amp;', '&'): print(f"提示：第 {n} 章 {s['id']}/{x[0]} 的原词跨了斜体，英文里不会标出来")
        for x in s['beats']:
            if isinstance(x.get('fit'), str):
                if not any(r['ep'] == int(n) and r.get('id') == x['fit'] for r in D['R']): say(f"{s['id']} 要框住的线 {x['fit']} 不存在")
            elif x.get('fit', 1) > lines(n): say(f"{s['id']} 要框住第 {x['fit']} 条线，这一章只有 {lines(n)} 条")
            beats += 1; at = [x['at'], x.get('body') or s['body'], *re.findall(r'\[(\w+)\|', x['t'])]; seen |= {at[0], *at[2:]}
            for g in at:
                if g not in P: say(f"{s['id']} 地点不存在 {g}")
                elif P[g]['ep'] != int(n): say(f"{s['id']} 用了别章的地点 {g}")
            for g in re.findall(r'\{(\w+)\|', x['t']):
                if g not in ids: say(f"{s['id']} 正文引用了不存在的注释 {g}")
            if re.search(r'[\[{][^|\]}]*[\]}]', x['t']): say(f"{s['id']} 有写坏的标记：{x['t'][:40]}")
    for r in D['R']: # 路线的 s 是第几节，从 1 数起
        if r['ep'] == int(n) and any(not 1 <= x <= len(e['scenes']) for x in r.get('s', [])): say(f"路线 {r.get('id')} 归到了不存在的节 {r['s']}")
    if nxt != len(t): say(f'只覆盖到第 {nxt - 1} 段，全章 {len(t)} 段')
    lost = [k for k, p in P.items() if p['ep'] == int(n) and k not in seen]
    if lost: say(f'这些地点正文里没提到：{lost}')
    print(f"第 {n} 章：{len(e['scenes'])} 个场景，{beats} 段伴读，{notes} 条注释，{sum(p['ep'] == int(n) for p in P.values())} 个地点，{han(e)} 字")
for k, p in P.items():
    t = T[str(p['ep'])]; hit = [x for x in t if p['quote'] in strip(x['t'])]; ln = int(p['line'].split('.')[1])
    if not hit: bad.append(f"{k} 引文在第 {p['ep']} 章原文里找不到：{p['quote']}")
    elif not any((x['a'] or 0) <= ln <= (x['b'] or 0) for x in hit): bad.append(f"{k} 行号 {p['line']} 对不上，引文在 {hit[0]['a']}–{hit[0]['b']}")
    if p['line'].split('.')[0] != str(p['ep']): bad.append(k + ' 行号章数不对')
    if p['sure'] in ('disputed', 'approx', 'guess') and not p.get('note'): print('提示：', k, '位置不确定，但没写说明')
    bad += [f'{k} 照片不存在 {q}' for q in sum(p.get('photos', {}).values(), []) if q not in F]
idle = set(F) - {q for p in P.values() for q in sum(p.get('photos', {}).values(), [])}
if idle: print('提示：没用上的照片', sorted(idle))
print(f"一共 {len(P)} 个地点，{len(F)} 张照片，{han([E, P, C])} 字")
print('\n'.join(bad) if bad else '全部对得上'); sys.exit(bool(bad))
