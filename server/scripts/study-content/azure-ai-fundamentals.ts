// In-app study content for "Microsoft Certified: Azure AI Fundamentals"
// (exam AI-901, which replaced AI-900 in June 2026).
//
// COPYRIGHT NOTE — read before editing:
// - Every summary and question here is ORIGINAL, written by the PCT team in
//   our own words from Microsoft's PUBLIC list of exam skills (the AI-901
//   study guide). Nothing is copied from Microsoft Learn modules.
// - These are NOT real exam questions. Never add real exam content
//   ("exam dumps") — candidates sign an agreement not to share it.
// - `learnUrl` only LINKS to Microsoft's free official training.
// The team should review this content before the project defence.

type Bilingual = readonly [en: string, ar: string];

export interface StudyQuestion {
  question: Bilingual;
  options: readonly Bilingual[];
  correct: number; // index into options
  explanation: Bilingual;
}

export interface StudyTopic {
  order: number; // matches cert_topics.topic_order
  summary: Bilingual;
  learnUrl: string;
  timeLimitMinutes?: number; // set only for the timed practice exam
  questions: readonly StudyQuestion[];
}

export const STUDY_CERT_NAME = 'Microsoft Certified: Azure AI Fundamentals';

// The topic titles in topics-data.ts must stay in the same order:
// 1-4 = lessons with quizzes, 5 = practice exam, 6 = official exam (manual).
export const AZURE_AI_FUNDAMENTALS_TOPICS: readonly Bilingual[] = [
  ['AI concepts, workloads and responsible AI', 'مفاهيم الذكاء الاصطناعي وأحماله والذكاء الاصطناعي المسؤول'],
  ['Generative AI models, prompts and agents', 'نماذج الذكاء الاصطناعي التوليدي والأوامر والوكلاء'],
  ['Text analysis and speech', 'تحليل النصوص والكلام'],
  ['Computer vision and information extraction', 'الرؤية الحاسوبية واستخراج المعلومات'],
];

const LEARN = 'https://learn.microsoft.com/en-us/training/modules/';
export const LEARNING_PATH_URL = 'https://learn.microsoft.com/en-us/training/paths/get-started-ai-apps-agents/';

