"""只在这台电脑上打开地图：http://127.0.0.1:1904 。端口固定，打卡记录才不会丢。"""
import os, sys, threading, urllib.request, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app'); PORT = 1904; URL = f'http://127.0.0.1:{PORT}/'
class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
class S(ThreadingHTTPServer): request_queue_size = 128 # 默认只排 5 个，两页一起开时会有文件被拒，页面就是空的
def ours():
    try: return '尤利西斯 · 都柏林' in urllib.request.urlopen(URL, timeout=2).read(2000).decode('utf-8', 'replace')
    except Exception: return False
if __name__ == '__main__':
    quiet = '--no-open' in sys.argv
    try: s = S(('127.0.0.1', PORT), partial(H, directory=APP))
    except OSError:
        if ours(): print('地图已经开着：', URL); quiet or webbrowser.open(URL); sys.exit()
        sys.exit(f'端口 {PORT} 被别的程序占用了，先关掉那个程序再打开。')
    print('地图开着：', URL, '\n关掉这个窗口就停。')
    if not quiet: threading.Timer(.4, webbrowser.open, [URL]).start()
    try: s.serve_forever()
    except KeyboardInterrupt: pass
