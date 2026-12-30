# Contact sheet of one set of characters: old, new, late or last
cd "$(dirname "$0")"; export SET=$1
node chars.mjs "$(python3 -c "
import json
f=lambda a:[a]*5
print(json.dumps([['$1a',f(0),.1,0,0,0,24],['$1b',f(.7),.3,1,0,0,24],['$1c',f(-1.57),.8,1,0,0,24],['$1d',f(.5),0,0,.6,0,24,0,0,1],['$1e',f(.5),0,0,0,0,24,0,1.2],['$1f',f(.5),0,0,0,0,24,0,2.0]]))")" | grep -v 'GPU stall'
cd out; python3 -c "
from PIL import Image
c=Image.new('RGB',(2000,1800))
for i,n in enumerate('abcdef'): c.paste(Image.open('$1'+n+'.png').convert('RGB').resize((1000,600)),((i%2)*1000,(i//2)*600))
c.save('chars-$1.png')"
