// ---------- inicialização ----------
criaPontos();G=[novoG(),novoG()];
montaMapa();tamanho();novo();visao();geraIcones();aplicaQualidade();requestAnimationFrame(quadro);
$('bContinuar').onclick=carregar;
if(location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
