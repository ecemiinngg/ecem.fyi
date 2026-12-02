import type { Metadata } from "next";
import FollowBox from "@/components/follow-box";
import GlossaryBrowser from "./browser";

export const metadata: Metadata = {
  title: "Glossary",
  description: "A short path through measurement: data, tags, GA4, consent, and server-side tagging.",
};

export default function GlossaryPage() {
  return (
    <div className="site-shell route-page">
      <GlossaryBrowser />
      <FollowBox />
    </div>
  );
}
