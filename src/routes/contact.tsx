import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Phone, Mail, Clock, Instagram } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Silver Point — Srinagar" },
      { name: "description", content: "Contact Silver Point — Hari Singh High Street, Srinagar. Phone 9541111242. Email contact@silverpoint.in." },
      { property: "og:title", content: "Contact | Silver Point" },
      { property: "og:description", content: "Reach us at our Srinagar atelier — call, write, or come by." },
    ],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  subject: z.string().trim().min(1, "Please add a subject").max(200),
  message: z.string().trim().min(1, "Please add a message").max(1000),
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errs, setErrs] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const map: typeof errs = {};
      for (const issue of parsed.error.issues) {
        map[issue.path[0] as keyof typeof form] = issue.message;
      }
      setErrs(map);
      return;
    }
    setErrs({});
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Thank you — we'll be in touch shortly.");
    }, 600);
  };

  const field = (label: string, key: keyof typeof form, type = "text") => (
    <div>
      <label className="text-xs uppercase tracking-widest text-charcoal">{label}</label>
      {key === "message" ? (
        <textarea
          rows={5}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="mt-2 w-full bg-transparent border-b border-charcoal/30 focus:border-gold py-2 focus:outline-none resize-none"
        />
      ) : (
        <input
          type={type}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="mt-2 w-full bg-transparent border-b border-charcoal/30 focus:border-gold py-2 focus:outline-none"
        />
      )}
      {errs[key] && <p className="mt-1 text-xs text-destructive">{errs[key]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 md:px-10 py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Get in touch</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-2 text-charcoal">Contact</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">We&rsquo;d love to hear from you — a question, a commission, or a visit to the atelier.</p>

        <div className="mt-14 grid md:grid-cols-2 gap-14">
          <form onSubmit={submit} className="space-y-6" noValidate>
            {field("Name", "name")}
            {field("Email", "email", "email")}
            {field("Subject", "subject")}
            {field("Message", "message")}
            <button
              type="submit"
              disabled={submitting}
              className="bg-charcoal text-background px-10 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>

          <div>
            <div className="space-y-6">
              <div>
                <p className="font-serif text-2xl text-charcoal">Silver Point</p>
                <p className="text-sm text-muted-foreground italic">Crafted in Silver. Worn Forever.</p>
              </div>
              <div className="flex gap-4"><MapPin className="h-5 w-5 text-gold shrink-0 mt-1" /><p className="text-charcoal">Hari Singh High Street<br />Srinagar, Jammu &amp; Kashmir — 190001</p></div>
              <div className="flex gap-4"><Phone className="h-5 w-5 text-gold shrink-0 mt-1" /><a href="tel:9541111242" className="text-charcoal hover:text-gold transition-colors">9541111242</a></div>
              <div className="flex gap-4"><Mail className="h-5 w-5 text-gold shrink-0 mt-1" /><a href="mailto:contact@silverpoint.in" className="text-charcoal hover:text-gold transition-colors">contact@silverpoint.in</a></div>
              <div className="flex gap-4"><Clock className="h-5 w-5 text-gold shrink-0 mt-1" /><p className="text-charcoal">Monday to Saturday · 10am — 7pm</p></div>
              <div className="flex gap-4"><Instagram className="h-5 w-5 text-gold shrink-0 mt-1" /><a href="https://instagram.com/silverpoint" target="_blank" rel="noreferrer" className="text-charcoal hover:text-gold transition-colors">@silverpoint</a></div>
            </div>

            <div className="mt-10 aspect-[4/3] bg-secondary flex items-center justify-center border border-border">
              <div className="text-center text-muted-foreground p-6">
                <MapPin className="h-8 w-8 mx-auto text-gold" />
                <p className="mt-3 text-sm">Google Maps embed</p>
                <p className="text-xs">Hari Singh High Street, Srinagar</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}