import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { cn } from "@/lib/utils";
import { whatsappLink, greeting } from "@/lib/whatsapp";

const photoMessage = `${greeting}\n\nDo you have something like this? I'll send a photo.`;

export default function ContactUs() {
  return (
    <section className="rounded-sm bg-verde px-6 py-10 text-porcelain md:px-12 md:py-14">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
        <div className="max-w-xl space-y-3">
          <h2 className="font-display text-3xl leading-tight md:text-4xl">
            Can&apos;t find what you&apos;re looking for?
          </h2>
          <p className="leading-relaxed text-porcelain/75">
            Seen a fitting somewhere else? Send us a photo on WhatsApp and we&apos;ll tell you if we
            can get it for you.
          </p>
        </div>
        <a
          href={whatsappLink(photoMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }), "shrink-0")}
        >
          <WhatsAppIcon />
          Send a photo on WhatsApp
        </a>
      </div>
    </section>
  );
}
