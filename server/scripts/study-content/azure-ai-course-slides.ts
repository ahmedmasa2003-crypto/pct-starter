// Original slide summaries for the Azure AI Fundamentals course, written by
// the PCT team in simple English and Arabic. They summarise the public AI-901
// skills outline; nothing is copied from Microsoft slides, videos or exams.

export type Bilingual = readonly [en: string, ar: string];
// [title, body] pairs; body lines are separated by "\n".
export type SlideDef = readonly [title: Bilingual, body: Bilingual];

export const SLIDES_AI_CONCEPTS: readonly SlideDef[] = [
  [
    ['What is AI?', 'ما هو الذكاء الاصطناعي؟'],
    [
      'AI is software that imitates human abilities.\nIt can understand language, see images and make predictions.\nIt learns patterns from data instead of following only fixed rules.',
      'الذكاء الاصطناعي برمجيات تحاكي قدرات بشرية.\nيستطيع فهم اللغة ورؤية الصور والتنبؤ.\nيتعلم الأنماط من البيانات بدل الاعتماد على قواعد ثابتة فقط.',
    ],
  ],
  [
    ['Common AI workloads', 'أحمال الذكاء الاصطناعي الشائعة'],
    [
      'Generative AI and agents: create content and take actions.\nText analysis and speech: understand and produce language.\nComputer vision and information extraction: understand images and documents.',
      'الذكاء التوليدي والوكلاء: إنشاء محتوى وتنفيذ إجراءات.\nتحليل النصوص والكلام: فهم اللغة وإنتاجها.\nالرؤية الحاسوبية واستخراج المعلومات: فهم الصور والمستندات.',
    ],
  ],
  [
    ['Microsoft Foundry', 'منصة Microsoft Foundry'],
    [
      'Foundry is Azure\'s platform for building AI apps and agents.\nIt offers a catalogue of models you can try and deploy.\nIt also offers ready-made Foundry Tools such as Language, Speech and Content Understanding.',
      'Foundry منصة Azure لبناء تطبيقات ووكلاء الذكاء الاصطناعي.\nتوفّر كتالوجًا من النماذج يمكنك تجربتها ونشرها.\nوتوفّر أدوات جاهزة مثل Language وSpeech وContent Understanding.',
    ],
  ],
  [
    ['Responsible AI (1/2)', 'الذكاء الاصطناعي المسؤول (1/2)'],
    [
      'Fairness: treat all people fairly.\nReliability and safety: work correctly, even with unusual input.\nPrivacy and security: protect personal data.',
      'العدالة: معاملة جميع الناس بإنصاف.\nالموثوقية والسلامة: العمل بشكل صحيح حتى مع مدخلات غير معتادة.\nالخصوصية والأمان: حماية البيانات الشخصية.',
    ],
  ],
  [
    ['Responsible AI (2/2)', 'الذكاء الاصطناعي المسؤول (2/2)'],
    [
      'Inclusiveness: work for everyone, including people with disabilities.\nTransparency: people understand what the system does and its limits.\nAccountability: humans stay responsible for the AI.',
      'الشمولية: العمل للجميع ومنهم ذوو الإعاقة.\nالشفافية: يفهم الناس ما يفعله النظام وحدوده.\nالمساءلة: يبقى البشر مسؤولين عن الذكاء الاصطناعي.',
    ],
  ],
  [
    ['Quick recap', 'مراجعة سريعة'],
    [
      'Know the five workload groups and what each does.\nKnow Foundry is the place to build and test.\nBe able to match a problem to one of the six responsible AI principles.',
      'اعرف مجموعات الأحمال الخمس ووظيفة كل منها.\nاعرف أن Foundry هي مكان البناء والتجربة.\nاربط أي مشكلة بأحد مبادئ الذكاء المسؤول الستة.',
    ],
  ],
];

