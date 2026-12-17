"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { PROGRAMS } from "@/lib/programs";
import { CONTACT } from "@/lib/site";
import { MagneticButton } from "@/components/ui/MagneticButton";

const INTERESTS = [
  "Not sure yet",
  ...PROGRAMS.map((p) => p.shortName),
  "Self-paced course",
  "Corporate training",
  "College partnership",
];

/**
 * `min-w-0` is load-bearing: a grid item defaults to `min-width: auto`, so the
 * `<select>`'s widest option would otherwise set the track's floor and push the
 * whole form past the viewport on a 320px phone.
 */
const inputClass =
  "mt-2 w-full min-w-0 rounded-[var(--radius-sm)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_50%,transparent)] px-4 py-3 text-[14px] text-[var(--env-text)] outline-none transition-colors placeholder:text-[var(--env-text-soft)] focus:border-molten";

/**
 * Enquiry form.
 *
 * There is no backend yet (Supabase arrives with the app build), so this
 * composes a pre-filled email to the school and hands it to the visitor's mail
 * client. It performs a real action rather than pretending to submit.
 */
export function EnquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState(INTERESTS[0]);
  const [message, setMessage] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `Enquiry: ${interest}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Interested in: ${interest}`,
      "",
      message,
    ].join("\n");
    window.location.href = `mailto:${CONTACT.general}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={submit} className="glass min-w-0 rounded-[var(--radius-lg)] p-7">
      <p className="label">Send an enquiry</p>
      <h2 className="editorial mt-4 text-[22px] text-[var(--env-text)]">
        Tell us what you want to learn.
      </h2>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="label">Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Your full name"
          />
        </label>
        <label className="block">
          <span className="label">Phone</span>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="+91"
            inputMode="tel"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="label">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="label">Interested in</span>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className={inputClass}
          >
            {INTERESTS.map((i) => (
              <option key={i} value={i} className="text-[#100c0b]">
                {i}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="label">Message</span>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={inputClass}
            placeholder="Anything we should know — your background, preferred batch, questions."
          />
        </label>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <MagneticButton type="submit" variant="fire" size="lg" magnetic={false}>
          <Send className="h-4 w-4" strokeWidth={1.75} />
          Compose email
        </MagneticButton>
        <p className="text-[12px] leading-relaxed text-[var(--env-text-soft)]">
          Opens your mail client with the details filled in.
        </p>
      </div>
    </form>
  );
}
