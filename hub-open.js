/* Boreal Hub "last opened" logger (shared by every tracker page).
   Records an open of this tracker in localStorage "hub_last_opened_v1" (same origin as the hub)
   and upserts it to the Supabase table hub_last_opened so the hub shows it on every device.
   Failures (offline, Supabase unreachable, storage blocked) are ignored silently. */
(function(){
  if (window.__hubOpenLog) return; window.__hubOpenLog = 1;
  var B = 'https://borealsauce.github.io/';
  var LS = 'hub_last_opened_v1';
  var SB = 'https://jmjlclckrljimxsccilj.supabase.co/rest/v1/hub_last_opened';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImptamxjbGNrcmxqaW14c2NjaWxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1ODUxMDAsImV4cCI6MjExMDE2MTEwMH0.0AjgeZwspHVIFxh3GuBA_R2G2x79KqyXUeczZaBl0Yo';
  function trackerUrl(){
    var h = location.hostname.toLowerCase(), p = location.pathname;
    if (h === 'easydigitalsignatures.com' || h === 'www.easydigitalsignatures.com') return B + 'easy-signatures/';
    if (h !== 'borealsauce.github.io') return null;
    var seg = p.split('/').filter(Boolean)[0];
    if (!seg || /\.html?$/i.test(seg)) return null; /* the hub itself */
    seg = seg.toLowerCase();
    if (seg === 'slabyard-demo') seg = 'card-tradz';
    if (!/^[a-z0-9-]+$/.test(seg)) return null;
    return B + seg + '/';
  }
  function push(u, ts){
    try {
      fetch(SB + '?on_conflict=url', {method:'POST', keepalive:true, cache:'no-store',
        headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'},
        body: JSON.stringify({url:u, last_opened:new Date(ts).toISOString()})}).catch(function(){});
    } catch(e){}
  }
  function record(){
    var u = trackerUrl(); if (!u) return;
    var now = Date.now();
    try { var m = JSON.parse(localStorage.getItem(LS) || '{}') || {}; m[u] = now; localStorage.setItem(LS, JSON.stringify(m)); } catch(e){}
    push(u, now);
  }
  record();
  /* restored from back/forward cache or a home-screen app brought back to the front */
  window.addEventListener('pageshow', function(e){ if (e.persisted) record(); });
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible' && Date.now() - (window.__hubOpenAt||0) > 60000) { window.__hubOpenAt = Date.now(); record(); } });
  window.__hubOpenAt = Date.now();
})();
