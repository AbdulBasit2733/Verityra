"use client"
import Link from "next/link"
import { useState } from "react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { classes, targets } from "@/lib/enquiry"
import { requestCallback } from "@/app/callback"
import { BRAND_CONFIG } from "@/lib/brand"
const faq = [
  [
    "How do I register with iZONE?",
    <>
      Select{" "}
      <Link className="learn-link" href="/signup">
        Create an account
      </Link>
      , enter your details and follow the email verification instructions.
    </>,
  ],
  [
    "Can I try a free mock test?",
    <>
      Choose{" "}
      <Link href="/tests?pricing=FREE" className="learn-link">
        Start Free Test
      </Link>{" "}
      to see current free tests. Availability varies by class and exam.
    </>,
  ],
  [
    "Where can I see my results?",
    "Sign in and open your student dashboard. For written papers, your results appear once evaluation is complete.",
  ],
  [
    "How do I pay for a test series?",
    "Open the series, sign in and choose the purchase option. Review the amount before completing payment through Razorpay.",
  ],
  [
    "How long is my test series valid?",
    "Check your series details for access conditions. Contact iZONE before purchasing if you have a question about validity.",
  ],
  [
    "Can I download question papers?",
    <>
      Open{" "}
      <Link className="learn-link" href="/question-papers">
        Question Papers
      </Link>{" "}
      and choose a paper. Use Download where it is available.
    </>,
  ],
]
function Choice({
  name,
  options,
  label,
  placeholder,
}: {
  name: string
  options: readonly string[]
  label: string
  placeholder: string
}) {
  return (
    <div>
      <label id={name + "-label"}>{label}</label>
      <Select name={name} required>
        <SelectTrigger aria-labelledby={name + "-label"} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((v) => (
            <SelectItem key={v} value={v}>
              {v}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
export function Community() {
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [done, setDone] = useState(false)
  return (
    <>
      <section className="learn-band bg-[#fffae9]">
        <Tabs
          defaultValue="Students"
          className="wrap grid! items-center gap-10 lg:grid-cols-[.75fr_1fr]"
        >
          <div>
            <p className="kicker">Community</p>
            <h2>
              Student and
              <br />
              parent stories
            </h2>
            <TabsList aria-label="Community" className="learn-gap">
              {["Students", "Parents"].map((s) => (
                <TabsTrigger value={s} key={s}>
                  {s}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {["Students", "Parents"].map((s, i) => (
            <TabsContent
              key={s}
              value={s}
              className="relative rounded-3xl border bg-white p-7 pl-14 text-base! md:p-10 md:pl-26 md:text-xl!"
            >
              <span
                aria-hidden
                className="absolute top-1/4 left-3 font-serif text-6xl font-bold text-primary md:left-9 md:text-8xl"
              >
                “
              </span>
              <h3>
                {i
                  ? "What helped your child prepare?"
                  : "What helped you prepare?"}
              </h3>
              <p className="my-5 text-muted-foreground">
                {i ? "Parent" : "Student"} stories will appear here once
                reviewed and shared with permission.
              </p>
              <a
                href="#contact"
                className="learn-link"
                onClick={() => {
                  setDone(false)
                  setFeedback("")
                  setMessage(
                    (m) => m || (i ? "Parent" : "Student") + " story: "
                  )
                }}
              >
                Share your story ↗
              </a>
            </TabsContent>
          ))}
        </Tabs>
      </section>
      <section
        id="faq"
        className="wrap learn-band grid gap-10 lg:grid-cols-[.72fr_1fr]"
      >
        <div>
          <p className="kicker">FAQs</p>
          <h2>Frequently asked questions</h2>
          <p className="my-6">Still have a question?</p>
          <a href="#contact" className="learn-link">
            Contact iZONE →
          </a>
        </div>
        <Accordion defaultValue={["0"]}>
          {faq.map(([q, a], i) => (
            <AccordionItem value={String(i)} key={i}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <section id="contact" className="learn-band bg-muted">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[.77fr_1fr]">
          <div>
            <p className="kicker">Contact &amp; admissions</p>
            <h2 className="feature-heading">
              Let’s plan your
              <br />
              next step.
            </h2>
            <p className="my-6 text-muted-foreground">
              Tell us which exam you’re preparing for and what you’d like to
              work on.
            </p>
            <div className="mb-6 flex flex-wrap gap-4">
              <a
                href={BRAND_CONFIG.contact.phoneHref}
                className="action quiet bg-white!"
              >
                Call iZONE ↗
              </a>
              <button
                disabled
                className="action quiet bg-white! text-emerald-800!"
              >
                WhatsApp ↗
              </button>
            </div>
            <small>WhatsApp number awaiting confirmation</small>
          </div>
          <form
            aria-busy={sending}
            className="callback grid gap-4 rounded-3xl border bg-white p-5 sm:grid-cols-2 sm:p-6"
            onSubmit={async (e) => {
              e.preventDefault()
              if (sending || done) return
              const data = new FormData(e.currentTarget)
              setSending(true)
              setFeedback("")
              try {
                const error = await requestCallback(data)
                setDone(!error)
                setFeedback(
                  error || "Thank you. Your callback request has been sent."
                )
              } catch {
                setFeedback(
                  "Couldn’t connect. Check your connection and try again."
                )
              } finally {
                setSending(false)
              }
            }}
          >
            <input
              type="text"
              name="website"
              autoComplete="off"
              tabIndex={-1}
              hidden
            />
            <label>
              Student name
              <Input
                name="name"
                autoComplete="name"
                placeholder="Full name"
                maxLength={100}
                required
              />
            </label>
            <label>
              Mobile number
              <Input
                name="mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[6-9][0-9]{9}"
                title="Enter a 10-digit mobile number starting with 6, 7, 8 or 9"
                placeholder="+91　 Mobile number"
                required
              />
            </label>
            <Choice
              name="standard"
              options={classes}
              label="Class"
              placeholder="Select class"
            />
            <Choice
              name="exam"
              options={targets}
              label="Target examination"
              placeholder="Select exam"
            />
            <label className="sm:col-span-2">
              Email
              <Input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
              />
            </label>
            <label className="sm:col-span-2">
              Message
              <Textarea
                name="message"
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
              />
            </label>
            <Button
              type="submit"
              className="h-12 text-base sm:col-span-2"
              disabled={sending || done}
            >
              {sending
                ? "Sending…"
                : done
                  ? "Request sent"
                  : "Request a callback →"}
            </Button>
            <p
              role="status"
              aria-live="polite"
              className={
                "min-h-5 text-sm sm:col-span-2 " +
                (done ? "text-emerald-800" : "text-destructive")
              }
            >
              {feedback}
            </p>
          </form>
        </div>
      </section>
    </>
  )
}
