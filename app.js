import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#stage');
const message = document.querySelector('#message');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db2c8);
const camera = new THREE.PerspectiveCamera(35, 9/16, 0.1, 100);
camera.position.set(0, 3.2, 10.8);
camera.lookAt(0, 1.7, 0);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x566174,2.0));
const key = new THREE.DirectionalLight(0xffffff,2.2);
key.position.set(-4,8,6); key.castShadow=true; scene.add(key);

const mat = (color, roughness=0.8) => new THREE.MeshStandardMaterial({color,roughness});
function box(w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
box(8,0.2,7,0x8a796c,0,0,0);
box(8,5,0.2,0xd7d2c7,0,2.5,-3.5);
box(0.2,5,7,0xb8c4d1,-4,2.5,0);
box(0.2,5,7,0xb8c4d1,4,2.5,0);
box(2.6,0.16,1.2,0x8a5b3d,0,1.65,-0.1);
for(const x of [-1.05,1.05]) for(const z of [-0.48,0.48]) box(0.12,1.65,0.12,0x65452f,x,0.82,z);
box(0.45,0.08,0.75,0x1b2432,0.15,1.78,-0.08);
box(0.39,0.025,0.67,0x78b8d8,0.15,1.83,-0.08);

function character(x,color,shirtColor){
 const group=new THREE.Group();group.position.set(x,0,0);scene.add(group);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.42,0.72,5,10),mat(shirtColor));body.position.y=1.45;body.castShadow=true;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.43,24,18),mat(color));head.position.y=2.45;head.castShadow=true;group.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(0.44,20,12,0,Math.PI*2,0,Math.PI*0.48),mat(0x29232a));hair.position.set(0,2.62,0);group.add(hair);
 const eyeMat=mat(0x171717);
 for(const ex of [-0.15,0.15]){const eye=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),eyeMat);eye.position.set(ex,2.48,0.39);group.add(eye);}
 const legs=[];
 for(const lx of [-0.19,0.19]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.55,4,8),mat(0x30394b));leg.position.set(lx,0.48,0);leg.castShadow=true;group.add(leg);legs.push(leg);}
 return {group,body,head,legs};
}
const roy=character(-1.45,0xe7b98e,0x397d83);
const raka=character(1.45,0xd99e72,0xc87543);
const clock=new THREE.Clock();let playing=false,elapsed=0,panic=0.6,speed=1,zoom=1;
function frame(){
 requestAnimationFrame(frame);
 const dt=Math.min(clock.getDelta(),0.05);
 if(playing) elapsed+=dt*speed;
 const t=elapsed;
 raka.group.position.y=playing?Math.abs(Math.sin(t*8))*panic*0.22:0;
 raka.group.rotation.z=playing?Math.sin(t*8)*panic*0.12:0;
 raka.head.rotation.z=playing?Math.sin(t*11)*panic*0.1:0;
 roy.group.rotation.y=playing?Math.sin(t*1.2)*0.08:0;
 camera.position.z=10.8/zoom;camera.lookAt(0,1.7,0);
 renderer.render(scene,camera);
}
frame();
document.querySelector('#playBtn').onclick=()=>{playing=!playing;document.querySelector('#playBtn').textContent=playing?'Ⅱ Jeda':'▶ Putar';message.textContent=playing?'Animasi contoh sedang berjalan.':'Animasi dijeda.';};
document.querySelector('#resetBtn').onclick=()=>{elapsed=0;playing=false;document.querySelector('#playBtn').textContent='▶ Putar';message.textContent='Adegan diulang.';};
document.querySelector('#zoom').oninput=e=>{zoom=Number(e.target.value);document.querySelector('#zoomValue').textContent=zoom.toFixed(2)+'×';};
document.querySelector('#panic').oninput=e=>{panic=Number(e.target.value)/100;document.querySelector('#panicValue').textContent=e.target.value+'%';};
document.querySelector('#speed').oninput=e=>{speed=Number(e.target.value);document.querySelector('#speedValue').textContent=speed.toFixed(1)+'×';};
document.querySelector('#recordBtn').onclick=()=>{
 if(!HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder){message.textContent='Browser ini belum mendukung perekaman canvas.';return;}
 const stream=renderer.domElement.captureStream(30);
 let mime='video/webm;codecs=vp9';if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
 const chunks=[];let recorder;
 try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(e){message.textContent='Perekaman tidak tersedia: '+e.message;return;}
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
 recorder.onstop=()=>{const blob=new Blob(chunks,{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='roy-raka-preview.webm';a.click();URL.revokeObjectURL(url);message.textContent='Rekaman selesai dan diunduh.';};
 recorder.start();message.textContent='Merekam selama 10 detik...';const wasPlaying=playing;playing=true;
 setTimeout(()=>{recorder.stop();playing=wasPlaying;},10000);
};
window.addEventListener('resize',()=>{renderer.setSize(mount.clientWidth,mount.clientHeight,false);});
