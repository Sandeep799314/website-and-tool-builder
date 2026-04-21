// src/pages/ExtraPage.jsx
import React from "react";
import Navbar from "../components/Navbar/Navbar";
import { Link } from "react-router-dom";

const PAGE_CONTENT = {
  about: {
    title: "About Us",
    content: "Welcome to our travel platform. We are dedicated to providing the best travel experiences and holiday planning for our customers. Our mission is to make travel accessible, organized, and unforgettable."
  },
  blog: {
    title: "Travel Blog",
    content: "Stay tuned for our latest travel stories, tips, and destination guides. Our blog is coming soon with exciting content from around the world."
  },
  help: {
    title: "Help Center",
    content: "Need assistance? Our help center is here for you. Find answers to frequently asked questions about bookings, cancellations, and travel requirements."
  },
  contact_page: {
    title: "Contact Us",
    content: "Get in touch with our team. Whether you have a question about a package or need custom planning, we're just a message away."
  },
  privacy: {
    title: "Privacy Policy",
    content: "Your privacy is important to us. This policy explains how we collect, use, and protect your personal information when you use our services."
  },
  terms: {
    title: "Terms & Conditions",
    content: "By using our platform, you agree to these terms and conditions. Please read them carefully to understand your rights and responsibilities."
  }
};

export default function ExtraPage({ type, pageData, pageId }) {
  const data = PAGE_CONTENT[type] || { title: "Page Not Found", content: "The requested page does not exist." };
  const themeColor = pageData?.themeColor || "#E8960C";
  const homeUrl = pageId ? `/view/${pageId}` : "/";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar branding={pageData?.branding} themeColor={themeColor} extraPages={pageData?.extraPages} pageId={pageId} />
      
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100">
          <h1 className="text-4xl font-black text-gray-900 mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
            {data.title}
          </h1>
          <div className="w-20 h-1.5 rounded-full mb-10" style={{ background: themeColor }} />
          
          <div className="prose prose-lg text-gray-600 leading-relaxed">
            <p>{data.content}</p>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between">
            <Link to={homeUrl} className="text-sm font-bold flex items-center gap-2" style={{ color: themeColor }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              Back to Home
            </Link>
            <div className="flex gap-4">
               {pageData?.extraPages?.filter(p => p !== type).slice(0, 2).map(pId => (
                 <Link key={pId} to={`${homeUrl}?subPage=${pId}`} className="text-xs font-bold text-gray-400 hover:text-gray-600 uppercase tracking-widest transition-colors">
                   {pId.replace('_', ' ')}
                 </Link>
               ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-12 bg-gray-900 text-center">
         <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center justify-center gap-3 mb-6">
               <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ background: themeColor }}>
                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
               </div>
               <span className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                 {pageData?.branding?.value || "travsplatform"}
               </span>
            </div>
            <p className="text-gray-500 text-xs mb-6 max-w-md mx-auto leading-relaxed">
               Your smart travel planning companion. Discover holidays, compare packages and plan your dream trip effortlessly.
            </p>
            <div className="flex justify-center gap-6 mb-8 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
               <Link to={homeUrl} className="hover:text-white transition-colors">Home</Link>
               {pageData?.extraPages?.map(pId => (
                 <Link key={pId} to={`${homeUrl}?subPage=${pId}`} className="hover:text-white transition-colors">
                   {pId.replace('_', ' ')}
                 </Link>
               ))}
            </div>
            <div className="text-[10px] text-gray-600">
               © 2026 {pageData?.branding?.value || "travsplatform"}. All rights reserved.
            </div>
         </div>
      </footer>
    </div>
  );
}
