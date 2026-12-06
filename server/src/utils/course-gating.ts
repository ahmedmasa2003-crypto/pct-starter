// Sequential unlocking rules for a course (pure, so they are easy to test):
//  - a lesson is open only when the previous lesson of its chapter is completed
//  - a chapter is open only when the previous chapter is completed
//  - a chapter is completed when all its lessons are; the course when all chapters are

export interface CourseShape {
  id: number;
  lessons: { id: number }[];
}

export interface LessonState {
  id: number;
  locked: boolean;
  completed: boolean;
}

export interface ChapterState {
  id: number;
  locked: boolean;
  completed: boolean;
  lessons: LessonState[];
}

export interface CourseState {
  chapters: ChapterState[];
  completed: boolean;
}

export function computeCourseState(chapters: readonly CourseShape[], completedLessonIds: ReadonlySet<number>): CourseState {
  let previousChapterCompleted = true;
  const states = chapters.map((chapter) => {
    const chapterLocked = !previousChapterCompleted;
    let previousLessonCompleted = true;
    const lessons = chapter.lessons.map((lesson) => {
      const completed = completedLessonIds.has(lesson.id);
      const state = { id: lesson.id, completed, locked: chapterLocked || !previousLessonCompleted };
      previousLessonCompleted = completed;
      return state;
    });
    const completed = lessons.length > 0 && lessons.every((lesson) => lesson.completed);
    previousChapterCompleted = completed;
    return { id: chapter.id, locked: chapterLocked, completed, lessons };
  });
  return { chapters: states, completed: states.length > 0 && states.every((chapter) => chapter.completed) };
}
