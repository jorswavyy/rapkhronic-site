import json, re, os, subprocess, urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
ET=ZoneInfo('America/New_York')
SITE='/workspace/rapkhronic-site'
VD=f'{SITE}/src/content/videos'; SD=f'{SITE}/src/content/shorts'; TH=f'{SITE}/public/images/youtube'
os.makedirs(TH,exist_ok=True)
CH='https://www.youtube.com/channel/UCqiS9IzQM7IBS1obld4fdLw'

def page_meta(vid):
    p=f'/tmp/ytm/pages/{vid}.html'
    if not os.path.exists(p): return {}
    h=open(p,encoding='utf8',errors='ignore').read()
    if 'uploadDate' not in h: return {}
    g=lambda pat:(re.search(pat,h) or [None,None])[1]
    d=g(r'"shortDescription":"((?:[^"\\]|\\.)*)"')
    return dict(desc=json.loads('"'+d+'"') if d else '', date=g(r'"uploadDate":"([^"]+)"'), length=g(r'"lengthSeconds":"(\d+)"'))

# RSS exact dates + descriptions (latest 15 uploads)
rss={}
x=open('/tmp/yt.xml',encoding='utf8').read()
for e in re.findall(r'<entry>(.*?)</entry>',x,re.S):
    vid=re.search(r'<yt:videoId>(.*?)</yt:videoId>',e).group(1)
    import html
    desc=re.search(r'<media:description>(.*?)</media:description>',e,re.S)
    rss[vid]=dict(date=re.search(r'<published>(.*?)</published>',e).group(1), desc=html.unescape(desc.group(1)) if desc else '')
approx={l.split('|')[0]:l.strip().split('|') for l in open('/tmp/ytm/approx.txt')}

SERIES={
 'Beat Breakdowns':['eIAAtUilw3g','YnlucHxrecA','qSnoV0uJvwM','WfZHif5meCk','ss2OiC7Nt-k','FV1lLNGu_lk','Ztvpfk1_-uw','lM39OL2ZqGs','Ejda-FiJ7Sw','JXJhvMzK7mg'],
 'Studio Cookups':['jsp43vwfIw8','L7BMKNWg8bk','6yh9q_vr05U','Z9QtM9f4_n4','rWlv58xOOIU','soXW0HYlpFk','lVyjP8AvNnk','AH3r-6b_oAI','1GUYm_cmRsM','jDKUzdxDx8I'],
 'Loe Shimmy Studio Sessions':['0XlyjYl0yHo','2h_p-eJXU04','5T38BOk_2bs','Aj2t-LC1CRY','t5V7_jWDiT0','4Zhu4ff-PDw','52TkxHtbFCY','sMU89d4CqE0','naVrCQbRqKA','nUBz_kl3c_w','_DXCO1TlILI','WEefA1gAYcs','IlWyJG125uE','Wo4HwAQ4S-M'],
 "The Producer's Cut":['3dMBmyrEK3o','v5lPjL6gMDg'],
 'Story Behind The Artist':['MiLs7mynpGA','-jROvtDVyTQ'],
 'Studio Sessions & Vlogs':['rPWAitkIkzo','vp4mWgkAEf8','qQr-whBkVx8','VHNfNSZucbo','h6C2xIRcs04','1TB75bo0Fkk','GyYd4hrVkIM','84JIPSLBR1c','F37iMo65asY','56Ko9RSzilU','vkw2X7oOp4E','OusQgT7rEH4'],
}
series_of={v:s for s,vs in SERIES.items() for v in vs}

def clean_title(t):
    t=t.strip().strip('“”"').strip()
    t=re.sub(r'\s+#\S+','',t)          # drop trailing hashtags in titles
    t=re.sub(r'\s{2,}',' ',t)
    return t.rstrip(' -–').strip('“”"').strip()

def fetch(url,dest):
    if os.path.exists(dest): return True
    try:
        r=urllib.request.urlopen(url,timeout=20)
        if r.status!=200: return False
        data=r.read()
        if len(data)<2000: return False
        open(dest,'wb').write(data); return True
    except Exception: return False

def excerpt(desc,n=230):
    for para in re.split(r'\n\s*\n',desc or ''):
        p=' '.join(para.split())
        if len(p)<25 or p.lower().startswith(('follow','http','#','subscribe')): continue
        return p if len(p)<=n else p[:n].rsplit(' ',1)[0]+'…'
    return ''

