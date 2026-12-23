<div align="center">

<a href="https://d3v4nshpat3l.github.io/Unlocked/"><img src=".github/assets/hero.svg" width="100%" alt="Unlocked: nothing here is locked. An animated padlock springs open and its five lamps light up."></a>

# Unlocked

**Nine security tools that run in your browser, five puzzles to crack with them,<br>and 97 open-source projects worth knowing.**

[![Open the site](https://img.shields.io/badge/Open_the_site-ff4a2e?style=for-the-badge)](https://d3v4nshpat3l.github.io/Unlocked/)
[![Stars](https://img.shields.io/github/stars/D3v4nshPat3l/Unlocked?style=for-the-badge&label=Stars&labelColor=140807&color=ff8a3d)](https://github.com/D3v4nshPat3l/Unlocked/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/D3v4nshPat3l/Unlocked?style=for-the-badge&label=Updated&labelColor=140807&color=ff8a3d)](https://github.com/D3v4nshPat3l/Unlocked/commits)
[![Follow on X](https://img.shields.io/badge/@cobrasec1337-140807?style=for-the-badge&logo=x)](https://x.com/cobrasec1337)

[Workbench](#the-workbench) · [Puzzles](#the-puzzles) · [Library](#the-library) · [Privacy](#what-happens-to-your-files) · [Run it yourself](#run-it-yourself) · [Questions](#questions)

</div>

<img src=".github/assets/divider.svg" width="100%" alt="">

## What is this?

A free website for people learning cyber security. Some "free toolkits" ask you to follow an account, wait for a timer, then hand you a list of links. This one opens straight away.

| You want to | Go to | What you get |
| :-- | :-- | :-- |
| Check a file, token, log or hash right now | [Workbench](https://d3v4nshpat3l.github.io/Unlocked/#bench) | Nine tools that work in the browser tab |
| Practise on something small | [Puzzles](https://d3v4nshpat3l.github.io/Unlocked/#puzzles) | Five cases, with hints |
| Find the right tool for a job | [Library](https://d3v4nshpat3l.github.io/Unlocked/#library) | 97 projects, each with a starter command |
| Know where to begin | [Start here](https://d3v4nshpat3l.github.io/Unlocked/#route) | Five steps, in order |

There's nothing to install and no account to make.

<a href="https://d3v4nshpat3l.github.io/Unlocked/"><img src=".github/assets/home.webp" width="100%" alt="The home page: the headline Nothing here is locked beside a 3D padlock with a glowing keyhole"></a>

<img src=".github/assets/divider.svg" width="100%" alt="">

## The workbench

Every tool opens with a sample already loaded, so you can see what it does before you paste anything of your own.

| Tool | Paste or drop in | It tells you |
| :-- | :-- | :-- |
| **Decoder** | Scrambled text | What each layer is and what's underneath. Handles Base64, Base32, hex, binary, URL, HTML and ROT13 |
| **Hashes** | Text or a file | MD5, SHA-1, SHA-256 and SHA-512, and whether they match the hash you were given |
| **File check** | Any file | What the file really is, whatever its name says, plus readable strings and raw bytes |
| **Log analyser** | An Apache or Nginx access log | Who was guessing passwords, probing for secrets or running a scanner |
| **JWT reader** | A login token | What it claims, when it expires and what's risky about it |
| **Header check** | The output of `curl -I` | How your site does on eight checks, with the line to add for each miss |
| **IOC extractor** | A threat report or suspicious email | Every address, link, hash and CVE in it, made safe to share |
| **Subnets** | An address like `10.0.0.0/24` | The range, the mask and how many machines fit |
| **chmod** | Three digits, or ticked boxes | What the permission means, and a warning if it's a risky one |

### It peels layers for you

You don't have to know that something is Base64 wrapped around hex. Paste it, and the decoder keeps going until it reaches something readable.

<img src=".github/assets/decode.svg" width="100%" alt="Animation: scrambled Base64 text becomes hex, then the sentence Break it to learn it">

### It points at the visitor who matters

The log analyser counts the responses, then shows the exact lines that look wrong and says why.

<img src=".github/assets/log-scan.svg" width="100%" alt="Animation: a scan bar moves down a server log and flags one address that was given the .env file">

The full sample in the real tool:

<img src=".github/assets/tool-logs.webp" width="100%" alt="The log analyser showing response counts, busiest addresses and three flagged requests">

<details>
<summary><b>See the other eight tools</b></summary>
<br>
<table>
<tr>
<td width="50%"><b>Decoder</b><br><img src=".github/assets/tool-decode.webp" alt="The decoder turning Base64 into hex and then plain text"></td>
<td width="50%"><b>Hashes</b><br><img src=".github/assets/tool-hash.webp" alt="Four hashes of a short sentence"></td>
</tr>
<tr>
<td><b>File check</b><br><img src=".github/assets/tool-hex.webp" alt="A ZIP file identified by its first four bytes"></td>
<td><b>JWT reader</b><br><img src=".github/assets/tool-jwt.webp" alt="A token opened into its header and payload, with notes"></td>
</tr>
<tr>
<td><b>Header check</b><br><img src=".github/assets/tool-headers.webp" alt="A site passing one of eight header checks, with fixes"></td>
<td><b>IOC extractor</b><br><img src=".github/assets/tool-ioc.webp" alt="Links, addresses and hashes pulled out of a report"></td>
</tr>
<tr>
<td><b>Subnets</b><br><img src=".github/assets/tool-subnet.webp" alt="A slash 26 network with its range and mask"></td>
<td><b>chmod</b><br><img src=".github/assets/tool-chmod.webp" alt="Permission 750 explained with tick boxes"></td>
</tr>
</table>
</details>

<img src=".github/assets/divider.svg" width="100%" alt="">

## The puzzles

Five short cases for beginners. All the evidence is on the page, and the workbench can crack every one. Each right answer lights a lamp on the padlock.

<img src=".github/assets/lamps.svg" width="100%" alt="Animation: five lamps light up in turn, one for each puzzle">

| Case | What happened | What you'll learn |
| :-- | :-- | :-- |
| **The sticky note** | Someone swore this was encrypted | Encoding isn't encryption |
| **Wrapped three times** | A more careful person had a go | Stacking weak layers adds no secrecy |
| **The 2 a.m. login** | Three odd visitors, one break-in | What a password attack looks like in a log |
| **The forged pass** | A guest is seeing a page they shouldn't | Why a token must be checked, not just read |
| **Not a photo** | A picture that won't open | A file's name is only a label |

<img src=".github/assets/puzzles.webp" width="100%" alt="The five puzzle cards, two of them solved with their lamps lit">

Stuck? Every puzzle has a hint, and a button that opens its evidence in the right tool. Please don't post answers in issues.

<img src=".github/assets/divider.svg" width="100%" alt="">

## The library

97 real projects. Each card has a starter command to copy and a prompt you can paste into any AI assistant to learn the tool. Bookmark the ones you like, then take your kit with you as a Markdown file.

<img src=".github/assets/library.webp" width="100%" alt="The library with its search box, categories and project cards">

<!-- library:start -->
<details>
<summary><b>Recon</b>, 11 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Amass](https://github.com/owasp-amass/amass) | Maps an organisation's external attack surface from dozens of sources |
| [Subfinder](https://github.com/projectdiscovery/subfinder) | Finds subdomains from passive sources, fast |
| [httpx](https://github.com/projectdiscovery/httpx) | Checks which hosts are alive and what they run |
| [dnsx](https://github.com/projectdiscovery/dnsx) | Resolves and filters big lists of DNS names |
| [naabu](https://github.com/projectdiscovery/naabu) | Quick port scanner that feeds other tools |
| [Katana](https://github.com/projectdiscovery/katana) | Crawls a site, including JavaScript routes |
| [gau](https://github.com/lc/gau) | Pulls known URLs from web archives |
| [waybackurls](https://github.com/tomnomnom/waybackurls) | Lists every URL the Wayback Machine saw |
| [assetfinder](https://github.com/tomnomnom/assetfinder) | Tiny, simple subdomain finder |
| [gowitness](https://github.com/sensepost/gowitness) | Screenshots web pages so you can triage by eye |
| [ReconTitan](https://github.com/D3v4nshPat3l/ReconTitan) | External assessment with evidence for every finding and a PDF report |

</details>
<details>
<summary><b>OSINT</b>, 9 projects</summary>

| Project | What it does |
| :-- | :-- |
| [theHarvester](https://github.com/laramies/theHarvester) | Collects emails, names and subdomains for a domain |
| [SpiderFoot](https://github.com/smicallef/spiderfoot) | Automates OSINT collection and links the results |
| [Sherlock](https://github.com/sherlock-project/sherlock) | Checks where a username exists |
| [Maigret](https://github.com/soxoj/maigret) | Builds a report from a single username |
| [Holehe](https://github.com/megadose/holehe) | Shows which sites an email is registered on |
| [GHunt](https://github.com/mxrch/GHunt) | Investigates the public side of a Google account |
| [Recon-ng](https://github.com/lanmaster53/recon-ng) | Modular recon framework with a familiar console |
| [ExifTool](https://github.com/exiftool/exiftool) | Reads the metadata hidden in photos and files |
| [Awesome OSINT](https://github.com/jivoi/awesome-osint) | The long reading list for everything else |

</details>
<details>
<summary><b>Network</b>, 11 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Nmap](https://github.com/nmap/nmap) | The port scanner. Learn this one first |
| [RustScan](https://github.com/bee-san/RustScan) | Finds open ports quickly, then hands over to Nmap |
| [masscan](https://github.com/robertdavidgraham/masscan) | Scans huge ranges at high speed |
| [Wireshark](https://github.com/wireshark/wireshark) | Opens network captures packet by packet |
| [tcpdump](https://github.com/the-tcpdump-group/tcpdump) | Captures traffic from the command line |
| [Scapy](https://github.com/secdev/scapy) | Builds and reads packets in Python |
| [bettercap](https://github.com/bettercap/bettercap) | Network and wireless testing toolkit |
| [NetExec](https://github.com/Pennyw0rth/NetExec) | Checks Windows networks over SMB, LDAP and more |
| [Impacket](https://github.com/fortra/impacket) | Python classes and scripts for Windows protocols |
| [enum4linux-ng](https://github.com/cddmp/enum4linux-ng) | Pulls users and shares from SMB hosts |
| [BloodHound](https://github.com/SpecterOps/BloodHound) | Draws attack paths through Active Directory |

</details>
<details>
<summary><b>Web</b>, 12 projects</summary>

| Project | What it does |
| :-- | :-- |
| [ZAP](https://github.com/zaproxy/zaproxy) | Intercepting proxy and web scanner, fully open source |
| [mitmproxy](https://github.com/mitmproxy/mitmproxy) | Reads and edits web traffic in a terminal |
| [ffuf](https://github.com/ffuf/ffuf) | Fuzzes paths, parameters and hosts |
| [feroxbuster](https://github.com/epi052/feroxbuster) | Finds hidden folders, recursively |
| [gobuster](https://github.com/OJ/gobuster) | Brute-forces folders, DNS names and vhosts |
| [Nuclei](https://github.com/projectdiscovery/nuclei) | Runs community templates for known issues |
| [Nikto](https://github.com/sullo/nikto) | Classic web server checker |
| [sqlmap](https://github.com/sqlmapproject/sqlmap) | Detects and proves SQL injection |
| [Dalfox](https://github.com/hahwul/dalfox) | Finds and verifies XSS |
| [WhatWeb](https://github.com/urbanadventurer/WhatWeb) | Identifies the technology behind a site |
| [wafw00f](https://github.com/EnableSecurity/wafw00f) | Detects which firewall sits in front of a site |
| [testssl.sh](https://github.com/testssl/testssl.sh) | Checks a server's TLS setup in detail |

</details>
<details>
<summary><b>Forensics</b>, 11 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Autopsy](https://github.com/sleuthkit/autopsy) | Full disk forensics with a graphical interface |
| [The Sleuth Kit](https://github.com/sleuthkit/sleuthkit) | Command-line disk and file-system forensics |
| [Volatility 3](https://github.com/volatilityfoundation/volatility3) | Reads processes and secrets out of a memory dump |
| [Plaso](https://github.com/log2timeline/plaso) | Builds one timeline from hundreds of sources |
| [Binwalk](https://github.com/ReFirmLabs/binwalk) | Finds files hidden inside firmware |
| [Hayabusa](https://github.com/Yamato-Security/hayabusa) | Turns Windows event logs into a threat timeline |
| [Chainsaw](https://github.com/WithSecureOpenSource/chainsaw) | Searches Windows event logs quickly |
| [oletools](https://github.com/decalage2/oletools) | Pulls macros out of Office files |
| [YARA](https://github.com/VirusTotal/yara) | Matches files against malware patterns |
| [Velociraptor](https://github.com/Velocidex/velociraptor) | Hunts across many machines at once |
| [Hex Forge Studio Pro](https://github.com/D3v4nshPat3l/HexForgeStudio) | Hex editor and file forensics in the browser |

</details>
<details>
<summary><b>Reversing</b>, 13 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Ghidra](https://github.com/NationalSecurityAgency/ghidra) | Decompiles binaries back into readable code |
| [radare2](https://github.com/radareorg/radare2) | Reverse engineering from the terminal |
| [Cutter](https://github.com/rizinorg/cutter) | Friendly graphical reversing, built on Rizin |
| [x64dbg](https://github.com/x64dbg/x64dbg) | Debugger for Windows programs |
| [pwndbg](https://github.com/pwndbg/pwndbg) | Makes GDB pleasant for exploit work |
| [GEF](https://github.com/hugsy/gef) | One-file upgrade for GDB |
| [pwntools](https://github.com/Gallopsled/pwntools) | Python library for CTF exploits |
| [angr](https://github.com/angr/angr) | Solves paths through a binary for you |
| [jadx](https://github.com/skylot/jadx) | Turns Android apps back into Java |
| [Apktool](https://github.com/iBotPeaches/Apktool) | Unpacks and rebuilds Android apps |
| [Frida](https://github.com/frida/frida) | Hooks into running apps |
| [FLOSS](https://github.com/mandiant/flare-floss) | Extracts hidden strings from malware |
| [capa](https://github.com/mandiant/capa) | Explains what a program can do |

</details>
<details>
<summary><b>Crypto and passwords</b>, 9 projects</summary>

| Project | What it does |
| :-- | :-- |
| [CyberChef](https://github.com/gchq/CyberChef) | Drag-and-drop decoding for almost anything |
| [John the Ripper](https://github.com/openwall/john) | Cracks password hashes, many formats |
| [hashcat](https://github.com/hashcat/hashcat) | GPU hash cracking |
| [Name That Hash](https://github.com/bee-san/Name-That-Hash) | Tells you what kind of hash you have |
| [haiti](https://github.com/noraj/haiti) | Hash identifier with hashcat and John codes |
| [RsaCtfTool](https://github.com/RsaCtfTool/RsaCtfTool) | Attacks weak RSA keys in CTFs |
| [zsteg](https://github.com/zed-0xff/zsteg) | Finds data hidden in PNG and BMP files |
| [Stegseek](https://github.com/RickdeJager/stegseek) | Cracks steghide files quickly |
| [SecLists](https://github.com/danielmiessler/SecLists) | The wordlists everyone uses |

</details>
<details>
<summary><b>Defence</b>, 11 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Wazuh](https://github.com/wazuh/wazuh) | Open-source SIEM and endpoint monitoring |
| [Suricata](https://github.com/OISF/suricata) | Network intrusion detection |
| [Zeek](https://github.com/zeek/zeek) | Turns traffic into searchable logs |
| [Sigma](https://github.com/SigmaHQ/sigma) | Shared detection rules for any SIEM |
| [osquery](https://github.com/osquery/osquery) | Ask your operating system questions in SQL |
| [Lynis](https://github.com/CISOfy/lynis) | Audits a Linux machine and suggests fixes |
| [Trivy](https://github.com/aquasecurity/trivy) | Scans containers and code for known flaws |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Finds secrets committed to git |
| [TruffleHog](https://github.com/trufflesecurity/trufflehog) | Finds leaked keys and checks if they work |
| [Semgrep](https://github.com/semgrep/semgrep) | Finds bugs in source code by pattern |
| [Prowler](https://github.com/prowler-cloud/prowler) | Checks cloud accounts against best practice |

</details>
<details>
<summary><b>Practice labs</b>, 10 projects</summary>

| Project | What it does |
| :-- | :-- |
| [Juice Shop](https://github.com/juice-shop/juice-shop) | A deliberately broken web shop to attack |
| [DVWA](https://github.com/digininja/DVWA) | Classic vulnerable app with difficulty levels |
| [WebGoat](https://github.com/WebGoat/WebGoat) | Guided web security lessons |
| [Vulhub](https://github.com/vulhub/vulhub) | Real vulnerabilities, ready to run in Docker |
| [GOAD](https://github.com/Orange-Cyberdefense/GOAD) | A full Active Directory lab to break |
| [CloudGoat](https://github.com/RhinoSecurityLabs/cloudgoat) | Vulnerable AWS scenarios |
| [PEASS-ng](https://github.com/peass-ng/PEASS-ng) | Finds privilege escalation paths on a lab box |
| [GTFOBins](https://github.com/GTFOBins/GTFOBins.github.io) | Looks up what a Unix binary can be abused for |
| [PayloadsAllTheThings](https://github.com/swisskyrepo/PayloadsAllTheThings) | Reference notes for every bug class |
| [Metasploit](https://github.com/rapid7/metasploit-framework) | The standard framework for proving known flaws |

</details>
<!-- library:end -->

> [!IMPORTANT]
> Use the scanning and attacking tools only on systems you own or have written permission to test. If you need a target, the practice labs in the list are built to be broken.

<img src=".github/assets/divider.svg" width="100%" alt="">

## New to security? Go in this order

<img src=".github/assets/route.webp" width="100%" alt="Five steps: build a safe lab, learn to look, break one thing, catch yourself, write it down">

1. **Build a safe lab.** Run Juice Shop or DVWA on your own machine, so you have something legal to attack.
2. **Learn to look.** Use Nmap and Wireshark to see what's running before you touch anything.
3. **Break one thing.** Pick one bug class. Do it by hand first, then let a tool confirm it.
4. **Catch yourself.** Attack the lab again while watching the logs.
5. **Write it down.** What you did, what failed and how to fix it.

<img src=".github/assets/divider.svg" width="100%" alt="">

## What happens to your files

They stay in your browser tab. The tools are plain JavaScript that runs on your machine, and there's no server behind them.

<img src=".github/assets/privacy.svg" width="100%" alt="Animation: a file is checked inside a browser tab while requests to the internet stop at a wall">

The page also carries this rule, which makes the browser refuse the usual ways a script sends data out:

```html
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'">
```

- **What the page remembers:** your bookmarks and solved puzzles, in this browser only.
- **What loads from elsewhere:** fonts from Google Fonts, and the 3D padlock's code from jsDelivr. They see an ordinary page visit, never what you paste.
- **How to check:** open your browser's network tab, then use any tool. Nothing new should appear.

<img src=".github/assets/divider.svg" width="100%" alt="">

## It works on your phone too

<table>
<tr>
<td width="33%"><img src=".github/assets/phone-1.webp" alt="The home page on a phone"></td>
<td width="33%"><img src=".github/assets/phone-2.webp" alt="The log analyser's results on a phone"></td>
<td width="33%"><img src=".github/assets/phone-3.webp" alt="A puzzle on a phone"></td>
</tr>
</table>

## Run it yourself

You need Git and Python. There's nothing to build.

```sh
git clone https://github.com/D3v4nshPat3l/Unlocked
cd Unlocked
python -m http.server 8000
```

Open <http://localhost:8000>.

<details>
<summary><b>What each file does</b></summary>

| File | Job |
| :-- | :-- |
| `index.html` | The page and its text |
| `style.css` | The look |
| `bench.js` | The nine tools |
| `app.js` | Puzzles, library, saved kit, sound and embers |
| `lock.js` | The 3D padlock, drawn with three.js |
| `tools.js` | The library's data, written by the script below |
| `build/tools.txt` | The list to edit when you add a project |
| `build/check_tools.py` | Checks every project on GitHub, then updates `tools.js` and this README |

</details>

<details>
<summary><b>Add a project to the library</b></summary>

1. Add a line to `build/tools.txt`: `category|name|owner/repo|what it does|first command`
2. Run `python build/check_tools.py`. It needs the [GitHub CLI](https://cli.github.com) signed in.
3. Read what it prints. Missing projects are left out, and archived or quiet ones are pointed out.

</details>

## Questions

<details>
<summary><b>Can it crack a password hash?</b></summary>
<br>
No. It makes hashes and compares them. For cracking hashes you're allowed to crack, see hashcat and John the Ripper in the library.
</details>

<details>
<summary><b>Does the JWT reader tell me if a token is genuine?</b></summary>
<br>
No. Only a server holding the key can do that. It shows what the token claims and what looks risky.
</details>

<details>
<summary><b>The log analyser found nothing. Is my server safe?</b></summary>
<br>
Not necessarily. It uses simple rules that catch common, noisy attacks. A quiet one can get past them.
</details>

<details>
<summary><b>A command in the library didn't work</b></summary>
<br>
Tools change their options between versions. Try <code>--help</code>, then the project's own README. If the entry is wrong, <a href="https://github.com/D3v4nshPat3l/Unlocked/issues/new/choose">tell me here</a>.
</details>

## Help make it better

- **Know a tool that belongs here?** [Suggest it](https://github.com/D3v4nshPat3l/Unlocked/issues/new/choose).
- **Found a mistake?** [Report it](https://github.com/D3v4nshPat3l/Unlocked/issues/new/choose).
- **Found it useful?** A star helps other learners find it.

## Licence

[MIT](LICENSE). Use it, change it and share it, as long as you keep the copyright notice. My photo, `me.jpg`, isn't included, so please swap it for your own. The projects in the library have their own licences.

<img src=".github/assets/divider.svg" width="100%" alt="">

<div align="center">

### Made by CyberKai

I study cyber security and post about news, setups, open source and what I break in my lab.

[X](https://x.com/cobrasec1337) · [Medium](https://v3n0m.medium.com) · [GitHub](https://github.com/D3v4nshPat3l)

Also by me: [ReconTitan](https://github.com/D3v4nshPat3l/ReconTitan) · [Hex Forge Studio](https://github.com/D3v4nshPat3l/HexForgeStudio)

</div>
