import { Button } from "@/components/ui/button";
import { Camera, Leaf, TrendingDown, Sparkles } from "lucide-react";
import heroImage from "@assets/generated_images/Hero_illustration_fresh_produce_8111d2c7.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-primary">EcoMeal AI</span>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Log In</a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Your Smart Kitchen Assistant
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Reduce food waste, plan meals intelligently, and track your nutrition with AI-powered insights. EcoMeal AI helps you make the most of every ingredient.
            </p>
            <Button size="lg" asChild data-testid="button-get-started">
              <a href="/api/login">
                Get Started Free
              </a>
            </Button>
          </div>
          <div className="relative">
            <img
              src={heroImage}
              alt="Fresh produce"
              className="w-full h-auto rounded-lg"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="text-center p-6">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Camera className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Scan Receipts</h3>
            <p className="text-muted-foreground">
              Upload grocery receipts and let AI automatically detect and add items to your inventory
            </p>
          </div>
          <div className="text-center p-6">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Meal Planning</h3>
            <p className="text-muted-foreground">
              Generate personalized meal plans based on your ingredients, dietary preferences, and goals
            </p>
          </div>
          <div className="text-center p-6">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <TrendingDown className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Track Waste</h3>
            <p className="text-muted-foreground">
              Monitor food waste, build streaks, and earn achievements for sustainable habits
            </p>
          </div>
        </div>

        <div className="text-center bg-gradient-to-br from-primary/10 to-green-600/10 rounded-lg p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to reduce food waste?</h2>
          <p className="text-lg text-muted-foreground mb-6">
            Join thousands of users making their kitchens smarter and more sustainable
          </p>
          <Button size="lg" asChild data-testid="button-cta">
            <a href="/api/login">
              Start Your Free Account
            </a>
          </Button>
        </div>
      </main>

      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>© 2025 EcoMeal AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
