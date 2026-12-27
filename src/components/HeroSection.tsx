import React from 'react';
import { InterestAtlas } from './InterestAtlas';

interface HeroSectionProps {
  onNavigate: (section: string) => void;
  onSelectKnowledgeField?: (fieldId: 'security' | 'ai' | 'philosophy' | 'making') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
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
