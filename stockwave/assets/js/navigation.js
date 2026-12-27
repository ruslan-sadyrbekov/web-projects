const menuToggle = document.getElementById("menuToggle");
if (menuToggle) {
  const menu = document.getElementById("mainMenu");
  menuToggle.addEventListener("click", () => {
    const open = menu.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.classList.contains("show")) {
      menu.classList.remove("show");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
}
