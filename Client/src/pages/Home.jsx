import React from "react";
import { useNavigate } from "react-router-dom";
import BusinessDemo from "../Components/BusinessDemo";
import logo from "../assets/logo.png";

const capabilities = [
  ["01", "Voice-first experiences", "Natural conversations with speech recognition, clear speech playback and readable transcripts."],
  ["02", "Your business knowledge", "Ground answers in uploaded company documents instead of making up prices, policies or services."],
  ["03", "Designed for your brand", "Customize assistant identity, tone, appearance and website navigation."],
  ["04", "Deploy anywhere", "Publish an assistant and embed it into your website with one script."],
];

export default function Home({ user }) {
  const navigate = useNavigate();
  return <main className="min-h-screen overflow-hidden bg-[#070b18] text-slate-100">
    <section className="relative px-5 pb-20 pt-16 sm:px-8 lg:pt-24">
      <div className="pointer-events-none absolute -left-32 top-12 h-96 w-96 rounded-full bg-violet-700/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 top-48 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-sm font-medium text-violet-200"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" /> AI voice platform · Built for business</div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[.28em] text-cyan-300">Meet Ellira AI</p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl xl:text-7xl">Give your website a <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">voice that works.</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">Create a helpful AI assistant that speaks naturally, understands your business and guides visitors with answers grounded in your own knowledge.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button onClick={()=>navigate("/builder")} className="rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-4 font-semibold text-white shadow-[0_12px_45px_rgba(124,58,237,.28)] transition hover:-translate-y-0.5">Build your assistant <span aria-hidden>↗</span></button>
            <button onClick={()=>document.getElementById("live-demo")?.scrollIntoView({behavior:"smooth"})} className="rounded-2xl border border-white/15 bg-white/[.04] px-7 py-4 font-semibold text-slate-200 transition hover:bg-white/[.08]">Try live demo</button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500"><span>✦ Supabase authentication</span><span>✦ Gemini-powered responses</span><span>✦ Website embed</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute inset-8 rounded-[3rem] bg-gradient-to-br from-violet-600/30 to-cyan-400/20 blur-3xl" />
          <div className="relative rounded-[2.2rem] border border-white/10 bg-gradient-to-br from-[#18213b] to-[#0c1225] p-6 shadow-[0_35px_100px_rgba(0,0,0,.55)] sm:p-8">
            <div className="flex items-center justify-between"><div className="flex items-center gap-3"><img src={logo} alt="Ellira AI" className="h-10 w-10 rounded-xl"/><div><p className="font-semibold">Ellira Voice Studio</p><p className="text-xs text-slate-400">Your assistant, in real time</p></div></div><span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">● Ready</span></div>
            <div className="relative mx-auto my-12 flex h-52 w-52 items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-violet-300/20 animate-[spin_18s_linear_infinite]" />
              <div className="absolute inset-4 rounded-full border border-cyan-300/20 animate-[spin_12s_linear_infinite_reverse]" />
              <div className="absolute inset-8 rounded-full bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 opacity-80 blur-2xl" />
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[#a78bfa] via-[#6d5dfc] to-[#22d3ee] shadow-[inset_-12px_-14px_25px_rgba(5,8,30,.45),0_0_65px_rgba(139,92,246,.6)]"><div className="h-16 w-16 rounded-full border border-white/50 bg-white/15 shadow-[inset_0_0_22px_rgba(255,255,255,.45)] backdrop-blur-xl" /></div>
            </div>
            <div className="flex items-center justify-center gap-1.5">{[18,30,43,25,52,34,18,40,55,28,16,36,48,22,14].map((h,i)=><span key={i} className="w-1.5 rounded-full bg-gradient-to-t from-violet-500 to-cyan-300" style={{height:h}} />)}</div>
            <p className="mt-4 text-center text-sm text-slate-400">A more human way to help your visitors.</p>
          </div>
        </div>
      </div>
    </section>
    <section id="live-demo" className="px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[.25em] text-cyan-300">Try it yourself</p><h2 className="mt-3 text-3xl font-bold sm:text-4xl">Meet the Sentrox business assistant</h2><p className="mt-3 max-w-2xl text-slate-400">Ask about services, process or how to get in touch. Try speaking or typing.</p></div><span className="w-fit rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200">LIVE INTERACTIVE EXAMPLE</span></div>
        <BusinessDemo />
      </div>
    </section>
    <section className="border-y border-white/5 bg-white/[.02] px-5 py-20 sm:px-8"><div className="mx-auto max-w-7xl"><div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[.25em] text-violet-300">Built to be useful</p><h2 className="mt-3 text-3xl font-bold sm:text-4xl">From a simple question to a smarter customer experience.</h2></div><div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{capabilities.map(([n,t,d])=><article key={n} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.02] p-6 shadow-[0_18px_45px_rgba(0,0,0,.18)]"><p className="text-3xl font-black text-violet-300">{n}</p><h3 className="mt-6 text-lg font-semibold">{t}</h3><p className="mt-3 text-sm leading-6 text-slate-400">{d}</p></article>)}</div></div></section>
    <footer className="px-5 py-10 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><img src={logo} alt="" className="h-9 w-9 rounded-lg"/><div><p className="font-semibold">Ellira AI</p><p className="text-xs text-slate-500">Voice assistants for modern websites</p></div></div><p className="text-xs text-slate-600">© {new Date().getFullYear()} ElliraAI. All rights reserved.</p></div></footer>
  </main>;
}
