import FeedbackForm from "./FeedbackForm";
import SpeakerForm from "./SpeakerForm";
import { Reveal, SpotlightCard } from "./ui";

/** Two side-by-side cards: event feedback and "want to be a speaker". Used on Home and /feedback. */
export default function CommunityForms({ id = "forms" }: { id?: string }) {
  return (
    <div id={id} className="grid gap-6 lg:grid-cols-2">
      <Reveal>
        <SpotlightCard className="h-full p-8 md:p-10" tilt={false}>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">event feedback</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Been to one of my <span className="gradient-text">events?</span></h2>
          <p className="mb-6 mt-2 text-muted">Tell me what landed and what to improve. It helps me plan the next meetup.</p>
          <FeedbackForm />
        </SpotlightCard>
      </Reveal>
      <Reveal>
        <SpotlightCard className="h-full p-8 md:p-10" tilt={false}>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">call for speakers</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Want to be a <span className="gradient-text">speaker?</span></h2>
          <p className="mb-6 mt-2 text-muted">Share your idea for the upcoming meetup. First-time speakers are welcome.</p>
          <SpeakerForm />
        </SpotlightCard>
      </Reveal>
    </div>
  );
}
