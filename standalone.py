"""Package the site as one locally browsable HTML file."""
from pathlib import Path
import base64

def read(name):
    return Path(name).read_text()

art = base64.b64encode(Path('art.svg').read_bytes()).decode()
css = read('style.css').replace('art.svg', 'data:image/svg+xml;base64,' + art)
js = read('app.js').replace("load('tutorials.md')", "load('data:text/plain;base64," + base64.b64encode(Path('tutorials.md').read_bytes()).decode() + "')")
html = read('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
Path('Build-Your-Own-X.html').write_text(html.replace('<script src="app.js"></script>', '<script>'+js+'</script>'))
