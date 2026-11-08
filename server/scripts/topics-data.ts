// Study topics per certification, keyed by the exact certification name in
// seed.ts. These follow each provider's published exam areas, simplified for
// students. The seed adds DEFAULT_FINAL_TOPICS (practice exam + official
// exam) after these, so every checklist ends the same way.
type Topic = readonly [en: string, ar: string];

export const CERT_TOPICS: Record<string, readonly Topic[]> = {
  'AWS Certified Cloud Practitioner': [
    ['Cloud concepts and benefits', 'مفاهيم الحوسبة السحابية وفوائدها'],
    ['Security and compliance on AWS', 'الأمن والامتثال في AWS'],
    ['Core AWS services and technology', 'خدمات وتقنيات AWS الأساسية'],
    ['Billing, pricing and support', 'الفوترة والتسعير والدعم'],
  ],
  'Microsoft Certified: Azure Fundamentals': [
    ['Cloud concepts', 'مفاهيم الحوسبة السحابية'],
    ['Azure architecture and core services', 'بنية Azure وخدماتها الأساسية'],
    ['Azure management and governance', 'الإدارة والحوكمة في Azure'],
    ['Hands-on labs in the Azure portal', 'تمارين عملية في بوابة Azure'],
  ],
  'Google Associate Cloud Engineer': [
    ['Setting up a cloud environment', 'إعداد بيئة سحابية'],
    ['Planning and configuring a solution', 'تخطيط الحل وإعداده'],
    ['Deploying and running a solution', 'نشر الحل وتشغيله'],
    ['Access, security and operations', 'الصلاحيات والأمن والتشغيل'],
  ],
  'CompTIA Cloud+': [
    ['Cloud architecture and design', 'بنية السحابة وتصميمها'],
    ['Cloud security', 'أمن السحابة'],
    ['Deployment and operations', 'النشر والتشغيل'],
    ['Troubleshooting cloud systems', 'حل مشكلات الأنظمة السحابية'],
  ],
  'AWS Certified Solutions Architect – Associate': [
    ['Designing secure architectures', 'تصميم بنى آمنة'],
    ['Designing resilient architectures', 'تصميم بنى مرنة'],
    ['Designing high-performing architectures', 'تصميم بنى عالية الأداء'],
    ['Designing cost-optimised architectures', 'تصميم بنى منخفضة التكلفة'],
  ],

  'ISC2 Certified in Cybersecurity (CC)': [
    ['Security principles', 'مبادئ الأمن'],
    ['Business continuity and incident response', 'استمرارية الأعمال والاستجابة للحوادث'],
    ['Access control concepts', 'مفاهيم التحكم في الوصول'],
    ['Network security and security operations', 'أمن الشبكات والعمليات الأمنية'],
  ],
  'CompTIA Security+': [
    ['Threats, attacks and vulnerabilities', 'التهديدات والهجمات والثغرات'],
    ['Security architecture', 'البنية الأمنية'],
    ['Security operations', 'العمليات الأمنية'],
    ['Risk management and governance', 'إدارة المخاطر والحوكمة'],
  ],
  'Google Cybersecurity Certificate': [
    ['Foundations of cybersecurity', 'أساسيات الأمن السيبراني'],
    ['Networks and network security', 'الشبكات وأمنها'],
    ['Linux and SQL for security work', 'لينكس وSQL للعمل الأمني'],
    ['Detection, response and Python automation', 'الكشف والاستجابة والأتمتة ببايثون'],
  ],
  'Certified Ethical Hacker (CEH)': [
    ['Footprinting and reconnaissance', 'جمع المعلومات والاستطلاع'],
    ['Scanning and enumeration', 'الفحص والحصر'],
    ['System and web application hacking', 'اختراق الأنظمة وتطبيقات الويب'],
    ['Malware, sniffing and social engineering', 'البرمجيات الخبيثة والتنصت والهندسة الاجتماعية'],
  ],
  'ISC2 CISSP': [
    ['Security and risk management', 'إدارة الأمن والمخاطر'],
    ['Asset security and security architecture', 'أمن الأصول والبنية الأمنية'],
    ['Network security and identity management', 'أمن الشبكات وإدارة الهويات'],
    ['Security assessment, operations and software security', 'التقييم الأمني والعمليات وأمن البرمجيات'],
  ],

  'Meta Front-End Developer Professional Certificate': [
    ['HTML and CSS in depth', 'HTML وCSS بعمق'],
    ['Programming with JavaScript', 'البرمجة بلغة JavaScript'],
    ['React basics and advanced React', 'أساسيات React والمستوى المتقدم'],
    ['UX/UI principles and a capstone project', 'مبادئ تجربة المستخدم ومشروع تخرج'],
  ],
  'GitHub Foundations': [
    ['Git and GitHub basics', 'أساسيات Git وGitHub'],
    ['Working with repositories', 'العمل مع المستودعات'],
    ['Collaboration with pull requests and issues', 'التعاون عبر طلبات الدمج والمشكلات'],
    ['GitHub projects, security and administration', 'مشاريع GitHub والأمان والإدارة'],
  ],
  'Meta Back-End Developer Professional Certificate': [
    ['Programming in Python', 'البرمجة بلغة بايثون'],
    ['Version control and databases', 'التحكم بالإصدارات وقواعد البيانات'],
    ['Django web framework', 'إطار عمل Django'],
    ['APIs and a capstone project', 'واجهات البرمجة ومشروع تخرج'],
  ],
  'AWS Certified Developer – Associate': [
    ['Developing with AWS services', 'التطوير باستخدام خدمات AWS'],
    ['Security in applications', 'الأمن في التطبيقات'],
    ['Deployment and CI/CD', 'النشر والتكامل والتسليم المستمر'],
    ['Troubleshooting and optimisation', 'حل المشكلات وتحسين الأداء'],
  ],
  'Microsoft Certified: Azure Developer Associate': [
    ['Azure compute solutions', 'حلول الحوسبة في Azure'],
    ['Azure storage', 'التخزين في Azure'],
    ['Azure security for apps', 'أمن التطبيقات في Azure'],
    ['Monitoring and connecting Azure services', 'مراقبة خدمات Azure وربطها'],
  ],

  'Google Data Analytics Certificate': [
    ['Foundations of data and asking questions', 'أساسيات البيانات وطرح الأسئلة'],
    ['Preparing and cleaning data', 'تجهيز البيانات وتنظيفها'],
    ['Analysing data with spreadsheets and SQL', 'تحليل البيانات بالجداول وSQL'],
    ['Visualising data with Tableau and R', 'تصوير البيانات بـ Tableau وR'],
  ],
  'Microsoft Certified: Azure Data Fundamentals': [
    ['Core data concepts', 'مفاهيم البيانات الأساسية'],
    ['Relational data on Azure', 'البيانات العلائقية في Azure'],
    ['Non-relational data on Azure', 'البيانات غير العلائقية في Azure'],
    ['Analytics workloads on Azure', 'أحمال التحليلات في Azure'],
  ],
  'IBM Data Science Professional Certificate': [
    ['Data science tools and methodology', 'أدوات علم البيانات ومنهجيته'],
    ['Python for data science', 'بايثون لعلم البيانات'],
    ['Databases and SQL', 'قواعد البيانات وSQL'],
    ['Data analysis, visualisation and machine learning', 'تحليل البيانات وتصويرها وتعلّم الآلة'],
  ],
  'AWS Certified Data Engineer – Associate': [
    ['Data ingestion and transformation', 'استيعاب البيانات وتحويلها'],
    ['Data store management', 'إدارة مخازن البيانات'],
    ['Data operations and support', 'تشغيل البيانات ودعمها'],
    ['Data security and governance', 'أمن البيانات وحوكمتها'],
  ],
  'Google Advanced Data Analytics Certificate': [
    ['Python for data analysis', 'بايثون لتحليل البيانات'],
    ['Statistics and hypothesis testing', 'الإحصاء واختبار الفرضيات'],
    ['Regression models', 'نماذج الانحدار'],
    ['Machine learning and a capstone project', 'تعلّم الآلة ومشروع تخرج'],
  ],

  'Cisco Certified Support Technician (CCST) Networking': [
    ['Networking standards and concepts', 'معايير الشبكات ومفاهيمها'],
    ['Addressing and subnet formats', 'العنونة وصيغ الشبكات الفرعية'],
    ['Endpoints and media types', 'الأجهزة الطرفية وأنواع الوسائط'],
    ['Infrastructure, diagnostics and security basics', 'البنية التحتية والتشخيص وأساسيات الأمن'],
  ],
  'CompTIA Network+': [
    ['Networking concepts', 'مفاهيم الشبكات'],
    ['Network implementation', 'تنفيذ الشبكات'],
    ['Network operations and security', 'تشغيل الشبكات وأمنها'],
    ['Network troubleshooting', 'حل مشكلات الشبكات'],
  ],
  'Cisco Certified Network Associate (CCNA)': [
    ['Network fundamentals', 'أساسيات الشبكات'],
    ['Network access and IP connectivity', 'الوصول إلى الشبكة واتصال IP'],
    ['IP services and security fundamentals', 'خدمات IP وأساسيات الأمن'],
    ['Automation and programmability', 'الأتمتة والبرمجة'],
  ],
  'Cisco Certified Network Professional (CCNP) Enterprise': [
    ['Enterprise network architecture', 'بنية الشبكات المؤسسية'],
    ['Virtualisation and infrastructure', 'المحاكاة الافتراضية والبنية التحتية'],
    ['Network assurance and security', 'ضمان الشبكة وأمنها'],
    ['Enterprise automation', 'الأتمتة المؤسسية'],
  ],
  'AWS Certified Advanced Networking – Specialty': [
    ['Network design on AWS', 'تصميم الشبكات في AWS'],
    ['Network implementation', 'تنفيذ الشبكات'],
    ['Network management and operations', 'إدارة الشبكات وتشغيلها'],
    ['Network security, compliance and governance', 'أمن الشبكات والامتثال والحوكمة'],
  ],

  'Microsoft Certified: Azure AI Fundamentals': [
    ['AI workloads and responsible AI', 'أحمال الذكاء الاصطناعي والذكاء الاصطناعي المسؤول'],
    ['Machine learning fundamentals on Azure', 'أساسيات تعلّم الآلة في Azure'],
    ['Computer vision and natural language processing', 'الرؤية الحاسوبية ومعالجة اللغة الطبيعية'],
    ['Generative AI on Azure', 'الذكاء الاصطناعي التوليدي في Azure'],
  ],
  'AWS Certified AI Practitioner': [
    ['Fundamentals of AI and machine learning', 'أساسيات الذكاء الاصطناعي وتعلّم الآلة'],
    ['Fundamentals of generative AI', 'أساسيات الذكاء الاصطناعي التوليدي'],
    ['Applications of foundation models', 'تطبيقات النماذج الأساسية'],
    ['Responsible AI, security and governance', 'الذكاء الاصطناعي المسؤول والأمن والحوكمة'],
  ],
  'NVIDIA-Certified Associate: Generative AI LLMs': [
    ['Machine learning and neural network basics', 'أساسيات تعلّم الآلة والشبكات العصبية'],
    ['How large language models work', 'كيف تعمل النماذج اللغوية الكبيرة'],
    ['Prompt engineering', 'هندسة الأوامر'],
    ['Data preparation and LLM tooling', 'تجهيز البيانات وأدوات النماذج اللغوية'],
  ],
  'AWS Certified Machine Learning Engineer – Associate': [
    ['Data preparation for machine learning', 'تجهيز البيانات لتعلّم الآلة'],
    ['Model development', 'تطوير النماذج'],
    ['Deployment and orchestration of ML workflows', 'نشر سير عمل تعلّم الآلة وتنسيقه'],
    ['Monitoring, maintenance and security', 'المراقبة والصيانة والأمن'],
  ],
  'Google Cloud Professional Machine Learning Engineer': [
    ['Architecting low-code ML solutions', 'تصميم حلول تعلّم آلة منخفضة البرمجة'],
    ['Collaborating on data and models', 'التعاون في البيانات والنماذج'],
    ['Scaling prototypes into ML models', 'تحويل النماذج الأولية إلى نماذج قابلة للتوسع'],
    ['Serving, automating and monitoring ML solutions', 'تشغيل حلول تعلّم الآلة وأتمتتها ومراقبتها'],
  ],
};
