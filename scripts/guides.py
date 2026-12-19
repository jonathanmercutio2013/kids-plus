# Builds the parents' guide web pages (one per language) from docs/*.md into src/guides.js.
# Run after editing a guide: python scripts/guides.py
import html, json, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..')
SITE = 'https://kids-plus.jonathanmercutio.workers.dev'
GUIDES = [
    {'lang': 'es', 'file': 'guia-padres.md', 'path': '/es/guia-perfil-infantil-stremio',
     'title': 'Perfil infantil en Stremio y Nuvio: guía paso a paso | Kids+',
     'desc': 'Cómo crear un perfil para niños en Stremio o Nuvio con control parental por edad (0+ a 12+): PIN, catálogos filtrados y búsqueda segura. Gratis.',
     'cta': 'Crear mi enlace de Kids+', 'other': 'Otros idiomas'},
    {'lang': 'en', 'file': 'parents-guide.md', 'path': '/en/kids-profile-stremio-guide',
     'title': 'Kids profile in Stremio and Nuvio: step-by-step guide | Kids+',
     'desc': 'How to set up a kid-safe profile in Stremio or Nuvio with age filtering (0+ to 12+): PIN, filtered catalogs and safe search. Free.',
     'cta': 'Create my Kids+ link', 'other': 'Other languages'},
    {'lang': 'pt', 'file': 'guia-pais.md', 'path': '/pt/perfil-infantil-stremio',
     'title': 'Perfil infantil no Stremio e no Nuvio: guia passo a passo | Kids+',
     'desc': 'Como criar um perfil infantil no Stremio ou no Nuvio com controle parental por idade (0+ a 12+): PIN, catálogos filtrados e busca segura. Grátis.',
     'cta': 'Criar meu link do Kids+', 'other': 'Outros idiomas'},
    {'lang': 'fr', 'file': 'guide-parents-fr.md', 'path': '/fr/profil-enfant-stremio',
     'title': 'Profil enfant dans Stremio et Nuvio : guide pas à pas | Kids+',
     'desc': 'Comment créer un profil enfant dans Stremio ou Nuvio avec un contrôle parental par âge (0+ à 12+) : code PIN, catalogues filtrés et recherche sûre. Gratuit.',
     'cta': 'Créer mon lien Kids+', 'other': 'Autres langues'},
]
NAMES = {'es': 'Español', 'en': 'English', 'pt': 'Português', 'fr': 'Français'}


def slug(text):
    t = re.sub(r'<[^>]+>', '', text).lower()
    t = re.sub(r'[^\w\s-]', '', t, flags=re.UNICODE)
    return re.sub(r'\s', '-', t.strip())


def inline(text):
    keep = []
    def stash(s):
        keep.append(s)
        return '\x00%d\x00' % (len(keep) - 1)
    text = re.sub(r'`([^`]+)`', lambda m: stash('<code>%s</code>' % html.escape(m.group(1))), text)
    def link(m):
        label, url = m.group(1), m.group(2)
        ext = url.startswith('http')
        return stash('<a href="%s"%s>%s</a>' % (html.escape(url), ' target="_blank" rel="noopener noreferrer"' if ext else '', inline(label)))
    text = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, text)
    text = re.sub(r'https?://[^\s)]+[^\s).,;:]', lambda m: stash('<a href="%s">%s</a>' % (html.escape(m.group(0)), html.escape(m.group(0)))), text)
    text = html.escape(text, quote=False)
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', text)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m.group(1))], text)


