// The structured Azure AI Fundamentals course (exam AI-901): chapters ->
// ordered lessons of type video / slides / quiz.
//
// COPYRIGHT NOTE:
// - Videos are only LINKED (official Microsoft Learn YouTube channel, AI-901
//   series); we store the URL, never the media.
// - Slides and questions are ORIGINAL, written by the PCT team. No real exam
//   questions ("exam dumps") may ever be added here.
// - Each lesson links to the Microsoft Learn page it summarises.
import { AZURE_AI_FUNDAMENTALS_STUDY, type StudyQuestion } from './azure-ai-fundamentals';
import {
  SLIDES_AI_CONCEPTS,
  SLIDES_EXAM,
  SLIDES_EXTRACTION,
  SLIDES_GENERATIVE,
  SLIDES_SPEECH,
  SLIDES_TEXT,
  SLIDES_VISION,
  type Bilingual,
  type SlideDef,
} from './azure-ai-course-slides';

export const COURSE_CERT_NAME = 'Microsoft Certified: Azure AI Fundamentals';

const LEARN = 'https://learn.microsoft.com/en-us/training/modules/';
const PATH = 'https://learn.microsoft.com/en-us/training/paths/get-started-ai-apps-agents/';
const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export type LessonDef =
  | { type: 'video'; title: Bilingual; minutes: number; videoUrl: string; source: string }
  | { type: 'slides'; title: Bilingual; minutes: number; slides: readonly SlideDef[]; source: string }
  | { type: 'quiz'; title: Bilingual; minutes: number; questions: readonly StudyQuestion[]; source: string };

export interface ChapterDef {
  title: Bilingual;
  lessons: readonly LessonDef[];
}

const video = (title: Bilingual, id: string, minutes: number, source: string): LessonDef => ({
  type: 'video', title, minutes, videoUrl: youtube(id), source,
});
const slides = (title: Bilingual, deck: readonly SlideDef[], source: string): LessonDef => ({
  type: 'slides', title, minutes: Math.max(3, deck.length), slides: deck, source,
});
const quiz = (title: Bilingual, questions: readonly StudyQuestion[], source: string): LessonDef => ({
  type: 'quiz', title, minutes: Math.max(3, questions.length), questions, source,
});

const pool = (order: number) => AZURE_AI_FUNDAMENTALS_STUDY[order - 1].questions;
const pick = (questions: readonly StudyQuestion[], ...indexes: number[]) => indexes.map((i) => questions[i]);

