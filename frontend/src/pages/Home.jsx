


import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BrainCircuit,
  ShieldCheck,
  Zap,
  BarChart3,
  Code2,
  ArrowRight,
  Github,
  Globe,
  Database,
  Cpu,
  Layers,
  Terminal,
  Command,
  ExternalLink,
  FileCode,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const Home = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // Accounting for fixed nav height
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-indigo-600 selection:text-white">
      {/* 1. NAVIGATION BAR */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-500 px-8 ${
          scrolled ? "py-4" : "py-8"
        }`}
      >
        <div
          className={`max-w-7xl mx-auto flex justify-between items-center transition-all duration-500 ${
            scrolled
              ? "bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl shadow-indigo-100/20 px-6 py-3 rounded-2xl"
              : ""
          }`}
        >
          <div
            className="flex items-center gap-2 group cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center text-white shadow-lg group-hover:bg-indigo-600 transition-all">
              <BrainCircuit size={20} />
            </div>
            <span className="text-xs font-black tracking-[0.2em] text-slate-900 uppercase italic">
              AlgoEval
            </span>
          </div>

          <div className="hidden md:flex items-center gap-10">
            {["Features", "Benchmarks", "Documentation"].map((item) => (
              <button
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-[10px] font-black text-slate-800 uppercase tracking-widest px-4"
            >
              Login
            </Link>
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase hover:shadow-xl hover:shadow-indigo-200 transition-all"
            >
              {user ? "Dashboard" : "Initialize V3"}
            </Link>
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <header className="relative pt-60 pb-40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-20 items-center">
          <div className="relative z-10 text-left">
            <div className="inline-flex items-center gap-3 px-3 py-1 bg-indigo-50 rounded-lg border border-indigo-100 mb-8">
              <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-600">
                Enterprise Logic Normalization
              </span>
            </div>

            <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.85] italic uppercase mb-8">
              Code <span className="text-indigo-600">Validated</span> <br />
              at Scale.
            </h1>

            <p className="max-w-lg text-slate-500 text-lg font-medium leading-relaxed mb-10">
              Transform unstructured file uploads into high-fidelity data. Our neural
              rubric engine evaluates algorithmic complexity with $O(1)$
              latency.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs tracking-[0.2em] uppercase hover:bg-indigo-600 transition-all flex items-center gap-3"
              >
                Deploy Submission <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Abstract Hero Graphic */}
          <div className="relative hidden lg:block">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="relative bg-white p-8 rounded-[3rem] border border-slate-200 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
              <div className="flex items-center justify-between mb-8 border-b border-slate-50 pb-6">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                </div>
                <Layers size={18} className="text-indigo-600" />
              </div>
              <div className="space-y-6">
                {[70, 45, 90].map((width, i) => (
                  <div key={i} className="h-3 bg-slate-50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-1000"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-4 mt-8">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Normalization</p>
                    <p className="text-xl font-black italic text-slate-800 tracking-tighter">99.2%</p>
                  </div>
                  <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100">
                    <p className="text-[9px] font-black uppercase text-indigo-200 mb-1">Latency</p>
                    <p className="text-xl font-black italic text-white tracking-tighter">14ms</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. FEATURES SECTION */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-32 border-t border-slate-100">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-6">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em]">System Core</p>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic">The Rubric Standard</h2>
          </div>
          <p className="max-w-sm text-slate-400 text-xs font-bold uppercase leading-relaxed tracking-wider">
            Our pipeline utilizes O(n) normalization to ensure every logic branch is evaluated against global best practices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              icon: Zap,
              title: "Normalization",
              desc: "Turns unstructured pseudocode into Unified Logic Representations (ULR).",
              color: "bg-amber-500",
              light: "bg-amber-50",
            },
            {
              icon: ShieldCheck,
              title: "Validation",
              desc: "98.4% accuracy in identifying logic gate failures and procedural depth issues.",
              color: "bg-emerald-500",
              light: "bg-emerald-50",
            },
            {
              icon: BarChart3,
              title: "Scalability",
              desc: "Predicts algorithm performance across massive datasets using MongoDB Atlas metrics.",
              color: "bg-indigo-500",
              light: "bg-indigo-50",
            },
          ].map((feature, i) => (
            <div key={i} className="group p-1 bg-white rounded-[3rem] border border-slate-100 hover:border-indigo-100 transition-all duration-500">
              <div className="p-10 rounded-[2.8rem] h-full transition-all group-hover:bg-indigo-50/30">
                <div className={`${feature.light} w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                  <feature.icon className={`${feature.color.replace("bg-", "text-")}`} size={28} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter mb-4">{feature.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed tracking-tight">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. BENCHMARKS SECTION */}
      <section id="benchmarks" className="py-32 bg-slate-900 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
              <div className="inline-block px-4 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Real-time Performance</span>
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">Enterprise <br /> Benchmarking.</h2>
              <div className="grid grid-cols-2 gap-8 pt-4">
                {[
                  { label: "Processing Speed", val: "1.2s", icon: Cpu },
                  { label: "Data Integrity", val: "99.9%", icon: Database },
                ].map((stat, i) => (
                  <div key={i} className="space-y-2">
                    <stat.icon className="text-indigo-500" size={24} />
                    <p className="text-4xl font-black text-white italic tracking-tighter">{stat.val}</p>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-black/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <div className="font-mono text-sm space-y-3">
                <p className="text-indigo-400"># Initializing Logic Normalization...</p>
                <p className="text-slate-400 italic">"INPUT num"</p>
                <p className="text-emerald-400">✓ Detected I/O Node (Confidence: 1.0)</p>
                <p className="text-slate-400 italic">"IF (num MOD 2 == 0)"</p>
                <p className="text-amber-400">! Warning: Standard Entry header missing</p>
                <div className="h-2 w-full bg-slate-800 rounded-full mt-6 overflow-hidden">
                  <div className="h-full bg-indigo-500 w-[64%] animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-500 pt-2 uppercase font-black">Score: 64% Generated in 0.8s</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DOCUMENTATION SECTION (NEWLY ADDED) */}
      <section id="documentation" className="relative max-w-7xl mx-auto px-6 py-40 border-t border-slate-100 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-indigo-50/50 rounded-full blur-3xl -z-10" />
        
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] mb-4">Developer Hub</p>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none mb-8">
              Built for <br /> <span className="text-indigo-600">Scaling</span> Logic.
            </h2>
            <p className="text-slate-500 text-lg font-medium leading-relaxed mb-10 max-w-md">
              Connect your infrastructure to our REST API. Every submission is normalized and evaluated against custom rubrics, stored securely for long-term auditing.
            </p>
            
            <div className="space-y-4">
              {[
                { label: "API Reference", icon: Globe, detail: "RESTful Endpoints" },
                { label: "Normalization SDK", icon: Terminal, detail: "NPM / Python" }
              ].map((item, i) => (
                <button key={i} className="w-full group flex items-center justify-between gap-6 px-6 py-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                      <item.icon size={20} />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] font-black uppercase text-slate-800 tracking-widest">{item.label}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{item.detail}</p>
                    </div>
                  </div>
                  <ExternalLink size={14} className="text-slate-300 group-hover:text-indigo-600" />
                </button>
              ))}
            </div>
          </div>

          {/* Code Sample Block */}
          <div className="bg-slate-900 rounded-[2.5rem] p-1 shadow-2xl shadow-indigo-200/50">
            <div className="bg-slate-900 rounded-[2.3rem] p-8 border border-white/5">
              <div className="flex items-center gap-2 mb-8">
                <div className="px-3 py-1 bg-indigo-500/10 rounded-md border border-indigo-500/20">
                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest italic">Request Sample</span>
                </div>
              </div>
              <div className="font-mono text-xs space-y-4">
                <div className="flex gap-4">
                  <span className="text-indigo-400">POST</span>
                  <span className="text-slate-300">/v3/evaluate/normalize</span>
                </div>
                <div className="p-4 bg-black/30 rounded-xl border border-white/5 text-slate-400">
                  <p>{"{"}</p>
                  <p className="pl-4 text-emerald-400">"input_file": "algorithm_v1.txt",</p>
                  <p className="pl-4">"rubric": "complexity_standard",</p>
                  <p className="pl-4">"persist": <span className="text-amber-400">true</span></p>
                  <p>{"}"}</p>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest pt-4 border-t border-white/5">
                  <Command size={12} /> Press CMD+K to search docs
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA SECTION */}
      <section className="max-w-7xl mx-auto px-6 pb-32">
        <div className="bg-indigo-600 rounded-[3rem] p-16 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic mb-8 relative z-10">
            Ready to <br /> Normalize?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
            <Link to="/signup" className="px-10 py-5 bg-white text-indigo-600 rounded-2xl font-black text-xs tracking-widest uppercase hover:bg-slate-50 transition-all">
              Initialize V3 Engine
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-white border-t border-slate-100 pt-24 pb-12 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                  <BrainCircuit size={20} />
                </div>
                <span className="text-sm font-black uppercase tracking-widest italic">AlgoEval</span>
              </div>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xs mb-8">
                Building the future of algorithmic evaluation through logic normalization and real-time rubric mapping.
              </p>
              <div className="flex gap-4">
                <button className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all">
                  <Github size={18} />
                </button>
                <button className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all">
                  <Globe size={18} />
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 mb-6">Product</h4>
              <ul className="space-y-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Analyzer</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Rubric Engine</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Benchmarks</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 mb-6">Platform</h4>
              <ul className="space-y-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">API Docs</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Integrations</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Status</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 mb-6">Legal</h4>
              <ul className="space-y-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Privacy</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Terms</li>
                <li className="hover:text-indigo-600 cursor-pointer transition-colors">Security</li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">
              © 2026 Logic Normalization Systems • All Circuits Active
            </p>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">System Status: Operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;