// ---------- marinha e força aérea ----------
Object.assign(U,{
 lan:{n:'Lancha de patrulha',c:450,t:9,hp:260,vel:125,r:15,vis:8,dmg:10,alc:5,rec:.3,aa:1,nav:1},
 des:{n:'Destróier',c:1100,t:20,hp:900,vel:70,r:22,vis:9,dmg:65,alc:8,rec:1.8,area:36,aa:1,nav:1,det:7},
 sub:{n:'Submarino',c:900,t:18,hp:420,vel:62,r:19,vis:7,dmg:190,alc:6,rec:3.2,nav:1,furtivo:1,soNav:1},
 bar:{n:'Barcaça de desembarque',c:500,t:10,hp:600,vel:90,r:20,vis:6,nav:1,vagas:8},
 caca:{n:'Caça',c:900,t:16,hp:220,vel:250,r:13,vis:9,dmg:42,alc:5,rec:.5,voa:1,aa:1,mun:6,aviao:1},
 bomb:{n:'Bombardeiro',c:1300,t:24,hp:380,vel:170,r:18,vis:8,dmg:170,alc:3,rec:.6,voa:1,area:62,mun:3,aviao:1}
});
Object.assign(B,{
 est:{n:'Estaleiro',c:900,t:18,hp:1300,s:3,vis:8,req:'qua',ener:-4,faz:['lan','des','sub','bar'],naval:1,det:6},
 pis:{n:'Pista aérea',c:1300,t:22,hp:1100,s:3,vis:7,req:'fab',ener:-5,faz:['caca','bomb']}
});
Object.assign(ARMA,{lan:'bala',des:'canhao',sub:'torpedo',caca:'perf',bomb:'explosivo'});
MULT.torpedo={inf:1,lev:1.2,pes:1.4,est:1};
const _ARMADURA=ARMADURA;
ARMADURA=k=>k==='des'||k==='sub'?'pes':k==='lan'||k==='bar'||k==='caca'||k==='bomb'?'lev':_ARMADURA(k);
Object.assign(POSTO,{med:3,rep:3,apc:1,fur:2,dro:1,her:1,lan:0,des:1,sub:1,bar:3,caca:0,bomb:1});
Object.assign(DESC,{est:'Constrói navios. Só na água, encostado na margem',pis:'Treina aviões, que voltam aqui para rearmar',
 lan:'Rápida. Boa contra infantaria, aviões e lanchas',des:'Canhão pesado e sonar que encontra submarinos',sub:'Invisível. Torpedos só contra navios',bar:'Leva 8 unidades pela água. Clique nela com as unidades selecionadas',
 caca:'Muito rápido. Caça aviões, helicópteros e blindados. Volta para rearmar',bomb:'Bombas em área contra prédios, pontes e tropas. Volta para rearmar'});
