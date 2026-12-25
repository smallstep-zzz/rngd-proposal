document.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('[data-cat]');if(!b){return}var c=b.dataset.cat,any=0;
document.querySelectorAll('[data-cat]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
document.querySelectorAll('[data-block]').forEach(function(s){var n=0;s.querySelectorAll('[data-c]').forEach(function(li){li.hidden=c!=='all'&&li.dataset.c!==c;n+=li.hidden?0:1});s.hidden=!n;any+=n})});
