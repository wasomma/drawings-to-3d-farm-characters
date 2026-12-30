# Joins src/ into one self-contained index.html.
import base64,os
R=os.path.dirname(os.path.abspath(__file__));D=R+'/src/';p=open(D+'page.html').read()
for n in('bird','shoes','robot','heart','teeth','wings','santa','muscles','sleepy','troll','skater','oneeye','noodles','wheels'):p=p.replace('{{%s}}'%n,'data:image/jpeg;base64,'+base64.b64encode(open(D+n+'.jpg','rb').read()).decode())
p=p.replace('{{code}}','\n'.join(open(D+f).read() for f in('1-crayon.js','2b-treat.js','2-characters.js','2c-newcomers.js','2d-latecomers.js','2e-lastfour.js','3-town.js','3d-wildlife.js', '3e-farmyard.js','3c-cricket.js','3b-music.js','4-story.js')))
open(R+'/index.html','w').write(p);print(len(p))
