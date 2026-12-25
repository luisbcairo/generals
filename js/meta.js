// ---------- fases novas, adversários, conquista, estatísticas, conquistas e replay ----------
const inimB=()=>ents.filter(e=>e.t===1&&e.b&&e.hp>0);
const base0=()=>vivos(0,'qg')[0];
function tropa(t,lista,x,y){return lista.map((k,i)=>unidade(k,t,x+(i%5)*34,y+(i/5|0)*34))}
function obraPronta(k,t,cx,cy){const p=predio(k,t,cx,cy,true);mapaOcup();return p}
MISSOES.push(
 {n:'6. Cabeça de praia',mapa:4,dif:0,texto:'O mar separa você do inimigo e a ponte caiu. Use o estaleiro e as barcaças (ou reconstrua a ponte) e destrua o Comando.',
  prepara(){din[0]=5000;mapaOcup();for(const p of pontes)p.hp=0;const s=sitioPerto(base0());if(s)obraPronta('est',0,s.cx,s.cy);obraPronta('qua',0,11,55);const est=vivos(0,'est')[0];if(est){mapaOcup();for(const k of ['bar','bar','lan']){const q=saida(est);const u=unidade(k,0,q.x,q.y);u.x+=Math.random()*30}}ia.prox=360},
  status:()=>'Destrua o Comando inimigo do outro lado do mar',venceu:()=>!vivos(1,'qg').length},
 {n:'7. Céu limpo',mapa:0,dif:1,texto:'O inimigo montou duas pistas aéreas. Destrua as duas.',
  prepara(){din[0]=4500;obraPronta('pis',1,49,4);obraPronta('pis',1,57,16);obraPronta('pis',0,9,57);obraPronta('qua',0,10,51);obraPronta('ger',0,2,50);obraPronta('ger',0,13,60);tropa(0,['caca','caca','bomb','fog','fog'],300,1650);tropa(1,['caca','caca'],1650,300)},
  status:()=>`Pistas inimigas: ${vivos(1,'pis').length}`,venceu:()=>!vivos(1,'pis').length},
 {n:'8. Comboio',mapa:0,dif:1,texto:'Leve pelo menos 2 dos 4 caminhões ao posto de socorro, marcado no objetivo (canto superior esquerdo).',
  prepara(){semBaseInimiga();const q=base0();tropa(0,['rep','rep','rep','rep'],q.x+100,q.y-120).forEach(u=>u.carga8=1);tropa(0,['tan','tan','fuz','fuz','fog','fog','apc'],q.x+90,q.y-200);
   for(const [x,y] of [[20,36],[30,24],[40,14],[14,20]]){guarda(x,y,['fuz','fuz','fog']);}guarda(26,28,['tan','tan']);tempoObj=0},
  status:()=>`Entregues: ${tempoObj}/2 · caminhões vivos: ${ents.filter(e=>e.carga8&&e.hp>0).length}`,
  venceu:()=>tempoObj>=2,perdeu:()=>tempoObj+ents.filter(e=>e.carga8&&e.hp>0).length<2},
 {n:'9. Operação noturna',mapa:2,dif:1,texto:'Sem reforços. Infiltre-se pelas matas e destrua os três geradores inimigos.',
  prepara(){semBaseInimiga();cicloDia=true;relogio=180;const q=base0();tropa(0,['fur','fur','fur','fur','ati','ati','fog','fog','med','med'],q.x+110,q.y-160);
   for(const [x,y] of [[30,20],[46,26],[52,12]]){obraPronta('ger',1,x,y);guarda(x-1,y+3,['fuz','fuz','fog'])}obraPronta('tor',1,44,22);ia.prox=1e9;din[0]=0},
  status:()=>`Geradores: ${vivos(1,'ger').length} · tropas: ${vivos(0).filter(e=>e.u&&UT[0][e.k].dmg).length}`,
  venceu:()=>!vivos(1,'ger').length,perdeu:()=>!vivos(0).some(e=>e.u&&UT[0][e.k].dmg)},
 {n:'10. Último bastião',mapa:2,dif:2,texto:'Todas as forças inimigas vêm de uma vez. Resista por 8 minutos.',
  prepara(){semBaseInimiga();din[0]=8000;obraPronta('ger',0,2,50);obraPronta('ger',0,13,60);obraPronta('qua',0,10,51);obraPronta('fab',0,10,57);obraPronta('tor',0,13,52);obraPronta('tor',0,8,48);tempoObj=480;proxOnda=45;onda=0},
  status:()=>`Resista: ${Math.ceil(tempoObj)}s · onda ${onda}`,passo(dt){tempoObj-=dt;ondas(dt,55)},venceu:()=>tempoObj<=0}
);
// lugar para estaleiro mais próximo de um ponto
function sitioPerto(de){mapaOcup();let m=null,md=1e9;for(let cy=0;cy<N-3;cy++)for(let cx=0;cx<N-3;cx++){const d=Math.hypot((cx+1.5)*T-de.x,(cy+1.5)*T-de.y);if(d<md&&sitioNaval(cx,cy)){md=d;m={cx,cy}}}return m}
// ----- personalidades do adversário -----
const PERS={equilibrado:{n:'Equilibrado',espera:1,onda:0,renda:0},agressivo:{n:'Agressivo',espera:.6,onda:-2,renda:0},defensivo:{n:'Defensivo',espera:1.5,onda:4,renda:0,torres:5},economico:{n:'Economista',espera:1.25,onda:0,renda:6,coletores:4,refinarias:2}};
let pers='equilibrado';
const _pensaIA2=pensaIA;
pensaIA=function(){
 const p=PERS[pers],qg=vivos(1,'qg')[0];
 if(qg){
  din[1]+=p.renda*DIF[dif].renda;
  const eng=vivos(1,'eng')[0],livreEng=eng&&!ents.some(e=>e.t===1&&e.b&&e.feito<1);
  if(p.coletores&&vivos(1,'col').length<p.coletores&&!qg.fila.length&&din[1]>UT[1].col.c){din[1]-=UT[1].col.c;qg.fila.push('col')}
  const ergue=(k,cx,cy)=>{din[1]-=B[k].c;const b=predio(k,1,cx,cy,false);mapaOcup();eng.ordem='obra';eng.alvo=b;eng.cam=null};
  const emVolta=k=>{if(!livreEng||din[1]<B[k].c)return false;for(let n=0;n<80;n++){const cx=qg.cx-10+(Math.random()*16|0),cy=qg.cy-3+(Math.random()*16|0);if(livre(cx,cy,B[k].s)){ergue(k,cx,cy);return true}}return false};
  if(p.torres&&relogio>90&&vivos(1,'tor').length<p.torres&&tem(1,'qua'))emVolta('tor');
  else if(p.refinarias&&relogio>150&&vivos(1,'ref').length<p.refinarias)emVolta('ref');
  else if(dif>0&&relogio>280&&tem(1,'fab')&&!vivos(1,'pis').length&&din[1]>B.pis.c+300)emVolta('pis');
  else if(temAgua()&&relogio>160&&tem(1,'qua')&&!vivos(1,'est').length&&livreEng&&din[1]>B.est.c){const s=sitioPerto(qg);if(s)ergue('est',s.cx,s.cy)}
  for(const [casa,opc,max] of [['pis',['caca','bomb'],4],['est',['lan','des','sub'],5]]){const b=vivos(1,casa).find(e=>e.feito===1&&!e.fila.length);
   if(b&&vivos(1).filter(e=>opc.includes(e.k)).length<max){const k=opc[Math.random()*opc.length|0];if(din[1]>=item(1,k).c){din[1]-=item(1,k).c;b.fila.push(k)}}}
  const caida=pontes.find(q=>q.hp<=0&&!q.obra);if(caida&&livreEng&&eng.ordem==='parado'&&din[1]>400&&relogio>120){ir(eng,caida.x,caida.y);eng.ordem='mover'}
 }
 _pensaIA2();
};
// ----- conquista de território -----
const REGIOES=[['Serra do Norte',2,1],['Porto Frio',4,1],['Capital inimiga',0,2],['Vale Seco',0,1],['Planalto Central',2,1],['Costa Leste',4,2],['Sua capital',0,0],['Baixada do Rio',1,0],['Campos do Sul',5,0]];
const INICIO=()=>({dono:[1,1,1,1,1,1,0,1,1],vets:[],alvo:-1,batalhas:0});
const conquista=()=>ler('fronteira-conquista',null)||INICIO();
const vizinhos=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(j=>j>=0&&j<9);
function listaRegioes(){
 const c=conquista(),el=$('conquista');el.innerHTML=`<p>Tome a capital inimiga, uma região vizinha por vez. Cada região sua rende bônus inicial. Veteranos vivos seguem com você (${c.vets.length} agora).</p><div id="regioes"></div><button id="bZera">Recomeçar</button>`;
 REGIOES.forEach(([nome,,dif0],i)=>{const b=document.createElement('button'),meu=!c.dono[i],pode=!meu&&vizinhos(i).some(j=>!c.dono[j]);
  b.innerHTML=`<b>${nome}</b><br><small>${meu?'Sua':['fácil','médio','difícil'][dif0]}</small>`;b.className=meu?'meu':'';b.disabled=!pode;
  b.onclick=()=>{const c2=conquista();c2.alvo=i;gravar('fronteira-conquista',c2);comecar(dif0)};$('regioes').appendChild(b)});
 $('bZera').onclick=()=>{gravar('fronteira-conquista',INICIO());listaRegioes()};
}
function preparaConquista(){
 const c=conquista(),q=base0(),terras=c.dono.filter(d=>!d).length;din[0]+=(terras-1)*300;
 c.vets.slice(0,12).forEach((v,i)=>{const u=unidade(v.k,0,q.x+90+(i%4)*34,q.y-60-(i/4|0)*34);u.nv=v.nv;u.xp=v.nv===2?7:3;u.max*=1+.2*v.nv;u.hp=u.max});
 tutOn=false;avisar('Batalha por '+REGIOES[c.alvo][0]);
}
function encerraConquista(venceu){
 const c=conquista();if(c.alvo<0)return '';c.batalhas++;const nome=REGIOES[c.alvo][0];let txt;
 if(venceu){c.dono[c.alvo]=0;c.vets=vivos(0).filter(e=>e.u&&e.nv>0&&!U[e.k].nav&&!U[e.k].voa&&e.k!=='her').sort((a,b)=>b.nv-a.nv).slice(0,12).map(e=>({k:e.k,nv:e.nv}));
  txt=`${nome} agora é sua. ${c.vets.length} veteranos seguem com você.`;if(c.alvo===2){txt='A capital inimiga caiu. A guerra é sua!';trofeu('imperador');gravar('fronteira-conquista',INICIO());return txt}}
 else{c.vets=[];const perde=[0,1,2,3,4,5,7,8].filter(i=>!c.dono[i]);if(perde.length){const i=perde[Math.random()*perde.length|0];c.dono[i]=1;txt=`O ataque falhou e o inimigo retomou ${REGIOES[i][0]}.`}else txt='O ataque a '+nome+' falhou.'}
 c.alvo=-1;gravar('fronteira-conquista',c);return txt;
}
// ----- estatísticas e conquistas -----
let est;
const novaEst=()=>({abates:0,perdas:0,predios:0,prod:0,serie:[],prox:0});
const valor=t=>ents.reduce((n,e)=>n+(e.t===t&&e.hp>0&&e.u&&U[e.k].dmg?U[e.k].c:0),0);
const TROFEUS={vitoria:['Primeira vitória','Vença uma batalha'],rapido:['Guerra relâmpago','Vença em menos de 8 minutos'],general:['Alto comando','Vença na dificuldade General'],
 almirante:['Almirante','Tenha 5 navios ao mesmo tempo'],asas:['Ás dos céus','Tenha 4 aviões ao mesmo tempo'],cem:['Cem abates','Destrua 100 unidades numa partida'],
 intocado:['Sem baixas','Vença sem perder nenhum prédio'],onda10:['Muralha','Chegue à onda 10 na sobrevivência'],coronel:['Coronel','Alcance a patente máxima'],imperador:['Conquistador','Tome a capital inimiga']};
