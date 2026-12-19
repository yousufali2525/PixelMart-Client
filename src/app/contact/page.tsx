"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      <p>Email: support@pixelmart.com | Phone: +880 1700-000000 | Dhaka, Bangladesh</p>
      <form onSubmit={onSubmit} className="space-y-3">
        <Input name="name" placeholder="Your name" required />
        <Input name="email" type="email" placeholder="Your email" required />
        <Textarea name="message" placeholder="Your message" rows={5} required />
        <Button type="submit" disabled={sending}>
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