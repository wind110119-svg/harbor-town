"""把粉圓體縮成只含遊戲用到的字。用法：python3 tools/font.py Huninn_400Regular.ttf"""
import glob, subprocess, sys
chars = set(map(chr, range(32, 127))) | set('×−→，。、：；！？「」（）　・')
for f in ['index.html', *glob.glob('js/*.js')]:
    chars |= set(open(f, encoding='utf-8').read())
text = ''.join(sorted(c for c in chars if c.isprintable()))
subprocess.run([sys.executable, '-m', 'fontTools.subset', sys.argv[1], '--text=' + text, '--flavor=woff2', '--output-file=fonts/huninn.woff2'], check=True)
print(len(text), '字')
