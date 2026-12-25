const T=32,N=64,W=T*N;
const $=id=>document.getElementById(id);
const cv=$('jogo'),hud=$('hud'),g=hud.getContext('2d'),mini=$('mini'),mg=mini.getContext('2d');
// ---------- dados ----------
const U={
 eng:{n:'Engenheiro',c:200,t:8,hp:80,vel:70,r:9,vis:6,obra:1},
 col:{n:'Coletor',c:400,t:10,hp:220,vel:65,r:13,vis:5,coleta:1},
 fuz:{n:'Fuzileiro',c:120,t:5,hp:90,vel:62,r:7,vis:6,dmg:9,alc:4,rec:.8},
 fog:{n:'Lança-foguetes',c:250,t:7,hp:85,vel:55,r:8,vis:6,dmg:38,alc:5,rec:2,anti:1},
 tan:{n:'Tanque',c:600,t:12,hp:420,vel:72,r:14,vis:6,dmg:45,alc:5,rec:1.5},
 art:{n:'Artilharia',c:800,t:16,hp:160,vel:42,r:13,vis:5,dmg:80,alc:9,min:3,rec:3.5,area:48},
 hel:{n:'Helicóptero',c:900,t:18,hp:230,vel:130,r:14,vis:8,dmg:17,alc:5,rec:.45,voa:1},
 ati:{n:'Atirador',c:350,t:9,hp:70,vel:55,r:7,vis:8,dmg:55,alc:8,rec:2.4,aa:0},
 bug:{n:'Buggy de assalto',c:380,t:8,hp:190,vel:135,r:12,vis:7,dmg:11,alc:4.5,rec:.35}
};
U.fuz.aa=1;U.fog.aa=1;
const B={
 qg:{n:'Comando',hp:2500,s:3,vis:9,ener:10,faz:['eng','col','her','bli','tel','mun']},
 qua:{n:'Quartel',c:500,t:14,hp:900,s:2,vis:6,ener:-3,faz:['fuz','fog','ati','med','fur']},
 fab:{n:'Fábrica',c:1200,t:24,hp:1400,s:3,vis:6,faz:['tan','art','hel','bug','dro','apc','rep'],req:'qua',ener:-5},
  tor:{n:'Torre',c:450,t:12,hp:700,s:1,vis:8,dmg:16,alc:7,rec:.7,req:'qua',ener:-2},
 taa:{n:'Antiaérea',c:500,t:12,hp:600,s:1,vis:9,dmg:34,alc:9,rec:.8,req:'qua',aa:1,soAr:1,ener:-2},
 ger:{n:'Gerador',c:350,t:10,hp:600,s:2,vis:5,ener:10},
 sup:{n:'Superarma',c:2500,t:40,hp:1200,s:3,vis:6,req:'fab',ener:-8},
 ref:{n:'Refinaria',c:900,t:18,hp:1000,s:2,vis:6,ener:-2,faz:['col']}
};
const DIF=[{renda:.6,espera:170,onda:4},{renda:1,espera:130,onda:6},{renda:1.6,espera:95,onda:8}];
// ---------- estado ----------
let ents,tiros,fx,minas,din,visto,vis,cam,sel,colocando,dif=1,relogio=0,rodando=false,fim=false,ia,uid=1,avisoT=0,alerta=0;
function novo(){
 montaTabelas();golpes=[];mira=false;grupos={};ents=[];tiros=[];fx=[];din=[2000,2000];relogio=0;fim=false;sel=[];colocando=null;
 visto=new Uint8Array(N*N);vis=new Uint8Array(N*N);alerta=0;avisoT=0;$('aviso').style.display='none';
 minas=MINAS.map(([x,y],i)=>({x:x*T,y:y*T,q:i>3?9000:7000,mina:1,r:40}));
 for(const [t,x,y] of [[0,5,55],[1,56,6]]){
  predio('qg',t,x,y,true);
  unidade('eng',t,(x+(t?-1:4))*T,(y+1)*T);
  unidade('col',t,(x+(t?-1:4))*T,(y+2.5)*T);
  unidade('fuz',t,(x+1)*T,(y+(t?4:-1))*T);
  unidade('fuz',t,(x+2)*T,(y+(t?4:-1))*T);
 }
 ia={prox:DIF[dif].espera,tam:DIF[dif].onda,pensa:0};
 cam={x:0,y:W,z:1};limpaCena();fogData.fill(0);focaBase();painel();
}
function unidade(k,t,x,y){const d=UT[t][k],e={id:uid++,k,t,x,y,hp:d.hp,max:d.hp,r:d.r,u:1,cd:0,ang:t?2.4:-.7,cam:null,alvo:null,ordem:'parado',carga:0,xp:0,nv:0};ents.push(e);return e}
function predio(k,t,cx,cy,pronto){const d=B[k],e={carga:0,id:uid++,k,t,cx,cy,x:(cx+d.s/2)*T,y:(cy+d.s/2)*T,r:d.s*T/2,hp:pronto?d.hp:d.hp*.1,max:d.hp,b:1,feito:pronto?1:0,fila:[],prog:0,cd:0,xp:0,nv:0};ents.push(e);return e}
const def=e=>e.b?B[e.k]:UT[e.t][e.k];
let lado=[0,1,2,3];const inimigo=(a,b)=>lado[a]!==lado[b];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const vivos=(t,k)=>ents.filter(e=>e.t===t&&e.hp>0&&(!k||e.k===k));
const tem=(t,k)=>ents.some(e=>e.t===t&&e.k===k&&e.hp>0&&e.feito===1);
function avisar(s){$('aviso').textContent=s;$('aviso').style.display='block';avisoT=2.5}
