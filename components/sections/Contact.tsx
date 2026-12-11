"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { company, enquiryTopics, person } from "@/content/site";
import { SplitHeading } from "@/components/ui/Reveal";

type Form = { name: string; company: string; phone: string; email: string; topic: string; location: string; message: string };
const EMPTY: Form = { name: "", company: "", phone: "", email: "", topic: enquiryTopics[0], location: "", message: "" };

function validate(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  const digits = f.phone.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 13) e.phone = "Enter a valid phone number (10 to 13 digits).";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = "That email doesn't look right.";
  if (f.message.trim().length < 10) e.message = "Tell us a little about the project (10+ characters).";
  return e;
}
const waLink = (text: string) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;

export default function Contact() {
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState<string | null>(null);

  useEffect(() => {
    const on = (e: Event) => setF((x) => ({ ...x, topic: enquiryTopics.find((t) => (e as CustomEvent<string>).detail.toLowerCase().startsWith(t.toLowerCase().split(" ")[0])) ?? x.topic }));
    window.addEventListener("enquire", on);
    return () => window.removeEventListener("enquire", on);
  }, []);

  const set = (k: keyof Form) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const v = ev.target.value;
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const text = [
      `Hello ${person.firstName}, I have an enquiry for ${company.name}.`,
      `Name: ${f.name}`, f.company && `Company: ${f.company}`, `Phone: ${f.phone}`, f.email && `Email: ${f.email}`,
      `Interested in: ${f.topic}`, f.location && `Project location: ${f.location}`, "", f.message,
    ].filter(Boolean).join("\n");
    window.open(waLink(text), "_blank", "noopener");
    setSent(text);
  };

  const err = (k: keyof Form) => errors[k] && <p id={`e-${k}`} className="mt-2 text-sm text-[#ff8fa8]">{errors[k]}</p>;
  const aria = (k: keyof Form) => ({ id: `f-${k}`, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `e-${k}` : undefined });

  return (
    <section id="contact" className="relative overflow-hidden">
      <div className="bg-light left-1/3 top-1/3 h-[40vw] w-[40vw] bg-royal" />
      <div className="section">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          <div>
            <p className="eyebrow">Contact</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6.4vw,6.4rem)]" lines={["Let's light up", <em key="b" className="grad">your next project.</em>]} />
            <p className="mt-6 max-w-md text-lg text-mist">Share a few details and your enquiry opens in WhatsApp, ready to send to {person.name}. Or call directly.</p>

            <dl className="mt-12 space-y-6">
              <div><dt className="text-xs uppercase tracking-[0.25em] text-blush">Phone</dt><dd className="mt-1 font-display text-3xl"><a href={company.phoneHref} className="hover:text-neon">{company.phone}</a></dd></div>
              {company.email && <div><dt className="text-xs uppercase tracking-[0.25em] text-blush">Email</dt><dd className="mt-1 text-xl"><a href={`mailto:${company.email}`} className="hover:text-neon">{company.email}</a></dd></div>}
              {company.address && <div><dt className="text-xs uppercase tracking-[0.25em] text-blush">Address</dt><dd className="mt-1 max-w-xs text-white/85">{company.address}</dd></div>}
              <div><dt className="text-xs uppercase tracking-[0.25em] text-blush">Website</dt><dd className="mt-1 text-xl"><a href={company.websiteHref} target="_blank" rel="noreferrer" className="hover:text-neon">{company.website} ↗</a></dd></div>
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={waLink(`Hello ${person.firstName}, I'd like to know more about ${company.name}.`)} target="_blank" rel="noreferrer" className="btn-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.1Z" /></svg>
                Chat on WhatsApp
              </a>
              <a href={company.phoneHref} className="btn-ghost">Call now</a>
            </div>
            {company.socials.length > 0 && (
              <ul className="mt-10 flex gap-5 text-sm text-mist">{company.socials.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer" className="hover:text-white">{s.label}</a></li>)}</ul>
            )}
          </div>

          <div className="glass rounded-[28px] p-7 md:p-10">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
                  <p className="eyebrow">Enquiry ready</p>
                  <h3 className="h-display mt-5 text-5xl">Thank you, {f.name.split(" ")[0]}.</h3>
                  <p className="mt-5 text-mist">WhatsApp opened in a new tab with your enquiry. Press send there to deliver it. If nothing opened, use the button below.</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href={waLink(sent)} target="_blank" rel="noreferrer" className="btn-primary">Open WhatsApp again</a>
                    <button type="button" className="btn-ghost" onClick={() => { setSent(null); setF(EMPTY); }}>New enquiry</button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 md:grid-cols-2" aria-label="Business enquiry">
                  <div><label htmlFor="f-name" className="mb-2 block text-sm text-mist">Full name *</label><input {...aria("name")} className="field" autoComplete="name" value={f.name} onChange={set("name")} />{err("name")}</div>
                  <div><label htmlFor="f-company" className="mb-2 block text-sm text-mist">Company</label><input {...aria("company")} className="field" autoComplete="organization" value={f.company} onChange={set("company")} /></div>
                  <div><label htmlFor="f-phone" className="mb-2 block text-sm text-mist">Phone *</label><input {...aria("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />{err("phone")}</div>
                  <div><label htmlFor="f-email" className="mb-2 block text-sm text-mist">Email</label><input {...aria("email")} className="field" type="email" autoComplete="email" value={f.email} onChange={set("email")} />{err("email")}</div>
                  <div><label htmlFor="f-topic" className="mb-2 block text-sm text-mist">Interested in</label>
                    <select {...aria("topic")} className="field appearance-none" value={f.topic} onChange={set("topic")}>{enquiryTopics.map((t) => <option key={t} className="bg-plum">{t}</option>)}</select></div>
                  <div><label htmlFor="f-location" className="mb-2 block text-sm text-mist">Project location</label><input {...aria("location")} className="field" value={f.location} onChange={set("location")} /></div>
                  <div className="md:col-span-2"><label htmlFor="f-message" className="mb-2 block text-sm text-mist">Project details *</label><textarea {...aria("message")} rows={5} className="field resize-none" value={f.message} onChange={set("message")} placeholder="Site type, number of poles, timeline…" />{err("message")}</div>
                  <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-center md:justify-between">
                    <p className="text-xs text-mist/70">* Required. Your details are only used to prepare this WhatsApp message.</p>
                    <button type="submit" className="btn-primary">Send enquiry</button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
