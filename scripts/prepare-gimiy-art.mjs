import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const source = "art-source/gimiy";
const publicDir = "public/gimmy";
async function render(input, output, size) {
  const dest = path.join(publicDir, output);
  await fs.mkdir(path.dirname(dest), {recursive:true});
  await sharp(input).resize({width:size,height:size,fit:"inside",withoutEnlargement:true}).webp({quality:92,alphaQuality:100}).toFile(dest);
}
const parts = await Promise.all([1,2,3].map(i => fs.readFile(path.join(source,"goa-"+i+".b64"),"utf8")));
await render(Buffer.from(parts.join(""),"base64"),"beds/cave-icon.webp",768);
await render(path.join(source,"wood-bed.png"),"beds/wood-bed-icon.webp",768);
await Promise.all([1,2,3,4].map(i=>render(path.join(source,"leaf-"+i+".png"),"leaf-variants/"+i+".webp",512)));

// Optimize raster assets during build, preserving repository originals and sprite atlas dimensions.
async function optimize(dir,limit){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()){await optimize(file,limit);continue;}
  if(!/\.(png|webp)$/i.test(file))continue;
  try {
   const original=await fs.stat(file);
   const meta=await sharp(file).metadata();
   if((meta.pages??1)>1)continue;
   if(Math.max(meta.width??0,meta.height??0)<=limit && original.size<80000)continue;
   const image=sharp(file).resize({width:limit,height:limit,fit:"inside",withoutEnlargement:true});
   const bytes=await (/\.png$/i.test(file)?image.png({compressionLevel:9,palette:true,quality:90}):image.webp({quality:78,alphaQuality:90})).toBuffer();
   if(bytes.length<original.size)await fs.writeFile(file,bytes);
  } catch(error) {
   console.warn("Skipping unoptimizable asset:",file,error.message);
  }
 }
}
if(process.env.CI && process.env.npm_lifecycle_event==="prebuild")for(const [dir,limit] of [["bug-frames",256],["collection-bugs",384],["bug-cards",384],["skins",512],["custom-ui",640],["ui",768],["collection-ui",1024],["beds",1024],["maps",1280]]){
 await optimize(path.join(publicDir,dir),limit);
}
