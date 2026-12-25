// ---------- mundo: relevo, florestas, mar e pontes ----------
const espelha=l=>l.concat(l.map(([x,y,r])=>[63-y,63-x,r]));
const MORROS=espelha([[22,50,4.5],[12,24,3.5],[40,48,3.5]]),MATAS=espelha([[27,56,3],[8,36,3],[28,42,3],[15,12,3]]);
const temAgua=()=>mapa===1||mapa===4||(mapa===3&&!!mapaProprio&&mapaProprio.includes(2));
let soRocha=false,pontes=[],floresta=new Uint8Array(N*N);
const faixa=()=>mapa===1?2:7;
agua=(cx,cy)=>{if(cx<0||cy<0||cx>=N||cy>=N)return false;
 if(mapa===3)return mapaProprio[cy*N+cx]===2&&!aberto(cx,cy);
 return (mapa===1||mapa===4)&&Math.abs(cx-cy)<=faixa()&&!aberto(cx,cy)};
const ponteEm=(cx,cy)=>{for(const p of pontes)if(p.tiles.has(cy*N+cx))return p;return null};
const _bloqueado=bloqueado;
bloqueado=function(cx,cy){
 if(cx<0||cy<0||cx>=N||cy>=N)return true;
 if(soRocha){if(mapa===4||mapa===1)return false;return _bloqueado(cx,cy)&&!agua(cx,cy)}
 const p=ponteEm(cx,cy);if(p)return p.hp<=0;
 if(mapa===4||mapa===1)return agua(cx,cy);
 return _bloqueado(cx,cy)};