// Original questions for the information-extraction chapter.
const EXTRACTION_QUESTIONS: readonly StudyQuestion[] = [
  {
    question: [
      'An insurance company wants to turn thousands of scanned claim forms into database records with named fields. What is the main benefit of extraction over plain OCR?',
      'تريد شركة تأمين تحويل آلاف نماذج المطالبات الممسوحة إلى سجلات قاعدة بيانات بحقول مسماة. ما الميزة الرئيسية للاستخراج مقارنة بـ OCR وحده؟',
    ],
    options: [
      ['It returns named, structured fields instead of only raw text', 'يعيد حقولًا مسماة ومنظّمة بدل نص خام فقط'],
      ['It makes the scanned pages larger', 'يجعل الصفحات الممسوحة أكبر'],
      ['It translates the forms into speech', 'يحوّل النماذج إلى كلام'],
      ['It removes the need for any input files', 'يلغي الحاجة إلى أي ملفات مدخلة'],
    ],
    correct: 0,
    explanation: [
      'OCR gives all the text; extraction gives the specific values (like claim number or amount) as fields.',
      'OCR يعطي كل النص، أما الاستخراج فيعطي القيم المحددة (مثل رقم المطالبة أو المبلغ) كحقول.',
    ],
  },
  {
    question: [
      'A call centre records customer calls. It wants a short summary and the topics of each call as structured data. Which kind of content is being processed?',
      'يسجّل مركز اتصال مكالمات العملاء ويريد ملخصًا قصيرًا وموضوعات كل مكالمة كبيانات منظّمة. ما نوع المحتوى الذي تتم معالجته؟',
    ],
    options: [
      ['Audio', 'صوت'],
      ['A spreadsheet only', 'جدول بيانات فقط'],
      ['A 3D model', 'نموذج ثلاثي الأبعاد'],
      ['A printed image only', 'صورة مطبوعة فقط'],
    ],
    correct: 0,
    explanation: [
      'Call recordings are audio. Content Understanding can extract fields from audio as well as documents, images and video.',
      'تسجيلات المكالمات صوتية. وContent Understanding يستخرج الحقول من الصوت كما من المستندات والصور والفيديو.',
    ],
  },
  {
    question: [
      'You describe the fields you want (for example "supplier name" and "invoice total") and the tool fills them from each invoice. What are you doing?',
      'تصف الحقول التي تريدها (مثل "اسم المورّد" و"إجمالي الفاتورة") فتملؤها الأداة من كل فاتورة. ماذا تفعل؟',
    ],
    options: [
      ['Defining the fields for information extraction', 'تحدّد الحقول لاستخراج المعلومات'],
      ['Training a speech voice', 'تدرّب صوتًا للكلام'],
      ['Detecting the language of the invoice', 'تكتشف لغة الفاتورة'],
      ['Generating a new invoice image', 'تولّد صورة فاتورة جديدة'],
    ],
    correct: 0,
    explanation: [
      'Information extraction is driven by the fields you define; the tool returns their values.',
      'يعتمد استخراج المعلومات على الحقول التي تحددها، وتعيد الأداة قيمها.',
    ],
  },
  {
    question: [
      'Which statement about information extraction is TRUE?',
      'أيّ العبارات التالية عن استخراج المعلومات صحيحة؟',
    ],
    options: [
      ['It can work on documents, images, audio and video', 'يمكنه العمل على المستندات والصور والصوت والفيديو'],
      ['It only works on typed text files', 'يعمل فقط على ملفات النص المطبوع'],
      ['It only works on audio', 'يعمل فقط على الصوت'],
      ['It cannot return structured data', 'لا يستطيع إرجاع بيانات منظّمة'],
    ],
    correct: 0,
    explanation: [
      'Extraction is not limited to one content type; that is why one tool covers all four.',
      'الاستخراج غير مقيّد بنوع محتوى واحد، ولذلك تغطي أداة واحدة الأنواع الأربعة.',
    ],
  },
];

const SRC_AI = `${LEARN}get-started-with-ai-in-azure/`;
const SRC_GEN = `${LEARN}get-started-with-generative-ai-and-agents/`;
const SRC_TEXT = `${LEARN}get-started-text-analysis-azure/`;
const SRC_VISION = `${LEARN}get-started-vision-azure/`;

