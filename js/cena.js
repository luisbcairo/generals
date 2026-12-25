// ---------- cena 3D ----------
const rnd=((s)=>()=>(s=(s*16807)%2147483647)/2147483647)(1234);
let ren;
try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(err){$('capa').innerHTML='<div><p>Não foi possível iniciar os gráficos 3D. Verifique se o WebGL está ativado no navegador.</p></div>';throw err}
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const cena=new THREE.Scene();cena.background=new THREE.Color('#0c0e0a');
const camera=new THREE.PerspectiveCamera(36,1,20,6000);
cena.add(new THREE.HemisphereLight(0xcfe0ff,0x5a4a30,.72));
const sol=new THREE.DirectionalLight(0xffe6b8,.85);sol.castShadow=true;
sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;
Object.assign(sol.shadow.camera,{left:-750,right:750,top:750,bottom:-750,near:100,far:2400});
cena.add(sol,sol.target);
// névoa de guerra aplicada a todos os materiais
const fogData=new Uint8Array(N*N*4);
const fogTex=new THREE.DataTexture(fogData,N,N,THREE.RGBAFormat);fogTex.magFilter=fogTex.minFilter=THREE.LinearFilter;
function comNevoa(m){m.onBeforeCompile=s=>{s.uniforms.nevoa={value:fogTex};
 s.vertexShader='varying vec2 vN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 pn=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 pn=instanceMatrix*pn;
 #endif
 vN=(modelMatrix*pn).xz/${W}.0;`);
 s.fragmentShader='uniform sampler2D nevoa;varying vec2 vN;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb*=texture2D(nevoa,vN).r;');};return m}
const MT={};
function mat(c,brilho=8){const k=c+brilho;return MT[k]||(MT[k]=comNevoa(new THREE.MeshPhongMaterial({color:c,shininess:brilho,specular:brilho>20?0x555555:0x111111})))}
const GE={};
const gBox=(a,b,c)=>GE[`b${a},${b},${c}`]||(GE[`b${a},${b},${c}`]=new THREE.BoxGeometry(a,b,c));
const gCil=(a,b,h,n=14)=>GE[`c${a},${b},${h},${n}`]||(GE[`c${a},${b},${h},${n}`]=new THREE.CylinderGeometry(a,b,h,n));
const gEsf=r=>GE['e'+r]||(GE['e'+r]=new THREE.SphereGeometry(r,14,10));
function peca(pai,geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pai.add(o);return o}
const caixa3=(p,a,b,c,m,x,y,z)=>peca(p,gBox(a,b,c),m,x,y,z);
const cil=(p,a,b,h,m,x,y,z,n)=>peca(p,gCil(a,b,h,n),m,x,y,z);
// ----- terreno -----
function ruido(n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
 for(let i=0;i<n*n;i++){const v=rnd()*255;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);return c}
const chao=document.createElement('canvas');chao.width=chao.height=2048;const cg=chao.getContext('2d');
const chaoTex=new THREE.CanvasTexture(chao);chaoTex.anisotropy=4;
function mancha(x,y,r,cor,a){const gr=cg.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${cor},${a})`);gr.addColorStop(1,`rgba(${cor},0)`);cg.fillStyle=gr;cg.fillRect(x-r,y-r,r*2,r*2)}
function pintaRio(){
 // trechos contínuos de água ao longo da diagonal, com margens suaves
 const trechos=[];let ini=null;
 for(let i=0;i<=N;i++){const a=i<N&&agua(i,i);if(a&&ini===null)ini=i;if(!a&&ini!==null){trechos.push([ini,i]);ini=null}}
 cg.lineCap='round';
 for(const [larg,cor] of [[150,'rgba(120,104,70,.55)'],[126,'#76694a'],[112,'#3d6a70'],[84,'#2c5767'],[40,'#244b5e']]){
  cg.strokeStyle=cor;cg.lineWidth=larg;
  for(const [a,b] of trechos){cg.beginPath();const p=(a+.9)*T,q=(b-.3)*T;cg.moveTo(p,p);for(let v=p;v<=q;v+=24)cg.lineTo(v+Math.sin(v/47)*9,v-Math.sin(v/47)*9);cg.stroke()}}
 cg.strokeStyle='rgba(190,230,235,.28)';cg.lineWidth=1.5;
 for(const [a,b] of trechos)for(let i=0;i<(b-a)*7;i++){const v=(a+.8+rnd()*(b-a-1))*T,d=rnd()*70-35,x=v+d*.7,y=v-d*.7,n=5+rnd()*12;cg.beginPath();cg.moveTo(x,y);cg.lineTo(x+n,y+n);cg.stroke()}
}
function pintaChao(){
 cg.fillStyle='#6d6b45';cg.fillRect(0,0,W,W);
 for(let i=0;i<900;i++)mancha(rnd()*W,rnd()*W,30+rnd()*150,['88,104,52','146,122,80','70,82,42','160,142,96','112,92,62'][i%5],.25+rnd()*.35);
 cg.globalCompositeOperation='overlay';
 for(const [n,a] of [[64,.14],[256,.16],[1024,.18]]){cg.globalAlpha=a;cg.drawImage(ruido(n),0,0,W,W)}
 cg.globalAlpha=1;cg.globalCompositeOperation='source-over';
 for(let i=0;i<9000;i++){const x=rnd()*W,y=rnd()*W;cg.strokeStyle=rnd()<.5?'rgba(55,70,28,.55)':'rgba(170,162,100,.45)';cg.beginPath();cg.moveTo(x,y);cg.lineTo(x+rnd()*5-2.5,y-2-rnd()*5);cg.stroke()}
 // estrada de terra entre as bases
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(mapa===1&&Math.abs(x-y)<=3&&!aberto(x,y))mancha((x+.5)*T,(y+.5)*T,40,'150,135,95',.6);
 for(let i=0;i<=420;i++){const f=i/420,x=(7+51*f)*T+Math.sin(f*11)*70,y=(56-48*f)*T+Math.cos(f*9)*60;mancha(x,y,34,'150,124,86',.3)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  if(mapa===3&&bloqueado(x,y)&&mapaProprio[y*N+x]===2){cg.fillStyle='#2c5767';cg.fillRect(x*T-1,y*T-1,T+2,T+2)}else if(mapa!==1&&bloqueado(x,y))mancha((x+.5)*T,(y+.5)*T,52,'92,82,68',.75)}
 if(mapa===1)pintaRio();
 chaoTex.needsUpdate=true;
}
const terreno=new THREE.Mesh(new THREE.PlaneGeometry(W,W),comNevoa(new THREE.MeshPhongMaterial({map:chaoTex,shininess:2,specular:0x080808})));
terreno.rotation.x=-Math.PI/2;terreno.position.set(W/2,0,W/2);terreno.receiveShadow=true;cena.add(terreno);
let cenario=[];
function instancias(geo,m,lista){const im=new THREE.InstancedMesh(geo,m,lista.length),o=new THREE.Object3D();
 lista.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3],p[4],p[5]);o.rotation.set(p[6]||0,p[7]||0,p[8]||0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=im.receiveShadow=true;im.frustumCulled=false;cena.add(im);cenario.push(im);return im}
