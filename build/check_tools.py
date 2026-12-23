"""Check every repo in tools.txt against GitHub, then write ../tools.js and the list in ../README.md.

Needs the GitHub CLI signed in. Usage: python check_tools.py
Repos that are missing are printed and left out of the site.
"""
import datetime, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
rows = []
for line in open(os.path.join(HERE, 'tools.txt'), encoding='utf-8'):
    line = line.rstrip('\n')
    if line and not line.startswith('#'):
        rows.append(line.split('|', 4))

info = {}
for i in range(0, len(rows), 25):
    q = 'query{'
    for j, r in enumerate(rows[i:i + 25]):
        owner, name = r[2].split('/')
        q += f'r{j}:repository(owner:"{owner}",name:"{name}"){{nameWithOwner stargazerCount pushedAt isArchived}} '
    out = subprocess.run(['gh', 'api', 'graphql', '-f', 'query=' + q + '}'],
                         capture_output=True, text=True, encoding='utf-8').stdout
    for j, r in enumerate(rows[i:i + 25]):
        info[r[2]] = json.loads(out)['data'].get(f'r{j}')

tools = []
for cat, name, repo, what, cmd in rows:
    d = info[repo]
    if not d:
        print('MISSING ', name, repo)
        continue
    if d['nameWithOwner'].lower() != repo.lower():
        print('MOVED   ', repo, '->', d['nameWithOwner'])
    if d['isArchived']:
        print('ARCHIVED', name)
    if d['pushedAt'] < '2024-12':
        print('QUIET   ', name, d['pushedAt'][:10])
    tools.append(dict(cat=cat, name=name, repo=d['nameWithOwner'], what=what, cmd=cmd,
                      stars=d['stargazerCount'], pushed=d['pushedAt'][:7], archived=d['isArchived']))

with open(os.path.join(HERE, '..', 'tools.js'), 'w', encoding='utf-8') as f:
    f.write('// Written by build/check_tools.py. Edit build/tools.txt instead.\n')
    f.write(f'const CHECKED = "{datetime.date.today().isoformat()}";\nconst TOOLS = [\n')
    f.write(',\n'.join('  ' + json.dumps(t, ensure_ascii=False) for t in tools) + '\n];\n')

CATS = dict(recon='Recon', osint='OSINT', network='Network', web='Web', forensics='Forensics', reversing='Reversing',
            crypto='Crypto and passwords', defence='Defence', labs='Practice labs')
out = ''
for key, label in CATS.items():
    some = [t for t in tools if t['cat'] == key]
    out += f'<details>\n<summary><b>{label}</b>, {len(some)} projects</summary>\n\n| Project | What it does |\n| :-- | :-- |\n'
    out += ''.join(f"| [{t['name']}](https://github.com/{t['repo']}) | {t['what']} |\n" for t in some) + '\n</details>\n'
path = os.path.join(HERE, '..', 'README.md')
readme = open(path, encoding='utf-8').read()
start, end = '<!-- library:start -->', '<!-- library:end -->'
readme = readme.split(start)[0] + start + '\n' + out + end + readme.split(end)[1]
with open(path, 'w', encoding='utf-8', newline='\n') as f:
    f.write(readme)
print(len(tools), 'tools written')
