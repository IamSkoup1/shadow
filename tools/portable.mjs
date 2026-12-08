import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const dir='dist';
const index=join(dir,'index.html');
const html=await readFile(index,'utf8');
const tag=/<script\s+type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/;
const entry=html.match(tag);
if(!entry)throw new Error('Не найден входной скрипт Vite.');
const js=await readFile(join(dir,entry[1]),'utf8');
const script='<script>\n'+js.replaceAll('</script','<\\/script')+'\n</script>';
await writeFile(index,html.replace(entry[0],'').replace('</body>',()=>script+'</body>'));