function montaMapa(){
 for(const o of cenario)cena.remove(o);cenario=[];
 const rochas=[],pedras=[],moitas=[],troncos=[],copas=[];
 const rocha=new THREE.DodecahedronGeometry(1,1),pa=rocha.attributes.position;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),f=1+.22*Math.sin(x*7+y*13+z*5);pa.setXYZ(i,x*f,y*f,z*f)}
 rocha.computeVertexNormals();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(mapa!==1&&bloqueado(x,y)&&!(mapa===3&&mapaProprio[y*N+x]===2)){const X=(x+.5)*T,Z=(y+.5)*T;
  rochas.push([X+rnd()*8-4,6,Z+rnd()*8-4,19+rnd()*5,24+rnd()*30,19+rnd()*5,rnd()*.4,rnd()*6,rnd()*.4]);
  for(let i=0;i<3;i++)pedras.push([X+rnd()*34-17,2,Z+rnd()*34-17,4+rnd()*8,4+rnd()*8,4+rnd()*8,rnd()*3,rnd()*6,0])}
 for(let i=0;i<500;i++){const x=rnd()*W,z=rnd()*W;if(i%3)moitas.push([x,1,z,2+rnd()*3,1.5+rnd()*2,2+rnd()*3,0,rnd()*6,0]);else pedras.push([x,0,z,1+rnd()*3,1+rnd()*2,1+rnd()*3,rnd(),rnd()*6,0])}
 // mata ao redor do mapa
 for(let i=0;i<1100;i++){let x=rnd()*(W+360)-180,z=rnd()*(W+360)-180;if(x>-12&&x<W+12&&z>-12&&z<W+12)continue;
  const s=.7+rnd()*.8;troncos.push([x,9*s,z,s,s,s]);copas.push([x,34*s,z,s,s,s,0,rnd()*6,0])}
 instancias(rocha,comNevoa(new THREE.MeshPhongMaterial({color:'#8a7d6b',flatShading:true,shininess:4})),rochas);
 instancias(rocha,mat('#766b59'),pedras);instancias(rocha,mat('#4d5f2a'),moitas);
 instancias(gCil(2.5,3.5,18,6),new THREE.MeshPhongMaterial({color:'#4a3520'}),troncos);instancias(new THREE.ConeGeometry(15,42,8),new THREE.MeshPhongMaterial({color:'#35522a',flatShading:true,shininess:2}),copas);
 const fora=new THREE.Mesh(new THREE.PlaneGeometry(W*3,W*3),new THREE.MeshPhongMaterial({color:'#30381f',shininess:1,specular:0}));
 fora.rotation.x=-Math.PI/2;fora.position.set(W/2,-2,W/2);cena.add(fora);cenario.push(fora);
}
// ----- modelos -----
const TIME=[{a:'#2f6fc4',c:'#58684a',d:'#414e38'},{a:'#c23b2a',c:'#94805a',d:'#75633f'}];
function textura(base,manchas,painel){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);
 for(let i=0;i<manchas.length*14;i++){x.fillStyle=manchas[i%manchas.length];x.beginPath();let px=rnd()*128,py=rnd()*128;x.ellipse(px,py,8+rnd()*18,5+rnd()*10,rnd()*3,0,7);x.fill()}
 if(painel){x.strokeStyle='rgba(0,0,0,.28)';for(let i=0;i<=128;i+=32){x.strokeRect(i,0,32,64);x.strokeRect(i+16,64,32,64)}x.fillStyle='rgba(0,0,0,.25)';for(let i=8;i<128;i+=16)for(let j=6;j<128;j+=32)x.fillRect(i,j,2,2)}
 for(let i=0;i<1400;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.08)';x.fillRect(rnd()*128,rnd()*128,2,2)}
 return new THREE.CanvasTexture(c)}
