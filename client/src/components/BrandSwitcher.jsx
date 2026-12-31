import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { COMPANIES, canSwitchByHost, urlForCompany } from "../data/companies";
import "./BrandSwitcher.css";

// The company tile at the top of the sidebar. Click it to open a list of companies
// and move to another one. Each company has its own address, brand colour and sign-in.
export default function BrandSwitcher() {
  const { company, tenant } = useTheme();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const logoUrl = tenant?.branding?.logoUrl;
  const initial = tenant?.name?.[0] || "?";

  // close the menu on Escape or a click outside it
  useEffect(() => {
    if (!open) return undefined;

    function onClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(id) {
    setOpen(false);
    if (id === company) return;
    // A login belongs to one company, so a signed-in user lands on the other
    // company's sign-in page. Otherwise stay on the same page.
    const path = user ? "/" : window.location.pathname;
    window.location.assign(urlForCompany(id, path));
  }

  const tile = (
    <>
      {logoUrl ? (
        <img className="iv-logo" src={logoUrl} alt="" />
      ) : (
        <span className="iv-logo">{initial}</span>
      )}
      <div className="iv-workspace-text">
        <strong>{tenant?.name}</strong>
        <span>TenantOS workspace</span>
      </div>
    </>
  );

  // On addresses where company subdomains are impossible, show the tile without a menu.
  if (!canSwitchByHost()) {
    return (
      <div className="bs-wrap">
        <div className="bs-trigger bs-static">{tile}</div>
      </div>
    );
  }

  return (
    <div className="bs-wrap" ref={wrapRef}>
      <button
        type="button"
        className="bs-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {tile}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`bs-chevron${open ? " open" : ""}`}
        />
      </button>

      {open && (
        <div className="bs-menu" role="menu" aria-label="Switch company">
          <p className="bs-menu-title">Switch company</p>
          {COMPANIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="menuitem"
              className={`bs-item${c.id === company ? " current" : ""}`}
              onClick={() => choose(c.id)}
            >
              <span className="bs-dot" style={{ background: c.color }}>
                {c.name[0]}
              </span>
              <span className="bs-name">{c.name}</span>
              {c.id === company && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
          {user && <p className="bs-hint">Each company has its own sign-in.</p>}
        </div>
      )}
    </div>
  );
}