export const SLIDES_GENERATIVE: readonly SlideDef[] = [
  [
    ['What is generative AI?', 'ما هو الذكاء الاصطناعي التوليدي؟'],
    [
      'Generative AI creates new content: text, images, code or audio.\nIt learns patterns from huge amounts of example data.\nIt predicts what should come next, step by step.',
      'الذكاء التوليدي ينشئ محتوى جديدًا: نصوصًا أو صورًا أو شيفرات أو صوتًا.\nيتعلم الأنماط من كميات ضخمة من الأمثلة.\nيتوقع ما يجب أن يأتي لاحقًا خطوة بخطوة.',
    ],
  ],
  [
    ['Language models and tokens', 'النماذج اللغوية والرموز'],
    [
      'A language model reads and writes text.\nText is split into small pieces called tokens (words or parts of words).\nMost modern large models use the transformer architecture.',
      'النموذج اللغوي يقرأ النص ويكتبه.\nيُقسَّم النص إلى قطع صغيرة تسمى رموزًا (كلمات أو أجزاء كلمات).\nمعظم النماذج الكبيرة الحديثة تعتمد على بنية المحوّلات (Transformer).',
    ],
  ],
  [
    ['Writing good prompts', 'كتابة أوامر جيدة'],
    [
      'A prompt is the instruction you give the model.\nBe clear: say the task, the format and the audience.\nA system prompt sets the model\'s role and rules; the user prompt asks the question.',
      'الأمر (Prompt) هو التعليمات التي تعطيها للنموذج.\nكن واضحًا: حدّد المهمة والصيغة والجمهور.\nأمر النظام يحدد دور النموذج وقواعده، وأمر المستخدم يطرح السؤال.',
    ],
  ],
  [
    ['Model settings', 'إعدادات النموذج'],
    [
      'Temperature: higher is more creative, lower is more predictable.\nMaximum tokens: limits how long the answer can be.\nTry settings in the Foundry playground before writing code.',
      'درجة الحرارة: الأعلى أكثر إبداعًا والأدنى أكثر قابلية للتنبؤ.\nالحد الأقصى للرموز: يحدد طول الإجابة.\nجرّب الإعدادات في ساحة تجربة Foundry قبل كتابة الشيفرة.',
    ],
  ],
  [
    ['AI agents', 'وكلاء الذكاء الاصطناعي'],
    [
      'An agent uses a model to decide what to do and then acts.\nIt can call tools, such as checking flights or booking seats.\nA person stays in control of what the agent is allowed to do.',
      'الوكيل يستخدم نموذجًا ليقرر ما يفعله ثم ينفّذ.\nيستطيع استدعاء أدوات، مثل التحقق من الرحلات وحجز المقاعد.\nيبقى الإنسان متحكمًا فيما يُسمح للوكيل بفعله.',
    ],
  ],
  [
    ['Safe generative AI', 'ذكاء توليدي آمن'],
    [
      'Models can be wrong or produce harmful content.\nUse content filters and clear instructions to reduce risk.\nCheck important answers; do not trust output blindly.',
      'قد تخطئ النماذج أو تنتج محتوى ضارًا.\nاستخدم مرشحات المحتوى وتعليمات واضحة لتقليل المخاطر.\nتحقق من الإجابات المهمة ولا تثق بالمخرجات دون مراجعة.',
    ],
  ],
];

export const SLIDES_TEXT: readonly SlideDef[] = [
  [
    ['What is text analysis?', 'ما هو تحليل النصوص؟'],
    [
      'Text analysis finds useful information inside written text.\nIt is also called natural language processing (NLP).\nIn Azure it is offered by the Language tool in Foundry.',
      'تحليل النصوص يستخرج معلومات مفيدة من الكتابة.\nويسمى أيضًا معالجة اللغة الطبيعية (NLP).\nفي Azure تقدمه أداة Language في Foundry.',
    ],
  ],
  [
    ['Key phrases and entities', 'العبارات المهمة والكيانات'],
    [
      'Key phrase extraction finds the main topics, like "delivery" or "price".\nEntity recognition finds names, places, dates and amounts.\nExample: in "Sara flew to Riyadh on 5 March" the entities are Sara, Riyadh and 5 March.',
      'استخراج العبارات المهمة يجد الموضوعات الرئيسية مثل "التوصيل" أو "السعر".\nالتعرف على الكيانات يجد الأسماء والأماكن والتواريخ والمبالغ.\nمثال: في "سافرت سارة إلى الرياض في 5 مارس" الكيانات: سارة والرياض و5 مارس.',
    ],
  ],
  [
    ['Sentiment and language', 'المشاعر واللغة'],
    [
      'Sentiment analysis says if text is positive, negative or neutral.\nLanguage detection tells which language a text is written in.\nUseful for sorting thousands of reviews or emails.',
      'تحليل المشاعر يحدد هل النص إيجابي أو سلبي أو محايد.\nاكتشاف اللغة يحدد لغة كتابة النص.\nمفيد لفرز آلاف المراجعات أو الرسائل.',
    ],
  ],
  [
    ['Summarising and translating', 'التلخيص والترجمة'],
    [
      'Summarisation shortens a long text and keeps the main points.\nTranslation converts text from one language to another.\nBoth can be done by Foundry Tools or by a language model.',
      'التلخيص يختصر نصًا طويلًا مع إبقاء النقاط الرئيسية.\nالترجمة تحوّل النص من لغة إلى أخرى.\nيمكن تنفيذهما بأدوات Foundry أو بنموذج لغوي.',
    ],
  ],
  [
    ['Quick recap', 'مراجعة سريعة'],
    [
      'Match each task to its name: entities, key phrases, sentiment, language detection, summary.\nThe Language tool does these without you training a model.\nRemember the example sentences; the exam uses similar ideas.',
      'اربط كل مهمة باسمها: كيانات، عبارات مهمة، مشاعر، اكتشاف لغة، تلخيص.\nأداة Language تنفذها دون أن تدرّب نموذجًا.\nتذكّر الأمثلة؛ فالاختبار يستخدم أفكارًا مشابهة.',
    ],
  ],
];

