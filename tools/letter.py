"""Draw the Gloam Wrangler wordmark from the bundled Rye font (SIL OFL)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root = Path(__file__).resolve().parents[1] / 'docs'
font = TTFont(root / 'fonts/rye.woff2')
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()

def word(text, width, height, baseline, rise, spacing):
    chars = [glyphs[cmap[ord(l)]] for l in text]
    sx = width / (sum(c.width for c in chars)+spacing*(len(chars)-1))
    sy = height / 1550
    x = (760-width)*.5
    paths = []
    for glyph in chars:
        mid = x+glyph.width*sx*.5-380
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v, 1)))
        # Tilt each letter to follow the curve of the brand.
        shear = rise*2*mid/(380*380)
        tx = baseline+rise*(mid/380)**2 - shear*sx*glyph.width*.5
        glyph.draw(TransformPen(pen,(sx,sx*shear,0,-sy,x,tx)))
        paths.append(pen.getCommands())
        x += (glyph.width+spacing)*sx
    return ' '.join(paths)

a = word('GLOAM', 674, 150, 174, 28, 108)
b = word('WRANGLER', 721, 107, 305, 14, 126)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 366" role="img" aria-label="Gloam Wrangler">
<defs>
<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4cd"/><stop offset="1" stop-color="#ffda97"/></linearGradient>
<linearGradient id="spur" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ebffff"/><stop offset=".2" stop-color="#9cf9df"/><stop offset="1" stop-color="#53ddcd"/></linearGradient>
<path id="a" d="{a}"/><path id="b" d="{b}"/>
</defs>
<g stroke-linejoin="round">
<g transform="translate(0,11)" fill="#17112c" stroke="#17112c" stroke-width="13"><use href="#a"/><use href="#b"/></g>
<g transform="translate(0,8)" fill="#9b473f" stroke="#9b473f" stroke-width="3"><use href="#a"/></g>
<g transform="translate(0,7)" fill="#186679" stroke="#186679" stroke-width="3"><use href="#b"/></g>
<g stroke="#261630" stroke-width="3.7" paint-order="stroke"><use href="#a" fill="url(#paper)"/><use href="#b" fill="url(#spur)"/></g>
</g>
<g fill="#f9bb78">
<path d="M15 124l4-14 4 14 11 4-11 4-4 15-4-15-11-4zm720 0 4-14 4 14 12 4-12 4-4 15-4-15-11-4zM380 321l5 15 16 5-16 4-5 16-5-16-16-4 16-5z"/>
<path d="M106 346Q255 335 345 341Q233 345 106 346M654 346Q505 335 415 341Q527 345 654 346"/>
<circle cx="348" cy="341" r="3"/><circle cx="412" cy="341" r="3"/>
</g></svg>'''
svg = svg.replace('<svg xmlns=', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns=').replace('use href=', 'use xlink:href=')
(root/'media/wordmark.svg').write_text(svg+'\n',encoding='utf8')
