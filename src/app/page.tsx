import Link from "next/link";

const features = [
  {
    title: "Discover Your Style",
    description:
      "AI-powered photo analysis identifies your body type, color season, and style archetype in minutes.",
    icon: "✦",
  },
  {
    title: "Build Your Capsule",
    description:
      "Get a curated capsule wardrobe from your existing clothes, plus strategic shopping recommendations.",
    icon: "◈",
  },
  {
    title: "Daily Outfits",
    description:
      "Wake up to weather-smart, occasion-perfect outfit recommendations from your own wardrobe.",
    icon: "◎",
  },
];

const stats = [
  { value: "5 min", label: "to get your style profile" },
  { value: "80%", label: "wardrobe utilization increase" },
  { value: "4.5★", label: "average outfit rating" },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-gray-900">
            Stylist<span className="text-brand-600">Bot</span>
          </span>
          <Link
            href="/onboarding"
            className="bg-brand-600 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight text-balance">
            Your AI Personal Stylist,{" "}
            <span className="text-brand-600">Always On</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto text-balance">
            Stop staring at your closet. Get your style profile in 5 minutes and
            wake up to perfect outfit recommendations every morning.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/onboarding"
              className="bg-brand-600 text-white px-8 py-3.5 rounded-full text-base font-medium hover:bg-brand-700 transition-colors shadow-lg shadow-brand-600/25"
            >
              Get Your Style Profile — Free
            </Link>
            <a
              href="#how-it-works"
              className="text-gray-700 px-8 py-3.5 rounded-full text-base font-medium border border-gray-200 hover:border-gray-300 transition-colors"
            >
              See How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-gray-50 border-y border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-brand-600">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            How StylistBot Works
          </h2>
          <div className="grid md:grid-cols-3 gap-10">
            {features.map((feature, i) => (
              <div key={feature.title} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 text-2xl mb-5">
                  {feature.icon}
                </div>
                <div className="text-xs font-medium text-brand-600 uppercase tracking-wider mb-2">
                  Step {i + 1}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personas Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Built for Real People
          </h2>
          <p className="text-center text-gray-600 mb-16 max-w-2xl mx-auto">
            Whether you spend 15 minutes choosing outfits or have a closet
            bursting with forgotten clothes, StylistBot adapts to your needs.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "The Busy Professional",
                problem: "15 min/day choosing outfits",
                solution: "Morning outfit in 2 minutes",
              },
              {
                name: "The Style Curious",
                problem: "No idea where to start",
                solution: "Clear style roadmap + confidence",
              },
              {
                name: "The Wardrobe Optimizer",
                problem: "300+ items, nothing to wear",
                solution: "80% utilization, $800/mo savings",
              },
            ].map((persona) => (
              <div
                key={persona.name}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
              >
                <h3 className="font-semibold text-gray-900 mb-3">
                  {persona.name}
                </h3>
                <div className="text-sm text-gray-500 mb-2">
                  <span className="font-medium text-red-500">Problem:</span>{" "}
                  {persona.problem}
                </div>
                <div className="text-sm text-gray-500">
                  <span className="font-medium text-green-600">Solution:</span>{" "}
                  {persona.solution}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to discover your style?
          </h2>
          <p className="text-gray-600 mb-8">
            Join StylistBot and get your personalized style profile in under 5
            minutes. No credit card required.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex bg-brand-600 text-white px-8 py-3.5 rounded-full text-base font-medium hover:bg-brand-700 transition-colors shadow-lg shadow-brand-600/25"
          >
            Start Your Style Journey
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-gray-500">
            StylistBot — AI-powered personal styling
          </span>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-900">
              Privacy
            </a>
            <a href="#" className="hover:text-gray-900">
              Terms
            </a>
            <a href="#" className="hover:text-gray-900">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
