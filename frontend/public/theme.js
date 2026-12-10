// Apply the saved theme before first paint to avoid a flash of the wrong colours.
try {
  const t = localStorage.getItem("meetcite-theme");
  if (t === "dark" || (!t && matchMedia("(prefers-color-scheme: dark)").matches))
    document.documentElement.classList.add("dark");
} catch {}
