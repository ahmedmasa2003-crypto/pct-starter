// Shared building blocks for the structured courses (one file per course).
// COPYRIGHT NOTE (applies to every course): videos are only LINKED (official
// channels, ids checked with YouTube oEmbed). Slides and questions are ORIGINAL,
// written by the PCT team. No real exam questions ("exam dumps") may be added.
import type { StudyQuestion } from './azure-ai-fundamentals';
import type { Bilingual, SlideDef } from './azure-ai-course-slides';

export type { Bilingual, SlideDef, StudyQuestion };

export const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export type LessonDef =
  | { type: 'video'; title: Bilingual; minutes: number; videoUrl: string; source: string }
  | { type: 'slides'; title: Bilingual; minutes: number; slides: readonly SlideDef[]; source: string }
  | { type: 'quiz'; title: Bilingual; minutes: number; questions: readonly StudyQuestion[]; source: string };

export interface ChapterDef {
  title: Bilingual;
  lessons: readonly LessonDef[];
}

export const video = (title: Bilingual, id: string, minutes: number, source: string): LessonDef => ({
  type: 'video', title, minutes, videoUrl: youtube(id), source,
});
export const slides = (title: Bilingual, deck: readonly SlideDef[], source: string): LessonDef => ({
  type: 'slides', title, minutes: Math.max(3, deck.length), slides: deck, source,
});
export const quiz = (title: Bilingual, questions: readonly StudyQuestion[], source: string): LessonDef => ({
  type: 'quiz', title, minutes: Math.max(3, questions.length), questions, source,
});


export interface CourseDef {
  certName: string;
  chapters: readonly ChapterDef[];
}

// A question. The correct option is written FIRST in the source files and is
// moved to a varying position here (deterministic, so it never changes
// between seed runs): otherwise every correct answer would be "A".
export const q = (
  question: Bilingual,
  options: readonly Bilingual[],
  correct: number,
  explanation: Bilingual,
): StudyQuestion => {
  const seed = [...question[0]].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const shift = seed % options.length;
  const shifted = options.map((_, i) => options[(i - shift + options.length) % options.length]);
  return { question, options: shifted, correct: (correct + shift) % options.length, explanation };
};

// A slide: title and body (body lines separated by "\n"), English then Arabic.
export const slide = (titleEn: string, titleAr: string, bodyEn: string, bodyAr: string): SlideDef => [
  [titleEn, titleAr],
  [bodyEn, bodyAr],
];
