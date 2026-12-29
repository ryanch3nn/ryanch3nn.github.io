# Shows the site on this computer at http://localhost:5178 and refreshes the page whenever you save a file.
# Only for editing: the published site doesn't use it.
import http.server, os, time

ROOT = os.path.dirname(os.path.abspath(__file__))
RELOAD = b"<script>(async()=>{let v;for(;;){try{const n=await(await fetch('/__changed?'+(v||''))).text();if(v&&n!=v)location.reload();v=n}catch{await new Promise(r=>setTimeout(r,1000))}}})()</script>"

def newest():
    times = [0]
    for folder, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith('.')]
        for f in files:
            try: times.append(os.stat(os.path.join(folder, f)).st_mtime_ns)
            except OSError: pass  # saved or deleted at this very moment
    return str(max(times))

class Site(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=ROOT)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')  # never show an old copy
        super().end_headers()
    def page(self, body, kind):
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        path, _, seen = self.path.partition('?')
        if path == '/__changed':  # waits up to 20 seconds for a save
            end = time.time() + 20
            while (now := newest()) == seen and time.time() < end: time.sleep(.4)
            return self.page(now.encode(), 'text/plain')
        if path in ('/', '/index.html'):
            with open(os.path.join(ROOT, 'index.html'), 'rb') as f: return self.page(f.read() + RELOAD, 'text/html; charset=utf-8')
        super().do_GET()
    def log_message(self, *a): pass

if __name__ == '__main__':
    http.server.ThreadingHTTPServer(('127.0.0.1', 5178), Site).serve_forever()