export const SLIDES_SPEECH: readonly SlideDef[] = [
  [
    ['What is AI speech?', 'ما هو الكلام في الذكاء الاصطناعي؟'],
    [
      'Speech AI connects spoken language and text.\nIn Azure it is offered by the Speech tool in Foundry.\nTwo main directions: speech to text and text to speech.',
      'ذكاء الكلام يربط اللغة المنطوقة بالنص.\nفي Azure تقدمه أداة Speech في Foundry.\nاتجاهان رئيسيان: الكلام إلى نص والنص إلى كلام.',
    ],
  ],
  [
    ['Speech to text', 'الكلام إلى نص'],
    [
      'Also called speech recognition or transcription.\nUse it for live captions, meeting notes and voice commands.\nA university adding live captions to lectures needs this.',
      'ويسمى أيضًا التعرف على الكلام أو التفريغ.\nيُستخدم للترجمة النصية المباشرة وملاحظات الاجتماعات والأوامر الصوتية.\nجامعة تضيف ترجمة نصية مباشرة لمحاضراتها تحتاج إليه.',
    ],
  ],
  [
    ['Text to speech', 'النص إلى كلام'],
    [
      'Also called speech synthesis.\nThe computer reads text aloud with a natural-sounding voice.\nA navigation app reading directions to the driver uses this.',
      'ويسمى أيضًا تخليق الكلام.\nيقرأ الحاسوب النص بصوت طبيعي.\nتطبيق الملاحة الذي يقرأ التوجيهات للسائق يستخدمه.',
    ],
  ],
  [
    ['Speech translation', 'ترجمة الكلام'],
    [
      'Speech translation turns speech in one language into text or speech in another.\nIt combines recognition, translation and synthesis.\nGood for multilingual meetings and travel apps.',
      'ترجمة الكلام تحوّل كلامًا بلغة إلى نص أو كلام بلغة أخرى.\nتجمع بين التعرف والترجمة والتخليق.\nمفيدة للاجتماعات متعددة اللغات وتطبيقات السفر.',
    ],
  ],
  [
    ['Quick recap', 'مراجعة سريعة'],
    [
      'Speech to text = transcribe. Text to speech = read aloud.\nThe Speech tool covers both.\nSpoken data is personal data: protect it (privacy and security).',
      'الكلام إلى نص = تفريغ. النص إلى كلام = قراءة بصوت مسموع.\nأداة Speech تغطي الاثنين.\nالبيانات الصوتية بيانات شخصية: احمِها (الخصوصية والأمان).',
    ],
  ],
];

