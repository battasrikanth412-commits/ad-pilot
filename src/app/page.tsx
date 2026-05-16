"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Zap,
  BarChart3,
  Shield,
  ArrowRight,
  Check,
  Star,
  TrendingUp,
  DollarSign,
  Target,
  BrainCircuit,
  ChevronRight,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

// ─── Animated Counter ────────────────────────────────────────────
function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return (
    <span className="tabular-nums">
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

// ─── Navigation ──────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "glass-strong shadow-lg shadow-black/20" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Ad<span className="text-indigo-400">Pilot</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="btn-ghost text-sm">Features</a>
          <a href="#how-it-works" className="btn-ghost text-sm">How It Works</a>
          <a href="#pricing" className="btn-ghost text-sm">Pricing</a>
          <Link href="/dashboard" className="btn-secondary text-sm !py-2 !px-4">
            Sign In
          </Link>
          <Link href="/dashboard" className="btn-primary text-sm !py-2 !px-5 flex items-center gap-2">
            <span>Start Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 text-zinc-400 hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden glass-strong border-t border-zinc-800 px-6 py-6 animate-fade-in space-y-4">
          <a href="#features" className="block py-2 text-sm text-zinc-400 hover:text-white">Features</a>
          <a href="#how-it-works" className="block py-2 text-sm text-zinc-400 hover:text-white">How It Works</a>
          <a href="#pricing" className="block py-2 text-sm text-zinc-400 hover:text-white">Pricing</a>
          <Link href="/dashboard" className="btn-primary text-sm text-center !py-3 block">
            <span>Start Free Trial</span>
          </Link>
        </div>
      )}
    </nav>
  );
}

