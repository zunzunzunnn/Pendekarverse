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
   if(bytes.length<original.size || Math.max(meta.width??0,meta.height??0)>limit)await fs.writeFile(file,bytes);
  } catch(error) {
   console.warn("Skipping unoptimizable asset:",file,error.message);
  }
 }
}
if(process.env.GIMIY_OPTIMIZE_SOURCE==="1" || (process.env.CI && process.env.npm_lifecycle_event==="prebuild"))for(const [dir,limit] of [["bug-frames",128],["collection-bugs",256],["skins",256],["custom-ui",384],["ui/avatar",128],["ui",512],["collection-ui",768],["beds",768],["maps",1280],["character",256],["bugs",128]]){
 await optimize(path.join(publicDir,dir),limit);
}

// Convert original Drive artwork into lightweight transparent previews.
const incoming=path.join(source,"coming-soon");
const previewDir=path.join(publicDir,"coming-soon");
await fs.mkdir(previewDir,{recursive:true});
const incomingFiles=(await fs.readdir(incoming)).filter(n=>/^bugs_\d{4}_Layer-\d+\.png$/.test(n)).sort();
for(const name of incomingFiles){
 const index=Number(name.slice(5,9));
 await sharp(path.join(incoming,name)).resize({width:128,height:128,fit:"contain",withoutEnlargement:true,background:{r:0,g:0,b:0,alpha:0}}).webp({quality:80,alphaQuality:95}).toFile(path.join(previewDir,"bug-"+index+".webp"));
}
console.log("Generated "+incomingFiles.length+" coming-soon previews");

// Root public scene layers: preserve original canvas aspect and transparency.
if(process.env.GIMIY_OPTIMIZE_SOURCE==="1" || (process.env.CI && process.env.npm_lifecycle_event==="prebuild")) {
 for(const name of await fs.readdir("public")) {
  if(!/^Asset.*\.webp$/i.test(name))continue;
  const file=path.join("public",name);
  try {
   const meta=await sharp(file).metadata();
   const original=await fs.stat(file);
   const bytes=await sharp(file).resize({width:1280,height:720,fit:"inside",withoutEnlargement:true}).webp({quality:78,alphaQuality:95}).toBuffer();
   if(bytes.length<original.size && meta.width && meta.height)await fs.writeFile(file,bytes);
  }catch(error){console.warn("Skipping scene asset:",file,error.message);}
 }
}

// A compact-source run also shrinks the large coming-soon input originals.
// All earlier originals remain recoverable from Git history.
if(process.env.GIMIY_OPTIMIZE_SOURCE==="1") await optimize(incoming,128);

// Verify every required gameplay animation frame can actually decode.
if(process.env.GIMIY_OPTIMIZE_SOURCE==="1" || (process.env.CI && process.env.npm_lifecycle_event==="prebuild")) {
 const expected={ant:5,termite:6,mosquito:4,gecko:6,frog:12,grasshopper:6,cockroach:6,moth:5,beetle:3,cricket:3,spider:3};
 for(const [kind,count] of Object.entries(expected)) for(let i=1;i<=count;i++) {
  const file=path.join(publicDir,"bug-frames",kind,i+".png");
  const {info}=await sharp(file).raw().toBuffer({resolveWithObject:true});
  if(info.width>128 || info.height>128) throw new Error("Oversized bug frame: "+file);
 }
 console.log("Validated 59 playable bug animation frames");
}
