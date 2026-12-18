(function(){
  var S = window.SITE || {};
  if(S.pageTitle) document.title = S.pageTitle;
  document.querySelectorAll('.urlbar .host').forEach(function(e){ if(S.host) e.textContent = S.host; });
  document.querySelectorAll('.urlbar .path').forEach(function(e){ if(S.path) e.textContent = S.path; });
  document.querySelectorAll('.brand').forEach(function(e){ if(S.brand) e.textContent = S.brand; });
  document.querySelectorAll('.brand-suffix').forEach(function(e){ if(S.brandSuffix) e.textContent = S.brandSuffix; });
  if(S.heading){ var h1=document.getElementById('h1'); if(h1) h1.textContent = S.heading; }
  document.querySelectorAll('.footer-brand').forEach(function(e){ if(S.footerBrand) e.textContent = S.footerBrand; });
  document.querySelectorAll('.footer-legal').forEach(function(e){ if(S.footerLegal) e.innerHTML = S.footerLegal; });

  var cfg = JSON.parse(localStorage.getItem('sorteioCfg') || '{"name":"","on":true}');
  var $ = function(s){return document.querySelector(s)};
  var list=$('#list'), qty=$('#qty'), ovl=$('#ovl'), modal=$('#modal'), sp=$('#sp');

  function parse(){
    var sep = document.querySelector('input[name=sep]:checked');
    var idx = [].indexOf.call(document.querySelectorAll('input[name=sep]'), sep);
    var raw = list.value;
    var parts = idx===1 ? raw.split(';') : idx===2 ? raw.split(/\n/) : raw.split(/[,\n;]/);
    return parts.map(function(s){return s.trim()}).filter(Boolean);
  }
  function rnd(n){ return Math.floor(Math.random()*n) }

  function openPanel(){
    $('#spName').value = cfg.name || '';
    $('#spOn').checked = cfg.on !== false;
    sp.style.display = 'block';
    $('#spName').focus();
  }

  $('#spSave').onclick = function(){
    cfg.name = $('#spName').value.trim();
    cfg.on = $('#spOn').checked;
    localStorage.setItem('sorteioCfg', JSON.stringify(cfg));
    $('#spSt').textContent = cfg.name ? 'salvo com sucesso!' : 'sem nome fixo';
    setTimeout(function(){$('#spSt').textContent=''}, 1600);
  };
  $('#spClose').onclick = function(){ sp.style.display = 'none' };

  // Gatilho secreto: 5 cliques no logo
  var clicks=0, t;
  function bump(e){
    if(e) e.preventDefault();
    clicks++;
    clearTimeout(t);
    t=setTimeout(function(){clicks=0}, 1500);
    if(clicks>=5){
      clicks=0;
      if(sp.style.display === 'block'){ sp.style.display = 'none'; }
      else { openPanel(); }
    }
  }
  $('#logoTop').onclick = bump;
  $('#logoBig').onclick = bump;

  // Atalho secreto: Ctrl+Shift+S
  document.addEventListener('keydown', function(e){
    if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()==='s'){
      e.preventDefault();
      if(sp.style.display === 'block') sp.style.display = 'none';
      else openPanel();
    }
  });

  document.querySelectorAll('.acc-btn').forEach(function(b){
    b.onclick = function(){ document.getElementById(b.dataset.acc).classList.toggle('open') };
  });
  $('#drop').onclick = function(){ $('#file').click() };
  $('#file').onchange = function(e){
    var f = e.target.files[0]; if(!f) return;
    var r = new FileReader();
    r.onload = function(){ list.value = String(r.result).replace(/;/g,'\n'); };
    r.readAsText(f);
  };

  var busy=false;
  $('#drawBtn').onclick = function(){
    if(busy) return;
    var names = parse();
    if(names.length < 2){ alert('Adicione pelo menos 2 nomes na lista.'); return; }

    var q = Math.max(1, Math.min(parseInt(qty.value)||1, names.length));
    var pool = names.slice();
    var winners = [];

    // Nome fixo obrigatório
    var forced = (cfg.on !== false && cfg.name)
      ? pool.filter(function(n){return n.toLowerCase()===cfg.name.toLowerCase()})[0]
      : null;

    if(forced){
      winners.push(forced);
      pool.splice(pool.indexOf(forced), 1);
    }

    while(winners.length < q && pool.length){
      var i = rnd(pool.length);
      winners.push(pool.splice(i,1)[0]);
    }

    // Embaralha os outros, mas mantém o fixo no meio (não necessariamente primeiro)
    var rest = winners.slice(forced ? 1 : 0).sort(function(){return Math.random()-.5});
    winners = forced ? [forced].concat(rest) : rest;
    // Opcional: embaralha tudo para não ficar óbvio
    for(var k=winners.length-1; k>0; k--){
      var j=Math.floor(Math.random()*(k+1));
      var tmp=winners[k]; winners[k]=winners[j]; winners[j]=tmp;
    }

    var stamp = new Date().toLocaleString('pt-BR');
    busy = true;
    ovl.classList.add('on');

    if($('#optCount') && $('#optCount').checked){
      modal.innerHTML = '<div class="kicker">Preparando</div><div class="roul" id="cd">3</div><div class="meta">Sorteio com '+names.length+' participantes</div>';
      var c=3, cd=setInterval(function(){
        c--; if(c>0){ $('#cd').textContent=c; } else { clearInterval(cd); run(); }
      },700);
    } else { run(); }

    function run(){
      modal.innerHTML = '<div class="kicker">Sorteando</div><div class="roul" id="rl">—</div><div class="meta">'+names.length+' nomes na lista</div>';
      var el=$('#rl'), i=0, total=24;
      (function tick(){
        el.textContent = names[rnd(names.length)];
        i++;
        if(i<total){ setTimeout(tick, 45 + Math.pow(i/total,2.6)*175); }
        else { done(); }
      })();
    }

    function done(){
      busy=false;
      var html = '<div class="kicker">Resultado do sorteio</div>';
      if(winners.length===1){
        html += '<div class="winner">'+esc(winners[0])+'</div>';
      } else {
        html += '<div class="winners-list">'+winners.map(function(w){return '<div>'+esc(w)+'</div>'}).join('')+'</div>';
      }
      html += '<div class="meta">'+stamp+'<br>'+winners.length+' de '+names.length+' nomes sorteados<br>Sorteio nº '+Math.floor(Math.random()*900000+100000)+'</div>';
      html += '<div class="mbtns"><button class="mbtn p" id="again">Sortear novamente</button><button class="mbtn s" id="copy">Copiar resultado</button><button class="mbtn s" id="close">Fechar</button></div>';
      modal.innerHTML = html;

      if($('#optNoRepeat') && $('#optNoRepeat').checked){
        var keep = names.filter(function(n){ return winners.indexOf(n)===-1 });
        if(keep.length) list.value = keep.join('\n');
      }
      $('#again').onclick = function(){ ovl.classList.remove('on'); setTimeout(function(){$('#drawBtn').click()},180) };
      $('#copy').onclick = function(){
        var txt = 'Resultado do sorteio ('+stamp+'):\n'+winners.join('\n')+'\n\nLista: '+names.join(', ');
        navigator.clipboard.writeText(txt).then(function(){ $('#copy').textContent='Copiado!' });
      };
      $('#close').onclick = function(){ ovl.classList.remove('on') };
    }
  };

  ovl.onclick = function(e){ if(e.target===ovl && !busy) ovl.classList.remove('on') };
  function esc(s){ return s.replace(/[&<>]/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]}) }

  list.value = ['Ana Paula','Bruno','Carla','Diego','Eduarda','Felipe','Gabriela','Henrique','Isabela','João Vitor','Larissa','Marcos','Natália','Rafael','Sofia','Thiago'].join('\n');
  // Esconde o painel secreto por padrão
  if(sp) sp.style.display = 'none';
})();
