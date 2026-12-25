// ---------- etapa 1: movimento, ordens, ícones, tutorial, salvar e opções ----------
let patrulhando=false,velJogo=1,qualidade='alta',volume=.5,tut=0,tutOn=true;
const vivo=e=>e&&e.hp>0;
// caminho mais reto: elimina pontos intermediários quando há linha livre
function linhaLivre(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/8);
 for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
  for(const [dx,dy] of [[-9,-9],[9,-9],[-9,9],[9,9]]){const X=(x+dx)/T|0,Y=(y+dy)/T|0;if(X<0||Y<0||X>=N||Y>=N||ocup[Y*N+X])return false}}
 return true}
function alisa(ini,p){const r=[];let de=ini,i=0;while(i<p.length){let j=Math.min(p.length-1,i+14);while(j>i&&!linhaLivre(de,p[j]))j--;r.push(p[j]);de=p[j];i=j+1}return r}
// destrava quem ficou preso em outra unidade ou quina
function destrava(e,dt){
 if(!e.cam||!e.cam.length){e.marca=null;return}
 if(!e.marca){e.marca={x:e.x,y:e.y,t:0,n:0};return}
 const m=e.marca;m.t+=dt;if(m.t<.8)return;
 if(Math.hypot(e.x-m.x,e.y-m.y)<U[e.k].vel*.2){
  const fim=e.cam[e.cam.length-1];
  if(Math.hypot(fim.x-e.x,fim.y-e.y)<70){e.cam=[]}
  else{const a=Math.atan2(fim.y-e.y,fim.x-e.x)+(Math.random()<.5?1:-1)*1.6,p={x:e.x+Math.cos(a)*36,y:e.y+Math.sin(a)*36};
   const resto=rota(e,fim.x,fim.y);e.cam=linhaLivre(e,p)?[p,...resto]:resto;if(++m.n>5){e.cam=[];m.n=0}}
 }else m.n=0;
 m.x=e.x;m.y=e.y;m.t=0;
}
function escolta(e,dt){
 const g0=e.guia;if(!vivo(g0)){e.ordem='parado';e.guia=null;e.cam=null;return}
 const d=UT[e.t][e.k],a=d.dmg?procura(e,d.alc*T):null;
 if(a&&raio(e,a)>=(d.min||0)*T){e.cam=null;atira(e,a);return}
 if(dist(e,g0)>75){e.rt=(e.rt||0)-dt;if(!e.cam||!e.cam.length||e.rt<=0){e.cam=rumo(e,g0);e.rt=1}anda(e,dt)}else e.cam=null;
}
function proximaOrdem(e){
 if(e.ordem!=='parado'||!e.ordens||!e.ordens.length)return;
 const o=e.ordens.shift();aplica(e,o.alvo&&vivo(o.alvo)?o.alvo:o.alvo&&o.alvo.mina?o.alvo:null,o.x,o.y,o.soMover);
}
function manterPosicao(){for(const s of sel)if(s.u&&s.t===0){s.ordem='manter';s.cam=null;s.ordens=[];s.patr=null;s.guia=null;s.avanco=0}avisar('Mantendo posição')}
function parar(){for(const s of sel)if(s.u&&s.t===0){s.ordem='parado';s.cam=null;s.mina=null;s.avanco=0;s.prox=null;s.ordens=[];s.patr=null;s.guia=null}}
function patrulha(x,y){for(const e of sel)if(e.u&&e.t===0&&UT[0][e.k].dmg){e.ordens=[];e.guia=null;e.prox=null;e.patr=[{x:e.x,y:e.y},{x,y}];e.ordem='avancar';e.avanco=1;ir(e,x,y)}
 fx.push({x,y,v:.5,m:'#fd5',r:18});som('ordem')}
// ----- ícones tirados dos próprios modelos 3D -----
const ICO={};
function geraIcones(){
 const c=new THREE.Scene();c.add(new THREE.HemisphereLight(0xffffff,0x444433,.9));const l=new THREE.DirectionalLight(0xffeecc,.9);l.position.set(-1,2,1);c.add(l);
 const cam2=new THREE.PerspectiveCamera(30,1,1,2000),antes=fogData.slice(),sombras=ren.shadowMap.enabled;
 fogData.fill(255);fogTex.needsUpdate=true;ren.setPixelRatio(1);ren.setSize(80,80,false);ren.setClearColor(0,0);const fundo=cena.background;
 const foto=(chave,obj)=>{c.add(obj);const cx=new THREE.Box3().setFromObject(obj),ctr=cx.getCenter(new THREE.Vector3()),tam=cx.getSize(new THREE.Vector3()),r=Math.max(tam.x,tam.y,tam.z);
  cam2.position.set(ctr.x+r*1.1,ctr.y+r*.95,ctr.z+r*1.2);cam2.lookAt(ctr);ren.render(c,cam2);ICO[chave]=cv.toDataURL();c.remove(obj)};
 for(const k in U)foto(k,modeloUnidade({k,t:0,id:1}));
 for(const k in B)foto(k,modeloPredio({k,t:0,cx:0,cy:0}));
 fogData.set(antes);fogTex.needsUpdate=true;tamanho();
}
const DESC={eng:'Constrói e repara prédios',col:'Leva minério para o Comando ou a Refinaria',fuz:'Barato. Bom contra infantaria e acerta helicópteros',fog:'Forte contra blindados, prédios e helicópteros',
 tan:'Linha de frente resistente. Não atinge o ar',art:'Longo alcance em área. Não atira de perto',hel:'Voa sobre obstáculos. Vulnerável a antiaéreas',ati:'Longo alcance contra infantaria',bug:'Muito rápido. Ideal para caçar coletores',
 qg:'Seu centro de comando',qua:'Treina infantaria',fab:'Produz veículos e helicópteros',tor:'Defesa contra alvos terrestres',taa:'Defesa contra helicópteros',ger:'Fornece energia',ref:'Ponto extra para entregar minério',sup:'Ataque devastador com recarga',
 bli:'+25% de vida para suas unidades',tel:'+1 de alcance',mun:'+20% de dano'};
