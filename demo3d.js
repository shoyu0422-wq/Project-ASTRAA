import * as THREE from "three";

const root=document.getElementById("viewport");
const scene=new THREE.Scene();scene.background=new THREE.Color(0x17272b);scene.fog=new THREE.Fog(0x17272b,16,32);
const camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(9,11,13);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9e5e8,0x283329,2));const sun=new THREE.DirectionalLight(0xffe2b2,3);sun.position.set(-5,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const board=new THREE.Group();scene.add(board);const pickables=[];const cellMeshes=[];const units=[];
const W=9,H=7,heights=[[0,0,0,1,1,1,0,0,0],[0,0,1,1,2,1,1,0,0],[0,1,1,2,2,2,1,1,0],[0,1,1,1,2,1,1,1,0],[0,0,1,1,1,1,1,0,0],[0,0,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,0]];
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const groundM=[mat(0x4c6659),mat(0x617b65),mat(0x8a7956)];
function pos(x,y){return new THREE.Vector3(x-4,heights[y][x]*.22,y-3)}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const h=heights[y][x],p=pos(x,y);const tile=new THREE.Mesh(new THREE.BoxGeometry(.96,.22+h*.12,.96),groundM[h]);tile.position.set(p.x,h*.11,p.z);tile.receiveShadow=true;tile.userData={kind:"tile",x,y};board.add(tile);pickables.push(tile);cellMeshes.push(tile);if(h===2){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,.7),mat(0xd6bd7a));stripe.position.set(p.x+.35,.24,p.z);board.add(stripe)}}
const names={hero:"隊長・雷恩",guard:"盾衛・布蘭",scout:"斥候・米菈",wolf:"灰狼傭兵",brute:"重裝打手"};
function makeUnit(type,team,x,y,hp,atk,move,range){const g=new THREE.Group();const ally=team==="ally";const body=mat(ally?(type==="hero"?0xd6b46a:0x5e9bb5):(type==="brute"?0x98584e:0xb86c60),.48,.12),dark=mat(ally?0x263c4b:0x422b2a),metal=mat(ally?0xc6d7d9:0x7f8a88,.3,.75),skin=mat(0xe2bd9d);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.42,4,8),body);torso.position.y=.63;torso.castShadow=true;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),skin);head.position.y=1.08;head.castShadow=true;g.add(head);const helm=new THREE.Mesh(new THREE.ConeGeometry(.23,.28,5),dark);helm.position.y=1.3;helm.rotation.y=.4;g.add(helm);for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.34,8),dark);leg.position.set(s*.12,.23,0);leg.castShadow=true;g.add(leg);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.065,.08,.38,8),body);arm.position.set(s*.29,.68,0);arm.rotation.z=s*.25;g.add(arm)}if(type==="hero"){const cape=new THREE.Mesh(new THREE.SphereGeometry(1,12,10),mat(0x8b3943,.72));cape.scale.set(.24,.43,.085);cape.position.set(0,.66,-.245);cape.rotation.x=-.12;cape.castShadow=true;g.add(cape);const clasp=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),mat(0xe2c276,.32,.65));clasp.position.set(0,.91,.13);g.add(clasp);const sword=new THREE.Group();sword.position.set(.34,.72,.12);const grip=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,.24,8),dark);grip.position.y=-.08;sword.add(grip);const guardBar=new THREE.Mesh(new THREE.BoxGeometry(.2,.045,.055),metal);guardBar.position.y=.045;sword.add(guardBar);const blade=new THREE.Mesh(new THREE.BoxGeometry(.075,.62,.035),metal);blade.position.y=.37;sword.add(blade);const edge=new THREE.Mesh(new THREE.ConeGeometry(.053,.16,4),metal);edge.position.y=.76;sword.add(edge);sword.rotation.z=-.62;g.add(sword);g.userData.sword=sword}if(type==="guard"){const shieldMat=mat(0x527f91,.3,.55),shield=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),shieldMat);shield.scale.set(.22,.34,.085);shield.position.set(-.36,.72,.14);shield.rotation.z=-.12;shield.castShadow=true;g.add(shield);const boss=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),metal);boss.position.set(-.36,.72,.225);g.add(boss);const rim=new THREE.Mesh(new THREE.TorusGeometry(.205,.018,6,20),mat(0xc0a76e,.35,.65));rim.scale.set(1,1.48,1);rim.position.set(-.36,.72,.2);g.add(rim)}if(type==="wolf"){const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.105,12,8),skin);muzzle.scale.set(1.25,.72,1.45);muzzle.position.set(0,1.02,.17);g.add(muzzle);for(const s of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.085,.23,5),dark);ear.position.set(s*.14,1.31,-.015);ear.rotation.z=s*.18;g.add(ear)}const tail=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.34,3,6),dark);tail.position.set(0,.55,-.31);tail.rotation.x=-.9;g.add(tail);for(const s of [-1,1]){const pauldron=new THREE.Mesh(new THREE.ConeGeometry(.105,.24,5),dark);pauldron.position.set(s*.28,.91,-.03);pauldron.rotation.z=s*.9;g.add(pauldron)}}if(type!=="scout"){const blade=new THREE.Mesh(new THREE.BoxGeometry(.055,.68,.1),metal);blade.position.set(.42,.83,.02);blade.rotation.z=-.35;blade.castShadow=true;g.add(blade);const guard=new THREE.Mesh(new THREE.BoxGeometry(.24,.06,.12),dark);guard.position.set(.4,.55,.02);g.add(guard)}else{const bow=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,6,16,Math.PI),mat(0xc79c5d));bow.position.set(.37,.78,0);bow.rotation.z=Math.PI/2;g.add(bow)}const ring=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.035,24),mat(ally?0x4da6c8:0xb65c50));ring.position.y=.03;g.add(ring);g.position.copy(pos(x,y));g.position.y=.11+heights[y][x]*.06;g.userData={...g.userData,kind:"unit"};scene.add(g);const u={type,team,x,y,hp,max:hp,atk,move,range,moved:false,acted:false,guarding:false,alive:true,group:g,ring};units.push(u);pickables.push(...g.children);g.children.forEach(o=>o.userData.unit=u);return u}
let selected,turn=1,morale=82,phase="ally",busy=false,over=false,commandUsed=false,activeAnimations=0;
function setup(){units.splice(0).forEach(u=>scene.remove(u.group));pickables.splice(0,pickables.length,...cellMeshes);makeUnit("hero","ally",1,3,24,7,3,1);makeUnit("guard","ally",1,4,19,5,2,1);makeUnit("scout","ally",2,2,15,6,4,2);makeUnit("wolf","enemy",7,2,14,4,2,1);makeUnit("wolf","enemy",7,4,14,4,2,1);makeUnit("brute","enemy",8,3,21,6,2,1);selected=units[0];turn=1;morale=82;phase="ally";busy=false;over=false;commandUsed=false;document.getElementById("log").innerHTML="";log("雷恩率領傭兵小隊抵達灰燼邊境。");log("擊退敵軍。利用高地優勢，保護傭兵士氣。");update()}
function log(s){const d=document.createElement("div");d.className="entry";d.textContent=s;document.getElementById("log").prepend(d)}
function distance(a,x,y){return Math.abs(a.x-x)+Math.abs(a.y-y)}
function at(x,y){return units.find(u=>u.alive&&u.x===x&&u.y===y)}
function renderRoster(){const host=document.getElementById("unitRoster");if(!host)return;host.replaceChildren();units.filter(u=>u.team==="ally").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="roster-unit"+(u===selected?" is-selected":"")+(u.alive?"":" is-down");b.disabled=!u.alive||phase!=="ally"||over||busy||activeAnimations>0;b.setAttribute("aria-pressed",String(u===selected));b.setAttribute("aria-label","選擇"+names[u.type]);const name=document.createElement("span");name.textContent=names[u.type];const state=document.createElement("small");state.textContent=!u.alive?"失去戰力":u.acted?"已行動":u.moved?"已移動":"待命";const hp=document.createElement("i");hp.textContent=u.hp+"/"+u.max;b.append(name,state,hp);b.addEventListener("click",()=>{if(!u.alive||phase!=="ally"||over||busy||activeAnimations>0)return;selected=u;update()});host.append(b)})}
function update(){document.getElementById("turn").textContent=String(turn).padStart(2,"0");document.getElementById("phase").textContent=phase==="ally"?"我方行動":"敵方行動";document.getElementById("name").textContent=names[selected.type];document.getElementById("role").textContent=selected.team==="ally"?(selected.type==="hero"?"傭兵隊長 / 劍士":selected.type==="guard"?"傭兵 / 盾衛":"傭兵 / 斥候"):"敵軍";document.getElementById("hp").textContent=selected.hp+" / "+selected.max;document.getElementById("hpbar").style.width=100*selected.hp/selected.max+"%";document.getElementById("skill").textContent=selected.type==="hero"?"堅定號令":selected.type==="guard"?"盾牆防禦":selected.type==="scout"?"遠程射擊":selected.type==="wolf"?"迅捷突襲":"重擊";document.getElementById("skillNote").textContent=selected.type==="hero"?"每場戰鬥一次，提升全隊士氣 18 點。":selected.type==="guard"?"採取防禦架勢，下次受到的傷害減半。":selected.type==="scout"?"可在 2 格距離外發動遠程攻擊。":selected.type==="wolf"?"快速接近目標並進行近身攻擊。":"攻擊力較高，移動速度較慢。";document.getElementById("atk").textContent=selected.atk;document.getElementById("move").textContent=selected.move;document.getElementById("unitStatus").textContent=selected.acted?"行動已使用":selected.moved?"已移動・可攻擊":"可移動・可攻擊";document.getElementById("morale").textContent=morale;document.getElementById("enemyCount").textContent=units.filter(u=>u.alive&&u.team==="enemy").length;document.getElementById("allyCount").textContent=units.filter(u=>u.alive&&u.team==="ally").length;document.getElementById("moraleBar").style.width=morale+"%";document.getElementById("moraleNote").textContent=morale<25?"士氣危急，部隊可能潰散。":morale<50?"隊伍動搖，承受壓力。":"隊伍保持穩定。";const locked=busy||activeAnimations>0;document.getElementById("end").disabled=over||phase!=="ally"||locked;document.getElementById("attack").disabled=over||phase!=="ally"||locked;document.getElementById("wait").disabled=over||phase!=="ally"||locked;document.getElementById("command").disabled=over||phase!=="ally"||locked||selected.type!=="hero"||selected.acted||commandUsed;document.getElementById("guard").disabled=over||phase!=="ally"||locked||selected.type!=="guard"||selected.acted;document.getElementById("reset").disabled=locked;document.getElementById("hint").textContent=over?"戰鬥結束。可重新開始。":phase==="ally"?"點選我方角色，再點藍色格移動或紅色格攻擊。":"敵方正在行動…";const result=document.getElementById("battleResult");if(result){const heroDown=!units.some(u=>u.type==="hero"&&u.alive);result.hidden=!over;document.getElementById("resultTitle").textContent=heroDown?"戰鬥失敗":"戰鬥勝利";document.getElementById("resultMessage").textContent=heroDown?"隊長倒下，傭兵小隊撤出戰場。英雄可於戰後復原。":"敵軍全數撤退，灰燼邊境暫時恢復平靜。"}renderRoster();drawHighlights()}
function movementCosts(unit){
  const costs=new Map([[unit.x+","+unit.y,0]]),queue=[{x:unit.x,y:unit.y,cost:0}];
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  while(queue.length){
    queue.sort((a,b)=>a.cost-b.cost);
    const cur=queue.shift();
    if(cur.cost!==costs.get(cur.x+","+cur.y))continue;
    for(const [dx,dy] of dirs){
      const x=cur.x+dx,y=cur.y+dy;
      if(x<0||x>=W||y<0||y>=H||((x!==unit.x||y!==unit.y)&&at(x,y)))continue;
      const step=1+Math.max(0,heights[y][x]-heights[cur.y][cur.x]);
      const cost=cur.cost+step,key=x+","+y;
      if(cost<=unit.move&&(!costs.has(key)||cost<costs.get(key))){
        costs.set(key,cost);queue.push({x,y,cost});
      }
    }
  }
  return costs;
}
function findPath(unit,x,y){
  const start=unit.x+","+unit.y,goal=x+","+y,costs=movementCosts(unit);
  if(!costs.has(goal)||goal===start)return [];
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]],prev=new Map(),queue=[{x:unit.x,y:unit.y,cost:0}],best=new Map([[start,0]]);
  while(queue.length){
    queue.sort((a,b)=>a.cost-b.cost);
    const cur=queue.shift(),key=cur.x+","+cur.y;
    if(key===goal)break;
    if(cur.cost!==best.get(key))continue;
    for(const [dx,dy] of dirs){
      const nx=cur.x+dx,ny=cur.y+dy,nkey=nx+","+ny;
      if(nx<0||nx>=W||ny<0||ny>=H||((nx!==unit.x||ny!==unit.y)&&at(nx,ny)))continue;
      const next=cur.cost+1+Math.max(0,heights[ny][nx]-heights[cur.y][cur.x]);
      if(next<=unit.move&&(!best.has(nkey)||next<best.get(nkey))){
        best.set(nkey,next);prev.set(nkey,key);queue.push({x:nx,y:ny,cost:next});
      }
    }
  }
  if(!prev.has(goal))return [];
  const path=[];let key=goal;
  while(key!==start){const [px,py]=key.split(",").map(Number);path.unshift({x:px,y:py});key=prev.get(key)}
  return path;
}
function drawHighlights(){cellMeshes.forEach(t=>{const {x,y}=t.userData,h=heights[y][x],enemy=at(x,y);let c=groundM[h].color.clone();if(phase==="ally"&&selected.alive){if(!selected.moved&&!selected.acted&&!enemy&&movementCosts(selected).has(x+","+y))c.lerp(new THREE.Color(0x3e9ec9),.42);if(enemy?.team==="enemy"&&!selected.acted&&distance(selected,x,y)<=selected.range)c.lerp(new THREE.Color(0xd85c52),.48)}t.material.color.copy(c)});units.forEach(u=>{u.ring.material.color.set(u===selected?0xffe39a:u.team==="ally"?0x4da6c8:0xb65c50)})}
function damage(a,t,raw=a.atk+(heights[a.y][a.x]>heights[t.y][t.x]?1:0),bonus=heights[a.y][a.x]>heights[t.y][t.x]?1:0){const d=t.guarding?Math.max(1,Math.ceil(raw*.5)):raw;t.hp=Math.max(0,t.hp-d);if(t.guarding){t.guarding=false;log(names[t.type]+"以防禦架勢承受攻擊，傷害減半。")}log(names[a.type]+"攻擊"+names[t.type]+"，造成 "+d+" 點傷害"+(bonus?"（高地優勢）":"")+"。");if(t.hp===0){t.alive=false;t.group.visible=false;log(names[t.type]+"失去戰力。");if(t.team==="ally"&&t.type!=="hero"){morale=Math.max(0,morale-22);log("傭兵倒下，部隊士氣下降。");if(morale===0){units.filter(u=>u.team==="ally"&&u.type!=="hero"&&u.alive).forEach(u=>{u.alive=false;u.group.visible=false;log(names[u.type]+"士氣崩潰，撤離戰場！")})}}if(t.type==="hero"){over=true;log("隊長倒下！戰鬥失敗。英雄可於戰後復原。")}if(!units.some(u=>u.alive&&u.team==="enemy")){over=true;log("敵軍全數撤退，戰鬥勝利！")}}update()}
function heroLungeOffset(t,distance){
  let progress=0;
  if(t<.18)progress=-.07*Math.sin(t/.18*Math.PI);
  else if(t<.5){const p=(t-.18)/.32;progress=p*p*(3-2*p)}
  else if(t<.76){const p=(t-.5)/.26;progress=1-p*p*(3-2*p)}
  return distance*progress;
}
function spawnLungeAfterimage(source,life=260){
  const savedMetadata=[];source.traverse(o=>{if(!o.userData)return;const removed={};for(const key of Object.keys(o.userData)){const value=o.userData[key];if(key==="unit"||value?.isObject3D){removed[key]=value;delete o.userData[key]}}if(Object.keys(removed).length)savedMetadata.push([o,removed])});let ghost;try{ghost=source.clone(true)}finally{savedMetadata.forEach(([o,removed])=>Object.assign(o.userData,removed))}const materials=[];
  ghost.traverse(o=>{
    if(!o.isMesh)return;
    const original=Array.isArray(o.material)?o.material:[o.material];
    const translucent=original.map(m=>{const next=new THREE.MeshBasicMaterial({color:0x55cfff,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide});materials.push(next);return next});
    o.material=Array.isArray(o.material)?translucent:translucent[0];
    o.castShadow=false;o.receiveShadow=false;
  });
  scene.add(ghost);
  const born=performance.now();
  function fade(now){
    const p=Math.min(1,(now-born)/life);
    materials.forEach(m=>m.opacity=.34*(1-p));
    if(p<1)requestAnimationFrame(fade);
    else{scene.remove(ghost);materials.forEach(m=>m.dispose())}
  }
  requestAnimationFrame(fade);
}
function spawnImpactSparks(target){
  const origin=target.group.position.clone();origin.y+=.95;
  const directions=[[-1,.2,-.4],[-.7,.8,.2],[-.25,-.1,.9],[.15,.65,-.8],[.55,.3,.7],[.85,-.2,-.3],[.25,.95,.15],[-.9,.45,.1]];
  const particles=directions.map((d,i)=>{
    const material=new THREE.MeshBasicMaterial({color:i%2?0x63cfff:0xe9fbff,transparent:true,opacity:1});
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(i%3===0?.055:.035,6,6),material);
    mesh.position.copy(origin);scene.add(mesh);
    return {mesh,material,velocity:new THREE.Vector3(d[0],d[1],d[2]).normalize().multiplyScalar(.55+(i%3)*.12)};
  });
  const born=performance.now();
  function animateSparks(now){
    const p=Math.min(1,(now-born)/260);
    particles.forEach(({mesh,material,velocity})=>{mesh.position.copy(origin).addScaledVector(velocity,p);mesh.position.y+=.12*Math.sin(p*Math.PI);material.opacity=1-p});
    if(p<1)requestAnimationFrame(animateSparks);
    else particles.forEach(({mesh,material})=>{scene.remove(mesh);mesh.geometry.dispose();material.dispose()});
  }
  requestAnimationFrame(animateSparks);
}
function playStrike(attacker,target,amount,onHit=()=>{},onComplete=()=>{}){
  activeAnimations++;update();
  const start=attacker.group.rotation.y;
  const sword=attacker.group.userData.sword,swordStart=sword?sword.rotation.z:0;
  const targetScale=target.group.scale.clone();
  const targetRotation=target.group.rotation.clone();
  const targetPosition=target.group.position.clone();
  const recoilDirection=new THREE.Vector3(targetPosition.x-attacker.group.position.x,0,targetPosition.z-attacker.group.position.z).normalize();
  const facing=Math.atan2(target.x-attacker.x,target.y-attacker.y);
  const arcMat=new THREE.MeshStandardMaterial({color:0x8edfff,emissive:0x2c9ed8,emissiveIntensity:2.8,transparent:true,opacity:.95});
  const arc=new THREE.Mesh(new THREE.TorusGeometry(.52,.045,8,28,Math.PI*1.3),arcMat);
  const mid=pos((attacker.x+target.x)/2,(attacker.y+target.y)/2);
  arc.position.set(mid.x,1.12+(heights[target.y][target.x]*.1),mid.z);
  arc.rotation.set(.15,Math.atan2(target.x-attacker.x,target.y-attacker.y),-.25);
  scene.add(arc);
  let projectile=null;
  if(attacker.type==="scout"){
    projectile=new THREE.Group();
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.58,8),mat(0xc99b58,.45,.25));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.2,8),mat(0xd9e2e4,.28,.7));
    tip.position.y=.38;
    projectile.add(shaft,tip);
    const from=attacker.group.position.clone();from.y+=.92;
    const to=target.group.position.clone();to.y+=.92;
    projectile.position.copy(from);
    projectile.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());
    projectile.userData={from,to};
    scene.add(projectile);
  }
  const flash=new THREE.PointLight(0x76d8ff,3,3);flash.position.copy(target.group.position);flash.position.y+=1;scene.add(flash);
  const canvas=document.createElement("canvas");canvas.width=256;canvas.height=128;
  const c=canvas.getContext("2d");c.font="bold 76px sans-serif";c.textAlign="center";c.lineWidth=9;c.strokeStyle="#10212b";c.strokeText("-"+amount,128,88);c.fillStyle="#fff0b5";c.fillText("-"+amount,128,88);
  const texture=new THREE.CanvasTexture(canvas),sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
  sprite.position.copy(target.group.position);sprite.position.y+=1.9;sprite.scale.set(1.15,.58,1);scene.add(sprite);
  const born=performance.now();let hitApplied=false;const afterimageFrames=[.27,.39,.51];
  sprite.material.opacity=0;flash.intensity=0;
  const startPosition=attacker.group.position.clone();
  const lungeDirection=new THREE.Vector3(target.group.position.x-startPosition.x,0,target.group.position.z-startPosition.z).normalize();
  const lungeDistance=attacker.type==="hero"?.48:0;
  function tick(now){
    const t=Math.min(1,(now-born)/620);
    const turn=Math.min(1,t*3.2);
    attacker.group.rotation.y=start+(facing-start)*turn+Math.sin(t*Math.PI)*.9;
    if(sword){const windup=t<.22?Math.sin(t/.22*Math.PI)*-.72:0;const slash=t>=.22&&t<=.68?Math.sin((t-.22)/.46*Math.PI)*1.85:0;sword.rotation.z=swordStart+windup+slash}
    const lungeOffset=heroLungeOffset(t,lungeDistance);
    attacker.group.position.copy(startPosition).addScaledVector(lungeDirection,lungeOffset);
    if(lungeDistance>0&&afterimageFrames.length&&t>=afterimageFrames[0]){afterimageFrames.shift();spawnLungeAfterimage(attacker.group)}
    arc.scale.setScalar(.62+t*.9);
    arc.rotation.z=-.25+(t<.68?-.9*Math.sin(Math.max(0,(t-.22)/.46)*Math.PI):0);
    arc.material.opacity=t<.22?0:Math.min(1,(t-.22)*6)*(1-t);
    if(projectile){const flight=Math.min(1,t*1.35);projectile.position.lerpVectors(projectile.userData.from,projectile.userData.to,flight);projectile.position.y+=Math.sin(flight*Math.PI)*.42}
    const impact=Math.max(0,1-Math.abs(t-.5)/.16);
    target.group.scale.set(targetScale.x*(1+impact*.16),targetScale.y*(1-impact*.11),targetScale.z*(1+impact*.16));
    const recoil=t>=.5&&t<.82?.12*Math.sin((t-.5)/.32*Math.PI):0;
    target.group.position.copy(targetPosition).addScaledVector(recoilDirection,recoil);
    target.group.rotation.z=targetRotation.z+(t>=.5&&t<.82?-.22*Math.sin((t-.5)/.32*Math.PI):0);
    target.group.rotation.x=targetRotation.x+(t>=.5&&t<.82?.08*Math.sin((t-.5)/.32*Math.PI):0);
    flash.intensity=t<.5?0:3*(1-t);
    sprite.position.y+=.006;
    sprite.material.opacity=t<.5?0:Math.min(1,(t-.5)*12)*(1-t);
    if(!hitApplied&&t>=.5){hitApplied=true;spawnImpactSparks(target);onHit()}
    if(t<1)requestAnimationFrame(tick);
    else{
      attacker.group.position.copy(startPosition);
      attacker.group.rotation.y=facing;
      if(sword)sword.rotation.z=swordStart;
      target.group.scale.copy(targetScale);
      target.group.rotation.copy(targetRotation);
      target.group.position.copy(targetPosition);
      scene.remove(arc,flash,sprite);
      if(projectile){scene.remove(projectile);projectile.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
      arc.geometry.dispose();arc.material.dispose();texture.dispose();sprite.material.dispose();
      activeAnimations=Math.max(0,activeAnimations-1);update();onComplete();
    }
  }
  requestAnimationFrame(tick);
}
function attack(a,t){if(!a||!t||over||phase!=="ally"||busy||activeAnimations>0||a.team!=="ally"||!a.alive||!t.alive||a.acted||t.team!=="enemy"||distance(a,t.x,t.y)>a.range)return false;const bonus=heights[a.y][a.x]>heights[t.y][t.x]?1:0;a.acted=true;playStrike(a,t,a.atk+bonus,()=>damage(a,t,a.atk+bonus,bonus));update();return true}
function animateAlongPath(u,path,done=()=>{}){
  if(!path.length){done();return}
  busy=true;update();
  let index=0,started=0,from=u.group.position.clone(),to;
  const next=()=>{const p=pos(path[index].x,path[index].y);to=new THREE.Vector3(p.x,.11+heights[path[index].y][path[index].x]*.06,p.z);started=0;requestAnimationFrame(travel)};
  function travel(now){
    if(!started)started=now;
    const t=Math.min(1,(now-started)/135),ease=t*t*(3-2*t);
    u.group.position.lerpVectors(from,to,ease);
    if(t<1){requestAnimationFrame(travel);return}
    u.x=path[index].x;u.y=path[index].y;index++;
    if(index>=path.length){busy=false;update();done();return}
    from=u.group.position.clone();next();
  }
  next();
}
function move(u,x,y){
  if(!u||over||phase!=="ally"||busy||activeAnimations>0||u.team!=="ally"||!u.alive||u!==selected||u.moved||u.acted||at(x,y))return false;
  const path=findPath(u,x,y);if(!path.length)return false;
  u.moved=true;
  animateAlongPath(u,path,()=>{log(names[u.type]+"沿安全路線移動至（"+(x+1)+", "+(y+1)+"）。");update()});
  return true;
}
let orbitPointer=null,lastPointer={x:0,y:0},orbitStart={x:0,y:0},orbitTheta=Math.atan2(camera.position.x,camera.position.z),orbitPhi=Math.acos(camera.position.y/ camera.position.length()),cameraRadius=camera.position.length();
const defaultCamera={theta:orbitTheta,phi:orbitPhi,radius:cameraRadius};
document.getElementById("cameraReset").onclick=()=>{orbitTheta=defaultCamera.theta;orbitPhi=defaultCamera.phi;cameraRadius=defaultCamera.radius;camera.position.set(cameraRadius*Math.sin(orbitPhi)*Math.sin(orbitTheta),cameraRadius*Math.cos(orbitPhi),cameraRadius*Math.sin(orbitPhi)*Math.cos(orbitTheta));camera.lookAt(0,0,0)};
renderer.domElement.addEventListener("contextmenu",e=>e.preventDefault());
renderer.domElement.addEventListener("pointerdown",e=>{
  if(e.button!==2&&e.pointerType!=="touch")return;
  orbitPointer=e.pointerId;lastPointer={x:e.clientX,y:e.clientY};orbitStart={x:e.clientX,y:e.clientY};
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener("pointermove",e=>{
  if(orbitPointer!==e.pointerId)return;
  orbitTheta-=(e.clientX-lastPointer.x)*.008;
  orbitPhi=Math.max(.35,Math.min(1.25,orbitPhi+(e.clientY-lastPointer.y)*.006));
  lastPointer={x:e.clientX,y:e.clientY};
  camera.position.set(cameraRadius*Math.sin(orbitPhi)*Math.sin(orbitTheta),cameraRadius*Math.cos(orbitPhi),cameraRadius*Math.sin(orbitPhi)*Math.cos(orbitTheta));
  camera.lookAt(0,0,0);
});
function pickAt(e){
  if(over||phase!=="ally"||busy||activeAnimations>0)return;
  const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;
  ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(pickables,true);if(!hits.length)return;
  let obj=hits[0].object,u=obj.userData.unit;
  if(u?.alive){if(u.team==="ally"){selected=u;update();return}if(attack(selected,u))return;log("目標超出攻擊距離。");return}
  let tile=obj;while(tile&&!tile.userData?.kind)tile=tile.parent;
  if(tile?.userData?.kind==="tile"){const {x,y}=tile.userData;if(!move(selected,x,y))log("該位置無法移動。")}
}
function stopOrbit(e){
  if(orbitPointer!==e.pointerId)return;
  const wasTap=e.type==="pointerup"&&e.pointerType==="touch"&&Math.hypot(e.clientX-orbitStart.x,e.clientY-orbitStart.y)<8;
  orbitPointer=null;
  if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);
  if(wasTap)pickAt(e);
}
renderer.domElement.addEventListener("pointerup",stopOrbit);
renderer.domElement.addEventListener("pointercancel",stopOrbit);
renderer.domElement.addEventListener("wheel",e=>{
  e.preventDefault();cameraRadius=Math.max(9,Math.min(23,cameraRadius+e.deltaY*.012));
  camera.position.set(cameraRadius*Math.sin(orbitPhi)*Math.sin(orbitTheta),cameraRadius*Math.cos(orbitPhi),cameraRadius*Math.sin(orbitPhi)*Math.cos(orbitTheta));
  camera.lookAt(0,0,0);
},{passive:false});
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")pickAt(e)});
document.getElementById("attack").onclick=()=>{const t=units.filter(u=>u.alive&&u.team==="enemy"&&distance(selected,u.x,u.y)<=selected.range).sort((a,b)=>distance(selected,a.x,a.y)-distance(selected,b.x,b.y))[0];if(!t)log("目前沒有可攻擊的敵人。");else attack(selected,t)};
document.getElementById("guard").onclick=()=>{
  if(over||phase!=="ally"||busy||selected.type!=="guard"||selected.acted)return;
  selected.guarding=true;selected.acted=true;selected.moved=true;
  log(names[selected.type]+"採取防禦架勢，下次受到的傷害減半。");
  update();
};
document.getElementById("command").onclick=()=>{
  if(over||phase!=="ally"||busy||selected.type!=="hero"||selected.acted||commandUsed)return;
  const before=morale;morale=Math.min(100,morale+18);commandUsed=true;
  selected.acted=true;selected.moved=true;
  log("雷恩發動「堅定號令」，部隊士氣 "+before+" → "+morale+"。");
  update();
};
document.getElementById("wait").onclick=()=>{if(selected.acted)return;selected.moved=true;selected.acted=true;log(names[selected.type]+"選擇待命。");update()};
function routeCostToAdjacent(unit,target){
  const start=unit.x+","+unit.y,distances=new Map([[start,0]]),queue=[{x:unit.x,y:unit.y,cost:0}],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  let best=Infinity;
  while(queue.length){
    queue.sort((a,b)=>a.cost-b.cost);
    const cur=queue.shift(),key=cur.x+","+cur.y;
    if(cur.cost!==distances.get(key)||cur.cost>=best)continue;
    if(distance({x:cur.x,y:cur.y},target.x,target.y)===1){best=cur.cost;continue}
    for(const [dx,dy] of dirs){
      const x=cur.x+dx,y=cur.y+dy,nextKey=x+","+y;
      if(x<0||x>=W||y<0||y>=H)continue;
      const occupant=at(x,y);
      if(occupant&&occupant!==unit)continue;
      const step=1+Math.max(0,heights[y][x]-heights[cur.y][cur.x]),cost=cur.cost+step;
      if(cost<(distances.get(nextKey)??Infinity)){distances.set(nextKey,cost);queue.push({x,y,cost})}
    }
  }
  return best;
}
function enemyTurn(){
  if(over||busy)return;
  busy=true;phase="enemy";update();
  const enemies=units.filter(u=>u.alive&&u.team==="enemy");let i=0;
  function finish(){
    if(over){busy=false;update();return}
    turn++;units.filter(u=>u.alive&&u.team==="ally").forEach(u=>{u.moved=false;u.acted=false;u.guarding=false});
    phase="ally";busy=false;log("第 "+turn+" 回合開始。我方行動。");update();
  }
  function step(){
    if(over||i>=enemies.length){finish();return}
    const e=enemies[i++];
    const targets=units.filter(u=>u.alive&&u.team==="ally").map(u=>({unit:u,route:routeCostToAdjacent(e,u),distance:distance(e,u.x,u.y)})).sort((a,b)=>a.route-b.route||a.unit.hp-b.unit.hp||a.distance-b.distance).map(x=>x.unit);
    if(!targets.length){over=true;busy=false;update();return}
    const target=targets[0];
    if(!Number.isFinite(routeCostToAdjacent(e,target))){log(names[e.type]+"找不到可通行的接敵路線。");setTimeout(step,250);return}
    if(distance(e,target.x,target.y)<=e.range){
      const elevationBonus=heights[e.y][e.x]>heights[target.y][target.x]?1:0;
      playStrike(e,target,e.atk+elevationBonus,()=>damage(e,target,e.atk+elevationBonus,elevationBonus),()=>setTimeout(step,160));return;
    }
    const reachable=movementCosts(e);let best=null;
    for(const [key,cost] of reachable){
      const [x,y]=key.split(",").map(Number);
      if(x===e.x&&y===e.y)continue;
      const d=distance({x,y},target.x,target.y);
      const elevation=heights[y][x];
      if(!best||d<best.d||(d===best.d&&elevation>best.elevation)||(d===best.d&&elevation===best.elevation&&cost<best.cost))
        best={x,y,d,elevation,cost};
    }
    if(!best){setTimeout(step,250);return}
    const path=findPath(e,best.x,best.y);
    if(!path.length){setTimeout(step,250);return}
    animateAlongPath(e,path,()=>{
      log(names[e.type]+"沿地形路線接近"+names[target.type]+"。");
      if(target.alive&&distance(e,target.x,target.y)<=e.range){
        const elevationBonus=heights[e.y][e.x]>heights[target.y][target.x]?1:0;
        playStrike(e,target,e.atk+elevationBonus,()=>damage(e,target,e.atk+elevationBonus,elevationBonus),()=>setTimeout(step,160));
      }else setTimeout(step,250);
    });
  }
  setTimeout(step,300);
}
document.getElementById("end").onclick=enemyTurn;document.getElementById("reset").onclick=setup;document.getElementById("resultRestart").onclick=setup;
function resize(){const w=root.clientWidth,h=root.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}window.addEventListener("resize",resize);resize();setup();

if(new URLSearchParams(location.search).has("test")){
  window.__ASTRA_TEST__={
    prepareHeroStrike(){const hero=units.find(u=>u.type==="hero"),target=units.find(u=>u.team==="enemy"&&u.type==="wolf");hero.x=6;hero.y=2;hero.group.position.copy(pos(hero.x,hero.y));hero.group.position.y=.11+heights[hero.y][hero.x]*.06;selected=hero;update();return {hp:target.hp,distance:distance(hero,target.x,target.y),range:hero.range,x:hero.group.position.x,y:hero.group.position.y,z:hero.group.position.z}},
    strike(){const hero=units.find(u=>u.type==="hero"),target=units.find(u=>u.team==="enemy"&&u.type==="wolf");return attack(hero,target)},
    state(){const hero=units.find(u=>u.type==="hero"),target=units.find(u=>u.team==="enemy"&&u.type==="wolf");return {heroHp:hero.hp,targetHp:target.hp,heroPosition:{x:hero.group.position.x,y:hero.group.position.y,z:hero.group.position.z},acted:hero.acted,swordPresent:!!hero.group.userData.sword,activeAnimations}}
  };
}
function animate(){requestAnimationFrame(animate);renderer.render(scene,camera)}animate();