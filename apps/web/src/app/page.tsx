import EarthExperience from "@/components/EarthExperience";

const steps = [
  {
    number: "01",
    title: "Install the Mac app",
    description:
      "Download MOTRA and follow the setup instructions to install it on your Mac.",
  },
  {
    number: "02",
    title: "Enable it and enroll",
    description:
      "Choose to begin, allow the requested permissions, and create your passcode.",
  },
  {
    number: "03",
    title: "Learn during seven distinct days",
    description:
      "MOTRA learns your broad activity rhythm across seven different calendar days.",
  },
  {
    number: "04",
    title: "Verify if a later session looks unusual",
    description:
      "If a later session feels different, MOTRA pauses and asks you to verify.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <EarthExperience />
        <header className="site-header">
          <a className="brand" href="#top" aria-label="MOTRA home">
            <svg
              className="brand-mark"
              viewBox="0 0 40 40"
              aria-hidden="true"
            >
              <path
                d="M5 30 11 10l9 14 9-14 5 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="35" cy="31" r="3.5" fill="#9d8aff" />
            </svg>
            <span>MOTRA</span>
          </a>
          <span className="header-note">
            <i aria-hidden="true" />
            LOCAL-FIRST MOTION ASSISTANT
          </span>
        </header>
        <div className="hero-copy" id="top">
          <p className="eyebrow">YOUR MOTION. YOURS ALONE.</p>
          <h1 id="hero-title">Your computer knows your rhythm.</h1>
          <p className="hero-description">
            A local signal on your Mac when a session feels unlike you.
          </p>
          <a className="outline-button" href="#how-to-use">
            How to use MOTRA <span aria-hidden="true">↓</span>
          </a>
        </div>
        <p className="globe-disclaimer">
          Illustrative orbital connections · no live users or threats
        </p>
        <span className="scroll-cue" aria-hidden="true">
          SCROLL TO EXPLORE <span>↓</span>
        </span>
      </section>

      <section className="how-section" id="how-to-use" aria-labelledby="how-title">
        <div className="how-inner">
          <p className="eyebrow">A SIMPLE FOUR-STEP SETUP</p>
          <h2 id="how-title">How to use MOTRA</h2>
          <p className="section-intro">
            A little setup. A week to learn. Then a quiet check-in when something
            feels different.
          </p>
          <ol className="steps">
            {steps.map((step) => (
              <li className="step" key={step.number}>
                <span className="step-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <aside className="caution">
            <p>
              MOTRA is an experimental local alert, not proof that an account
              was hacked.
            </p>
            <a
              href="https://github.com/Shikhar-ii/Motra-ContinualLearning/blob/main/README.md#macos-app"
              target="_blank"
              rel="noreferrer"
            >
              Read the setup instructions <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </section>
    </main>
  );
}
