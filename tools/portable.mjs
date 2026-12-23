import {readFile,writeFile,cp} from 'node:fs/promises';
import {join} from 'node:path';

const dir='dist';
// docs/music is editable directly on GitHub Pages, independently of the JS build.
await cp('docs/music',join(dir,'music'),{recursive:true});
const index=join(dir,'index.html');
// file: pages have opaque origins. A CORS stylesheet link would be blocked.
const html=(await readFile(index,'utf8')).replace('<link rel="stylesheet" crossorigin ','<link rel="stylesheet" ');
const tag=/<script\s+type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/;
const entry=html.match(tag);
if(!entry)throw new Error('Не найден входной скрипт Vite.');
const js=await readFile(join(dir,entry[1]),'utf8');
const script='<script>\n'+js.replaceAll('</script','<\\/script')+'\n</script>';
await writeFile(index,html.replace(entry[0],'').replace(/[ \t]+\r?\n/g,'\n').replace('</body>',()=>script+'</body>'));

