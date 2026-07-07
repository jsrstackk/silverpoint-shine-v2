import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect to home
  if (user) {
    navigate({ to: "/" });
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Sign up auth user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (signUpData?.user) {
        // 2. Insert profile manually into customers (as a robust fallback in case trigger doesn't execute)
        const { error: profileError } = await supabase
          .from("customers")
          .insert([
            {
              id: signUpData.user.id,
              email: email,
              full_name: fullName,
              is_active: true,
            },
          ]);
        
        if (profileError && profileError.code !== "23505") { // ignore duplicate key if trigger already ran it
          console.warn("Manual profile creation warning:", profileError);
        }
      }

      toast.success("Account created successfully!");
      navigate({ to: "/" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-20 px-5">
        <div className="max-w-md w-full bg-white border border-border p-8 md:p-10 shadow-sm animate-in fade-in duration-500">
          <div className="text-center mb-8">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Create Account</p>
            <h1 className="font-serif text-3xl text-charcoal">Join the Circle</h1>
          </div>

          <form onSubmit={handleSignup} className="space-y-5" noValidate>
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Name"
                className="w-full bg-transparent border-b border-charcoal/20 focus:border-gold py-2 focus:outline-none transition-colors text-charcoal placeholder:text-muted-foreground/60"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent border-b border-charcoal/20 focus:border-gold py-2 focus:outline-none transition-colors text-charcoal placeholder:text-muted-foreground/60"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••• (min 6 chars)"
                  className="w-full bg-transparent border-b border-charcoal/20 focus:border-gold py-2 pr-10 focus:outline-none transition-colors text-charcoal placeholder:text-muted-foreground/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-2 text-muted-foreground hover:text-charcoal transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Confirm Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent border-b border-charcoal/20 focus:border-gold py-2 focus:outline-none transition-colors text-charcoal placeholder:text-muted-foreground/60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-charcoal text-background py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-4"
            >
              {submitting ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-charcoal font-medium hover:text-gold underline transition-colors">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
