import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../src/config/db';
import { DEFAULT_FINAL_TOPICS } from '../src/repositories/topic.repository';
import { hashPassword } from '../src/utils/password';
import { generateVerificationCode } from '../src/utils/verification-code';
import { COURSES } from './study-content/courses';
import type { CourseDef } from './study-content/course-types';
import { CERT_TOPICS } from './topics-data';

// Demo accounts only. Change this password (or delete the demo accounts)
// before any real deployment — see README.md.
const DEMO_PASSWORD = 'Pct12345';
const DEMO_JOIN_CODE = 'DEMO-UNI-01';

const DOMAINS = [
  { slug: 'cloud-computing', nameEn: 'Cloud Computing', nameAr: 'الحوسبة السحابية', icon: 'cloud' },
  { slug: 'cybersecurity', nameEn: 'Cybersecurity', nameAr: 'الأمن السيبراني', icon: 'shield' },
  { slug: 'software-engineering', nameEn: 'Software Engineering', nameAr: 'هندسة البرمجيات', icon: 'code' },
  { slug: 'data-science', nameEn: 'Data Science', nameAr: 'علم البيانات', icon: 'chart-bar' },
  { slug: 'networking', nameEn: 'Networking', nameAr: 'الشبكات', icon: 'network' },
  { slug: 'artificial-intelligence', nameEn: 'Artificial Intelligence', nameAr: 'الذكاء الاصطناعي', icon: 'brain' },
] as const;

