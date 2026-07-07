import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, Award, Hammer, Sprout } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import storyImg from "@/assets/brand-story.jpg";
import heroImg from "@/assets/hero-jewellery.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story | Silver Point — Srinagar" },
      { name: "description", content: "Silver Point is a family-run silver jewellery atelier on Hari Singh High Street, Srinagar. Handcrafted 925 Sterling and 999 Fine Silver, rooted in Kashmir's artisan heritage." },
      { property: "og:title", content: "Our Story | Silver Point" },
      { property: "og:description", content: "A family-run silver atelier from Kashmir. Handcrafted, hallmarked, worn forever." },
      { property: "og:image", content: storyImg },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const values = [
    { icon: Hammer, title: "Handcrafted", body: "Every piece is worked by hand in our Srinagar atelier — no factories, no shortcuts." },
    { icon: Award, title: "Hallmarked", body: "925 Sterling and 999 Fine Silver, hallmarked and honest. Buy with certainty." },
    { icon: Sprout, title: "Sustainable", body: "Small batches, responsibly sourced silver, and packaging designed to be kept." },
  ];
  const team = [
    { name: "Ghulam Nabi", role: "Master Craftsman" },
    { name: "Aarif Sheikh", role: "Silversmith" },
    { name: "Naseem Jan", role: "Design & Atelier" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar transparentOnTop />

      <section className="relative h-[70vh] min-h-[420px] bg-charcoal text-background overflow-hidden">
        <img src={heroImg} alt="Silver Point atelier" width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-charcoal/50" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-10 h-full flex items-end pb-16">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Est. Srinagar</p>
            <h1 className="font-serif text-5xl md:text-7xl mt-3 text-background">Our Story</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 md:px-10 py-24 text-lg leading-relaxed text-charcoal/85">
        <p>
          Silver Point is a family-run silver jewellery atelier on the historic Hari Singh High Street in Srinagar, Jammu &amp; Kashmir. Founded by master craftsmen, every piece is handcrafted using 925 Sterling and 999 Fine Silver, inspired by the valley&rsquo;s rich artisan heritage.
        </p>
        <p className="mt-6">
          For us, silver is a language — spoken in chinar leaves, paisley scrolls, filigree curls and the quiet weight of a well-made band. Each piece is hallmarked, checked by hand, and made to be worn forever.
        </p>
      </section>

      <section className="bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 md:px-10 py-24 grid md:grid-cols-3 gap-10">
          {values.map((v) => (
            <div key={v.title}>
              <v.icon className="h-8 w-8 text-gold" />
              <h3 className="font-serif text-2xl text-charcoal mt-4">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 md:px-10 py-24 grid md:grid-cols-2 gap-14 items-center">
        <div className="aspect-[4/3] overflow-hidden">
          <img src={storyImg} alt="Kashmiri silversmith at work" width={1200} height={900} className="h-full w-full object-cover" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Visit Us</p>
          <h2 className="font-serif text-4xl text-charcoal mt-2">Come by the atelier</h2>
          <div className="mt-8 space-y-5">
            <div className="flex gap-4"><MapPin className="h-5 w-5 text-gold shrink-0 mt-1" /><p className="font-serif text-lg text-charcoal">Hari Singh High Street<br />Srinagar, Jammu &amp; Kashmir</p></div>
            <div className="flex gap-4"><Phone className="h-5 w-5 text-gold shrink-0 mt-1" /><a href="tel:9541111242" className="font-serif text-lg text-charcoal hover:text-gold transition-colors">9541111242</a></div>
            <div className="flex gap-4"><Clock className="h-5 w-5 text-gold shrink-0 mt-1" /><p className="font-serif text-lg text-charcoal">Monday to Saturday · 10am–7pm</p></div>
          </div>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 md:px-10 py-24">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">The Hands</p>
            <h2 className="font-serif text-4xl text-charcoal mt-2">Our Atelier</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((m) => (
              <div key={m.name} className="text-center">
                <div className="aspect-square bg-charcoal/10 mb-4 flex items-center justify-center">
                  <span className="font-serif text-5xl text-charcoal/40">{m.name.split(" ").map((s) => s[0]).join("")}</span>
                </div>
                <h3 className="font-serif text-xl text-charcoal">{m.name}</h3>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mt-1">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}