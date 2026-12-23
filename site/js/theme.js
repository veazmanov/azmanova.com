// Light/dark toggle. With no saved choice the site follows the system
// setting; clicking switches to the opposite of what is showing and
// remembers it in localStorage.
(function () {
  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  if (!button) return;
  var system = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    return root.dataset.theme || (system.matches ? "dark" : "light");
  }
  function label() {
    var next = current() === "dark" ? "Light" : "Dark";
    button.textContent = next + " mode";
    button.setAttribute("aria-label", "Switch to " + next.toLowerCase() + " mode");
  }

  button.hidden = false;
  label();
  button.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    label();
  });
  system.addEventListener("change", label);
})();