// Providers/URLs point at each provider's real official certification page
// (PROJECT_SPEC.md section 6). Prices are deliberately not stored.
const CERTIFICATIONS = [
  { slug: 'cloud-computing', name: 'AWS Certified Cloud Practitioner', provider: 'AWS', difficulty: 'beginner', studyWeeks: 4, examUrl: 'https://aws.amazon.com/certification/certified-cloud-practitioner/', descriptionEn: 'An entry-level overview of AWS cloud concepts, services, security and pricing.', descriptionAr: 'نظرة عامة تمهيدية على مفاهيم وخدمات وأمن وتسعير الحوسبة السحابية في AWS.' },
  { slug: 'cloud-computing', name: 'Microsoft Certified: Azure Fundamentals', provider: 'Microsoft', difficulty: 'beginner', studyWeeks: 3, examUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/', descriptionEn: 'Foundational knowledge of cloud concepts and how they are implemented in Azure.', descriptionAr: 'معرفة أساسية بمفاهيم الحوسبة السحابية وكيفية تطبيقها في منصة Azure.' },
  { slug: 'cloud-computing', name: 'Google Associate Cloud Engineer', provider: 'Google', difficulty: 'intermediate', studyWeeks: 8, examUrl: 'https://cloud.google.com/certification/cloud-engineer', descriptionEn: 'Deploying applications, monitoring operations and managing enterprise solutions on Google Cloud.', descriptionAr: 'نشر التطبيقات ومراقبة العمليات وإدارة الحلول المؤسسية على منصة Google Cloud.' },
  { slug: 'cloud-computing', name: 'CompTIA Cloud+', provider: 'CompTIA', difficulty: 'intermediate', studyWeeks: 8, examUrl: 'https://www.comptia.org/certifications/cloud', descriptionEn: 'Vendor-neutral skills for deploying and automating secure cloud environments.', descriptionAr: 'مهارات محايدة تجاه المزوّدين لنشر وأتمتة بيئات سحابية آمنة.' },
  { slug: 'cloud-computing', name: 'AWS Certified Solutions Architect – Associate', provider: 'AWS', difficulty: 'intermediate', studyWeeks: 10, examUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/', descriptionEn: 'Designing available, cost-efficient, fault-tolerant systems on AWS.', descriptionAr: 'تصميم أنظمة متاحة وفعّالة من حيث التكلفة ومقاومة للأعطال على AWS.' },

  { slug: 'cybersecurity', name: 'ISC2 Certified in Cybersecurity (CC)', provider: 'ISC2', difficulty: 'beginner', studyWeeks: 4, examUrl: 'https://www.isc2.org/certifications/cc', descriptionEn: 'An entry-level certification covering core security principles and best practices.', descriptionAr: 'شهادة تمهيدية تغطي المبادئ الأساسية وأفضل ممارسات الأمن السيبراني.' },
  { slug: 'cybersecurity', name: 'CompTIA Security+', provider: 'CompTIA', difficulty: 'beginner', studyWeeks: 6, examUrl: 'https://www.comptia.org/certifications/security', descriptionEn: 'Baseline skills for network security, threats, risk management and cryptography.', descriptionAr: 'مهارات أساسية في أمن الشبكات والتهديدات وإدارة المخاطر والتشفير.' },
  { slug: 'cybersecurity', name: 'Google Cybersecurity Certificate', provider: 'Google', difficulty: 'beginner', studyWeeks: 6, examUrl: 'https://grow.google/certificates/cybersecurity/', descriptionEn: 'Practical, job-ready skills for entry-level cybersecurity analyst roles.', descriptionAr: 'مهارات عملية جاهزة لسوق العمل لوظائف محلل أمن سيبراني مبتدئ.' },
  { slug: 'cybersecurity', name: 'Certified Ethical Hacker (CEH)', provider: 'EC-Council', difficulty: 'advanced', studyWeeks: 12, examUrl: 'https://www.eccouncil.org/train-certify/certified-ethical-hacker-ceh/', descriptionEn: 'Offensive-security techniques used to find and fix vulnerabilities before attackers do.', descriptionAr: 'تقنيات الاختبار الهجومي لاكتشاف ومعالجة الثغرات قبل استغلالها من المهاجمين.' },
  { slug: 'cybersecurity', name: 'ISC2 CISSP', provider: 'ISC2', difficulty: 'advanced', studyWeeks: 16, examUrl: 'https://www.isc2.org/certifications/cissp', descriptionEn: 'A senior-level certification covering the full breadth of security program design and management.', descriptionAr: 'شهادة متقدمة تغطي كامل نطاق تصميم وإدارة برامج الأمن المؤسسي.' },

  { slug: 'software-engineering', name: 'Meta Front-End Developer Professional Certificate', provider: 'Meta', difficulty: 'beginner', studyWeeks: 20, examUrl: 'https://www.coursera.org/professional-certificates/meta-front-end-developer', descriptionEn: 'HTML, CSS, JavaScript and React fundamentals for building user interfaces.', descriptionAr: 'أساسيات HTML وCSS وJavaScript وReact لبناء واجهات المستخدم.' },
  { slug: 'software-engineering', name: 'GitHub Foundations', provider: 'GitHub', difficulty: 'beginner', studyWeeks: 3, examUrl: 'https://resources.github.com/learn/certifications/', descriptionEn: 'Core Git and GitHub workflow skills every developer needs day to day.', descriptionAr: 'مهارات Git وGitHub الأساسية التي يحتاجها كل مطوّر يوميًا.' },
  { slug: 'software-engineering', name: 'Meta Back-End Developer Professional Certificate', provider: 'Meta', difficulty: 'beginner', studyWeeks: 20, examUrl: 'https://www.coursera.org/professional-certificates/meta-back-end-developer', descriptionEn: 'Python, databases and APIs for building server-side applications.', descriptionAr: 'بايثون وقواعد البيانات وواجهات البرمجة لبناء تطبيقات من جانب الخادم.' },
  { slug: 'software-engineering', name: 'AWS Certified Developer – Associate', provider: 'AWS', difficulty: 'intermediate', studyWeeks: 10, examUrl: 'https://aws.amazon.com/certification/certified-developer-associate/', descriptionEn: 'Developing and maintaining applications on the AWS platform.', descriptionAr: 'تطوير وصيانة التطبيقات على منصة AWS.' },
  { slug: 'software-engineering', name: 'Microsoft Certified: Azure Developer Associate', provider: 'Microsoft', difficulty: 'intermediate', studyWeeks: 10, examUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/', descriptionEn: 'Designing, building, testing and maintaining cloud applications on Azure.', descriptionAr: 'تصميم وبناء واختبار وصيانة التطبيقات السحابية على منصة Azure.' },

  { slug: 'data-science', name: 'Google Data Analytics Certificate', provider: 'Google', difficulty: 'beginner', studyWeeks: 6, examUrl: 'https://grow.google/certificates/data-analytics/', descriptionEn: 'Cleaning, analyzing and visualizing data using spreadsheets, SQL and Tableau.', descriptionAr: 'تنظيف وتحليل وتصوير البيانات باستخدام جداول البيانات وSQL وTableau.' },
  { slug: 'data-science', name: 'Microsoft Certified: Azure Data Fundamentals', provider: 'Microsoft', difficulty: 'beginner', studyWeeks: 3, examUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-data-fundamentals/', descriptionEn: 'Core data concepts and how they map to Azure data services.', descriptionAr: 'المفاهيم الأساسية للبيانات وكيفية تطبيقها في خدمات بيانات Azure.' },
  { slug: 'data-science', name: 'IBM Data Science Professional Certificate', provider: 'IBM', difficulty: 'intermediate', studyWeeks: 12, examUrl: 'https://www.coursera.org/professional-certificates/ibm-data-science', descriptionEn: 'Python, SQL and machine learning fundamentals for real-world data science projects.', descriptionAr: 'أساسيات بايثون وSQL وتعلّم الآلة لمشاريع علم بيانات واقعية.' },
  { slug: 'data-science', name: 'AWS Certified Data Engineer – Associate', provider: 'AWS', difficulty: 'intermediate', studyWeeks: 10, examUrl: 'https://aws.amazon.com/certification/certified-data-engineer-associate/', descriptionEn: 'Building and maintaining data pipelines and data stores on AWS.', descriptionAr: 'بناء وصيانة خطوط ومستودعات البيانات على منصة AWS.' },
  { slug: 'data-science', name: 'Google Advanced Data Analytics Certificate', provider: 'Google', difficulty: 'advanced', studyWeeks: 8, examUrl: 'https://grow.google/certificates/advanced-data-analytics/', descriptionEn: 'Python, statistics and machine learning for advanced analytics work.', descriptionAr: 'بايثون والإحصاء وتعلّم الآلة لأعمال التحليل المتقدمة.' },

  { slug: 'networking', name: 'Cisco Certified Support Technician (CCST) Networking', provider: 'Cisco', difficulty: 'beginner', studyWeeks: 4, examUrl: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/entry/ccst-networking/index.html', descriptionEn: 'An entry-level certification covering basic networking concepts and terminology.', descriptionAr: 'شهادة تمهيدية تغطي المفاهيم والمصطلحات الأساسية للشبكات.' },
  { slug: 'networking', name: 'CompTIA Network+', provider: 'CompTIA', difficulty: 'beginner', studyWeeks: 6, examUrl: 'https://www.comptia.org/certifications/network', descriptionEn: 'Vendor-neutral skills for designing, configuring and troubleshooting networks.', descriptionAr: 'مهارات محايدة تجاه المزوّدين لتصميم وإعداد وحل مشكلات الشبكات.' },
  { slug: 'networking', name: 'Cisco Certified Network Associate (CCNA)', provider: 'Cisco', difficulty: 'intermediate', studyWeeks: 12, examUrl: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/ccna/index.html', descriptionEn: 'Core networking, security and automation skills on Cisco infrastructure.', descriptionAr: 'مهارات أساسية في الشبكات والأمن والأتمتة على بنية Cisco التحتية.' },
  { slug: 'networking', name: 'Cisco Certified Network Professional (CCNP) Enterprise', provider: 'Cisco', difficulty: 'advanced', studyWeeks: 16, examUrl: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccnp-enterprise/index.html', descriptionEn: 'Advanced enterprise networking, security and automation at scale.', descriptionAr: 'شبكات وأمن وأتمتة مؤسسية متقدمة على نطاق واسع.' },
  { slug: 'networking', name: 'AWS Certified Advanced Networking – Specialty', provider: 'AWS', difficulty: 'advanced', studyWeeks: 12, examUrl: 'https://aws.amazon.com/certification/certification-advanced-networking-specialty/', descriptionEn: 'Designing and implementing complex networking tasks on and hybrid with AWS.', descriptionAr: 'تصميم وتنفيذ مهام شبكات معقّدة على AWS وبيئات هجينة معها.' },

  { slug: 'artificial-intelligence', name: 'Microsoft Certified: Azure AI Fundamentals', provider: 'Microsoft', difficulty: 'beginner', studyWeeks: 3, examUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/', descriptionEn: 'An entry-level introduction to AI and machine learning concepts and how they map to Azure AI services.', descriptionAr: 'مقدمة تمهيدية لمفاهيم الذكاء الاصطناعي وتعلّم الآلة وكيفية تطبيقها في خدمات الذكاء الاصطناعي على Azure.' },
  { slug: 'artificial-intelligence', name: 'AWS Certified AI Practitioner', provider: 'AWS', difficulty: 'beginner', studyWeeks: 4, examUrl: 'https://aws.amazon.com/certification/certified-ai-practitioner/', descriptionEn: 'A foundational understanding of AI, machine learning and generative AI concepts and their use on AWS.', descriptionAr: 'فهم أساسي لمفاهيم الذكاء الاصطناعي وتعلّم الآلة والذكاء الاصطناعي التوليدي واستخدامها على AWS.' },
  { slug: 'artificial-intelligence', name: 'NVIDIA-Certified Associate: Generative AI LLMs', provider: 'NVIDIA', difficulty: 'beginner', studyWeeks: 4, examUrl: 'https://www.nvidia.com/en-us/learn/certification/generative-ai-llm-associate/', descriptionEn: 'Core concepts of large language models and generative AI, including prompt engineering and foundational tooling.', descriptionAr: 'المفاهيم الأساسية للنماذج اللغوية الكبيرة والذكاء الاصطناعي التوليدي، بما في ذلك هندسة الأوامر والأدوات الأساسية.' },
  { slug: 'artificial-intelligence', name: 'AWS Certified Machine Learning Engineer – Associate', provider: 'AWS', difficulty: 'intermediate', studyWeeks: 10, examUrl: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/', descriptionEn: 'Building, training, deploying and maintaining machine learning solutions on AWS.', descriptionAr: 'بناء وتدريب ونشر وصيانة حلول تعلّم الآلة على منصة AWS.' },
  { slug: 'artificial-intelligence', name: 'Google Cloud Professional Machine Learning Engineer', provider: 'Google', difficulty: 'advanced', studyWeeks: 14, examUrl: 'https://cloud.google.com/learn/certification/machine-learning-engineer', descriptionEn: 'Designing, building and productionizing advanced machine learning models at scale on Google Cloud.', descriptionAr: 'تصميم وبناء وتشغيل نماذج تعلّم الآلة المتقدمة على نطاق واسع في بيئة Google Cloud.' },
] as const;

const ROADMAP_TITLES: Record<string, { titleEn: string; titleAr: string; descriptionEn: string; descriptionAr: string }> = {
  'cloud-computing': { titleEn: 'Cloud Computing Roadmap', titleAr: 'خريطة طريق الحوسبة السحابية', descriptionEn: 'Start with the fundamentals, then specialize in architecting cloud solutions.', descriptionAr: 'ابدأ بالأساسيات ثم تخصّص في تصميم الحلول السحابية.' },
  cybersecurity: { titleEn: 'Cybersecurity Roadmap', titleAr: 'خريطة طريق الأمن السيبراني', descriptionEn: 'Build core security knowledge before moving into offensive and senior-level certifications.', descriptionAr: 'ابنِ معرفة أمنية أساسية قبل الانتقال إلى الشهادات الهجومية والمتقدمة.' },
  'software-engineering': { titleEn: 'Software Engineering Roadmap', titleAr: 'خريطة طريق هندسة البرمجيات', descriptionEn: 'Learn front-end and back-end fundamentals, then certify on a major cloud platform.', descriptionAr: 'تعلّم أساسيات الواجهة الأمامية والخلفية ثم احصل على شهادة في إحدى منصات السحابة الكبرى.' },
  'data-science': { titleEn: 'Data Science Roadmap', titleAr: 'خريطة طريق علم البيانات', descriptionEn: 'Go from data analytics fundamentals to advanced data science and engineering.', descriptionAr: 'انتقل من أساسيات تحليل البيانات إلى علم البيانات وهندستها المتقدمة.' },
  networking: { titleEn: 'Networking Roadmap', titleAr: 'خريطة طريق الشبكات', descriptionEn: "Master networking fundamentals, then progress through Cisco's associate and professional tracks.", descriptionAr: 'أتقن أساسيات الشبكات ثم تدرّج عبر مساري Cisco للمستوى المتوسط والمتقدم.' },
  'artificial-intelligence': { titleEn: 'Artificial Intelligence Roadmap', titleAr: 'خريطة طريق الذكاء الاصطناعي', descriptionEn: 'Start with AI and generative AI fundamentals, then specialize in building and deploying machine learning solutions.', descriptionAr: 'ابدأ بأساسيات الذكاء الاصطناعي والذكاء الاصطناعي التوليدي ثم تخصّص في بناء ونشر حلول تعلّم الآلة.' },
};

const BLUEPRINTS = [
  { fullName: 'Layla Al-Fahad', currentRole: 'Cloud Security Engineer', employer: 'TechNova Systems', bio: 'Layla started in general IT support and moved into cloud security by stacking certifications one domain at a time.', certNames: ['AWS Certified Cloud Practitioner', 'CompTIA Security+', 'AWS Certified Solutions Architect – Associate'], dates: ['2022-03-01', '2022-11-15', '2023-08-01'] },
  { fullName: 'Omar Al-Rashid', currentRole: 'Backend Software Engineer', employer: 'BrightPath Software', bio: 'Omar taught himself to code, then used professional certificates to prove his skills to employers.', certNames: ['GitHub Foundations', 'Meta Back-End Developer Professional Certificate', 'AWS Certified Developer – Associate'], dates: ['2021-05-01', '2022-01-10', '2023-02-20'] },
  { fullName: 'Sara Al-Mutairi', currentRole: 'Data Analyst', employer: 'Insight Analytics Co.', bio: 'Sara moved from a business degree into data analytics through a structured certification path.', certNames: ['Google Data Analytics Certificate', 'Microsoft Certified: Azure Data Fundamentals', 'IBM Data Science Professional Certificate'], dates: ['2021-09-01', '2022-02-15', '2023-06-01'] },
  { fullName: 'Yousef Al-Harbi', currentRole: 'Network Engineer', employer: 'GulfLink Networks', bio: 'Yousef built his networking career step by step, from entry-level support to enterprise design.', certNames: ['Cisco Certified Support Technician (CCST) Networking', 'CompTIA Network+', 'Cisco Certified Network Associate (CCNA)', 'Cisco Certified Network Professional (CCNP) Enterprise'], dates: ['2020-04-01', '2020-10-01', '2021-09-01', '2023-03-01'] },
  { fullName: 'Noura Al-Dosari', currentRole: 'SOC Analyst', employer: 'SecureGrid Solutions', bio: 'Noura pursued cybersecurity certifications during university and landed a SOC analyst role before graduating.', certNames: ['ISC2 Certified in Cybersecurity (CC)', 'Google Cybersecurity Certificate', 'Certified Ethical Hacker (CEH)'], dates: ['2022-05-01', '2022-09-01', '2023-12-01'] },
] as const;

const DEMO_STUDENT_NAMES = [
  'Ahmed Al-Qahtani', 'Fatimah Al-Zahrani', 'Khalid Al-Otaibi', 'Reem Al-Shehri', 'Turki Al-Ghamdi',
  'Hessa Al-Dosari', 'Faisal Al-Harbi', 'Amal Al-Malki', 'Saad Al-Subaie', 'Nawal Al-Rashidi',
  'Bandar Al-Mutairi', 'Lama Al-Anazi',
] as const;

interface IdRow extends RowDataPacket {
  id: number;
}

async function seedDomains(): Promise<Map<string, number>> {
  for (const domain of DOMAINS) {
    await pool.query(
      `INSERT INTO domains (slug, name_en, name_ar, icon) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_en = VALUES(name_en), name_ar = VALUES(name_ar), icon = VALUES(icon)`,
      [domain.slug, domain.nameEn, domain.nameAr, domain.icon],
    );
  }
  const [rows] = await pool.query<(IdRow & { slug: string })[]>('SELECT id, slug FROM domains');
  const bySlug = new Map<string, number>();
  for (const row of rows) {
    bySlug.set(row.slug, row.id);
  }
  console.log(`Seeded ${DOMAINS.length} domains.`);
  return bySlug;
}

async function seedCertifications(domainIdBySlug: Map<string, number>): Promise<Map<string, number>> {
  const idByName = new Map<string, number>();
  for (const cert of CERTIFICATIONS) {
    const domainId = domainIdBySlug.get(cert.slug);
    if (!domainId) continue;
    // certifications.name has no UNIQUE constraint, so this checks for an
    // existing row by name first — ON DUPLICATE KEY UPDATE would silently do
    // nothing here and insert a fresh duplicate every time the seed re-runs.
    await pool.query(
      `INSERT INTO certifications (name, provider, domain_id, difficulty, study_weeks, exam_url, description_en, description_ar)
       SELECT ?, ?, ?, ?, ?, ?, ?, ? FROM (SELECT 1 AS dummy) AS d
       WHERE NOT EXISTS (SELECT 1 FROM certifications WHERE name = ?)`,
      [
        cert.name,
        cert.provider,
        domainId,
        cert.difficulty,
        cert.studyWeeks,
        cert.examUrl,
        cert.descriptionEn,
        cert.descriptionAr,
        cert.name,
      ],
    );
  }
  const [rows] = await pool.query<(IdRow & { name: string })[]>('SELECT id, name FROM certifications');
  for (const row of rows) {
    idByName.set(row.name, row.id);
  }
  console.log(`Seeded ${CERTIFICATIONS.length} certifications.`);
  return idByName;
}

// Every certification gets its specific topics, then the two shared final
// steps. Unknown names (e.g. added by an admin) get just the final steps.
async function seedTopics(certIdByName: Map<string, number>): Promise<void> {
  for (const [name, certificationId] of certIdByName) {
    // A course certification has one checklist topic per chapter (ticked by
    // finishing the chapter) and no extra manual final step.
    const course = COURSES.find((c) => c.certName === name);
    const topics = course
        ? course.chapters.map((chapter) => chapter.title)
        : [
            ...(CERT_TOPICS[name] ?? []),
            ...DEFAULT_FINAL_TOPICS.map((topic) => [topic.titleEn, topic.titleAr] as const),
          ];
    for (let i = 0; i < topics.length; i += 1) {
      const [titleEn, titleAr] = topics[i];
      await pool.query(
        `INSERT INTO cert_topics (certification_id, topic_order, title_en, title_ar) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title_en = VALUES(title_en), title_ar = VALUES(title_ar)`,
        [certificationId, i + 1, titleEn, titleAr],
      );
    }
    await pool.query('DELETE FROM cert_topics WHERE certification_id = ? AND topic_order > ?', [
      certificationId,
      topics.length,
    ]);
  }
  console.log(`Seeded study topics for ${certIdByName.size} certifications.`);
}

// The structured courses (chapters -> video / slides / quiz lessons): see
// study-content/courses.ts for which certifications have one. Chapters and lessons are updated
// in place by their order, so students' progress (which points at lesson ids)
// survives a re-run; questions are deleted and re-inserted so content edits
// always show up.
async function seedCourse(certIdByName: Map<string, number>): Promise<void> {
  for (const course of COURSES) {
    const certificationId = certIdByName.get(course.certName);
    if (certificationId) await seedOneCourse(certificationId, course);
  }
}

async function seedOneCourse(certificationId: number, course: CourseDef): Promise<void> {
  const chapters = course.chapters;

  // The old topic-based quizzes of this certification are replaced by course quizzes.
  await pool.query(
    'DELETE q FROM quiz_questions q JOIN cert_topics t ON t.id = q.topic_id WHERE t.certification_id = ?',
    [certificationId],
  );

  let lessonCount = 0;
  let questionCount = 0;
  for (let c = 0; c < chapters.length; c += 1) {
    const chapter = chapters[c];
    const [topicRows] = await pool.query<IdRow[]>(
      'SELECT id FROM cert_topics WHERE certification_id = ? AND topic_order = ? LIMIT 1',
      [certificationId, c + 1],
    );
    await pool.query(
      `INSERT INTO course_chapters (certification_id, chapter_order, title_en, title_ar, topic_id) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title_en = VALUES(title_en), title_ar = VALUES(title_ar), topic_id = VALUES(topic_id)`,
      [certificationId, c + 1, chapter.title[0], chapter.title[1], topicRows[0]?.id ?? null],
    );
    const [chapterRows] = await pool.query<IdRow[]>(
      'SELECT id FROM course_chapters WHERE certification_id = ? AND chapter_order = ?',
      [certificationId, c + 1],
    );
    const chapterId = chapterRows[0].id;

    // Lessons are matched by title, so adding or reordering lessons keeps the
    // progress students already made (it points at the lesson id). Old orders
    // are first moved out of the way (+1000), then each lesson takes its new order.
    await pool.query('UPDATE course_lessons SET lesson_order = lesson_order + 1000 WHERE chapter_id = ?', [chapterId]);
    for (let l = 0; l < chapter.lessons.length; l += 1) {
      const lesson = chapter.lessons[l];
      const slidesJson =
        lesson.type === 'slides'
          ? JSON.stringify(
              lesson.slides.map(([title, body]) => ({
                title: { en: title[0], ar: title[1] },
                body: { en: body[0], ar: body[1] },
              })),
            )
          : null;
      const values = [
        l + 1, lesson.type, lesson.title[1], lesson.minutes,
        lesson.type === 'video' ? lesson.videoUrl : null, slidesJson, lesson.source,
      ];
      const [updated] = await pool.query<ResultSetHeader>(
        `UPDATE course_lessons SET lesson_order = ?, type = ?, title_ar = ?, duration_minutes = ?,
           video_url = ?, slides_json = ?, source_url = ?
         WHERE chapter_id = ? AND title_en = ? AND lesson_order >= 1000 LIMIT 1`,
        [...values, chapterId, lesson.title[0]],
      );
      if (updated.affectedRows === 0) {
        await pool.query(
          `INSERT INTO course_lessons
             (chapter_id, lesson_order, type, title_ar, duration_minutes, video_url, slides_json, source_url, title_en)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [chapterId, ...values, lesson.title[0]],
        );
      }
      lessonCount += 1;
      if (lesson.type !== 'quiz') continue;

      const [lessonRows] = await pool.query<IdRow[]>(
        'SELECT id FROM course_lessons WHERE chapter_id = ? AND lesson_order = ?',
        [chapterId, l + 1],
      );
      await pool.query('DELETE FROM quiz_questions WHERE lesson_id = ?', [lessonRows[0].id]);
      for (let q = 0; q < lesson.questions.length; q += 1) {
        const question = lesson.questions[q];
        await pool.query(
          `INSERT INTO quiz_questions
             (lesson_id, question_order, question_en, question_ar, options_json, correct_index, explanation_en, explanation_ar)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            lessonRows[0].id, q + 1, question.question[0], question.question[1],
            JSON.stringify(question.options.map(([en, ar]) => ({ en, ar }))),
            question.correct, question.explanation[0], question.explanation[1],
          ],
        );
        questionCount += 1;
      }
    }
    // Lessons that are no longer in the course (still at +1000) are removed.
    await pool.query('DELETE FROM course_lessons WHERE chapter_id = ? AND lesson_order >= 1000', [chapterId]);
  }
  await pool.query('DELETE FROM course_chapters WHERE certification_id = ? AND chapter_order > ?', [
    certificationId,
    chapters.length,
  ]);

  // Checklist ticks that were given by the old topic quizzes do not match the
  // new chapters: drop any tick whose chapter is not really finished yet.
  await pool.query(
    `DELETE uct FROM user_cert_topics uct
       JOIN course_chapters ch ON ch.topic_id = uct.topic_id
       JOIN user_certs uc ON uc.id = uct.user_cert_id
     WHERE uc.status IN ('planned', 'in_progress')
       AND ch.certification_id = ?
       AND EXISTS (SELECT 1 FROM course_lessons l WHERE l.chapter_id = ch.id AND NOT EXISTS (
             SELECT 1 FROM user_lesson_progress p
             WHERE p.lesson_id = l.id AND p.user_cert_id = uct.user_cert_id AND p.completed_at IS NOT NULL))`,
    [certificationId],
  );
  await pool.query(
    `UPDATE user_certs uc SET uc.status = 'planned', uc.started_at = NULL
     WHERE uc.certification_id = ? AND uc.status = 'in_progress'
       AND NOT EXISTS (SELECT 1 FROM user_cert_topics t WHERE t.user_cert_id = uc.id)`,
    [certificationId],
  );
  console.log(`Seeded course "${course.certName}": ${chapters.length} chapters, ${lessonCount} lessons, ${questionCount} questions.`);
}

async function seedRoadmaps(
  domainIdBySlug: Map<string, number>,
  certIdByName: Map<string, number>,
): Promise<void> {
  let stepCount = 0;
  for (const [slug, domainId] of domainIdBySlug) {
    const titles = ROADMAP_TITLES[slug];
    if (!titles) continue;

    await pool.query(
      `INSERT INTO roadmaps (domain_id, title_en, title_ar, description_en, description_ar)
       SELECT ?, ?, ?, ?, ? FROM (SELECT 1 AS dummy) AS d
       WHERE NOT EXISTS (SELECT 1 FROM roadmaps WHERE domain_id = ?)`,
      [domainId, titles.titleEn, titles.titleAr, titles.descriptionEn, titles.descriptionAr, domainId],
    );
    const [roadmapRows] = await pool.query<IdRow[]>('SELECT id FROM roadmaps WHERE domain_id = ? LIMIT 1', [
      domainId,
    ]);
    const roadmapId = roadmapRows[0]?.id;
    if (!roadmapId) continue;

    const [existingSteps] = await pool.query<IdRow[]>(
      'SELECT id FROM roadmap_steps WHERE roadmap_id = ?',
      [roadmapId],
    );
    if (existingSteps.length > 0) continue;

    const domainCerts = CERTIFICATIONS.filter((cert) => cert.slug === slug);
    let stepOrder = 1;
    for (const cert of domainCerts) {
      const certificationId = certIdByName.get(cert.name);
      if (!certificationId) continue;
      await pool.query(
        'INSERT INTO roadmap_steps (roadmap_id, certification_id, step_order, note_en, note_ar) VALUES (?, ?, ?, ?, ?)',
        [roadmapId, certificationId, stepOrder, `Step ${stepOrder}: ${cert.name}`, `الخطوة ${stepOrder}: ${cert.name}`],
      );
      stepOrder += 1;
      stepCount += 1;
    }
  }
  console.log(`Seeded ${domainIdBySlug.size} roadmaps with ${stepCount} steps.`);
}

async function seedBlueprints(certIdByName: Map<string, number>): Promise<void> {
  for (const blueprint of BLUEPRINTS) {
    await pool.query(
      `INSERT INTO blueprints (full_name, current_role, employer, bio, status, is_sample)
       SELECT ?, ?, ?, ?, 'published', TRUE FROM (SELECT 1 AS dummy) AS d
       WHERE NOT EXISTS (SELECT 1 FROM blueprints WHERE full_name = ?)`,
      [blueprint.fullName, blueprint.currentRole, blueprint.employer, blueprint.bio, blueprint.fullName],
    );
    const [rows] = await pool.query<IdRow[]>('SELECT id FROM blueprints WHERE full_name = ? LIMIT 1', [
      blueprint.fullName,
    ]);
    const blueprintId = rows[0]?.id;
    if (!blueprintId) continue;

    const [existingCerts] = await pool.query<IdRow[]>(
      'SELECT id FROM blueprint_certs WHERE blueprint_id = ?',
      [blueprintId],
    );
    if (existingCerts.length > 0) continue;

    for (let i = 0; i < blueprint.certNames.length; i += 1) {
      const certificationId = certIdByName.get(blueprint.certNames[i]);
      if (!certificationId) continue;
      await pool.query(
        'INSERT INTO blueprint_certs (blueprint_id, certification_id, achieved_date) VALUES (?, ?, ?)',
        [blueprintId, certificationId, blueprint.dates[i]],
      );
    }
  }
  console.log(`Seeded ${BLUEPRINTS.length} sample Success Blueprints.`);
}

async function seedDemoInstitution(): Promise<number> {
  await pool.query(
    `INSERT INTO institutions (name, type, join_code) VALUES (?, 'university', ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Demo University', DEMO_JOIN_CODE],
  );
  const [rows] = await pool.query<IdRow[]>('SELECT id FROM institutions WHERE join_code = ?', [
    DEMO_JOIN_CODE,
  ]);
  return rows[0].id;
}

async function seedDemoAccounts(institutionId: number): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const accounts = [
    { fullName: 'Demo Admin', email: 'admin@pct.test', role: 'admin', institutionId: null },
    { fullName: 'Demo Student', email: 'student@pct.test', role: 'student', institutionId },
    { fullName: 'Demo Client', email: 'client@pct.test', role: 'client', institutionId },
  ] as const;

  for (const account of accounts) {
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, institution_id) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), password_hash = VALUES(password_hash)`,
      [account.fullName, account.email, passwordHash, account.role, account.institutionId],
    );
  }
  console.log(`Seeded ${accounts.length} demo accounts. Password for all of them: "${DEMO_PASSWORD}"`);
}

async function seedDemoStudents(
  institutionId: number,
  certIdByName: Map<string, number>,
): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const certNames = [...certIdByName.keys()];
  const [adminRows] = await pool.query<IdRow[]>("SELECT id FROM users WHERE email = 'admin@pct.test' LIMIT 1");
  const adminId = adminRows[0]?.id ?? null;

  for (let i = 0; i < DEMO_STUDENT_NAMES.length; i += 1) {
    const fullName = DEMO_STUDENT_NAMES[i];
    const email = `demo.student${i + 1}@demo-uni.test`;

    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, institution_id) VALUES (?, ?, ?, 'student', ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), password_hash = VALUES(password_hash)`,
      [fullName, email, passwordHash, institutionId],
    );
    const [rows] = await pool.query<IdRow[]>('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    const userId = rows[0]?.id;
    if (!userId) continue;

    // Demo students only: re-running the seed resets their tracker, so their
    // ticked topics always match their status (see "Automatic tracker status"
    // in docs/DECISIONS.md).
    await pool.query('DELETE FROM user_certs WHERE user_id = ?', [userId]);

    // Give each demo student a handful of tracked certs with varied progress,
    // so the client dashboard/reports have something real to show. The first
    // three also have one finished course waiting for review, so the Reviews
    // pages are not empty.
    const trackedCount = 2 + (i % 4);
    for (let c = 0; c < trackedCount; c += 1) {
      const certName = certNames[(i * 3 + c) % certNames.length];
      const certificationId = certIdByName.get(certName);
      if (!certificationId) continue;
      let status = c < trackedCount - 2 ? 'completed' : c === trackedCount - 2 ? 'in_progress' : 'planned';
      if (status === 'in_progress' && i < 3) status = 'pending_review';
      // Finishing every topic is what sends a course for review, so reviewed
      // and waiting courses have every topic ticked.
      const finishedCourse = status === 'completed' || status === 'pending_review';

      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO user_certs
           (user_id, certification_id, status, started_at, completed_at,
            submitted_at, reviewed_at, reviewed_by, verification_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          certificationId,
          status,
          status === 'planned' ? null : '2025-09-01',
          status === 'completed' ? '2025-10-01' : null,
          finishedCourse ? (status === 'completed' ? '2025-09-28' : new Date()) : null,
          status === 'completed' ? '2025-10-01' : null,
          status === 'completed' ? adminId : null,
          // Completed = approved = has a certificate with a verification code.
          status === 'completed' ? generateVerificationCode() : null,
        ],
      );

      const [topicRows] = await pool.query<IdRow[]>(
        'SELECT id FROM cert_topics WHERE certification_id = ? ORDER BY topic_order',
        [certificationId],
      );
      const tickedCount = finishedCourse ? topicRows.length : status === 'in_progress' ? Math.ceil(topicRows.length / 2) : 0;
      for (const topic of topicRows.slice(0, tickedCount)) {
        await pool.query('INSERT INTO user_cert_topics (user_cert_id, topic_id) VALUES (?, ?)', [
          result.insertId,
          topic.id,
        ]);
        // Course certification: a ticked chapter has all its lessons completed.
        await pool.query(
          `INSERT INTO user_lesson_progress (user_cert_id, lesson_id, completed_at)
           SELECT ?, l.id, NOW() FROM course_lessons l JOIN course_chapters ch ON ch.id = l.chapter_id
           WHERE ch.topic_id = ?`,
          [result.insertId, topic.id],
        );
      }
    }
  }
  console.log(`Seeded ${DEMO_STUDENT_NAMES.length} demo students with tracked certifications.`);
}

async function run(): Promise<void> {
  const domainIdBySlug = await seedDomains();
  const certIdByName = await seedCertifications(domainIdBySlug);
  await seedTopics(certIdByName);
  await seedCourse(certIdByName);
  await seedRoadmaps(domainIdBySlug, certIdByName);
  await seedBlueprints(certIdByName);
  const institutionId = await seedDemoInstitution();
  await seedDemoAccounts(institutionId);
  await seedDemoStudents(institutionId, certIdByName);
  await pool.end();
}

run().catch((error: unknown) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
