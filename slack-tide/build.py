# Run after changing any file: rebuilds sw.js so browsers and installed copies pick up the update.
import hashlib, json, os
R = os.path.dirname(os.path.abspath(__file__)); P = lambda f: os.path.join(R, f)
skip = ('sw.js', 'sw.template.js', 'build.py', 'README.md')
files = sorted([f for f in os.listdir(R) if os.path.isfile(P(f)) and f not in skip and not f.startswith('.') and not f.endswith('.txt')] + [d + '/' + f for d in ('lib', 'icons') for f in os.listdir(P(d))])
H = {f: hashlib.sha1(open(P(f), 'rb').read()).hexdigest()[:10] for f in files}
core = [f for f in files if f.endswith(('.html', '.js', '.css', '.webmanifest'))]
open(P('sw.js'), 'w').write(open(P('sw.template.js')).read().replace('__FILES__', json.dumps(H)).replace('__CORE__', json.dumps(core)))
print(len(files), 'files,', round(sum(os.path.getsize(P(f)) for f in files) / 1e6, 1), 'MB')
