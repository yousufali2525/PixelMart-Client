"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StaticPage } from "@/components/shared/StaticPage";

export default function ContactPage() {
  const [sending, setSending] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setTimeout(() => {
      toast.success("Message sent. We will reply soon.");
      (e.target as HTMLFormElement).reset();
      setSending(false);
    }, 600);
  }

  return (
    <StaticPage title="Contact us">
      <p className="break-words">Email: support@pixelmart.com | Phone: +880 1700-000000 | Dhaka, Bangladesh</p>
      <form onSubmit={onSubmit} className="mt-4 space-y-4 rounded-2xl border border-border bg-card p-5 text-foreground shadow-sm sm:p-6">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input id="contact-name" name="name" placeholder="Your name" autoComplete="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input id="contact-email" name="email" type="email" placeholder="Your email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea id="contact-message" name="message" placeholder="Your message" rows={5} required />
        </div>
        <Button type="submit" className="h-11 w-full sm:w-auto" disabled={sending}>
          {sending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Sending...
            </>
          ) : "Send message"}
        </Button>
      </form>
    </StaticPage>
  );
}
