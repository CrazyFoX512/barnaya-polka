const cacheName='jackson-study-79ebaf72c63b';
const files=["index.html", "study.html", "styles.css", "library.js", "reference.js", "app.js", "cover.webp", "icon-192.png", "icon-180.png", "icon-512.png", "manifest.webmanifest", "photos/aperol.svg", "photos/auch-state.svg", "photos/bache-gabrielsen-tre-kors.svg", "photos/bar-carpano-bianco.svg", "photos/bar-carpano-dry.svg", "photos/bar-cielo-pinot-grigio.svg", "photos/bar-confirmed-angostura-seven.svg", "photos/bar-confirmed-karmeliter-hell.svg", "photos/bar-gambini-aperitivo.svg", "photos/bar-gambini-bitter.svg", "photos/bar-gambini-coffee.svg", "photos/bar-gambini-creamy.svg", "photos/bar-gambini-triple-sec.svg", "photos/bar-jackson-brut.svg", "photos/bar-jackson-red-dry.svg", "photos/bar-jackson-red-semisweet.svg", "photos/bar-jackson-rose-brut.svg", "photos/bar-jackson-sparkling-semisweet.svg", "photos/bar-jackson-white-dry.svg", "photos/bar-jackson-white-semisweet.svg", "photos/bar-maximin-riesling.svg", "photos/bar-mossburn-speyside-2.svg", "photos/bar-poderi-alti-bianco.svg", "photos/bar-poderi-alti-rosso.svg", "photos/bar-serristori-chianti.svg", "photos/bar-sibona-grappa-barolo.svg", "photos/beer-baltika-one.webp", "photos/beer-budweiser-czech.webp", "photos/beer-heineken.webp", "photos/beer-kilikia-dark.webp", "photos/beer-kilikia-lager.webp", "photos/beer-krone-blanche.webp", "photos/beer-liebenweiss.webp", "photos/beer-mort-subite.webp", "photos/beer-zedazeni.webp", "photos/branca-1.svg", "photos/brandy-askaneli-five.webp", "photos/bushmills.svg", "photos/chacha-askaneli-golden.webp", "photos/chacha-askaneli-platinum.webp", "photos/chacha-askaneli-premium.webp", "photos/chairspiced.svg", "photos/champagne-beurton-424.webp", "photos/chivas12.svg", "photos/clase-azul-reposado.svg", "photos/conejos-full.svg", "photos/doorlys.svg", "photos/fruko-absinth.svg", "photos/gin-south-bank.webp", "photos/ginmare.svg", "photos/hofbraeu-dunkel.svg", "photos/hops-lavender.svg", "photos/hops-mandarin.svg", "photos/hops-original.svg", "photos/hyogo.svg", "photos/insolito.svg", "photos/irishman.svg", "photos/jager.svg", "photos/jameson.svg", "photos/jimbeam.svg", "photos/johnniered.svg", "photos/lambay-single-grain.svg", "photos/lambay.svg", "photos/leibwa.svg", "photos/ligare.svg", "photos/liqueur-mozart-dark.webp", "photos/makers.svg", "photos/martini-bianco.svg", "photos/martini-dry.svg", "photos/martini-fiero.svg", "photos/martini-rosso.svg", "photos/matusalem7.svg", "photos/mezan.svg", "photos/mezcal-rooster-rojo-joven.webp", "photos/own-ana-peach.svg", "photos/own-ana-pear.svg", "photos/own-apple.svg", "photos/own-arctic.svg", "photos/own-blood-pack.svg", "photos/own-boulard.svg", "photos/own-cherry.svg", "photos/own-classic.svg", "photos/own-creme.svg", "photos/own-currant.svg", "photos/own-frapin-pack.svg", "photos/own-grains.svg", "photos/own-grapefruit.svg", "photos/own-lamonica.svg", "photos/own-mamont-berries.svg", "photos/own-mamont-botanical.svg", "photos/own-mamont-grapefruit.svg", "photos/own-mamont-northman.svg", "photos/own-mamont-terra.svg", "photos/own-mamont.svg", "photos/own-monnet.svg", "photos/own-montifaud.svg", "photos/own-mozart-pumpkin-pack.svg", "photos/own-mozart-white-pack.svg", "photos/own-organic.svg", "photos/own-rowan.svg", "photos/padroblanco.svg", "photos/padrorojo.svg", "photos/portobello.svg", "photos/ron.svg", "photos/sparkling-alfabeto-brut.webp", "photos/sparkling-alfabeto-dolce.webp", "photos/sparkling-askaneli-brut.svg", "photos/sparkling-bruni-extra-dry.webp", "photos/sparkling-cielo-bio-bubbles.webp", "photos/sparkling-cuvee-dargent.svg", "photos/spirit-1800blanco.svg", "photos/spirit-1800reposado.svg", "photos/spirit-bumbu-original.svg", "photos/spirit-chamuis.svg", "photos/spirit-chivas18.svg", "photos/spirit-cuervoesp.svg", "photos/spirit-cuervosilver.svg", "photos/spirit-cuervotrad.svg", "photos/spirit-hato.svg", "photos/spirit-highland.svg", "photos/spirit-jack.svg", "photos/spirit-macallan.svg", "photos/spirit-tamdhu12.svg", "photos/spirit-togouchi.svg", "photos/spirit-westcorkbourbon.svg", "photos/spirit-westcorkipa.svg", "photos/spirit-westcorkstout.svg", "photos/tbilisi-reta.svg", "photos/tio-toto.svg", "photos/toki.svg", "photos/torabhaig.svg", "photos/vodka-mamont-blackcurrant.webp", "photos/whisky-glenshiel.webp", "photos/whisky-isle-of-skye-eight.webp", "photos/wine-00.svg", "photos/wine-01.svg", "photos/wine-02.svg", "photos/wine-03.svg", "photos/wine-04.svg", "photos/wine-05.svg", "photos/wine-06.svg", "photos/wine-07.svg", "photos/wine-08.svg", "photos/wine-10.svg", "photos/wine-11.svg", "photos/wine-12.svg", "photos/wine-13.svg", "photos/wine-14.svg", "photos/wine-15.svg", "photos/wine-16.svg", "photos/wine-17.svg", "photos/wine-18.svg", "photos/wine-21.svg", "photos/wine-22.svg", "photos/wine-23.svg", "photos/wine-24.svg", "photos/wine-25.svg", "photos/wine-26.svg", "photos/wine-28.svg", "photos/wine-29.svg", "photos/wine-30.svg", "photos/wine-31.svg", "photos/wine-32.svg", "photos/wine-33.svg", "photos/wine-34.svg", "photos/wine-35.svg", "photos/wine-36.svg", "photos/wine-37.svg", "photos/wine-38.svg", "photos/wine-41.svg", "photos/wine-42.svg", "photos/wine-44.svg", "photos/wine-45.svg", "photos/wine-46.svg", "photos/wine-47.svg", "photos/wine-48.svg", "photos/wine-49.svg", "photos/wine-armenian-garden-blackberry.webp", "photos/wine-armenian-garden-pomegranate.webp", "photos/wine-askaneli-rkatsiteli-qvevri.svg", "photos/wine-besini-qvevri.svg", "photos/wine-bienbebido-pulpo.webp", "photos/wine-binekhi-krakhuna.webp", "photos/wine-binekhi-ojaleshi.webp", "photos/wine-binekhi-saperavi.svg", "photos/wine-campo-mancha-rosado.svg", "photos/wine-cape-original-chenin.webp", "photos/wine-davne-garnacha.webp", "photos/wine-fleis-unfiltered.svg", "photos/wine-gathering-storm.webp", "photos/wine-gato-negro-sauvignon.webp", "photos/wine-giuaani-kisi.webp", "photos/wine-giuaani-rkatsiteli.svg", "photos/wine-gurpegui-viura.webp", "photos/wine-la-linda-torrontes.webp", "photos/wine-mamiko-alazani-red.svg", "photos/wine-mamiko-alazani-white.webp", "photos/wine-mamiko-tsinandali.webp", "photos/wine-mukhrani-grappe-noire.svg", "photos/wine-mukhrani-khvanchkara.webp", "photos/wine-mukhrani-kindzmarauli.webp", "photos/wine-mukhrani-qvevri-white.webp", "photos/wine-mukhrani-rkatsiteli.webp", "photos/wine-mukhrani-saperavi.webp", "photos/wine-mukhrani-secret-red.webp", "photos/wine-mukhrani-secret-white.webp", "photos/wine-mukhrani-shavkapito.webp", "photos/wine-renome-riesling-chardonnay.webp", "photos/wine-renome-riesling-sauvignon.webp", "photos/wine-shildis-alazani-white.webp", "photos/wine-shildis-kindzmarauli.webp", "photos/wine-shildis-saperavi.svg", "photos/wine-shildis-tsinandali.webp", "photos/wine-tini-nero-davola.webp", "photos/wine-urban-riesling.webp"];
const root=new URL('./',self.location);
const paths=new Set(files.map(f=>new URL(f,root).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  try{
   // Cache only the app's static resources. A sign-in page cannot serve as an asset.
   for(let i=0;i<files.length;i+=8){
    await Promise.all(files.slice(i,i+8).map(async f=>{
     const url=new URL(f,root),r=await fetch(url,{credentials:'same-origin',cache:'reload'});
     if(!r.ok||r.redirected||r.type==='opaque')throw Error('Asset unavailable');
     const isPage=f==='index.html'||f==='study.html';
     if(!isPage&&r.headers.get('content-type')?.includes('text/html'))throw Error('Unexpected page');
     if(isPage&&!(await r.clone().text()).includes('id="content"'))throw Error('Unexpected page');
     await cache.put(url,r)
    }))
   }
   await self.skipWaiting();
  }catch(e){await caches.delete(cacheName);throw e}
 })())
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('jackson-study-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin)return;
 if(req.mode==='navigate'&&u.pathname===root.pathname+'study.html'){
   event.respondWith((async()=>{
     try{
       const fresh=await fetch(req,{cache:'no-store'});
       if(fresh.ok&&!fresh.redirected&&(await fresh.clone().text()).includes('id="content"'))return fresh;
     }catch{}
     return (await caches.open(cacheName)).match(new URL('study.html',root).href);
   })());
   return;
 }
 if(u.searchParams.get('v')===cacheName.slice('jackson-study-'.length))u.search='';
 const page=req.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===root.pathname+'index.html');
 if(!page&&!paths.has(u.href))return;
 const target=page?new URL('index.html',root).href:u.href;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(target))||fetch(req)))
});
