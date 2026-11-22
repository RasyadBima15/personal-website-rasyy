import { db } from './index';
import * as schema from './schema';
import { generateDeterministicEmbedding } from '../lib/embeddings';

async function seed() {
  console.log('🌱 Starting database seed for Rasyad Bimasatya...');

  console.log('Cleaning existing records for fresh seed...');
  await db.delete(schema.certificationSkills);
  await db.delete(schema.projectSkills);
  await db.delete(schema.experienceSkills);
  await db.delete(schema.projectExperiences);
  await db.delete(schema.certifications);
  await db.delete(schema.projects);
  await db.delete(schema.workExperiences);
  await db.delete(schema.education);
  await db.delete(schema.honorsAwards);
  await db.delete(schema.languages);
  await db.delete(schema.organizations);
  await db.delete(schema.nicheSkills);

  // 1. Seed Niche Skills
  console.log('Seeding niche skills...');
  const skillsData = [
    // AI & ML
    { name: 'Large Language Models (LLMs)', category: 'AI & Machine Learning', level: 'Expert', order: 1 },
    { name: 'Retrieval-Augmented Generation (RAG)', category: 'AI & Machine Learning', level: 'Expert', order: 2 },
    { name: 'LangChain & LlamaIndex', category: 'AI & Machine Learning', level: 'Expert', order: 3 },
    { name: 'PyTorch & Hugging Face', category: 'AI & Machine Learning', level: 'Proficient', order: 4 },
    { name: 'Model Fine-Tuning (Unsloth, IndoBERT)', category: 'AI & Machine Learning', level: 'Proficient', order: 5 },
    { name: 'Computer Vision & OCR (YOLO, OpenCV)', category: 'AI & Machine Learning', level: 'Proficient', order: 6 },
    { name: 'Agentic Workflows & LangGraph', category: 'AI & Machine Learning', level: 'Proficient', order: 7 },
    { name: 'Scikit-learn (RFM, K-Means, Random Forest)', category: 'AI & Machine Learning', level: 'Proficient', order: 8 },

    // Backend & APIs
    { name: 'FastAPI & Python Backend', category: 'Backend & APIs', level: 'Expert', order: 9 },
    { name: 'Node.js & Next.js API Routes', category: 'Backend & APIs', level: 'Proficient', order: 10 },
    { name: 'Celery & Redis Asynchronous Workers', category: 'Backend & APIs', level: 'Proficient', order: 11 },
    { name: 'PostgreSQL & MySQL Relational Design', category: 'Backend & APIs', level: 'Expert', order: 12 },
    { name: 'RESTful API Architecture & Authentication', category: 'Backend & APIs', level: 'Expert', order: 13 },

    // Data Engineering
    { name: 'n8n Workflow Automation', category: 'Data Engineering', level: 'Expert', order: 14 },
    { name: 'Real-Time Web Scraping Pipelines', category: 'Data Engineering', level: 'Expert', order: 15 },
    { name: 'Pandas & NumPy Data Processing', category: 'Data Engineering', level: 'Proficient', order: 16 },
    { name: 'Business Intelligence (Power BI, Looker Studio)', category: 'Data Engineering', level: 'Proficient', order: 17 },

    // DevOps & Cloud
    { name: 'Docker Containerization', category: 'DevOps & Cloud', level: 'Proficient', order: 18 },
    { name: 'Nginx Reverse Proxy & SSL', category: 'DevOps & Cloud', level: 'Proficient', order: 19 },
    { name: 'Linux VPS Server Deployment', category: 'DevOps & Cloud', level: 'Proficient', order: 20 },
    { name: 'Git Version Control', category: 'DevOps & Cloud', level: 'Expert', order: 21 },
  ];

  const insertedSkills: Record<string, string> = {};
  for (const s of skillsData) {
    const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const embedding = generateDeterministicEmbedding(`${s.name} ${s.category}`);
    const [inserted] = await db.insert(schema.nicheSkills).values({
      name: s.name,
      slug,
      category: s.category,
      proficiencyLevel: s.level,
      displayOrder: s.order,
      embedding,
      isPublished: true,
    }).returning();
    insertedSkills[s.name] = inserted.id;
  }

  // 2. Seed Work Experience
  console.log('Seeding work experiences...');
  const expData = [
    {
      company: 'Jetsmax Studio',
      role: 'AI Engineer',
      employmentType: 'Contract',
      location: 'Makassar, Indonesia',
      startDate: '2026-03-01',
      endDate: '2026-07-01',
      isCurrent: false,
      description: 'Developed "Jetlytics", a comprehensive media monitoring and data analytics platform for the Provincial Government of South Sulawesi.',
      highlights: [
        'Built background web scraping and automated reporting engines running on FastAPI, Celery, and Redis.',
        'Designed and optimized relational MySQL structures to manage complex OPD leadership and trending news topics.',
        'Applied OpenAI LLMs for automated sentiment analysis and Sentence-Transformers to cluster news articles into public topics.',
        'Containerized entire backend architecture with Docker and deployed to production VPS servers configured with Nginx.',
      ],
      skills: ['FastAPI & Python Backend', 'Celery & Redis Asynchronous Workers', 'PostgreSQL & MySQL Relational Design', 'Docker Containerization', 'Large Language Models (LLMs)'],
    },
    {
      company: 'Pertamina Brain and Heart Hospital Makassar',
      role: 'AI Engineer',
      employmentType: 'Contract',
      location: 'Makassar, Indonesia',
      startDate: '2025-09-01',
      endDate: '2025-12-01',
      isCurrent: false,
      description: 'Designed and deployed an interactive GPT LLM-powered incident reporting web application compliant with Ministry of Health Regulation (Permenkes No. 11/2017).',
      highlights: [
        'Implemented GPT LLMs to build interactive voice and text interfaces that transform unstructured narratives into standardized medical incident reports.',
        'Automated incident classification into five clinical risk categories (KTD, KNC, KPC, KTC, Sentinel) with real-time risk grading.',
        'Built secure REST APIs across 10+ Node.js modules and deployed using Docker on VPS infrastructure.',
      ],
      skills: ['Large Language Models (LLMs)', 'Node.js & Next.js API Routes', 'RESTful API Architecture & Authentication', 'Docker Containerization'],
    },
    {
      company: 'Kalla Group',
      role: 'Business Analyst & Intelligent Intern',
      employmentType: 'Internship',
      location: 'Makassar, Indonesia',
      startDate: '2025-08-01',
      endDate: '2025-10-01',
      isCurrent: false,
      description: 'Architected automated AI agents and predictive machine learning models to accelerate operational insights for Kalla Aspal.',
      highlights: [
        'Built automated AI Agents using n8n and Gemini LLM with Tool/Function Calling for live web scraping and Telegram notifications.',
        'Developed customer churn prediction models using RFM Clustering (K-Means) and Random Forest algorithms.',
        'Constructed interactive Power BI dashboards integrated with central enterprise databases.',
      ],
      skills: ['n8n Workflow Automation', 'Large Language Models (LLMs)', 'Scikit-learn (RFM, K-Means, Random Forest)', 'Business Intelligence (Power BI, Looker Studio)'],
    },
    {
      company: 'Diskominfo Makassar',
      role: 'Data Analyst Intern',
      employmentType: 'Internship',
      location: 'Makassar, Indonesia',
      startDate: '2025-03-01',
      endDate: '2025-06-01',
      isCurrent: false,
      description: 'Monitored smart city infrastructure and supported digital public service web application development under the Lorong Wisata program.',
      highlights: [
        'Monitored 40+ CCTV units and constructed real-time monitoring dashboards in Looker Studio across 15 sub-districts.',
        'Synthesized 100+ FGD survey responses to guide feature prioritization for Makassar Super Apps.',
        'Developed responsive UI components for the "Kelurahan Cantik" web app using Next.js and Tailwind CSS.',
      ],
      skills: ['Business Intelligence (Power BI, Looker Studio)', 'Node.js & Next.js API Routes'],
    },
    {
      company: 'GAIA Dental Studio',
      role: 'AI Engineer Intern',
      employmentType: 'Internship',
      location: 'Makassar, Indonesia',
      startDate: '2024-07-01',
      endDate: '2024-08-01',
      isCurrent: false,
      description: 'Annotated clinical dental imagery and engineered computer vision deep learning inference endpoints.',
      highlights: [
        'Annotated 1,200+ dental images using bounding boxes and polygons, raising dataset precision by 25-30%.',
        'Developed REST API endpoints via Flask to serve binary and multi-class Keras deep learning models.',
      ],
      skills: ['Computer Vision & OCR (YOLO, OpenCV)', 'FastAPI & Python Backend'],
    },
  ];

  const insertedExperiences: Record<string, string> = {};
  for (let i = 0; i < expData.length; i++) {
    const e = expData[i];
    const [inserted] = await db.insert(schema.workExperiences).values({
      company: e.company,
      role: e.role,
      employmentType: e.employmentType,
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      isCurrent: e.isCurrent,
      description: e.description,
      highlights: e.highlights,
      displayOrder: i + 1,
      isPublished: true,
    }).returning();
    insertedExperiences[e.company] = inserted.id;

    // Junctions
    for (const skillName of e.skills) {
      const skillId = insertedSkills[skillName];
      if (skillId) {
        await db.insert(schema.experienceSkills).values({
          experienceId: inserted.id,
          skillId,
        }).onConflictDoNothing();
      }
    }
  }

  // 3. Seed Projects
  console.log('Seeding projects...');
  const projectsData = [
    {
      title: 'Multimodal VLM/LLM Semi-Automated Math Grading System',
      slug: 'multimodal-math-grading-pipeline',
      tagline: 'End-to-end evaluation pipeline with YOLO, OCR, dynamic RAG rubrics, and multi-provider VLM abstraction (Qwen2-VL, GPT-4o, Gemini 1.5).',
      deepDiveMarkdown: `### Architectural Deep-Dive\n\nThis research project builds an end-to-end multimodal grading pipeline that evaluates handwritten student math solutions against dynamic grading rubrics with zero human grading fatigue.\n\n#### Pipeline Components:\n1. **Computer Vision Ingestion**: YOLO detects answer regions and student work bounds.\n2. **Math Expression Parsing**: Custom OCR extracts LaTeX expressions from handwritten strokes.\n3. **Dynamic Rubric Retrieval**: LangChain-powered RAG retrieves the corresponding grading criteria and partial-credit guidelines.\n4. **Unified Multi-Provider VLM Abstraction Layer**: Standardizes prompts across Qwen2-VL, GPT-4o, Gemini 1.5, and Claude 3.5.\n5. **Hallucination Mitigation**: Strict Pydantic JSON Schema enforcement guarantees mathematical sub-score aggregation accuracy.`,
      architectureImageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      repoUrl: 'https://github.com/rasyad/multimodal-math-eval',
      demoUrl: null,
      isFeatured: true,
      skills: ['Large Language Models (LLMs)', 'Retrieval-Augmented Generation (RAG)', 'LangChain & LlamaIndex', 'Computer Vision & OCR (YOLO, OpenCV)', 'PyTorch & Hugging Face'],
      companyContext: null,
    },
    {
      title: 'Jetlytics - Provincial Government Media Intelligence Engine',
      slug: 'jetlytics-media-intelligence',
      tagline: 'Scalable media monitoring platform with automated scraping, sentiment analysis, and topic clustering running on FastAPI, Celery, and Redis.',
      deepDiveMarkdown: `### Architectural Deep-Dive\n\nBuilt for the Provincial Government of South Sulawesi to track public sentiment across regional news portals in real time.\n\n#### Engineering Highlights:\n- **Asynchronous Scraping**: Celery workers scheduled via Redis process hundreds of news articles daily.\n- **Topic Clustering**: Sentence-Transformers cluster online news into coherent topical trends without supervised labels.\n- **Production Deployment**: Containerized with Docker and served behind Nginx on a high-availability Linux VPS.`,
      architectureImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      repoUrl: 'https://github.com/rasyad/jetlytics-backend',
      demoUrl: null,
      isFeatured: true,
      skills: ['FastAPI & Python Backend', 'Celery & Redis Asynchronous Workers', 'PostgreSQL & MySQL Relational Design', 'Docker Containerization', 'Large Language Models (LLMs)'],
      companyContext: 'Jetsmax Studio',
    },
    {
      title: 'Zero-Shot GenAI vs. Fine-Tuned IndoBERT Sentiment Analysis',
      slug: 'indobert-vs-genai-sentiment',
      tagline: 'Empirical benchmark analyzing precision, latency, and cost-efficiency between fine-tuned BERT and few-shot Generative AI.',
      deepDiveMarkdown: `### Undergraduate Thesis Project\n\nConducted extensive empirical evaluation comparing zero-shot and few-shot Generative AI against a fine-tuned IndoBERT model on Indonesian e-commerce sentiment datasets.\n\n#### Key Findings:\n- Fine-tuned IndoBERT achieved 84% Accuracy & Macro F1-Score.\n- IndoBERT achieved orders-of-magnitude lower inference latency and zero ongoing token costs compared to commercial LLMs.\n- Deployed as a real-time web application using Streamlit for interactive live inference.`,
      architectureImageUrl: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80',
      repoUrl: 'https://github.com/rasyad/indobert-sentiment-research',
      demoUrl: null,
      isFeatured: true,
      skills: ['Model Fine-Tuning (Unsloth, IndoBERT)', 'PyTorch & Hugging Face', 'Large Language Models (LLMs)'],
      companyContext: null,
    },
    {
      title: 'Clinical Incident Reporting Web Application (Permenkes 11/2017)',
      slug: 'clinical-incident-reporting-app',
      tagline: 'Healthcare safety reporting platform converting nurse voice narratives into structured hospital incident classifications using GPT LLMs.',
      deepDiveMarkdown: `### Healthcare Domain Innovation\n\nDeveloped for Pertamina Brain and Heart Hospital to streamline medical error reporting.\n\n#### Technical Implementation:\n- Voice and narrative inputs are processed by GPT LLMs to structure incident chronologies.\n- Incidents are classified into five clinical categories (KTD, KNC, KPC, KTC, Sentinel) with standardized risk matrices.\n- Backend REST API built across 10+ Node.js modules with encrypted session authentication.`,
      architectureImageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
      repoUrl: 'https://github.com/rasyad/pertamina-incident-app',
      demoUrl: null,
      isFeatured: true,
      skills: ['Large Language Models (LLMs)', 'Node.js & Next.js API Routes', 'RESTful API Architecture & Authentication', 'Docker Containerization'],
      companyContext: 'Pertamina Brain and Heart Hospital Makassar',
    },
  ];

  for (let i = 0; i < projectsData.length; i++) {
    const p = projectsData[i];
    const embedding = generateDeterministicEmbedding(`${p.title} ${p.tagline} ${p.deepDiveMarkdown}`);
    const [insertedProj] = await db.insert(schema.projects).values({
      title: p.title,
      slug: p.slug,
      tagline: p.tagline,
      deepDiveMarkdown: p.deepDiveMarkdown,
      architectureImageUrl: p.architectureImageUrl,
      repoUrl: p.repoUrl,
      demoUrl: p.demoUrl,
      embedding,
      isFeatured: p.isFeatured,
      isPublished: true,
      displayOrder: i + 1,
    }).returning();

    // Link Skills
    for (const skillName of p.skills) {
      const skillId = insertedSkills[skillName];
      if (skillId) {
        await db.insert(schema.projectSkills).values({
          projectId: insertedProj.id,
          skillId,
        }).onConflictDoNothing();
      }
    }

    // Link Experience
    if (p.companyContext && insertedExperiences[p.companyContext]) {
      await db.insert(schema.projectExperiences).values({
        projectId: insertedProj.id,
        experienceId: insertedExperiences[p.companyContext],
      }).onConflictDoNothing();
    }
  }

  // 4. Seed Education
  console.log('Seeding education...');
  await db.insert(schema.education).values({
    institution: 'Universitas Hasanuddin',
    degree: 'Bachelor of Information Systems',
    fieldOfStudy: 'Artificial Intelligence & Machine Learning',
    startDate: '2022-08-01',
    endDate: '2026-02-01',
    gpa: '3.97 / 4.00',
    activities: 'Specialization: Natural Language Processing (NLP), Large Language Models (LLMs), Machine Learning & Deep Learning.',
    displayOrder: 1,
    isPublished: true,
  });

  // 5. Seed Certifications
  console.log('Seeding certifications...');
  const certsData = [
    { name: 'Machine Learning Specialization', issuer: 'DeepLearning.AI & Stanford University', date: '2024-05-15', skills: ['Scikit-learn (RFM, K-Means, Random Forest)', 'PyTorch & Hugging Face'] },
    { name: 'Retrieval Augmented Generation (RAG) with LangChain', issuer: 'DataCamp', date: '2024-08-20', skills: ['Retrieval-Augmented Generation (RAG)', 'LangChain & LlamaIndex'] },
    { name: 'Building Agentic Workflows with LlamaIndex', issuer: 'DataCamp', date: '2024-09-10', skills: ['Agentic Workflows & LangGraph', 'LangChain & LlamaIndex'] },
    { name: 'Back-End Developer Training', issuer: 'IDCamp x KADIN', date: '2023-11-01', skills: ['RESTful API Architecture & Authentication', 'PostgreSQL & MySQL Relational Design'] },
    { name: 'Python Programming', issuer: 'Dicoding', date: '2023-06-15', skills: ['FastAPI & Python Backend'] },
    { name: 'Data Science Basics', issuer: 'Dicoding', date: '2023-07-20', skills: ['Pandas & NumPy Data Processing'] },
    { name: 'Data Visualization Basics', issuer: 'Dicoding', date: '2023-08-05', skills: ['Business Intelligence (Power BI, Looker Studio)'] },
  ];

  for (let i = 0; i < certsData.length; i++) {
    const c = certsData[i];
    const [insertedCert] = await db.insert(schema.certifications).values({
      name: c.name,
      issuer: c.issuer,
      issueDate: c.date,
      displayOrder: i + 1,
      isPublished: true,
    }).returning();

    for (const skillName of c.skills) {
      const skillId = insertedSkills[skillName];
      if (skillId) {
        await db.insert(schema.certificationSkills).values({
          certificationId: insertedCert.id,
          skillId,
        }).onConflictDoNothing();
      }
    }
  }

  // 6. Seed Honors & Awards
  console.log('Seeding honors & awards...');
  const awardsData = [
    { title: 'Finalist — Artificial Intelligence Innovation Challenge', issuer: 'COMPFEST Universitas Indonesia', date: '2024-10-01', desc: 'Ranked 5th out of 35 teams nationally with "Urdesk" (AI workspace optimizer).' },
    { title: 'Outstanding Student Award (Winner Category)', issuer: 'Department of Mathematics, Universitas Hasanuddin', date: '2024-08-01', desc: 'Awarded highest academic honors for academic year 2023/2024.' },
    { title: '3rd Place — Web Development Competition', issuer: 'IT Festival Polsri (Politeknik Negeri Sriwijaya)', date: '2023-10-01', desc: 'Constructed an AI-powered integrated platform for digital content creators.' },
  ];

  for (let i = 0; i < awardsData.length; i++) {
    const a = awardsData[i];
    await db.insert(schema.honorsAwards).values({
      title: a.title,
      issuer: a.issuer,
      dateAwarded: a.date,
      description: a.desc,
      displayOrder: i + 1,
      isPublished: true,
    });
  }

  // 7. Seed Languages
  console.log('Seeding languages...');
  await db.insert(schema.languages).values([
    { language: 'Indonesian', proficiency: 'Native', displayOrder: 1, isPublished: true },
    { language: 'English', proficiency: 'Intermediate (Technical Working Proficiency)', displayOrder: 2, isPublished: true },
    { language: 'Japanese', proficiency: 'Elementary / Basic', displayOrder: 3, isPublished: true },
  ]);

  // 8. Seed Organizations & Volunteering
  console.log('Seeding organizations & volunteering...');
  await db.insert(schema.organizations).values([
    {
      organization: 'Lab Sistem Informasi Unhas',
      role: 'Teaching Assistant — Database Systems',
      startDate: '2024-08-01',
      endDate: '2024-12-01',
      description: 'Facilitated database design and SQL subquery tutoring for 90+ students, resulting in a ~10% improvement in evaluation outcomes.',
      displayOrder: 1,
      isPublished: true,
    },
    {
      organization: 'Lab Sistem Informasi Unhas',
      role: 'Teaching Assistant — Programming Algorithms',
      startDate: '2023-08-01',
      endDate: '2023-12-01',
      description: 'Authored Python programming instructional module and delivered 10+ hands-on coding tutorial workshops.',
      displayOrder: 2,
      isPublished: true,
    },
    {
      organization: 'Google Developer Student Clubs (GDSC) Unhas',
      role: 'Active Member',
      startDate: '2022-11-01',
      endDate: '2023-12-01',
      description: 'Engaged in collaborative workshops covering Web development, AI integrations, and Cloud deployment paradigms.',
      displayOrder: 3,
      isPublished: true,
    },
  ]);

  console.log('✅ Seeding completed successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
