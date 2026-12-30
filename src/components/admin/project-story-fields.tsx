'use client';

import { StoryImagesField } from '@/components/admin/story-images-field';
import { maxFeatureImages, type ProjectStory } from '@/lib/project-story';

const inputClass =
  'w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition';

const FACTS = [
  { key: 'role', label: 'My Role', placeholder: 'Backend Developer (AI Engineer)' },
  { key: 'team', label: 'Team', placeholder: '3-person engineering team' },
  { key: 'year', label: 'Year', placeholder: '2026' },
] as const;

const RESEARCH = [
  { key: 'researchTitle', label: 'Paper or Thesis Title', placeholder: 'The full official title', max: 300 },
  { key: 'researchContext', label: 'Context', placeholder: 'Undergraduate Thesis · Universitas Hasanuddin · 2026', max: 150 },
  { key: 'researchQuestion', label: 'Research Question', placeholder: 'What did you want to find out?', max: 300 },
  { key: 'researchScope', label: 'Scope', placeholder: 'The data, models, and measures the study was limited to, one point per line', max: 400 },
  { key: 'researchMethod', label: 'Method', placeholder: 'How the study was done and measured, one point per line', max: 400 },
  { key: 'researchFinding', label: 'Findings', placeholder: 'The answers, with numbers when you have them, one point per line', max: 400 },
] as const;

const isPoints = (key: string) => key === 'researchScope' || key === 'researchMethod' || key === 'researchFinding';

/** The project story, in the order it appears on the page. Everything is optional. */
export function ProjectStoryFields({
  story,
  onChange,
}: {
  story: ProjectStory;
  onChange: (changes: Partial<ProjectStory>) => void;
}) {
  const text = (key: 'problem' | 'solution', label: string, hint: string) => (
    <label className="block">
      <span className="block text-brand-dark font-semibold">{label}</span>
      <span className="block text-brand-muted font-sans mb-1">{hint}</span>
      <textarea rows={4} maxLength={1500} value={story[key]} onChange={(e) => onChange({ [key]: e.target.value })} className={inputClass} />
    </label>
  );

  const list = (key: 'impact' | 'learned', label: string, hint: string) => (
    <label className="block">
      <span className="block text-brand-dark font-semibold">{label}</span>
      <span className="block text-brand-muted font-sans mb-1">{hint}</span>
      <textarea rows={4} value={story[key].join('\n')} onChange={(e) => onChange({ [key]: e.target.value.split('\n') })} className={inputClass} />
    </label>
  );

  return (
    <fieldset className="space-y-4 pt-4 border-t border-border">
      <legend className="sr-only">Project story</legend>
      <p className="text-sm font-display font-bold text-brand-dark">
        Story
        <span className="block text-xs font-sans font-normal text-brand-muted">
          For every reader, so use everyday words. Empty parts are hidden on the page.
        </span>
      </p>

      <div className="grid sm:grid-cols-3 gap-3">
        {FACTS.map(({ key, label, placeholder }) => (
          <label key={key} className="block">
            <span className="block text-brand-dark font-semibold mb-1">{label}</span>
            <input type="text" maxLength={key === 'year' ? 20 : 100} placeholder={placeholder} value={story[key]} onChange={(e) => onChange({ [key]: e.target.value })} className={inputClass} />
          </label>
        ))}
      </div>

      {text('problem', 'The Problem', 'What was hard before this existed, and for whom? For research: why the study was needed, shown as "Why This Research".')}
      {text('solution', 'What I Built', 'What does it do for the people who use it? One point per line.')}
      <label className="flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={story.isMobileApp}
          onChange={(e) => onChange({ isMobileApp: e.target.checked })}
          className="mt-0.5 w-4 h-4 accent-brand-dark"
        />
        <span>
          <span className="block text-brand-dark font-semibold">Mobile app: show screenshots in a row</span>
          <span className="block text-brand-muted font-sans">
            The images go below the text and can be swiped, like an app store page. Allows {maxFeatureImages({ isMobileApp: true })} feature images instead of {maxFeatureImages({})}.
          </span>
        </span>
      </label>
      <StoryImagesField
        label="Main Screen"
        hint="The most important screen. Landscape images at least 1600 px wide, portrait at least 1000 px."
        max={1}
        images={story.mainScreen}
        onChange={(mainScreen) => onChange({ mainScreen })}
      />
      <StoryImagesField
        label="Key Features"
        hint={
          story.isMobileApp
            ? 'One screen per image, not a collage. Every image is shown whole, in this order.'
            : 'One screen per image, not a collage. Landscape images are shown in pairs as cropped thumbnails, and one without a pair is shown whole. Portrait images are always shown whole.'
        }
        isCropped={!story.isMobileApp}
        max={maxFeatureImages(story)}
        images={story.features}
        onChange={(features) => onChange({ features })}
      />
      {list('impact', 'Impact (one per line)', 'What changed because of it? Use numbers when you have them. Hidden for research projects, which show their findings instead.')}
      <StoryImagesField
        label="Result"
        hint="A chart, table, or report that shows it worked."
        max={1}
        images={story.result}
        onChange={(result) => onChange({ result })}
      />
      {list('learned', 'What I Learned (one per line)', 'Shown at the end of the page.')}

      <p className="pt-4 border-t border-border text-sm font-display font-bold text-brand-dark">
        Research
        <span className="block text-xs font-sans font-normal text-brand-muted">
          Only for research projects. Fill in the title to list this project under Research, below Education.
        </span>
      </p>
      {RESEARCH.map(({ key, label, placeholder, max }) => (
        <label key={key} className="block">
          <span className="block text-brand-dark font-semibold mb-1">{label}</span>
          {/* Only the scope, the method, and the findings are shown as points, so only there a line break means something */}
          <textarea
            rows={isPoints(key) ? 4 : 2}
            maxLength={max}
            placeholder={placeholder}
            value={story[key]}
            onChange={(e) => onChange({ [key]: isPoints(key) ? e.target.value : e.target.value.replace(/\s*\n\s*/g, ' ') })}
            className={inputClass}
          />
        </label>
      ))}
    </fieldset>
  );
}
