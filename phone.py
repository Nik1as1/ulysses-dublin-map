"""让同一个 Wi-Fi 下的手机也能打开地图。要口令；关掉这个窗口就停。
1905 普通网址，扫码就开；1906 加密网址，证书是这台 Mac 自己做的，Safari 会先警告一次，但只有它能用定位。"""
import hashlib, hmac, ipaddress, json, os, secrets, socket, ssl, subprocess, sys, threading, time, webbrowser
from functools import partial
from serve import APP, H, S

HERE = os.path.dirname(os.path.abspath(__file__)); HTTP, HTTPS = 1905, 1906
ACCESS, CERT = os.path.join(HERE, '.phone_access.json'), os.path.join(HERE, '.phone_cert.pem')

def private(path, text): # 只有自己能读的文件
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f: f.write(text)
def access():
    """口令和签名用的密钥，第一次用时生成。想换口令：删掉 .phone_access.json 再打开。"""
    try:
        with open(ACCESS) as f: return json.load(f)
    except FileNotFoundError: pass
    code = ''.join(secrets.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(8)) # 不用容易看混的字
    a = {'code': code[:4] + '-' + code[4:], 'key': secrets.token_hex(32)}
    private(ACCESS, json.dumps(a)); return a
def lan_ip():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try: s.connect(('192.0.2.1', 9)); ip = s.getsockname()[0] # 不会真的发出去，只是问系统走哪块网卡
        except OSError: return None
    return ip if ipaddress.ip_address(ip).is_private and not ip.startswith('127.') else None
