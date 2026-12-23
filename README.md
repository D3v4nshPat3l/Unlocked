# CyberKai Unlocked

Nine security tools that run in your browser, five beginner puzzles, and a library of 97 open-source security projects. No sign-up, and nothing to follow first.

**Live site:** https://d3v4nshpat3l.github.io/unlocked/

## What's inside

- **Workbench:** decoder, hashes, file check, log analyser, JWT reader, header check, IOC extractor, subnets and chmod. What you paste stays in your tab.
- **Puzzles:** five small cases you can solve with the workbench. Each one lights a lamp on the padlock.
- **Library:** 97 GitHub projects, each with a starter command and a prompt for learning it. Save the ones you like and copy them as Markdown.

Use the scanning and attacking tools only on systems you own or have written permission to test.

## Run it locally

```sh
git clone https://github.com/D3v4nshPat3l/unlocked
cd unlocked
python -m http.server 8000
```

Then open http://localhost:8000.

## Update the library

Edit `build/tools.txt`, then run `python build/check_tools.py`. It needs the GitHub CLI signed in, checks every repository, and rewrites `tools.js`.

Made by [@cobrasec1337](https://x.com/cobrasec1337).
