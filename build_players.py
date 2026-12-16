import os, re, json
from datetime import date

DIR = os.path.dirname(os.path.abspath(__file__))
TODAY = date.today().isoformat()
GEAR_SLOTS = ['Игровая мышь', 'Клавиатура', 'Наушники', 'Коврик']

def load_db(js_text):
    m = re.search(r'const\s+PLAYERS_DB\s*=\s*(\[[\s\S]*?\]);', js_text)
    raw = re.sub(r'([{,]\s*)([a-zA-Z0-9_]+)\s*:', r'\1"\2":', m.group(1)).replace("'", '"')
    return json.loads(re.sub(r',\s*([}\]])', r'\1', raw))

def make_preview(ch):
    c = ch.get('color') or '#00ffff'
    l, t = max(3, int(ch.get('size', 1.5) * 3.5)), max(1, int(ch.get('thick', 0.5) * 2))
    g = max(3, int((ch.get('gap', -3) + 5) * 1.4))
    dot = f'<div class="absolute" style="width:{t}px;height:{t}px;background:{c}"></div>' if ch.get('dot') else ''
    return (f'{dot}<div class="absolute" style="width:{l}px;height:{t}px;background:{c};transform:translateX(-{g}px)"></div>'
            f'<div class="absolute" style="width:{l}px;height:{t}px;background:{c};transform:translateX({g}px)"></div>'
            f'<div class="absolute" style="width:{t}px;height:{l}px;background:{c};transform:translateY(-{g}px)"></div>'
            f'<div class="absolute" style="width:{t}px;height:{l}px;background:{c};transform:translateY({g}px)"></div>')

def build_gear_html(gear_list):
    if gear_list and len(gear_list) > 0:
        return '\n'.join([
            f'<div class="card card-lift p-4 rounded-xl space-y-1.5">'
            f'<span class="text-[10px] font-mono text-amber-400 uppercase">{g.get("type") or "Девайс"}</span>'
            f'<h3 class="font-semibold text-white text-sm">{g.get("name") or "Не найдено"}</h3>'
            f'<p class="text-[11px] text-slate-400">{g.get("spec") or "—"}</p></div>'
            for g in gear_list
        ])
    return '\n'.join([
        f'<div class="card p-4 rounded-xl space-y-1.5 opacity-80">'
        f'<span class="text-[10px] font-mono text-amber-400 uppercase">{slot}</span>'
        f'<h3 class="font-semibold text-slate-300 text-sm">Не найдено</h3>'
        f'<p class="text-[11px] text-slate-500">Данные скоро появятся</p></div>'
        for slot in GEAR_SLOTS
    ])

def sync_nav_and_footer():
    pages = ['crosshair.html', 'players.html', 'binds.html', 'fps.html', 'tools.html', 'guides.html']
    nav_old = '<a href="guides" class="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition">Гайды</a>'
    nav_new = nav_old + '\n        <a href="game" class="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition">Игры и тесты</a>'
    
    foot_old = '<a href="guides" class="hover:text-amber-400 transition">Гайды</a>'
    foot_new = foot_old + '\n        <a href="game" class="hover:text-amber-400 transition">Игры и тесты</a>'

    for fname in pages:
        fpath = os.path.join(DIR, fname)
        if not os.path.exists(fpath): continue
        txt = open(fpath, encoding='utf-8').read()
        if 'href="game"' not in txt:
            txt = txt.replace('max-w-6xl mx-auto px-4 h-18', 'max-w-7xl mx-auto px-4 h-18')
            txt = txt.replace(nav_old, nav_new).replace(foot_old, foot_new)
            open(fpath, 'w', encoding='utf-8').write(txt)

