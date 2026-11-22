export interface EntityConfig {
  slug: string;
  tableName: string;
  singular: string;
  plural: string;
  description: string;
  iconName: string;
}

export const ENTITY_CONFIGS: Record<string, EntityConfig> = {
  projects: {
    slug: 'projects',
    tableName: 'projects',
    singular: 'Project',
    plural: 'Projects',
    description: 'Technical case studies, architecture diagrams, and repositories.',
    iconName: 'FolderGit2',
  },
  experiences: {
    slug: 'experiences',
    tableName: 'work_experiences',
    singular: 'Work Experience',
    plural: 'Work Experiences',
    description: 'Engineering roles, responsibilities, and production impact.',
    iconName: 'Briefcase',
  },
  skills: {
    slug: 'skills',
    tableName: 'niche_skills',
    singular: 'Niche Skill',
    plural: 'Niche Skills',
    description: 'Specialized technologies, frameworks, and vector representations.',
    iconName: 'Cpu',
  },
  certifications: {
    slug: 'certifications',
    tableName: 'certifications',
    singular: 'Certification',
    plural: 'Certifications',
    description: 'Professional licenses, credentials, and course completions.',
    iconName: 'Award',
  },
  education: {
    slug: 'education',
    tableName: 'education',
    singular: 'Education Record',
    plural: 'Education',
    description: 'Academic degrees, GPA, and institutional milestones.',
    iconName: 'GraduationCap',
  },
  awards: {
    slug: 'awards',
    tableName: 'honors_awards',
    singular: 'Honor & Award',
    plural: 'Honors & Awards',
    description: 'Competitions, academic distinctions, and recognitions.',
    iconName: 'Trophy',
  },
  languages: {
    slug: 'languages',
    tableName: 'languages',
    singular: 'Language',
    plural: 'Languages',
    description: 'Spoken languages and standardized proficiency levels.',
    iconName: 'Languages',
  },
  organizations: {
    slug: 'organizations',
    tableName: 'organizations',
    singular: 'Organization / Volunteer',
    plural: 'Organizations & Volunteering',
    description: 'Leadership, teaching assistantships, and community initiatives.',
    iconName: 'Users',
  },
};
