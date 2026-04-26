import ModeCard from "../components/ModeCard";

const modes = [
  { title: "10 ta test", description: "Qisqa va tezkor tekshiruv uchun ideal.", to: "/quiz/10" },
  { title: "25 ta test", description: "O'rtacha murakkablikdagi imtihon rejimi.", to: "/quiz/25" },
  { title: "Barcha testlar", description: "Mavjud barcha savollar bilan to'liq test.", to: "/quiz/all" },
  { title: "Natijalar", description: "Oldingi natijalar tarixi va statistikani ko'rish.", to: "/results" }
];

function HomePage() {
  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-card backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
        <h1 className="text-2xl font-extrabold sm:text-4xl">Blockchain Quiz Platform</h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Talabalar uchun zamonaviy, mobilga mos, random test tizimi. Rejimni tanlang va bilimni sinab ko'ring.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {modes.map((mode) => (
          <ModeCard key={mode.title} {...mode} />
        ))}
      </div>
    </section>
  );
}

export default HomePage;
