import Link from "next/link";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center">
          <Link href="/" className="text-lg font-bold text-gray-900">
            Stylist<span className="text-brand-600">Bot</span>
          </Link>
        </div>
      </nav>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">{children}</div>
    </div>
  );
}
