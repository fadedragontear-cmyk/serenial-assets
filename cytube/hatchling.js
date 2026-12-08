/* Exact Ice r60 production GLB. Browser-only rendering. Dragon asset by Fade Dragontear / Serenial — serenial.org. */
(() => {
  "use strict";
  const allowed = new Set(["https://cytu.be","https://fadedragontear-cmyk.github.io"]);
  let parentOrigin;
  try { const origin = new URL(document.referrer).origin; if (allowed.has(origin)) parentOrigin = origin; } catch (_) {}
  function notify(type) {
    if (parent !== window) for (const origin of parentOrigin ? [parentOrigin] : allowed) parent.postMessage({type},origin);
  }
  const expected = "b2a995bc07cdb22b847daa5e92b0828e05ea4fdcf4432f7c93cf328843640826";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let renderer, scene, camera, model, mixer, active, clips = new Map(), loaded = false, visible = true, desired = "idle", last = 0, raf = 0, nextIdle = 0, idleIndex = 0;
  const idleClips = ["idle_lookaround","blink","idle_sniff","idle_yawn","idle_stretch"];
  const playback = {idle:"idle",watching:"mood_curious",amused:"mood_happy",talking:"mood_excited",sleeping:"sleep_loop"};
  function run(name, loop = false) {
    if (!mixer || !clips.has(name)) return;
    const next = mixer.clipAction(clips.get(name));
    if (active === next && next.isRunning()) return;
    const prev = active;
    next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.play();
    if (prev && prev !== next) next.crossFadeFrom(prev,.25,false);
    active = next;
  }
  function apply() {
    if (!loaded) return;
    if (reduced.matches) { run("idle",true); mixer.update(0); renderer.render(scene,camera); return; }
    const name = playback[desired] || "idle";
    run(clips.has(name) ? name : "idle", desired === "idle" || desired === "sleeping");
    nextIdle = performance.now()+12000;
  }
  window.addEventListener("message",event=>{
    if(event.source!==parent || !allowed.has(event.origin) || event.data?.type!=="serenial-dragon-state" || !Object.hasOwn(playback,event.data.state))return;
    parentOrigin=event.origin;
    if(desired!==event.data.state){desired=event.data.state;apply();}
  });
  async function modelBuffer() {
    const parts = [];
    // Fetch four chunks at once to keep network and decoding pressure bounded.
    for(let start=0;start<16;start+=4){
      const group=await Promise.all(Array.from({length:4},(_,i)=>fetch("assets/ice-parts/"+String(start+i).padStart(2,"0")+".b64",{cache:"force-cache",signal:AbortSignal.timeout(20000)}).then(r=>{if(!r.ok)throw Error("Model part HTTP "+r.status);return r.text()})));
      for(const p of group)parts.push(p.trim());
    }
    const bytes=new Uint8Array(6182064);let offset=0;
    for(const part of parts){const raw=atob(part);if(offset+raw.length>bytes.length)throw Error("Unexpected model length");for(let i=0;i<raw.length;i++)bytes[offset+i]=raw.charCodeAt(i);offset+=raw.length}
    if(offset!==bytes.length || new DataView(bytes.buffer).getUint32(0,true)!==0x46546c67)throw Error("Invalid GLB");
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
    if(digest!==expected)throw Error("Model integrity check failed");
    return bytes.buffer;
  }
  function resize(){
    if(!renderer || !camera)return;
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),aspect=w/h, span=2.7;
    camera.left=-span*Math.max(1,aspect)/2;camera.right=-camera.left;
    camera.top=span*Math.max(1,1/aspect)/2;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    if(loaded)renderer.render(scene,camera);
  }
  function activeView(){return visible&&!document.hidden&&!reduced.matches}
  function tick(now){
    raf=0;if(!loaded||!activeView())return;
    if(!last)last=now;
    const dt=(now-last)/1000;
    if(dt>=1/24){
      last=now;mixer.update(Math.min(.1,dt));
      if(desired==="idle"&&now>nextIdle){const choice=idleClips[idleIndex++%idleClips.length];if(clips.has(choice))run(choice);nextIdle=now+18000}
      renderer.render(scene,camera);
    }
    raf=requestAnimationFrame(tick);
  }
  function wake(){
    if(raf)cancelAnimationFrame(raf);raf=0;last=0;
    if(activeView()&&loaded)raf=requestAnimationFrame(tick);
  }
  async function start(){
    if(!window.THREE || !THREE.GLTFLoader)throw Error("3D renderer unavailable");
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
    renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
    document.body.appendChild(renderer.domElement);
    renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);loaded=false;notify("serenial-dragon-error")});
    scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-1.5,1.5,1.5,-1.5,.01,30);
    camera.position.set(3,1.6,4.4);camera.lookAt(0,.7,0);
    scene.add(new THREE.HemisphereLight(0xbfe5ff,0x4d4055,1.65));
    const key=new THREE.DirectionalLight(0xffe5c6,2.1);key.position.set(3,5,4);scene.add(key);
    const rim=new THREE.DirectionalLight(0x78cfff,1.8);rim.position.set(-3,2,-3);scene.add(rim);
    const data=await modelBuffer(),loader=new THREE.GLTFLoader();
    const gltf=await new Promise((resolve,reject)=>loader.parse(data,"",resolve,reject));
    model=gltf.scene;
    const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    const factor=2/Math.max(size.x,size.y,size.z,.001);
    const root=new THREE.Group();model.scale.setScalar(factor);model.position.set(-center.x*factor,-bounds.min.y*factor,-center.z*factor);
    root.add(model);scene.add(root);
    mixer=new THREE.AnimationMixer(model);
    for(const clip of gltf.animations)clips.set(clip.name,clip);
    if(!clips.has("idle"))throw Error("Idle clip unavailable");
    mixer.addEventListener("finished",event=>{if(event.action===active)run(desired==="sleeping"?"sleep_loop":"idle",true)});
    loaded=true;resize();apply();renderer.render(scene,camera);notify("serenial-dragon-ready");wake();
    if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries.some(x=>x.isIntersecting);wake()}).observe(renderer.domElement);
    document.addEventListener("visibilitychange",wake);window.addEventListener("resize",resize);
    reduced.addEventListener("change",()=>{apply();wake()});
  }
  start().catch(error=>{console.warn("[Serenial hatchling]",error.message);if(renderer)renderer.dispose();notify("serenial-dragon-error")});
})();