function pintura(k){return MT['cam'+k]||(MT['cam'+k]=comNevoa(new THREE.MeshPhongMaterial({map:[
 ()=>textura('#66775a',['#44533a','#2f3a2c','#7d8a66']),()=>textura('#a58f63',['#7d6a45','#5d4a30','#bda878']),
 ()=>textura('#66775a',['#5a6b50','#71825f'],1),()=>textura('#a58f63',['#97815a','#b29c70'],1)][k](),shininess:14,specular:0x222222})))}
function modeloUnidade(e){
 const g0=new THREE.Group(),f=fac[e.t],P=TIME[f],corpo=pintura(f),esc=mat(P.d,25),cor=mat(P.a,30),metal=mat('#2b2d2b',60),preto=mat('#191a18',12);
 const lagartas=(comp,larg)=>{for(const s of [-1,1]){caixa3(g0,comp,7,6,preto,0,4.5,s*larg);for(let i=0;i<5;i++){const r=cil(g0,3.4,3.4,7,metal,-comp/2+3+i*(comp-6)/4,4,s*larg);r.rotation.x=Math.PI/2}
  caixa3(g0,comp+2,1.6,7,esc,0,9,s*larg)}};
 const torre=(x,y)=>{const t=new THREE.Group();t.position.set(x,y,0);g0.add(t);g0.torre=t;return t};
 if(e.k==='hel'){const v=new THREE.Group();v.position.y=70;g0.add(v);g0.voo=v;const b=peca(v,gEsf(8),corpo,2,0,0);b.scale.set(1.9,1,1);peca(v,gEsf(5),mat('#8fc4e0',100),13,1,0).scale.set(1.3,.9,.9);
  caixa3(v,24,3,3,corpo,-20,1,0);caixa3(v,5,9,1.2,cor,-31,5,0);for(const s of [-1,1]){caixa3(v,16,1.2,1.2,metal,2,-10,s*7);caixa3(v,1,5,1,metal,6,-7,s*6);caixa3(v,6,1.5,8,esc,0,-2,s*11);cil(v,1.4,1.4,10,preto,3,-3,s*14,6).rotation.z=Math.PI/2}
  const r=new THREE.Group();r.position.y=11;v.add(r);caixa3(r,54,.6,2.6,preto,0,0,0);caixa3(r,2.6,.6,54,preto,0,0,0);cil(v,1.2,1.2,5,metal,0,8,0);g0.rotor=r}
 else if(e.k==='bug'){for(const x of [-10,11])for(const s of [-1,1]){const r=cil(g0,6,6,5,preto,x,6,s*11);r.rotation.x=Math.PI/2;cil(r,2.4,2.4,5.4,metal,0,0,0,8)}
  caixa3(g0,28,5,13,corpo,0,9,0);caixa3(g0,10,3,12,cor,10,12,0);for(const s of [-1,1]){caixa3(g0,1.2,11,1.2,metal,-9,16,s*6);caixa3(g0,1.2,11,1.2,metal,1,16,s*6);caixa3(g0,11,1.2,1.2,metal,-4,21,s*6)}
  const t=torre(-4,23);cil(t,2.5,2.5,2,esc,0,0,0);caixa3(t,14,1.6,1.6,preto,7,2,0)}
 else if(e.k==='tan'){lagartas(32,10);caixa3(g0,4,4,3,preto,-17,11,6);caixa3(g0,28,7,15,corpo,0,10,0);caixa3(g0,7,4,15,esc,15,9,0).rotation.z=-.5;
  const t=torre(-2,14);cil(t,7.5,9.5,7,corpo,0,2,0,8);caixa3(t,8,5,11,corpo,-7,2,0);const c=cil(t,1.6,1.9,23,metal,17,2,0,8);c.rotation.z=Math.PI/2;
  caixa3(t,4,3,3,metal,29,2,0);cil(t,2.5,2.5,2,esc,-2,6,3);caixa3(t,5,1,5,cor,-7,5,0);cil(t,.3,.3,16,metal,-9,12,-4,4)}
 else if(e.k==='art'){lagartas(30,9);caixa3(g0,30,6,14,esc,0,10,0);const t=torre(-5,14);caixa3(t,15,9,13,corpo,0,3,0);
  const c=cil(t,1.7,2.3,34,metal,17,11,0,8);c.rotation.z=-Math.PI/2+.45;caixa3(t,8,1,6,cor,-2,8,0)}
 else if(e.k==='col'){for(const x of [-10,0,10])for(const s of [-1,1]){const r=cil(g0,5,5,5,preto,x,5,s*10);r.rotation.x=Math.PI/2;cil(r,2,2,5.4,metal,0,0,0,8)}
  caixa3(g0,30,3,15,metal,0,8,0);caixa3(g0,10,11,16,cor,10,15,0);caixa3(g0,.8,5,13,mat('#9fc4d8',90),15.3,17,0);
  for(const s of [-1,1])caixa3(g0,18,9,1.5,corpo,-6,14,s*8);caixa3(g0,1.5,9,16,corpo,-15,14,0);
  const carga=new THREE.Group();g0.add(carga);g0.carga=carga;for(let i=0;i<8;i++){const p=peca(carga,gEsf(3.6),mat('#d6ab38',70),-12+i%4*4.4,13,i<4?-3.5:3.5);p.scale.y=.8}}
 else{const farda=e.k==='eng'?mat('#c99a2e'):corpo,pele=mat('#b58562');
  g0.pernas=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(0,9,s*2.2);g0.add(p);cil(p,1.5,1.3,9,esc,0,-4.5,0,6);caixa3(p,3.5,1.8,2.6,preto,.6,-8.6,0);return p});
  caixa3(g0,4.5,8,7.5,farda,0,13,0);caixa3(g0,3,6,5.5,esc,-3.6,13.5,0);peca(g0,gEsf(2.5),pele,.3,19.6,0);
  peca(g0,gEsf(2.9),e.k==='eng'?mat('#f0c534',50):esc,0,20.6,0).scale.y=.7;
  for(const s of [-1,1]){caixa3(g0,6,2,2,farda,2,14,s*4.3);caixa3(g0,2,2,2.2,cor,0,16.5,s*4.4)}
  if(e.k==='fuz')caixa3(g0,11,1.5,1.3,preto,6,14,2.6);
  if(e.k==='ati'){caixa3(g0,19,1.3,1.1,preto,9,15,2.6);caixa3(g0,5,1.6,1.4,metal,5,16.4,2.6);caixa3(g0,6,11,9,mat('#4b5230'),-3,13,0)}
  if(e.k==='fog'){const c=cil(g0,2.1,2.1,17,mat('#3f4a2c',20),1,18,4,8);c.rotation.z=Math.PI/2}
  if(e.k==='eng')caixa3(g0,5,4,3,cor,5,11,3);
  g0.scale.setScalar(1.15)}
 return g0;
}
function telhado(p,larg,alt,prof,m,y){const s=new THREE.Shape();s.moveTo(-larg/2,0);s.lineTo(0,alt);s.lineTo(larg/2,0);
 const geo=GE['t'+larg+prof]||(GE['t'+larg+prof]=new THREE.ExtrudeGeometry(s,{depth:prof,bevelEnabled:false}));return peca(p,geo,m,0,y,-prof/2)}
