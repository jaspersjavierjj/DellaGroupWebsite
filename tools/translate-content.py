"""Offline draft generator. Run from the site root with a local OPUS model directory as argument."""
import json, re, sys
from pathlib import Path
from bs4 import BeautifulSoup, Comment
import ctranslate2 as ct
import sentencepiece as sp

out = Path("assets/languages")
models = Path(sys.argv[1])
sources = {}
def clean(s):
    return " ".join(s.split())

def add(s):
    for line in s.splitlines():
        s = clean(line)
        if len(s) < 2 or not re.search('[a-zA-Z]{2}',s) or re.search(r'https?:|@|/pages/|\.html|/assets/|[<>{}]',s): continue
        sources[s] = None

def script(name):
    return Path("assets/js",name+".js").read_text(encoding="utf-8-sig")

def strings(data):
    for part in re.findall(r'"(?:\\.|[^"\\])*"',data):
        try: yield json.loads(part)
        except ValueError: continue

for row in script("assistant-replies").splitlines():
    fields = list(strings(row))
    if not fields: continue
    if row.strip().startswith('["') and len(fields)>=4 and not fields[1].endswith("?") and '",[' in row and len(fields[3])>40:
        add(fields[1]);add(fields[3])
    else:
        for s in fields:
            if s.endswith('?') or len(s)>30 or (s[:1].isupper() and ' ' in s): add(s)
for file in ("assistant","website-search","big_one"):
    for s in strings(script(file)):
        if " " in s and s[:1].isupper() and not any(c in s for c in ['#','[','=', '_']): add(s)
for paragraph in re.findall(r'`([^`]+)`',script("big_one")):
    if len(paragraph.strip())>40 and '$' not in paragraph: add(clean(paragraph))
for s in re.findall(r'(?:title|category|description):\s*"([^"]+)"',script("search")): add(s)
for row in json.loads(script("website-knowledge").split(" = ",1)[1].strip().rstrip(";"))["rows"]:
    add(row[3]); add(row[4])
for path in [Path("index.html"), *sorted(Path("pages").rglob("*.html"))]:
    page = BeautifulSoup(path.read_text(encoding="utf-8-sig"),"html.parser")
    if not page.select_one('script[src*="i18n.js"]'): continue
    for node in page.select('script,style,svg,noscript,.material-icons,.material-symbols-outlined,[translate=no]'): node.decompose()
    for node in page.find_all(True):
        if not node.has_attr("data-i18n"):
            for text in node.find_all(string=True,recursive=False):
                if not isinstance(text, Comment): add(clean(text))
        for attr in ["title","aria-label","placeholder","alt"]:
            if not node.has_attr("data-i18n-"+attr): add(node.get(attr,""))

# Split protected tokens out of the model input. Never let a generated number replace a specification.
protected = re.compile(r'\b(?:DELLAGROUP Corporation|DELLA Defense Corporation|Della Defense Corporation|DELLA GROUP|DELLA DEFENSE|DELLA Solutions|Della Group|DELLA Group|DELLA Defense|Della Defense|Della Defense Logo|MeterX|Aquapure|AQUAPUR3|Fortis|Orion|Atlas|Argus|Sentinel|Poseidon|Saturn|PhilGEPS|Wi-Fi|LoRa|[A-Z]{2,}[A-Z0-9/-]*\d[\w./-]*|(?:[A-Z]{2,6}|[a-zA-Z]*\d[\w./×°%-]*)(?:\s*(?:mm|cm|km|kg|lbs?|kWh|mAh|MHz|GHz|kW|m²|m³|m|V|W|Hz|°C|°F|dB|L|ft|inches|psi|mph)\b)?)(?!\w)|[±×°%™®©≤≥]|[|;:\n]')
skip = re.compile(r'^(?:JOSE |SAIRA |THOMAS |1st Floor|Don Jose|[A-Z]{1,6}$|[A-Z]{2,}\s+[A-Z]{1,3}[-0-9]+$|DELLA|DELLAGROUP|CORPORATION$|GROUP$|[0-9., /×x°-]+\s*[A-Za-z]{1,4}$)')
def parts(s):
    if skip.match(s) and len(s)<95 and not (s.startswith("DELLA") and len(s)>22): return [(s,False)]
    if s.isupper() and not re.search(r'DELLA|RDSS|DFHS|PIAC|MPPS|TIER \d|METERX|WARCOM|ISR|GEO|TORO|NATO|FDA|MIL-STD|\d[A-Z]|\b[A-Z]+\d',s):
        s=s.capitalize()
    if re.search(r'(?<=[.!?]) +(?=[A-Z])',s):
        result=[]
        for sentence in re.split(r'(?<=[.!?]) +(?=[A-Z])',s):
            if result: result.append((" ",False))
            result.extend(parts(sentence))
        return result
    result=[]
    start=0
    for m in protected.finditer(s):
        result.extend([(s[start:m.start()],True),(m.group(),False)])
        start=m.end()
    return result+[(s[start:],True)]

