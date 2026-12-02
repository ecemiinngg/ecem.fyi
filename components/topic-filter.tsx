"use client";

import { topicGroups, type TopicName } from "@/data/topic-groups";

export default function TopicFilter({
  value,
  onChange,
}: {
  value: TopicName | null;
  onChange: (topic: TopicName | null) => void;
}) {
  return (
    <div className="topic-filters" role="group" aria-label="Konu filtreleri">
      <button type="button" className="topic-pill topic-pill-all" aria-pressed={value === null} onClick={() => onChange(null)}>
        Tümü
      </button>
      {topicGroups.map((group) => (
        <div key={group.id} className="topic-group">
          <p>{group.label}</p>
          <div>
            {group.topics.map((topic) => (
              <button
                key={topic}
                type="button"
                className={`topic-pill topic-pill-${group.id}`}
                aria-pressed={value === topic}
                onClick={() => onChange(value === topic ? null : topic)}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
