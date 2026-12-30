cd "$(dirname "$0")"
node farm.mjs '[["e1","run(1);dbg.treats();run(1.9)"],["e2","run(1.2)"],["e3","run(2.6)"]]' & 
node farm.mjs '[["b1","dbg.nextTreat=99;dbg.pick(`bird`);run(2);dbg.treats();run(1.6)"],["b2","run(.45)"],["s1","dbg.pick(`shoes`);run(1.2)"],["s2","run(.8)"]]' &
node farm.mjs '[["r1","dbg.nextTreat=99;dbg.pick(`robot`);run(2);dbg.treats();run(3.1)"],["r2","run(1.4)"]]' &
wait
cd out; python3 -c "
from PIL import Image
F=('e1','e2','e3','b1','b2','s1','s2','r1','r2')
c=Image.new('RGB',(2100,1320))
for i,f in enumerate(F): c.paste(Image.open(f+'.png').convert('RGB').resize((700,438)),((i%3)*700,(i//3)*440))
c.save('t1.png')"
