import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const manifest=new URL('app/downloaded-images.json',root);
const sources=JSON.parse(await readFile(new URL('app/image-sources.json',root),'utf8'));
const saved=JSON.parse(await readFile(manifest,'utf8'));
const folder=new URL('public/images/referencias/',root);await mkdir(folder,{recursive:true});
const mimeExt={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/svg+xml':'svg'};
let errors=0;
for(const [id,url] of Object.entries(sources)){
  if(saved[id]&&!process.argv.includes('--force')){try{await stat(new URL('public'+saved[id],root));console.log('Já salvo:',id);continue;}catch{delete saved[id];}}
  try{
    const res=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Mozilla/5.0','Accept':'image/avif,image/webp,image/png,image/jpeg,image/*'}});
    const mime=res.headers.get('content-type')?.split(';')[0].trim();
    if(!res.ok||!mimeExt[mime])throw new Error(`HTTP ${res.status}, ${mime||'sem tipo de imagem'}`);
    const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length<100)throw new Error('Arquivo inválido');
    const filename=`${id}.${mimeExt[mime]}`;await writeFile(new URL(filename,folder),bytes);
    saved[id]='/images/referencias/'+filename;console.log('Salvo:',filename);
  }catch(e){errors++;console.warn('Não baixado:',id,e.message);}
  await writeFile(manifest,JSON.stringify(saved,null,2)+'\n');
}
console.log(`${Object.keys(saved).length}/${Object.keys(sources).length} imagens locais. ${errors} falhas nesta execução; as URLs originais permanecem como alternativa.`);
