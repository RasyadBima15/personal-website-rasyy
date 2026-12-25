'use server';

import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { authenticatedAction } from '@/lib/auth';
import {
  projectSchema,
  workExperienceSchema,
  nicheSkillSchema,
  certificationSchema,
  educationSchema,
  honorsAwardSchema,
  languageSchema,
  organizationSchema,
} from '@/lib/validations';
import { generateDeterministicEmbedding } from '@/lib/embeddings';
import { projectImageUrls } from '@/lib/project-story';
import { deleteR2Asset } from '@/lib/r2';

// -----------------------------------------------------------------------------
// 1. Projects Actions
// -----------------------------------------------------------------------------
export async function saveProjectAction(data: unknown) {
  return authenticatedAction(projectSchema, data as any, async (val) => {
    const embedding = generateDeterministicEmbedding(`${val.title} ${val.tagline} ${val.deepDiveMarkdown}`);

    let projectId = val.id;

    if (val.id) {
      // Delete the images that were replaced or removed from this project
      const [existing] = await db
        .select({ architectureImageUrl: schema.projects.architectureImageUrl, story: schema.projects.story })
        .from(schema.projects)
        .where(eq(schema.projects.id, val.id))
        .limit(1);

      if (existing) {
        const kept = projectImageUrls({
          // A field that was not sent stays as it is
          architectureImageUrl: val.architectureImageUrl === undefined ? existing.architectureImageUrl : val.architectureImageUrl,
          story: val.story ?? existing.story,
        });
        for (const url of projectImageUrls(existing)) {
          if (!kept.includes(url)) await deleteR2Asset(url);
        }
      }

      // Update
      const [updated] = await db
        .update(schema.projects)
        .set({
          title: val.title,
          slug: val.slug,
          tagline: val.tagline,
          deepDiveMarkdown: val.deepDiveMarkdown,
          architectureImageUrl: val.architectureImageUrl,
          story: val.story,
          repoUrl: val.repoUrl,
          demoUrl: val.demoUrl,
          embedding,
          isFeatured: val.isFeatured,
          isPublished: val.isPublished,
          completionDate: val.completionDate,
          displayOrder: val.displayOrder,
          updatedAt: new Date(),
        })
        .where(eq(schema.projects.id, val.id))
        .returning();
      projectId = updated.id;
    } else {
      // Insert
      const [inserted] = await db
        .insert(schema.projects)
        .values({
          title: val.title,
          slug: val.slug,
          tagline: val.tagline,
          deepDiveMarkdown: val.deepDiveMarkdown,
          architectureImageUrl: val.architectureImageUrl,
          story: val.story,
          repoUrl: val.repoUrl,
          demoUrl: val.demoUrl,
          embedding,
          isFeatured: val.isFeatured,
          isPublished: val.isPublished,
          completionDate: val.completionDate,
          displayOrder: val.displayOrder,
        })
        .returning();
      projectId = inserted.id;
    }

    // Synchronize Skills Junction
    await db.delete(schema.projectSkills).where(eq(schema.projectSkills.projectId, projectId!));
    if (val.skillIds && val.skillIds.length > 0) {
      for (const skillId of val.skillIds) {
        await db.insert(schema.projectSkills).values({
          projectId: projectId!,
          skillId,
        }).onConflictDoNothing();
      }
    }

    // Synchronize Experience Junction
    await db.delete(schema.projectExperiences).where(eq(schema.projectExperiences.projectId, projectId!));
    if (val.experienceId) {
      await db.insert(schema.projectExperiences).values({
        projectId: projectId!,
        experienceId: val.experienceId,
      }).onConflictDoNothing();
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath(`/projects/${val.slug}`);
    revalidatePath('/admin/projects');

    return { success: true, id: projectId };
  });
}

export async function deleteProjectAction(id: string) {
  return authenticatedAction(projectSchema.pick({ id: true }), { id }, async (val) => {
    const [existing] = await db
      .select({ architectureImageUrl: schema.projects.architectureImageUrl, story: schema.projects.story })
      .from(schema.projects)
      .where(eq(schema.projects.id, val.id!))
      .limit(1);
    for (const url of existing ? projectImageUrls(existing) : []) await deleteR2Asset(url);

    await db.delete(schema.projects).where(eq(schema.projects.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/projects');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 2. Work Experiences Actions
// -----------------------------------------------------------------------------
export async function saveExperienceAction(data: unknown) {
  return authenticatedAction(workExperienceSchema, data as any, async (val) => {
    let expId = val.id;

    if (val.id) {
      // Delete the images that were removed from this experience
      const [existing] = await db
        .select({ imageUrls: schema.workExperiences.imageUrls })
        .from(schema.workExperiences)
        .where(eq(schema.workExperiences.id, val.id))
        .limit(1);
      for (const url of existing?.imageUrls ?? []) {
        if (!val.imageUrls.includes(url)) await deleteR2Asset(url);
      }

      const [updated] = await db
        .update(schema.workExperiences)
        .set({
          company: val.company,
          role: val.role,
          employmentType: val.employmentType,
          location: val.location,
          startDate: val.startDate,
          endDate: val.endDate,
          isCurrent: val.isCurrent,
          description: val.description,
          highlights: val.highlights,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.workExperiences.id, val.id))
        .returning();
      expId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.workExperiences)
        .values({
          company: val.company,
          role: val.role,
          employmentType: val.employmentType,
          location: val.location,
          startDate: val.startDate,
          endDate: val.endDate,
          isCurrent: val.isCurrent,
          description: val.description,
          highlights: val.highlights,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      expId = inserted.id;
    }

    // Synchronize Skills Junction
    await db.delete(schema.experienceSkills).where(eq(schema.experienceSkills.experienceId, expId!));
    if (val.skillIds && val.skillIds.length > 0) {
      for (const skillId of val.skillIds) {
        await db.insert(schema.experienceSkills).values({
          experienceId: expId!,
          skillId,
        }).onConflictDoNothing();
      }
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/experiences');

    return { success: true, id: expId };
  });
}

export async function deleteExperienceAction(id: string) {
  return authenticatedAction(workExperienceSchema.pick({ id: true }), { id }, async (val) => {
    const [existing] = await db
      .select({ imageUrls: schema.workExperiences.imageUrls })
      .from(schema.workExperiences)
      .where(eq(schema.workExperiences.id, val.id!))
      .limit(1);
    for (const url of existing?.imageUrls ?? []) await deleteR2Asset(url);

    await db.delete(schema.workExperiences).where(eq(schema.workExperiences.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/experiences');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 3. Niche Skills Actions
// -----------------------------------------------------------------------------
export async function saveSkillAction(data: unknown) {
  return authenticatedAction(nicheSkillSchema, data as any, async (val) => {
    const embedding = generateDeterministicEmbedding(`${val.name} ${val.category}`);

    let skillId = val.id;
    if (val.id) {
      const [updated] = await db
        .update(schema.nicheSkills)
        .set({
          name: val.name,
          slug: val.slug,
          category: val.category,
          proficiencyLevel: val.proficiencyLevel,
          displayOrder: val.displayOrder,
          embedding,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.nicheSkills.id, val.id))
        .returning();
      skillId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.nicheSkills)
        .values({
          name: val.name,
          slug: val.slug,
          category: val.category,
          proficiencyLevel: val.proficiencyLevel,
          displayOrder: val.displayOrder,
          embedding,
          isPublished: val.isPublished,
        })
        .returning();
      skillId = inserted.id;
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/skills');

    return { success: true, id: skillId };
  });
}

export async function deleteSkillAction(id: string) {
  return authenticatedAction(nicheSkillSchema.pick({ id: true }), { id }, async (val) => {
    await db.delete(schema.nicheSkills).where(eq(schema.nicheSkills.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/skills');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 4. Certifications Actions
// -----------------------------------------------------------------------------
export async function saveCertificationAction(data: unknown) {
  return authenticatedAction(certificationSchema, data as any, async (val) => {
    let certId = val.id;
    if (val.id) {
      // If replacing image, delete old image from Cloudflare R2
      const [existing] = await db
        .select({ certificateImageUrl: schema.certifications.certificateImageUrl })
        .from(schema.certifications)
        .where(eq(schema.certifications.id, val.id))
        .limit(1);

      if (
        existing?.certificateImageUrl &&
        val.certificateImageUrl !== undefined &&
        existing.certificateImageUrl !== val.certificateImageUrl
      ) {
        await deleteR2Asset(existing.certificateImageUrl);
      }

      const [updated] = await db
        .update(schema.certifications)
        .set({
          name: val.name,
          issuer: val.issuer,
          issueDate: val.issueDate,
          expiryDate: val.expiryDate,
          credentialId: val.credentialId,
          credentialUrl: val.credentialUrl,
          certificateImageUrl: val.certificateImageUrl,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.certifications.id, val.id))
        .returning();
      certId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.certifications)
        .values({
          name: val.name,
          issuer: val.issuer,
          issueDate: val.issueDate,
          expiryDate: val.expiryDate,
          credentialId: val.credentialId,
          credentialUrl: val.credentialUrl,
          certificateImageUrl: val.certificateImageUrl,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      certId = inserted.id;
    }

    await db.delete(schema.certificationSkills).where(eq(schema.certificationSkills.certificationId, certId!));
    if (val.skillIds && val.skillIds.length > 0) {
      for (const skillId of val.skillIds) {
        await db.insert(schema.certificationSkills).values({
          certificationId: certId!,
          skillId,
        }).onConflictDoNothing();
      }
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/certifications');

    return { success: true, id: certId };
  });
}

export async function deleteCertificationAction(id: string) {
  return authenticatedAction(certificationSchema.pick({ id: true }), { id }, async (val) => {
    // Delete attached image from Cloudflare R2 if present
    const [existing] = await db
      .select({ certificateImageUrl: schema.certifications.certificateImageUrl })
      .from(schema.certifications)
      .where(eq(schema.certifications.id, val.id!))
      .limit(1);

    if (existing?.certificateImageUrl) {
      await deleteR2Asset(existing.certificateImageUrl);
    }

    await db.delete(schema.certifications).where(eq(schema.certifications.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/certifications');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 5. Education Actions
// -----------------------------------------------------------------------------
export async function saveEducationAction(data: unknown) {
  return authenticatedAction(educationSchema, data as any, async (val) => {
    let eduId = val.id;
    if (val.id) {
      const [updated] = await db
        .update(schema.education)
        .set({
          institution: val.institution,
          degree: val.degree,
          fieldOfStudy: val.fieldOfStudy,
          startDate: val.startDate,
          endDate: val.endDate,
          gpa: val.gpa,
          activities: val.activities,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.education.id, val.id))
        .returning();
      eduId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.education)
        .values({
          institution: val.institution,
          degree: val.degree,
          fieldOfStudy: val.fieldOfStudy,
          startDate: val.startDate,
          endDate: val.endDate,
          gpa: val.gpa,
          activities: val.activities,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      eduId = inserted.id;
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/education');

    return { success: true, id: eduId };
  });
}

export async function deleteEducationAction(id: string) {
  return authenticatedAction(educationSchema.pick({ id: true }), { id }, async (val) => {
    await db.delete(schema.education).where(eq(schema.education.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/education');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 6. Honors & Awards Actions
// -----------------------------------------------------------------------------
export async function saveAwardAction(data: unknown) {
  return authenticatedAction(honorsAwardSchema, data as any, async (val) => {
    let awardId = val.id;
    if (val.id) {
      // Delete the images that were removed from this award
      const [existing] = await db
        .select({ imageUrls: schema.honorsAwards.imageUrls })
        .from(schema.honorsAwards)
        .where(eq(schema.honorsAwards.id, val.id))
        .limit(1);
      for (const url of existing?.imageUrls ?? []) {
        if (!val.imageUrls.includes(url)) await deleteR2Asset(url);
      }

      const [updated] = await db
        .update(schema.honorsAwards)
        .set({
          title: val.title,
          issuer: val.issuer,
          dateAwarded: val.dateAwarded,
          description: val.description,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.honorsAwards.id, val.id))
        .returning();
      awardId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.honorsAwards)
        .values({
          title: val.title,
          issuer: val.issuer,
          dateAwarded: val.dateAwarded,
          description: val.description,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      awardId = inserted.id;
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/awards');

    return { success: true, id: awardId };
  });
}

export async function deleteAwardAction(id: string) {
  return authenticatedAction(honorsAwardSchema.pick({ id: true }), { id }, async (val) => {
    const [existing] = await db
      .select({ imageUrls: schema.honorsAwards.imageUrls })
      .from(schema.honorsAwards)
      .where(eq(schema.honorsAwards.id, val.id!))
      .limit(1);
    for (const url of existing?.imageUrls ?? []) await deleteR2Asset(url);

    await db.delete(schema.honorsAwards).where(eq(schema.honorsAwards.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/awards');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 7. Languages Actions
// -----------------------------------------------------------------------------
export async function saveLanguageAction(data: unknown) {
  return authenticatedAction(languageSchema, data as any, async (val) => {
    let langId = val.id;
    if (val.id) {
      const [updated] = await db
        .update(schema.languages)
        .set({
          language: val.language,
          proficiency: val.proficiency,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.languages.id, val.id))
        .returning();
      langId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.languages)
        .values({
          language: val.language,
          proficiency: val.proficiency,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      langId = inserted.id;
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/languages');

    return { success: true, id: langId };
  });
}

export async function deleteLanguageAction(id: string) {
  return authenticatedAction(languageSchema.pick({ id: true }), { id }, async (val) => {
    await db.delete(schema.languages).where(eq(schema.languages.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/languages');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 8. Organizations Actions
// -----------------------------------------------------------------------------
export async function saveOrganizationAction(data: unknown) {
  return authenticatedAction(organizationSchema, data as any, async (val) => {
    let orgId = val.id;
    if (val.id) {
      // Delete the images that were removed from this organization
      const [existing] = await db
        .select({ imageUrls: schema.organizations.imageUrls })
        .from(schema.organizations)
        .where(eq(schema.organizations.id, val.id))
        .limit(1);
      for (const url of existing?.imageUrls ?? []) {
        if (!val.imageUrls.includes(url)) await deleteR2Asset(url);
      }

      const [updated] = await db
        .update(schema.organizations)
        .set({
          organization: val.organization,
          role: val.role,
          startDate: val.startDate,
          endDate: val.endDate,
          description: val.description,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(schema.organizations.id, val.id))
        .returning();
      orgId = updated.id;
    } else {
      const [inserted] = await db
        .insert(schema.organizations)
        .values({
          organization: val.organization,
          role: val.role,
          startDate: val.startDate,
          endDate: val.endDate,
          description: val.description,
          imageUrls: val.imageUrls,
          displayOrder: val.displayOrder,
          isPublished: val.isPublished,
        })
        .returning();
      orgId = inserted.id;
    }

    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/organizations');

    return { success: true, id: orgId };
  });
}

export async function deleteOrganizationAction(id: string) {
  return authenticatedAction(organizationSchema.pick({ id: true }), { id }, async (val) => {
    const [existing] = await db
      .select({ imageUrls: schema.organizations.imageUrls })
      .from(schema.organizations)
      .where(eq(schema.organizations.id, val.id!))
      .limit(1);
    for (const url of existing?.imageUrls ?? []) await deleteR2Asset(url);

    await db.delete(schema.organizations).where(eq(schema.organizations.id, val.id!));
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath('/admin/organizations');
    return { success: true };
  });
}

// -----------------------------------------------------------------------------
// 9. Display Order and Conflict Check
// -----------------------------------------------------------------------------
const ENTITY_TABLES = {
  projects: schema.projects,
  experiences: schema.workExperiences,
  skills: schema.nicheSkills,
  certifications: schema.certifications,
  education: schema.education,
  awards: schema.honorsAwards,
  languages: schema.languages,
  organizations: schema.organizations,
};

const reorderSchema = z.object({
  entity: z.enum(Object.keys(ENTITY_TABLES) as [keyof typeof ENTITY_TABLES]),
  ids: z.array(z.string().uuid()).min(1),
});

export async function reorderEntitiesAction(entity: string, ids: string[]) {
  return authenticatedAction(reorderSchema, { entity, ids } as z.infer<typeof reorderSchema>, async (val) => {
    // Every table here has the same id and display_order columns
    const table = ENTITY_TABLES[val.entity] as typeof schema.projects;
    await Promise.all(
      val.ids.map((id, index) => db.update(table).set({ displayOrder: index + 1 }).where(eq(table.id, id)))
    );
    revalidateTag('portfolio');
    revalidatePath('/');
    revalidatePath(`/admin/${val.entity}`);
    return { success: true };
  });
}

/** False when the entry was saved or deleted elsewhere after a form was opened. */
export async function isEntityCurrentAction(entity: string, id: string, updatedAt: string) {
  const schemaForCheck = z.object({ entity: reorderSchema.shape.entity, id: z.string().uuid(), updatedAt: z.string().datetime() });
  const input = { entity, id, updatedAt } as z.infer<typeof schemaForCheck>;
  return authenticatedAction(schemaForCheck, input, async (val) => {
    // Every table here has the same id and updated_at columns
    const table = ENTITY_TABLES[val.entity] as typeof schema.projects;
    const [row] = await db.select({ updatedAt: table.updatedAt }).from(table).where(eq(table.id, val.id)).limit(1);
    return row?.updatedAt.getTime() === new Date(val.updatedAt).getTime();
  });
}
