import { db } from '@/db';
import { sortNewestFirst } from '@/lib/newest-first';
import * as schema from '@/db/schema';
import { eq, asc, getTableColumns } from 'drizzle-orm';
import { ImageGallery } from '@/components/public/image-gallery';
import { Hero } from '@/components/public/hero';
import { getContact, getExpertise, getStats } from '@/lib/content';
import { readStory } from '@/lib/project-story';
import { selectProjects } from '@/lib/projects';
import { RevealOnScroll } from '@/components/public/reveal-on-scroll';
import { ScrollToHash } from '@/components/loading-scroll';
import { SemanticSearch } from '@/components/public/semantic-search';
import { ResearchList } from '@/components/public/research-list';
import { SkillFilter } from '@/components/public/skill-filter';
import { GraduationCap, Trophy, Globe, Users, ArrowUpRight } from 'lucide-react';

// Full class names so Tailwind can find them
const STAT_COLUMNS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
};

export const revalidate = 3600; // 1-hour ISR cache

// Falls back to the columns without images, so the page keeps working before `db:push` has run
async function getPublishedWithImages<T extends typeof schema.honorsAwards | typeof schema.organizations | typeof schema.workExperiences>(table: T) {
  const source = table as unknown as typeof schema.honorsAwards;
  const query = (columns: ReturnType<typeof getTableColumns<typeof schema.honorsAwards>>) =>
    db.select(columns).from(source).where(eq(source.isPublished, true)).orderBy(asc(source.displayOrder));
  const all = getTableColumns(source);
  try {
    return (await query(all)) as unknown as T['$inferSelect'][];
  } catch {
    const { imageUrls, ...rest } = all;
    const rows = await query(rest as typeof all);
    return rows.map((row) => ({ ...row, imageUrls: [] as string[] })) as unknown as T['$inferSelect'][];
  }
}