function modeloPredio(e){
 const g0=new THREE.Group(),obra=new THREE.Group(),f=fac[e.t],P=TIME[f],S=B[e.k].s*T,cor=mat(P.a,30),parede=pintura(2+f),esc=mat(P.d),conc=mat('#a5a193'),metal=mat('#7d8488',60),preto=mat('#22262a',40),vidro=mat('#31506b',90);
 caixa3(g0,S-2,3,S-2,mat('#8d897c'),0,1.5,0);g0.add(obra);g0.obra=obra;
 const janelas=(y,z,n,passo)=>{for(let i=0;i<n;i++)caixa3(obra,6,7,1,vidro,(i-(n-1)/2)*passo,y,z)};
 if(e.k==='qg'){caixa3(obra,64,24,54,parede,-4,15,0);caixa3(obra,68,4,58,conc,-4,29,0);caixa3(obra,30,22,30,parede,-14,42,-8);caixa3(obra,34,3,34,esc,-14,54,-8);
  janelas(17,27.5,5,11);caixa3(obra,32,5,1,vidro,-14,45,7.5);caixa3(obra,66,3,1,cor,-4,26,27.8);caixa3(obra,12,16,2,preto,30,11,18);
  const r=new THREE.Group();r.position.set(-14,62,-8);obra.add(r);cil(r,1.5,1.5,12,metal,0,0,0);const p=cil(r,13,3,5,metal,4,8,0);p.rotation.z=-1;g0.gira=r;
  cil(obra,.8,.8,42,metal,34,24,-30,6);caixa3(obra,16,10,.8,cor,42,40,-30);cil(obra,13,13,1,conc,24,32,4,24);cil(obra,10,10,1.4,preto,24,32,4,24)}
 if(e.k==='qua'){caixa3(obra,48,16,36,parede,0,11,0);telhado(obra,52,14,40,esc,19);janelas(12,18.3,3,13);caixa3(obra,2,11,9,preto,24.5,8.5,0);caixa3(obra,1,4,40,cor,26.2,19,0);
  for(let i=0;i<9;i++){const b=peca(obra,gEsf(4),mat('#a8966a'),-24+i*6,5,26);b.scale.set(1,.6,.7)}}
 if(e.k==='fab'){const h=peca(obra,GE.hangar||(GE.hangar=new THREE.CylinderGeometry(30,30,66,20,1,false,0,Math.PI)),metal,-6,3,0);h.rotation.set(0,0,Math.PI/2);h.rotation.order='YXZ';h.rotation.set(Math.PI/2,Math.PI/2,0);
  h.rotation.order='XYZ';h.rotation.set(0,0,Math.PI/2);
  for(const x of [-34,-14,6,26]){caixa3(obra,3,3,62,esc,x,4,0)}
  caixa3(obra,2,26,40,parede,27.5,16,0);caixa3(obra,1,19,28,preto,29,12.5,0);caixa3(obra,1.2,3,40,cor,29,28,0);
  for(const z of [-30,30]){cil(obra,5,6,48,conc,34,27,z);cil(obra,5.4,5.4,4,cor,34,49,z)}g0.fumaca=[34,54,-30]}
 if(e.k==='tor'){cil(obra,10,13,28,conc,0,17,0,8);cil(obra,13,13,3,esc,0,32,0,8);const t=new THREE.Group();t.position.set(0,38,0);obra.add(t);g0.torre=t;
  caixa3(t,13,8,14,parede,0,0,0);caixa3(t,5,2,15,cor,-3,5,0);for(const s of [-1,1]){const c=cil(t,1.1,1.1,18,preto,14,0,s*3,6);c.rotation.z=Math.PI/2}}
 if(e.k==='ger'){caixa3(obra,44,12,30,parede,0,9,8);for(const x of [-14,0,14]){cil(obra,6,6,20,metal,x,25,8);cil(obra,6.4,6.4,3,mat('#7fe0ff',100),x,27,8);cil(obra,2,2,6,preto,x,38,8)}
  cil(obra,8,11,30,conc,-16,18,-17);cil(obra,8,11,30,conc,12,18,-17);caixa3(obra,30,4,2,cor,0,14,23.5);g0.fumaca=[-16,36,-17]}
 if(e.k==='taa'){cil(obra,11,14,14,conc,0,10,0,8);const t=new THREE.Group();t.position.set(0,24,0);obra.add(t);g0.torre=t;caixa3(t,8,9,8,parede,0,0,0);
  for(const s of [-1,1]){const q=caixa3(t,20,6,6,esc,3,5,s*8);q.rotation.z=.5;caixa3(q,2,4,4,cor,10.5,0,0)}const d=cil(t,6,1,2,metal,-6,8,0);d.rotation.z=1}
 if(e.k==='sup'){caixa3(obra,70,10,70,parede,0,8,0);for(const x of [-30,30])for(const z of [-30,30]){cil(obra,4,5,26,conc,x,24,z,8);peca(obra,gEsf(3),mat('#ff6040',100),x,39,z)}
  const r=new THREE.Group();r.position.set(0,14,0);obra.add(r);g0.gira=r;
  if(f===0){cil(r,8,12,30,metal,0,15,0);const p=cil(r,30,8,10,conc,0,36,0,24);p.rotation.z=.35;cil(r,1.5,1.5,30,metal,-4,52,0,8);peca(r,gEsf(5),mat('#8fe6ff',100),-9,66,0)}
  else{caixa3(r,30,14,40,esc,0,10,0);for(const x of [-9,0,9])for(const z of [-12,0,12]){const m=cil(r,3.4,3.4,30,metal,x,28,z,8);cil(m,0,3.4,8,cor,0,19,0,8)}}}
 if(e.k==='ref'){for(const [x,z,h] of [[-16,-14,40],[6,-18,32]]){cil(obra,11,11,h,metal,x,h/2+2,z,18);peca(obra,gEsf(11),metal,x,h+2,z).scale.y=.45;cil(obra,11.3,11.3,3,cor,x,h*.7,z,18)}
  caixa3(obra,32,17,22,parede,10,11,14);telhado(obra,36,7,26,esc,19).position.x=10;caixa3(obra,30,3,6,preto,-14,14,12).rotation.z=.4;
  const c=cil(obra,2,2,28,esc,-5,30,-16,8);c.rotation.z=Math.PI/2;g0.fumaca=[-16,50,-14]}
 return g0;
}
const cristal=new THREE.OctahedronGeometry(1);
function modeloMina(){const g0=new THREE.Group();for(let i=0;i<16;i++){const a=i*2.4,r=4+i*2.1,p=peca(g0,cristal,mat(i%3?'#d9ae35':'#f4d56a',100),Math.cos(a)*r,3,Math.sin(a)*r);
 p.scale.set(3+rnd()*3,7+rnd()*9,3+rnd()*3);p.rotation.set(rnd()*.6-.3,rnd()*6,rnd()*.6-.3)}return g0}
