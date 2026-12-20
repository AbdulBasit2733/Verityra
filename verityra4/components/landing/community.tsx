"use client"
import { useState } from "react"
import { ArrowRight, Phone, Mail, MapPin, MessageCircle } from "lucide-react"
import { Art } from "@/components/ui/art"
export function Community() {
  const [parent, set] = useState(false)
  return (
    <>
      <section id="faculty">
        <div className="eyebrow">Our educators</div>
        <div className="row spread">
          <h2>
            Meet <em>our faculty.</em>
          </h2>
          <span className="note">
            Illustrative portraits · Placeholder profiles
          </span>
        </div>
        <div className="teachers grid">
          <article>
            <div className="photo portrait p0"></div>
            <div className="row spread">
              <div>
                <small>Physics</small>
                <h3>Faculty member 01</h3>
              </div>
              <a className="link" href="/contact">
                Enquire
              </a>
            </div>
            <p>Qualification —　 ·　 Experience —</p>
          </article>
          <article>
            <div className="photo portrait p1"></div>
            <div className="row spread">
              <div>
                <small>Chemistry</small>
                <h3>Faculty member 02</h3>
              </div>
              <a className="link" href="/contact">
                Enquire
              </a>
            </div>
            <p>Qualification —　 ·　 Experience —</p>
          </article>
          <article>
            <div className="photo portrait p2"></div>
            <div className="row spread">
              <div>
                <small>Mathematics</small>
                <h3>Faculty member 03</h3>
              </div>
              <a className="link" href="/contact">
                Enquire
              </a>
            </div>
            <p>Qualification —　 ·　 Experience —</p>
          </article>
        </div>
      </section>
      <section className="stories row lav" id="stories">
        <div>
          <div className="eyebrow">Student and parent stories</div>
          <h2>
            In their <em>own words.</em>
          </h2>
          <div className="tabs voices">
            <button aria-pressed={!parent} onClick={() => set(false)}>
              Students
            </button>
            <button aria-pressed={parent} onClick={() => set(true)}>
              Parents
            </button>
          </div>
        </div>
        <div className="story row">
          <Art n={13} />
          <div>
            <h3>{parent ? "Parent" : "Student"} stories</h3>
            <p>
              We’ll share first-hand accounts here once{" "}
              {parent ? "parents" : "students"} give permission to publish them.
            </p>
            <a href="/contact" className="link">
              Share your experience <ArrowRight />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
export function Contact() {
  return (
    <section className="contact" id="contact">
      <div>
        <div className="eyebrow">Contact and admissions</div>
        <h2>
          Let’s plan your
          <br />
          <em>next step.</em>
        </h2>
        <p>
          Tell us which exam you’re preparing for. Our team can help you choose
          a course or test series.
        </p>
        <div className="info">
          <Phone /> <a href="tel:+919860447370">+91 98604 47370</a>
        </div>
        <div className="info">
          <Mail /> <a href="mailto:support@izone.com">support@izone.com</a>
        </div>
        <div className="info">
          <MapPin />{" "}
          <span>
            Central Naka Rd, near Iqra Girls High School,
            <br />
            Bari Colony, Kiradpura, Chhatrapati Sambhajinagar,
            <br />
            Maharashtra 431001
          </span>
        </div>
        <a href="https://wa.me/919860447370" className="btn outline">
          <MessageCircle /> Chat on WhatsApp
        </a>
      </div>
      <form
        className="admissions"
        onSubmit={(e) => {
          e.preventDefault()
          const body = Array.from(
            e.currentTarget.querySelectorAll<
              HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >("input,select,textarea")
          )
            .map(
              (x) => x.parentElement?.firstChild?.textContent + ": " + x.value
            )
            .join("\n")
          location.href =
            "mailto:support@izone.com?subject=Callback&body=" +
            encodeURIComponent(body)
        }}
      >
        <h3>Request a callback</h3>
        <label>
          Student name
          <input required placeholder="Full name" autoComplete="name" />
        </label>
        <label>
          Mobile number
          <input
            required
            type="tel"
            placeholder="+91 00000 00000"
            autoComplete="tel"
          />
        </label>
        <label>
          Class
          <select required>
            <option value="">Select class</option>
            <option>Class 8</option>
            <option>Class 9</option>
            <option>Class 10</option>
            <option>Class 11</option>
            <option>Class 12</option>
          </select>
        </label>
        <label>
          Target examination
          <select required>
            <option value="">Select examination</option>
            <option>School</option>
            <option>Boards</option>
            <option>NEET</option>
            <option>JEE Main</option>
            <option>JEE Advanced</option>
          </select>
        </label>
        <label>
          Email
          <input type="email" placeholder="you@example.com" />
        </label>
        <label>
          Message<textarea placeholder="How can we help?"></textarea>
        </label>
        <button className="btn">
          Prepare callback email <ArrowRight />
        </button>
      </form>
    </section>
  )
}