const TECLAS=['q','e','r','t','f','g','z','x','c','v'];
// ----- tutorial -----
const PASSOS=[
 ['Selecione o Engenheiro (capacete amarelo)',()=>sel.some(e=>e.k==='eng')],
 ['Construa um Quartel perto da base',()=>tem(0,'qua')],
 ['No Quartel, treine até ter 4 soldados',()=>vivos(0).filter(e=>e.k==='fuz'||e.k==='fog').length>=4],
 ['Construa um Gerador para não faltar energia',()=>tem(0,'ger')],
 ['Construa uma Torre de defesa',()=>tem(0,'tor')],
 ['Selecione o exército e mande avançar com o botão direito',()=>vivos(0).some(e=>e.ordem==='avancar')]
];
function atualizaTutorial(){
 const t=$('tut');if(!tutOn||!rodando&&!fim&&$('capa').style.display!=='none'){t.style.display='none';return}
 while(tut<PASSOS.length&&PASSOS[tut][1]())tut++;
 if(tut>=PASSOS.length){t.style.display='none';if(tutOn){tutOn=false;avisar('Tutorial concluído')}return}
 t.style.display='block';const h=`<b>Tutorial ${tut+1}/${PASSOS.length}</b><br>${PASSOS[tut][0]}`;
 if($('tutTxt').innerHTML!==h)$('tutTxt').innerHTML=h;
}
// ----- salvar e carregar -----
const CHAVE='fronteira-save-1';
function salvar(){
 if(!ents||fim)return;
 const ref=v=>v&&v.mina?{m:minas.indexOf(v)}:v&&v.id?{i:v.id}:null;
 const dados={v:2,fac,mapa,dif,relogio,din,uid,ia,pesq,cam,tut,tutOn,golpes,minas:minas.map(m=>m.q),visto:visto.join(''),extra:extraSalva(),
  grupos:Object.fromEntries(Object.entries(grupos).map(([k,l])=>[k,l.map(e=>e.id)])),
  ents:ents.map(e=>{const o={...e};delete o.marca;o.alvo=ref(e.alvo);o.curando=null;if(e.dentro)o.dentro=e.dentro.map(u=>({...u,alvo:null,mina:null,guia:null,curando:null,marca:null,ordens:[]}));o.mina=ref(e.mina);o.guia=e.ordem==='entrar'?null:ref(e.guia);if(e.ordem==='entrar')o.ordem='parado';o.ordens=(e.ordens||[]).map(q=>({...q,alvo:ref(q.alvo)}));return o})};
 try{localStorage.setItem(CHAVE,JSON.stringify(dados));avisar('Partida salva neste navegador')}catch(err){avisar('Este navegador não permitiu salvar')}
}
function lerSave(){try{const d=JSON.parse(localStorage.getItem(CHAVE));return d&&d.v===2?d:null}catch(err){return null}}
function carregar(){
 const d=lerSave();if(!d)return;
 ligaSom();dif=d.dif;fac=d.fac;mapa=d.mapa;if(d.extra.mapaProprio)mapaProprio=d.extra.mapaProprio;modo=d.extra.modo;montaMapa();novo();
 relogio=d.relogio;din=d.din;uid=d.uid;ia=d.ia;golpes=d.golpes;cam=d.cam;tut=d.tut;tutOn=d.tutOn;
 d.minas.forEach((q,i)=>minas[i].q=q);for(let i=0;i<visto.length;i++)visto[i]=+d.visto[i];
 for(const t of [0,1])for(const k in d.pesq[t]){pesq[t][k]=true;for(const n in UT[t]){const u=UT[t][n];if(k==='bli')u.hp=Math.round(u.hp*1.25);if(k==='tel'&&u.alc)u.alc+=1;if(k==='mun'&&u.dmg)u.dmg*=1.2}}
 limpaCena();ents=d.ents;const por=new Map(ents.map(e=>[e.id,e]));
 const volta=r=>!r?null:'m' in r?minas[r.m]:por.get(r.i)||null;
 for(const e of ents){e.alvo=volta(e.alvo);e.mina=volta(e.mina);e.guia=volta(e.guia);e.ordens=(e.ordens||[]).map(q=>({...q,alvo:volta(q.alvo)}))}
 grupos=Object.fromEntries(Object.entries(d.grupos).map(([k,l])=>[k,l.map(i=>por.get(i)).filter(Boolean)]));
 sel=[];extraCarrega(d.extra);visao();for(let i=0;i<30;i++)atualizaNevoa();painel();$('capa').style.display='none';rodando=true;
}
// ----- opções -----
function aplicaQualidade(){
 const s=qualidade==='alta';ren.shadowMap.enabled=qualidade!=='baixa';sol.castShadow=ren.shadowMap.enabled;
 sol.shadow.mapSize.set(s?2048:1024,s?2048:1024);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}
 for(const k in MT)MT[k].needsUpdate=true;cena.traverse(o=>{if(o.material)o.material.needsUpdate=true});tamanho();
}
function guardaOpcoes(){try{localStorage.setItem('fronteira-opcoes',JSON.stringify({volume,velJogo,qualidade}))}catch(err){}}
function abreMenu(){
 if(fim||$('capa').style.display!=='none')return;
 const abrir=$('menu').style.display!=='flex';$('menu').style.display=abrir?'flex':'none';rodando=!abrir;$('bPausa').textContent='Pausar';
}
