"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoomerangVideoBg } from "@/components/boomerang-video-bg";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Fixed Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 md:px-14 py-4 sm:py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 256 256"
              className="w-6 h-6 text-[#191919]"
              fill="currentColor"
            >
              <path d="M 144 256 L 27.598 256 L 144 139.598 Z" />
              <path d="M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z" />
              <path d="M 0 204.402 L 0 112 L 92.402 112 Z" />
            </svg>
            <span className="text-[#191919] font-semibold text-base tracking-tight">
              Build Lasting Relationships
            </span>
          </div>

          {/* Center Links - Hidden below md */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#product" className="text-sm text-[#191919]/70 hover:text-[#191919] transition-colors duration-200">
              Product
            </a>
            <a href="#solutions" className="text-sm text-[#191919]/70 hover:text-[#191919] transition-colors duration-200">
              Solutions
            </a>
            <a href="#pricing" className="text-sm text-[#191919]/70 hover:text-[#191919] transition-colors duration-200">
              Pricing
            </a>
            <a href="#company" className="text-sm text-[#191919]/70 hover:text-[#191919] transition-colors duration-200">
              Company
            </a>
          </div>

          {/* CTA Button */}
          <Button
            asChild
            className="px-5 py-2.5 bg-[#191919] text-white text-sm font-medium rounded-lg hover:bg-[#191919]/90 transition-colors duration-200"
          >
            <Link href="/signup">Book A Demo</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex flex-col items-center overflow-hidden h-screen">
        {/* Video Background */}
        <BoomerangVideoBg />

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center pt-24 sm:pt-26 md:pt-32 px-4 sm:px-6">
          <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl leading-[1.1] tracking-tighter text-[#191919] font-normal text-center max-w-3xl">
            Build lasting<br />relationships.
          </h1>

          <p className="mt-5 sm:mt-6 md:mt-8 max-w-sm sm:max-w-md text-sm md:text-base text-[#191919]/70 leading-relaxed text-center">
            Conversational AI platform for modern financial institutions — agents that handle the full borrower lifecycle across email, SMS, and voice.
          </p>

          <Button
            asChild
            className="mt-6 sm:mt-8 md:mt-10 px-6 sm:px-8 py-3 sm:py-3.5 bg-[#191919] text-white font-medium rounded-lg hover:bg-[#191919]/90 transition-colors duration-200"
          >
            <Link href="/signup">Book A Demo</Link>
          </Button>
        </div>

        {/* Bottom Info Panel */}
        <div className="relative z-10 mt-auto w-full max-w-5xl px-4 sm:px-6">
          <div className="bg-white/90 backdrop-blur-sm border border-gray-200 border-b-0 pt-8 sm:pt-12 md:pt-16 px-5 sm:px-8 md:px-12 pb-0 shadow-sm">
            {/* Row 1 - What Do We Do */}
            <div className="grid md:grid-cols-2 gap-6 md:gap-8 lg:gap-16 mb-6 sm:mb-8 md:mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
                  WHAT DO WE DO?
                </p>
                <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-serif font-normal leading-tight tracking-tight text-[#191919]">
                  Conversations that<br />build momentum
                </h2>
              </div>

              <div className="text-sm md:text-[15px] text-[#191919]/70 leading-relaxed md:flex md:items-end">
                <p>
                  Conversational AI built for regulated financial institutions. Agents that hold a real conversation, plug into the systems you run, and show their work.
                </p>
              </div>
            </div>

            {/* Hairline Divider */}
            <div className="h-px bg-gray-200 w-full" />

            {/* Row 2 - Features */}
            <div className="grid sm:grid-cols-3 gap-2 md:gap-3 py-6 sm:py-8 md:py-10">
              {[
                { num: "01", label: "Conversational" },
                { num: "02", label: "Connected" },
                { num: "03", label: "Compliant" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="group bg-[#F4F3F3] hover:bg-[#eaeaea] transition-all duration-200 cursor-pointer px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[#191919]/40 text-sm font-medium">
                      {item.num}
                    </span>
                    <span className="text-[#191919]/30 text-sm">/</span>
                    <span className="font-medium text-[#191919] text-sm">
                      {item.label}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="product" className="py-20 px-4 sm:px-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gray-600 font-medium mb-4">
              CAPABILITIES
            </p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-normal text-[#191919] mb-4 leading-tight">
              Built for real conversations
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything you need to deploy conversational AI in regulated environments
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {[
              {
                title: "Multi-channel Conversations",
                description: "Email, SMS, voice, and web. One model. Same personality and knowledge.",
              },
              {
                title: "Regulatory Compliance",
                description: "Built-in compliance tracking. Every decision is logged and explainable.",
              },
              {
                title: "System Integration",
                description: "Connect to your core systems. Read and write data in real-time.",
              },
              {
                title: "Knowledge Management",
                description: "Upload your docs. The model learns them and uses them accurately.",
              },
              {
                title: "Performance Monitoring",
                description: "Real-time dashboards. See what's working and where agents struggle.",
              },
              {
                title: "Human Handoff",
                description: "When it's needed. Seamless transition to your team.",
              },
            ].map((feature, i) => (
              <div key={i} className="p-6 md:p-8 border border-gray-200 hover:border-gray-400 hover:shadow-lg transition-all duration-300">
                <h3 className="font-semibold text-[#191919] mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions Section */}
      <section id="solutions" className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gray-600 font-medium mb-4">
              USE CASES
            </p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-normal text-[#191919] mb-4 leading-tight">
              Solutions for every stage
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Borrower Onboarding",
                description: "Guide applicants through the entire process. Collect info, verify documents, answer questions.",
              },
              {
                title: "Account Support",
                description: "24/7 support for payments, balances, statements, and common questions.",
              },
              {
                title: "Collections",
                description: "Respectful, compliant outreach. Increase recovery rates with conversational engagement.",
              },
            ].map((solution, i) => (
              <div key={i} className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 group hover:border-gray-400 transition-all duration-300">
                <h3 className="font-semibold text-[#191919] text-lg mb-3">
                  {solution.title}
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed mb-6">
                  {solution.description}
                </p>
                <a href="#" className="flex items-center gap-2 text-sm font-medium text-gray-900 group-hover:gap-3 transition-all duration-200">
                  Learn more <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gray-600 font-medium mb-4">
              PRICING
            </p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-normal text-[#191919] mb-4 leading-tight">
              Plans that scale with you
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                name: "Starter",
                price: "Custom",
                description: "For pilots and proof-of-concept",
                features: ["Up to 1,000 conversations/month", "2 channels", "Basic reporting"],
              },
              {
                name: "Growth",
                price: "Custom",
                description: "For scaling operations",
                features: [
                  "Up to 100,000 conversations/month",
                  "All channels",
                  "Advanced analytics",
                  "Priority support",
                ],
                highlighted: true,
              },
              {
                name: "Enterprise",
                price: "Custom",
                description: "For high-volume deployments",
                features: [
                  "Unlimited conversations",
                  "Custom integrations",
                  "Dedicated support",
                  "SLAs & compliance audit",
                ],
              },
            ].map((plan, i) => (
              <div
                key={i}
                className={`p-8 rounded-lg border transition-all duration-300 ${
                  plan.highlighted
                    ? "bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 text-white shadow-xl"
                    : "bg-white border-gray-200 hover:border-gray-400"
                }`}
              >
                <h3 className={`text-2xl font-semibold mb-2 ${plan.highlighted ? "text-white" : "text-[#191919]"}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-4 ${plan.highlighted ? "text-gray-400" : "text-gray-600"}`}>
                  {plan.description}
                </p>
                <p className={`text-3xl font-semibold mb-6 ${plan.highlighted ? "text-white" : "text-[#191919]"}`}>
                  {plan.price}
                </p>
                <Button
                  asChild
                  className={`w-full mb-8 ${
                    plan.highlighted
                      ? "bg-white text-gray-900 hover:bg-gray-100"
                      : "bg-[#191919] text-white hover:bg-[#191919]/90"
                  }`}
                >
                  <Link href="/signup">Get started</Link>
                </Button>
                <ul className="space-y-3">
                  {plan.features.map((feature, j) => (
                    <li
                      key={j}
                      className={`flex items-center gap-3 text-sm ${
                        plan.highlighted ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      <Check className="w-4 h-4 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 bg-[#191919]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-normal text-white mb-6 leading-tight">
            Ready to transform your customer relationships?
          </h2>
          <p className="text-lg text-white/70 mb-8 max-w-2xl mx-auto">
            Join financial institutions building better borrower relationships with conversational AI.
          </p>
          <Button
            asChild
            className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-[#191919] font-medium rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <Link href="/signup">Book A Demo</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-gray-400 py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm mb-4">
            © 2026 Boomerang. Conversational AI for financial institutions.
          </p>
          <div className="flex justify-center gap-6 text-sm">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
