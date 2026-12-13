# Incrusta el JS y el CSS del build en dist/index.html (las imágenes siguen como archivos).
import re, pathlib
d = pathlib.Path('dist'); html = (d / 'index.html').read_text()
def js(m):
    code = (d / m.group(1)).read_text().replace('</script', '<\\/script')
    return f'<script type="module">{code}</script>'
def css(m):
    return '<style>' + (d / m.group(1)).read_text() + '</style>'
html = re.sub(r'<script type="module" crossorigin src="\./(assets/[^"]+\.js)"></script>', js, html)
html = re.sub(r'<link rel="stylesheet" crossorigin href="\./(assets/[^"]+\.css)">', css, html)
assert 'src="./assets' not in html and 'href="./assets' not in html, 'quedó un asset sin incrustar'
(d / 'index.html').write_text(html)
for f in (d / 'assets').glob('*'): f.unlink()
(d / 'assets').rmdir()
print('ok', len(html))
