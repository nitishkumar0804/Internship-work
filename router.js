
export function navigate(path) {
  window.location.hash = path.startsWith("/")
    ? `#${path}`
    : `#/${path}`;
}

export function getRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const parts = raw.split("/").filter(Boolean);

  return {
    path: raw,
    page: parts[0] || "home",
    id: parts[1] ? Number(parts[1]) : null
  };
}

export function onRouteChange(callback) {
  window.addEventListener("hashchange", callback);
}
