// src/components/Navbar/Navbar.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Navbar({ branding, themeColor, extraPages = [], pageId }) {
  const brandingValue = branding?.value || "travsplatform";
  const brandingType = branding?.type || "text";
  const bgColor = themeColor || "#E8960C";

  const PAGE_MAP = {
    about: "About",
    blog: "Blog",
    help: "Help",
    contact_page: "Contact",
    privacy: "Privacy",
    terms: "Terms"
  };

  const homeUrl = pageId ? `/view/${pageId}` : "/";

  return (
    <nav
      style={{ backgroundColor: bgColor }}
      className="px-8 py-0 flex items-center justify-between h-14 shadow-md w-full z-40"
    >
      {/* Logo / Branding */}
      {brandingType === "logo" && brandingValue ? (
        <Link to={homeUrl}>
          <img
            src={brandingValue}
            alt="Logo"
            className="h-9 w-auto object-contain rounded"
          />
        </Link>
      ) : (
        <Link to={homeUrl} className="text-white text-2xl font-black tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
          {brandingValue}
        </Link>
      )}

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-6">
        <Link to={homeUrl} className="text-white text-xs font-bold uppercase tracking-widest hover:opacity-80 transition-opacity">Home</Link>
        {extraPages.map((pId) => (
          <Link 
            key={pId} 
            to={`${homeUrl}?subPage=${pId}`} 
            className="text-white text-xs font-bold uppercase tracking-widest hover:opacity-80 transition-opacity"
          >
            {PAGE_MAP[pId] || pId}
          </Link>
        ))}
      </div>

      <div className="md:hidden" />
    </nav>
  );
}
