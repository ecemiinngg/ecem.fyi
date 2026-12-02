import {
  siFirebase,
  siGooglebigquery,
  siGoogleanalytics,
  siGoogletagmanager,
  siJavascript,
  siLooker,
  siPython,
  siTiktok,
  type SimpleIcon,
} from "simple-icons";

const tools: { name: string; icon?: SimpleIcon }[] = [
  { name: "GA4", icon: siGoogleanalytics },
  { name: "Google Tag Manager", icon: siGoogletagmanager },
  { name: "BigQuery", icon: siGooglebigquery },
  { name: "SQL" },
  { name: "Looker Studio", icon: siLooker },
  { name: "Firebase", icon: siFirebase },
  { name: "Adjust" },
  { name: "AppsFlyer" },
  { name: "Insider" },
  { name: "Criteo" },
  { name: "TikTok", icon: siTiktok },
  { name: "RTB House" },
  { name: "Python", icon: siPython },
  { name: "JavaScript", icon: siJavascript },
];

function Mark({ icon }: { icon: SimpleIcon }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

export default function ToolChips({ className }: { className?: string }) {
  return (
    <ul className={className} aria-label="Tools">
      {tools.map((tool) => (
        <li key={tool.name}>
          {tool.icon ? <Mark icon={tool.icon} /> : null}
          {tool.name}
        </li>
      ))}
    </ul>
  );
}
