// Runs before the page is drawn, so a chosen theme never flashes the other one.
try {
  const theme = localStorage.getItem("niteni.theme");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
} catch {
  // Storage can be switched off. The system theme is used instead.
}
