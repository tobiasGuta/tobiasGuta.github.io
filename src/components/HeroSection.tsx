import React from 'react';
import { InterestAtlas } from './InterestAtlas';

interface HeroSectionProps {
  onNavigate: (section: string) => void;
  onExploreClick: () => void;
  onSelectKnowledgeField?: (fieldId: 'security' | 'ai' | 'philosophy' | 'making') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onExploreClick,
  onSelectKnowledgeField,
}) => {
  return (
    <section className="atlas-hero-section" aria-label="Hero Introduction">
      <div className="hero-text-block">
        <div className="kicker-label">
          INDEPENDENT RESEARCHER / NYC
        </div>

        <h1 className="hero-headline editorial-title">
          In pursuit of<br />
          <span className="editorial-italic">how things work.</span>
        </h1>

        <p className="hero-intro-text">
          I'm Tobias. I break things to understand how they work, build tools to understand what's possible, and follow ideas wherever they lead.
        </p>

        <button
          type="button"
          className="hero-action-link"
          onClick={onExploreClick}
          aria-label="Explore my world and work"
          style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--color-ink)' }}
        >
          EXPLORE MY WORLD ↗
        </button>
      </div>

      <InterestAtlas
        onSelectField={(fieldId) => {
          if (onSelectKnowledgeField) {
            onSelectKnowledgeField(fieldId);
          } else if (fieldId === 'security' || fieldId === 'making' || fieldId === 'ai') {
            onNavigate('work');
          } else if (fieldId === 'philosophy') {
            onNavigate('polymath');
          }
        }}
      />
    </section>
  );
};