def markdown(md):
    out, lines, i = [], md.split('\n'), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        m = re.match(r'^(#{1,3}) (.*)$', line)
        if m:
            lvl, txt = len(m.group(1)), inline(m.group(2))
            out.append('<h%d id="%s">%s</h%d>' % (lvl, slug(txt), txt, lvl))
            i += 1
            continue
        if line.strip() == '---':
            out.append('<hr>')
            i += 1
            continue
        if line.startswith('> '):
            buf = []
            while i < len(lines) and lines[i].startswith('> '):
                buf.append(lines[i][2:])
                i += 1
            out.append('<blockquote><p>%s</p></blockquote>' % inline(' '.join(buf)))
            continue
        if line.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not all(re.fullmatch(r'-+', c) for c in r)]
            t = '<div class="tablewrap"><table><thead><tr>%s</tr></thead><tbody>' % ''.join('<th>%s</th>' % inline(c) for c in head)
            t += ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % inline(c) for c in r) for r in body)
            out.append(t + '</tbody></table></div>')
            continue
        m = re.match(r'^(\d+\.|-) ', line)
        if m:
            tag = 'ol' if m.group(1)[0].isdigit() else 'ul'
            items = []
            while i < len(lines) and re.match(r'^(\d+\.|-) ', lines[i]):
                item = re.sub(r'^(\d+\.|-) ', '', lines[i])
                i += 1
                sub = []
                while i < len(lines) and re.match(r'^\s{2,}- ', lines[i]):
                    sub.append(inline(re.sub(r'^\s+- ', '', lines[i])))
                    i += 1
                items.append(inline(item) + ('<ul>%s</ul>' % ''.join('<li>%s</li>' % s for s in sub) if sub else ''))
            out.append('<%s>%s</%s>' % (tag, ''.join('<li>%s</li>' % x for x in items), tag))
            continue
        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(r'^(#|>|\||-{3}|\d+\. |- )', lines[i]):
            buf.append(lines[i])
            i += 1
        out.append('<p>%s</p>' % inline(' '.join(buf)))
    return '\n'.join(out)


def page(g, body):
    alt = ''.join('<link rel="alternate" hreflang="%s" href="%s%s">\n' % (o['lang'], SITE, o['path']) for o in GUIDES)
    alt += '<link rel="alternate" hreflang="x-default" href="%s%s">\n' % (SITE, GUIDES[1]['path'])
    langs = ' · '.join('<a href="%s" hreflang="%s">%s</a>' % (o['path'], o['lang'], NAMES[o['lang']]) for o in GUIDES if o is not g)
    cta = '<p class="cta"><a class="btn" href="/configure?ref=guide-%s">%s</a></p>' % (g['lang'][:2], html.escape(g['cta']))
    return '''<!DOCTYPE html>
<html lang="%(lang)s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(site)s%(path)s">
%(alt)s<meta property="og:type" content="article"><meta property="og:site_name" content="Kids+">
<meta property="og:title" content="%(title)s"><meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(site)s%(path)s"><meta property="og:image" content="%(site)s/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo.svg"><link rel="stylesheet" href="/assets/app.css"></head>
<body><header><a href="/configure?ref=guide-%(lang)s"><img src="/logo.svg" alt="Kids+" width="40" height="40"></a><h1>Kids+</h1><nav class="lang" aria-label="%(other)s">%(langs)s</nav></header>
<main><article class="guide">%(cta)s
%(body)s
%(cta)s</article></main>
<footer><p><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><img class="tmdbLogo" src="/assets/tmdb.svg" alt="TMDB" width="92" height="12"></a> · This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</p>
<p><a href="https://github.com/jonathanmercutio2013/kids-plus" target="_blank" rel="noopener noreferrer">GitHub</a> · MIT · <a href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer">Ko-fi</a></p></footer>
</body></html>''' % {'lang': g['lang'], 'title': html.escape(g['title']), 'desc': html.escape(g['desc']), 'site': SITE, 'path': g['path'],
                     'alt': alt, 'other': html.escape(g['other']), 'langs': langs, 'cta': cta, 'body': body}


pages = {}
for g in GUIDES:
    md = open(os.path.join(ROOT, 'docs', g['file']), encoding='utf-8').read()
    # links between the guides in the repo become links between the pages
    for o in GUIDES:
        md = md.replace('(docs/%s' % o['file'], '(%s' % o['path']).replace('(%s' % o['file'], '(%s' % o['path'])
    md = md.replace(SITE + '/configure', SITE + '/configure?ref=guide-' + g['lang'])  # counted as visits from the guide
    pages[g['path']] = page(g, markdown(md))

sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
for path in ['/configure'] + [g['path'] for g in GUIDES]:
    sitemap += '  <url><loc>%s%s</loc>' % (SITE, path)
    if path != '/configure':
        sitemap += ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s"/>' % (o['lang'], SITE, o['path']) for o in GUIDES)
    sitemap += '</url>\n'
sitemap += '</urlset>\n'

with open(os.path.join(ROOT, 'src', 'guides.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Parents\' guide pages and sitemap. Generated by scripts/guides.py from docs/*.md; do not edit by hand.\n')
    f.write('export const GUIDE_PAGES = %s;\n' % json.dumps(pages, ensure_ascii=False))
    f.write('export const SITEMAP = %s;\n' % json.dumps(sitemap))
print({p: len(h) for p, h in pages.items()})
