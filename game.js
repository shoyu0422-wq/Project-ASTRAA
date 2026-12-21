(() => {
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const W = 9, H = 7, TW = 86, TH = 72, OX = 62, OY = 62;
  const terrain = [
    [0,0,0,1,1,1,0,0,0],[0,0,1,1,2,1,1,0,0],[0,1,1,2,2,2,1,1,0],
    [0,1,1,1,2,1,1,1,0],[0,0,1,1,1,1,1,0,0],[0,0,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,0]
  ];
  const names = {hero:"隊長・雷恩",guard:"盾衛・布蘭",scout:"斥候・米菈",enemy:"灰狼傭兵",brute:"重裝打手"};
  let units, selected, turn, morale, phase, gameOver, mode;
  const $ = id => document.getElementById(id);
  function reset(){
    units = [
      {id:1,type:"hero",team:"ally",x:1,y:3,hp:24,max:24,atk:7,move:3,range:1,alive:true,moved:false,acted:false},
      {id:2,type:"guard",team:"ally",x:1,y:4,hp:19,max:19,atk:5,move:2,range:1,alive:true},
      {id:3,type:"scout",team:"ally",x:2,y:2,hp:15,max:15,atk:6,move:4,range:2,alive:true,moved:false,acted:false},
      {id:4,type:"enemy",team:"enemy",x:7,y:2,hp:14,max:14,atk:4,move:2,range:1,alive:true},
      {id:5,type:"enemy",team:"enemy",x:7,y:4,hp:14,max:14,atk:4,move:2,range:1,alive:true},
      {id:6,type:"brute",team:"enemy",x:8,y:3,hp:21,max:21,atk:6,move:2,range:1,alive:true}
    ];
    selected=1;turn=1;morale=82;phase="ally";gameOver=false;mode="move";$("log").innerHTML="";log("雷恩率領傭兵小隊抵達灰燼邊境。");log("目標：擊退敵方部隊。善用高地取得戰術優勢。");render();
  }
  function log(s){const d=document.createElement("div");d.className="log-entry";d.textContent=s;$("log").prepend(d)}
  const unitAt=(x,y)=>units.find(u=>u.alive&&u.x===x&&u.y===y);
  const dist=(a,x,y)=>Math.abs(a.x-x)+Math.abs(a.y-y);
  function heightAt(x,y){return terrain[y][x]}
  function render(){draw();updatePanel();$("turn").textContent=String(turn).padStart(2,"0");$("phase").textContent=phase==="ally"?"我方行動":"敵方行動";$("end-turn").disabled=gameOver||phase!=="ally";$("attack").disabled=gameOver||phase!=="ally";$("wait").disabled=gameOver||phase!=="ally"}
  function draw(){
    ctx.clearRect(0,0,900,650);
    const bg=ctx.createLinearGradient(0,0,900,650);bg.addColorStop(0,"#24383a");bg.addColorStop(1,"#142329");ctx.fillStyle=bg;ctx.fillRect(0,0,900,650);
    ctx.save();ctx.strokeStyle="#d4c69a12";for(let i=0;i<18;i++){ctx.beginPath();ctx.moveTo(i*62-80,0);ctx.lineTo(i*62+170,650);ctx.stroke()}ctx.restore();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const h=heightAt(x,y),px=OX+x*TW,py=OY+y*TH-h*9;
      const colors=["#53685b","#647b65","#8a8060"];ctx.fillStyle=colors[h];ctx.strokeStyle="#182a2c";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(px+4,py+4);ctx.lineTo(px+TW-4,py+4);ctx.lineTo(px+TW-4,py+TH-4);ctx.lineTo(px+4,py+TH-4);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="#ffffff12";ctx.fillRect(px+7,py+7,TW-14,2);
      if(h===2){ctx.fillStyle="#d7c28a";ctx.fillRect(px+TW-15,py+12,3,TH-24);ctx.fillRect(px+12,py+TH-15,TW-24,2)}
      if(h===1){ctx.fillStyle="#233d35";ctx.beginPath();ctx.arc(px+TW/2,py+TH/2,5,0,Math.PI*2);ctx.fill()}
    }
    const s=units.find(u=>u.id===selected&&u.alive);
    if(s&&phase==="ally"&&!gameOver){for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!s.moved&&!unitAt(x,y)&&dist(s,x,y)<=s.move){ctx.fillStyle="rgba(83,183,220,.22)";ctx.fillRect(OX+x*TW+5,OY+y*TH-heightAt(x,y)*9+5,TW-10,TH-10)}const target=unitAt(x,y);if(target&&target.team==="enemy"&&!s.acted&&dist(s,x,y)<=s.range){ctx.fillStyle="rgba(220,93,83,.24)";ctx.fillRect(OX+x*TW+5,OY+y*TH-heightAt(x,y)*9+5,TW-10,TH-10)}}}
    for(const u of units){if(!u.alive)continue;const x=OX+u.x*TW+TW/2,y=OY+u.y*TH-heightAt(u.x,u.y)*9+TH/2;
      ctx.save();ctx.shadowColor="#0009";ctx.shadowBlur=10;ctx.fillStyle=u.team==="ally"?(u.type==="hero"?"#d9b56a":"#6ea9bd"):(u.type==="brute"?"#9b5d55":"#b66b60");
      ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=u.id===selected?4:2;ctx.strokeStyle=u.id===selected?"#fff0bf":"#152126";ctx.stroke();
      ctx.fillStyle="#172127";ctx.font="bold 17px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(u.type==="hero"?"⚔":u.type==="guard"?"盾":u.type==="scout"?"弓":u.type==="brute"?"重":"狼",x,y+1);
      ctx.fillStyle="#10191d";ctx.fillRect(x-23,y+27,46,6);ctx.fillStyle=u.team==="ally"?"#83bd8d":"#d47b68";ctx.fillRect(x-23,y+27,46*(u.hp/u.max),6);
      ctx.fillStyle="#e8ece8";ctx.font="11px sans-serif";ctx.fillText(names[u.type],x,y-34);ctx.restore();
    }
    ctx.fillStyle="#e5d7b0";ctx.font="12px Rajdhani,sans-serif";ctx.textAlign="left";ctx.fillText("HIGH GROUND  +1 DAMAGE",OX+3,30);
  }
  function updatePanel(){const u=units.find(v=>v.id===selected&&v.alive)||units.find(v=>v.type==="hero");$("unit-name").textContent=u?names[u.type]:"無可選單位";$("unit-role").textContent=u?({hero:"傭兵隊長 / 劍士",guard:"傭兵 / 盾衛",scout:"傭兵 / 斥候",enemy:"敵軍 / 刀兵",brute:"敵軍 / 重裝兵"}[u.type]):"";$("hp").textContent=u?`${u.hp} / ${u.max}`:"-";$("hp-bar").style.width=u?`${100*u.hp/u.max}%`:"0%";$("atk").textContent=u?u.atk:"-";$("move").textContent=u?u.move:"-";$("morale-value").textContent=morale;$("morale-bar").style.width=morale+"%";$("morale-note").textContent=morale<25?"士氣崩潰！傭兵可能潰散。":morale<50?"隊伍動搖，承受壓力。":"隊伍保持穩定。"}
  function damage(attacker,target){const bonus=heightAt(attacker.x,attacker.y)>heightAt(target.x,target.y)?1:0;const amount=attacker.atk+bonus;target.hp=Math.max(0,target.hp-amount);log(`${names[attacker.type]}攻擊${names[target.type]}，造成 ${amount} 點傷害${bonus?"（高地優勢）":""}。`);if(target.hp===0){target.alive=false;log(`${names[target.type]}失去戰力。`);if(target.team==="ally"&&target.type!=="hero"){morale=Math.max(0,morale-22);log("傭兵倒下，部隊士氣下降。");if(morale===0){for(const merc of units.filter(v=>v.team==="ally"&&v.type!=="hero"&&v.alive)){merc.alive=false;log(`${names[merc.type]}士氣崩潰，撤離戰場！`)}if(!units.some(v=>v.team==="ally"&&v.type==="hero"&&v.alive)){gameOver=true}}}if(target.type==="hero"){gameOver=true;log("隊長倒下！本場戰鬥失敗。英雄可於戰後復原。")}if(!units.some(u=>u.alive&&u.team==="enemy")){gameOver=true;log("敵軍全數撤退，戰鬥勝利！")}}}
  function attackSelected(target){const a=units.find(u=>u.id===selected&&u.alive);if(!a||a.acted||!target||target.team!=="enemy"||dist(a,target.x,target.y)>a.range)return false;damage(a,target);a.acted=true;render();return true}
  function clickBoard(e){if(gameOver||phase!=="ally")return;const r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*canvas.width/r.width-OX)/TW),y=Math.floor(((e.clientY-r.top)*canvas.height/r.height-OY)/TH);if(x<0||x>=W||y<0||y>=H)return;const hit=unitAt(x,y),s=units.find(u=>u.id===selected&&u.alive);if(hit&&hit.team==="ally"){selected=hit.id;render();return}if(hit&&hit.team==="enemy"){if(s&&attackSelected(hit))return;log("目標超出攻擊距離。");return}if(s&&!s.moved&&!s.acted&&dist(s,x,y)<=s.move){s.x=x;s.y=y;s.moved=true;log(`${names[s.type]}移動至（${x+1}, ${y+1}）。`);render()}else log("該位置超出移動範圍。")}
  function enemyTurn(){if(gameOver)return;phase="enemy";render();setTimeout(()=>{for(const e of units.filter(u=>u.alive&&u.team==="enemy")){if(gameOver)break;const allies=units.filter(u=>u.alive&&u.team==="ally");if(!allies.length)break;allies.sort((a,b)=>dist(e,a.x,a.y)-dist(e,b.x,b.y));const t=allies[0];if(dist(e,t.x,t.y)<=e.range){damage(e,t);continue}let best={x:e.x,y:e.y,d:dist(e,t.x,e.y)};for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){if(unitAt(xx,yy))continue;const d=dist({x:xx,y:yy},t.x,t.y);if(dist(e,xx,yy)<=e.move&&d<best.d){best={x:xx,y:yy,d}}}e.x=best.x;e.y=best.y;if(dist(e,t.x,t.y)<=e.range){damage(e,t)}}turn++;for(const ally of units.filter(v=>v.team==="ally"&&v.alive)){ally.moved=false;ally.acted=false}phase="ally";if(!gameOver)log(`第 ${turn} 回合開始。我方行動。`);render()},450)}
  $("board").addEventListener("click",clickBoard);$("attack").addEventListener("click",()=>{const a=units.find(u=>u.id===selected&&u.alive);if(!a)return;if(a.acted){log("此單位已完成攻擊。");return}const t=units.filter(u=>u.alive&&u.team==="enemy"&&dist(a,u.x,u.y)<=a.range).sort((x,y)=>dist(a,x.x,x.y)-dist(a,y.x,y.y))[0];if(!t)log("目前沒有可攻擊的敵人。");else attackSelected(t)});
  $("wait").addEventListener("click",()=>{const u=units.find(v=>v.id===selected&&v.alive);if(!u||u.acted)return;u.moved=true;u.acted=true;log(`${names[u.type]}選擇待命，結束本回合行動。`);render()});$("end-turn").addEventListener("click",enemyTurn);$("reset").addEventListener("click",reset);reset();
})();