export const SLIDES_VISION: readonly SlideDef[] = [
  [
    ['What is computer vision?', 'ما هي الرؤية الحاسوبية؟'],
    [
      'Computer vision lets software understand images and video.\nIt turns pixels into useful information.\nIn Azure it is offered by the Vision tools in Foundry.',
      'الرؤية الحاسوبية تمكّن البرمجيات من فهم الصور والفيديو.\nتحوّل البكسلات إلى معلومات مفيدة.\nفي Azure تقدمها أدوات Vision في Foundry.',
    ],
  ],
  [
    ['Image classification', 'تصنيف الصور'],
    [
      'Classification gives the whole picture one label.\nExample: sort photos into "food", "landscape" or "people".\nIt does not say where things are in the picture.',
      'التصنيف يعطي الصورة كاملةً تسمية واحدة.\nمثال: فرز الصور إلى "طعام" و"مناظر" و"أشخاص".\nلا يحدد مكان الأشياء داخل الصورة.',
    ],
  ],
  [
    ['Object detection', 'اكتشاف الأجسام'],
    [
      'Detection finds each object and returns a box around it.\nExample: a parking app marking every car in a photo.\nClassification = what is in the image; detection = what and where.',
      'الاكتشاف يجد كل جسم ويُرجع مربعًا حوله.\nمثال: تطبيق مواقف يحدد كل سيارة في صورة.\nالتصنيف = ما في الصورة؛ الاكتشاف = ما هو وأين.',
    ],
  ],
  [
    ['Reading text: OCR', 'قراءة النص: OCR'],
    [
      'OCR (optical character recognition) reads printed or handwritten text in images.\nExample: reading street signs or a scanned page.\nThe output is text you can search and store.',
      'OCR (التعرف الضوئي على الحروف) يقرأ النص المطبوع أو المكتوب بخط اليد في الصور.\nمثال: قراءة لافتات الشوارع أو صفحة ممسوحة.\nالناتج نص يمكن البحث فيه وحفظه.',
    ],
  ],
  [
    ['Multimodal and image generation', 'النماذج متعددة الوسائط وتوليد الصور'],
    [
      'A multimodal model understands more than one kind of input, like a photo plus a question.\nExample: upload a photo of a broken part and ask what seems damaged.\nImage-generation models create new pictures from a text description.',
      'النموذج متعدد الوسائط يفهم أكثر من نوع من المدخلات، كصورة مع سؤال.\nمثال: ترفع صورة قطعة معطلة وتسأل ما الذي يبدو تالفًا.\nنماذج توليد الصور تنشئ صورًا جديدة من وصف نصي.',
    ],
  ],
  [
    ['Quick recap', 'مراجعة سريعة'],
    [
      'Classify = one label. Detect = boxes. OCR = read text.\nMultimodal = several input types. Generation = new images.\nChoose the task from the problem described.',
      'صنّف = تسمية واحدة. اكتشف = مربعات. OCR = قراءة نص.\nمتعدد الوسائط = عدة أنواع مدخلات. التوليد = صور جديدة.\nاختر المهمة من وصف المشكلة.',
    ],
  ],
];

export const SLIDES_EXTRACTION: readonly SlideDef[] = [
  [
    ['What is information extraction?', 'ما هو استخراج المعلومات؟'],
    [
      'It pulls structured data out of messy content.\nExamples: totals and dates from invoices, account numbers from cheques.\nSources can be documents, images, audio and video.',
      'يسحب بيانات منظّمة من محتوى غير منظّم.\nأمثلة: الإجماليات والتواريخ من الفواتير، وأرقام الحسابات من الشيكات.\nقد تكون المصادر مستندات أو صورًا أو صوتًا أو فيديو.',
    ],
  ],
  [
    ['Why not just OCR?', 'لماذا لا يكفي OCR؟'],
    [
      'OCR gives you all the text, but you must still find the right values.\nExtraction returns named fields, like "InvoiceTotal", ready for a database.\nThat saves manual typing and mistakes.',
      'OCR يعطيك كل النص لكن عليك إيجاد القيم الصحيحة.\nالاستخراج يعيد حقولًا مسماة مثل "إجمالي الفاتورة" جاهزة لقاعدة البيانات.\nوهذا يوفّر الإدخال اليدوي ويقلل الأخطاء.',
    ],
  ],
  [
    ['Azure Content Understanding', 'أداة Azure Content Understanding'],
    [
      'The Foundry Tool for extracting structured fields from documents, images, audio and video.\nYou describe the fields you want; the tool fills them in.\nOne tool for many content types.',
      'أداة Foundry لاستخراج حقول منظّمة من المستندات والصور والصوت والفيديو.\nتصف الحقول التي تريدها وتملؤها الأداة.\nأداة واحدة لأنواع محتوى كثيرة.',
    ],
  ],
  [
    ['Audio and video', 'الصوت والفيديو'],
    [
      'From a call recording you can extract a summary and the topics discussed.\nFrom a video you can extract scenes and key moments.\nThe same field idea applies to every content type.',
      'من تسجيل مكالمة يمكنك استخراج ملخص والموضوعات المناقشة.\nمن فيديو يمكنك استخراج المشاهد واللحظات الأساسية.\nفكرة الحقول نفسها تنطبق على كل أنواع المحتوى.',
    ],
  ],
  [
    ['Quick recap', 'مراجعة سريعة'],
    [
      'Extraction = structured fields, not just text.\nContent Understanding handles documents, images, audio and video.\nLook for words like "fields", "invoice", "form" in exam scenarios.',
      'الاستخراج = حقول منظّمة وليس نصًا فقط.\nContent Understanding يتعامل مع المستندات والصور والصوت والفيديو.\nابحث عن كلمات مثل "حقول" و"فاتورة" و"نموذج" في سيناريوهات الاختبار.',
    ],
  ],
];

