import React, { useMemo, useState } from 'react';
import rawProjectsData from '../../assets/data/projects.json';
import {
  normalizeWorkshopProjects,
  type GitHubProjectsPayload,
  type ProjectCategory,
} from '../utils/githubProjects';

interface WorkSectionProps {
  categoryFilter?: 'all' | ProjectCategory;
  onSelectCategory?: (cat: 'all' | ProjectCategory) => void;
}

export const WorkSection: React.FC<WorkSectionProps> = ({
  categoryFilter,
  onSelectCategory,
}) => {
  const [internalFilter, setInternalFilter] = useState<'all' | ProjectCategory>('all');

  const projects = useMemo(
    () => normalizeWorkshopProjects(rawProjectsData as GitHubProjectsPayload),
    []
  );

  const filter = categoryFilter !== undefined ? categoryFilter : internalFilter;

  const handleFilterChange = (cat: 'all' | ProjectCategory) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    } else {
      setInternalFilter(cat);
    }
  };

  const filtered = useMemo(
    () => projects.filter((p) => filter === 'all' || p.category === filter),
    [projects, filter]
  );

  const securityCount = useMemo(
    () => projects.filter((p) => p.category === 'security').length,
    [projects]
  );
  const aiCount = useMemo(
    () => projects.filter((p) => p.category === 'ai').length,
    [projects]
  );
  const toolsCount = useMemo(
    () => projects.filter((p) => p.category === 'tools').length,
    [projects]
  );

  return (
    <section id="work" className="atlas-section" aria-label="The Work">
      <div className="section-head">
        <div className="section-kicker">02 // THE WORK</div>
        <h2 className="section-title">Workshop</h2>
        <p className="section-subtitle">
          An intentional collection of security tools, autonomous execution systems, protocol auditors, and experiments.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar" role="tablist" aria-label="Filter Projects">
        <button
          type="button"
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => handleFilterChange('all')}
          role="tab"
          aria-selected={filter === 'all'}
        >
          ALL PURSUITS ({projects.length})
        </button>
        <button
          type="button"
          className={`filter-btn ${filter === 'security' ? 'active' : ''}`}
          onClick={() => handleFilterChange('security')}
          role="tab"
          aria-selected={filter === 'security'}
        >
          SECURITY &amp; RECON ({securityCount})
        </button>
        <button
          type="button"
          className={`filter-btn ${filter === 'ai' ? 'active' : ''}`}
          onClick={() => handleFilterChange('ai')}
          role="tab"
          aria-selected={filter === 'ai'}
        >
          AI &amp; AGENTS ({aiCount})
        </button>
        <button
          type="button"
          className={`filter-btn ${filter === 'tools' ? 'active' : ''}`}
          onClick={() => handleFilterChange('tools')}
          role="tab"
          aria-selected={filter === 'tools'}
        >
          SYSTEMS &amp; TOOLING ({toolsCount})
        </button>
      </div>

      {/* Synced GitHub Repositories List */}
      <div className="curated-work-list">
        {filtered.length === 0 ? (
          <div
            style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              border: '1px dashed var(--color-border)',
              margin: '1.5rem 0',
              backgroundColor: 'var(--color-bg-subtle)',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--color-ink-muted)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              [ EMPTY ARCHIVE ]
            </div>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.95rem',
                color: 'var(--color-ink-secondary)',
                maxWidth: '480px',
                margin: '0 auto',
              }}
            >
              No public repositories are currently cataloged under this classification.
            </p>
          </div>
        ) : (
          filtered.map((proj) => (
            <div key={proj.githubUrl} className="work-row">
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.6875rem',
                    color: 'var(--color-ink-muted)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: '0.35rem',
                  }}
                >
                  {proj.statusDetail}
                </div>

                <h3 className="work-title">
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {proj.name}
                  </a>
                  <span
                    aria-hidden="true"
                    className="hover-arrow-diag work-arrow"
                  >
                    ↗
                  </span>
                </h3>
              </div>

              <div className="work-desc">
                <p style={{ margin: 0 }}>{proj.description}</p>
                {proj.topics.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      marginTop: '0.65rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--color-ink-muted)',
                    }}
                  >
                    {proj.topics.slice(0, 5).map((topic) => (
                      <span key={topic}>#{topic}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="work-meta">
                <div>{proj.language}</div>
                {(proj.stars > 0 || proj.forks > 0) && (
                  <div style={{ marginTop: '0.25rem', fontSize: '0.7rem' }}>
                    {proj.stars > 0 ? `★ ${proj.stars}` : ''}
                    {proj.stars > 0 && proj.forks > 0 ? ' · ' : ''}
                    {proj.forks > 0 ? `⑂ ${proj.forks}` : ''}
                  </div>
                )}
                <div>
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: 'var(--color-terracotta)',
                      textDecoration: 'none',
                      fontSize: '0.72rem',
                      display: 'inline-block',
                      marginTop: '0.35rem',
                      borderBottom: '1px solid var(--color-terracotta)',
                    }}
                  >
                    VIEW REPOSITORY
                  </a>
                </div>
                {proj.homepageUrl && (
                  <div>
                    <a
                      href={proj.homepageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: 'var(--color-ink-secondary)',
                        textDecoration: 'none',
                        fontSize: '0.7rem',
                        display: 'inline-block',
                        marginTop: '0.25rem',
                        borderBottom: '1px solid var(--color-border)',
                      }}
                    >
                      LIVE SITE ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
