import { CompanyAvatar } from '../components/CompanyAvatar';
import { CompanyForm } from '../components/CompanyForm';
import { QueryBoundary } from '../components/QueryBoundary';
import { useCompaniesQuery } from '../hooks/queries';

export function CompaniesPage() {
  const query = useCompaniesQuery();

  return (
    <section className="section">
      <div className="container detail-layout">
        <div>
          <h1>Компанії</h1>
          <QueryBoundary query={query}>
            {(companies) =>
              companies.length === 0 ? (
                <div className="state">
                  <h3>Компаній ще немає</h3>
                  <p>Додай першу за допомогою форми.</p>
                </div>
              ) : (
                <ul className="card-list">
                  {companies.map((company) => (
                    <li key={company.id} className="job-card">
                      <CompanyAvatar name={company.name} />
                      <div>
                        <h2 className="job-card__title">{company.name}</h2>
                        {company.website && (
                          <p>
                            <a href={company.website} target="_blank" rel="noreferrer noopener">
                              {company.website}
                            </a>
                          </p>
                        )}
                        {company.notes && <p className="job-card__company">{company.notes}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )
            }
          </QueryBoundary>
        </div>
        <aside className="panel" aria-labelledby="new-company-title">
          <h2 id="new-company-title">Нова компанія</h2>
          <CompanyForm />
        </aside>
      </div>
    </section>
  );
}