export const AZURE_AI_COURSE: readonly ChapterDef[] = [
  {
    title: ['AI concepts and responsible AI', 'مفاهيم الذكاء الاصطناعي والذكاء المسؤول'],
    lessons: [
      video(['Course preview', 'نظرة عامة على المساق'], '_3q45emXEZM', 7, SRC_AI),
      video(['Course introduction', 'مقدمة المساق'], 'U4jvxOu6O-c', 6, SRC_AI),
      video(['Introduction to AI concepts', 'مقدمة في مفاهيم الذكاء الاصطناعي'], '-MkEEXFODZU', 25, SRC_AI),
      video(['Get started with AI in Azure', 'ابدأ مع الذكاء الاصطناعي في Azure'], '9mWUm6j4QVw', 53, SRC_AI),
      slides(['AI concepts: summary slides', 'مفاهيم الذكاء الاصطناعي: شرائح ملخصة'], SLIDES_AI_CONCEPTS, SRC_AI),
      quiz(['Quiz: AI concepts and responsible AI', 'اختبار: مفاهيم الذكاء الاصطناعي والمسؤول'], pool(1), SRC_AI),
    ],
  },
  {
    title: ['Generative AI and agents', 'الذكاء الاصطناعي التوليدي والوكلاء'],
    lessons: [
      video(['Introduction to generative AI and agents', 'مقدمة في الذكاء التوليدي والوكلاء'], 'ksNWjglbKeg', 28, SRC_GEN),
      video(['Get started with generative AI and agents in Azure', 'ابدأ مع الذكاء التوليدي والوكلاء في Azure'], 'nw8yN8Nhgfc', 41, SRC_GEN),
      slides(['Generative AI: summary slides', 'الذكاء التوليدي: شرائح ملخصة'], SLIDES_GENERATIVE, SRC_GEN),
      quiz(['Quiz: generative AI and agents', 'اختبار: الذكاء التوليدي والوكلاء'], pool(2), SRC_GEN),
    ],
  },
  {
    title: ['Text analysis and speech', 'تحليل النصوص والكلام'],
    lessons: [
      video(['Introduction to natural language processing concepts', 'مقدمة في مفاهيم معالجة اللغة الطبيعية'], '4hFVxC8Aa4Y', 27, SRC_TEXT),
      video(['Get started with text analysis in Azure', 'ابدأ مع تحليل النصوص في Azure'], '9qpaASLrnsg', 43, SRC_TEXT),
      slides(['Text analysis: summary slides', 'تحليل النصوص: شرائح ملخصة'], SLIDES_TEXT, SRC_TEXT),
      video(['Introduction to AI speech concepts', 'مقدمة في مفاهيم الكلام بالذكاء الاصطناعي'], 'KTp8iKAQb-U', 18, PATH),
      video(['Get started with speech in Azure', 'ابدأ مع الكلام في Azure'], 'byY9MOVYlbo', 30, PATH),
      slides(['Speech: summary slides', 'الكلام: شرائح ملخصة'], SLIDES_SPEECH, PATH),
      quiz(['Quiz: text analysis and speech', 'اختبار: تحليل النصوص والكلام'], pool(3), PATH),
    ],
  },
  {
    title: ['Computer vision', 'الرؤية الحاسوبية'],
    lessons: [
      video(['Introduction to computer vision concepts', 'مقدمة في مفاهيم الرؤية الحاسوبية'], 'D1OnQWOYJw4', 18, SRC_VISION),
      video(['Get started with computer vision in Azure', 'ابدأ مع الرؤية الحاسوبية في Azure'], 'H2AeECte_nA', 26, SRC_VISION),
      slides(['Computer vision: summary slides', 'الرؤية الحاسوبية: شرائح ملخصة'], SLIDES_VISION, SRC_VISION),
      quiz(['Quiz: computer vision', 'اختبار: الرؤية الحاسوبية'], pick(pool(4), 0, 1, 2, 3, 5), SRC_VISION),
    ],
  },
  {
    title: ['Information extraction', 'استخراج المعلومات'],
    lessons: [
      video(['Introduction to information extraction concepts', 'مقدمة في مفاهيم استخراج المعلومات'], 'tv5MY13dCKE', 18, PATH),
      video(['Get started with information extraction in Azure', 'ابدأ مع استخراج المعلومات في Azure'], 'Fhk8n5uhkxY', 17, PATH),
      slides(['Information extraction: summary slides', 'استخراج المعلومات: شرائح ملخصة'], SLIDES_EXTRACTION, PATH),
      quiz(['Quiz: information extraction', 'اختبار: استخراج المعلومات'], [...pick(pool(4), 4), ...EXTRACTION_QUESTIONS], PATH),
    ],
  },
  {
    title: ['Course review and practice exam', 'مراجعة المساق والاختبار التجريبي'],
    lessons: [
      video(['Course closing', 'ختام المساق'], 'cW5VgbUyRIg', 7, PATH),
      slides(['Exam preparation and recap', 'التحضير للاختبار ومراجعة'], SLIDES_EXAM, PATH),
      quiz(['Practice exam, part 1', 'اختبار تجريبي، الجزء 1'], pool(5).slice(0, 8), PATH),
      quiz(['Practice exam, part 2', 'اختبار تجريبي، الجزء 2'], pool(5).slice(8), PATH),
    ],
  },
];