// ─── Hero Section ────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center hero-gradient bg-grid overflow-hidden">
      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-float delay-300" />

      <div className="relative max-w-5xl mx-auto px-6 text-center pt-24 pb-16">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" />
          AI-Powered Google Ads Optimization
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.08] tracking-tight mb-6 animate-fade-in-up">
          Stop Wasting Money
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
            on Google Ads
          </span>
        </h1>

        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-in-up delay-200">
          AdPilot finds your wasted ad spend, pauses money-burning keywords, and
          optimizes your campaigns — all explained in plain English.
          <span className="text-zinc-300 font-medium"> No marketing degree needed.</span>
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up delay-300">
          <Link
            href="/dashboard"
            className="btn-primary text-base !py-4 !px-8 flex items-center gap-2 group shadow-xl shadow-indigo-500/20"
          >
            <span>Start Free — No Credit Card</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#how-it-works" className="btn-secondary text-base !py-4 !px-8">
            See How It Works
          </a>
        </div>

        {/* Social proof */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-zinc-500 animate-fade-in delay-500">
          <div className="flex items-center gap-1.5">
            <div className="flex -space-x-2">
              {[1,2,3,4,5].map(i => (
                <div key={i} className={`w-7 h-7 rounded-full border-2 border-zinc-900 bg-gradient-to-br ${
                  i % 3 === 0 ? 'from-indigo-500 to-purple-500' : i % 2 === 0 ? 'from-emerald-500 to-teal-500' : 'from-amber-500 to-orange-500'
                }`} />
              ))}
            </div>
            <span className="ml-2">2,400+ businesses</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-1">4.9/5 rating</span>
          </div>
          <span>💰 $8.2M saved for customers</span>
        </div>

        {/* Stats bar */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto animate-fade-in-up delay-400">
          {[
            { label: "Avg. Wasted Spend Found", value: 1530, prefix: "$", suffix: "/mo", color: "text-red-400" },
            { label: "Avg. ROI Improvement", value: 47, suffix: "%", color: "text-emerald-400" },
            { label: "Setup Time", value: 5, suffix: " min", color: "text-indigo-400" },
          ].map((stat) => (
            <div key={stat.label} className="card p-6 text-center card-glow">
              <div className={`text-3xl font-bold ${stat.color} animate-count-up`}>
                <AnimatedNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="text-sm text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features Section ────────────────────────────────────────────
function Features() {
  const features = [
    {
      icon: BrainCircuit,
      title: "AI Keyword Analysis",
      description:
        "Our AI scans every keyword in your account and identifies the ones burning money with zero conversions. No more guessing.",
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      icon: DollarSign,
      title: "Wasted Spend Detection",
      description:
        "See exactly how much you're wasting each month. AdPilot highlights the specific keywords, match types, and campaigns draining your budget.",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      icon: Target,
      title: "1-Click Optimizations",
      description:
        "Don't just see problems — fix them instantly. Pause wasteful keywords, adjust bids, and add negative keywords with one click.",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      icon: BarChart3,
      title: "Health Score Dashboard",
      description:
        "Every campaign gets a 0–100 health score. Green means it's printing money. Red means it needs attention. Simple as that.",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      icon: TrendingUp,
      title: "Weekly AI Reports",
      description:
        "Get a plain-English email every Monday: what changed, what's working, what needs fixing. Written for humans, not marketing nerds.",
      color: "text-sky-400",
      bg: "bg-sky-500/10",
    },
    {
      icon: Shield,
      title: "Undo Any Change",
      description:
        "Every optimization can be reverted with one click. We keep a full history so you're always in control.",
      color: "text-rose-400",
      bg: "bg-rose-500/10",
    },
  ];

  return (
    <section id="features" className="py-32 px-6 relative bg-gradient-mesh">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-4">
            <Zap className="w-4 h-4" />
            Features
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Everything You Need to
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Stop Wasting Ad Money
            </span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Built for small business owners who want results, not complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="feature-card group animate-fade-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Connect Google Ads",
      desc: "Sign in with Google and grant read access to your Ads account. Takes 30 seconds.",
    },
    {
      num: "02",
      title: "AI Scans Everything",
      desc: "Our AI analyzes every campaign, keyword, and match type to find what's working and what's wasting money.",
    },
    {
      num: "03",
      title: "Review Plain-English Insights",
      desc: "See exactly what's wrong, why it's wrong, and how much it's costing you — no jargon.",
    },
    {
      num: "04",
      title: "Apply Fixes in 1 Click",
      desc: "Pause bad keywords, adjust bids, and add negative keywords. All reversible, all tracked.",
    },
  ];

  return (
    <section id="how-it-works" className="py-32 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
            <ChevronRight className="w-4 h-4" />
            How It Works
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            From Wasting Money to
            <br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Saving Thousands
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {steps.map((step, i) => (
            <div
              key={step.num}
              className="card p-8 card-glow group animate-fade-in-up"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                  <span className="text-indigo-400 font-bold text-sm">{step.num}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing Section ─────────────────────────────────────────────
function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: 49,
      desc: "For businesses spending up to $2,000/mo on ads",
      features: [
        "1 Google Ads account",
        "Up to 5 campaigns",
        "Weekly AI reports",
        "1-click optimizations",
        "Email support",
      ],
      popular: false,
    },
    {
      name: "Growth",
      price: 99,
      desc: "For businesses spending $2,000–$5,000/mo on ads",
      features: [
        "2 Google Ads accounts",
        "Unlimited campaigns",
        "Daily AI reports",
        "1-click optimizations",
        "Advanced keyword analysis",
        "Priority support",
        "Slack notifications",
      ],
      popular: true,
    },
    {
      name: "Agency",
      price: 249,
      desc: "For agencies managing multiple client accounts",
      features: [
        "10 Google Ads accounts",
        "Unlimited campaigns",
        "Real-time monitoring",
        "Custom AI models",
        "White-label reports",
        "Dedicated account manager",
        "API access",
      ],
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-32 px-6 bg-gradient-mesh">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-4">
            <DollarSign className="w-4 h-4" />
            Pricing
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Simple, Transparent
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Pricing
            </span>
          </h2>
          <p className="text-zinc-400 text-lg">
            Pay less than you waste. Cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`pricing-card ${plan.popular ? "popular" : ""}`}
            >
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className="text-sm text-zinc-500 mb-6">{plan.desc}</p>
              <div className="mb-8">
                <span className="text-5xl font-extrabold">${plan.price}</span>
                <span className="text-zinc-500 ml-1">/mo</span>
              </div>
              <Link
                href="/dashboard"
                className={`block text-center py-3.5 rounded-xl font-semibold text-sm transition-all ${
                  plan.popular
                    ? "btn-primary"
                    : "btn-secondary"
                }`}
              >
                <span>Start Free Trial</span>
              </Link>
              <ul className="mt-8 space-y-3.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-zinc-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Section ─────────────────────────────────────────────────
function CTA() {
  return (
    <section className="py-32 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="card p-12 md:p-16 card-glow animate-pulse-glow relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5" />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              Ready to Stop Wasting
              <br />
              Ad Money?
            </h2>
            <p className="text-zinc-400 text-lg mb-8 max-w-lg mx-auto">
              Join 2,400+ small businesses that saved an average of $1,530/month
              with AdPilot.
            </p>
            <Link
              href="/dashboard"
              className="btn-primary text-base !py-4 !px-10 inline-flex items-center gap-2 group shadow-xl shadow-indigo-500/20"
            >
              <span>Start Your Free 14-Day Trial</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-xs text-zinc-600 mt-4">No credit card required · Cancel anytime</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ──────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-zinc-800/50 py-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-sm">
            Ad<span className="text-indigo-400">Pilot</span>
          </span>
        </div>
        <div className="flex items-center gap-8 text-sm text-zinc-500">
          <a href="#" className="hover:text-zinc-300 transition-colors">Privacy</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Terms</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Support</a>
        </div>
        <p className="text-xs text-zinc-600">
          © {new Date().getFullYear()} AdPilot. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// ─── Landing Page ────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <CTA />
      <Footer />
    </>
  );
}
