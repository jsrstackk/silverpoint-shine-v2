import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    setSubmitting(true);
    try {
      const redirectUrl = window.location.origin + "/login";
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) throw error;

      setEmailSent(true);
      toast.success("Password reset email sent.");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to send reset link. Please check your email address.");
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
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Recover Password</p>
            <h1 className="font-serif text-3xl text-charcoal">Reset Password</h1>
          </div>

          {emailSent ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                We have sent a password reset link to <strong className="text-charcoal">{email}</strong>.
              </p>
              <p className="text-xs text-muted-foreground italic">
                Please check your spam or promotions folder if you don't receive it in a few minutes.
              </p>
              <div className="pt-4">
                <Link
                  to="/login"
                  className="inline-block bg-charcoal text-background px-8 py-3 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-6" noValidate>
              <p className="text-sm text-muted-foreground leading-relaxed text-center">
                Enter your email address and we'll send you a link to reset your password.
              </p>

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

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-charcoal text-background py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Sending reset link..." : "Send Reset Link"}
              </button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">
              Back to{" "}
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
