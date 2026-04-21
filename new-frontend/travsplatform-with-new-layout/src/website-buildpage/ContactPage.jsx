// src/website-buildpage/ContactPage.jsx
import React from "react";
import Navbar from "../components/Navbar/Navbar";
import ContactForm from "../components/ContactForm/ContactForm";

export default function ContactPage({ pageData }) {
  const themeColor = pageData?.themeColor || "#E8960C";
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar branding={pageData?.branding} themeColor={themeColor} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h1 className="text-5xl font-black text-gray-900 mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>Get in Touch</h1>
            <p className="text-gray-500 text-lg leading-relaxed mb-10">
              Have a specific requirement or just want to say hi? We'd love to hear from you.
            </p>
            <div className="space-y-6">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-xl">📍</div>
                 <span className="text-gray-600 font-medium">Mumbai, MH, India</span>
               </div>
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-xl">📧</div>
                 <span className="text-gray-600 font-medium">support@travsplatform.com</span>
               </div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
            <ContactForm isAdmin={false} themeColor={themeColor} />
          </div>
        </div>
      </main>
    </div>
  );
}