def main():
    tpl = open(os.path.join(DIR, 'player-template.html'), encoding='utf-8').read()
    js_text = open(os.path.join(DIR, 'players-db.js'), encoding='utf-8').read()
    sitemap = open(os.path.join(DIR, 'sitemap.xml'), encoding='utf-8').read()

    players = load_db(js_text)
    total = len(players)
    for i, p in enumerate(players):
        n1 = players[(i + 1) % total]
        n2 = players[(i + 2) % total]
        slug = p['id'].lower()
        ch = p.get('crosshair') or {'size': 1.5, 'thick': 0.5, 'gap': -3, 'dot': False, 'outline': False, 'color': '#00ffff', 'colorId': 4}
        ch_cmd = (f"cl_crosshairstyle 4; cl_crosshairsize {ch['size']}; cl_crosshairthickness {ch['thick']}; "
                  f"cl_crosshairgap {ch['gap']}; cl_crosshair_drawoutline {int(ch['outline'])}; "
                  f"cl_crosshairdot {int(ch['dot'])}; cl_crosshaircolor {ch['colorId']}; cl_crosshairusealpha 1; cl_crosshairalpha 255;")

        reps = {
            '{{SLUG}}': slug, '{{NICK}}': p.get('nick') or slug, '{{NICK_UPPER}}': (p.get('nick') or slug).upper(),
            '{{INITIALS}}': (p.get('nick') or slug)[:2].upper(),
            '{{RU_NAME}}': p.get('ruName') or p.get('nick') or '—',
            '{{FULL_NAME}}': p.get('fullName') or p.get('nick') or 'Не указано',
            '{{TEAM}}': p.get('team') or 'Без команды', '{{TEAM_UPPER}}': (p.get('team') or 'Без команды').upper(),
            '{{ROLE_BADGE}}': 'STREAMER PROFILE' if p.get('category') == 'streamer' else 'PRO PROFILE',
            '{{DPI}}': str(p.get('dpi') or '—'), '{{SENS}}': str(p.get('sens') or '—'),
            '{{EDPI}}': str(p.get('edpi') or '—'), '{{ZOOM_SENS}}': str(p.get('zoomSens') or '1.00'),
            '{{HZ}}': p.get('hz') or 'Не указано', '{{RES}}': p.get('res') or '—',
            '{{ASPECT}}': p.get('aspect') or '—', '{{ASPECT_SHORT}}': (p.get('aspect') or '—').split(' ')[0],
            '{{LAUNCH}}': p.get('launch') or '-novid -console +exec autoexec.cfg',
            '{{CH_CMD}}': ch_cmd, '{{CH_COPY}}': ch.get('code') or ch_cmd,
            '{{CH_SIZE}}': str(ch['size']), '{{CH_THICK}}': str(ch['thick']), '{{CH_GAP}}': str(ch['gap']),
            '{{CH_PREVIEW}}': make_preview(ch), '{{GEAR_HTML}}': build_gear_html(p.get('gear')),
            '{{NEXT1_SLUG}}': n1['id'].lower(), '{{NEXT1_NICK}}': n1['nick'],
            '{{NEXT1_NAME}}': n1.get('fullName') or n1['nick'], '{{NEXT1_DPI}}': str(n1['dpi']), '{{NEXT1_SENS}}': str(n1['sens']),
            '{{NEXT2_SLUG}}': n2['id'].lower(), '{{NEXT2_NICK}}': n2['nick'],
            '{{NEXT2_NAME}}': n2.get('fullName') or n2['nick'], '{{NEXT2_DPI}}': str(n2['dpi']), '{{NEXT2_SENS}}': str(n2['sens'])
        }
        html = tpl
        for k, v in reps.items():
            html = html.replace(k, v)
        open(os.path.join(DIR, f'{slug}.html'), 'w', encoding='utf-8').write(html)

        js_text = re.sub(rf"(id:\s*'{re.escape(p['id'])}'[\s\S]*?pageUrl:\s*)'[^']*'", rf"\1'{slug}'", js_text)
        loc = f'https://cs2tap.ru/{slug}'
        if loc not in sitemap:
            sitemap = sitemap.replace('</urlset>', f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <priority>0.7</priority>\n  </url>\n</urlset>")

    if 'https://cs2tap.ru' not in sitemap:
        sitemap = sitemap.replace('</urlset>', f"  <url>\n    <loc>https://cs2tap.ru</loc>\n    <lastmod>{TODAY}</lastmod>\n    <priority>0.8</priority>\n  </url>\n</urlset>")

    open(os.path.join(DIR, 'players-db.js'), 'w', encoding='utf-8').write(js_text)
    open(os.path.join(DIR, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap)
    print('Готово! Все страницы игроков сгенерированы и обновлены.')

if __name__ == '__main__':
    main()