chunks={s:parts(s) for s in sources}
def phrase(s):
    return s.strip(" ,.-–—/()[]•\t\"'“”")
def eligible(s):
    return re.search(r"[A-Za-z]{3}",s) and not re.fullmatch(r'(and|or|for|to|at|of|by|with|in|the|from|is|a|an|on|per|up to|x|lbs|mm|kg|cm|MHz|GHz|inch|meters|watts|volts|hours|feet|rpm|min|hrs|mins|max|kph|pcs|psi|km/h|mmHg|kVA|bar|AC|DC|mAh|Watt|kWh|L/min|m/s|kg/m²)',s)
phrases=list(dict.fromkeys(phrase(s) for items in chunks.values() for s,flag in items if flag and eligible(phrase(s))))
print(len(sources),"sources",len(phrases),"phrases",flush=True)
for lang in sys.argv[2:] or ["es","de","fil"]:
    path=models/("tl" if lang=="fil" else lang)
    cachefile=models/(lang+".cache.json")
    cache=json.loads(cachefile.read_text("utf8")) if cachefile.exists() else {}
    a,b=[sp.SentencePieceProcessor(model_file=str(path/(name+".spm"))) for name in ("source","target")]
    model=ct.Translator(str(path),device="cpu",compute_type="int8",intra_threads=3,inter_threads=2)
    todo=sorted([s for s in phrases if s not in cache],key=len)
    for i in range(0,len(todo),128):
        batch=todo[i:i+128]
        inputs=[a.encode(s,out_type=str)+["</s>"] for s in batch]
        results=model.translate_batch(inputs,beam_size=2,max_batch_size=16,max_decoding_length=min(400,12+2*max(map(len,inputs))),no_repeat_ngram_size=4)
        for s,r in zip(batch,results):
            target=b.decode(r.hypotheses[0]).strip()
            target=re.sub(r'(?<=[a-z])\.(?=[A-Z])','. ',target)
            target=target.replace(' - ','-') if lang=='fil' else target
            if not target or re.search(r'\d|[<>]|(?:\S+\s+)\b(?:\w+ ){6}\w+ \.\.\.',target) or len(target)>len(s)*3+12: target=s
            if not s.endswith('.'): target=target.rstrip('.')
            cache[s]=target
        cachefile.write_text(json.dumps(cache,ensure_ascii=False),"utf8")
        print(lang,i+len(batch),len(todo),flush=True)
    data={}
    for source,segments in chunks.items():
        result=''.join(s.replace(phrase(s),cache[phrase(s)]) if flag and phrase(s) in cache else s for s,flag in segments)
        if source.isupper(): result=result.upper()
        if result!=source and result.strip(): data[source]=result
    (models/(lang+".draft.json")).write_text(json.dumps(data,ensure_ascii=False,indent=2),"utf8")
    del model
