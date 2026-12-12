"use strict";
(() => {
  const txt = (ar, en) => (window.RAMZ_LANG === "en" ? en : ar);
  const state = document.querySelector("#offline-status");
  const button = document.querySelector("#install-app");
  if (!state) return;

  let status = "preparing";
  function render() {
    if (status === "preparing") {
      state.textContent = txt("جاري تجهيز ملفات القراءة للعمل بدون إنترنت…", "Preparing the offline reading files…");
    } else if (status === "ready") {
      state.textContent = txt(
        "جاهز للعمل بدون إنترنت. ملفات قراءة الصور بتتحفظ تلقائيًا أول مرة تقرأ فيها صورة. للتثبيت افتح قائمة المتصفح لو زر التثبيت مش ظاهر.",
        "Ready for offline use. The image-reading files are saved automatically the first time you read an image. To install, open the browser menu if the install button is not shown."
      );
    } else if (status === "incomplete") {
      state.textContent = txt(
        "ملفات القراءة لسه ما اكتملتش. اتصل بالإنترنت وحدّث الصفحة.",
        "The reading files are not ready yet. Connect to the internet and refresh."
      );
    } else if (status === "unsupported") {
      state.textContent = txt("التشغيل دون إنترنت غير مدعوم في المتصفح الحالي.", "Offline use is not supported in this browser.");
    } else {
      state.textContent = txt("تعذّر تجهيز وضع بدون إنترنت. جرّب تحديث الصفحة.", "Could not prepare offline mode. Try refreshing the page.");
    }
  }
  document.addEventListener("ramz:lang", render);
  render();

  if (!("serviceWorker" in navigator)) {
    status = "unsupported";
    render();
    return;
  }

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    if (button) button.hidden = false;
  });
  if (button) button.addEventListener("click", async () => {
    if (!installPrompt) return;
    const current = installPrompt;
    installPrompt = null;
    button.hidden = true;
    await current.prompt();
  });
  window.addEventListener("appinstalled", () => { if (button) button.hidden = true; });

  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
    const watch = (worker) => {
      if (!worker) return;
      const update = () => {
        if (worker.state === "activated") { status = "ready"; render(); }
        if (worker.state === "redundant" && !reg.active) { status = "incomplete"; render(); }
      };
      worker.addEventListener("statechange", update);
      update();
    };
    if (reg.active && reg.active.state === "activated") { status = "ready"; render(); }
    else watch(reg.installing || reg.waiting);
    reg.addEventListener("updatefound", () => watch(reg.installing));
  }).catch(() => {
    status = "failed";
    render();
  });
})();