// ----- efeitos -----
function texturaSuave(cor){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,31);
 gr.addColorStop(0,`rgba(${cor},1)`);gr.addColorStop(.5,`rgba(${cor},.55)`);gr.addColorStop(1,`rgba(${cor},0)`);x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
const TX={fogo:texturaSuave('255,165,50'),flash:texturaSuave('255,240,180'),fumaca:texturaSuave('70,66,60'),po:texturaSuave('178,154,112')};
let part=[];
function particula(tx,x,y,z,tam,vida,vy=0,cresce=1,esp=0){if(part.length>450)return;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX[tx],transparent:true,depthWrite:false,blending:tx==='fogo'||tx==='flash'?THREE.AdditiveBlending:THREE.NormalBlending}));
 s.position.set(x,y,z);cena.add(s);part.push({s,tam,vida,t:0,vx:(Math.random()-.5)*esp,vy,vz:(Math.random()-.5)*esp,cresce})}
function explode(x,z,r){som(r>20?'boom':'canhao',volumeEm(x,z));
 for(let i=0;i<7;i++)particula('fogo',x+(Math.random()-.5)*r,6+Math.random()*r*.6,z+(Math.random()-.5)*r,r*1.3,.35+Math.random()*.3,30,1.2,50);
 for(let i=0;i<9;i++)particula('fumaca',x+(Math.random()-.5)*r,8,z+(Math.random()-.5)*r,r,1+Math.random()*1.4,26+Math.random()*26,2,26);
 for(let i=0;i<6;i++)particula('po',x,3,z,r*.7,.7,12,1.6,110);
 mancha(x,z,r*1.4,'22,18,14',.7);chaoTex.needsUpdate=true;
}
function visivel(x,z){return x>=0&&z>=0&&x<W&&z<W&&vis[(z/T|0)*N+(x/T|0)]}
const bala=mat('#222'),traco=new THREE.MeshBasicMaterial({color:'#ffe38a'});
const objs=new Map(),projeteis=new Map(),aneis=new Map();
function limpaCena(){for(const m of [objs,projeteis,aneis]){for(const o of m.values())cena.remove(o);m.clear()}for(const p of part){cena.remove(p.s);p.s.material.dispose()}part=[];for(const d of destrocos)cena.remove(d.o);destrocos=[];for(const o of marcas.values())cena.remove(o);marcas.clear();pintaChao()}
let destrocos=[];const marcas=new Map(),queimado=mat('#24211d',4),feixe=new THREE.Mesh(new THREE.CylinderGeometry(1,1,900,20,1,true),new THREE.MeshBasicMaterial({color:'#9fe8ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
feixe.visible=false;cena.add(feixe);let feixeT=0;
function destroco(o,e){
 if(e.u&&(e.k==='fuz'||e.k==='fog'||e.k==='eng'||e.k==='ati'))return false;
 o.traverse(m=>{if(m.isMesh)m.material=queimado});
 if(e.b){o.obra.scale.y=.22;o.obra.rotation.z=.06}
 else{if(o.voo)o.voo.position.y=6;o.rotation.z=(Math.random()-.5)*.35;if(o.torre){o.torre.rotation.y=Math.random()*6;o.torre.position.y-=3}}
 destrocos.push({o,t:45,x:o.position.x,z:o.position.z});if(destrocos.length>30)cena.remove(destrocos.shift().o);return true;
}
const fantasma=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.4,depthWrite:false}));cena.add(fantasma);
const rally=new THREE.Group();peca(rally,gCil(.8,.8,26),mat('#ddd'),0,13,0);peca(rally,gBox(12,8,1),mat('#a8e05a'),6,22,0);cena.add(rally);
function atualizaNevoa(){for(let i=0;i<N*N;i++){const v=vis[i]?255:visto[i]?125:14;const j=i*4;fogData[j]+=(v-fogData[j])*.35;fogData[j+3]=255}fogTex.needsUpdate=true}
let ultNevoa=0;
function atualizaCena(dt){
 const vivosAgora=new Set();
 const todos=ents.concat(minas.filter(m=>m.q>0));
 for(const e of todos){
  const k=e.mina?e:e.id;vivosAgora.add(k);
  let o=objs.get(k);
  if(!o){o=e.mina?modeloMina():e.b?modeloPredio(e):modeloUnidade(e);cena.add(o);o.ent=e.mina?null:e;objs.set(k,o);o.position.set(e.x,0,e.y);o.rot=e.u?e.ang:0}
  if(e.mina){const s=.45+.55*Math.min(1,e.q/7000);o.scale.setScalar(s);o.visible=true;continue}
  o.visible=!!enxerga(e);
  if(e.b){o.obra.scale.y=Math.max(.06,e.feito);
   if(o.gira&&e.feito===1)o.gira.rotation.y+=dt*1.6;
   if(o.fumaca&&e.feito===1&&o.visible&&rodando&&Math.random()<dt*5)particula('fumaca',e.x+o.fumaca[0],o.fumaca[1],e.y+o.fumaca[2],11,2.4,20,2.6,6);
   if(e.hp<e.max*.45&&e.feito===1&&o.visible&&rodando&&Math.random()<dt*9){particula('fumaca',e.x+(Math.random()-.5)*e.r,24,e.y+(Math.random()-.5)*e.r,16,1.6,34,2.2,8);particula('fogo',e.x+(Math.random()-.5)*e.r,18,e.y,12,.4,18)}
   if(o.torre&&rodando&&B[e.k].alc){const a=procura(e,B[e.k].alc*T);if(a)o.torre.rotation.y=-Math.atan2(a.y-e.y,a.x-e.x)}
  }else{
   const andou=Math.hypot(e.x-o.position.x,e.y-o.position.z);
   let d=e.ang-o.rot;d=Math.atan2(Math.sin(d),Math.cos(d));o.rot+=d*Math.min(1,dt*10);
   o.rotation.y=-o.rot;o.position.set(e.x,0,e.y);
   if(o.torre){const a=e.alvo;o.torre.rotation.y=a&&a.hp>0&&e.ordem==='atacar'?o.rot-Math.atan2(a.y-e.y,a.x-e.x):0}
   if(o.carga)o.carga.visible=e.carga>40;
   if(o.rotor&&rodando){o.rotor.rotation.y+=dt*28;o.voo.position.y=70+Math.sin(performance.now()/300+e.id)*2}
   if(o.pernas){const p=andou>.1?Math.sin(performance.now()/90+e.id)*.6:0;o.pernas[0].rotation.z=p;o.pernas[1].rotation.z=-p}
   else if(!o.voo&&andou>.3&&o.visible&&Math.random()<dt*14)particula('po',e.x-Math.cos(o.rot)*16,4,e.y-Math.sin(o.rot)*16,9,.8,8,2.4,14);
  }
 }
  for(const [k,o] of objs)if(!vivosAgora.has(k)){const e=o.ent;if(!(e&&o.visible&&destroco(o,e)))cena.remove(o);objs.delete(k)}
 for(const d of destrocos){d.t-=rodando?dt:0;if(d.t<6)d.o.position.y-=dt*3;if(d.t>30&&rodando&&Math.random()<dt*3&&visivel(d.x,d.z))particula('fumaca',d.x,14,d.z,12,2,24,2.4,6)}
 destrocos=destrocos.filter(d=>d.t>0||(cena.remove(d.o),false));
 let rodas=0;for(const e of ents)if(e.u&&e.cam&&e.cam.length&&!INFANTARIA.has(e.k)&&enxerga(e))rodas+=volumeEm(e.x,e.y);
 if(motor)motor.g.gain.value=rodando?Math.min(.12,rodas*.035):0;
 for(const s of golpes){let o=marcas.get(s);if(!o){o=new THREE.Mesh(new THREE.RingGeometry(.86,1,36),new THREE.MeshBasicMaterial({color:'#ff5030',transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(s.x,3,s.y);cena.add(o);marcas.set(s,o)}
  o.scale.setScalar(s.r*(1+.08*Math.sin(relogio*9)));if(s.raio&&s.em<.5){feixe.position.set(s.x,450,s.y);feixeT=1.1}
  if(!s.raio&&s.em<.8)particula('flash',s.x,10+s.em*420,s.y,18,.12)}
 for(const [s,o] of marcas)if(!golpes.includes(s)){cena.remove(o);marcas.delete(s)}
 feixe.visible=feixeT>0;if(feixeT>0){feixeT-=dt;feixe.scale.set(34*feixeT,1,34*feixeT)}
 // projéteis
 const atuais=new Set(tiros);
 for(const t of tiros){let o=projeteis.get(t);
  if(!o){const pesado=t.de.k==='tan'||t.de.k==='art'||t.de.k==='fog'||t.de.k==='taa';
   o=new THREE.Mesh(pesado?gEsf(2.4):gBox(9,.8,.8),pesado&&t.de.k!=='tan'?bala:traco);cena.add(o);projeteis.set(t,o);
   o.d0=Math.hypot(t.tx-t.x,t.ty-t.y)||1;o.h0=t.de.b?38:t.de.k==='hel'?66:t.de.k==='art'?26:16;o.h1=t.a.u&&U[t.a.k].voa?70:10;
   if(visivel(t.x,t.y))som(pesado?'canhao':'tiro',volumeEm(t.x,t.y));
   if(visivel(t.x,t.y)){const a=Math.atan2(t.ty-t.y,t.tx-t.x),r=t.de.r+8,x=t.x+Math.cos(a)*r,z=t.y+Math.sin(a)*r;
    particula('flash',x,o.h0,z,pesado?30:10,.12);if(pesado)particula('fumaca',x,o.h0,z,11,.9,14,2.4,10)}}
  const f=1-Math.min(1,Math.hypot(t.tx-t.x,t.ty-t.y)/o.d0);
  o.position.set(t.x,o.h0+(o.h1-o.h0)*f+(t.area?Math.sin(f*Math.PI)*o.d0*.35:0),t.y);o.rotation.y=-Math.atan2(t.ty-t.y,t.tx-t.x);o.visible=!!visivel(t.x,t.y);
  if(t.de.k==='fog'&&o.visible)particula('fumaca',o.position.x,o.position.y,o.position.z,6,.5,4,2);
 }
 for(const [t,o] of projeteis)if(!atuais.has(t)){if(o.visible){if(t.de.k==='fog'||t.de.k==='tan')explode(t.tx,t.ty,13);else if(!t.area)particula('flash',t.tx,12,t.ty,8,.1)}cena.remove(o);projeteis.delete(t)}
 // explosões e marcadores de ordem
 for(const f of fx){
  if(f.cheio){if(!f.ok){f.ok=1;if(visivel(f.x,f.y)||f.grande){explode(f.x,f.y,Math.min(f.grande?80:46,f.r));if(f.grande)for(let i=0;i<6;i++)explode(f.x+Math.cos(i)*70,f.y+Math.sin(i)*70,34)}}}
  else{let o=aneis.get(f);if(!o){o=new THREE.Mesh(new THREE.RingGeometry(.75,1,28),new THREE.MeshBasicMaterial({color:f.m,transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;cena.add(o);aneis.set(f,o)}
   o.position.set(f.x,2,f.y);o.scale.setScalar(f.r*(1.3-f.v));o.material.opacity=Math.max(0,f.v*2)}
 }
 for(const [f,o] of aneis)if(!fx.includes(f)){cena.remove(o);aneis.delete(f)}
 for(const p of part){p.t+=dt;const k=p.t/p.vida;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.vx*=1-dt*2;p.vz*=1-dt*2;
  p.s.scale.setScalar(p.tam*(1+(p.cresce-1)*k));p.s.material.opacity=Math.max(0,1-k)*.95;if(k>=1){cena.remove(p.s);p.s.material.dispose()}}
 part=part.filter(p=>p.t<p.vida);
 // seleção de local e ponto de reunião
 fantasma.visible=!!(colocando&&rato);
 if(fantasma.visible){const s=B[colocando].s,w=solo(rato.x,rato.y),cx=Math.floor(w.x/T-s/2+.5),cy=Math.floor(w.y/T-s/2+.5);
  fantasma.scale.set(s*T,30,s*T);fantasma.position.set((cx+s/2)*T,15,(cy+s/2)*T);fantasma.material.color.set(podeColocar(cx,cy,s)?'#7f5':'#f43')}
 const p=sel.find(e=>e.rally);rally.visible=!!p;if(p)rally.position.set(p.rally.x,0,p.rally.y);
 ultNevoa-=dt;if(ultNevoa<=0){ultNevoa=.07;atualizaNevoa()}
}
// ----- câmera e HUD -----
const v3=new THREE.Vector3(),raio3=new THREE.Raycaster(),planoChao=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function posicionaCamera(){const z=cam.z;camera.position.set(cam.x,640*z,cam.y+470*z);camera.lookAt(cam.x,0,cam.y);camera.updateMatrixWorld();
 sol.position.set(cam.x-520,800,cam.y-260);sol.target.position.set(cam.x,0,cam.y-80)}
const largura=()=>hud.clientWidth,altura=()=>hud.clientHeight;
function solo(px,py){posicionaCamera();raio3.setFromCamera({x:px/largura()*2-1,y:-(py/altura())*2+1},camera);
 const p=raio3.ray.intersectPlane(planoChao,v3);return p?{x:p.x,y:p.z}:{x:cam.x,y:cam.y}}
function tela(x,y,z){v3.set(x,y,z).project(camera);return{x:(v3.x+1)/2*largura(),y:(1-v3.y)/2*altura(),f:v3.z<1}}
let alturaDe=e=>e.b?({mur:30,bun:74,qg:74,tor:52,fab:58,ref:52,qua:38,ger:48,taa:44,sup:86}[e.k]):e.k==='hel'||e.k==='dro'?92:e.k==='her'?44:e.k==='bug'?34:e.k==='tan'||e.k==='art'||e.k==='col'?30:28;
let chaoY=e=>e.u&&U[e.k].voa?70:10;
function desenha(dt){
 posicionaCamera();atualizaCena(dt);ren.render(cena,camera);
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,largura(),altura());
 for(const e of ents){if(!enxerga(e))continue;const s=sel.includes(e),c=tela(e.x,0,e.y);if(!c.f)continue;
  const rx=Math.abs(tela(e.x+e.r+4,0,e.y).x-c.x);
  if(s){g.strokeStyle='#bdf56a';g.lineWidth=2;g.beginPath();g.ellipse(c.x,c.y,rx,rx*.8,0,0,7);g.stroke()}
  const t=tela(e.x,alturaDe(e),e.y),w=Math.max(20,rx*1.5),f=Math.max(0,e.hp/e.max);
  if(s||e.hp<e.max){g.fillStyle='#000a';g.fillRect(t.x-w/2,t.y-5,w,5);g.fillStyle=f>.5?'#6d5':f>.25?'#ec4':'#e54';g.fillRect(t.x-w/2+1,t.y-4,(w-2)*f,3)}
  for(let i=0;i<e.nv;i++){g.fillStyle='#fd5';g.fillRect(t.x-7+i*8,t.y-11,5,3)}
  if(e.b&&e.t===0&&(e.fila.length||e.feito<1)){g.fillStyle='#000a';g.fillRect(t.x-w/2,t.y+2,w,4);g.fillStyle='#7cf';g.fillRect(t.x-w/2,t.y+2,w*(e.feito<1?e.feito:e.prog),4)}}
 if(sel[0]&&sel[0].mina){const c=tela(sel[0].x,0,sel[0].y);g.strokeStyle='#ffd85a';g.lineWidth=2;g.beginPath();g.ellipse(c.x,c.y,40,32,0,0,7);g.stroke()}
 if(arr&&arr.caixa){g.strokeStyle='#bdf56a';g.lineWidth=1;g.fillStyle='#bdf56a22';g.fillRect(arr.x,arr.y,rato.x-arr.x,rato.y-arr.y);g.strokeRect(arr.x,arr.y,rato.x-arr.x,rato.y-arr.y)}
 // minimapa
 const k=116/N;mg.fillStyle='#10120c';mg.fillRect(0,0,116,116);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(visto[y*N+x]){mg.fillStyle=bloqueado(x,y)?'#8a7c69':vis[y*N+x]?'#6b7542':'#3c4228';mg.fillRect(x*k,y*k,k+1,k+1)}
 for(const m of minas)if(m.q>0&&visto[(m.y/T|0)*N+(m.x/T|0)]){mg.fillStyle='#f0d060';mg.fillRect(m.x/T*k-2,m.y/T*k-2,4,4)}
 for(const e of ents)if(enxerga(e)){mg.fillStyle=FAC[fac[e.t]].cor;const s=e.b?5:3;mg.fillRect(e.x/T*k-s/2,e.y/T*k-s/2,s,s)}
 mg.strokeStyle='#fff';mg.beginPath();[[0,0],[largura(),0],[largura(),altura()],[0,altura()]].forEach(([a,b],i)=>{const p=solo(a,b);mg[i?'lineTo':'moveTo'](p.x/T*k,p.y/T*k)});mg.closePath();mg.stroke();
}