export const AZURE_AI_FUNDAMENTALS_STUDY: readonly StudyTopic[] = [
  {
    order: 1,
    learnUrl: `${LEARN}get-started-with-ai-in-azure/`,
    summary: [
      `Artificial intelligence (AI) is software that imitates human abilities such as understanding language, seeing images and making predictions.

The exam groups AI into common "workloads" (types of task):
• Generative AI and agents: create new text, images or code, and take actions for a user.
• Text analysis: find key phrases, names, places and the mood (sentiment) of text.
• Speech: turn speech into text and text into natural-sounding speech.
• Computer vision: understand what is in images and video.
• Information extraction: pull structured data (like totals and dates) out of documents, images, audio and video.

Microsoft Foundry is Azure's platform for building these AI apps and agents. It gives you a catalogue of models plus ready-made "Foundry Tools" such as Azure Language, Azure Speech and Azure Content Understanding.

Responsible AI — Microsoft's six principles:
1. Fairness: treat all people fairly (e.g. a loan model must not discriminate by gender).
2. Reliability and safety: work correctly and safely, even in unusual situations.
3. Privacy and security: protect personal data and resist attacks.
4. Inclusiveness: work for everyone, including people with disabilities.
5. Transparency: people should understand what the system does and its limits.
6. Accountability: humans stay responsible for how the AI is used.`,
      `الذكاء الاصطناعي برمجيات تحاكي قدرات بشرية مثل فهم اللغة ورؤية الصور والتنبؤ.

يقسّم الاختبار الذكاء الاصطناعي إلى "أحمال" (أنواع مهام) شائعة:
• الذكاء الاصطناعي التوليدي والوكلاء: إنشاء نصوص أو صور أو شيفرات جديدة، وتنفيذ مهام نيابةً عن المستخدم.
• تحليل النصوص: استخراج العبارات المهمة والأسماء والأماكن ومشاعر النص.
• الكلام: تحويل الكلام إلى نص والنص إلى كلام طبيعي.
• الرؤية الحاسوبية: فهم محتوى الصور ومقاطع الفيديو.
• استخراج المعلومات: سحب بيانات منظّمة (مثل المبالغ والتواريخ) من المستندات والصور والصوت والفيديو.

Microsoft Foundry هي منصة Azure لبناء تطبيقات ووكلاء الذكاء الاصطناعي، وتوفّر كتالوجًا للنماذج وأدوات جاهزة مثل Azure Language وAzure Speech وAzure Content Understanding.

الذكاء الاصطناعي المسؤول — مبادئ Microsoft الستة:
1. العدالة: معاملة جميع الناس بإنصاف (مثلًا لا يميّز نموذج القروض حسب الجنس).
2. الموثوقية والسلامة: العمل بشكل صحيح وآمن حتى في الحالات غير المعتادة.
3. الخصوصية والأمان: حماية البيانات الشخصية ومقاومة الهجمات.
4. الشمولية: أن يعمل للجميع بمن فيهم ذوو الإعاقة.
5. الشفافية: أن يفهم الناس ما يفعله النظام وحدوده.
6. المساءلة: يبقى البشر مسؤولين عن طريقة استخدام الذكاء الاصطناعي.`,
    ],
    questions: [
      {
        question: [
          'A bank finds that its loan-approval model rejects far more applicants from one group than others with the same income. Which responsible AI principle is most at risk?',
          'اكتشف بنك أن نموذج الموافقة على القروض يرفض متقدّمين من فئة معيّنة أكثر بكثير من غيرهم رغم تساوي الدخل. أيّ مبادئ الذكاء الاصطناعي المسؤول هو الأكثر عرضة للخطر؟',
        ],
        options: [
          ['Fairness', 'العدالة'],
          ['Transparency', 'الشفافية'],
          ['Inclusiveness', 'الشمولية'],
          ['Privacy and security', 'الخصوصية والأمان'],
        ],
        correct: 0,
        explanation: [
          'Treating groups of people differently for the same situation is a fairness problem.',
          'معاملة فئات من الناس بشكل مختلف في الموقف نفسه مشكلة تتعلق بالعدالة.',
        ],
      },
      {
        question: [
          'An app explains to users that its answers are generated by AI and may contain mistakes. Which principle does this support?',
          'يوضّح تطبيق للمستخدمين أن إجاباته يولّدها الذكاء الاصطناعي وقد تحتوي على أخطاء. أيّ مبدأ يدعمه ذلك؟',
        ],
        options: [
          ['Accountability', 'المساءلة'],
          ['Transparency', 'الشفافية'],
          ['Reliability and safety', 'الموثوقية والسلامة'],
          ['Fairness', 'العدالة'],
        ],
        correct: 1,
        explanation: [
          'Telling people what the system is and what its limits are is transparency.',
          'إخبار الناس بطبيعة النظام وحدوده هو الشفافية.',
        ],
      },
      {
        question: [
          'Adding screen-reader support and captions so that people with disabilities can use an AI app is an example of which principle?',
          'إضافة دعم قارئ الشاشة والترجمة النصية ليتمكّن ذوو الإعاقة من استخدام تطبيق ذكاء اصطناعي مثال على أيّ مبدأ؟',
        ],
        options: [
          ['Inclusiveness', 'الشمولية'],
          ['Accountability', 'المساءلة'],
          ['Privacy and security', 'الخصوصية والأمان'],
          ['Transparency', 'الشفافية'],
        ],
        correct: 0,
        explanation: [
          'Inclusiveness means the solution should work for and empower everyone.',
          'الشمولية تعني أن يعمل الحل للجميع ويمكّنهم.',
        ],
      },
      {
        question: [
          'A company wants to read thousands of scanned invoices and automatically capture the supplier name, date and total. Which AI workload is this?',
          'تريد شركة قراءة آلاف الفواتير الممسوحة ضوئيًا واستخراج اسم المورّد والتاريخ والمبلغ الإجمالي تلقائيًا. ما نوع حمل الذكاء الاصطناعي هذا؟',
        ],
        options: [
          ['Speech synthesis', 'تركيب الكلام'],
          ['Information extraction', 'استخراج المعلومات'],
          ['Sentiment analysis', 'تحليل المشاعر'],
          ['Image generation', 'توليد الصور'],
        ],
        correct: 1,
        explanation: [
          'Pulling specific fields out of documents is information extraction.',
          'سحب حقول محددة من المستندات هو استخراج المعلومات.',
        ],
      },
      {
        question: [
          'Which statement best describes Microsoft Foundry?',
          'أيّ العبارات التالية تصف Microsoft Foundry بأفضل شكل؟',
        ],
        options: [
          ['A database for storing images', 'قاعدة بيانات لتخزين الصور'],
          ['A platform on Azure for building, deploying and managing AI apps and agents', 'منصة على Azure لبناء ونشر وإدارة تطبيقات ووكلاء الذكاء الاصطناعي'],
          ['A programming language for AI', 'لغة برمجة للذكاء الاصطناعي'],
          ['A tool only for training robots', 'أداة لتدريب الروبوتات فقط'],
        ],
        correct: 1,
        explanation: [
          'Foundry brings models, tools and agents together in one place on Azure.',
          'تجمع Foundry النماذج والأدوات والوكلاء في مكان واحد على Azure.',
        ],
      },
      {
        question: [
          'A team makes sure a named person must review and sign off on how their AI system is used, and who answers for its decisions. Which principle is this?',
          'يتأكد فريق من وجود شخص محدد يراجع طريقة استخدام نظام الذكاء الاصطناعي ويعتمدها، ويُسأل عن قراراته. أيّ مبدأ هذا؟',
        ],
        options: [
          ['Reliability and safety', 'الموثوقية والسلامة'],
          ['Inclusiveness', 'الشمولية'],
          ['Accountability', 'المساءلة'],
          ['Fairness', 'العدالة'],
        ],
        correct: 2,
        explanation: [
          'Accountability means humans remain responsible for AI systems.',
          'المساءلة تعني أن البشر يبقون مسؤولين عن أنظمة الذكاء الاصطناعي.',
        ],
      },
    ],
  },
  {
    order: 2,
    learnUrl: `${LEARN}get-started-with-generative-ai-and-agents/`,
    summary: [
      `Generative AI creates new content — text, code or images — in response to a prompt.

How language models work: a large language model (LLM) is trained on huge amounts of text. It breaks text into small pieces called tokens and generates an answer by predicting the most likely next token, again and again. Most modern models are built on the Transformer architecture. Multimodal models can also understand images and audio, not just text.

Prompts:
• The system prompt sets the model's role, tone and rules (e.g. "You are a polite assistant for a university help desk. Only answer questions about admissions.").
• The user prompt is the actual question or task.
• Good prompts are clear and specific, give context and examples, and say what format the answer should have.

Configuration parameters:
• Temperature controls randomness: low = focused and predictable, high = more creative and varied.
• Max tokens limits how long the answer can be.

Choosing and deploying a model: pick a model from the Foundry model catalogue based on what it can do (text, images, reasoning), its cost and its speed. You deploy the model to get an endpoint your app can call, and you can test it first in the Foundry playground.

Agents: an agent combines a model with instructions and tools, so it can take actions — like looking up an order or booking an appointment — not just chat. Grounding an agent in your own data (retrieval) makes its answers more accurate and reduces made-up answers ("hallucinations").`,
      `يُنشئ الذكاء الاصطناعي التوليدي محتوى جديدًا — نصوصًا أو شيفرات أو صورًا — استجابةً لأمر (Prompt).

كيف تعمل النماذج اللغوية: يُدرَّب النموذج اللغوي الكبير (LLM) على كميات هائلة من النصوص. يقسّم النص إلى أجزاء صغيرة تسمى "رموزًا" (Tokens) ويولّد الإجابة بالتنبؤ بالرمز التالي الأكثر احتمالًا مرة بعد مرة. تعتمد معظم النماذج الحديثة على بنية Transformer. والنماذج متعددة الوسائط تفهم الصور والصوت أيضًا وليس النص فقط.

الأوامر:
• أمر النظام (System prompt) يحدد دور النموذج وأسلوبه وقواعده (مثل: "أنت مساعد مهذب لمكتب مساعدة جامعي. أجب فقط عن أسئلة القبول").
• أمر المستخدم (User prompt) هو السؤال أو المهمة الفعلية.
• الأوامر الجيدة واضحة ومحددة، وتعطي سياقًا وأمثلة، وتحدد شكل الإجابة المطلوب.

معاملات الإعداد:
• درجة الحرارة (Temperature) تتحكم في العشوائية: منخفضة = إجابات مركّزة ومتوقعة، مرتفعة = إجابات أكثر إبداعًا وتنوعًا.
• الحد الأقصى للرموز (Max tokens) يحدد طول الإجابة.

اختيار النموذج ونشره: اختر نموذجًا من كتالوج نماذج Foundry حسب قدراته (نصوص، صور، استدلال) وتكلفته وسرعته. تنشر النموذج للحصول على نقطة اتصال (Endpoint) يستدعيها تطبيقك، ويمكنك تجربته أولًا في ساحة التجربة (Playground) في Foundry.

الوكلاء: يجمع الوكيل بين نموذج وتعليمات وأدوات، فيستطيع تنفيذ أفعال — مثل البحث عن طلب أو حجز موعد — وليس الدردشة فقط. وربط الوكيل ببياناتك الخاصة (الاسترجاع) يجعل إجاباته أدق ويقلل الإجابات المختلَقة ("الهلوسة").`,
    ],
    questions: [
      {
        question: [
          'You want a chatbot to always answer politely and only about your university\'s admissions. Where should you put these rules?',
          'تريد أن يجيب روبوت محادثة دائمًا بأدب وفقط عن القبول في جامعتك. أين تضع هذه القواعد؟',
        ],
        options: [
          ['In the system prompt', 'في أمر النظام'],
          ['In the max tokens setting', 'في إعداد الحد الأقصى للرموز'],
          ['In the model\'s training data', 'في بيانات تدريب النموذج'],
          ['In the user\'s question', 'في سؤال المستخدم'],
        ],
        correct: 0,
        explanation: [
          'The system prompt sets the model\'s role, tone and rules for the whole conversation.',
          'أمر النظام يحدد دور النموذج وأسلوبه وقواعده طوال المحادثة.',
        ],
      },
      {
        question: [
          'Answers from your model are too random and creative for a customer-support bot. Which setting should you lower?',
          'إجابات نموذجك عشوائية ومبدعة أكثر من اللازم لروبوت دعم العملاء. أيّ إعداد يجب أن تخفضه؟',
        ],
        options: [
          ['Max tokens', 'الحد الأقصى للرموز'],
          ['Temperature', 'درجة الحرارة'],
          ['Number of deployments', 'عدد عمليات النشر'],
          ['Image size', 'حجم الصورة'],
        ],
        correct: 1,
        explanation: [
          'Lower temperature makes answers more focused and predictable.',
          'خفض درجة الحرارة يجعل الإجابات أكثر تركيزًا وقابلية للتوقع.',
        ],
      },
      {
        question: [
          'How does a large language model produce its answer?',
          'كيف ينتج النموذج اللغوي الكبير إجابته؟',
        ],
        options: [
          ['It copies a stored answer from a database', 'ينسخ إجابة مخزنة من قاعدة بيانات'],
          ['It predicts the next token over and over', 'يتنبأ بالرمز التالي مرة بعد مرة'],
          ['It searches the web for every question', 'يبحث في الويب عن كل سؤال'],
          ['A human writes each answer in real time', 'يكتب إنسان كل إجابة في الوقت الفعلي'],
        ],
        correct: 1,
        explanation: [
          'LLMs generate text one token at a time by predicting what most likely comes next.',
          'تولّد النماذج اللغوية النص رمزًا تلو الآخر بالتنبؤ بما سيأتي على الأرجح.',
        ],
      },
      {
        question: [
          'What makes an agent different from a simple chat model?',
          'ما الذي يميّز الوكيل عن نموذج الدردشة البسيط؟',
        ],
        options: [
          ['It can only answer in English', 'يجيب بالإنجليزية فقط'],
          ['It never uses a language model', 'لا يستخدم نموذجًا لغويًا أبدًا'],
          ['It combines a model with instructions and tools so it can take actions', 'يجمع نموذجًا مع تعليمات وأدوات ليتمكن من تنفيذ أفعال'],
          ['It does not need any instructions', 'لا يحتاج إلى أي تعليمات'],
        ],
        correct: 2,
        explanation: [
          'Agents use tools (like looking up data or calling services) to complete tasks.',
          'يستخدم الوكلاء أدوات (مثل البحث عن بيانات أو استدعاء خدمات) لإنجاز المهام.',
        ],
      },
      {
        question: [
          'Your app needs to call a model from code. What must you do in Foundry first?',
          'يحتاج تطبيقك إلى استدعاء نموذج من الشيفرة. ماذا يجب أن تفعل في Foundry أولًا؟',
        ],
        options: [
          ['Deploy the model to get an endpoint', 'نشر النموذج للحصول على نقطة اتصال'],
          ['Retrain the model from scratch', 'إعادة تدريب النموذج من الصفر'],
          ['Print the model\'s documentation', 'طباعة توثيق النموذج'],
          ['Buy a physical server', 'شراء خادم فعلي'],
        ],
        correct: 0,
        explanation: [
          'Deploying a model creates an endpoint that applications can send requests to.',
          'نشر النموذج ينشئ نقطة اتصال يمكن للتطبيقات إرسال الطلبات إليها.',
        ],
      },
      {
        question: [
          'An assistant sometimes invents facts about your company. What is the best way to reduce this?',
          'يختلق مساعد أحيانًا معلومات عن شركتك. ما أفضل طريقة لتقليل ذلك؟',
        ],
        options: [
          ['Increase the temperature', 'رفع درجة الحرارة'],
          ['Ground it in your company\'s own data', 'ربطه ببيانات شركتك الخاصة'],
          ['Remove the system prompt', 'حذف أمر النظام'],
          ['Allow longer answers', 'السماح بإجابات أطول'],
        ],
        correct: 1,
        explanation: [
          'Grounding (retrieving relevant company data) gives the model real facts to base answers on.',
          'الربط بالبيانات (استرجاع بيانات الشركة ذات الصلة) يعطي النموذج حقائق فعلية يبني عليها إجاباته.',
        ],
      },
    ],
  },
  {
    order: 3,
    learnUrl: `${LEARN}get-started-text-analysis-azure/`,
    summary: [
      `Text analysis (also called natural language processing) lets software understand written language. Common techniques:
• Key phrase (keyword) extraction: find the main talking points, e.g. "battery life" and "screen" in a product review.
• Entity detection: find and label names of people, places, organisations, dates and amounts.
• Sentiment analysis: decide whether text is positive, negative, neutral or mixed.
• Summarization: produce a short version of a long text.
• Language detection: work out which language a text is written in.
• PII detection: find personal information (phone numbers, emails) so it can be hidden.

In Azure you can use Azure Language in Foundry Tools for these tasks, or ask a general-purpose generative model to do them through a prompt.

Speech:
• Speech recognition (speech-to-text): turn spoken words into text, e.g. live captions or meeting transcripts.
• Speech synthesis (text-to-speech): turn text into natural-sounding speech, e.g. a voice assistant reading a reply aloud.
• Speech translation: translate spoken language into another language.
Azure Speech in Foundry Tools provides these features. Multimodal models can also accept spoken prompts and reply.`,
      `يتيح تحليل النصوص (ويسمى أيضًا معالجة اللغة الطبيعية) للبرمجيات فهم اللغة المكتوبة. أشهر التقنيات:
• استخراج العبارات المهمة (الكلمات المفتاحية): إيجاد النقاط الرئيسية، مثل "عمر البطارية" و"الشاشة" في مراجعة منتج.
• اكتشاف الكيانات: إيجاد أسماء الأشخاص والأماكن والمؤسسات والتواريخ والمبالغ وتصنيفها.
• تحليل المشاعر: تحديد ما إذا كان النص إيجابيًا أو سلبيًا أو محايدًا أو مختلطًا.
• التلخيص: إنتاج نسخة قصيرة من نص طويل.
• اكتشاف اللغة: معرفة لغة النص.
• اكتشاف البيانات الشخصية (PII): إيجاد المعلومات الشخصية (أرقام الهواتف والبريد الإلكتروني) لإخفائها.

في Azure يمكنك استخدام Azure Language ضمن أدوات Foundry لهذه المهام، أو أن تطلب من نموذج توليدي عام تنفيذها عبر أمر.

الكلام:
• التعرّف على الكلام (تحويل الكلام إلى نص): مثل الترجمة النصية المباشرة أو محاضر الاجتماعات.
• تركيب الكلام (تحويل النص إلى كلام): مثل مساعد صوتي يقرأ الرد بصوت مسموع.
• ترجمة الكلام: ترجمة اللغة المنطوقة إلى لغة أخرى.
توفّر Azure Speech ضمن أدوات Foundry هذه الميزات، كما يمكن للنماذج متعددة الوسائط استقبال أوامر منطوقة والرد عليها.`,
    ],
    questions: [
      {
        question: [
          'A store wants to know whether thousands of customer reviews are positive or negative. Which technique should it use?',
          'يريد متجر معرفة ما إذا كانت آلاف مراجعات العملاء إيجابية أم سلبية. أيّ تقنية يجب أن يستخدم؟',
        ],
        options: [
          ['Speech synthesis', 'تركيب الكلام'],
          ['Sentiment analysis', 'تحليل المشاعر'],
          ['Object detection', 'اكتشاف الأجسام'],
          ['Language detection', 'اكتشاف اللغة'],
        ],
        correct: 1,
        explanation: [
          'Sentiment analysis classifies text as positive, negative, neutral or mixed.',
          'يصنّف تحليل المشاعر النص إلى إيجابي أو سلبي أو محايد أو مختلط.',
        ],
      },
      {
        question: [
          'In the sentence "Sara flew to Riyadh on 5 March", finding "Sara", "Riyadh" and "5 March" is an example of…',
          'في جملة "سافرت سارة إلى الرياض في 5 مارس"، إيجاد "سارة" و"الرياض" و"5 مارس" مثال على…',
        ],
        options: [
          ['Entity detection', 'اكتشاف الكيانات'],
          ['Summarization', 'التلخيص'],
          ['Speech recognition', 'التعرّف على الكلام'],
          ['Sentiment analysis', 'تحليل المشاعر'],
        ],
        correct: 0,
        explanation: [
          'Entity detection finds and labels people, places, dates and other named things.',
          'اكتشاف الكيانات يجد الأشخاص والأماكن والتواريخ وغيرها من الأشياء المسماة ويصنفها.',
        ],
      },
      {
        question: [
          'A university wants live captions for its online lectures. Which capability does it need?',
          'تريد جامعة ترجمة نصية مباشرة لمحاضراتها عبر الإنترنت. ما القدرة التي تحتاجها؟',
        ],
        options: [
          ['Speech synthesis (text-to-speech)', 'تركيب الكلام (تحويل النص إلى كلام)'],
          ['Speech recognition (speech-to-text)', 'التعرّف على الكلام (تحويل الكلام إلى نص)'],
          ['Image classification', 'تصنيف الصور'],
          ['Key phrase extraction', 'استخراج العبارات المهمة'],
        ],
        correct: 1,
        explanation: [
          'Captions need spoken words turned into text: speech recognition.',
          'الترجمة النصية تتطلب تحويل الكلام المنطوق إلى نص: التعرّف على الكلام.',
        ],
      },
      {
        question: [
          'A navigation app reads directions aloud to the driver. Which capability is this?',
          'يقرأ تطبيق ملاحة التوجيهات بصوت مسموع للسائق. ما هذه القدرة؟',
        ],
        options: [
          ['Speech synthesis', 'تركيب الكلام'],
          ['Entity detection', 'اكتشاف الكيانات'],
          ['Speech recognition', 'التعرّف على الكلام'],
          ['Information extraction', 'استخراج المعلومات'],
        ],
        correct: 0,
        explanation: [
          'Turning text into spoken audio is speech synthesis (text-to-speech).',
          'تحويل النص إلى صوت منطوق هو تركيب الكلام (تحويل النص إلى كلام).',
        ],
      },
      {
        question: [
          'From a product review, you want the main topics people mention, like "delivery" and "price". Which technique fits best?',
          'من مراجعة منتج، تريد الموضوعات الرئيسية التي يذكرها الناس مثل "التوصيل" و"السعر". أيّ تقنية هي الأنسب؟',
        ],
        options: [
          ['Key phrase extraction', 'استخراج العبارات المهمة'],
          ['Speech translation', 'ترجمة الكلام'],
          ['Image generation', 'توليد الصور'],
          ['Language detection', 'اكتشاف اللغة'],
        ],
        correct: 0,
        explanation: [
          'Key phrase extraction pulls out the main talking points of a text.',
          'استخراج العبارات المهمة يسحب النقاط الرئيسية من النص.',
        ],
      },
      {
        question: [
          'Which Foundry Tool is designed for speech-to-text and text-to-speech?',
          'أيّ أدوات Foundry مصممة لتحويل الكلام إلى نص والنص إلى كلام؟',
        ],
        options: [
          ['Azure Language', 'Azure Language'],
          ['Azure Content Understanding', 'Azure Content Understanding'],
          ['Azure Speech', 'Azure Speech'],
          ['Azure Storage', 'Azure Storage'],
        ],
        correct: 2,
        explanation: [
          'Azure Speech provides speech recognition, synthesis and translation.',
          'توفّر Azure Speech التعرّف على الكلام وتركيبه وترجمته.',
        ],
      },
    ],
  },
  {
    order: 4,
    learnUrl: `${LEARN}get-started-vision-azure/`,
    summary: [
      `Computer vision lets software understand images and video. Common tasks:
• Image classification: decide what an image shows as a whole (e.g. "cat" or "dog").
• Object detection: find each object in an image and mark where it is with a box (e.g. every car in a parking photo).
• Optical character recognition (OCR): read printed or handwritten text in an image.
• Image analysis: describe an image with a caption and tags.

Multimodal models in Foundry can take an image as part of a prompt and answer questions about it, such as "What is wrong with this machine part?".

Image-generation models do the opposite: they create new images from a text description (a prompt). Some models can also generate video.

Information extraction: Azure Content Understanding in Foundry Tools pulls structured information out of content:
• Documents and forms: invoice totals, dates, names on an ID card.
• Images: details shown in a photo.
• Audio and video: transcripts, summaries and key moments.
You describe the fields you want, and it returns them in a structured format your app can store.`,
      `تتيح الرؤية الحاسوبية للبرمجيات فهم الصور ومقاطع الفيديو. أشهر المهام:
• تصنيف الصور: تحديد ما تُظهره الصورة ككل (مثل "قطة" أو "كلب").
• اكتشاف الأجسام: إيجاد كل جسم في الصورة وتحديد موقعه بمربع (مثل كل سيارة في صورة موقف).
• التعرّف الضوئي على الحروف (OCR): قراءة النص المطبوع أو المكتوب بخط اليد في الصورة.
• تحليل الصور: وصف الصورة بعنوان ووسوم.

يمكن للنماذج متعددة الوسائط في Foundry أن تستقبل صورة ضمن الأمر وتجيب عن أسئلة حولها، مثل "ما العيب في قطعة الآلة هذه؟".

أما نماذج توليد الصور فتفعل العكس: تنشئ صورًا جديدة من وصف نصي (أمر). وبعض النماذج تولّد الفيديو أيضًا.

استخراج المعلومات: تسحب Azure Content Understanding ضمن أدوات Foundry معلومات منظّمة من المحتوى:
• المستندات والنماذج: مبالغ الفواتير والتواريخ والأسماء في بطاقات الهوية.
• الصور: التفاصيل الظاهرة في الصورة.
• الصوت والفيديو: النصوص المكتوبة والملخصات واللحظات المهمة.
تصف الحقول التي تريدها، فتُعيدها بصيغة منظّمة يمكن لتطبيقك تخزينها.`,
    ],
    questions: [
      {
        question: [
          'A parking app must find every car in a photo and show where each one is. Which task is this?',
          'يجب على تطبيق مواقف إيجاد كل سيارة في صورة وإظهار موقع كل منها. ما هذه المهمة؟',
        ],
        options: [
          ['Image classification', 'تصنيف الصور'],
          ['Object detection', 'اكتشاف الأجسام'],
          ['Speech synthesis', 'تركيب الكلام'],
          ['Sentiment analysis', 'تحليل المشاعر'],
        ],
        correct: 1,
        explanation: [
          'Object detection finds each object and its location (a bounding box).',
          'اكتشاف الأجسام يجد كل جسم وموقعه (مربع محيط).',
        ],
      },
      {
        question: [
          'You need to read the text printed on photos of street signs. Which capability should you use?',
          'تحتاج إلى قراءة النص المطبوع في صور لافتات الشوارع. أيّ قدرة يجب أن تستخدم؟',
        ],
        options: [
          ['Optical character recognition (OCR)', 'التعرّف الضوئي على الحروف (OCR)'],
          ['Image generation', 'توليد الصور'],
          ['Speech recognition', 'التعرّف على الكلام'],
          ['Clustering', 'التجميع'],
        ],
        correct: 0,
        explanation: [
          'OCR reads printed or handwritten text from images.',
          'يقرأ OCR النص المطبوع أو المكتوب بخط اليد من الصور.',
        ],
      },
      {
        question: [
          'A marketing team types "a green desert at sunrise" and gets a brand-new picture. Which type of model did they use?',
          'كتب فريق تسويق "صحراء خضراء عند الشروق" فحصل على صورة جديدة تمامًا. أيّ نوع من النماذج استخدموا؟',
        ],
        options: [
          ['Object detection model', 'نموذج اكتشاف الأجسام'],
          ['Image-generation model', 'نموذج توليد الصور'],
          ['OCR model', 'نموذج OCR'],
          ['Speech model', 'نموذج كلام'],
        ],
        correct: 1,
        explanation: [
          'Image-generation models create new images from a text prompt.',
          'تنشئ نماذج توليد الصور صورًا جديدة من أمر نصي.',
        ],
      },
      {
        question: [
          'An app sorts uploaded photos into "food", "landscape" or "people" based on the whole picture. Which task is this?',
          'يرتّب تطبيق الصور المرفوعة إلى "طعام" أو "مناظر طبيعية" أو "أشخاص" بناءً على الصورة كاملة. ما هذه المهمة؟',
        ],
        options: [
          ['Image classification', 'تصنيف الصور'],
          ['Entity detection', 'اكتشاف الكيانات'],
          ['Object detection', 'اكتشاف الأجسام'],
          ['Speech translation', 'ترجمة الكلام'],
        ],
        correct: 0,
        explanation: [
          'Image classification assigns one label to the image as a whole.',
          'تصنيف الصور يعطي تصنيفًا واحدًا للصورة ككل.',
        ],
      },
      {
        question: [
          'Which Foundry Tool extracts structured fields from documents, images, audio and video?',
          'أيّ أدوات Foundry تستخرج حقولًا منظّمة من المستندات والصور والصوت والفيديو؟',
        ],
        options: [
          ['Azure Speech', 'Azure Speech'],
          ['Azure Content Understanding', 'Azure Content Understanding'],
          ['Azure Language', 'Azure Language'],
          ['Azure Monitor', 'Azure Monitor'],
        ],
        correct: 1,
        explanation: [
          'Azure Content Understanding is built for information extraction across content types.',
          'صُممت Azure Content Understanding لاستخراج المعلومات من أنواع المحتوى المختلفة.',
        ],
      },
      {
        question: [
          'A technician uploads a photo of a broken part and asks "what seems damaged?". What kind of model can answer?',
          'يرفع فنّي صورة لقطعة معطلة ويسأل "ما الذي يبدو تالفًا؟". ما نوع النموذج الذي يمكنه الإجابة؟',
        ],
        options: [
          ['A text-only language model', 'نموذج لغوي للنصوص فقط'],
          ['A multimodal model', 'نموذج متعدد الوسائط'],
          ['A speech synthesis model', 'نموذج تركيب كلام'],
          ['A sentiment model', 'نموذج تحليل مشاعر'],
        ],
        correct: 1,
        explanation: [
          'Multimodal models accept images in the prompt and can answer questions about them.',
          'النماذج متعددة الوسائط تقبل الصور ضمن الأمر وتجيب عن أسئلة حولها.',
        ],
      },
    ],
  },
  {
    order: 5,
    learnUrl: LEARNING_PATH_URL,
    timeLimitMinutes: 20,
    summary: [
      `This is a timed practice exam that mixes all four lessons, like the real exam does. You have 20 minutes for 15 questions, and you need 70% to pass (the real exam needs 700 out of 1000).

Tips:
• Read each scenario carefully and look for the key word: "find where" usually means object detection, "positive or negative" means sentiment, "read aloud" means speech synthesis.
• Answer every question — there is no penalty for guessing.
• When you finish, review the explanations for any question you got wrong.

These are practice questions written by the PCT team. They are not real exam questions.`,
      `هذا اختبار تجريبي مؤقّت يمزج الدروس الأربعة كما يفعل الاختبار الحقيقي. لديك 20 دقيقة لـ 15 سؤالًا، وتحتاج إلى 70٪ للنجاح (يتطلب الاختبار الحقيقي 700 من 1000).

نصائح:
• اقرأ كل موقف بعناية وابحث عن الكلمة المفتاحية: "إيجاد موقع" تعني غالبًا اكتشاف الأجسام، و"إيجابي أم سلبي" تعني تحليل المشاعر، و"القراءة بصوت مسموع" تعني تركيب الكلام.
• أجب عن كل سؤال — لا توجد عقوبة على التخمين.
• عند الانتهاء راجع شرح أي سؤال أخطأت فيه.

هذه أسئلة تدريبية كتبها فريق PCT وليست أسئلة اختبار حقيقية.`,
    ],
    questions: [
      {
        question: [
          'A hiring model was trained mostly on data from one country and performs badly for applicants from other countries. Which principles are most affected?',
          'دُرّب نموذج توظيف غالبًا على بيانات من دولة واحدة فأصبح أداؤه سيئًا مع متقدّمين من دول أخرى. ما المبادئ الأكثر تأثرًا؟',
        ],
        options: [
          ['Fairness and inclusiveness', 'العدالة والشمولية'],
          ['Transparency and accountability', 'الشفافية والمساءلة'],
          ['Privacy and security only', 'الخصوصية والأمان فقط'],
          ['None — this is not a responsible AI issue', 'لا شيء — ليست مشكلة ذكاء اصطناعي مسؤول'],
        ],
        correct: 0,
        explanation: [
          'Poor results for under-represented groups is unfair and excludes those people.',
          'النتائج الضعيفة للفئات قليلة التمثيل غير عادلة وتستبعد هؤلاء الأشخاص.',
        ],
      },
      {
        question: [
          'Which setting would you raise to get more varied, creative story ideas from a model?',
          'أيّ إعداد ترفعه للحصول على أفكار قصص أكثر تنوعًا وإبداعًا من النموذج؟',
        ],
        options: [
          ['Temperature', 'درجة الحرارة'],
          ['The number of system prompts', 'عدد أوامر النظام'],
          ['The deployment region', 'منطقة النشر'],
          ['The OCR language', 'لغة OCR'],
        ],
        correct: 0,
        explanation: [
          'Higher temperature increases randomness and creativity.',
          'رفع درجة الحرارة يزيد العشوائية والإبداع.',
        ],
      },
      {
        question: [
          'A hospital uses AI to transcribe doctor–patient conversations, then stores the transcripts securely and removes phone numbers. Which capabilities are involved?',
          'يستخدم مستشفى الذكاء الاصطناعي لتفريغ محادثات الأطباء مع المرضى نصيًا، ثم يخزّن النصوص بأمان ويحذف أرقام الهواتف. ما القدرات المستخدمة؟',
        ],
        options: [
          ['Image generation and object detection', 'توليد الصور واكتشاف الأجسام'],
          ['Speech recognition and PII detection', 'التعرّف على الكلام واكتشاف البيانات الشخصية'],
          ['Speech synthesis and sentiment analysis', 'تركيب الكلام وتحليل المشاعر'],
          ['Image classification and summarization', 'تصنيف الصور والتلخيص'],
        ],
        correct: 1,
        explanation: [
          'Transcribing is speech-to-text; finding phone numbers to remove is PII detection.',
          'التفريغ النصي هو تحويل الكلام إلى نص، وإيجاد أرقام الهواتف لحذفها هو اكتشاف البيانات الشخصية.',
        ],
      },
      {
        question: [
          'What is a token in the context of language models?',
          'ما "الرمز" (Token) في سياق النماذج اللغوية؟',
        ],
        options: [
          ['A password used to log in to Azure', 'كلمة مرور لتسجيل الدخول إلى Azure'],
          ['A small piece of text, such as a word or part of a word', 'جزء صغير من النص مثل كلمة أو جزء من كلمة'],
          ['A picture inside a prompt', 'صورة داخل الأمر'],
          ['A type of database table', 'نوع من جداول قواعد البيانات'],
        ],
        correct: 1,
        explanation: [
          'Models split text into tokens — words or parts of words — and predict them one by one.',
          'تقسّم النماذج النص إلى رموز — كلمات أو أجزاء من كلمات — وتتنبأ بها واحدًا تلو الآخر.',
        ],
      },
      {
        question: [
          'A travel company wants an assistant that can check flight availability and book seats for customers. What should it build?',
          'تريد شركة سفر مساعدًا يتحقق من توفّر الرحلات ويحجز المقاعد للعملاء. ماذا يجب أن تبني؟',
        ],
        options: [
          ['An agent with tools for checking and booking flights', 'وكيلًا مزودًا بأدوات للتحقق من الرحلات وحجزها'],
          ['An OCR solution', 'حلًا للتعرّف الضوئي على الحروف'],
          ['An image classification model', 'نموذجًا لتصنيف الصور'],
          ['A sentiment analysis report', 'تقريرًا لتحليل المشاعر'],
        ],
        correct: 0,
        explanation: [
          'Taking actions like booking needs an agent that can call tools.',
          'تنفيذ أفعال مثل الحجز يحتاج إلى وكيل يستطيع استدعاء الأدوات.',
        ],
      },
      {
        question: [
          'Which task returns a box around each detected item in an image?',
          'أيّ مهمة تُرجع مربعًا حول كل عنصر مكتشف في الصورة؟',
        ],
        options: [
          ['Image classification', 'تصنيف الصور'],
          ['Object detection', 'اكتشاف الأجسام'],
          ['Summarization', 'التلخيص'],
          ['Speech synthesis', 'تركيب الكلام'],
        ],
        correct: 1,
        explanation: [
          'Object detection returns a label and a bounding box for each item.',
          'اكتشاف الأجسام يُرجع تصنيفًا ومربعًا محيطًا لكل عنصر.',
        ],
      },
      {
        question: [
          'A company receives emails in many languages and wants to route each one to the right team by language first. What should it use?',
          'تستقبل شركة رسائل بلغات كثيرة وتريد توجيه كل رسالة إلى الفريق المناسب حسب لغتها أولًا. ماذا تستخدم؟',
        ],
        options: [
          ['Language detection', 'اكتشاف اللغة'],
          ['Image generation', 'توليد الصور'],
          ['Object detection', 'اكتشاف الأجسام'],
          ['Speech synthesis', 'تركيب الكلام'],
        ],
        correct: 0,
        explanation: [
          'Language detection identifies which language a text is written in.',
          'اكتشاف اللغة يحدد اللغة التي كُتب بها النص.',
        ],
      },
      {
        question: [
          'Where in Foundry can you try a model with sample prompts before writing any code?',
          'أين يمكنك في Foundry تجربة نموذج بأوامر تجريبية قبل كتابة أي شيفرة؟',
        ],
        options: [
          ['In the playground', 'في ساحة التجربة (Playground)'],
          ['In the billing page', 'في صفحة الفوترة'],
          ['In the OCR settings', 'في إعدادات OCR'],
          ['It is not possible', 'غير ممكن'],
        ],
        correct: 0,
        explanation: [
          'The Foundry playground lets you chat with a deployed model and adjust its settings.',
          'تتيح ساحة التجربة في Foundry الدردشة مع نموذج منشور وتعديل إعداداته.',
        ],
      },
      {
        question: [
          'A bank wants to pull the account number and amount from photos of cheques into its system. Which Foundry Tool fits best?',
          'يريد بنك سحب رقم الحساب والمبلغ من صور الشيكات إلى نظامه. أيّ أدوات Foundry هي الأنسب؟',
        ],
        options: [
          ['Azure Speech', 'Azure Speech'],
          ['Azure Content Understanding', 'Azure Content Understanding'],
          ['An image-generation model', 'نموذج توليد صور'],
          ['A sentiment model', 'نموذج تحليل مشاعر'],
        ],
        correct: 1,
        explanation: [
          'Extracting specific fields from document images is Content Understanding\'s job.',
          'استخراج حقول محددة من صور المستندات هو عمل Content Understanding.',
        ],
      },
      {
        question: [
          'Making sure an AI system keeps working safely when it receives unusual or unexpected input relates to which principle?',
          'التأكد من أن نظام الذكاء الاصطناعي يستمر في العمل بأمان عند تلقي مدخلات غير معتادة أو غير متوقعة يتعلق بأيّ مبدأ؟',
        ],
        options: [
          ['Reliability and safety', 'الموثوقية والسلامة'],
          ['Inclusiveness', 'الشمولية'],
          ['Transparency', 'الشفافية'],
          ['Fairness', 'العدالة'],
        ],
        correct: 0,
        explanation: [
          'Reliability and safety is about behaving correctly and safely in all conditions.',
          'الموثوقية والسلامة تعني التصرف بشكل صحيح وآمن في جميع الظروف.',
        ],
      },
      {
        question: [
          'You want a model\'s replies to stay under about 100 words. Which setting helps most?',
          'تريد أن تبقى ردود النموذج في حدود 100 كلمة تقريبًا. أيّ إعداد يساعد أكثر؟',
        ],
        options: [
          ['Temperature', 'درجة الحرارة'],
          ['Max tokens', 'الحد الأقصى للرموز'],
          ['Image size', 'حجم الصورة'],
          ['Speech voice', 'صوت الكلام'],
        ],
        correct: 1,
        explanation: [
          'Max tokens limits the length of the generated answer.',
          'الحد الأقصى للرموز يحدد طول الإجابة المولّدة.',
        ],
      },
      {
        question: [
          'A news app shows a three-sentence version of each long article. Which technique is this?',
          'يعرض تطبيق أخبار نسخة من ثلاث جمل لكل مقال طويل. ما هذه التقنية؟',
        ],
        options: [
          ['Entity detection', 'اكتشاف الكيانات'],
          ['Summarization', 'التلخيص'],
          ['OCR', 'OCR'],
          ['Language detection', 'اكتشاف اللغة'],
        ],
        correct: 1,
        explanation: [
          'Summarization produces a shorter version that keeps the main points.',
          'التلخيص ينتج نسخة أقصر تحتفظ بالنقاط الرئيسية.',
        ],
      },
      {
        question: [
          'Which architecture are most modern large language models based on?',
          'على أيّ بنية تعتمد معظم النماذج اللغوية الكبيرة الحديثة؟',
        ],
        options: [
          ['Transformer', 'Transformer'],
          ['Spreadsheet', 'جدول بيانات'],
          ['Relational database', 'قاعدة بيانات علائقية'],
          ['OCR engine', 'محرك OCR'],
        ],
        correct: 0,
        explanation: [
          'The Transformer architecture is the foundation of most modern LLMs.',
          'بنية Transformer هي أساس معظم النماذج اللغوية الحديثة.',
        ],
      },
      {
        question: [
          'An app stores users\' voice recordings. Encrypting them and limiting who can access them supports which principle?',
          'يخزّن تطبيق تسجيلات صوتية للمستخدمين. تشفيرها وتقييد من يستطيع الوصول إليها يدعم أيّ مبدأ؟',
        ],
        options: [
          ['Privacy and security', 'الخصوصية والأمان'],
          ['Inclusiveness', 'الشمولية'],
          ['Fairness', 'العدالة'],
          ['Transparency', 'الشفافية'],
        ],
        correct: 0,
        explanation: [
          'Protecting personal data from unauthorised access is privacy and security.',
          'حماية البيانات الشخصية من الوصول غير المصرح به هي الخصوصية والأمان.',
        ],
      },
      {
        question: [
          'Which is the best example of a generative AI workload?',
          'أيّ مما يلي أفضل مثال على حمل ذكاء اصطناعي توليدي؟',
        ],
        options: [
          ['Counting cars in a photo', 'عدّ السيارات في صورة'],
          ['Writing a first draft of a product description from a few bullet points', 'كتابة مسودة أولى لوصف منتج من بضع نقاط'],
          ['Detecting the language of an email', 'اكتشاف لغة رسالة بريد'],
          ['Reading text from a street sign', 'قراءة نص من لافتة شارع'],
        ],
        correct: 1,
        explanation: [
          'Creating new content (a written description) is generative AI.',
          'إنشاء محتوى جديد (وصف مكتوب) هو ذكاء اصطناعي توليدي.',
        ],
      },
    ],
  },
];