def certificate(ip):
    """给这个地址做一张证书，地址没变就接着用，手机上不用再确认一次。"""
    try:
        with open(CERT) as f: old = f.readline().strip() == f'# {ip}'
        if old and time.time() - os.path.getmtime(CERT) < 300 * 86400: return CERT
    except FileNotFoundError: pass
    r = subprocess.run(['/usr/bin/openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '397', '-subj', '/CN=ulysses-map', '-addext', f'subjectAltName=IP:{ip}', '-addext', 'extendedKeyUsage=serverAuth', '-keyout', '/dev/stdout', '-out', '/dev/stdout'], capture_output=True, text=True)
    if r.returncode or 'BEGIN CERTIFICATE' not in r.stdout: return None
    private(CERT, f'# {ip}\n' + r.stdout); return CERT

class P(H):
    protocol_version, timeout = 'HTTP/1.1', 30
    acc, misses, locked = None, 0, 0.
    def who(self): return ipaddress.ip_address(self.client_address[0])
    def token(self): return hmac.new(self.acc['key'].encode(), b'ulysses:' + self.acc['code'].encode(), hashlib.sha256).hexdigest()
    def signed_in(self):
        for c in self.headers.get('Cookie', '').split(';'):
            k, _, v = c.strip().partition('=')
            if k == 'uly' and hmac.compare_digest(v.encode(), self.token().encode()): return True
        return False
    def host_ok(self): # 网址必须是内网地址，别的网站不能借手机的浏览器绕进来
        h = self.headers.get('Host', '').rsplit(':', 1)[0]
        if self.who().is_loopback: return h in ('127.0.0.1', 'localhost')
        try: return self.who().is_private and ipaddress.ip_address(h).is_private
        except ValueError: return h.endswith('.local') and self.who().is_private
    def page(self, code, html, *headers):
        b = html.encode(); self.send_response(code)
        for k, v in (('Content-Type', 'text/html; charset=utf-8'), ('Content-Length', str(len(b))), ('Referrer-Policy', 'no-referrer'), *headers): self.send_header(k, v)
        self.end_headers(); self.command == 'HEAD' or self.wfile.write(b)
    def gate(self): # 能往下走就返回 True，不能就在这里答掉
        path = self.path.split('?')[0]
        if not self.host_ok(): self.page(403, '打不开'); return False
        if self.who().is_loopback:
            if path != '/': return True
            self.page(200, guide(self.acc['code'])); return False
        if self.signed_in() or path in ('/icon-180.png', '/manifest.json'): return True # 加到主屏幕取图标时不带凭证
        self.page(401, LOGIN if path in ('/', '/index.html') else '先输口令'); return False
    def do_GET(self): self.gate() and super().do_GET()
    def do_HEAD(self): self.gate() and super().do_HEAD()
    def do_POST(self):
        n = self.headers.get('Content-Length', '')
        if not self.host_ok() or self.path != '/login' or not n.isdigit() or int(n) > 200: self.close_connection = True; return self.page(403, '打不开')
        said = self.rfile.read(int(n)).decode('ascii', 'replace').removeprefix('k=').upper().replace('-', '').strip()
        if time.time() < P.locked: return self.page(429, LOGIN.replace('<!--msg-->', '错得太多，等十分钟再试。'))
        if not hmac.compare_digest(said.encode(), self.acc['code'].replace('-', '').encode()):
            P.misses += 1
            if P.misses >= 5: P.misses, P.locked = 0, time.time() + 600
            return self.page(401, LOGIN.replace('<!--msg-->', '口令不对，再看一眼 Mac 上的。'))
        P.misses = 0
        self.page(303, '', ('Location', '/'), ('Set-Cookie', f'uly={self.token()}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax' + ('; Secure' if isinstance(self.connection, ssl.SSLSocket) else '')))
class Q(S):
    def handle_error(self, *a): pass # 手机中途断开很平常，不刷屏

STYLE = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:17px/1.8 -apple-system,"PingFang SC",sans-serif;color:#1d1d1f;max-width:760px;margin:0 auto;padding:32px 22px 60px}h1{font-size:26px;margin:0 0 8px}h2{font-size:19px;margin:36px 0 6px}p,ol{margin:0 0 12px}ol{padding-left:1.3em}svg{width:212px;display:block;margin:6px 0 10px}b{font-variant-numeric:tabular-nums}input,button{font:inherit;padding:10px 16px;border-radius:12px;border:0;background:#f0f0f3;width:100%;box-sizing:border-box;margin:0 0 12px}button{background:#0d5eaf;color:#fff;font-weight:600}.m{color:#5e5e66;font-size:15px}</style>'
# 口令放在网址的 # 后面：这一段不会发给服务器，也不会留在记录里
LOGIN = STYLE + '<title>尤利西斯 · 都柏林</title><h1>尤利西斯 · 都柏林</h1><p>输入 Mac 上显示的口令。</p><p style="color:#b3261e"><!--msg--></p><form method="post" action="/login"><input name="k" autocomplete="off" autocapitalize="characters" placeholder="口令" aria-label="口令" required><button>打开</button></form><script>const k=location.hash.match(/^#k=([\\w-]+)$/);if(k){history.replaceState(null,"","/");document.forms[0].k.value=k[1];document.forms[0].submit()}</script>'
def guide(code):
    ip = lan_ip()
    if not ip: return STYLE + '<title>在手机上打开</title><h1>在手机上打开</h1><p>这台 Mac 现在没有连上 Wi-Fi。连上以后刷新这一页。</p>'
    a, b = f'http://{ip}:{HTTP}', f'https://{ip}:{HTTPS}'
    return STYLE + f'''<title>在手机上打开</title><h1>在手机上打开</h1>
<p>手机和这台 Mac 连同一个 Wi-Fi。用手机相机扫这个码，点弹出来的网址。</p>{svg(qr(f"{a}/#k={code}"))}
<p>扫不了，就在手机的 Safari 里输 <b>{a}</b>，口令是 <b>{code}</b>。</p>
<h2>想用“我在哪”</h2><p>苹果只让加密的网址用定位，所以要扫另一个码：</p>{svg(qr(f"{b}/#k={code}"))}
<p>Safari 会先警告“此连接非私人连接”。这是因为证书是这台 Mac 自己做的，没有机构担保。看清地址是 <b>{ip}</b>，再点“显示详细信息”，然后点“访问此网站”。只要确认一次。</p>
<h2>带出门</h2><p>上面两种只在家里的 Wi-Fi 能用。要在街上用，得在 Mac 和手机上各装一个 Tailscale，步骤在 README 里。</p>
<p class="m">只在自己家的 Wi-Fi 用，办公室和咖啡馆别开。关掉那个终端窗口，手机就打不开了。</p>'''

def qr(text):
    """二维码：固定用第 4 版、L 级纠错，最多 78 个字节，够放一个网址。返回 33×33 的黑白格。"""
    d = text.encode(); assert len(d) <= 78
    bits = f'0100{len(d):08b}' + ''.join(f'{b:08b}' for b in d) + '0000'
    cw = ([int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)] + [0xEC, 0x11] * 40)[:80]
    exp = [1] # 纠错码在 GF(256) 里算
    while len(exp) < 255: x = exp[-1] << 1; exp.append(x ^ 0x11D if x > 255 else x)
    log = {v: i for i, v in enumerate(exp)}
    mul = lambda a, b: exp[(log[a] + log[b]) % 255] if a and b else 0
    gen = [1]
    for i in range(20): gen = [a ^ mul(b, exp[i]) for a, b in zip(gen + [0], [0] + gen)]
    rem = cw + [0] * 20
    for i in range(80):
        f = rem[i]
        for j, g in enumerate(gen): rem[i + j] ^= mul(g, f)
    stream = ''.join(f'{b:08b}' for b in cw + rem[80:])
    n = 33; M = [[None] * n for _ in range(n)]
    for r, c in ((3, 3), (3, 29), (29, 3)): # 三个角上的大方块
        for y in range(-4, 5):
            for x in range(-4, 5):
                if 0 <= r + y < n and 0 <= c + x < n: M[r + y][c + x] = max(abs(x), abs(y)) not in (2, 4)
    for y in range(-2, 3):
        for x in range(-2, 3): M[26 + y][26 + x] = max(abs(x), abs(y)) != 1
    for i in range(8, 25): M[6][i] = M[i][6] = i % 2 == 0
    v = r = 0b01000 << 10 # L 级、0 号掩码，再加校验
    for i in range(4, -1, -1):
        if r >> (i + 10) & 1: r ^= 0x537 << i
    v = (v | r) ^ 0x5412; bit = lambda i: bool(v >> i & 1)
    for i in range(15):
        y, x = (i, 8) if i < 6 else (i + 1, 8) if i < 8 else (8, 7) if i == 8 else (8, 14 - i)
        M[y][x] = bit(i)
        y, x = (8, n - 1 - i) if i < 8 else (n - 15 + i, 8)
        M[y][x] = bit(i)
    M[n - 8][8] = True
    it = iter(stream)
    for right in range(n - 1, 0, -2): # 从右下角开始，两列两列地蛇形往上填
        right -= right <= 6
        for k in range(n):
            y = k if (right + 1) & 2 else n - 1 - k
            for x in (right, right - 1):
                if M[y][x] is None: M[y][x] = (next(it, '0') == '1') ^ ((x + y) % 2 == 0)
    return M
def svg(M):
    n = len(M) + 8
    return f'<svg viewBox="0 0 {n} {n}" role="img" aria-label="二维码" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h{n}v{n}H0z"/><path d="{"".join(f"M{x + 4} {y + 4}h1v1h-1z" for y, row in enumerate(M) for x, on in enumerate(row) if on)}"/></svg>'

if __name__ == '__main__':
    P.acc = access(); ip = lan_ip(); handler = partial(P, directory=APP)
    try: web = Q(('0.0.0.0', HTTP), handler)
    except OSError: print('手机入口已经开着。'); '--no-open' in sys.argv or webbrowser.open(f'http://127.0.0.1:{HTTP}/'); sys.exit()
    cert = ip and certificate(ip)
    if cert:
        tls = Q(('0.0.0.0', HTTPS), handler); ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(cert)
        tls.socket = ctx.wrap_socket(tls.socket, server_side=True, do_handshake_on_connect=False) # 握手放到各自的线程里，一个卡住不拖累别人
        threading.Thread(target=tls.serve_forever, daemon=True).start()
    print(f'手机入口开着。怎么打开，看这一页：http://127.0.0.1:{HTTP}/\n关掉这个窗口就停。')
    if '--no-open' not in sys.argv: threading.Timer(.4, webbrowser.open, [f'http://127.0.0.1:{HTTP}/']).start()
    try: web.serve_forever()
    except KeyboardInterrupt: pass
