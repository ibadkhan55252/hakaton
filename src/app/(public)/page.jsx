"use client";

import Link from "next/link";
import { ArrowRight, Zap, TrendingUp, Users, CheckCircle, Star, Flame, Dumbbell, Apple, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-800 bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg">AI Fitness Coach</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-400 hover:text-white transition">Features</a>
            <a href="#how-it-works" className="text-sm text-gray-400 hover:text-white transition">How It Works</a>
            <a href="#pricing" className="text-sm text-gray-400 hover:text-white transition">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild size="sm" className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-gray-900 text-orange-400 border-orange-500/30">
              <Zap className="w-3 h-3 mr-2" />
              AI-Powered Fitness Training
            </Badge>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Your Personal AI<br />
              <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">Fitness Coach</span>
            </h1>

            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              Get personalized workout plans, nutrition guidance, and real-time coaching from AI. Achieve your fitness goals faster with data-driven insights and 24/7 support.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
                <Link href="/signup">Start Your Journey</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-gray-700 hover:bg-gray-900">
                <Link href="#demo">Watch Demo</Link>
              </Button>
            </div>
          </div>

          {/* Hero Image Placeholder */}
          <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gradient-to-b from-gray-900 to-black p-8 sm:p-12">
            <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Dumbbell className="w-16 h-16 mx-auto text-gray-700 mb-4" />
                <p className="text-gray-500">Replace with your demo image</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything You Need to Succeed</h2>
            <p className="text-xl text-gray-400">Comprehensive tools powered by AI to transform your fitness journey</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: "AI Workout Plans",
                desc: "Personalized routines tailored to your goals, experience level, and available equipment"
              },
              {
                icon: Apple,
                title: "Nutrition Coaching",
                desc: "Custom meal plans optimized for your calorie and macro targets aligned with your workouts"
              },
              {
                icon: Zap,
                title: "24/7 AI Coach",
                desc: "Ask questions anytime. Get instant answers about form, nutrition, recovery, and motivation"
              },
              {
                icon: TrendingUp,
                title: "Progress Tracking",
                desc: "Visual progress reports, body composition analysis, and AI-generated insights each week"
              },
              {
                icon: Flame,
                title: "Habit Building",
                desc: "Daily habit tracking, streak monitoring, and intelligent reminders to keep you accountable"
              },
              {
                icon: Users,
                title: "Community Support",
                desc: "Connect with others on their fitness journey and share achievements and progress photos"
              },
            ].map((feature, i) => (
              <div key={i} className="p-6 rounded-xl border border-gray-800 hover:border-orange-500/50 transition bg-gradient-to-br from-gray-900 to-black">
                <feature.icon className="w-8 h-8 text-orange-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center">How It Works</h2>

          <div className="grid md:grid-cols-4 gap-8 mb-12">
            {[
              { num: "1", title: "Complete Profile", desc: "Tell us your goals, experience level, and preferences" },
              { num: "2", title: "Get Your Plan", desc: "AI generates personalized workout and nutrition plans" },
              { num: "3", title: "Log Your Progress", desc: "Track workouts, meals, and take weekly progress photos" },
              { num: "4", title: "Level Up", desc: "Get AI feedback and adjust your plans for continuous improvement" },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                  {step.num}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center">Loved by Fitness Enthusiasts</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Chen",
                role: "Lost 25lbs in 3 months",
                text: "The AI coach understood my busy schedule and gave me workouts I could actually stick to. The personalized meal plans made nutrition simple."
              },
              {
                name: "Marcus Johnson",
                role: "Built 5lbs of muscle",
                text: "Having an AI coach available 24/7 kept me accountable. The form tips through video analysis were game-changing for my strength gains."
              },
              {
                name: "Emma Rodriguez",
                role: "Competed in first fitness show",
                text: "From beginner to competitor - the AI adapted my training perfectly through each phase of my prep. Couldn't have done it without this."
              },
            ].map((testimonial, i) => (
              <div key={i} className="p-6 rounded-xl border border-gray-800 bg-gradient-to-br from-gray-900 to-black">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-orange-500 text-orange-500" />
                  ))}
                </div>
                <p className="text-gray-300 mb-4">{testimonial.text}</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-orange-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-400">Start free. Scale as you grow.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Starter",
                price: "Free",
                period: "Forever",
                features: [
                  "AI fitness assessment",
                  "Basic workout plan",
                  "Habit tracking",
                  "1 chat per day",
                  "Limited progress photos"
                ]
              },
              {
                name: "Coach",
                price: "$9.99",
                period: "/month",
                features: [
                  "Everything in Starter",
                  "Unlimited AI chats",
                  "Personalized meal plans",
                  "Weekly AI insights",
                  "Unlimited progress photos",
                  "Form analysis videos",
                  "Meal database access"
                ],
                highlight: true
              },
              {
                name: "Elite",
                price: "$19.99",
                period: "/month",
                features: [
                  "Everything in Coach",
                  "Weekly plan adjustments",
                  "Priority AI responses",
                  "Advanced analytics",
                  "Export data & reports",
                  "No ads",
                  "API access"
                ]
              },
            ].map((plan, i) => (
              <div
                key={i}
                className={`p-8 rounded-xl border transition ${
                  plan.highlight
                    ? "border-orange-500 bg-gradient-to-br from-orange-500/10 to-red-500/10 scale-105"
                    : "border-gray-800 bg-gradient-to-br from-gray-900 to-black"
                }`}
              >
                {plan.highlight && (
                  <Badge className="mb-4 bg-orange-500 text-white">Most Popular</Badge>
                )}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-400 ml-2">{plan.period}</span>
                </div>
                <Button asChild className={`w-full mb-8 ${plan.highlight ? "bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600" : "border-gray-700"}`} variant={plan.highlight ? "default" : "outline"}>
                  <Link href="/signup">Get Started</Link>
                </Button>
                <ul className="space-y-3">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3 text-gray-300">
                      <CheckCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />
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
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6">Transform Your Body. Transform Your Life.</h2>
          <p className="text-xl text-gray-400 mb-8">Join thousands achieving their fitness goals with AI coaching.</p>
          <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
            <Link href="/signup">Start Your Free Trial Today</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-12 px-4 sm:px-6 lg:px-8 bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="font-bold">AI Fitness Coach</span>
              </div>
              <p className="text-gray-400 text-sm">Your personal AI fitness coach available 24/7</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Features</a></li>
                <li><a href="#" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
            <p>&copy; 2024 AI Fitness Coach. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