const _podeAtingir=podeAtingir;
podeAtingir=(e,a)=>{if(U[e.k]&&U[e.k].soNav)return !!(a.u&&U[a.k].nav)||a.k==='est';return _podeAtingir(e,a)};
// embarque e desembarque
const _cabe=cabe;
cabe=(c,e)=>c.k==='bar'?c.t===e.t&&e.u&&!U[e.k].nav&&!U[e.k].voa&&(c.dentro||[]).length<U.bar.vagas:_cabe(c,e);
const _aplica2=aplica;
aplica=function(e,alvo,x,y,soMover){
 if(alvo&&alvo.k==='bar'&&alvo.t===0&&alvo!==e&&cabe(alvo,e)){_aplica2(e,null,x,y,true);ir(e,alvo.x,alvo.y);e.ordem='entrar';e.guia=alvo;return}
 _aplica2(e,alvo,x,y,soMover);
};
function terraPerto(x,y,max){const cx=x/T|0,cy=y/T|0,l=[];for(let r=1;r<=max;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r){const X=cx+i,Y=cy+j;if(X>=0&&Y>=0&&X<N&&Y<N&&!ocup[Y*N+X]&&!agua(X,Y))l.push({x:(X+.5)*T,y:(Y+.5)*T})}return l}
const _desembarca=desembarca;
desembarca=function(c){
 if(c.k!=='bar')return _desembarca(c);
 mapaOcup();const vagas=terraPerto(c.x,c.y,3);if(!vagas.length){if(!c.t)avisar('Leve a barcaça até a margem para desembarcar');return}
 const l=c.dentro||[];c.dentro=[];l.forEach((u,i)=>{const p=vagas[i%vagas.length];u.x=p.x+(i%3-1)*6;u.y=p.y;u.ordem='parado';u.cam=null;ents.push(u)});painel();som('ordem');
};
const _aoMorrer=aoMorrer;
aoMorrer=function(e){if(e.k==='bar'){e.dentro=[];return}_aoMorrer(e)};
// saída do estaleiro pela água
const _saida=saida;
saida=function(p){
 if(!B[p.k].naval)return _saida(p);
 const s=B[p.k].s;for(let r=1;r<6;r++)for(let y=p.cy-r;y<p.cy+s+r;y++)for(let x=p.cx-r;x<p.cx+s+r;x++)if(x>=0&&y>=0&&x<N&&y<N&&!gradeNav[y*N+x])return{x:(x+.5)*T,y:(y+.5)*T};
 return{x:p.x,y:p.y};
};
function sitioNaval(cx,cy){
 let margem=false;
 for(let y=-1;y<=3;y++)for(let x=-1;x<=3;x++){const X=cx+x,Y=cy+y,dentro=x>=0&&y>=0&&x<3&&y<3;
  if(X<0||Y<0||X>=N||Y>=N){if(dentro)return false;continue}
  if(dentro){if(!agua(X,Y)||gradeNav[Y*N+X]||ponteEm(X,Y))return false}else if(!agua(X,Y)&&!bloqueado(X,Y))margem=true}
 return margem;
}
// aviões: munição e rearmamento
const baseAerea=e=>vivos(e.t,'pis').filter(p=>p.feito===1).sort((a,b)=>dist(e,a)-dist(e,b))[0];
const _atira=atira;
atira=function(e,a){const antes=e.cd;_atira(e,a);if(e.cd>antes){e.coice=.16;if(U[e.k]&&U[e.k].aviao)e.mun--}};
const _passoUnidade2=passoUnidade;
passoUnidade=function(e,dt){
 const d=U[e.k];
 if(d.aviao){
  if(e.mun===undefined)e.mun=d.mun;
  if(e.mun<=0&&e.ordem!=='rearmar'){e.volta=e.ordem==='atacar'&&e.alvo?e.alvo:null;e.ordem='rearmar';e.alvo=null}
  if(e.ordem==='rearmar'){const p=baseAerea(e);if(!p){e.ordem='parado';e.cam=null;e.mun=0;return}
   if(dist(e,p)>24){e.cam=[{x:p.x,y:p.y}];anda(e,dt)}else{e.cam=null;e.arm=(e.arm||0)+dt;if(e.arm>5){e.arm=0;e.mun=d.mun;e.ordem='parado';if(e.volta&&e.volta.hp>0){e.ordem='atacar';e.alvo=e.volta}}}
   return}
 }
 // embarcar na barcaça a partir da margem
 if(e.ordem==='entrar'&&e.guia&&e.guia.k==='bar'&&e.guia.hp>0&&cabe(e.guia,e)&&dist(e,e.guia)<100){entra(e,e.guia);return}
 _passoUnidade2(e,dt);
};
// modelos
function casco(g0,comp,larg,alt,cor){caixa3(g0,comp,alt,larg,cor,-comp*.08,alt/2,0);const p=peca(g0,GE['proa'+larg]||(GE['proa'+larg]=new THREE.CylinderGeometry(larg/2,larg/2,alt,3)),cor,comp*.42+larg*.14,alt/2,0);p.rotation.y=Math.PI/2}
const _modeloUnidade2=modeloUnidade;
modeloUnidade=function(e){
 const P=TIME[fac[e.t]],cor=mat(P.a,30),metal=mat('#2b2d2b',60),cinza=mat('#8d969b',30),escuro=mat('#59636a',25),vidro=mat('#31506b',90);
 if(U[e.k].nav){const g0=new THREE.Group();
  if(e.k==='lan'){casco(g0,30,13,6,cinza);caixa3(g0,10,7,9,escuro,-4,9,0);caixa3(g0,.6,4,7,vidro,1.2,10,0);const t=new THREE.Group();t.position.set(8,8,0);g0.add(t);g0.torre=t;cil(t,3,3,3,metal,0,0,0,8);caixa3(t,11,1.3,1.3,metal,7,1,0);caixa3(g0,3,1,12,cor,-14,7,0)}
  if(e.k==='des'){casco(g0,52,17,8,cinza);caixa3(g0,18,9,12,escuro,-6,12,0);caixa3(g0,8,9,8,cinza,-6,21,0);cil(g0,.6,.6,16,metal,-6,33,0,5);cil(g0,3,4,9,escuro,-18,14,0,8);
   for(const x of [13,-25]){const t=new THREE.Group();t.position.set(x,10,0);g0.add(t);caixa3(t,7,5,8,escuro,0,1,0);caixa3(t,14,1.6,1.6,metal,x>0?9:-9,2,0);if(x>0)g0.torre=t}caixa3(g0,5,1.2,17,cor,3,9,0)}
  if(e.k==='sub'){const c=cil(g0,6,6,42,escuro,0,3,0,14);c.rotation.z=Math.PI/2;for(const s of [-1,1])peca(g0,gEsf(6),escuro,s*21,3,0);caixa3(g0,11,9,6,escuro,2,11,0);cil(g0,.6,.6,9,metal,4,19,0,5);caixa3(g0,5,1.5,7,cor,0,16,0)}
  if(e.k==='bar'){caixa3(g0,42,7,22,escuro,0,3.5,0);for(const s of [-1,1])caixa3(g0,36,7,2,cinza,0,10,s*10);caixa3(g0,2,9,20,cinza,21,9,0).rotation.z=-.3;caixa3(g0,8,11,16,cinza,-17,12,0);caixa3(g0,8.4,2,16.4,cor,-17,16,0)}
  return g0}
 if(U[e.k].aviao){const g0=new THREE.Group(),v=new THREE.Group();v.position.y=96;g0.add(v);g0.voo=v;g0.aviao=1;
  const grande=e.k==='bomb',L=grande?34:28,cf=cil(v,grande?4:2.6,grande?4:2.6,L,cinza,0,0,0,10);cf.rotation.z=Math.PI/2;
  const nariz=cil(v,.2,grande?4:2.6,7,escuro,L/2+3.5,0,0,10);nariz.rotation.z=-Math.PI/2;peca(v,gEsf(grande?3:2.2),vidro,L*.2,grande?3:2,0).scale.x=1.8;
  caixa3(v,grande?10:8,1,grande?52:30,cinza,grande?-1:-4,0,0);caixa3(v,5,1,grande?20:13,cinza,-L/2+1,0,0);caixa3(v,6,8,1,cor,-L/2+1,4,0);
  for(const s of [-1,1])caixa3(v,4,.6,5,cor,-3,.8,s*(grande?20:11));if(grande)for(const s of [-1,1]){const m=cil(v,2,2,9,metal,3,-2,s*11,8);m.rotation.z=Math.PI/2}
  return g0}
 return _modeloUnidade2(e);
};
const _modeloPredio2=modeloPredio;
modeloPredio=function(e){
 if(e.k!=='est'&&e.k!=='pis')return _modeloPredio2(e);
 const g0=new THREE.Group(),obra=new THREE.Group(),P=TIME[fac[e.t]],cor=mat(P.a,30),conc=mat('#a5a193'),metal=mat('#7d8488',60),escuro=mat('#3a3d3f',20),parede=pintura(2+Math.min(1,fac[e.t]));g0.add(obra);g0.obra=obra;
 if(e.k==='est'){for(const z of [-34,34])caixa3(obra,88,7,16,conc,0,3,z);caixa3(obra,16,7,56,conc,-36,3,0);caixa3(obra,22,20,26,parede,-36,16,-20);caixa3(obra,24,3,28,cor,-36,28,-20);
  for(const x of [-8,30])for(const z of [-34,34])caixa3(obra,3,40,3,metal,x,23,z);for(const x of [-8,30])caixa3(obra,4,4,72,mat('#e0b02c'),x,44,0);cil(obra,.6,.6,16,metal,10,34,0,5)}
 else{caixa3(obra,94,3,42,escuro,0,3,16);for(let x=-36;x<=36;x+=18)caixa3(obra,9,1,2,mat('#e8e8e0'),x,5,16);
  caixa3(obra,30,16,24,parede,-28,11,-28);telhado(obra,32,8,28,escuro,19).position.x=-28;cil(obra,6,8,36,conc,30,20,-28,10);caixa3(obra,16,9,16,mat('#31506b',90),30,42,-28);caixa3(obra,18,2,18,cor,30,48,-28)}
 return g0;
};
// alturas na tela
const _alturaDe=alturaDe;
alturaDe=e=>e.k==='est'||e.k==='pis'?56:e.k==='caca'||e.k==='bomb'?118:U[e.k]&&U[e.k].nav?36:_alturaDe(e);
const _chaoY=chaoY;
chaoY=e=>U[e.k]&&U[e.k].aviao?96:_chaoY(e);
