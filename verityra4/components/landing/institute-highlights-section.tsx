import { FacultyCarousel } from "./faculty-carousel"
import Link from "next/link"
import {
  ArrowRight,
  MapPin,
  ArrowUpRight,
  Atom,
  ChevronDown,
  Dna,
  FlaskConical,
  Radical,
  Globe2,
  Landmark,
  Binary,
  BookOpen,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  UsersRound,
} from "lucide-react"
import { ResultsIllustration } from "./results-illustration"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { BRAND_CONFIG } from "@/lib/brand"
import { Art } from "./art"
export function InstituteHighlightsSection() {
  const contact = BRAND_CONFIG.contact
  return (
    <>
      <section
        id="about"
        data-reveal=""
        aria-labelledby="about-title"
        className="wrap learn-band about-izone"
      >
        <Art name="classroom" className="about-photo" />
        <div className="about-frame">
          <svg viewBox="0 0 160 116" fill="none" aria-hidden="true">
            <path
              d="M5 33C24 3 69 13 63 38S22 46 41 31C56 18 67 90 111 49"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="5 7"
              strokeLinecap="round"
            />
            <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
              <path d="M84 32 152 9 128 76 112 49Z" fill="var(--gold)" />
              <path d="M112 49 152 9 103 43 99 64Z" fill="white" />
            </g>
          </svg>
          <small>Illustrative classroom image</small>
        </div>
        <div className="about-copy">
          <p className="kicker">About iZONE</p>
          <h2 id="about-title">
            From the classroom{" "}
            <span>
              to exam day.
              <svg viewBox="0 0 300 18" aria-hidden="true" fill="var(--gold)">
                <path d="M2 14Q132 -9 291 9Q309 15 286 14Q144 5 8 18Q0 18 2 14" />
              </svg>
            </span>
          </h2>
          <p className="about-description">
            At iZONE in Chhatrapati Sambhajinagar, we combine classroom coaching
            with online practice for Classes 8–12, NEET and JEE.
          </p>
          <p className="mb-7 text-muted-foreground">
            Work through a topic in class, try a timed paper at home and use
            question-by-question feedback to decide what to revise next.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Dialog>
              <DialogTrigger className="action">
                <MapPin size={18} aria-hidden="true" /> Visit iZONE
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>{BRAND_CONFIG.instituteName}</DialogTitle>
                <DialogDescription>{contact.address}</DialogDescription>
                <p>{contact.weekdayHours}</p>
                <p>{contact.sundayHours}</p>
                <a className="font-bold text-primary" href={contact.phoneHref}>
                  {contact.phone}
                </a>
              </DialogContent>
            </Dialog>
            <a
              className="learn-link inline-flex min-h-11 items-center gap-2"
              href="#faculty"
            >
              Meet our faculty <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <section
        id="results"
        data-reveal=""
        aria-labelledby="results-title"
        className="learn-band bg-muted"
      >
        <div className="wrap">
          <div className="results-intro">
            <div>
              <p className="kicker">iZONE leaderboard</p>
              <h2 id="results-title" className="feature-heading">
                Results and <span>achievements</span>
              </h2>
              <p className="results-description">
                See how students performed across a complete test series or
                compare scores in a single subject.
              </p>
              <Link className="action" href="/leaderboard">
                View leaderboard <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <ResultsIllustration />
          </div>
          <div className="results-record">
            <div className="results-caption">
              <h3 id="milestone-title">Institute milestones</h3>
              <p id="milestone-note">
                <Clock3 size={16} aria-hidden="true" /> Figures awaiting
                verification
              </p>
            </div>
            <ul
              aria-labelledby="milestone-title"
              aria-describedby="milestone-note"
            >
              {[
                { label: "Students enrolled", Icon: UsersRound },
                { label: "Mock tests attempted", Icon: ClipboardCheck },
                { label: "Years of teaching", Icon: BookOpen },
                { label: "Successful selections", Icon: GraduationCap },
              ].map(({ label, Icon }) => (
                <li key={label}>
                  <Icon aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <FacultySection />
    </>
  )
}

const faculty = [
  {
    subject: "Mathematics",
    topic: "Quadratic equations",
    Icon: Radical,
    question: "Which two numbers add up to 7 and multiply to give 12?",
    solution:
      "The factor pairs of 12 are 1 and 12, 2 and 6, and 3 and 4. Only 3 and 4 add up to 7. So the roots of x\u00b2 \u2212 7x + 12 = 0 are 3 and 4.",
  },
  {
    subject: "Physics",
    topic: "Motion and forces",
    Icon: Atom,
    question: "A bus brakes suddenly. Why do you lean forward?",
    solution:
      "The bus slows down, but inertia keeps your upper body moving forward until a force slows it down too. A seat belt provides that force.",
  },
  {
    subject: "Biology",
    topic: "Human circulation",
    Icon: Dna,
    question: "Why is the wall of the left ventricle thicker than the right?",
    solution:
      "The left ventricle has to push blood around the whole body at higher pressure. The right ventricle only pumps blood to the nearby lungs.",
  },
  {
    subject: "Chemistry",
    topic: "Chemical reactions",
    Icon: FlaskConical,
    question:
      "Why does a crushed tablet fizz faster in water than a whole one?",
    solution:
      "Crushing an effervescent tablet exposes more surface area to water. More of the ingredients can dissolve and react at once, releasing carbon dioxide faster.",
  },
  {
    subject: "English",
    topic: "Figures of speech",
    Icon: BookOpen,
    question:
      "In the sentence \u201cThe wind whispered through the trees\u201d, what figure of speech is used?",
    solution:
      "Personification. Whispering is a human action, and the writer gives that action to the wind.",
  },
  {
    subject: "Geography",
    topic: "Weather and climate",
    Icon: Globe2,
    question:
      "Why does a sea breeze usually blow towards the land on a sunny afternoon?",
    solution:
      "Land warms faster than water. Warm air rises over the land, and cooler air from above the sea moves in to replace it.",
  },
  {
    subject: "History",
    topic: "Historical sources",
    Icon: Landmark,
    question: "What can a coin tell us about the time when it was made?",
    solution:
      "An inscription can identify a ruler or a date. The metal, symbols and place where the coin was found can also give clues about trade and culture.",
  },
  {
    subject: "Computer Science",
    topic: "Binary numbers",
    Icon: Binary,
    question: "What does the binary number 1011 mean in decimal?",
    solution:
      "The four places represent 8, 4, 2 and 1. The digits switch on the 8, 2 and 1 places, so the total is 11.",
  },
]

function FacultySection() {
  return (
    <section
      id="faculty"
      aria-labelledby="faculty-title"
      className="wrap learn-band"
      data-reveal=""
    >
      <div className="faculty-heading">
        <h2 id="faculty-title">
          Meet our <span>faculty</span>
        </h2>
        <p>
          Sample portraits and subjects. Faculty profiles are awaiting
          confirmation.
        </p>
      </div>
      <FacultyCarousel>
        {faculty.map(({ subject, topic, Icon, question, solution }, i) => (
          <article key={subject}>
            <div className="faculty-photo">
              <Art name={`faculty-${i}`} className="w-full" />
              <span>
                <Icon size={24} aria-hidden="true" />
              </span>
            </div>
            <div className="faculty-info">
              <h3>{subject}</h3>
              <p>{topic}</p>
              <Dialog>
                <DialogTrigger
                  aria-label={`View ${subject} faculty and sample question`}
                >
                  <ArrowUpRight aria-hidden="true" size={20} />
                </DialogTrigger>
                <DialogContent className="faculty-dialog max-h-[90dvh] overflow-y-auto rounded-3xl p-5 sm:p-7">
                  <div className="flex items-center gap-4 pr-8">
                    <Art name={`faculty-${i}`} className="w-20 rounded-2xl" />
                    <DialogTitle className="text-xl font-bold">
                      {subject} faculty
                    </DialogTitle>
                  </div>
                  <DialogDescription>
                    This portrait is illustrative. The instructor&rsquo;s name,
                    qualifications and experience are awaiting confirmation.
                  </DialogDescription>
                  <div className="rounded-2xl bg-muted p-5">
                    <p className="mb-2 text-sm font-bold text-primary">
                      Try a question
                    </p>
                    <p className="text-base font-semibold">{question}</p>
                    <details className="mt-3 border-t pt-1">
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 font-bold text-primary">
                        <span>Show answer</span>
                        <span>Hide answer</span>
                        <ChevronDown size={18} aria-hidden="true" />
                      </summary>
                      <p className="text-base leading-relaxed">{solution}</p>
                    </details>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </article>
        ))}
      </FacultyCarousel>
    </section>
  )
}
