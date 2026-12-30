# Screenshots of the cricket ground at each moment of a delivery
cd "$(dirname "$0")"
U='const until=(s,x)=>{let n=0;while(!(dbg.game.s===s&&dbg.game.t>=x)&&n++<900){const r=dbg.renderer.render;dbg.renderer.render=()=>{};dbg.advance(1/30);dbg.renderer.render=r}dbg.advance(.001)};'
node farm.mjs "[[\"c1\",\"$U dbg.setCricket(true);until('run',.2)\"],[\"c2\",\"$U until('fly',.05);return dbg.cherry.position.toArray()\"],[\"c3\",\"$U until('hit',.12)\"],[\"c4\",\"$U until('hit',1.2)\"]]" &
node farm.mjs "[[\"c5\",\"$U dbg.setCricket(true);dbg.pick('bird');until('fly',.55)\"],[\"c6\",\"$U until('hit',.1)\"],[\"c7\",\"$U dbg.pick('robot');until('run',1.75)\"],[\"c8\",\"$U dbg.pick('shoes');if(dbg.game.order[0].key!='shoes')dbg.game.order.reverse();dbg.game.balls=0;dbg.game.s='walk';dbg.game.t=0;until('fly',.55)\"],[\"c9\",\"$U until('hit',.08)\"]]" &
node farm.mjs "[[\"q1\",\"$U dbg.setCricket(true);until('hit',.15)\"]]" 390x844 &
wait
cd out; python3 -c "
from PIL import Image
c=Image.new('RGB',(2100,1320))
for i in range(9): c.paste(Image.open('c%d.png'%(i+1)).convert('RGB').resize((700,438)),((i%3)*700,(i//3)*440))
c.save('cricket.png')"
