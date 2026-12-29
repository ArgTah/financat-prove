(function(){var t='';try{t=localStorage.getItem('tema')||''}catch(e){}
if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-tema',t);try{var n=localStorage.getItem('ngjyra');if(/^(pastel|roze|vjollce|blu|bezhe)$/.test(n))document.documentElement.setAttribute('data-ngjyra',n)}catch(e){}})();
