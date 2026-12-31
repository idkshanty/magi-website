// every page asks for the password first. This keeps a curious visitor out,
// but it isn't real security: the site's files and code are public.
(() => {
  try {
    if (sessionStorage.getItem("unlocked") === "1") return;
  } catch {
    return;
  }
  const page = location.pathname.split("/").pop().replace(/\.html$/, "");
  document.documentElement.style.visibility = "hidden"; // no peeking while we leave
  location.replace(`MagiHTML.html?next=${encodeURIComponent(`${page}.html${location.hash}`)}`);
})();
