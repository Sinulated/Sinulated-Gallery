window.addEventListener("error", function (event) {
  fetch("/api/debug-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "error",
      message: String(event.message || "").slice(0, 500),
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    }),
  }).catch(function () {});
});

window.addEventListener("unhandledrejection", function (event) {
  fetch("/api/debug-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "unhandledrejection",
      message:
        event.reason instanceof Error
          ? String(event.reason.message || "").slice(0, 500)
          : String(event.reason || "").slice(0, 500),
    }),
  }).catch(function () {});
});
