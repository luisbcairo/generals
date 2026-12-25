// ---------- tática, animação, desempenho e toque ----------
// busca de alvos em grade, para batalhas grandes
const CEL=128,LADO=W/CEL;let baldes=[];
function montaBaldes(){baldes=Array.from({length:LADO*LADO},()=>[]);for(const e of ents)if(e.hp>0){const x=Math.max(0,Math.min(LADO-1,e.x/CEL|0)),y=Math.max(0,Math.min(LADO-1,e.y/CEL|0));baldes[y*LADO+x].push(e)}}
procura=(e,alc)=>{let m=null,md=alc;const R=alc+50,x0=Math.max(0,(e.x-R)/CEL|0),x1=Math.min(LADO-1,(e.x+R)/CEL|0),y0=Math.max(0,(e.y-R)/CEL|0),y1=Math.min(LADO-1,(e.y+R)/CEL|0);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l=baldes[y*LADO+x];if(l)for(const o of l)if(inimigo(o.t,e.t)&&o.hp>0){const d=raio(e,o);if(d<md&&!(o.k==='mur'&&d>alc*.4)&&!oculto(o)&&podeAtingir(e,o)){md=d;m=o}}}
 return m};
// florestas escondem a infantaria
const _deteccao=deteccao;
deteccao=function(){_deteccao();for(const e of ents)if(e.u&&INFANTARIA.has(e.k))e.mata=naMata(e)&&!ents.some(o=>inimigo(o.t,e.t)&&o.hp>0&&Math.abs(o.x-e.x)<4*T&&Math.abs(o.y-e.y)<4*T)};
const _oculto=oculto;
oculto=e=>!!_oculto(e)||!!(e.u&&e.mata&&!(e.revelado>0));
// cobertura: mata, muros, rochas e posição defensiva
function coberto(e){
 if(!e.u||!INFANTARIA.has(e.k))return 0;
 if(naMata(e))return .35;
 const cx=e.x/T|0,cy=e.y/T|0;
 for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const X=cx+x,Y=cy+y;if(X>=0&&Y>=0&&X<N&&Y<N&&ocup[Y*N+X]&&!agua(X,Y))return .3}
 return e.ordem==='manter'?.2:0;
}
const _ferir2=ferir;
ferir=function(a,dano,de){_ferir2(a,dano*(1-coberto(a)),de)};
// terreno alto dá alcance
const _passoUnidade3=passoUnidade;
passoUnidade=function(e,dt){const d=UT[e.t][e.k],alto=d.dmg&&!U[e.k].voa&&!U[e.k].nav&&noAlto(e);if(alto)d.alc+=1.5;_passoUnidade3(e,dt);if(alto)d.alc-=1.5};
// bombas, artilharia e superarmas derrubam pontes
const _passoGolpes2=passoGolpes;
passoGolpes=function(dt){for(const s of golpes)if(s.em<=dt&&!s.emp)danoPontes(s.x,s.y,s.r,s.dano);_passoGolpes2(dt)};
const _passo2=passo;
passo=function(dt){
 montaBaldes();passoPontes(dt);
 const area=tiros.filter(t=>t.area);
 _passo2(dt);
 for(const t of area)if(t.fim)danoPontes(t.tx,t.ty,t.area,t.dano);
 // separação entre navios
 const n=ents.filter(e=>e.u&&U[e.k].nav&&e.hp>0);
 for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++){const a=n[i],b=n[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=a.r+b.r;if(d<m){const f=(m-d)*.25;
  for(const [o,s] of [[a,-1],[b,1]]){const X=o.x+dx/d*f*s,Y=o.y+dy/d*f*s+(dx||dy?0:s);if(X>0&&Y>0&&X<W&&Y<W&&!gradeNav[(Y/T|0)*N+(X/T|0)]){o.x=X;o.y=Y}}}}
};
// formações
const FORMACOES=['bloco','linha','cunha','coluna'];let formacao='bloco';
const _ordenar2=ordenar;
ordenar=function(lista,alvo,x,y,soMover,fila){
 const m=lista.filter(e=>e.u&&e.t===0&&e.hp>0).sort((a,b)=>POSTO[a.k]-POSTO[b.k]);
 if(formacao==='bloco'||alvo||m.length<3)return _ordenar2(lista,alvo,x,y,soMover,fila);
 const cx=m.reduce((n,e)=>n+e.x,0)/m.length,cy=m.reduce((n,e)=>n+e.y,0)/m.length;let fx0=x-cx,fy0=y-cy;const l=Math.hypot(fx0,fy0)||1;fx0/=l;fy0/=l;
 m.forEach((e,i)=>{let f,lado;
  if(formacao==='linha'){const por=Math.min(m.length,16);f=-(i/por|0)*44;lado=(i%por-(por-1)/2)*34}
  else if(formacao==='coluna'){f=-(i>>1)*40;lado=(i%2?1:-1)*18}
  else{const k=Math.ceil(i/2);f=-k*36;lado=(i%2?1:-1)*k*34}
  const o={alvo:null,x:Math.max(10,Math.min(W-10,x+fx0*f-fy0*lado)),y:Math.max(10,Math.min(W-10,y+fy0*f+fx0*lado)),soMover};
  if(fila&&e.ordem!=='parado')(e.ordens=e.ordens||[]).push(o);else{e.ordens=[];aplica(e,null,o.x,o.y,soMover)}});
 fx.push({x,y,v:.5,m:soMover?'#9cf':'#9f6',r:16});som('ordem');fala('mover');
};
const _atualizaPainel2=atualizaPainel;
atualizaPainel=function(){
 _atualizaPainel2();
 const bot=$('botoes'),e=sel[0];
 if(e&&e.t===0&&!colocando&&!mira&&!patrulhando){
  if(sel.filter(s=>s.u).length>2&&!bot.querySelector('[data-x=form]'))botao('Formação: '+formacao,'',()=>{formacao=FORMACOES[(FORMACOES.indexOf(formacao)+1)%4];painel()},false,null,'y').dataset.x='form';
  if(e.k==='bar'&&e.dentro&&e.dentro.length&&!bot.querySelector('[data-x=sair]'))botao(`Desembarcar (${e.dentro.length})`,'',()=>{desembarca(e);painel()},false,null,'u').dataset.x='sair';
  if(e.mun!==undefined&&!$('info').innerHTML.includes('munição'))$('info').innerHTML+=` · munição ${e.mun}/${U[e.k].mun}`;
 }
};
// construção: estaleiro na água; nada sobre morros, matas ou pontes
const _podeColocar=podeColocar;
podeColocar=function(cx,cy,s){
 if(colocando==='est'){mapaOcup();return sitioNaval(cx,cy)&&[[0,0],[2,2],[1,1]].every(([x,y])=>visto[(cy+y)*N+cx+x])&&!ents.some(e=>e.u&&Math.abs(e.x-(cx+1.5)*T)<48&&Math.abs(e.y-(cy+1.5)*T)<48)}
 if(!_podeColocar(cx,cy,s))return false;
 for(let y=0;y<s;y++)for(let x=0;x<s;x++)if(floresta[(cy+y)*N+cx+x]||ponteEm(cx+x,cy+y)||alturaChao((cx+x+.5)*T,(cy+y+.5)*T)>4)return false;
 return true;
};
const _usaPoder=usaPoder;
usaPoder=function(t,k,x,y){if(k==='par'&&(x<0||y<0||x>=W||y>=W||agua(x/T|0,y/T|0))){if(!t)avisar('Paraquedistas precisam de terra firme');return}_usaPoder(t,k,x,y)};
// ----- animação -----
const _tela=tela;
tela=function(x,y,z){return _tela(x,y+alturaChao(x,z),z)};
const _solo=solo;
solo=function(px,py){let p=_solo(px,py);const h=alturaChao(p.x,p.y);if(h){planoChao.constant=-h;p=_solo(px,py);planoChao.constant=0}return p};
let cacos=[];const caco=new THREE.BoxGeometry(1,1,1),corCaco=mat('#35312b',4);
function estilhaca(x,z,n,tam){for(let i=0;i<n&&cacos.length<160;i++){const o=new THREE.Mesh(caco,corCaco);o.scale.setScalar(1.5+Math.random()*tam);o.position.set(x,8,z);cena.add(o);cacos.push({o,vx:(Math.random()-.5)*150,vy:60+Math.random()*130,vz:(Math.random()-.5)*150,t:2.5,y0:alturaChao(x,z)})}}
const _destroco=destroco;
destroco=function(o,e){
 estilhaca(e.x,e.y,e.b?22:INFANTARIA.has(e.k)?0:8,e.b?5:3);
 const r=_destroco(o,e);
 if(r&&e.b){o.obra.scale.y=1;o.obra.rotation.z=0;o.caindo=0}
 if(r&&U[e.k]&&U[e.k].nav){o.afundando=1}
 return r;
};
const _limpaCena3=limpaCena;
limpaCena=function(){for(const c of cacos)cena.remove(c.o);cacos=[];_limpaCena3()};
const _atualizaCena3=atualizaCena;
atualizaCena=function(dt){
 _atualizaCena3(dt);atualizaPontes();
 for(const e of ents){const o=objs.get(e.id);if(!o)continue;
  if(!e.u){o.position.y=alturaChao(e.x,e.y);continue}
  if(!(e.queda>0))o.position.y=alturaChao(e.x,e.y);
  if(e.coice>0){e.coice-=dt;const k=Math.max(0,e.coice/.16);if(o.torre)o.torre.position.x=(o.torre.x0===undefined?(o.torre.x0=o.torre.position.x):o.torre.x0)-k*3;else if(INFANTARIA.has(e.k))o.rotation.z=k*.14}
  if(U[e.k].nav){o.position.y=Math.sin(performance.now()/500+e.id)*.8;if(o.visible&&rodando&&e.cam&&e.cam.length&&Math.random()<dt*10)particula('flash',e.x-Math.cos(e.ang)*e.r,1,e.y-Math.sin(e.ang)*e.r,8,.7,2,2.5,12)}
  else if(o.pernas&&e.cam&&e.cam.length)o.position.y+=Math.abs(Math.sin(performance.now()/90+e.id))*1.4;
  if(o.aviao&&rodando){o.voo.position.y=e.ordem==='rearmar'&&!e.cam?14:96;if(o.visible&&e.cam&&Math.random()<dt*14)particula('fumaca',e.x-Math.cos(e.ang)*18,o.voo.position.y,e.y-Math.sin(e.ang)*18,5,.6,0,2)}
 }
 for(const d of destrocos){if(d.o.caindo!==undefined&&d.o.caindo<1){d.o.caindo=Math.min(1,d.o.caindo+dt*1.1);const k=d.o.caindo*d.o.caindo;d.o.obra.scale.y=1-.8*k;d.o.obra.rotation.z=.07*k;if(Math.random()<dt*18)particula('po',d.x+(Math.random()-.5)*60,8,d.z+(Math.random()-.5)*60,20,1,14,2.5,40)}
  if(d.o.afundando&&rodando){d.o.position.y-=dt*4;d.o.rotation.z+=dt*.08}}
 for(const c of cacos){c.t-=dt;c.vy-=300*dt;c.o.position.x+=c.vx*dt;c.o.position.y+=c.vy*dt;c.o.position.z+=c.vz*dt;c.o.rotation.x+=dt*7;c.o.rotation.z+=dt*5;
  if(c.o.position.y<c.y0+2){c.o.position.y=c.y0+2;c.vy*=-.3;c.vx*=.6;c.vz*=.6}if(c.t<=0)cena.remove(c.o)}
 cacos=cacos.filter(c=>c.t>0);
};
// minimapa com água e matas; ajuste automático de gráficos
let lento=0,media=.016;
const _desenha=desenha;
desenha=function(dt){
 _desenha(dt);
 const k=116/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(visto[y*N+x]){const p=ponteEm(x,y);if(p&&p.hp>0&&agua(x,y))mg.fillStyle='#b4a994';else if(agua(x,y))mg.fillStyle='#2c5767';else if(floresta[y*N+x])mg.fillStyle='#2f4a22';else continue;mg.fillRect(x*k,y*k,k+1,k+1)}
 for(const e of ents)if(enxerga(e)){mg.fillStyle=FAC[fac[e.t]].cor;const s=e.b?5:3;mg.fillRect(e.x/T*k-s/2,e.y/T*k-s/2,s,s)}
 if(rodando&&dt>0){media+=(dt-media)*.03;lento=media>.038?lento+dt:0;
  if(lento>6&&qualidade!=='baixa'){qualidade=qualidade==='alta'?'media':'baixa';$('oGraf').value=qualidade;aplicaQualidade();lento=0;avisar('Gráficos reduzidos para o jogo ficar fluido')}}
};
// ----- toque: pinça para aproximar e seleção por área -----
let modoArea=false;const dedos=new Map();let pinca=0;
hud.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')return;dedos.set(ev.pointerId,pos(ev));if(dedos.size===2){const [a,b]=[...dedos.values()];pinca=Math.hypot(a.x-b.x,a.y-b.y);arr=null}else if(modoArea&&arr)arr.toque=false});
hud.addEventListener('pointermove',ev=>{if(!dedos.has(ev.pointerId))return;dedos.set(ev.pointerId,pos(ev));if(dedos.size===2){const [a,b]=[...dedos.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinca&&d){zoom(pinca/d);pinca=d}arr=null}});
for(const t of ['pointerup','pointercancel'])hud.addEventListener(t,ev=>dedos.delete(ev.pointerId));
$('bArea').onclick=()=>{modoArea=!modoArea;$('bArea').classList.toggle('ativo',modoArea)};
$('bSolta').onclick=()=>{sel=[];colocando=null;alvoPoder=null;mira=patrulhando=false;painel()};
