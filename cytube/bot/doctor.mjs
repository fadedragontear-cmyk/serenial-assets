import {discoverEndpoint} from "./connection.mjs";
import {createHash} from "node:crypto";
const base="https://fadedragontear-cmyk.github.io/serenial-assets/";
let failures=0;
async function check(label,fn){try{const detail=await fn();console.log("PASS "+label+(detail?" — "+detail:""))}catch(e){failures++;console.error("FAIL "+label+" — "+e.message)}}
async function get(path){const r=await fetch(base+path,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("HTTP "+r.status);return r}
await check("Node runtime",()=>{if(Number(process.versions.node.split(".")[0])<22)throw Error("Node.js 22+ required");return process.versions.node});
await check("Socket.IO dependency",async()=>{const m=await import("socket.io-client");if(typeof m.io!=="function")throw Error("Missing client")});
await check("Public CyTube discovery",async()=>{const u=await discoverEndpoint();return u.origin});
for(const name of ["channel.js","channel.css","hatchling.html"])await check("Published "+name,async()=>{const s=await(await get("cytube/"+name)).text();if(!s.includes(name==="channel.js"?"__serenialTheatre":name==="channel.css"?"st-portrait":"hatchling.js"))throw Error("Unexpected response body");return "source marker present"});
for(const mood of ["neutral","happy","thinking","smug","surprised"])await check("Celdra "+mood,async()=>{const b=Buffer.from(await(await get("cytube/assets/celdra-"+mood+".webp")).arrayBuffer());if(b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP")throw Error("Not a WebP image");return b.length+" bytes"});
if(process.argv.includes("--model"))await check("Exact Ice hatchling",async()=>{const parts=[];for(let i=0;i<16;i++){const s=await(await get("cytube/assets/ice-parts/"+String(i).padStart(2,"0")+".b64")).text();parts.push(Buffer.from(s.trim(),"base64"))}const b=Buffer.concat(parts);const hash=createHash("sha256").update(b).digest("hex");if(b.length!==6182064||hash!=="b2a995bc07cdb22b847daa5e92b0828e05ea4fdcf4432f7c93cf328843640826")throw Error("Length/hash mismatch");return "6,182,064 bytes, SHA-256 verified"});
console.log("No account credentials, chat, or inference calls used.");
process.exitCode=failures?1:0;
