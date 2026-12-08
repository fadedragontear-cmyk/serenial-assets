import { io } from "socket.io-client";
import { readFileSync,writeFileSync,renameSync } from "node:fs";
import { persona,mention,cleanReply,scripted } from "./policy.mjs";
import { discoverEndpoint } from "./connection.mjs";
const env=process.env, channel=env.CYTUBE_CHANNEL||"serenial", username=env.CYTUBE_USERNAME||"Celdra";
const provider=env.CELDRA_PROVIDER||"scripted", post=env.CELDRA_POST==="true", connect=env.CELDRA_CONNECT==="true";
const limit=Math.max(1,Math.min(60,Number(env.CELDRA_DAILY_LIMIT)||30));
const usageFile=new URL("./usage.json",import.meta.url);
let ledger={day:"",count:0};try{ledger=JSON.parse(readFileSync(usageFile,"utf8"))}catch(e){if(e.code!=="ENOENT")throw new Error("Usage ledger unreadable; refusing to run.")}
function reserve(){
  const day=new Date().toISOString().slice(0,10);
  if(ledger.day!==day)ledger={day,count:0};
  if(!Number.isSafeInteger(ledger.count)||ledger.count<0||ledger.count>=limit)return false;
  ledger.count++;
  const temp=new URL("./usage.json.tmp",import.meta.url);
  writeFileSync(temp,JSON.stringify(ledger),{mode:0o600});renameSync(temp,usageFile);
  return true;
}
async function reply(text){
  if(provider==="scripted")return scripted(text);
  const model=env.CELDRA_MODEL||"@cf/google/gemma-4-26b-a4b-it";
  if(!/^@cf\/[a-z0-9-]+\/[a-z0-9._-]+$/i.test(model)||!env.CLOUDFLARE_ACCOUNT_ID||!env.CLOUDFLARE_API_TOKEN)throw Error("Missing or invalid Cloudflare configuration");
  const response=await fetch("https://api.cloudflare.com/client/v4/accounts/"+encodeURIComponent(env.CLOUDFLARE_ACCOUNT_ID)+"/ai/run/"+model,{method:"POST",headers:{"Authorization":"Bearer "+env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"system",content:persona},{role:"user",content:text}],max_tokens:80,temperature:.5}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error("Inference HTTP "+response.status);
  const result=await response.json();
  return result.result?.response ?? result.result?.choices?.[0]?.message?.content;
}
if(process.argv.includes("--login-check")&&(!connect||post))throw Error("Login check requires CELDRA_CONNECT=true and CELDRA_POST=false.");
if(!connect){console.log("Offline dry run:",scripted("Celdra hello"));process.exit(0)}
if(channel!=="serenial")throw Error("This adapter is restricted to the Serenial room.");
if(!env.CYTUBE_PASSWORD)throw Error("Set a dedicated bot account password in your local .env");
if(!["scripted","cloudflare"].includes(provider))throw Error("Unknown provider");
if(provider==="cloudflare"&&(!env.CLOUDFLARE_ACCOUNT_ID||!env.CLOUDFLARE_API_TOKEN))throw Error("Set Cloudflare credentials in local .env");
if(provider==="cloudflare")console.log("Cloudflare mode sends explicit public mentions to the selected AI provider. Display a notice in the channel before enabling.");
const endpoint=await discoverEndpoint(channel);
const socket=io(endpoint.href.replace(/\/$/,""),{secure:true,reconnectionDelay:5000,reconnectionDelayMax:30000,timeout:10000});
let ready=false,since=Infinity,busy=false,last=0,viewerTimes=new Map(),session=0,loginTimer;
const loginCheck=process.argv.includes("--login-check");
socket.on("connect",()=>{ready=false;since=Infinity;session++;clearTimeout(loginTimer);loginTimer=setTimeout(()=>{console.error("Login response timed out.");socket.disconnect();process.exitCode=1},15000);socket.emit("joinChannel",{name:channel});socket.emit("login",{name:username,pw:env.CYTUBE_PASSWORD})});
socket.on("login",data=>{clearTimeout(loginTimer);if(!data?.success||data.guest===true||data.name?.toLowerCase()!==username.toLowerCase()){console.error("Bot login unsuccessful; stopping.");socket.disconnect();process.exitCode=1;return}since=Date.now()+5000;ready=true;console.log("Bot authenticated; "+(post?"posting enabled":"observe-only"));if(loginCheck){socket.disconnect();process.exitCode=0}});
socket.on("disconnect",()=>{clearTimeout(loginTimer);ready=false;session++});
socket.on("connect_error",()=>{if(loginCheck){console.error("Login check connection failed.");socket.disconnect();process.exitCode=1}else console.warn("Connection error; reconnecting with backoff.")});
socket.on("chatMsg",async data=>{
  if(!ready||busy||!post)return;
  const now=Date.now(),text=mention(data,username,since,now),key=String(data?.username||"").toLowerCase();
  if(!text||now<since||now-last<30000||now-(viewerTimes.get(key)||0)<90000)return;
  if(viewerTimes.size>1000)viewerTimes.clear();
  try{if(!reserve())return}catch{console.error("Usage limit unavailable; no reply sent.");return}
  busy=true;last=now;viewerTimes.set(key,now);const activeSession=session;
  try{const result=cleanReply(await reply(text));if(result&&ready&&socket.connected&&session===activeSession)socket.emit("chatMsg",{msg:result,meta:{}})}
  catch(e){console.error("Reply failed: "+e.message)}
  finally{busy=false}
});
for(const signal of ["SIGINT","SIGTERM"])process.once(signal,()=>{socket.disconnect();process.exit(0)});
