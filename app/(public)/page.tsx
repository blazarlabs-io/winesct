import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wine, CheckCircle2, Shield, QrCode } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Hero Section */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-4 py-20 md:px-8">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-muted/20" />

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-5xl">
          <div className="text-center">
            {/* Logo/Icon */}
            <div className="mb-8 flex justify-center">
              <div className="rounded-full bg-primary/10 p-6">
                <Wine className="h-16 w-16 text-primary" />
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Wine Collection
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Traceability Platform
              </span>
            </h1>

            {/* Subheadline */}
            <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground sm:text-xl md:text-2xl">
              Complete platform for wine collection management and traceability
              according to EU regulations. Register your winery and showcase
              your wines with full transparency.
            </p>

            {/* Features */}
            <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
              <div className="flex flex-col items-center gap-2 rounded-lg border bg-card p-4">
                <QrCode className="h-8 w-8 text-primary" />
                <h3 className="font-semibold">QR Code Traceability</h3>
                <p className="text-sm text-muted-foreground">
                  Generate unique QR codes for each wine collection
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-lg border bg-card p-4">
                <Shield className="h-8 w-8 text-primary" />
                <h3 className="font-semibold">EU Compliant</h3>
                <p className="text-sm text-muted-foreground">
                  Full compliance with European wine regulations
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-lg border bg-card p-4">
                <CheckCircle2 className="h-8 w-8 text-primary" />
                <h3 className="font-semibold">Complete Management</h3>
                <p className="text-sm text-muted-foreground">
                  Manage your entire wine collection in one place
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/auth/signup">
                <Button size="lg" className="w-full sm:w-auto">
                  Get Started
                  <span className="ml-2">→</span>
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Additional Link */}
            <div className="mt-8">
              <Link
                href="/explorer"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Browse public wine collection →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
