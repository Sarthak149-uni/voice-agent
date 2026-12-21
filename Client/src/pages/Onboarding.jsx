import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiFileText, FiMic, FiCode, FiSettings } from "react-icons/fi";

const steps = [
  { number: "01", title: "Set up your assistant", detail: "Choose its name, describe your business, select a tone and add your Gemini API key.", icon: FiSettings, action: "Open Assistant Builder", path: "/builder" },
  { number: "02", title: "Teach it about your business", detail: "Upload a company profile, service catalogue, FAQs or policies in PDF, DOCX, XLSX, CSV, JSON, TXT or Markdown format.", icon: FiFileText, action: "Add company documents", path: "/builder" },
  { number: "03", title: "Preview the experience", detail: "Ask questions, test follow-ups and listen to spoken answers before publishing.", icon: FiMic, action: "Preview assistant", path: "/builder" },
  { number: "04", title: "Add it to your website", detail: "Copy your private embed snippet and paste it before the closing body tag on your website.", icon: FiCode, action: "Get embed code", path: "/builder" },
];

export default function Onboarding({ user }) {
  const navigate = useNavigate();
  return <main className="min-h-[calc(100vh-72px)] bg-[#070b18] px-4 py-12 text-slate-100 sm:px-8">
    <div className="mx-auto max-w-5xl">
      <div className="mb-10 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[.28em] text-cyan-300">Welcome to Ellira AI</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Let's build your first <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">voice assistant.</span></h1>
        <p className="mt-5 text-base leading-7 text-slate-400">Hi {user?.name || "there"} — follow these four steps to create an assistant that understands your business, answers visitors and speaks naturally.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {steps.map(({number,title,detail,icon:Icon,action,path})=><article key={number} className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#17213a] to-[#0d1428] p-6 shadow-[0_22px_60px_rgba(0,0,0,.25)]">
          <div className="flex items-start justify-between"><span className="text-3xl font-black text-violet-300">{number}</span><span className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-xl text-cyan-200"><Icon/></span></div>
          <h2 className="mt-6 text-xl font-bold">{title}</h2><p className="mt-3 min-h-14 text-sm leading-6 text-slate-400">{detail}</p>
          <button onClick={()=>navigate(path)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white"> {action} <FiArrowRight/></button>
        </article>)}
      </div>
      <p className="mt-8 rounded-2xl border border-white/10 bg-white/[.03] p-4 text-sm leading-6 text-slate-400">Your business documents and assistant settings are isolated to your account. Your Gemini API key is stored encrypted by the server and is not exposed in the embed snippet.</p>
    </div>
  </main>;
}
