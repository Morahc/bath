import QuoteComposer from "./quote-composer";

const steps = [
  {
    title: "Choose your fittings",
    body: "Add pieces to your quote list as you browse, or type out what you need.",
  },
  {
    title: "Send it on WhatsApp",
    body: "Your list opens as a written WhatsApp message. Check it, then press send.",
  },
  {
    title: "Get your quote",
    body: "We reply in the chat with prices, availability and delivery to your location.",
  },
];

export default function QuoteBand() {
  return (
    <section id="quote" className="bg-verde py-16 text-porcelain md:py-28">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.24em] text-brass md:text-xs">
            Request a quote
          </p>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] md:text-6xl">
            Fitting out a whole house? Send us the list.
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-porcelain/75">
            From the first WC to the last towel ring. Tell us what you need and where it&apos;s
            going, and we&apos;ll price everything together.
          </p>

          <ol className="mt-10 border-t border-porcelain/15 md:mt-14">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[2.75rem_1fr] gap-2 border-b border-porcelain/15 py-5"
              >
                <span className="text-2xl leading-none font-light text-brass tabular-nums">{index + 1}</span>
                <div className="space-y-1">
                  <p className="font-medium">{step.title}</p>
                  <p className="text-sm leading-relaxed text-porcelain/65">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <QuoteComposer />
      </div>
    </section>
  );
}
