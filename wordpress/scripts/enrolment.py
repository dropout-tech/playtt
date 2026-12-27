"""Build static enrolment pages from existing club pages before build-patterns.mjs."""
from pathlib import Path
import json, re, copy
root=Path(__file__).resolve().parents[2]
public=root/'cloudflare/public'
metadata=root/'wordpress/lets-play/inc/search.json'
def read(p): return p.read_text(encoding='utf8')
def write(p,t): p.write_text(t,encoding='utf8')
def page(slug): return public/slug/'index.html'
def first(pattern,t): return re.search(pattern,t,re.S)[0]
def field(pattern,t): return re.search(pattern,t,re.S)[1]
base='https://playtt.tw/'
data=json.loads(read(metadata))
template=read(page('course-fees'))
about=read(page('about'))
videos=re.findall('<video.*?</video>',about,re.S)
contacts=first('<div class="wp-block-buttons is-layout-flex".*?</div></div></div>',template).replace('LINE 詢價','LINE 預約體驗')
branches=[('luzhou','蘆洲','330apKT',0xb763295f39591034),('linkou','林口','oS2hbAb',0x2cb86ef58aeff6e5)]
def section(label,title,content,tint=False):
    style=' style="background:#f2f8fc"' if tint else ''
    return f'<section class="lp-section"{style}><div class="lp-shell"><p class="lp-eyebrow">{label}</p><h2>{title}</h2>{content}</div></section>'
def card(title,text,link,label):
    return f'<div class="lp-course"><h3>{title}</h3><p>{text}</p><a href="{link}">{label} →</a></div>'
def grid(*cards):return '<div class="lp-grid-2">'+''.join(cards)+'</div>'
def visit(slug):
    return section('LET’S PLAY','選一家方便常來的球館',grid(*[
        card(city+'店','長樂路 106 號 3 樓，捷運蘆洲站步行約 6 分鐘。' if key=='luzhou' else '中山路 248 號 B1-2，從特力屋入口下樓，共用免費停車場。','/'+key+'/#schedule','看'+city+'課表與交通') for key,city,_,_ in branches])+
        '<p>課表每學期調整，請向分店確認可約時段。'+('<a href="/trial/">第一次體驗怎麼預約？</a>　' if slug!='trial' else '')+'<a href="/course-fees/">比較班型與詢問費用</a></p>'+contacts,True)
def build(slug,name,title,desc,lead,img,body,person=None):
    url=base+slug+'/'
    title+='｜Let’s Play'
    photo=field('src="([^"]+)"',img)
    parent,label=('coaches','教練團隊') if person else ('class','桌球課程')
    g=copy.deepcopy(data['course-fees']['schema']['@graph'])
    g[2].update({'@id':url+'#page','url':url,'name':title,'description':desc,'breadcrumb':{'@id':url+'#breadcrumb'},'image':base+photo[1:]})
    g[3]['@id']=url+'#breadcrumb'
    g[3]['itemListElement'][1].update(name=label,item=base+parent+'/')
    g[3]['itemListElement'][2].update(name=name,item=url)
    if person:
        g[2].update({'@type':'ProfilePage','mainEntity':{'@type':'Person','name':person,'jobTitle':'桌球教練','url':url,'image':base+photo[1:]}})
    schema={'@context':'https://schema.org','@graph':g}
    data[slug]=dict(title=title,description=desc,schema=schema)
    hero=f'''<section class="lp-manual-hero"><div class="lp-shell lp-manual-hero-grid">
<div><nav aria-label="麵包屑"><a style="color:white" href="/">首頁</a> ／ <a style="color:white" href="/{parent}/">{label}</a> ／ {name}</nav>
<h1 style="font-size:clamp(34px,4.6vw,60px);line-height:1.25;margin:24px 0">{name}</h1>
<p class="lp-manual-lead">{lead}</p><p>{desc}</p>{contacts}</div>
<figure style="margin:0">{img}</figure></div></section>'''
    t=template[:template.index('<section',template.index('<main '))]+hero+body+visit(slug)+template[template.index('</div></main>'):]
    for k,new in [('title',title),('description',desc)]: t=t.replace(data['course-fees'][k],new)
    t=t.replace(base+'course-fees/',url)
    t=re.sub('(<meta property="og:image" content=")[^"]+',lambda m:m[1]+base+photo[1:],t)
    t=re.sub('(<script type="application/ld\\+json">).*?</script>',lambda m:m[1]+json.dumps(schema,ensure_ascii=False)+'</script>',t)
    page(slug).parent.mkdir(exist_ok=True)
    write(page(slug),t)