export default async function HomePage() {
  let skills: (typeof schema.nicheSkills.$inferSelect)[] = [];
  let projectsRaw: (typeof schema.projects.$inferSelect)[] = [];
  let experiencesRaw: (typeof schema.workExperiences.$inferSelect)[] = [];
  let certificationsRaw: (typeof schema.certifications.$inferSelect)[] = [];
  let educationList: (typeof schema.education.$inferSelect)[] = [];
  let awardsList: (typeof schema.honorsAwards.$inferSelect)[] = [];
  let languagesList: (typeof schema.languages.$inferSelect)[] = [];
  let organizationsList: (typeof schema.organizations.$inferSelect)[] = [];
  let projSkillsJunction: (typeof schema.projectSkills.$inferSelect)[] = [];
  let expSkillsJunction: (typeof schema.experienceSkills.$inferSelect)[] = [];
  let certSkillsJunction: (typeof schema.certificationSkills.$inferSelect)[] = [];
  let settings: typeof schema.siteSettings.$inferSelect | undefined;

  try {
    const [
      skillsData,
      projectsData,
      experiencesData,
      certificationsData,
      educationData,
      awardsData,
      languagesData,
      organizationsData,
      projSkillsData,
      expSkillsData,
      certSkillsData,
      settingsData,
    ] = await Promise.all([
      db.select().from(schema.nicheSkills).where(eq(schema.nicheSkills.isPublished, true)).orderBy(asc(schema.nicheSkills.displayOrder)),
      selectProjects(eq(schema.projects.isPublished, true)),
      getPublishedWithImages(schema.workExperiences),
      db.select().from(schema.certifications).where(eq(schema.certifications.isPublished, true)).orderBy(asc(schema.certifications.displayOrder)),
      db.select().from(schema.education).where(eq(schema.education.isPublished, true)).orderBy(asc(schema.education.displayOrder)),
      getPublishedWithImages(schema.honorsAwards),
      db.select().from(schema.languages).where(eq(schema.languages.isPublished, true)).orderBy(asc(schema.languages.displayOrder)),
      getPublishedWithImages(schema.organizations),
      db.select().from(schema.projectSkills),
      db.select().from(schema.experienceSkills),
      db.select().from(schema.certificationSkills),
      db.select().from(schema.siteSettings).where(eq(schema.siteSettings.id, 'default')).limit(1),
    ]);

    skills = skillsData;
    projectsRaw = projectsData;
    experiencesRaw = experiencesData;
    certificationsRaw = certificationsData;
    educationList = educationData;
    awardsList = sortNewestFirst(awardsData);
    languagesList = languagesData;
    organizationsList = sortNewestFirst(organizationsData);
    projSkillsJunction = projSkillsData;
    expSkillsJunction = expSkillsData;
    certSkillsJunction = certSkillsData;
    settings = settingsData[0];
  } catch (err) {
    console.warn('Database query during page build/render failed (offline fallback):', err);
  }

  // Map Many-to-Many Relational Bindings
  const projects = projectsRaw.map(({ story, ...p }) => ({
    ...p,
    // Without a cover, the card shows the main screen
    architectureImageUrl: p.architectureImageUrl ?? readStory(story).mainScreen[0]?.url ?? null,
    skillIds: projSkillsJunction.filter((j) => j.projectId === p.id).map((j) => j.skillId),
  }));

  const research = projectsRaw
    .map((p) => ({ ...readStory(p.story), slug: p.slug }))
    .filter((item) => item.researchTitle);

  const experiences = sortNewestFirst(experiencesRaw).map((e) => ({
    ...e,
    skillIds: expSkillsJunction.filter((j) => j.experienceId === e.id).map((j) => j.skillId),
  }));

  const certifications = sortNewestFirst(certificationsRaw).map((c) => ({
    ...c,
    skillIds: certSkillsJunction.filter((j) => j.certificationId === c.id).map((j) => j.skillId),
  }));

  const expertise = await getExpertise();
  const stats = await getStats();
  const { email } = await getContact();

  return (
    <div className="space-y-12 pb-12">
      {/* Scroll first, so sections above the chosen one are not hidden */}
      <ScrollToHash />
      <RevealOnScroll />
      {/* 1. Hero Section (Warm Editorial Layout) */}
      <Hero
        profileImageUrl={settings?.profileImageUrl}
        fullName={settings?.fullName || 'Rasyad Bimasatya'}
        headline={settings?.headline || 'Backend & AI Engineer'}
        subheadline={settings?.subheadline}
        availabilityStatus={settings?.availabilityStatus}
        resumeUrl={settings?.resumeUrl}
        githubUrl={settings?.githubUrl}
        linkedinUrl={settings?.linkedinUrl}
        email={email}
      />

      {/* 2. Key Metrics & Impact Banner (edited in /admin/statistics) */}
      {stats.cards.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 sm:px-8">
          <div data-reveal className={`bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm grid gap-x-4 gap-y-6 sm:gap-8 ${STAT_COLUMNS[stats.cards.length]}`}>
            {stats.cards.map((stat, index) => (
              <div key={index} className="min-w-0 break-words">
                <div className="text-3xl sm:text-5xl font-display font-extrabold text-brand-dark">{stat.value}</div>
                <p className="text-xs font-mono text-warm-orange uppercase tracking-wider mt-1 font-semibold">{stat.label}</p>
                {stat.description && <p className="text-xs text-brand-muted mt-0.5">{stat.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Core Competencies + Featured Projects + Experience + Certifications */}
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <SkillFilter
          expertise={expertise}
          skills={skills}
          projects={projects}
          experiences={experiences}
          certifications={certifications}
        />
      </div>

      {/* 4. Education & Honors */}
      <section id="education" className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="space-y-12">
          {/* Education */}
          <div className="space-y-6">
            <div className="pb-3 border-b border-border flex items-center justify-between">
              <div data-reveal>
                <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Background</span>
                <h3 className="text-2xl font-display font-bold text-brand-dark uppercase">Education</h3>
              </div>
              <GraduationCap className="w-5 h-5 text-brand-muted" />
            </div>

            <div className="space-y-4">
              {educationList.map((edu) => (
                <div key={edu.id} data-reveal className="bg-white rounded-3xl border border-border p-6 shadow-sm space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-bold text-brand-dark">{edu.institution}</h4>
                    {edu.gpa && (
                      <span className="px-3 py-1 rounded-full bg-warm-apricot/80 border border-warm-amber/30 text-amber-900 font-mono text-xs font-bold shrink-0">
                        GPA {edu.gpa}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-warm-orange font-semibold">{edu.degree} — {edu.fieldOfStudy}</p>
                  <p className="text-xs text-brand-muted font-mono">{edu.startDate} — {edu.endDate || 'Present'}</p>
                  {edu.activities && (
                    <p className="text-xs text-brand-muted leading-relaxed pt-1">{edu.activities}</p>
                  )}
                </div>
              ))}
            </div>

            <ResearchList items={research} />
          </div>

          {/* Honors & Awards */}
          <section id="honors" className="space-y-6">
            <div className="pb-3 border-b border-border flex items-center justify-between">
              <div data-reveal>
                <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Recognition</span>
                <h3 className="text-2xl font-display font-bold text-brand-dark uppercase">Honors & Awards</h3>
              </div>
              <Trophy className="w-5 h-5 text-brand-muted" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {awardsList.map((award) => (
                <div key={award.id} data-reveal className="bg-white rounded-3xl border border-border p-6 shadow-sm space-y-2 flex flex-col">
                  <h4 className="text-base font-bold text-brand-dark">{award.title}</h4>
                  <p className="text-xs font-mono text-warm-orange font-semibold">{award.issuer} • {award.dateAwarded}</p>
                  {award.description && (
                    <p className="text-xs text-brand-muted leading-relaxed">{award.description}</p>
                  )}
                  {/* Pushed down, so the images of a row line up whatever the length of the text */}
                  <div className="!mt-auto">
                    <ImageGallery variant="large" images={award.imageUrls} alt={award.title} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* 5. Languages & Volunteering */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Languages */}
          <div className="space-y-6">
            <div className="pb-3 border-b border-border flex items-center justify-between">
              <div data-reveal>
                <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Communication</span>
                <h3 className="text-2xl font-display font-bold text-brand-dark uppercase">Languages</h3>
              </div>
              <Globe className="w-5 h-5 text-brand-muted" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {languagesList.map((lang) => (
                <div key={lang.id} data-reveal className="bg-white rounded-2xl border border-border p-5 text-center shadow-sm">
                  <p className="text-sm font-bold text-brand-dark">{lang.language}</p>
                  <p className="text-xs text-brand-muted mt-1">{lang.proficiency}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Organizations */}
          <div className="space-y-6">
            <div className="pb-3 border-b border-border flex items-center justify-between">
              <div data-reveal>
                <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Community</span>
                <h3 className="text-2xl font-display font-bold text-brand-dark uppercase">Organizations</h3>
              </div>
              <Users className="w-5 h-5 text-brand-muted" />
            </div>

            <div className="space-y-4">
              {organizationsList.map((org) => (
                <div key={org.id} data-reveal className="bg-white rounded-2xl border border-border p-5 shadow-sm space-y-1">
                  <h4 className="text-sm font-bold text-brand-dark">{org.role}</h4>
                  <p className="text-xs font-mono text-warm-orange">{org.organization} ({org.startDate} — {org.endDate || 'Present'})</p>
                  {org.description && (
                    <p className="text-xs text-brand-muted leading-relaxed pt-1">{org.description}</p>
                  )}
                  <ImageGallery variant="strip" images={org.imageUrls} alt={org.organization} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. AI Matcher (Command Bar / Search Section) */}
      {settings?.aiMatcherEnabled && (
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <SemanticSearch
            projects={projects.map((p) => ({
              id: p.id,
              title: p.title,
              slug: p.slug,
              tagline: p.tagline,
              embedding: p.embedding,
            }))}
          />
        </div>
      )}

    </div>
  );
}
