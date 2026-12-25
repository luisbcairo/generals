// ---------- seu exército (cores, emblema, melhorias) e tutorial guiado ----------
const CORES=[['Padrão',null],['Branco','#e9eef2'],['Roxo','#9b5cff'],['Laranja','#ff8c1a'],['Rosa','#ff5fa8'],['Ciano','#2fe0e6']];
const EMBLEMAS=['★','▲','●','♦','⚓','⚡'];
const MELHORIAS={blin:['Blindagem','+8% de vida por nível'],fogo:['Poder de fogo','+6% de dano por nível'],caixa:['Logística','+500 créditos iniciais por nível']};
const perfil=()=>({cor:0,emb:0,medalhas:0,blin:0,fogo:0,caixa:0,...ler('fronteira-perfil',{})});
const vale=()=>!papel&&modo!=='desafio'&&modo!=='tutorial';
const COR0=TIME.map(t=>t.a),FCOR0=FAC.map(f=>f.cor);
const _montaTabelasPerfil=montaTabelas;
montaTabelas=function(){
 _montaTabelasPerfil();
 const p=perfil();
 TIME.forEach((t,i)=>t.a=COR0[i]);FAC.forEach((f,i)=>f.cor=FCOR0[i]);
 if(p.cor&&!papel){const c=CORES[p.cor][1];TIME[fac[0]].a=c;FAC[fac[0]].cor=c}
 if(vale())for(const k in UT[0]){const d=UT[0][k];d.hp=Math.round(d.hp*(1+.08*p.blin));if(d.dmg)d.dmg*=1+.06*p.fogo}
};
const _novo5=novo;
novo=function(){_novo5();if(vale())din[0]+=500*perfil().caixa};
// emblema sobre o Comando e o herói
const texEmblema={};
function emblema(){
 const p=perfil(),c=CORES[p.cor][1]||COR0[fac[0]],ch=EMBLEMAS[p.emb],k=c+ch;
 if(!texEmblema[k]){const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const x=cv2.getContext('2d');x.font='bold 50px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.strokeStyle='#111';x.strokeText(ch,32,34);x.fillStyle=c;x.fillText(ch,32,34);texEmblema[k]=new THREE.CanvasTexture(cv2)}
 return texEmblema[k];
}
const _modeloPredio4=modeloPredio;
modeloPredio=function(e){const g0=_modeloPredio4(e);if(e.k==='qg'&&e.t===0){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:emblema(),depthTest:false,fog:false}));s.scale.set(34,34,1);s.position.y=110;g0.add(s)}return g0};
function telaExercito(){
 const p=perfil(),d=$('exercito');d.innerHTML='';
 const salva=m=>{gravar('fronteira-perfil',{...p,...m});telaExercito()};
 const linha=(t)=>{const l=document.createElement('p');l.textContent=t+' ';d.appendChild(l);return l};
 const botaoT=(l,t,fn,marcado,off)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;b.disabled=!!off;if(marcado)b.className='marcado';l.appendChild(b)};
 let l=linha('Cor:');CORES.forEach(([n],i)=>botaoT(l,n,()=>salva({cor:i}),p.cor===i));
 l=linha('Emblema:');EMBLEMAS.forEach((e,i)=>botaoT(l,e,()=>salva({emb:i}),p.emb===i));
 linha(`Medalhas: ${p.medalhas} (cada vitória vale 2, no Difícil vale 3)`);
 for(const [k,[n,desc]] of Object.entries(MELHORIAS)){const custo=(p[k]+1)*3;l=linha(`${n} ${p[k]}/3, ${desc}:`);botaoT(l,p[k]>=3?'Máximo':`Comprar (${custo})`,()=>salva({[k]:p[k]+1,medalhas:p.medalhas-custo}),false,p[k]>=3||p.medalhas<custo)}
 linha('As melhorias não valem no multiplayer nem no desafio do dia.');
}
$('bExercito').onclick=()=>alterna('exercito',telaExercito);
const _encerra5=encerra;
encerra=function(v){
 const jaFim=$('capa').querySelector('#medalha');_encerra5(v);
 if(v&&vale()&&modo!=='especial'||v&&modo==='especial'){const p=perfil(),n=dif===2?3:2;gravar('fronteira-perfil',{...p,medalhas:p.medalhas+n});if(!jaFim){const x=document.createElement('p');x.id='medalha';x.textContent=`${EMBLEMAS[p.emb]} +${n} medalhas (total: ${p.medalhas+n})`;$('capa').firstElementChild.appendChild(x)}}
};
// ----- tutorial guiado -----
const PASSOS_BASE=PASSOS.slice();
let inicioCam=null,campo=null;
const AULAS=[
 ['Mova a câmera: setas, WASD ou arrastando com a bolinha do mouse (no celular, arraste)',()=>inicioCam&&Math.hypot(cam.x-inicioCam.x,cam.y-inicioCam.y)>150],
 ['Aproxime ou afaste com a bolinha, os botões + e − ou dois dedos',()=>inicioCam&&Math.abs(cam.z-inicioCam.z)>.08],
 ['Clique num Fuzileiro para selecionar',()=>sel.some(e=>e.k==='fuz')],
 ['Arraste um retângulo (ou use "Selecionar exército") para pegar os dois soldados',()=>sel.filter(e=>e.k==='fuz').length>=2],
 ['Com eles selecionados, clique com o botão direito longe dali para mover (no celular, toque no destino)',()=>vivos(0,'fuz').some(e=>e.ordem==='mover')],
 ...PASSOS_BASE.slice(0,5),
 ['Os Comandos ganham pontos em combate. Agora destrua o posto inimigo marcado no mapa: selecione o exército e clique nele',()=>campo&&!ents.some(e=>e.campo&&e.hp>0)]
];
const _preparaModo5=preparaModo;
preparaModo=function(){
 if(modo!=='tutorial')return _preparaModo5();
 semBaseInimiga();din[0]=4000;tutOn=true;tut=0;
 campo=[['tor',24,44]];for(const [k,x,y] of campo){const p=obraPronta(k,1,x,y);p.campo=1;p.hp=p.max=250}
 for(const i of [0,1]){const u=unidade('fuz',1,(26+i)*T,45*T);u.fixo=1;u.campo=1;u.hp=u.max=45}
 revelar.push({x:25*T,y:45*T,t:0,r:4,dur:1e9});inicioCam={x:cam.x,y:cam.y,z:cam.z};mapaOcup();visao();
};
const _comecar4=comecar;
comecar=function(d){
 PASSOS.splice(0,PASSOS.length,...(modo==='tutorial'?AULAS:PASSOS_BASE));
 if(modo==='tutorial'){$('selMapa').value='0';$('oTut').checked=true}
 _comecar4(d);
 if(modo==='tutorial'){ia.prox=1e9;ia.pensa=1e9;pensaPoder=1e9;tutOn=true;inicioCam={x:cam.x,y:cam.y,z:cam.z}}
};
const _textoStatus3=textoStatus;
textoStatus=()=>modo==='tutorial'?'Tutorial guiado':_textoStatus3();
const _checaFim5=checaFim;
checaFim=function(){
 if(modo!=='tutorial')return _checaFim5();
 if(!vivos(0,'qg').length)return encerra(false);
 if(!ents.some(e=>e.campo&&e.hp>0)&&tut>=AULAS.length-1)return encerra(true);
};
$('bTutorial').onclick=()=>{modo='tutorial';comecar(0)};
$('bPular').onclick=()=>{tut++};
