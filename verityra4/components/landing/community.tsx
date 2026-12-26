"use client"
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  LoaderCircle,
  Mail,
  Phone,
} from "lucide-react"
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
import { BRAND_CONFIG, getSupportMailto } from "@/lib/brand"
const faq = [
  [
    "How do I register with iZONE?",
    <>
      <Link className="learn-link" href="/signup">
        Create an account
      </Link>
      , then follow the link in your email to verify it.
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
    <>
      Sign in and open your{" "}
      <Link className="learn-link" href="/student/dashboard">
        student dashboard
      </Link>
      . Written paper results appear once evaluation is complete.
    </>,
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
] as const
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
const stories = [
  {
    topic: "Class 10 maths",
    student: {
      title: "The missing minus sign",
      text: "I kept losing marks on equations I knew how to solve. I copied three wrong answers onto one page and spotted the same mistake each time. Now I circle the minus signs before I open a bracket.",
    },
    parent: {
      title: "One page of mistakes",
      text: "My daughter put three sums on the fridge. She asked me to find what they had in common. I missed the minus signs too. Now she brings me a new puzzle after each practice paper.",
    },
  },
  {
    topic: "NEET biology",
    student: {
      title: "Biology at the dinner table",
      text: "I could label a diagram of the heart, but I got stuck explaining how blood moved through it. Dad drew a little red dot on the page and asked, “Where do I go next?” We followed it all the way around.",
    },
    parent: {
      title: "A red dot and a question",
      text: "I hadn’t studied biology in years. When my son asked me to quiz him, I pointed to a spot on his heart diagram. He took me through the whole journey, then caught a wrong turn in his own explanation.",
    },
  },
  {
    topic: "JEE Main physics",
    student: {
      title: "The question I skipped",
      text: "One mechanics problem took up half my practice session. On the next mock, I marked the hard questions and moved on. When I came back to that one, I finally noticed the pulley was fixed.",
    },
    parent: {
      title: "A different first question",
      text: "I used to ask about marks as soon as a mock ended. One Sunday I asked which question she’d saved for last. She spent ten minutes showing me how a pulley worked with a shoelace and a pencil.",
    },
  },
]

function StorySketch({ index }: { index: number }) {
  return (
    <svg
      className="story-sketch"
      viewBox="0 0 96 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {index === 0 ? (
        <g transform="rotate(-10 48 40)">
          <rect x="20" y="10" width="48" height="61" rx="5" fill="#659fff" />
          <rect x="18" y="7" width="47" height="60" rx="4" fill="white" />
          <path d="M26 9v56M14 18h8m-8 12h8m-8 12h8m-8 12h8" />
          <path d="M33 43h21M33 51h16" stroke="#85ace6" />
          <circle cx="43" cy="26" r="10" fill="#ffeb9e" />
          <path d="M38 26h10" />
          <g transform="rotate(35 72 45)">
            <path d="M67 20h10v39l-5 10-5-10Z" fill="#ffca13" />
            <path d="M67 20v-4q5-5 10 0v4M67 25h10M67 59h10" fill="#ff9797" />
            <path d="M72 31v22" stroke="white" />
          </g>
        </g>
      ) : index === 1 ? (
        <g transform="rotate(6 48 40)">
          <path d="M20 21L67 6l16 51-48 15Z" fill="#71d7bc" />
          <rect x="16" y="12" width="56" height="56" rx="5" fill="white" />
          <path
            d="M44 55C35 46 22 37 28 27q7-10 16 1q9-11 16-1c6 10-7 19-16 28Z"
            fill="#ff9994"
          />
          <path d="M19 40h15l4-6 5 12 5-9 3 3h18" stroke="#0746ba" />
          <path d="M35 61h18" stroke="#80aef2" />
        </g>
      ) : (
        <g transform="rotate(8 48 40)">
          <path d="M43 19V8h10v11M63 25l8-11 7 6-9 10" fill="#ffca13" />
          <rect x="39" y="4" width="18" height="7" rx="2" fill="#ffca13" />
          <circle cx="48" cy="45" r="29" fill="#68aaff" />
          <circle cx="48" cy="45" r="23" fill="white" />
          <path d="M48 45V23q16 1 21 15Z" fill="#ffda4c" stroke="none" />
          <path d="M48 26v3M48 61v3M29 45h3M64 45h3M48 45l14-12" />
          <circle cx="48" cy="45" r="3" fill="#ffca13" />
          <path d="M7 34h9M3 45h10M10 56h6" />
        </g>
      )}
    </svg>
  )
}

