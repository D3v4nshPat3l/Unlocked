"""Check every repo in tools.txt against GitHub, then write ../tools.js.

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
print(len(tools), 'tools written')
