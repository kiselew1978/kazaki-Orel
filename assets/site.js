(function(){
  var r=document.documentElement;
  var b=document.getElementById('theme');
  if(b){b.onclick=function(){r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('kaz-theme',r.dataset.theme)}catch(e){}};}
  // фильтр таблиц
  document.querySelectorAll('input[data-filter]').forEach(function(inp){
    var t=document.getElementById(inp.dataset.filter); if(!t) return;
    var cnt=inp.parentNode.querySelector('.cnt');
    var rows=[].slice.call(t.tBodies[0].rows);
    function upd(){var q=inp.value.trim().toLowerCase().replace(/ё/g,'е');var n=0;
      rows.forEach(function(tr){var s=tr.textContent.toLowerCase().replace(/ё/g,'е');var ok=!q||s.indexOf(q)>=0;tr.style.display=ok?'':'none';if(ok)n++;});
      if(cnt)cnt.textContent=n+' из '+rows.length;}
    inp.addEventListener('input',upd);upd();
  });
  // сортировка по клику на заголовок
  document.querySelectorAll('table.data').forEach(function(t){
    if(!t.tHead) return;
    [].forEach.call(t.tHead.rows[0].cells,function(th,i){
      th.title='Сортировать';
      th.addEventListener('click',function(){
        var tb=t.tBodies[0];var rows=[].slice.call(tb.rows);var dir=th.dataset.dir==='1'?-1:1;th.dataset.dir=dir===1?'1':'-1';
        rows.sort(function(a,b){var x=(a.cells[i]||{}).textContent||'',y=(b.cells[i]||{}).textContent||'';
          var nx=parseFloat(x.replace(',','.')),ny=parseFloat(y.replace(',','.'));
          if(!isNaN(nx)&&!isNaN(ny)&&/^\s*[\d.,]+/.test(x)&&/^\s*[\d.,]+/.test(y))return (nx-ny)*dir;
          return x.localeCompare(y,'ru')*dir;});
        rows.forEach(function(r){tb.appendChild(r)});
      });
    });
  });
  // поиск по сайту
  var q=document.getElementById('q'),res=document.getElementById('q-res');
  if(q&&res){
    q.addEventListener('input',function(){
      var s=q.value.trim().toLowerCase().replace(/ё/g,'е');res.innerHTML='';if(s.length<2)return;
      var out=(window.SEARCH||[]).filter(function(e){return e[0].toLowerCase().replace(/ё/g,'е').indexOf(s)>=0}).slice(0,40);
      res.innerHTML=out.map(function(e){return '<a href="'+e[1]+'">'+e[0]+'</a>'}).join('')||'<span class="mini">Ничего не найдено</span>';
    });
  }
})();