def body_md(desc):
    out=[]
    for line in (desc or '').splitlines():
        s=line.rstrip()
        if re.match(r'^\s*#',s): s='\\'+s.lstrip()
        s=re.sub(r'^(\s*)([-*+]|\d+\.)(\S)',r'\1\2 \3',s) if False else s
        s=s.replace('<','&lt;')
        out.append(s)
    txt='\n'.join(out).strip()
    txt=re.sub(r'(?<!\n)\n(?!\n)','  \n',txt)  # keep single line breaks
    return txt

def dur(sec):
    if not sec: return ''
    sec=int(sec); h,m,s=sec//3600,(sec%3600)//60,sec%60
    return f'{h}:{m:02d}:{s:02d}' if h else f'{m}:{s:02d}'

def slug(t):
    t=re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
    return (t[:60].rsplit('-',1)[0] if len(t)>60 else t) or 'video'
def etday(d):
    return datetime.fromisoformat(d).astimezone(ET).strftime('%Y-%m-%d') if 'T' in d else d
def q(v): return json.dumps(v,ensure_ascii=False)
report=dict(exact=0,approx=0,nodesc=[])
vids=[l.rstrip('\n').split('|',1) for l in open('/tmp/ytm/videos.txt')]
for vid,title in vids:
    pm=page_meta(vid); r=rss.get(vid,{})
    a=approx.get(vid)
    if pm.get('date'): date=pm['date']; report['exact']+=1
    elif r.get('date'): date=datetime.fromisoformat(r['date']).astimezone(ET).isoformat(); report['exact']+=1
    else: date=f"{a[2][:4]}-{a[2][4:6]}-{a[2][6:]}"; report['approx']+=1
    desc=pm.get('desc') or r.get('desc') or ''
    if not desc: report['nodesc'].append(vid)
    length=pm.get('length') or (a[3] if a and a[3]!='NA' else None)
    thumb=f'{TH}/{vid}.jpg'
    ok=fetch(f'https://i.ytimg.com/vi/{vid}/maxresdefault.jpg',thumb) or fetch(f'https://i.ytimg.com/vi/{vid}/sddefault.jpg',thumb) or fetch(f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg',thumb)
    fm={'title':clean_title(title),'date':etday(date),'url':f'https://www.youtube.com/watch?v={vid}','thumbnail':f'/images/youtube/{vid}.jpg' if ok else ''}
    if vid in series_of: fm['series']=series_of[vid]
    fm.update({'duration':dur(length),'excerpt':excerpt(desc),'featured':vid=='jsp43vwfIw8','sample':False,'draft':False})
    lines=['---']+[f'{k}: {q(v)}' for k,v in fm.items() if v!='' or k in ('excerpt',)]+['---','',body_md(desc),'']
    open(f'{VD}/{slug(fm["title"])}-{vid}.md','w').write('\n'.join(lines))

# shorts
smeta={}
for l in open('/tmp/ytm/s.jsonl'):
    d=json.loads(l); smeta[d['id']]=d
plat='YouTube Shorts'; n=0
for l in open('/tmp/ytm/shorts.txt'):
    sid,title=l.rstrip('\n').split('|',1)
    d=smeta.get(sid,{})
    date=d.get('upload_date'); ts=d.get('timestamp')
    date=datetime.fromtimestamp(ts,timezone.utc).astimezone(ET).isoformat() if ts else (f'{date[:4]}-{date[4:6]}-{date[6:]}' if date else None)
    if not date: continue
    thumb=f'{TH}/short-{sid}.jpg'
    ok=fetch(f'https://i.ytimg.com/vi/{sid}/oardefault.jpg',thumb) or fetch(f'https://i.ytimg.com/vi/{sid}/hqdefault.jpg',thumb)
    fm={'title':clean_title(d.get('title') or title),'date':etday(date),'platform':plat,'url':f'https://www.youtube.com/shorts/{sid}','thumbnail':f'/images/youtube/short-{sid}.jpg' if ok else '','caption':excerpt(d.get('description',''),200),'featured':False,'sample':False,'draft':False}
    lines=['---']+[f'{k}: {q(v)}' for k,v in fm.items() if v!='']+['---','']
    open(f'{SD}/{slug(fm["title"])}-{sid}.md','w').write('\n'.join(lines)); n+=1
print(report, 'shorts', n)
