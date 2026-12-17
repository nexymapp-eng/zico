b=open('base.html').read()
m='document.addEventListener("click",e=>{const w=e.target.closest(".w")'
assert m in b
b=b.replace('const TABS=[["home","الرئيسية",I.home],["learn","المقالات",I.book],["practice","تدريب",I.pen],["words","الكلمات",I.abc],["me","أنا",I.user]];','const TABS=[["home","الرئيسية",I.home],["learn","تعلّم",I.book],["practice","تدريب",I.pen],["comm","المجتمع",\'<svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.3 0-7 1.7-7 4v3h14v-3c0-2.3-3.7-4-7-4zm8 0c-.5 0-1 0-1.500.1 1.600 1 2.500 2.300 2.500 3.900v3h5v-3c0-2-3.200-4-6-4z"/></svg>\'],["me","أنا",I.user]];')
import json,glob
SETS={}
for _f in sorted(glob.glob('lessons/sentences/*.json')):
    _d=json.load(open(_f,encoding='utf-8'));SETS[_d['level']]=_d
x='window.SENTENCE_SETS='+json.dumps(SETS,ensure_ascii=False)+';\n'+''.join(open(f).read() for f in ['sentence-lessons.js','review.js','extra14.js','extra3.js','extra4.js','extra5.js','extra6.js','extra7.js','extra8.js','extra9.js','extra10.js','extra11.js','extra12.js','extra13.js'])
b=b.replace('hearts=3,mist=0','hearts=3+(+store.get("extraHeart",0)),mist=0').replace('<script>\nconst','<script src="core.js"></script>\n<script src="imgs.js"></script>\n<script>\nconst',1)
b=b.replace('</style>','</style><style>'+open('extra14.css').read()+open('extra7.css').read()+open('extra8.css').read()+open('extra10.css').read()+open('extra12.css').read()+open('extra13.css').read()+'</style>',1).replace('maximum-scale=1,','').replace('viewport-fit=cover','viewport-fit=cover,maximum-scale=1')
open('index.html','w').write(b.replace(m,x+'\n'+m))
