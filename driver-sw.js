/* Driver App service worker: background push (FCM) + fast/offline app shell. Place next to driver.html */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyDjIdRU9ZheXDQYmE-8onjE3Vow_cX7t44",authDomain:"saifnavastransportation.firebaseapp.com",projectId:"saifnavastransportation",storageBucket:"saifnavastransportation.firebasestorage.app",messagingSenderId:"858865289383",appId:"1:858865289383:web:750474764d16a68ec7f382"});
const messaging=firebase.messaging(),CACHE='drv-shell-v1';
// Messages are data-only: this worker always shows the notification (required on iOS).
messaging.onBackgroundMessage(p=>{const d=p.data||{};
  return self.registration.showNotification(d.title||'Saif Navas Transport',{body:d.body||'',tag:d.tag||('trip-'+(d.kind||'')),renotify:true,requireInteraction:true,vibrate:[200,100,200],icon:'icon-192.png',badge:'icon-192.png',data:{url:self.registration.scope}})});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(w=>w.url.startsWith(u));return c?c.focus():clients.openWindow(u)}))});
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate')e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c));return x}).catch(()=>caches.match(r)||caches.match(self.registration.scope)));
  else e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c))}return x}).catch(()=>h);return h||n}))});