def image(src,alt,portrait=False):
    height='420' if portrait else '350'
    source=read(page('coaches' if portrait else ''))
    tag=first('<img [^>]*src="'+re.escape(src)+'"[^>]*>',source)
    dimensions=' '.join(re.findall(r'(?:width|height)="[0-9]+"',tag))
    return f'<img {dimensions} src="{src}" alt="{alt}" fetchpriority="high" style="display:block;width:100%;height:clamp(210px,35vw,{height}px);object-fit:{"contain" if portrait else "cover"};border-radius:16px">'
def lesson(i,heading,text):
    return section('COURT LIFE','到球桌旁看一堂課',grid(videos[i],'<div><h3>'+heading+'</h3><p>'+text+'</p><a href="/learning/">看課綱、檢定與學員盃 →</a></div>'))
build('kids','兒童與幼兒桌球課程','蘆洲、林口兒童桌球課程｜幼幼班、親子與國小團體班','從 3 歲超級幼幼班到國小、國高中團體班，依年齡和程度選課。孩子第一次來能先借球拍，家長也可以陪同。','第一次把球打回去，就值得一起歡呼。',image('/wp-content/uploads/2026/12/class-kids-training.webp','兒童與國高中學員分級訓練'),
section('01 / 分齡','孩子幾歲可以開始學桌球？',grid(
card('3–6 歲｜先玩出球感','3–4 歲超級幼幼班備有增高墊。幼幼班在蘆洲招收 4–6 歲、林口 5–6 歲。想和孩子一起打，也可詢問不限年齡的親子班。','/trial/','了解第一次體驗'),
card('國小到國高中｜依程度練對打','新手先練站位、握拍和回球。能穩定對打後，再練移動、發接球與比賽。團體班每堂 90 分鐘，蘆洲 3–6 人、林口 4–6 人。','/class/','看班級與時段')))+lesson(0,'家長陪看，可以觀察什麼？','第一次上課，先看孩子能不能跟著球移動、聽懂教練的口訣。下課後問問孩子最想再玩哪個練習，再和教練討論適合的班級。'))
build('adults','成人桌球課程','蘆洲、林口成人桌球班｜零基礎入門與一對一教練','成人團體班適合 18–50 歲學員。想下班後找人對打、重練發球，或安排平日白天運動，都可以先說說你的目標。','沒打過，或很久沒打了？都能從一球開始。',image('/wp-content/uploads/2026/12/class-adult-social.webp','成人學員團體班對打'),
section('01 / 選課','你想怎麼練？',grid(
card('想固定運動、認識球友','選 90 分鐘團體班。初學先練握拍和正反手，再試著接不同球友的來球。蘆洲有平日上午與晚間班，林口也可看週六下午的時段。','/class/','查看團體班時間'),
card('想改善一個具體動作','選 60 分鐘個人課。把最常失誤的情境告訴教練，例如接下旋容易掛網，或移動後來不及回位。可一對一，也能約一兩位朋友合上。','/coaches/','認識教練'))+
'<h3>平日白天有空？</h3><p>媽媽班不限年齡，銀髮班適合 50–90 歲。先告訴分店你方便的日子和希望的練習強度，確認當期開班情況。</p>')+lesson(1,'從示範到自己試一球','看教練示範時，先挑一件事觀察，例如球落桌後，球拍在哪裡碰到球。輪到自己時，先試著重複同一個擊球位置，再加快速度。'))
build('trial','預約免費桌球體驗','免費桌球體驗課｜蘆洲、林口預約與第一次上課須知','選擇蘆洲或林口，透過分店 LINE 留下年齡、打球經驗和方便時段。收到分店回覆確認後，再依約到館。','第一次來，不用先買球拍。',first('<figure[^>]*>(<img[^>]+>)',template[template.index('<main '):]).split('>',1)[1],
section('01 / 預約','把這段話傳給分店', '<p style="user-select:all;background:#eff7ff;border-left:5px solid #58ad32;padding:20px">你好！我想預約免費桌球體驗，共＿＿人，年齡＿＿歲，打球經驗是＿＿。方便的時間有＿＿或＿＿，請問哪個時段可以體驗？</p>'+contacts+'<p>希望親子一起上課、想指定教練或需要增高墊，也請一起告訴分店。</p>')+
section('02 / 到館','第一次上課要準備什麼？',grid(card('球拍可以先借','穿方便活動的衣服，帶上水壺。可以先借拍，也能帶自己的球拍請教練看看。正式上課需自備球拍，館內也可購買。','/class/#rules','看學員須知'),card('家長可以陪同','如果孩子從來沒碰過球拍，直接告訴教練就好。體驗後可以一起討論上課節奏、分班與下一步。','/kids/','看孩子適合的班級'))))

