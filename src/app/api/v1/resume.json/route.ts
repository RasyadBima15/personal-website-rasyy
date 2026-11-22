import { NextResponse } from 'next/server';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

export const revalidate = 3600; // 1 hour ISR

export async function GET() {
  try {
    const [
      skills,
      experiences,
      projectsList,
      educationList,
      certificationsList,
      awardsList,
      languagesList,
      organizationsList,
    ] = await Promise.all([
      db.select().from(schema.nicheSkills).where(eq(schema.nicheSkills.isPublished, true)).orderBy(asc(schema.nicheSkills.displayOrder)),
      db.select().from(schema.workExperiences).where(eq(schema.workExperiences.isPublished, true)).orderBy(asc(schema.workExperiences.displayOrder)),
      db.select().from(schema.projects).where(eq(schema.projects.isPublished, true)).orderBy(asc(schema.projects.displayOrder)),
      db.select().from(schema.education).where(eq(schema.education.isPublished, true)).orderBy(asc(schema.education.displayOrder)),
      db.select().from(schema.certifications).where(eq(schema.certifications.isPublished, true)).orderBy(asc(schema.certifications.displayOrder)),
      db.select().from(schema.honorsAwards).where(eq(schema.honorsAwards.isPublished, true)).orderBy(asc(schema.honorsAwards.displayOrder)),
      db.select().from(schema.languages).where(eq(schema.languages.isPublished, true)).orderBy(asc(schema.languages.displayOrder)),
      db.select().from(schema.organizations).where(eq(schema.organizations.isPublished, true)).orderBy(asc(schema.organizations.displayOrder)),
    ]);

    const resumeJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Rasyad Bimasatya',
      jobTitle: 'Backend & Artificial Intelligence (AI) Engineer',
      email: 'rasyadbimasatya04@gmail.com',
      telephone: '+628871293167',
      nationality: 'Indonesian',
      alumniOf: educationList.map((e) => ({
        '@type': 'EducationalOrganization',
        name: e.institution,
        degree: e.degree,
        fieldOfStudy: e.fieldOfStudy,
        startDate: e.startDate,
        endDate: e.endDate,
      })),
      worksFor: experiences.map((exp) => ({
        '@type': 'Organization',
        name: exp.company,
        roleName: exp.role,
        startDate: exp.startDate,
        endDate: exp.endDate,
      })),
      knowsAbout: skills.map((s) => s.name),
      hasCredential: certificationsList.map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        name: c.name,
        issuer: c.issuer,
        validFrom: c.issueDate,
        validUntil: c.expiryDate,
        credentialCategory: 'certificate',
      })),
      award: awardsList.map((a) => `${a.title} by ${a.issuer} (${a.dateAwarded})`),
      knowsLanguage: languagesList.map((l) => `${l.language} (${l.proficiency})`),
      organizations: organizationsList.map((o) => ({
        organization: o.organization,
        role: o.role,
        startDate: o.startDate,
        endDate: o.endDate,
      })),
      makesOffer: projectsList.map((p) => ({
        '@type': 'Offer',
        name: p.title,
        description: p.tagline,
        url: p.repoUrl || p.demoUrl,
      })),
    };

    return NextResponse.json(resumeJsonLd, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        'X-Edge-Cache': 'HIT',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Database service temporarily offline' },
      { status: 503 }
    );
  }
}
