document.addEventListener("DOMContentLoaded", () => {
  const submenuToggles = document.querySelectorAll(
    ".blog-navbar .dropdown-submenu > .dropdown-toggle"
  );

  submenuToggles.forEach((toggle) => {
    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const submenu = toggle.nextElementSibling;
      if (!submenu) return;

      const parentMenu = toggle.closest(".dropdown-menu");
      if (parentMenu) {
        parentMenu
          .querySelectorAll(".dropdown-submenu > .dropdown-menu.show")
          .forEach((openMenu) => {
            if (openMenu !== submenu) {
              openMenu.classList.remove("show");
              const openToggle = openMenu.previousElementSibling;
              if (openToggle) {
                openToggle.classList.remove("show");
                openToggle.setAttribute("aria-expanded", "false");
              }
            }
          });
      }

      const isOpen = submenu.classList.toggle("show");
      toggle.classList.toggle("show", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  });

  document
    .querySelectorAll(".blog-navbar .nav-item.dropdown")
    .forEach((dropdown) => {
      dropdown.addEventListener("hidden.bs.dropdown", () => {
        dropdown
          .querySelectorAll(".dropdown-submenu > .dropdown-menu.show")
          .forEach((openMenu) => {
            openMenu.classList.remove("show");
            const openToggle = openMenu.previousElementSibling;
            if (openToggle) {
              openToggle.classList.remove("show");
              openToggle.setAttribute("aria-expanded", "false");
            }
          });
      });
    });
});
