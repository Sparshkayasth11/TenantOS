// Demo companies shown in the Brand Switcher.
// The backend has no "list all companies" route, so this list is fixed for now.
// The colours match the seed data. The page you are on always uses the colour
// that comes from the backend, so these are only little preview dots.
export const COMPANIES = [
  { id: "alpha", name: "Alpha Corp", color: "#1D4ED8" },
  { id: "beta", name: "Beta Labs", color: "#0F766E" },
];

// Can we switch company by changing the subdomain of this address?
// - an IP address (like 169.254.1.2) has no subdomain
// - *.vercel.app addresses cannot have our own company subdomains
export function canSwitchByHost(hostname = window.location.hostname) {
  const isIp = /^\d+(\.\d+){3}$/.test(hostname);
  return !isIp && !hostname.endsWith(".vercel.app");
}

// The same page on another company's address.
//   alpha.lvh.me:5173/users  ->  beta.lvh.me:5173/users
//   localhost:5173/users     ->  beta.localhost:5173/users
export function urlForCompany(id, path, loc = window.location) {
  const parts = loc.hostname.split(".");
  const hasCompanyLabel =
    parts.length >= 3 || (parts.length === 2 && parts[1] === "localhost");

  if (hasCompanyLabel)
    parts[0] = id; // replace the first part
  else parts.unshift(id); // add the company in front

  const port = loc.port ? `:${loc.port}` : "";
  return `${loc.protocol}//${parts.join(".")}${port}${path}`;
}