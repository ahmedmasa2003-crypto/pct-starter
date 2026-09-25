import type { Roadmap, RoadmapStep } from '../types';

export const roadmaps: Roadmap[] = [
  {
    id: 1,
    domainId: 1,
    titleEn: 'Cloud Computing Roadmap',
    titleAr: 'خريطة طريق الحوسبة السحابية',
    descriptionEn: 'Start with the fundamentals, then specialize in architecting cloud solutions.',
    descriptionAr: 'ابدأ بالأساسيات ثم تخصّص في تصميم الحلول السحابية.',
  },
  {
    id: 2,
    domainId: 2,
    titleEn: 'Cybersecurity Roadmap',
    titleAr: 'خريطة طريق الأمن السيبراني',
    descriptionEn: 'Build core security knowledge before moving into offensive and senior-level certifications.',
    descriptionAr: 'ابنِ معرفة أمنية أساسية قبل الانتقال إلى الشهادات الهجومية والمتقدمة.',
  },
  {
    id: 3,
    domainId: 3,
    titleEn: 'Software Engineering Roadmap',
    titleAr: 'خريطة طريق هندسة البرمجيات',
    descriptionEn: 'Learn front-end and back-end fundamentals, then certify on a major cloud platform.',
    descriptionAr: 'تعلّم أساسيات الواجهة الأمامية والخلفية ثم احصل على شهادة في إحدى منصات السحابة الكبرى.',
  },
  {
    id: 4,
    domainId: 4,
    titleEn: 'Data Science Roadmap',
    titleAr: 'خريطة طريق علم البيانات',
    descriptionEn: 'Go from data analytics fundamentals to advanced data science and engineering.',
    descriptionAr: 'انتقل من أساسيات تحليل البيانات إلى علم البيانات وهندستها المتقدمة.',
  },
  {
    id: 5,
    domainId: 5,
    titleEn: 'Networking Roadmap',
    titleAr: 'خريطة طريق الشبكات',
    descriptionEn: "Master networking fundamentals, then progress through Cisco's associate and professional tracks.",
    descriptionAr: 'أتقن أساسيات الشبكات ثم تدرّج عبر مساري Cisco للمستوى المتوسط والمتقدم.',
  },
];