export function Community() {
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [done, setDone] = useState(false)
  return (
    <>
      <section
        id="community"
        className="learn-band bg-[#fffae9]"
        aria-labelledby="community-title"
      >
        <Tabs defaultValue="Students" className="wrap community-stories">
          <div className="story-heading">
            <div>
              <p className="kicker">Community</p>
              <h2 id="community-title">
                Student and parent <span>stories</span>
              </h2>
            </div>
            <TabsList aria-label="Community">
              {["Students", "Parents"].map((s) => (
                <TabsTrigger value={s} key={s}>
                  {s}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <p className="story-disclosure">
            Three fictional study moments, told from both sides.
          </p>
          {(["Students", "Parents"] as const).map((audience) => {
            const role = audience === "Students" ? "student" : "parent"
            return (
              <TabsContent keepMounted value={audience} key={audience}>
                <div className="story-pages">
                  {stories.map((story, index) => (
                    <article key={story.topic}>
                      <div className="story-topic">
                        <span>{story.topic}</span>
                        <StorySketch index={index} />
                      </div>
                      <h3>{story[role].title}</h3>
                      <p>{story[role].text}</p>
                    </article>
                  ))}
                </div>
                <div className="story-invite">
                  <p>
                    What helped {role === "parent" ? "your child" : "you"}{" "}
                    prepare?
                  </p>
                  <a
                    href="#contact"
                    className="learn-link"
                    onClick={() => {
                      setDone(false)
                      setFeedback("")
                      setMessage((m) =>
                        !m || /^(Parent|Student) story: $/.test(m)
                          ? (role === "parent" ? "Parent" : "Student") +
                            " story: "
                          : m
                      )
                    }}
                  >
                    Share your story{" "}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </section>
      <section
        id="faq"
        aria-labelledby="faq-title"
        className="wrap learn-band faq-layout"
      >
        <div className="faq-intro">
          <svg
            className="faq-sketch"
            viewBox="0 0 180 120"
            aria-hidden="true"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <g transform="rotate(-8 60 50)">
              <path
                fill="var(--gold)"
                d="M29 12h54a19 19 0 0 1 19 19v34a19 19 0 0 1-19 19H51L24 102l5-18A19 19 0 0 1 10 65V31a19 19 0 0 1 19-19Z"
              />
              <path
                d="M42 38c2-17 31-15 27 1-2 8-13 6-13 16m0 11v.2"
                strokeWidth="7"
              />
            </g>
            <g transform="rotate(7 121 77)">
              <path
                fill="var(--primary)"
                d="M94 47h47a17 17 0 0 1 17 17v19a17 17 0 0 1-14 17l5 13-23-13H94a17 17 0 0 1-17-17V64a17 17 0 0 1 17-17Z"
              />
              <path
              stroke="var(--primary-foreground)"
                strokeWidth="8"
                d="M101 74h.1m16 0h.1m16 0h.1"
              />
            </g>
            <path
              stroke="var(--primary)"
              strokeWidth="4"
              d="m121 25 4-14m9 19 12-11m-3 20 15-3"
            />
            <path
              fill="var(--gold)"
              strokeWidth="2"
              d="m59 94 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
            />
          </svg>
          <h2 id="faq-title">
            Frequently asked <span>questions</span>
          </h2>
        </div>
        <Accordion defaultValue={["0"]}>
          {faq.map(([question, answer], i) => (
            <AccordionItem value={String(i)} key={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="faq-contact">
          <p className="text-muted-foreground">Still have a question?</p>
          <a href="#contact" className="action">
            Contact iZONE <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
      <section
        id="contact"
        data-reveal=""
        aria-labelledby="admissions-title"
        className="learn-band bg-muted"
      >
        <div className="wrap admissions-layout">
          <div className="admissions-copy">
            <p className="kicker">Contact &amp; admissions</p>
            <h2 id="admissions-title" className="feature-heading">
              Let&rsquo;s plan your
              <br />
              <span>next step.</span>
              <svg
                className="admissions-plane"
                aria-hidden="true"
                viewBox="0 0 200 114"
                fill="none"
              >
                <path
                  d="M3 92C44 111 100 66 77 52C53 38 38 107 122 63"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="3 7"
                />
                <g stroke="#0b2656" strokeWidth="2.6" strokeLinejoin="round">
                  <path d="M98 37L190 9L153 88L130 60Z" fill="white" />
                  <path d="M130 60L190 9L153 88Z" fill="#cbe3ff" />
                  <path d="M124 55L190 9L135 65L122 78Z" fill="#ffc919" />
                  <path d="M122 78L135 65L141 73Z" fill="#0754f9" />
                </g>
                <path
                  d="M114 4v17m-8-9h16M174 85v14m-7-7h14"
                  stroke="#edac00"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </h2>
            <p className="admissions-intro">
              Need help choosing a course or test series? Talk to our team about
              your class, exam and study goals.
            </p>
            <div className="admissions-links">
              <a href={BRAND_CONFIG.contact.phoneHref}>
                <Phone aria-hidden="true" />
                <span>
                  <small>Call iZONE</small>
                  {BRAND_CONFIG.contact.phone}
                </span>
                <ArrowUpRight aria-hidden="true" />
              </a>
              <a href={getSupportMailto()}>
                <Mail aria-hidden="true" />
                <span>
                  <small>Email iZONE</small>
                  {BRAND_CONFIG.supportEmail}
                </span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="admissions-hours">
            <Clock3 size={18} aria-hidden="true" />
            <div>
              <strong>Opening hours</strong>
              <p>{BRAND_CONFIG.contact.weekdayHours}</p>
              <p>{BRAND_CONFIG.contact.sundayHours}</p>
              <small>WhatsApp is pending confirmation.</small>
            </div>
          </div>
          <form
            aria-busy={sending}
            aria-labelledby="callback-title"
            className="callback grid rounded-3xl border bg-white sm:grid-cols-2"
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
            <h3 id="callback-title" className="sm:col-span-2">
              How can we help?
            </h3>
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
              <span className="admissions-mobile">
                <span aria-hidden="true">+91</span>
                <Input
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  pattern="[6-9][0-9]{9}"
                  title="Enter a 10-digit mobile number starting with 6, 7, 8 or 9"
                  placeholder="10-digit number"
                  required
                />
              </span>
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
              Email{" "}
              <span className="text-sm font-normal text-muted-foreground">
                (optional)
              </span>
              <Input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
              />
            </label>
            <label className="sm:col-span-2">
              Message{" "}
              <span className="text-sm font-normal text-muted-foreground">
                (optional)
              </span>
              <Textarea
                name="message"
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you would like to discuss."
              />
            </label>
            <Button
              type="submit"
              className="h-12 text-base sm:col-span-2"
              disabled={sending || done}
            >
              {sending ? (
                <>
                  <LoaderCircle
                    className="motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                  Sending&hellip;
                </>
              ) : done ? (
                <>
                  <Check aria-hidden="true" />
                  Request sent
                </>
              ) : (
                <>
                  Request a callback <ArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
            <p
              role="status"
              aria-live="polite"
              className={
                "text-sm sm:col-span-2 " +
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
