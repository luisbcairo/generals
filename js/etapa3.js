// ---------- etapa 3: patentes, poderes, terceira facção e heróis ----------
FAC.push({n:'Consórcio Austral',cor:'#2ed3a5',sup:'Pulso eletromagnético',hp:1,c:1,t:.95,vel:1.05,alc:.2,so:'dro'});
Object.assign(U,{
 dro:{n:'Drone de ataque',c:450,t:9,hp:90,vel:150,r:9,vis:9,dmg:10,alc:4,rec:.4,voa:1,det:6},
 her:{n:'Herói',c:1500,t:30,hp:650,vel:75,r:9,vis:9,dmg:40,alc:6,rec:.8,aa:1}
});
const HEROIS=[
 {n:'Capitã Vega',dmg:95,alc:9,rec:1.5,hp:500,d:'Heroína atiradora: dano altíssimo a longa distância'},
 {n:'Comandante Brasa',dmg:45,alc:5,rec:.9,area:45,hp:850,d:'Herói resistente com tiros explosivos'},
 {n:'Chefe Nilo',dmg:22,alc:6,rec:.5,hp:650,cura:'vei',d:'Herói de campo: atira e conserta veículos próximos'}
];
const PATENTE=['Cabo','Sargento','Tenente','Capitão','Major','Coronel'],LIMIAR=[0,12,35,75,130,210];
const PODER={
 rec:{n:'Reconhecimento aéreo',rank:1,cd:50,alvo:1,d:'Revela uma área por 15 segundos'},
 ref:{n:'Logística',rank:1,passivo:1,d:'Permanente: +20% em toda entrega de minério'},
 par:{n:'Paraquedistas',rank:2,cd:110,alvo:1,d:'Cinco soldados em qualquer ponto do mapa'},
 cur:{n:'Reparo de emergência',rank:2,cd:80,alvo:1,d:'Recupera suas tropas e prédios numa área'},
 bom:{n:'Bombardeio',rank:3,cd:140,alvo:1,d:'Uma linha de bombas sobre o alvo'},
 vet:{n:'Academia',rank:3,passivo:1,d:'Permanente: novas unidades já saem veteranas'}
};
let G,revelar=[],alvoPoder=null;
const novoG=()=>({xp:0,rank:1,pontos:1,tem:{},cd:{}});
function ganhaXP(t,v){const g0=G[t];g0.xp+=v;while(g0.rank<PATENTE.length&&g0.xp>=LIMIAR[g0.rank]){g0.rank++;g0.pontos++;if(t===0){avisar('Promovido a '+PATENTE[g0.rank-1]+': você ganhou 1 ponto de poder');som('pronto')}}}
function compraPoder(t,k){const g0=G[t],p=PODER[k];if(g0.tem[k]||!g0.pontos||g0.rank<p.rank)return false;g0.pontos--;g0.tem[k]=true;g0.cd[k]=0;return true}
function usaPoder(t,k,x,y){
 const g0=G[t],p=PODER[k];if(!g0.tem[k]||g0.cd[k]>0)return;g0.cd[k]=p.cd;
 if(k==='rec')revelar.push({t,x,y,r:11,dur:15});
 if(k==='par'){for(let i=0;i<5;i++){const u=unidade(i<3?'fuz':'fog',t,x+(i-2)*22,y+(i%2)*26);u.queda=2.5+i*.15}revelar.push({t,x,y,r:6,dur:8})}
 if(k==='cur'){for(const e of ents)if(e.t===t&&Math.hypot(e.x-x,e.y-y)<190)e.hp=Math.min(e.max,e.hp+e.max*.6);fx.push({x,y,v:.6,m:'#6f9',r:150})}
 if(k==='bom'){for(let i=0;i<9;i++)golpes.push({t,x:x+(i-4)*42,y:y+(i-4)*14,em:2+i*.14,r:60,dano:320});if(t)avisar('ALERTA: bombardeio inimigo!')}
 if(t===0)som('alerta');
}
function passoPoderes(dt){
 for(const g0 of G)for(const k in g0.cd)if(g0.cd[k]>0)g0.cd[k]-=dt;
 for(const r of revelar)r.dur-=dt;revelar=revelar.filter(r=>r.dur>0);
}
let pensaPoder=0;
function poderesIA(dt){
 pensaPoder-=dt;if(pensaPoder>0||dif===0||!vivos(1,'qg').length)return;pensaPoder=4;
 const g0=G[1];for(const k of ['bom','par','vet','ref','cur','rec'])compraPoder(1,k);
 const alvos=vivos(0).filter(e=>e.b||U[e.k].dmg),a=alvos[Math.random()*alvos.length|0];
 if(a){if(g0.tem.bom&&!(g0.cd.bom>0)&&relogio>200)usaPoder(1,'bom',a.x,a.y);if(g0.tem.par&&!(g0.cd.par>0)&&relogio>180){usaPoder(1,'par',a.x+90,a.y-90)}}
}