function criaPontes(){
 pontes=[];
 const nova=teste=>{const tiles=new Set();let sx=0,sy=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(x-y)<=faixa()&&!aberto(x,y)&&teste(x,y)){tiles.add(y*N+x);sx+=x+.5;sy+=y+.5}
  // inclui as partes em terra firme sob a ponte
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(x-y)<=faixa()&&teste(x,y)){tiles.add(y*N+x)}
  if(tiles.size){const l=[...tiles];pontes.push({tiles,x:l.reduce((n,i)=>n+i%N+.5,0)/l.length*T,y:l.reduce((n,i)=>n+(i/N|0)+.5,0)/l.length*T,hp:2400,max:2400})}};
 if(mapa===1)for(const [a,b] of [[10,15],[29,35],[49,54]])nova(x=>x>=a&&x<=b);
 if(mapa===4)nova((x,y)=>Math.abs(x+y-63)<=2);
}
function alturaChao(x,z){
 let h=0;const cx=x/T,cz=z/T;
 for(const [mx,my,r] of MORROS){const d=Math.hypot(cx-mx,cz-my);if(d<r&&!agua(mx|0,my|0))h=Math.max(h,30*Math.min(1,(1-d/r)*2.2))}
 return h;
}
const noAlto=e=>alturaChao(e.x,e.y)>12;
function plantaMatas(){
 floresta.fill(0);
 for(const [mx,my,r] of MATAS)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.hypot(x-mx,y-my)<r&&!aberto(x,y)&&!_bloqueado(x,y)&&!agua(x,y)&&!ponteEm(x,y))floresta[y*N+x]=1;
}
const naMata=e=>!!floresta[(e.y/T|0)*N+(e.x/T|0)];
// grades de passagem por tipo de unidade
let gradeNav=new Uint8Array(N*N),gradeVei=new Uint8Array(N*N);
const _mapaOcup2=mapaOcup;
mapaOcup=function(){
 _mapaOcup2();
 for(let i=0;i<N*N;i++){gradeVei[i]=ocup[i]||floresta[i];gradeNav[i]=agua(i%N,i/N|0)?0:1}
 for(const e of ents)if(e.b&&e.hp>0){const s=B[e.k].s;for(let y=0;y<s;y++)for(let x=0;x<s;x++)gradeNav[(e.cy+y)*N+e.cx+x]=1}
};
const _rota=rota;
rota=function(a,bx,by){const g0=ocup;if(U[a.k]){if(U[a.k].nav)ocup=gradeNav;else if(!INFANTARIA.has(a.k))ocup=gradeVei}const r=_rota(a,bx,by);ocup=g0;return r};
// desenho
const _montaMapa=montaMapa;
montaMapa=function(){
 if(mapa===5){mapaProprio=geraMapa();mapa=3}
 pontes=[];floresta.fill(0);criaPontes();plantaMatas();
 soRocha=true;_montaMapa();soRocha=false;
 const geo=new THREE.PlaneGeometry(W,W,128,128),p=geo.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,alturaChao(p.getX(i)+W/2,W/2-p.getY(i)));
 geo.computeVertexNormals();terreno.geometry.dispose();terreno.geometry=geo;
 const tr=[],co=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(floresta[y*N+x])for(let i=0;i<2;i++){const X=(x+.2+rnd()*.6)*T,Z=(y+.2+rnd()*.6)*T,s=.45+rnd()*.3,h=alturaChao(X,Z);tr.push([X,h+9*s,Z,s,s,s]);co.push([X,h+30*s,Z,s,s,s,0,rnd()*6,0])}
 if(tr.length){instancias(gCil(2.5,3.5,18,6),mat('#4a3520'),tr);instancias(new THREE.ConeGeometry(15,42,8),comNevoa(new THREE.MeshPhongMaterial({color:'#3f6230',flatShading:true,shininess:2})),co)}
};
pintaRio=()=>{};
const _pintaChao=pintaChao;
pintaChao=function(){
 soRocha=true;_pintaChao();soRocha=false;
 if(temAgua()){
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(agua(x,y))mancha((x+.5)*T,(y+.5)*T,T*1.25,'150,135,95',.55);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(agua(x,y)){cg.fillStyle='#2c5767';cg.fillRect(x*T-2,y*T-2,T+4,T+4)}
  cg.strokeStyle='rgba(190,230,235,.25)';cg.lineWidth=1.5;
  for(let i=0;i<900;i++){const x=rnd()*W,y=rnd()*W;if(agua(x/T|0,y/T|0)&&agua((x+14)/T|0,y/T|0)){cg.beginPath();cg.moveTo(x,y);cg.lineTo(x+6+rnd()*10,y);cg.stroke()}}
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(floresta[y*N+x])mancha((x+.5)*T,(y+.5)*T,30,'40,60,24',.6);
 for(const [mx,my,r] of MORROS)if(!agua(mx|0,my|0)){mancha(mx*T,my*T,r*T,'190,170,115',.35)}
 chaoTex.needsUpdate=true;
};
// pontes: dano, reparo e modelos
function danoPontes(x,y,raioD,dano){
 for(const p of pontes){if(p.hp<=0)continue;let toca=false;for(const i of p.tiles)if(Math.hypot((i%N+.5)*T-x,((i/N|0)+.5)*T-y)<raioD*.6+10){toca=true;break}
  if(toca){p.hp-=dano;if(p.hp<=0){p.hp=0;p.obra=0;avisar('Uma ponte foi destruída');som('boom');fx.push({x,y,v:.35,m:'#fb5',r:60,cheio:1,grande:1})}}}
}
function passoPontes(dt){
 for(const p of pontes){
  if(p.hp>=p.max)continue;
  for(const e of ents)if(e.k==='eng'&&e.hp>0&&[...p.tiles].some(i=>Math.hypot((i%N+.5)*T-e.x,((i/N|0)+.5)*T-e.y)<T*2.2)){
   if(p.hp<=0&&!p.obra){if(din[e.t]<200)continue;din[e.t]-=200;p.obra=1;p.conserto=0;if(!e.t)avisar('Engenheiro reconstruindo a ponte')}
   if(p.hp<=0){p.conserto+=dt/14;if(p.conserto>=1){p.hp=p.max;p.obra=0;if(!e.t){avisar('Ponte reconstruída');som('pronto')}}}
   else p.hp=Math.min(p.max,p.hp+60*dt);
   break}
 }
}
const objPontes=new Map();
const _limpaCena2=limpaCena;
limpaCena=function(){for(const o of objPontes.values())cena.remove(o);objPontes.clear();_limpaCena2()};
function atualizaPontes(){
 for(const p of pontes){let o=objPontes.get(p);
  if(!o){o=new THREE.Group();const piso=mat('#8b8274'),borda=mat('#5d564c');
   for(const i of p.tiles){const x=i%N,y=i/N|0;if(!agua(x,y))continue;caixa3(o,T+2,4,T+2,piso,(x+.5)*T,3,(y+.5)*T);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!p.tiles.has((y+dy)*N+x+dx)&&agua(x+dx,y+dy))caixa3(o,dx?3:T,9,dy?3:T,borda,(x+.5+dx*.47)*T,8,(y+.5+dy*.47)*T)}
   cena.add(o);objPontes.set(p,o)}
  o.visible=p.hp>0;
 }
}
// mapas aleatórios, sempre espelhados e com caminho entre as bases
function geraMapa(){
 for(let tent=0;tent<30;tent++){
  const m=new Array(N*N).fill(0),mar=Math.random()<.5,qtd=10+Math.random()*10|0;
  for(let n=0;n<qtd;n++){const cx=Math.random()*N,cy=Math.random()*N,r=1.5+Math.random()*(mar?4:3),tipo=mar&&n<qtd*.6?2:1;
   for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.hypot(x-cx,y-cy)<r)m[y*N+x]=m[(N-1-x)*N+(N-1-y)]=tipo}
  const antes=grade;grade=m;const ok=mapaValido();grade=antes;if(ok)return m;
 }
 return new Array(N*N).fill(0);
}
