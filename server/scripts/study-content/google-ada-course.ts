// Structured course for "Google Advanced Data Analytics Certificate".
// Videos: the official "Grow with Google" channel (the certificate's own course
// videos, ids checked with YouTube oEmbed). Slides and questions are original.
import { q, quiz, slide, slides, video, type CourseDef } from './course-types';

const CERT = 'https://grow.google/certificates/advanced-data-analytics/';
const COURSERA = 'https://www.coursera.org/professional-certificates/google-advanced-data-analytics';

export const GOOGLE_ADA_CERT_NAME = 'Google Advanced Data Analytics Certificate';

export const GOOGLE_ADA_COURSE: CourseDef = {
  certName: GOOGLE_ADA_CERT_NAME,
  chapters: [
    {
      title: ['Foundations of data science', 'أساسيات علم البيانات'],
      lessons: [
        video(['The role of data professionals', 'دور المتخصصين في البيانات'], '3qTaSoH_WtA', 9, CERT),
        video(['Two categories of data careers', 'فئتان من المسارات المهنية للبيانات'], 'C1RJ1oFW874', 8, CERT),
        video(['Data science for beginners (full course)', 'علم البيانات للمبتدئين (المساق كاملًا)'], '4DlsTsqpY84', 99, COURSERA),
        slides(['Foundations: summary slides', 'الأساسيات: شرائح ملخصة'], [
          slide('What data scientists do', 'ماذا يفعل عالم البيانات', 'They turn data into decisions.\nThey collect, clean, analyse and explain data.\nThey work with teams, not alone.', 'يحوّلون البيانات إلى قرارات.\nيجمعون البيانات وينظّفونها ويحلّلونها ويشرحونها.\nيعملون ضمن فرق وليس منفردين.'),
          slide('The PACE workflow', 'سير عمل PACE', 'Plan: understand the goal and the data.\nAnalyze: explore and clean the data.\nConstruct: build models.\nExecute: share results and act on feedback.', 'خطّط: افهم الهدف والبيانات.\nحلّل: استكشف البيانات ونظّفها.\nابنِ: أنشئ النماذج.\nنفّذ: شارك النتائج وتصرّف وفق الملاحظات.'),
          slide('Data ethics and privacy', 'أخلاقيات البيانات والخصوصية', 'Collect only what you need.\nProtect personal information.\nCheck data and models for bias.', 'اجمع ما تحتاجه فقط.\nاحمِ المعلومات الشخصية.\nافحص البيانات والنماذج بحثًا عن التحيّز.'),
          slide('Working with stakeholders', 'العمل مع أصحاب المصلحة', 'Ask what decision the analysis will support.\nExplain results in plain words.\nAgree on deadlines and what "done" means.', 'اسأل عن القرار الذي سيدعمه التحليل.\nاشرح النتائج بكلمات بسيطة.\nاتفق على المواعيد ومعنى "الإنجاز".'),
          slide('Quick recap', 'مراجعة سريعة', 'Remember PACE and its four steps.\nEthics and privacy apply to every project.\nGood communication is part of the job.', 'تذكّر PACE وخطواته الأربع.\nالأخلاقيات والخصوصية تنطبق على كل مشروع.\nالتواصل الجيد جزء من العمل.'),
        ], CERT),
        quiz(['Quiz: foundations', 'اختبار: الأساسيات'], [
          q(['In the PACE workflow, which step is mainly about building models?', 'في سير عمل PACE، أيّ خطوة تتعلق أساسًا ببناء النماذج؟'], [['Construct', 'ابنِ (Construct)'], ['Plan', 'خطّط (Plan)'], ['Execute', 'نفّذ (Execute)'], ['Analyze', 'حلّل (Analyze)']], 0, ['Construct is where models are built.', 'مرحلة البناء هي التي تُنشأ فيها النماذج.']),
          q(['Which action best respects data privacy?', 'أيّ إجراء يحترم خصوصية البيانات أكثر؟'], [['Collect only the data the project needs', 'جمع البيانات التي يحتاجها المشروع فقط'], ['Keep every customer detail just in case', 'الاحتفاظ بكل تفاصيل العملاء تحسبًا'], ['Share raw personal data by email', 'مشاركة بيانات شخصية خام بالبريد'], ['Publish names in a report', 'نشر الأسماء في تقرير']], 0, ['Collect the minimum needed and protect it.', 'اجمع الحد الأدنى اللازم واحمِه.']),
          q(['A manager asks "so what?" after your analysis. What should you add?', 'يسأل مدير "وماذا بعد؟" عقب تحليلك. ماذا يجب أن تضيف؟'], [['The decision or action the results support', 'القرار أو الإجراء الذي تدعمه النتائج'], ['More code', 'مزيدًا من الشيفرة'], ['A longer data table', 'جدول بيانات أطول'], ['A new data source only', 'مصدر بيانات جديد فقط']], 0, ['Results matter when they lead to a decision.', 'تكون النتائج مهمة عندما تقود إلى قرار.']),
          q(['In PACE, sharing results and responding to feedback happens in…', 'في PACE، مشاركة النتائج والاستجابة للملاحظات تحدث في…'], [['Execute', 'التنفيذ (Execute)'], ['Plan', 'التخطيط (Plan)'], ['Analyze', 'التحليل (Analyze)'], ['Construct', 'البناء (Construct)']], 0, ['Execute is the delivery and feedback step.', 'التنفيذ هو خطوة التسليم والملاحظات.']),
          q(['A model gives worse results for one group of people. Which concern is this?', 'يعطي نموذج نتائج أسوأ لفئة من الناس. ما هذا القلق؟'], [['Bias and fairness', 'التحيّز والعدالة'], ['File size', 'حجم الملف'], ['Chart colours', 'ألوان الرسم'], ['Server speed', 'سرعة الخادم']], 0, ['Unequal results across groups point to bias.', 'تفاوت النتائج بين الفئات يشير إلى تحيّز.']),
        ], CERT),
      ],
    },
    {
      title: ['Python for data analysis', 'بايثون لتحليل البيانات'],
      lessons: [
        video(['Python for beginners (full course)', 'بايثون للمبتدئين (المساق كاملًا)'], 'sPyZALF1tPc', 214, COURSERA),
        slides(['Python: summary slides', 'بايثون: شرائح ملخصة'], [
          slide('Why Python?', 'لماذا بايثون؟', 'Simple to read and widely used in data work.\nRich libraries for data and charts.\nWorks in notebooks that mix code and notes.', 'سهلة القراءة وواسعة الاستخدام في البيانات.\nمكتبات غنية للبيانات والرسوم.\nتعمل في دفاتر تمزج الشيفرة بالملاحظات.'),
          slide('Variables and data types', 'المتغيرات وأنواع البيانات', 'Numbers (int, float), text (str), True/False (bool).\nLists hold ordered items; dictionaries hold key-value pairs.\nUse type() to check what you have.', 'أعداد (int, float) ونصوص (str) وقيم منطقية (bool).\nالقوائم تحفظ عناصر مرتبة والقواميس تحفظ أزواج مفتاح-قيمة.\nاستخدم type() لمعرفة النوع.'),
          slide('Loops and conditions', 'الحلقات والشروط', 'if / elif / else choose what to run.\nfor loops repeat over a list.\nFunctions package code so you can reuse it.', 'if / elif / else تختار ما سيُنفَّذ.\nحلقات for تكرّر على قائمة.\nالدوال تغلّف الشيفرة لإعادة استخدامها.'),
          slide('pandas and NumPy', 'pandas وNumPy', 'NumPy does fast maths on arrays.\npandas gives you tables called DataFrames.\nSelect, filter, group and join data with a few lines.', 'NumPy تجري عمليات رياضية سريعة على المصفوفات.\npandas تعطيك جداول تسمى DataFrame.\nاختر وصفِّ وجمّع وادمج البيانات بأسطر قليلة.'),
          slide('Quick recap', 'مراجعة سريعة', 'Know the basic types and a list versus a dictionary.\nA DataFrame is a table in pandas.\nPractice by running small examples.', 'اعرف الأنواع الأساسية والفرق بين القائمة والقاموس.\nDataFrame هو جدول في pandas.\nتدرّب بتشغيل أمثلة صغيرة.'),
        ], COURSERA),
        quiz(['Quiz: Python', 'اختبار: بايثون'], [
          q(['Which Python structure stores key-value pairs?', 'أيّ بنية في بايثون تخزّن أزواج مفتاح-قيمة؟'], [['Dictionary', 'القاموس (dict)'], ['List', 'القائمة (list)'], ['Float', 'العدد العشري'], ['Boolean', 'القيمة المنطقية']], 0, ['A dictionary maps keys to values.', 'القاموس يربط المفاتيح بالقيم.']),
          q(['Which library gives you tables called DataFrames?', 'أيّ مكتبة تعطيك جداول تسمى DataFrame؟'], [['pandas', 'pandas'], ['NumPy only', 'NumPy فقط'], ['random', 'random'], ['os', 'os']], 0, ['DataFrames are the main table type in pandas.', 'DataFrame هو نوع الجدول الأساسي في pandas.']),
          q(['You want to repeat a step for every item in a list. What do you use?', 'تريد تكرار خطوة لكل عنصر في قائمة. ماذا تستخدم؟'], [['A for loop', 'حلقة for'], ['An import statement', 'عبارة import'], ['A comment', 'تعليق'], ['A tuple only', 'tuple فقط']], 0, ['for loops iterate over items.', 'حلقات for تمرّ على العناصر.']),
          q(['What is the main purpose of a function?', 'ما الغرض الرئيسي من الدالة؟'], [['Package code so it can be reused', 'تغليف الشيفرة لإعادة استخدامها'], ['Store a table', 'تخزين جدول'], ['Draw a chart only', 'رسم مخطط فقط'], ['Delete a file', 'حذف ملف']], 0, ['Functions avoid repeating the same code.', 'الدوال تجنّب تكرار الشيفرة نفسها.']),
          q(['"price" is stored as text like "12.5". What should you do before doing maths?', 'القيمة "price" مخزّنة كنص مثل "12.5". ماذا تفعل قبل العمليات الحسابية؟'], [['Convert it to a number (float)', 'تحويلها إلى عدد (float)'], ['Delete the column', 'حذف العمود'], ['Sort it A–Z', 'ترتيبها أبجديًا'], ['Rename the file', 'إعادة تسمية الملف']], 0, ['Maths needs numeric types.', 'العمليات الحسابية تحتاج أنواعًا رقمية.']),
        ], COURSERA),
      ],
    },
    {
      title: ['Translate data into insights', 'تحويل البيانات إلى رؤى'],
      lessons: [
        video(['Translate data into insights (full course)', 'تحويل البيانات إلى رؤى (المساق كاملًا)'], 'e5RLjJvTt_w', 227, COURSERA),
        slides(['Exploring data: summary slides', 'استكشاف البيانات: شرائح ملخصة'], [
          slide('Exploratory data analysis (EDA)', 'التحليل الاستكشافي للبيانات (EDA)', 'EDA means getting to know the data before modelling.\nLook at size, types, ranges and patterns.\nIt reveals problems early.', 'EDA تعني التعرّف على البيانات قبل النمذجة.\nانظر إلى الحجم والأنواع والمدى والأنماط.\nوهي تكشف المشكلات مبكرًا.'),
          slide('Structuring data', 'هيكلة البيانات', 'Sort, filter, group and join tables.\nDecide which columns answer the question.\nKeep notes on every change.', 'رتّب وصفِّ وجمّع وادمج الجداول.\nحدّد الأعمدة التي تجيب عن السؤال.\nدوّن ملاحظات عن كل تغيير.'),
          slide('Cleaning data', 'تنظيف البيانات', 'Missing values: remove, fill or flag them.\nDuplicates and typing mistakes distort results.\nOutliers: check if they are errors or real.', 'القيم المفقودة: احذفها أو املأها أو علّمها.\nالتكرارات والأخطاء الإملائية تشوّه النتائج.\nالقيم الشاذة: تحقّق هل هي أخطاء أم حقيقية.'),
          slide('Visualising data', 'تصوير البيانات', 'Histogram: spread of one number.\nScatter plot: relation between two numbers.\nBar chart: compare categories.', 'المدرّج التكراري: توزيع رقم واحد.\nمخطط التشتت: العلاقة بين رقمين.\nالأعمدة: مقارنة الفئات.'),
          slide('Telling the story', 'رواية القصة', 'Lead with the finding, then the proof.\nOne message per chart.\nUse plain language for your audience.', 'ابدأ بالنتيجة ثم الدليل.\nرسالة واحدة لكل مخطط.\nاستخدم لغة بسيطة تناسب جمهورك.'),
        ], COURSERA),
        quiz(['Quiz: exploring and cleaning data', 'اختبار: استكشاف البيانات وتنظيفها'], [
          q(['Which chart best shows the relationship between two numbers?', 'أيّ مخطط يبيّن العلاقة بين رقمين بأفضل شكل؟'], [['Scatter plot', 'مخطط التشتت'], ['Pie chart', 'المخطط الدائري'], ['Bar chart of categories', 'أعمدة الفئات'], ['Word list', 'قائمة كلمات']], 0, ['Scatter plots show how two numeric variables move together.', 'مخططات التشتت تبيّن كيف يتحرك متغيّران رقميان معًا.']),
          q(['What is the main goal of exploratory data analysis?', 'ما الهدف الرئيسي من التحليل الاستكشافي؟'], [['Understand the data and find problems before modelling', 'فهم البيانات وإيجاد المشكلات قبل النمذجة'], ['Deploy the model', 'نشر النموذج'], ['Delete all outliers', 'حذف كل القيم الشاذة'], ['Write the final report only', 'كتابة التقرير النهائي فقط']], 0, ['EDA comes first to understand and check the data.', 'تأتي EDA أولًا لفهم البيانات وفحصها.']),
          q(['You find an extreme value in a column. What should you do first?', 'وجدت قيمة متطرفة في عمود. ماذا تفعل أولًا؟'], [['Check whether it is an error or a real value', 'تحقّق هل هي خطأ أم قيمة حقيقية'], ['Always delete it', 'تحذفها دائمًا'], ['Ignore it', 'تتجاهلها'], ['Double it', 'تضاعفها']], 0, ['Outliers can be real. Investigate before removing.', 'قد تكون القيم الشاذة حقيقية. افحص قبل الحذف.']),
          q(['Which chart shows how one numeric variable is spread out?', 'أيّ مخطط يبيّن توزيع متغيّر رقمي واحد؟'], [['Histogram', 'المدرّج التكراري'], ['Scatter plot', 'مخطط التشتت'], ['Line of best fit', 'خط أفضل ملاءمة'], ['Table of names', 'جدول أسماء']], 0, ['A histogram shows the distribution of one variable.', 'المدرّج يبيّن توزيع متغيّر واحد.']),
          q(['When presenting to executives, what should come first?', 'عند العرض على المدراء، ما الذي يأتي أولًا؟'], [['The main finding', 'النتيجة الرئيسية'], ['All the code', 'كل الشيفرة'], ['Every cleaning step', 'كل خطوات التنظيف'], ['The raw file', 'الملف الخام']], 0, ['Lead with the insight, then support it.', 'ابدأ بالرؤية ثم ادعمها.']),
        ], COURSERA),
      ],
    },
    {
      title: ['Statistics and hypothesis testing', 'الإحصاء واختبار الفرضيات'],
      lessons: [
        video(['The vital role of statistics (full course)', 'الدور الحيوي للإحصاء (المساق كاملًا)'], 'RjayA3jyXyo', 293, COURSERA),
        slides(['Statistics: summary slides', 'الإحصاء: شرائح ملخصة'], [
          slide('Descriptive statistics', 'الإحصاء الوصفي', 'Mean, median and mode describe the centre.\nRange and standard deviation describe the spread.\nThe median resists extreme values.', 'المتوسط والوسيط والمنوال تصف المركز.\nالمدى والانحراف المعياري يصفان التشتت.\nالوسيط لا يتأثر بالقيم المتطرفة.'),
          slide('Probability basics', 'أساسيات الاحتمال', 'Probability is between 0 and 1.\nIndependent events do not affect each other.\nThe normal curve (bell shape) appears in many datasets.', 'الاحتمال بين 0 و1.\nالأحداث المستقلة لا تؤثر في بعضها.\nالمنحنى الطبيعي (الجرس) يظهر في بيانات كثيرة.'),
          slide('Sampling', 'أخذ العينات', 'A sample is a part of the population.\nRandom samples avoid bias.\nBigger samples give more reliable estimates.', 'العينة جزء من المجتمع.\nالعينات العشوائية تتجنب التحيّز.\nالعينات الأكبر تعطي تقديرات أوثق.'),
          slide('Confidence intervals', 'فترات الثقة', 'A range likely to contain the true value.\n95% confidence means the method works 95 times out of 100.\nWider interval = less precise.', 'مدى يُرجَّح أن يحتوي القيمة الحقيقية.\nثقة 95% تعني أن الطريقة تنجح 95 مرة من 100.\nمدى أوسع = دقة أقل.'),
          slide('Hypothesis testing', 'اختبار الفرضيات', 'Null hypothesis: no effect or difference.\nA small p-value (below the significance level, often 0.05) is evidence against the null.\nStatistical significance is not the same as importance.', 'الفرضية الصفرية: لا يوجد أثر أو فرق.\nقيمة p الصغيرة (أقل من مستوى الدلالة، غالبًا 0.05) دليل ضد الصفرية.\nالدلالة الإحصائية لا تعني الأهمية.'),
        ], COURSERA),
        quiz(['Quiz: statistics', 'اختبار: الإحصاء'], [
          q(['Which measure of centre is least affected by extreme values?', 'أيّ مقياس للمركز هو الأقل تأثرًا بالقيم المتطرفة؟'], [['Median', 'الوسيط'], ['Mean', 'المتوسط'], ['Range', 'المدى'], ['Maximum', 'القيمة العظمى']], 0, ['The median depends on position, not size, of values.', 'الوسيط يعتمد على الترتيب لا على حجم القيم.']),
          q(['A p-value of 0.01 with a 0.05 significance level means…', 'قيمة p تساوي 0.01 مع مستوى دلالة 0.05 تعني…'], [['Reject the null hypothesis', 'رفض الفرضية الصفرية'], ['Accept the null hypothesis as true', 'اعتبار الصفرية صحيحة'], ['The sample is too small', 'العينة صغيرة جدًا'], ['The data is wrong', 'البيانات خاطئة']], 0, ['p is below 0.05, so there is evidence against the null.', 'p أقل من 0.05 فهناك دليل ضد الفرضية الصفرية.']),
          q(['Why take a random sample?', 'لماذا نأخذ عينة عشوائية؟'], [['To reduce bias', 'لتقليل التحيّز'], ['To make the data larger', 'لزيادة حجم البيانات'], ['To skip cleaning', 'لتجاوز التنظيف'], ['To avoid charts', 'لتجنب الرسوم']], 0, ['Random selection gives every member a fair chance.', 'الاختيار العشوائي يعطي كل فرد فرصة عادلة.']),
          q(['What does a wider confidence interval usually indicate?', 'ماذا تشير غالبًا فترة ثقة أوسع؟'], [['Less precise estimate', 'تقدير أقل دقة'], ['More precise estimate', 'تقدير أدق'], ['No uncertainty', 'لا عدم يقين'], ['A bigger sample', 'عينة أكبر']], 0, ['Wider range means more uncertainty.', 'المدى الأوسع يعني عدم يقين أكبر.']),
          q(['The null hypothesis usually states that…', 'الفرضية الصفرية تنص عادة على أن…'], [['There is no effect or difference', 'لا يوجد أثر أو فرق'], ['There is a large effect', 'يوجد أثر كبير'], ['The sample is biased', 'العينة متحيّزة'], ['The data is normal', 'البيانات طبيعية التوزيع']], 0, ['The null is the "nothing is happening" claim.', 'الصفرية هي ادعاء "لا شيء يحدث".']),
        ], COURSERA),
      ],
    },
    {
      title: ['Regression models', 'نماذج الانحدار'],
      lessons: [
        video(['Regression analysis: simplify data relationships (full course)', 'تحليل الانحدار: تبسيط العلاقات بين البيانات (المساق كاملًا)'], 'W0Lhv7VNkxk', 206, COURSERA),
        slides(['Regression: summary slides', 'الانحدار: شرائح ملخصة'], [
          slide('What is regression?', 'ما هو الانحدار؟', 'Regression models how one variable depends on others.\nThe outcome is the dependent variable.\nThe inputs are independent variables.', 'الانحدار ينمذج اعتماد متغيّر على متغيّرات أخرى.\nالنتيجة هي المتغيّر التابع.\nالمدخلات هي المتغيّرات المستقلة.'),
          slide('Simple linear regression', 'الانحدار الخطي البسيط', 'Fits a straight line: y = intercept + slope × x.\nThe slope says how much y changes when x rises by one.\nThe line minimises the squared errors.', 'يلائم خطًا مستقيمًا: y = الثابت + الميل × x.\nالميل يبيّن تغيّر y عندما يزيد x بمقدار واحد.\nيقلّل الخط مجموع مربعات الأخطاء.'),
          slide('Assumptions', 'الافتراضات', 'Linearity: the relationship is roughly a line.\nIndependent observations.\nResiduals are roughly normal with constant spread.', 'الخطية: العلاقة تقريبًا خط.\nملاحظات مستقلة.\nالبواقي شبه طبيعية بتشتت ثابت.'),
          slide('Multiple regression', 'الانحدار المتعدد', 'Uses several inputs at once.\nWatch for multicollinearity: inputs that are too similar.\nR-squared shows how much variation the model explains.', 'يستخدم عدة مدخلات معًا.\nانتبه للتعدد الخطي: مدخلات متشابهة جدًا.\nمعامل التحديد R² يبيّن نسبة التباين المفسَّر.'),
          slide('Logistic regression', 'الانحدار اللوجستي', 'Predicts the probability of a yes/no outcome.\nOutput is between 0 and 1.\nUsed for churn, spam, approval.', 'يتنبأ باحتمال نتيجة نعم/لا.\nالمخرج بين 0 و1.\nيُستخدم لفقدان العملاء والبريد المزعج والموافقات.'),
        ], COURSERA),
        quiz(['Quiz: regression', 'اختبار: الانحدار'], [
          q(['In simple linear regression, the slope tells you…', 'في الانحدار الخطي البسيط، الميل يخبرك…'], [['How much y changes when x increases by one', 'بمقدار تغيّر y عندما يزيد x بواحد'], ['The average of x', 'متوسط x'], ['The number of rows', 'عدد الصفوف'], ['The p-value', 'قيمة p']], 0, ['The slope is the change in y per unit of x.', 'الميل هو تغيّر y لكل وحدة من x.']),
          q(['Which model predicts the probability of a yes/no outcome?', 'أيّ نموذج يتنبأ باحتمال نتيجة نعم/لا؟'], [['Logistic regression', 'الانحدار اللوجستي'], ['Simple linear regression', 'الانحدار الخطي البسيط'], ['A histogram', 'مدرّج تكراري'], ['A pivot table', 'جدول محوري']], 0, ['Logistic regression outputs a probability between 0 and 1.', 'اللوجستي يعطي احتمالًا بين 0 و1.']),
          q(['What does R-squared describe?', 'ماذا يصف معامل التحديد R²؟'], [['The share of variation the model explains', 'نسبة التباين التي يفسرها النموذج'], ['The number of outliers', 'عدد القيم الشاذة'], ['The sample size', 'حجم العينة'], ['The p-value', 'قيمة p']], 0, ['Higher R² = more of the variation is explained.', 'R² الأعلى = تباين مفسَّر أكبر.']),
          q(['Two input variables are almost identical. Which problem may appear?', 'متغيّران مدخلان متطابقان تقريبًا. أيّ مشكلة قد تظهر؟'], [['Multicollinearity', 'التعدد الخطي'], ['Overfitting of colours', 'فرط تلاؤم الألوان'], ['Missing headers', 'غياب العناوين'], ['Wrong file type', 'نوع ملف خاطئ']], 0, ['Highly similar inputs make coefficients unstable.', 'المدخلات المتشابهة جدًا تجعل المعاملات غير مستقرة.']),
          q(['Which is the dependent variable in "house price depends on size"?', 'ما المتغيّر التابع في "سعر البيت يعتمد على المساحة"؟'], [['House price', 'سعر البيت'], ['Size', 'المساحة'], ['Both', 'كلاهما'], ['Neither', 'لا أحدهما']], 0, ['The outcome being predicted is the dependent variable.', 'النتيجة المراد التنبؤ بها هي المتغيّر التابع.']),
        ], COURSERA),
      ],
    },
    {
      title: ['Machine learning and the capstone project', 'تعلّم الآلة ومشروع التخرج'],
      lessons: [
        video(['The nuts and bolts of machine learning (full course)', 'أساسيات تعلّم الآلة (المساق كاملًا)'], '4rbYkemF-RA', 210, COURSERA),
        video(['Preparing for a data analyst career', 'الاستعداد لمهنة محلل بيانات'], '_bj5YiyjqSs', 2, CERT),
        video(['How to improve your LinkedIn profile', 'كيف تحسّن ملفك على LinkedIn'], 'WVnG8Hd6XpU', 4, CERT),
        slides(['Machine learning and capstone: summary slides', 'تعلّم الآلة والمشروع: شرائح ملخصة'], [
          slide('Supervised and unsupervised', 'التعلّم الموجَّه وغير الموجَّه', 'Supervised: learn from labelled examples to predict.\nUnsupervised: find groups or patterns without labels.\nClustering is a common unsupervised task.', 'الموجَّه: يتعلم من أمثلة موسومة ليتنبأ.\nغير الموجَّه: يجد مجموعات وأنماطًا بلا وسوم.\nالتجميع (Clustering) مهمة شائعة غير موجَّهة.'),
          slide('Tree-based models', 'النماذج الشجرية', 'A decision tree asks a series of yes/no questions.\nRandom forests combine many trees.\nGradient boosting builds trees one after another to fix errors.', 'شجرة القرار تطرح أسئلة نعم/لا متتابعة.\nالغابة العشوائية تجمع أشجارًا كثيرة.\nالتعزيز التدرّجي يبني الأشجار تباعًا لتصحيح الأخطاء.'),
          slide('Training and testing', 'التدريب والاختبار', 'Split data into training and test sets.\nOverfitting: great on training data, poor on new data.\nCross-validation checks stability.', 'قسّم البيانات إلى تدريب واختبار.\nفرط التلاؤم: ممتاز على التدريب وضعيف على الجديد.\nالتحقق المتقاطع يفحص الاستقرار.'),
          slide('Measuring results', 'قياس النتائج', 'Accuracy: share of correct predictions.\nPrecision: of predicted positives, how many are right.\nRecall: of real positives, how many were found.', 'الدقة الكلية: نسبة التنبؤات الصحيحة.\nالضبط (Precision): من الإيجابيات المتنبأ بها كم صحيح.\nالاستدعاء (Recall): من الإيجابيات الحقيقية كم وُجد.'),
          slide('Capstone and career', 'المشروع الختامي والمسار المهني', 'Pick a real question, follow PACE, document each step.\nShow the project in a portfolio.\nKeep your LinkedIn profile and network up to date.', 'اختر سؤالًا حقيقيًا واتبع PACE ووثّق كل خطوة.\nاعرض المشروع في ملف أعمال.\nحدّث ملفك على LinkedIn وعلاقاتك المهنية.'),
        ], COURSERA),
        quiz(['Quiz: machine learning', 'اختبار: تعلّم الآلة'], [
          q(['Grouping customers into similar segments without labels is…', 'تجميع العملاء في شرائح متشابهة بلا وسوم هو…'], [['Unsupervised learning', 'تعلّم غير موجَّه'], ['Supervised learning', 'تعلّم موجَّه'], ['A p-value', 'قيمة p'], ['A function call', 'استدعاء دالة']], 0, ['No labels means unsupervised (clustering).', 'غياب الوسوم يعني تعلّمًا غير موجَّه (تجميعًا).']),
          q(['A model scores 99% on training data but poorly on new data. This is…', 'يسجّل نموذج 99% على بيانات التدريب لكن ضعيفًا على الجديدة. هذا…'], [['Overfitting', 'فرط التلاؤم'], ['Underfitting', 'نقص التلاؤم'], ['Good generalisation', 'تعميم جيد'], ['Data cleaning', 'تنظيف بيانات']], 0, ['It memorised the training data.', 'لقد حفظ بيانات التدريب.']),
          q(['Of all real positives, the share the model found is called…', 'من كل الإيجابيات الحقيقية، نسبة ما وجده النموذج تسمى…'], [['Recall', 'الاستدعاء (Recall)'], ['Precision', 'الضبط (Precision)'], ['Median', 'الوسيط'], ['Intercept', 'الثابت']], 0, ['Recall = found positives / all real positives.', 'الاستدعاء = الإيجابيات المكتشفة / كل الإيجابيات الحقيقية.']),
          q(['Which model combines many decision trees?', 'أيّ نموذج يجمع أشجار قرار كثيرة؟'], [['Random forest', 'الغابة العشوائية'], ['Simple linear regression', 'الانحدار الخطي البسيط'], ['Histogram', 'المدرّج'], ['Pie chart', 'المخطط الدائري']], 0, ['A random forest is an ensemble of trees.', 'الغابة العشوائية مجموعة أشجار.']),
          q(['Why keep a separate test set?', 'لماذا نحتفظ بمجموعة اختبار منفصلة؟'], [['To check performance on data the model has not seen', 'لقياس الأداء على بيانات لم يرها النموذج'], ['To train a bigger model', 'لتدريب نموذج أكبر'], ['To remove outliers', 'لإزالة القيم الشاذة'], ['To save disk space', 'لتوفير المساحة']], 0, ['Unseen data shows real performance.', 'البيانات غير المرئية تُظهر الأداء الحقيقي.']),
        ], COURSERA),
      ],
    },
  ],
};
