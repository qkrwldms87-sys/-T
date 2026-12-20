// 앱 파일을 기기에 저장해 두는 파일이에요. 인터넷이 없어도 열리게 해 줘요.
// 앱 내용을 고쳐서 새로 올리면 인터넷이 될 때 자동으로 최신 버전으로 바뀌어요.
// 예전 파일이 계속 보이면 아래 CACHE 이름의 숫자를 하나 올려서 다시 올려 주세요.
var CACHE = "app-v21";
var FILES = [
  "./", "./index.html", "./speaking.html", "./teacher.html", "./config.js",
  "./icon-quiz-192.png", "./icon-quiz-512.png", "./apple-touch-icon-quiz.png",
  "./icon-speak-192.png", "./icon-speak-512.png", "./apple-touch-icon-speak.png",
  "./manifest-grow.json", "./icon-grow-192.png", "./icon-grow-512.png", "./icon-grow-maskable-512.png", "./apple-touch-icon-grow.png", "./favicon-grow-64.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(FILES.map(function (f) { return c.add(new Request(f, { cache: "reload" })).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 인터넷이 되면 항상 최신 파일을 받고, 느리거나 안 되면 저장해 둔 파일을 보여 줘요.
// (Supabase 서버와 주고받는 데이터는 다른 주소라서 여기서 건드리지 않아요)
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var isConfig = /\/config\.js$/.test(url.pathname);
  e.respondWith(
    new Promise(function (resolve) {
      var done = false;
      // config.js는 저장본보다 최신본이 중요해서 조금 더 오래 기다려요
      var timer = setTimeout(function () {
        caches.match(req, { ignoreSearch: true }).then(function (r) { if (r && !done) { done = true; resolve(r); } });
      }, isConfig ? 8000 : 3500);
      fetch(req, { cache: "no-cache" }).then(function (res) {
        clearTimeout(timer);
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        if (!done) { done = true; resolve(res); }
      }).catch(function () {
        clearTimeout(timer);
        caches.match(req, { ignoreSearch: true }).then(function (r) {
          if (!done) { done = true; resolve(r || new Response("오프라인이에요. 인터넷에 연결한 뒤 다시 열어 주세요.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })); }
        });
      });
    })
  );
});