const trofeus=()=>ler('fronteira-trofeus',{});
function trofeu(k){const t=trofeus();if(t[k])return;t[k]=1;gravar('fronteira-trofeus',t);avisar('Conquista desbloqueada: '+TROFEUS[k][0]);som('pronto')}
function listaTrofeus(){const t=trofeus();$('trofeus').innerHTML=Object.entries(TROFEUS).map(([k,[n,d]])=>`<div class="${t[k]?'meu':''}">${t[k]?'★':'☆'} <b>${n}</b>: ${d}</div>`).join('')}
const _ferir3=ferir;
ferir=function(a,dano,de){const v=a.hp;_ferir3(a,dano,de);if(v>0&&a.hp<=0&&est){if(a.t===1){a.b?est.predios++:est.abates++}else if(!a.b)est.perdas++;else est.perdeuPredio=1}};
let gravacao=[],proxQuadro=0;
const _passo3=passo;
passo=function(dt){
 _passo3(dt);if(!est)return;
 if(relogio>=proxQuadro){proxQuadro=relogio+1;gravacao.push(ents.map(e=>[e.id,e.k,e.t,Math.round(e.x),Math.round(e.y),+(e.ang||0).toFixed(1),Math.round(e.hp),Math.round(e.max),e.b?[e.cx,e.cy,e.feito]:0]));if(gravacao.length>2400)gravacao.shift()}
 if(relogio>=est.prox){est.prox=relogio+5;est.serie.push([valor(0),valor(1)]);
  if(vivos(0).filter(e=>e.u&&U[e.k].nav).length>=5)trofeu('almirante');if(vivos(0).filter(e=>e.u&&U[e.k].aviao).length>=4)trofeu('asas');
  if(est.abates>=100)trofeu('cem');if(modo==='sobrevivencia'&&onda>=10)trofeu('onda10');if(G[0].rank>=6)trofeu('coronel')}
};
function grafico(cv2){
 const c=cv2.getContext('2d'),s=est.serie,w=cv2.width,h=cv2.height,max=Math.max(1000,...s.flat());c.fillStyle='#0008';c.fillRect(0,0,w,h);
 for(const t of [0,1]){c.strokeStyle=FAC[fac[t]].cor;c.lineWidth=2;c.beginPath();s.forEach((p,i)=>{const x=i/Math.max(1,s.length-1)*(w-8)+4,y=h-4-p[t]/max*(h-20);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
 c.fillStyle='#c9c7b4';c.font='11px system-ui';c.fillText('Força do exército ao longo da partida',6,12);
}
const _encerra=encerra;
encerra=function(venceu){
 if(venceu){trofeu('vitoria');if(relogio<480)trofeu('rapido');if(dif===2)trofeu('general');if(!est.perdeuPredio)trofeu('intocado')}
 const regiao=modo==='conquista'?encerraConquista(venceu):'';
 _encerra(venceu);
 const d=$('capa').firstElementChild,ex=document.createElement('div');
 ex.innerHTML=`${regiao?`<p><b>${regiao}</b></p>`:''}<p>Unidades destruídas: ${est.abates} · prédios destruídos: ${est.predios} · suas baixas: ${est.perdas}</p><canvas id="graf" width="460" height="140"></canvas><p><button id="bReplay">Assistir replay</button></p>`;
 d.insertBefore(ex,d.querySelector('button'));grafico($('graf'));$('bReplay').onclick=iniciaReplay;
};
// ----- replay (refaz a partida a partir de fotos tiradas a cada segundo) -----
let replay=null;
function iniciaReplay(){
 if(!gravacao.length)return;replay={t:0,vel:4,pausa:false,objs:new Map(),capa:$('capa').innerHTML};
 $('capa').style.display='none';$('replay').style.display='flex';limpaCena();tiros=[];fx=[];golpes=[];sel=[];visto.fill(1);focaBase();
}
function sairReplay(){const h=replay.capa;replay=null;ents=[];$('replay').style.display='none';$('capa').innerHTML=h;$('capa').style.display='flex';grafico($('graf'));$('bReplay').onclick=iniciaReplay}
function quadroReplay(dt){
 if(!replay.pausa)replay.t=Math.min(gravacao.length-1,replay.t+dt*replay.vel);
 const i=Math.floor(replay.t),f=replay.t-i,a=gravacao[i],b=gravacao[Math.min(i+1,gravacao.length-1)],prox=new Map(b.map(r=>[r[0],r]));
 ents=a.map(r=>{const [id,k,t,x,y,ang,hp,max,pb]=r,n=prox.get(id)||r;let e=replay.objs.get(id);
  if(!e){e={id,k,t,fila:[],nv:0,prog:0,carga:0,dentro:[],r:pb?B[k].s*T/2:U[k].r};if(pb){e.b=1;e.cx=pb[0];e.cy=pb[1]}else e.u=1;replay.objs.set(id,e)}
  e.x=x+(n[3]-x)*f;e.y=y+(n[4]-y)*f;e.ang=ang;e.hp=hp;e.max=max;if(pb)e.feito=pb[2];else e.cam=n[3]!==x||n[4]!==y?[{x:n[3],y:n[4]}]:null;return e});
 vis.fill(1);$('rTempo').textContent=`${Math.floor(replay.t/60)}:${String(Math.floor(replay.t%60)).padStart(2,'0')} · ${replay.vel}x`;
}
const _desenha2=desenha;
desenha=function(dt){if(replay){const r=rodando;quadroReplay(dt);rodando=!replay.pausa;_desenha2(dt);rodando=false;return}_desenha2(dt)};
const _enxerga2=enxerga;
enxerga=e=>replay?true:_enxerga2(e);
// ----- ligações -----
const _novo2=novo;
novo=function(){est=novaEst();gravacao=[];proxQuadro=0;replay=null;_novo2()};
const _preparaModo=preparaModo;
preparaModo=function(){
 if(modo==='conquista'){preparaConquista();mapaOcup();visao();return}
 _preparaModo();
};
const _comecar=comecar;
comecar=function(d){
 pers=$('selPers').value;if(pers==='sorte'){const l=Object.keys(PERS);pers=l[Math.random()*l.length|0]}
 if(modo==='conquista'){const c=conquista();if(c.alvo<0){location.reload();return}$('selMapa').value=REGIOES[c.alvo][1]}
 else if(modo==='campanha')pers='equilibrado';
 formacao='bloco';
 _comecar(d);
 const p=PERS[pers];ia.prox*=p.espera;ia.tam=Math.max(2,ia.tam+p.onda);
 if(modo==='campanha'&&missao===8)cicloDia=true;
};
const _extraSalva=extraSalva;
extraSalva=()=>({..._extraSalva(),pontes:pontes.map(p=>[p.hp,p.obra||0,p.conserto||0]),pers,est,formacao});
const _extraCarrega=extraCarrega;
extraCarrega=function(x){_extraCarrega(x);(x.pontes||[]).forEach(([hp,obra,c],i)=>{if(pontes[i])Object.assign(pontes[i],{hp,obra,conserto:c})});pers=x.pers||'equilibrado';est=x.est||novaEst();formacao=x.formacao||'bloco';gravacao=[];proxQuadro=0;mapaOcup()};
document.querySelectorAll('[data-modo]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.modo==='conquista';$('conquista').style.display=c?'block':'none';if(c){listaRegioes();document.querySelectorAll('button[data-dif]').forEach(o=>o.style.display='none')}}));
$('bTrofeus').onclick=()=>{const v=$('trofeus').style.display==='block';listaTrofeus();$('trofeus').style.display=v?'none':'block'};
$('rPausa').onclick=()=>{replay.pausa=!replay.pausa;$('rPausa').textContent=replay.pausa?'Continuar':'Pausar'};
$('rVel').onclick=()=>replay.vel=replay.vel>=16?1:replay.vel*2;
$('rBarra').oninput=e=>replay.t=+e.target.value/1000*(gravacao.length-1);
$('rSair').onclick=sairReplay;
// marca do posto de socorro na missão do comboio
const POSTO_SOCORRO={x:5.5*T,y:5.5*T};
const marcaSocorro=new THREE.Group();cena.add(marcaSocorro);
{const anel=new THREE.Mesh(new THREE.RingGeometry(130,142,48),new THREE.MeshBasicMaterial({color:'#7dffa0',transparent:true,opacity:.7,depthWrite:false}));anel.rotation.x=-Math.PI/2;anel.position.y=2;marcaSocorro.add(anel);
 const branco=new THREE.MeshBasicMaterial({color:'#f4f4ee'}),verm=new THREE.MeshBasicMaterial({color:'#d22'});caixa3(marcaSocorro,3,70,3,branco,0,35,0);caixa3(marcaSocorro,30,20,2,branco,17,60,0);caixa3(marcaSocorro,14,5,3,verm,17,60,0);caixa3(marcaSocorro,5,14,3,verm,17,60,0)}
marcaSocorro.position.set(POSTO_SOCORRO.x,0,POSTO_SOCORRO.y);
const temSocorro=()=>modo==='campanha'&&missao===7&&!replay;
const _atualizaCena4=atualizaCena;
atualizaCena=function(dt){_atualizaCena4(dt);marcaSocorro.visible=temSocorro()};
const _desenha3=desenha;
desenha=function(dt){_desenha3(dt);if(temSocorro()){const k=116/N;mg.strokeStyle='#7dffa0';mg.lineWidth=2;mg.beginPath();mg.arc(POSTO_SOCORRO.x/T*k,POSTO_SOCORRO.y/T*k,7,0,7);mg.stroke()}};
MISSOES[7].texto='Leve pelo menos 2 dos 4 caminhões ao posto de socorro, no anel verde do canto superior esquerdo.';
MISSOES[7].passo=function(){const e=ents.find(e=>e.carga8&&e.hp>0&&dist(e,POSTO_SOCORRO)<140);if(!e)return;tempoObj++;ents.splice(ents.indexOf(e),1);sel=sel.filter(s=>s!==e);painel();avisar('Caminhão entregue');som('pronto')};
