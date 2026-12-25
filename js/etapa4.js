// ---------- etapa 4: campanha, sobrevivência, editor, clima, música e vozes ----------
let modo='livre',missao=0,onda=0,proxOnda=0,mapaProprio=null,clima='limpo',cicloDia=false,musicaLig=true,vozLig=true,tempoObj=0;
const ler=(k,p)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??p}catch(e){return p}},gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function semBaseInimiga(){for(const e of [...ents])if(e.t===1)ents.splice(ents.indexOf(e),1)}
function guarda(x,y,lista){lista.forEach((k,i)=>{const u=unidade(k,1,x*T+i%4*30,y*T+(i/4|0)*30);u.fixo=1;u.ordem=UT[1][k].dmg?'parado':'parado'})}
const inim=()=>ents.filter(e=>e.t===1&&e.hp>0);
const MISSOES=[
 {n:'1. Primeiro contato',mapa:0,dif:0,texto:'Uma patrulha inimiga montou um posto avançado no centro. Leve suas tropas e destrua o posto.',
  prepara(){semBaseInimiga();predio('tor',1,30,30,true);predio('qua',1,32,27,true);guarda(28,32,['fuz','fuz','fuz','fog']);const q=vivos(0,'qg')[0];for(let i=0;i<8;i++)unidade(i<5?'fuz':i<7?'fog':'tan',0,q.x+90+i%4*32,q.y-90-(i/4|0)*32);ia.prox=1e9},
  status:()=>`Alvos restantes: ${inim().filter(e=>e.b).length}`,venceu:()=>!inim().some(e=>e.b)},
 {n:'2. Rota de suprimentos',mapa:1,dif:0,texto:'Sem suprimentos não há guerra. Capture os três postos e mantenha-os por 60 segundos.',
  prepara(){ia.prox=240;ia.tam=4;tempoObj=60},
  status:()=>{const n=pontos.filter(p=>p.tipo==='ponto'&&p.dono===0).length;return `Postos: ${n}/3${n===3?' · manter '+Math.ceil(tempoObj)+'s':''}`},
  passo(dt){tempoObj=pontos.filter(p=>p.dono===0).length===3?tempoObj-dt:60},venceu:()=>tempoObj<=0},
 {n:'3. Linha de defesa',mapa:2,dif:1,texto:'O inimigo vem com tudo. Mantenha o Comando de pé por 7 minutos.',
  prepara(){semBaseInimiga();din[0]=4000;const q=vivos(0,'qg')[0];predio('tor',0,q.cx+6,q.cy-1,true);predio('ger',0,q.cx-1,q.cy+3,true);tempoObj=420;proxOnda=60;onda=0},
  status:()=>`Resista: ${Math.ceil(tempoObj)}s · onda ${onda}`,passo(dt){tempoObj-=dt;ondas(dt,70)},venceu:()=>tempoObj<=0},
 {n:'4. Contagem regressiva',mapa:0,dif:1,texto:'O inimigo concluiu uma superarma. Destrua-a antes que dispare.',
  prepara(){const q=vivos(1,'qg')[0];const s=predio('sup',1,q.cx-8,q.cy+2,true);s.carga=0;predio('ger',1,q.cx-4,q.cy+5,true);predio('ger',1,q.cx-1,q.cy+6,true);din[0]=5000;tempoObj=480},
  status:()=>`Disparo em ${Math.max(0,Math.ceil(tempoObj))}s`,passo(dt){tempoObj-=dt;const s=vivos(1,'sup')[0];if(s)s.carga=Math.min(SUPT-1,SUPT*(1-tempoObj/480))},venceu:()=>!vivos(1,'sup').length,perdeu:()=>tempoObj<=0},
 {n:'5. Ofensiva final',mapa:1,dif:2,texto:'Destrua o Comando inimigo e encerre a guerra.',
  prepara(){din[0]=3500},status:()=>'Destrua o Comando inimigo',venceu:()=>!vivos(1,'qg').length}
];
function ondas(dt,intervalo){
 proxOnda-=dt;if(proxOnda>0)return;onda++;proxOnda=intervalo;
 const n=3+onda*2,tipos=['fuz','fuz','fog'].concat(onda>2?['tan','bug','apc']:[],onda>4?['art','tan','hel']:[],onda>6?['dro','her']:[]);
 const q=vivos(0,'qg')[0];if(!q)return;const origens=[[58,10],[54,20],[40,6],[58,38]],o=origens[onda%origens.length];
 for(let i=0;i<Math.min(n,40);i++){let k=tipos[Math.random()*tipos.length|0];if(!podeProduzir(1,k))k='tan';if(k==='her'&&vivos(1,'her').length)k='tan';
  const u=unidade(k,1,(o[0]-i%6)*T,(o[1]+(i/6|0))*T);u.ordem='avancar';u.avanco=1;ir(u,q.x+(Math.random()-.5)*120,q.y+(Math.random()-.5)*120)}
 avisar('Onda '+onda+' a caminho');som('alerta');
}
function preparaModo(){
 if(modo==='sobrevivencia'){semBaseInimiga();onda=0;proxOnda=50;din[0]=3500;tutOn=false}
 if(modo==='campanha'){tutOn=missao===0&&tutOn&&false;MISSOES[missao].prepara();avisar(MISSOES[missao].texto);avisoT=8}
 mapaOcup();visao();
}
function passoModo(dt){
 if(modo==='sobrevivencia')ondas(dt,48);
 if(modo==='campanha'&&MISSOES[missao].passo)MISSOES[missao].passo(dt);
}
function checaFim(){
 if(!vivos(0,'qg').length)return encerra(false);
 if(modo==='sobrevivencia')return;
 if(modo==='campanha'){const m=MISSOES[missao];if(m.venceu()){gravar('fronteira-campanha',Math.max(ler('fronteira-campanha',0),missao+1));encerra(true)}else if(m.perdeu&&m.perdeu())encerra(false);return}
 if(!vivos(1,'qg').length)encerra(true);
}
let textoStatus=()=>modo==='campanha'?MISSOES[missao].status():modo==='sobrevivencia'?`Onda ${onda} · próxima em ${Math.ceil(proxOnda)}s · recorde ${ler('fronteira-recorde',0)}`:'';
// ----- música original e vozes -----
let proxNota=0,passoNota=0,ganhoMusica;
const ESCALA=[0,3,5,7,10],ACORDES=[45,45,41,43];
const hz=n=>440*Math.pow(2,(n-69)/12);
setInterval(()=>{
 if(!ac||!musicaLig||mudo||!rodando){proxNota=0;return}
 if(!ganhoMusica){ganhoMusica=ac.createGain();ganhoMusica.gain.value=.55;ganhoMusica.connect(saidaSom)}
 if(proxNota<ac.currentTime)proxNota=ac.currentTime+.05;
 const toca=(f,t,d,v,tipo)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ganhoMusica);o.start(t);o.stop(t+d)};
 while(proxNota<ac.currentTime+.4){
  const i=passoNota%64,raiz=ACORDES[(i/16|0)%4],t=proxNota;
  if(i%4===0)toca(hz(raiz-12),t,.5,.16,'triangle');
  if(i%16===0){toca(hz(raiz+12),t,3.4,.04,'sawtooth');toca(hz(raiz+19),t,3.4,.03,'sawtooth')}
  if(i%8===4)toca(95,t,.12,.14,'sine');
  if(i%2===0&&((passoNota/64|0)%2===1))toca(hz(raiz+24+ESCALA[(i*7+(i/16|0))%5]),t,.3,.035,'square');
  proxNota+=.22;passoNota++;
 }
},120);
const FALAS={sel:['Pronto','Às ordens','Na escuta'],mover:['A caminho','Positivo','Entendido'],atacar:['Atacando','Fogo neles','Alvo confirmado']};
let ultFala=0;
function fala(k){
 if(!vozLig||mudo||!window.speechSynthesis)return;const t=performance.now();if(t-ultFala<1800)return;ultFala=t;
 try{const u=new SpeechSynthesisUtterance(FALAS[k][Math.random()*FALAS[k].length|0]);u.lang='pt-BR';u.rate=1.25;u.pitch=.8;u.volume=Math.min(1,volume*1.4);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}
}
// ----- clima e ciclo dia/noite -----
const CHUVA=900,gotas=new THREE.BufferGeometry(),posGotas=new Float32Array(CHUVA*6);
for(let i=0;i<CHUVA;i++){const x=Math.random()*1800-900,y=Math.random()*600,z=Math.random()*1400-700;posGotas.set([x,y,z,x+3,y+22,z],i*6)}
gotas.setAttribute('position',new THREE.BufferAttribute(posGotas,3));
const chuva=new THREE.LineSegments(gotas,new THREE.LineBasicMaterial({color:'#a9c4e0',transparent:true,opacity:.45}));chuva.frustumCulled=false;cena.add(chuva);
const luzCeu=cena.children.find(o=>o.isHemisphereLight),nevoaAr=new THREE.Fog('#8d949a',600,1900);
function atmosfera(dt){
 const noite=cicloDia?Math.max(0,Math.min(1,.5-Math.cos(relogio/360*Math.PI*2)*1.1)):0,nublado=clima!=='limpo';
 sol.intensity=(.85-noite*.65)*(nublado?.6:1);luzCeu.intensity=.72-noite*.3;
 sol.color.setRGB(1-noite*.45,.9-noite*.25,.72+noite*.28);luzCeu.color.setRGB(.81-noite*.4,.88-noite*.35,1);
 cena.fog=clima==='neblina'||clima==='chuva'?nevoaAr:null;
 if(cena.fog){nevoaAr.near=(clima==='neblina'?520:900)*cam.z;nevoaAr.far=(clima==='neblina'?1250:2300)*cam.z;nevoaAr.color.setRGB(.55-noite*.45,.58-noite*.46,.6-noite*.42)}
 chuva.visible=clima==='chuva';
 if(chuva.visible){chuva.position.set(cam.x,0,cam.y);const p=gotas.attributes.position.array;for(let i=0;i<CHUVA;i++){let y=p[i*6+1]-700*dt;if(y<0)y+=600;p[i*6+1]=y;p[i*6+4]=y+22}gotas.attributes.position.needsUpdate=true}
}
// ----- editor de mapas -----
let grade=new Array(N*N).fill(0),pincel=1,espelho=true;
function desenhaEditor(){
 const c=$('grade').getContext('2d'),k=$('grade').width/N;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){c.fillStyle=['#6d7544','#8a7c69','#2c5767'][grade[y*N+x]];c.fillRect(x*k,y*k,k,k);if(aberto(x,y)){c.fillStyle='#ffffff14';c.fillRect(x*k,y*k,k,k)}}
 const marca=(x,y,cor,r)=>{c.fillStyle=cor;c.beginPath();c.arc(x*k,y*k,r,0,7);c.fill()};
 for(const [x,y] of MINAS)marca(x,y,'#f0d060',4);for(const [x,y] of PONTOS0)marca(x+.5,y+.5,'#fff',4);
 for(const [x,y] of CASAS0){c.fillStyle='#d9a06a';c.fillRect(x*k,y*k,2*k,2*k)}
 marca(BASES[0][0],BASES[0][1],'#4b9cff',8);marca(BASES[1][0],BASES[1][1],'#ff5a44',8);
}
function pinta(ev){
 const r=$('grade').getBoundingClientRect(),cx=(ev.clientX-r.left)/r.width*N|0,cy=(ev.clientY-r.top)/r.height*N|0;
 for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)if(x>=0&&y>=0&&x<N&&y<N&&!aberto(x,y)){grade[y*N+x]=pincel;if(espelho)grade[(N-1-x)*N+(N-1-y)]=pincel}
 desenhaEditor();
}
// há caminho entre as duas bases?
function mapaValido(){
 const ini=(56*N)+6,obj=7*N+57,v=new Uint8Array(N*N),f=[ini];v[ini]=1;
 for(let i=0;i<f.length;i++){const n=f[i],x=n%N,y=n/N|0;if(n===obj)return true;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,m=Y*N+X;if(X>=0&&Y>=0&&X<N&&Y<N&&!v[m]&&(!grade[m]||aberto(X,Y))){v[m]=1;f.push(m)}}}
 return false;
}
