import CommunityForms from "../components/CommunityForms";
import { PageHeader, container } from "../components/ui";

export default function Feedback() {
  return (
    <div className={container}>
      <PageHeader eyebrow="community" title="Feedback &" accent="speaker slots" sub="Tell me how an event went, or put your name down to speak at the next meetup. Both go straight to me and are never shown publicly." />
      <div className="pb-8"><CommunityForms /></div>
    </div>
  );
}
