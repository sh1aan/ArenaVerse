(function(){
const intro=document.getElementById('intro'); if(!intro)return;
const nm=document.getElementById('nm'),hello=document.getElementById('hello'),greet=document.getElementById('greet');
let saved='';try{saved=localStorage.getItem('av_name')||''}catch(e){}
const h=new Date().getHours(),tod=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
function welcome(n){hello.textContent=n?tod+', '+n+'! Pick a sport':'Pick a sport'}
if(saved){nm.value=saved;greet.textContent=tod+', '+saved+'!';}
document.getElementById('enter').onclick=function(){
  const n=nm.value.trim();try{localStorage.setItem('av_name',n)}catch(e){}
  welcome(n);intro.classList.add('out');setTimeout(()=>intro.remove(),1000);};
welcome(saved);
if(!window.THREE||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const c=document.createElement('canvas');c.id='bgc';document.body.appendChild(c);
const R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,.1,100);
C.position.z=6;S.add(new THREE.HemisphereLight(0xffffff,0x334466,1.2));
const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.05,metalness:.1}));
S.add(m);
function size(){R.setSize(innerWidth,innerHeight,false);R.setPixelRatio(Math.min(devicePixelRatio,2));C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
addEventListener('resize',size);size();
(function loop(){m.rotation.x+=.004;m.rotation.y+=.006;C.position.z+=(4.5-C.position.z)*.02;R.render(S,C);requestAnimationFrame(loop)})();
})();
