import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gloss import add_en
Q=[]
def q(ch,t,s,a,w,e): Q.append(dict(ch=ch,t=t,q=s,a=a,w=w,e=e))
g={'q':q,'Q':Q}
for f in ['q6.py','q7.py','q8.py','q9.py','qx.py']:
    src=open(f,encoding='utf-8').read().replace('Q=[]\ndef q(ch,t,s,a,w,e): Q.append(dict(ch=ch,t=t,q=s,a=a,w=w,e=e))\n','')
    exec(src,g)
cnt={}
out=[]
for x in Q:
    p={'CH6':'M6','CH7':'M7','CH8':'M8','CH9':'M9','MIX':'MX'}[x['ch']]
    cnt[p]=cnt.get(p,0)+1
    out.append({'id':f'{p}-{cnt[p]:02d}','ch':x['ch'],'t':x['t'],'q':x['q'],'o':[x['a']]+x['w'],'e':add_en(x['e'])})
tpl=open('mc.tpl.html',encoding='utf-8').read()
open(sys.argv[1],'w',encoding='utf-8').write(tpl.replace('/*DATA*/[]',json.dumps(out,ensure_ascii=False)))
meta={}
for x in out: meta.setdefault(x['ch'],[]).append(x['id'])
json.dump(meta,open('mcmeta.json','w'),ensure_ascii=False)
print(len(out))
