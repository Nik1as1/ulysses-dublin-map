"""手机入口的检查：只在本机跑，假装请求来自手机，用临时口令，不碰真的口令文件。用法：python3 scripts/test_phone.py"""
import http.client, ipaddress, os, sys, threading
from functools import partial
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import phone
from serve import APP
bad = 0
def ok(name, c, extra=''):
    global bad; bad += not c; print('PASS' if c else 'FAIL', name, '' if c else extra)
class T(phone.P):
    acc = {'code': 'ABCD-2345', 'key': 'k' * 64}; ip = '192.168.1.50'
    def who(self): return ipaddress.ip_address(T.ip)
s = phone.Q(('127.0.0.1', 0), partial(T, directory=APP)); threading.Thread(target=s.serve_forever, daemon=True).start()
def ask(path, method='GET', host='192.168.1.9:1905', body=None, **h):
    c = http.client.HTTPConnection('127.0.0.1', s.server_port, timeout=5); c.putrequest(method, path, skip_host=True); c.putheader('Host', host)
    if body is not None: c.putheader('Content-Length', str(len(body)))
    for k, v in h.items(): c.putheader(k, v)
    c.endheaders(body.encode() if body is not None else None); r = c.getresponse(); return r.status, r.read().decode('utf-8', 'replace'), r.getheader('Set-Cookie')
st, b, _ = ask('/'); ok('没口令只看到输入页', st == 401 and '输入 Mac 上显示的口令' in b and 'ABCD' not in b, st)
for p in ('/js/main.js', '/data/text/1.json', '/index.html', '/data/places.js?x=1', '//index.html', '/%2e%2e/phone.py', '/../.phone_access.json'):
    st, b, _ = ask(p); ok('没口令拿不到 ' + p, st == 401 and 'import' not in b and 'ABCD' not in b, (st, b[:60]))
st, _, ck = ask('/login', 'POST', body='k=WRONG'); ok('错口令', st == 401 and not ck, st)
st, _, ck = ask('/login', 'POST', body='k=abcd2345'); ok('对口令，大小写和横线不计较', st == 303 and ck and 'HttpOnly' in ck and 'SameSite=Lax' in ck, (st, ck))
good = ck.split(';')[0]
st, b, _ = ask('/', Cookie=good); ok('输过口令能打开', st == 200 and '都柏林' in b and 'js/main.js' in b, st)
st, b, _ = ask('/js/main.js', Cookie='a=1; ' + good); ok('输过口令拿得到程序', st == 200 and 'import' in b, st)
for p in ('/../phone.py', '/%2e%2e/.phone_access.json', '/..%2f.phone_cert.pem'): st, b, _ = ask(p, Cookie=good); ok('输过口令也出不了网页文件夹 ' + p, st == 404, st)
st, _, _ = ask('/', Cookie='uly=' + '0' * 64); ok('假凭证不行', st == 401, st)
for h in ('evil.example', '8.8.8.8:1905', '', '127.0.0.1:1905'): st, b, _ = ask('/', host=h, Cookie=good); ok(f'网址不是内网地址就拒绝 {h!r}', st == 403 or (h.startswith('127') and st == 200), st)
T.ip = '93.184.216.34'; st, _, _ = ask('/', Cookie=good); ok('外网来的一律拒绝', st == 403, st)
T.ip = '127.0.0.1'; st, b, _ = ask('/', host='127.0.0.1:1905'); ok('Mac 自己看到的是说明页', st == 200 and '在手机上打开' in b, st)
st, _, _ = ask('/', host='192.168.1.9:1905'); ok('说明页只认本机网址', st == 403, st)
T.ip = '192.168.1.50'
st, b, _ = ask('/login', 'POST', body='k=' + 'A' * 5000); ok('太长的请求不读', st == 403, st)
for i in range(5): st, _, _ = ask('/login', 'POST', body='k=NO' + str(i))
st, b, _ = ask('/login', 'POST', body='k=ABCD-2345'); ok('错五次就锁住，对的也不行', st == 429 and '十分钟' in b, st)
st, _, _ = ask('/', Cookie=good); ok('锁住时，已经进来的不受影响', st == 200, st)
s.shutdown(); print('有问题' if bad else '全部通过'); sys.exit(bool(bad))
