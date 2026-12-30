# Four or more screenshots at once, tiled: look.sh name=js name=js ... (SIZE=390x844 for a phone)
cd "$(dirname "$0")"; mkdir -p out; for a in "$@"; do n=${a%%=*}; (GAEGU=1 timeout 100 node farm.mjs "$(python3 -c 'import json,sys;print(json.dumps([[sys.argv[1],sys.argv[2]]]))' "$n" "${a#*=}")" $SIZE 2>&1 | grep -v ERR_FAILED | cut -c1-600) & done; wait
cd out; python3 - "$@" <<'P'
import sys
from PIL import Image
I=[Image.open(a.split('=')[0]+'.png').convert('RGB') for a in sys.argv[1:]];w,h=I[0].size;n=2 if w>h else 4;s=1000/w if n==2 else 500/w;W,H=int(w*s),int(h*s);c=Image.new('RGB',(W*n,H*-(-len(I)//n)))
for i,m in enumerate(I):c.paste(m.resize((W,H)),(i%n*W,i//n*H))
c.save('look.png')
P
