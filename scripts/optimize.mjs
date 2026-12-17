import { mkdirSync,readFileSync,writeFileSync,statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
export async function picture(file,dest){
  const sharp=require('sharp');
  const source=sharp(readFileSync(file),{limitInputPixels:50000000,failOn:'warning'});
  const meta=await source.metadata();
  if(!['jpeg','png','webp','avif','heif'].includes(meta.format)||meta.pages>1||!meta.width||!meta.height)
    throw Error('Expected a static raster image');
  const width=meta.orientation>=5?meta.height:meta.width;
  const widths=[...new Set([480,960,1440,1920].map(w=>Math.min(w,width)))];
  mkdirSync(dest);
  const variants=[];
  for(const w of widths) for(const format of ['webp','avif']){
    const name=w+'.'+format;
    const bytes=await source.clone().rotate().resize({width:w,withoutEnlargement:true})
      .toFormat(format,{quality:format==='webp'?82:58}).toBuffer();
    const m=await sharp(bytes).metadata();
    if(m.width!==w||!m.height) throw Error('Unexpected image dimensions');
    writeFileSync(join(dest,name),bytes,{flag:'wx'});
    variants.push({name,width:w,height:m.height,bytes:bytes.length,format});
  }
  const srcset=Object.fromEntries(['webp','avif'].map(f=>[f,variants.filter(v=>v.format===f).map(v=>v.name+' '+v.width+'w').join(', ')]));
  const result={originalBytes:statSync(file).size,variants,srcset};
  writeFileSync(join(dest,'picture.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  return result;
}
export function vector(file,dest){
  const {optimize}=require('svgo');
  const source=readFileSync(file,'utf8');
  if(!/<svg[\s>]/.test(source)||/<!DOCTYPE|<!ENTITY/i.test(source)) throw Error('Expected SVG without DTD');
  const {data}=optimize(source,{multipass:true,plugins:['removeComments','removeEditorsNSData','cleanupAttrs','removeEmptyAttrs','removeEmptyContainers']});
  if(!data.includes('<svg')) throw Error('No SVG output');
  const before=Buffer.byteLength(source),after=Buffer.byteLength(data);
  writeFileSync(dest,after<before?data:source,{flag:'wx'});
  return {before,after:Math.min(before,after)};
}
export async function validateModel(file){
  const validator=require('gltf-validator');
  const report=await validator.validateBytes(new Uint8Array(readFileSync(file)),{maxIssues:200});
  const {numErrors,numWarnings,numInfos,numHints,truncated,messages}=report.issues;
  return {pass:numErrors===0&&!truncated,externalResourcesChecked:false,numErrors,numWarnings,numInfos,numHints,truncated,messages:messages.slice(0,12)};
}
