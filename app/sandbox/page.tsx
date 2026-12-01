import type { Metadata } from "next";
import RouteHeading from "@/components/studio/route-heading";
import SandboxExperience from "@/components/sandbox/sandbox-experience";
import DataLayerDebugger from "@/components/sandbox/datalayer-debugger";

export const metadata: Metadata = {
  title: "DataLayer Sandbox",
  description:
    "A live ecommerce flow wired to a real dataLayer.push() debugger — view_item_list, add_to_cart, begin_checkout, purchase.",
};

export default function SandboxPage() {
  return (
    <div className="site-shell route-page sandbox-layout">
      <div className="min-w-0">
        <RouteHeading kind="sandbox" label="DataLayer Sandbox" title="Test GA4 ecommerce events live">
          Browse, add to cart, and check out. Watch each event reach
          <code className="ml-1 rounded bg-background-alt px-1.5 py-0.5 font-mono text-sm text-accent">
            window.dataLayer.push()
          </code>
          .
        </RouteHeading>
        <SandboxExperience />
      </div>
      <DataLayerDebugger />
    </div>
  );
}