export const SLIDES_EXAM: readonly SlideDef[] = [
  [
    ['How to use the practice quizzes', 'كيف تستفيد من الاختبارات التجريبية'],
    [
      'Read every explanation, also for the answers you got right.\nRetry until you reach 70% or more; PCT keeps your best score.\nThese are original questions, not real exam questions.',
      'اقرأ كل شرح، حتى للإجابات التي أصبت فيها.\nأعد المحاولة حتى تبلغ 70% أو أكثر؛ يحتفظ PCT بأفضل نتيجة.\nهذه أسئلة أصلية وليست أسئلة الاختبار الحقيقي.',
    ],
  ],
  [
    ['Recap: AI concepts', 'مراجعة: مفاهيم الذكاء الاصطناعي'],
    [
      'Five workload groups and the Foundry platform.\nSix responsible AI principles: fairness, reliability and safety, privacy and security, inclusiveness, transparency, accountability.',
      'مجموعات الأحمال الخمس ومنصة Foundry.\nمبادئ الذكاء المسؤول الستة: العدالة، الموثوقية والسلامة، الخصوصية والأمان، الشمولية، الشفافية، المساءلة.',
    ],
  ],
  [
    ['Recap: generative AI', 'مراجعة: الذكاء التوليدي'],
    [
      'Tokens, transformers, prompts, temperature and maximum tokens.\nAgents decide and call tools.\nSafety: filters, instructions and human checks.',
      'الرموز والمحوّلات والأوامر ودرجة الحرارة والحد الأقصى للرموز.\nالوكلاء يقررون ويستدعون أدوات.\nالسلامة: مرشحات وتعليمات ومراجعة بشرية.',
    ],
  ],
  [
    ['Recap: language and speech', 'مراجعة: اللغة والكلام'],
    [
      'Entities, key phrases, sentiment, language detection, summary, translation.\nSpeech to text and text to speech.',
      'الكيانات والعبارات المهمة والمشاعر واكتشاف اللغة والتلخيص والترجمة.\nالكلام إلى نص والنص إلى كلام.',
    ],
  ],
  [
    ['Recap: vision and extraction', 'مراجعة: الرؤية والاستخراج'],
    [
      'Classification, detection, OCR, multimodal models, image generation.\nContent Understanding extracts structured fields from documents, images, audio and video.',
      'التصنيف والاكتشاف وOCR والنماذج متعددة الوسائط وتوليد الصور.\nContent Understanding يستخرج حقولًا منظّمة من المستندات والصور والصوت والفيديو.',
    ],
  ],
  [
    ['Next steps', 'الخطوات التالية'],
    [
      'Finish the two practice quizzes below.\nWhen every chapter is complete, your course is sent for review and then you can get your PCT certificate.\nWhen ready, book the official exam with Microsoft.',
      'أنهِ الاختبارين التجريبيين أدناه.\nعند إكمال كل الفصول يُرسل مساقك للمراجعة ثم تحصل على شهادة PCT.\nعندما تكون جاهزًا، احجز الاختبار الرسمي لدى Microsoft.',
    ],
  ],
];