# Reuse live coach cards, including their stable photo IDs, without another roster.
def profile(match):
    article=match[0]
    photo=field('src="([^"]+)"',article)
    slug='coach-'+field(r'-(\d+)\.webp',photo)
    name=field('alt="([^"]+)"',article)
    cred=field('lp-coach-cred">(.*?)</div>',article)
    intro=field('lp-coach-feature">(.*?)</p>',article)
    bio=field('lp-coach-bio">(.*?)\\s*</div>\\s*</details>',article)
    build(slug,name,name+'｜'+cred, intro,cred,image(photo,name,True),
          section('COACH / PROFILE','教學經歷與成績','<div class="lp-grid-2">'+bio+'</div><p>想指定教練？請向分店提供教練姓名、練習目標與方便的時段，授課地點及時間以分店回覆為準。</p><a href="/coaches/">回教練團隊 →</a>'),name.split('（')[0])
    link=f'<p><a href="/{slug}/">認識{name}與預約方式 →</a></p>'
    return article if link in article else article.replace('</details>','</details>'+link)
c=page('coaches')
write(c,re.sub('<article class="lp-coach-v2">.*?</article>',profile,read(c),flags=re.S))
def insert(slug,marker,html):
    t=read(page(slug))
    if html not in t:
        assert marker in t,marker
        write(page(slug),t.replace(marker,marker+html,1))
choices='<p class="lp-text-link"><a href="/kids/">兒童與幼兒桌球課 →</a>　<a href="/adults/">成人桌球課 →</a>　<a href="/trial/">免費體驗須知 →</a></p>'
insert('','兒童・國高中・個人／選手班</h3>','<p><a href="/kids/">依年齡選兒童班 →</a></p>')
insert('','成人團・媽媽班・銀髮班</h3>','<p><a href="/adults/">了解成人入門與進階 →</a></p>')
insert('','探索全齡課程與課表</a></div>','<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="/trial/">體驗前要準備什麼？</a></div>')
insert('class','全齡分齡課程，找到最適合的班級。</h2>',choices)
insert('course-fees','桌球一對一和團體班怎麼選？</h2>',choices)
for key,city,code,cid in branches:
    insert(key,'第一次來打球</h3>',choices)
    insert(key,'聯絡'+city+'店</h2>',f'<p><a href="https://www.google.com/maps?cid={cid}">查看{city}店 Google 地圖、照片與評論 ↗</a></p>')
    insert(key,city+'店團體課表</h2>', '<p>帶孩子來，可先看週末兒童班。成人想在平日晚上練球，可以看看週三的團體班。</p>' if key=='luzhou' else '<p>幼幼班可先看週三至週五放學時段。成人下班後想打球，可先看週四晚間或週六下午。</p>')
write(metadata,json.dumps(data,ensure_ascii=False,indent=2)+'\n')
sitemap=public/'sitemap.xml'
xml=read(sitemap)
for p in sorted(public.rglob('index.html')):
    t=read(p)
    if '<main ' not in t:continue
    url=base+p.parent.name+'/'
    if p.parent!=public and url not in xml:
        xml=xml.replace('</urlset>',f'<url><loc>{url}</loc></url></urlset>')
    if 'src="/enrolment.js"' not in t:
        write(p,t.replace('</head>','<script defer src="/enrolment.js"></script>\n</head>'))
write(sitemap,xml)
