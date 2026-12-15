(function(){
const el=document.getElementById('stage');if(!el||!window.THREE)return;
const hud=document.getElementById('hud'),act=document.getElementById('actions');
const R=new THREE.WebGLRenderer({canvas:el,antialias:true,alpha:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(50,1,.1,100);
C.position.set(0,6,9);C.lookAt(0,0,0);S.add(new THREE.HemisphereLight(0xffffff,0x223344,1.1));
const col=new THREE.Color().setHSL(+el.dataset.hue/360,.7,.45);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshStandardMaterial({color:col}));floor.rotation.x=-Math.PI/2;S.add(floor);
const ball=new THREE.Mesh(new THREE.SphereGeometry(.55,32,32),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2}));ball.position.y=.6;S.add(ball);
function size(){const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h,false);R.setPixelRatio(Math.min(devicePixelRatio,2));C.aspect=w/h;C.updateProjectionMatrix()}
addEventListener('resize',size);size();
let target=new THREE.Vector3(0,.6,0),role=null,score=0,timer=null,left=0;
const ray=new THREE.Raycaster();
el.addEventListener('pointerdown',function(e){
  if(role!=='player'||left<=0)return;
  const r=el.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),C);
  if(ray.intersectObject(ball).length){score++;hop();hud.textContent='Player: '+score+' scored | '+left+'s left';}
});
function hop(){target.set((Math.random()-.5)*11,.6,(Math.random()-.5)*6)}
function btn(t,f){const b=document.createElement('button');b.className='cta';b.textContent=t;b.onclick=f;act.appendChild(b)}
function stop(){clearInterval(timer);act.innerHTML=''}
function start(r){
  stop();role=r;score=0;
  if(r==='player'){left=30;hud.textContent='Player: tap the ball as it moves! 30s';
    timer=setInterval(()=>{left--;if(left%2===0)hop();hud.textContent='Player: '+score+' scored | '+left+'s left';
      if(left<=0){stop();hud.textContent='Full time! You scored '+score+'. Pick a role to go again.'}},1000);}
  if(r==='manager'){let w=0,l=0,n=0;const opts=['Attack','Balanced','Defend'];hud.textContent='Manager: pick a tactic each round (5 rounds). Attack beats Balanced, Balanced beats Defend, Defend beats Attack.';
    opts.forEach((o,i)=>btn(o,()=>{const c=Math.floor(Math.random()*3);n++;
      if(i===c){hud.textContent='Round '+n+': draw, they played '+opts[c]}
      else if((i-c+3)%3===1){w++;hud.textContent='Round '+n+': you win vs '+opts[c]}
      else{l++;hud.textContent='Round '+n+': you lose vs '+opts[c]}
      target.set((i-1)*4,.6,0);
      if(n===5){stop();hud.textContent='Season over: '+w+' wins, '+l+' losses. '+(w>l?'Great management!':'Back to the whiteboard.')}}));}
  if(r==='referee'){let ok=0,n=0,cur=null;const calls=['Foul','Fair play','Offside'];
    function next(){n++;if(n>8){stop();hud.textContent='Match over: '+ok+'/8 correct calls.';return}
      cur=Math.floor(Math.random()*3);hud.textContent='Referee, call '+n+'/8: the play looks like “'+calls[cur]+'”… what is your call?';hop();}
    hud.textContent='Referee: judge each play.';calls.forEach((c,i)=>btn(c,()=>{if(cur===null)return;if(i===cur)ok++;cur=null;setTimeout(next,500)}));next();}
}
document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>start(b.dataset.role));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(){ball.position.lerp(target,still?1:.08);ball.rotation.y+=.02;R.render(S,C);requestAnimationFrame(loop)})();
})();
