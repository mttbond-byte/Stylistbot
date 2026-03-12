import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-lg font-semibold text-gray-900">StylistBot</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Dashboard
            </Link>
            <Link
              href="/onboarding"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:py-32">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-sm text-violet-700 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
            AI-Powered Personal Styling
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Your wardrobe,{" "}
            <span className="text-violet-600">intelligently styled</span>
          </h1>
          <p className="mt-6 text-lg text-gray-500 max-w-2xl mx-auto">
            StylistBot learns your style, analyzes your wardrobe, and generates
            weather-perfect outfit recommendations every day. Stop stressing about
            what to wear.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="rounded-xl bg-violet-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all hover:shadow-xl"
            >
              Start Your Style Journey
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-gray-300 px-8 py-3.5 text-base font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              View Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-12">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Upload & Analyze",
                description:
                  "Upload a photo and your wardrobe. Our AI analyzes your body type, skin tone, and identifies your personal style archetype.",
                color: "bg-pink-100 text-pink-700",
              },
              {
                step: "2",
                title: "Build Your Profile",
                description:
                  "We map your wardrobe, find gaps, and create a capsule strategy. Know exactly what you have and what you need.",
                color: "bg-violet-100 text-violet-700",
              },
              {
                step: "3",
                title: "Daily Outfits",
                description:
                  "Get weather-perfect, occasion-appropriate outfit recommendations every day. Rate them and watch your style evolve.",
                color: "bg-blue-100 text-blue-700",
              },
            ].map((feature) => (
              <div
                key={feature.step}
                className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100"
              >
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${feature.color} font-bold text-lg mb-4`}
                >
                  {feature.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-4">
            Built for real people
          </h2>
          <p className="text-center text-gray-500 mb-12 max-w-2xl mx-auto">
            Whether you&apos;re a busy professional, style-curious beginner, or wardrobe optimizer,
            StylistBot adapts to you.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Sarah, 32",
                role: "Busy Professional",
                quote: "I saved 15 minutes every morning. StylistBot just knows what works.",
                stat: "5-star average",
              },
              {
                name: "Marcus, 26",
                role: "Style Curious",
                quote: "I went from clueless to confident. Now I actually enjoy getting dressed.",
                stat: "30+ new combinations",
              },
              {
                name: "Jennifer, 45",
                role: "Wardrobe Optimizer",
                quote: "I discovered I only wore 20% of my closet. Now I use 80% and buy less.",
                stat: "$800/mo saved",
              },
            ].map((persona) => (
              <div
                key={persona.name}
                className="rounded-2xl border border-gray-200 p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-violet-600">
                      {persona.name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{persona.name}</p>
                    <p className="text-xs text-gray-500">{persona.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">&ldquo;{persona.quote}&rdquo;</p>
                <div className="mt-4 rounded-lg bg-violet-50 px-3 py-2 text-center">
                  <span className="text-sm font-semibold text-violet-700">{persona.stat}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-violet-600 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to transform your wardrobe?
          </h2>
          <p className="text-violet-200 mb-8">
            Join thousands who&apos;ve simplified their morning routine with AI-powered styling.
          </p>
          <Link
            href="/onboarding"
            className="inline-block rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-violet-700 shadow-lg hover:bg-violet-50 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="mx-auto max-w-6xl px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="text-sm text-gray-500">StylistBot</span>
          </div>
          <p className="text-sm text-gray-400">
            AI-powered personal styling. Built with GPT-4 Vision.
          </p>
        </div>
      </footer>
    </div>
  );
}
