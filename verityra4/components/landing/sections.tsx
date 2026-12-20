import {
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  BookOpen,
  Download,
  Lightbulb,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react"
import { Art } from "@/components/ui/art"
import { Community } from "./community"
export function Sections({ only }: { only?: string }) {
  return (
    <>
      {(!only || only === "practice") && (
        <section className="center steps" id="practice">
          <div className="eyebrow">How it works</div>
          <h2>
            From practice <em>to progress.</em>
          </h2>
          <div className="journey">
            <div>
              <Art n={8} />
              <b>01</b>
              <h3>Choose your exam.</h3>
              <p>Pick a class, board or entrance exam.</p>
            </div>
            <div>
              <Art n={9} />
              <b>02</b>
              <h3>Select a test series.</h3>
              <p>Compare subjects, timings and formats.</p>
            </div>
            <div>
              <Art n={10} />
              <b>03</b>
              <h3>Attempt the mock paper.</h3>
              <p>Work through a timed paper at home.</p>
            </div>
            <div>
              <Art n={11} />
              <b>04</b>
              <h3>Review your performance.</h3>
              <p>Use your results to plan the next session.</p>
            </div>
          </div>
        </section>
      )}
      {(!only || only === "progress") && (
        <section className="dash center" id="progress">
          <div className="eyebrow">Student dashboard</div>
          <h2>
            Understand <em>your performance.</em>
          </h2>
          <div className="window">
            <aside>
              <a href="#home" aria-label="Back to top" className="logo"></a>
              <div className="">
                <LayoutDashboard /> Overview
              </div>
              <div className="">
                <ClipboardList /> My tests
              </div>
              <div className="on">
                <ChartNoAxesCombined /> Performance
              </div>
              <div className="">
                <BookOpen /> Practice
              </div>
              <div className="">
                <Download /> Downloads
              </div>
              <div className="user">
                <b>AS</b> Sample student
              </div>
            </aside>
            <div className="data">
              <div className="row spread">
                <h3>Performance overview</h3>
                <span className="pill">Demo data　 ·　 Class 10</span>
              </div>
              <div className="metrics">
                <article>
                  <h4>Overall score</h4>
                  <div className="row">
                    <div className="ring">86%</div>
                    <div>
                      <strong>
                        86 <small>/ 100</small>
                      </strong>
                      <p className="green">↗ 4 points</p>
                    </div>
                  </div>
                </article>
                <article>
                  <h4>Accuracy</h4>
                  <strong>90%</strong>
                  <p>45 of 50 answers correct</p>
                  <div className="bar">
                    <div style={{ width: "90%" }}></div>
                  </div>
                </article>
                <article>
                  <div className="row spread">
                    <h4>Score trend</h4>
                    <span className="green">+18 pts</span>
                  </div>
                  <svg
                    viewBox="0 0 292 82"
                    aria-label="Scores 68, 76, 74, 82, 86"
                  >
                    <defs>
                      <linearGradient id="area" x2="0" y2="1">
                        <stop stopColor="#311cef" stopOpacity=".24" />
                        <stop offset="1" stopColor="#311cef" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path stroke="#ebe4fd" d="M6 12H286M6 40H286M6 68H286" />
                    <path
                      fill="url(#area)"
                      d="M6 67L76 43L146 49L216 25L286 13V82H6Z"
                    />
                    <path
                      fill="none"
                      stroke="#311cef"
                      strokeWidth="3"
                      d="M6 67L76 43L146 49L216 25L286 13"
                    />
                    <circle cx="6" cy="67" r="4" fill="#311cef" />
                    <circle cx="76" cy="43" r="4" fill="#311cef" />
                    <circle cx="146" cy="49" r="4" fill="#311cef" />
                    <circle cx="216" cy="25" r="4" fill="#311cef" />
                    <circle cx="286" cy="13" r="4" fill="#311cef" />
                  </svg>
                  <div className="row spread axis">
                    <span>Test 1</span>Test 5
                  </div>
                </article>
              </div>
              <div className="splitdata">
                <article>
                  <h4>Subject-wise performance</h4>
                  <div className="row subject">
                    Mathematics
                    <div className="bar">
                      <div style={{ width: "92%" }}></div>
                    </div>
                    <b>92%</b>
                  </div>
                  <div className="row subject">
                    Science
                    <div className="bar">
                      <div style={{ width: "86%" }}></div>
                    </div>
                    <b>86%</b>
                  </div>
                  <div className="row subject">
                    English
                    <div className="bar">
                      <div style={{ width: "80%" }}></div>
                    </div>
                    <b>80%</b>
                  </div>
                </article>
                <article>
                  <h4>Recent test results</h4>
                  <div className="row result">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      className="lucide lucide-file-check-corner lucide-file-check-2"
                      aria-hidden="true"
                    >
                      <path d="M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6"></path>
                      <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
                      <path d="m14 20 2 2 4-4"></path>
                    </svg>{" "}
                    Full mock 05<span>86 / 100</span>
                  </div>
                  <div className="row result">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      className="lucide lucide-file-check-corner lucide-file-check-2"
                      aria-hidden="true"
                    >
                      <path d="M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6"></path>
                      <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
                      <path d="m14 20 2 2 4-4"></path>
                    </svg>{" "}
                    Full mock 04<span>82 / 100</span>
                  </div>
                  <div className="row result">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      className="lucide lucide-file-check-corner lucide-file-check-2"
                      aria-hidden="true"
                    >
                      <path d="M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6"></path>
                      <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
                      <path d="m14 20 2 2 4-4"></path>
                    </svg>{" "}
                    Full mock 03<span>74 / 100</span>
                  </div>
                </article>
              </div>
              <div className="recommend row">
                <Lightbulb /> <b>Recommended practice</b>English · Reading
                comprehension<span>15 min</span>
              </div>
            </div>
          </div>
        </section>
      )}
      {(!only || only === "about") && (
        <section className="about row" id="about">
          <div className="photo classroom">
            <small>Illustrative classroom</small>
          </div>
          <div>
            <div className="eyebrow">About iZONE</div>
            <h2>
              Helping students prepare <em>with confidence.</em>
            </h2>
            <p>
              I Zone Coaching Classes brings classroom teaching and online
              practice together in Chhatrapati Sambhajinagar, Maharashtra.
            </p>
            <p>
              From school boards to NEET and JEE, students can practise with
              exam-style papers and use their results to decide what to study
              next.
            </p>
            <a className="btn" href="/contact">
              Contact the institute <ArrowUpRight />
            </a>
          </div>
        </section>
      )}
      {(!only || only === "results") && (
        <section className="results" id="results">
          <div className="row">
            <Art n={12} />
            <div>
              <div className="eyebrow">Results and achievements</div>
              <h2>
                Student <em>milestones.</em>
              </h2>
            </div>
            <p>
              Verified figures and student achievements
              <br />
              will appear here once confirmed.
            </p>
          </div>
          <div className="nums">
            <div>
              <b>—</b>Students enrolled
            </div>
            <div>
              <b>—</b>Mock tests attempted
            </div>
            <div>
              <b>—</b>Years of teaching
            </div>
            <div>
              <b>—</b>Successful selections
            </div>
          </div>
        </section>
      )}
      {!only && <Community />}
      {(!only || only === "faq") && (
        <section className="faq" id="faq">
          <div>
            <div className="eyebrow">FAQs</div>
            <h2>
              Frequently asked
              <br />
              <em>questions.</em>
            </h2>
            <p>Need help with something else?</p>
            <a className="link" href="/contact">
              Contact our team <ArrowRight />
            </a>
          </div>
          <div>
            <details open>
              <summary>
                How do I register for a test series?<span></span>
              </summary>
              <p>
                Choose your exam, open a test series and review the included
                papers. Sign in or create an account to complete registration.
              </p>
            </details>
            <details>
              <summary>
                How do I attempt a mock test?<span></span>
              </summary>
              <p>
                Open My tests in your student dashboard. Read the instructions
                and check the duration before you begin. Follow the submission
                steps shown for that paper.
              </p>
            </details>
            <details>
              <summary>
                Where can I see my results?<span></span>
              </summary>
              <p>
                Open Evaluations in your dashboard. Select a completed paper to
                see the score and any feedback released for your attempt.
              </p>
            </details>
            <details>
              <summary>
                How do payments work?<span></span>
              </summary>
              <p>
                Review the series price before checkout. If your payment is
                pending, check Purchases or contact support before paying again.
              </p>
            </details>
            <details>
              <summary>
                How long is a test series valid?<span></span>
              </summary>
              <p>
                Validity depends on the series. Check the access dates before
                registration or ask the admissions team to confirm them.
              </p>
            </details>
            <details>
              <summary>
                Can I download question papers?<span></span>
              </summary>
              <p>
                Open Question Papers and select your subject. Use Download where
                it is available. Some papers may require sign-in or
                registration.
              </p>
            </details>
          </div>
        </section>
      )}
    </>
  )
}
