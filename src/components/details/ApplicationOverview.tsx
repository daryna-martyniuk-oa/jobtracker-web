import type { Application } from '../../api/schemas';

export function ApplicationOverview({ application }: { application: Application }) {
  return (
    <div className="application-overview">
      {application.description && (
        <section className="detail-note" aria-labelledby="detail-note-title">
          <h2 id="detail-note-title">Опис і нотатки</h2>
          <p>{application.description}</p>
        </section>
      )}
      {application.skills.length > 0 && (
        <section className="detail-skills" aria-labelledby="detail-skills-title">
          <h2 id="detail-skills-title">Навички</h2>
          <ul className="tag-list" aria-label="Навички">
            {application.skills.map((skill) => (
              <li key={skill.id} className="tag">
                {skill.name}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
