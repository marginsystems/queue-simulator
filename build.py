import glob,base64,json,subprocess
import os; os.makedirs("dist",exist_ok=True)
subprocess.run(['node_modules/.bin/esbuild','main.js','--bundle','--minify','--outfile=app.js'],check=True)
assets={i:base64.b64encode(open(i,'rb').read()).decode() for i in glob.glob('*.webp')+glob.glob('audio/*.mp3')+['room.glb']}
open('dist/index.html','w').write(open('shell.html').read()+'<script>const assets='+json.dumps(assets)+',human='+open('human.json').read()+',probes='+open('probes.json').read()+';</script><script>'+open('app.js').read().replace('</script>','<\\/script>')+'</script>')
