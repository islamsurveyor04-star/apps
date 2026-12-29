/* تسجيل الـservice worker + تثبيت التطبيق (لوحة إسلام) */
(function () {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () {});
  });
})();
