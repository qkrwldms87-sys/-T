// 앱 파일을 기기에 저장해 두는 파일이에요. 인터넷이 없어도 열리게 해 줘요.
// 앱 내용을 고쳐서 새로 올리면 인터넷이 될 때 자동으로 최신 버전으로 바뀌어요.
var CACHE = "app-v2";
var FILES = [
  "./", "./index.html", "./speaking.html",
  "./icon-quiz-192.png", "./icon-quiz-512.png", "./apple-touch-icon-quiz.png",
  "./icon-speak-192.png", "./icon-speak-512.png", "./apple-touch-icon-speak.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); }));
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
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        caches.match(req, { ignoreSearch: true }).then(function (r) { if (r && !done) { done = true; resolve(r); } });
      }, 3500);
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
