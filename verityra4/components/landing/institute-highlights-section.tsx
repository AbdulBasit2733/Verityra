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
        className="wrap learn-band grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20"
      >
        <Art
          box={[77, 3301, 688, 366]}
          className="rounded-[26px_110px_26px_26px] shadow-[-9px_10px_0_var(--gold)]"
        />
        <div>
          <p className="kicker">About iZONE</p>
          <h2>Helping students prepare with confidence.</h2>
          <p className="my-5 text-muted-foreground">
            iZONE brings classroom coaching and exam practice together for
            students in Classes 8–12 and NEET and JEE aspirants.
          </p>
          <p className="mb-6 text-muted-foreground">
            Work through a topic with a teacher, then try a practice paper to
            see how much you can solve on your own.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Dialog>
              <DialogTrigger className="action">About Us ↗</DialogTrigger>
              <DialogContent>
                <DialogTitle>{BRAND_CONFIG.instituteName}</DialogTitle>
                <DialogDescription>{contact.address}</DialogDescription>
                <p>{contact.weekdayHours}</p>
                <a className="font-bold text-primary" href={contact.phoneHref}>
                  {contact.phone}
                </a>
              </DialogContent>
            </Dialog>
            <small>Illustrative classroom image</small>
          </div>
        </div>
      </section>
      <section id="results" className="learn-band bg-muted">
        <div className="wrap">
          <div className="section-title">
            <h2>Results and achievements</h2>
            <small>Student achievements awaiting verification</small>
          </div>
          <div className="learn-gap grid grid-cols-2 gap-y-6 lg:grid-cols-4">
            {[
              "Students enrolled",
              "Mock tests attempted",
              "Years of teaching",
              "Successful selections",
            ].map((s) => (
              <div className="border-l border-[#b7d3ff] px-4 lg:px-8" key={s}>
                <strong className="block text-4xl text-primary">—</strong>
                {s}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="faculty" className="wrap learn-band">
        <div className="section-title">
          <h2>Meet our faculty</h2>
          <small>
            Sample portraits and subjects · Profiles pending confirmation
          </small>
        </div>
        <div className="learn-gap grid grid-cols-2 gap-5 lg:grid-cols-4">
          {["Mathematics", "Physics", "Biology", "Chemistry"].map((s, i) => (
            <article key={s}>
              <Art
                box={[76 + 351 * i, 4284, 330, 282]}
                className="mb-4 w-full rounded-[20px]"
              />
              <h3>[Faculty name]</h3>
              <b className="text-primary">{s}</b>
              <p className="my-2 text-muted-foreground">
                Qualification　—
                <br />
                Experience　—
              </p>
              <Dialog>
                <DialogTrigger className="min-h-11 font-bold">
                  View profile ↗
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle>{s} faculty</DialogTitle>
                  <DialogDescription>
                    This portrait is illustrative. The instructor’s name,
                    qualifications and experience are awaiting confirmation.
                  </DialogDescription>
                </DialogContent>
              </Dialog>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