export const roadmapSteps: RoadmapStep[] = [
  // Cloud Computing
  { id: 1, roadmapId: 1, certificationId: 1, stepOrder: 1, noteEn: 'Start here — no prior cloud experience needed.', noteAr: 'ابدأ هنا — لا حاجة لخبرة سابقة بالسحابة.' },
  { id: 2, roadmapId: 1, certificationId: 2, stepOrder: 2, noteEn: 'See the same fundamentals from a second major provider.', noteAr: 'شاهد نفس الأساسيات من مزوّد رئيسي آخر.' },
  { id: 3, roadmapId: 1, certificationId: 3, stepOrder: 3, noteEn: 'Get hands-on deploying real workloads.', noteAr: 'مارس النشر الفعلي لأحمال عمل حقيقية.' },
  { id: 4, roadmapId: 1, certificationId: 4, stepOrder: 4, noteEn: 'Round out your knowledge with vendor-neutral cloud skills.', noteAr: 'أكمل معرفتك بمهارات سحابية محايدة تجاه المزوّدين.' },
  { id: 5, roadmapId: 1, certificationId: 5, stepOrder: 5, noteEn: 'Design full cloud architectures like a solutions architect.', noteAr: 'صمّم بنى سحابية كاملة كمهندس حلول.' },

  // Cybersecurity
  { id: 6, roadmapId: 2, certificationId: 6, stepOrder: 1, noteEn: 'A gentle first step into security concepts.', noteAr: 'خطوة أولى سهلة نحو مفاهيم الأمن.' },
  { id: 7, roadmapId: 2, certificationId: 7, stepOrder: 2, noteEn: 'The industry-standard security baseline.', noteAr: 'المعيار الأساسي المعتمد في صناعة الأمن.' },
  { id: 8, roadmapId: 2, certificationId: 8, stepOrder: 3, noteEn: 'Practical analyst skills for your first SOC role.', noteAr: 'مهارات تحليلية عملية لأول وظيفة في مركز عمليات الأمن.' },
  { id: 9, roadmapId: 2, certificationId: 9, stepOrder: 4, noteEn: 'Learn to think like an attacker.', noteAr: 'تعلّم التفكير كمهاجم لفهم الثغرات.' },
  { id: 10, roadmapId: 2, certificationId: 10, stepOrder: 5, noteEn: 'The senior-level capstone for security leadership.', noteAr: 'الشهادة الختامية المتقدمة لقيادة الأمن.' },

  // Software Engineering
  { id: 11, roadmapId: 3, certificationId: 11, stepOrder: 1, noteEn: 'Learn to build what users see.', noteAr: 'تعلّم بناء ما يراه المستخدم.' },
  { id: 12, roadmapId: 3, certificationId: 13, stepOrder: 2, noteEn: 'Learn what powers the front end behind the scenes.', noteAr: 'تعلّم ما يشغّل الواجهة الأمامية خلف الكواليس.' },
  { id: 13, roadmapId: 3, certificationId: 12, stepOrder: 3, noteEn: 'Master the version control every team uses.', noteAr: 'أتقن نظام التحكم بالإصدارات الذي تستخدمه كل الفرق.' },
  { id: 14, roadmapId: 3, certificationId: 14, stepOrder: 4, noteEn: 'Ship and run your applications on AWS.', noteAr: 'انشر وشغّل تطبيقاتك على AWS.' },
  { id: 15, roadmapId: 3, certificationId: 15, stepOrder: 5, noteEn: 'See the same skills on a second major cloud platform.', noteAr: 'طبّق نفس المهارات على منصة سحابية رئيسية أخرى.' },

  // Data Science
  { id: 16, roadmapId: 4, certificationId: 16, stepOrder: 1, noteEn: 'Learn to turn raw data into decisions.', noteAr: 'تعلّم تحويل البيانات الخام إلى قرارات.' },
  { id: 17, roadmapId: 4, certificationId: 17, stepOrder: 2, noteEn: 'Understand how data concepts map to cloud services.', noteAr: 'افهم كيفية تطبيق مفاهيم البيانات في خدمات السحابة.' },
  { id: 18, roadmapId: 4, certificationId: 18, stepOrder: 3, noteEn: 'Add Python and machine learning to your toolkit.', noteAr: 'أضف بايثون وتعلّم الآلة إلى أدواتك.' },
  { id: 19, roadmapId: 4, certificationId: 19, stepOrder: 4, noteEn: 'Learn to build the pipelines data scientists rely on.', noteAr: 'تعلّم بناء خطوط البيانات التي يعتمد عليها علماء البيانات.' },
  { id: 20, roadmapId: 4, certificationId: 20, stepOrder: 5, noteEn: 'Go deep on statistics and advanced analytics.', noteAr: 'تعمّق في الإحصاء والتحليلات المتقدمة.' },

  // Networking
  { id: 21, roadmapId: 5, certificationId: 21, stepOrder: 1, noteEn: 'Learn networking terms and concepts from zero.', noteAr: 'تعلّم مصطلحات ومفاهيم الشبكات من الصفر.' },
  { id: 22, roadmapId: 5, certificationId: 22, stepOrder: 2, noteEn: 'A vendor-neutral networking foundation.', noteAr: 'أساس محايد تجاه المزوّدين في الشبكات.' },
  { id: 23, roadmapId: 5, certificationId: 23, stepOrder: 3, noteEn: 'The industry-standard associate-level networking certification.', noteAr: 'شهادة الشبكات المعتمدة على مستوى متوسط في الصناعة.' },
  { id: 24, roadmapId: 5, certificationId: 24, stepOrder: 4, noteEn: 'Design and troubleshoot enterprise networks.', noteAr: 'صمّم وعالج مشكلات شبكات المؤسسات.' },
  { id: 25, roadmapId: 5, certificationId: 25, stepOrder: 5, noteEn: 'Specialize in advanced, hybrid cloud networking.', noteAr: 'تخصّص في شبكات السحابة الهجينة المتقدمة.' },
];
