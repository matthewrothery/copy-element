import type { ChangelogEntry } from "@/lib/parseChangelog";
import "./Changelog.css";

type ChangelogProps = {
  entries: ChangelogEntry[];
};

export function Changelog({ entries }: ChangelogProps): React.ReactElement {
  return (
    <div className="changelog">
      {entries.map((entry) => (
        <div key={entry.version} className="changelog-entry">
          <div className="changelog-entry-meta">
            <h2 className="changelog-version">{entry.version}</h2>
            {entry.date && <span className="changelog-date">{entry.date}</span>}
          </div>
          <div className="changelog-entry-body">
            {entry.sections.map((section) => (
              <div
                key={section.type}
                className={`changelog-section changelog-section--${section.type}`}
              >
                <h3 className="changelog-section-label">{section.type}</h3>
                <ul className="changelog-items">
                  {section.items.map((item, i) => (
                    <li key={i} className="changelog-item">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
