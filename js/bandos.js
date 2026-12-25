// ---------- vários exércitos e aliado controlado pelo computador ----------
FAC.push({n:'Guarda Dourada',cor:'#f2c23a',sup:'Chuva de foguetes',hp:1,c:1,t:1,vel:1,alc:.2,so:'ati'});
TIME.push({a:'#e0a81c',c:'#7a7258',d:'#5d5742'});
HEROIS.push({n:'Marechal Áurea',dmg:40,alc:6,rec:.8,hp:700,d:'Heroína equilibrada'});
const _pintura2=pintura;
pintura=k=>k===5?mat('#8a8064',25):_pintura2(k);
const ARRANJOS={duelo:{lados:[0,1]},tres:{lados:[0,1,2]},quatro:{lados:[0,1,2,3]},aliado:{lados:[0,1,0,1]}};
const CANTOS=[[5,55],[56,6],[5,5],[56,56]];
const MINAS_CANTO=[[[13,6],[5,15]],[[50,57],[58,48]]];
let arranjo='duelo',iaT=[];
const MINAS0=MINAS.length,BASES0=BASES.length;
function abreCantos(n){MINAS.length=MINAS0;BASES.length=BASES0;for(let t=2;t<n;t++){MINAS.push(...MINAS_CANTO[t-2]);BASES.push([CANTOS[t][0]+1.5,CANTOS[t][1]+1.5])}}
const _montaMapa2=montaMapa;
montaMapa=function(){abreCantos(ARRANJOS[arranjo].lados.length);_montaMapa2()};
const _novo3=novo;
novo=function(){
 const l=ARRANJOS[arranjo].lados;lado=[...l];for(let i=lado.length;i<4;i++)lado[i]=i;
 if(l.length===2)lado=[0,1,2,3];
 fac.length=2;for(let t=2;t<l.length;t++){const livres=[0,1,2,3].filter(f=>!fac.includes(f));fac[t]=livres[Math.random()*livres.length|0]}
 _novo3();
 din=fac.map(()=>din[0]);iaT=[];
 for(let t=2;t<l.length;t++){const [x,y]=CANTOS[t];predio('qg',t,x,y,true);const dx=x<30?4:-1;
  unidade('eng',t,(x+dx)*T,(y+1)*T);unidade('col',t,(x+dx)*T,(y+2.5)*T);unidade('fuz',t,(x+1)*T,(y+(y<30?4:-1))*T);unidade('fuz',t,(x+2)*T,(y+(y<30?4:-1))*T);
  iaT[t]={prox:DIF[dif].espera+t*15,tam:DIF[dif].onda,pensa:0}}
 mapaOcup();visao();
};
// renumera os exércitos: p[antigo]=novo. Assim o computador e o segundo jogador reaproveitam as mesmas regras
function permuta(p){
 const troca=a=>{const r=[];a.forEach((v,i)=>r[p[i]===undefined?i:p[i]]=v);return r};
 din=troca(din);UT=troca(UT);fac=troca(fac);pesq=troca(pesq);G=troca(G);iaT=troca(iaT);
 const l=troca(lado.slice(0,p.length));for(let i=p.length;i<4;i++)l[i]=lado[i];lado=l;
 const m=e=>{if(e&&e.t>=0)e.t=p[e.t]===undefined?e.t:p[e.t];if(e&&e.dentro)e.dentro.forEach(m)};
 ents.forEach(m);golpes.forEach(m);revelar.forEach(m);armadilhas.forEach(m);
 for(const q of pontos){if(q.dono>=0)q.dono=p[q.dono];if(q.tomando>=0)q.tomando=p[q.tomando]}
}
const inversa=p=>{const r=[];p.forEach((v,i)=>r[v]=i);return r};
const _pensaIA3=pensaIA;
pensaIA=function(){
 const n=fac.length;if(n===2)return _pensaIA3();
 iaT[1]=ia;
 for(let t=1;t<n;t++){
  const q=vivos(t,'qg')[0];if(!q||!iaT[t])continue;
  const alvos=[...fac.keys()].filter(m=>inimigo(m,t)&&vivos(m,'qg').length).sort((a,b)=>dist(q,vivos(a,'qg')[0])-dist(q,vivos(b,'qg')[0]));
  if(!alvos.length)continue;
  const m=alvos[0],p=[];p[t]=1;p[m]=0;let livre2=2;for(let i=0;i<n;i++)if(p[i]===undefined)p[i]=livre2++;
  const av=avisar,so=som;if(m!==0){avisar=()=>{};som=()=>{}}
  permuta(p);const antes=ia;ia=iaT[1];_pensaIA3();iaT[1]=ia;ia=antes;permuta(inversa(p));avisar=av;som=so;
 }
 if(iaT[1])ia=iaT[1];
};
// vitória quando não restar Comando hostil
const _checaFim=checaFim;
checaFim=function(){
 if(fac.length===2)return _checaFim();
 if(!vivos(0,'qg').length)return encerra(false);
 if(![...fac.keys()].some(t=>inimigo(t,0)&&vivos(t,'qg').length))encerra(true);
};
