"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { useQuote } from "@/context/quote-context";
import { enquiryMessage, whatsappLink } from "@/lib/whatsapp";

const fieldClass = "h-11 bg-white md:text-sm";

export default function QuoteComposer() {
  const { details, setDetails, items, setOpen } = useQuote();
  const [needs, setNeeds] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = enquiryMessage({ name: details.name, location: details.location, needs });
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="self-start rounded-sm bg-porcelain p-6 text-ink shadow-2xl shadow-black/20 md:p-10"
    >
      <h3 className="font-display text-3xl leading-tight text-verde md:text-4xl">
        Tell us what you need
      </h3>
      <p className="mt-2 text-sm text-ink-soft">
        This opens WhatsApp with your message written out, ready to send.
      </p>

      <div className="mt-8 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="enquiry-needs" className="text-xs text-ink-soft">
            What do you need?
          </Label>
          <Textarea
            id="enquiry-needs"
            required
            rows={5}
            value={needs}
            onChange={(e) => setNeeds(e.target.value)}
            placeholder="e.g. 4 wall-hung WCs, 4 basins with pedestals, 1 jacuzzi and matching taps in matte black"
            className="min-h-32 bg-white md:text-sm"
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-name" className="text-xs text-ink-soft">
              Name <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="enquiry-name"
              autoComplete="name"
              placeholder="e.g. Chiamaka Obi"
              value={details.name}
              onChange={(e) => setDetails({ name: e.target.value })}
              className={fieldClass}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-location" className="text-xs text-ink-soft">
              Deliver to <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="enquiry-location"
              autoComplete="address-level2"
              placeholder="e.g. Wuse 2, Abuja"
              value={details.location}
              onChange={(e) => setDetails({ location: e.target.value })}
              className={fieldClass}
            />
          </div>
        </div>
      </div>

      <Button type="submit" variant="whatsapp" size="xl" className="mt-8 w-full">
        <WhatsAppIcon />
        Continue on WhatsApp
      </Button>

      {items.length > 0 && (
        <p className="mt-4 text-center text-xs text-ink-soft">
          You have {items.length} {items.length === 1 ? "fitting" : "fittings"} in your quote list.{" "}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-sm font-medium text-verde underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brass"
          >
            Review it
          </button>
        </p>
      )}
    </form>
  );
}
