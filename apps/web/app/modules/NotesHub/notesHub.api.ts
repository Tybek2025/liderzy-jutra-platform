import { ApiClient } from "~/api/api-client";

export type HubNote = {
  courseId: string;
  courseTitle: string;
  lessonKey: string;
  content: string;
  updatedAt: string;
};

export type HubFlashcard = {
  id: string;
  courseId: string | null;
  courseTitle: string | null;
  lessonId: string | null;
  lessonTitle: string | null;
  term: string;
  definition: string;
  sourceQuote: string | null;
  masteryLevel: number;
  createdAt: string;
  updatedAt: string;
};

export type HubQuestion = {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonId: string | null;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
};

export type CreateFlashcardPayload = {
  courseId?: string | null;
  courseTitle?: string | null;
  lessonId?: string | null;
  lessonTitle?: string | null;
  term: string;
  definition: string;
  sourceQuote?: string | null;
};

export type UpdateFlashcardPayload = {
  term?: string;
  definition?: string;
  masteryLevel?: number;
};

export const GENERAL_LESSON_KEY = "__course__";

export async function fetchMyNotes(): Promise<HubNote[]> {
  const response = await ApiClient.instance.get<{ data?: { notes?: HubNote[] } }>(
    "/api/course-companion/my/notes",
  );
  return response.data?.data?.notes ?? [];
}

export async function saveCourseNote(
  courseId: string,
  lessonKey: string,
  content: string,
): Promise<{ lessonKey: string; content: string; updatedAt: string }> {
  const response = await ApiClient.instance.put<{
    data?: { note?: { lessonKey: string; content: string; updatedAt: string } };
  }>(`/api/course-companion/${courseId}/notes`, { lessonKey, content });

  const saved = response.data?.data?.note;
  if (saved) {
    return saved;
  }

  return {
    lessonKey,
    content,
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchMyFlashcards(): Promise<HubFlashcard[]> {
  const response = await ApiClient.instance.get<{ data?: { flashcards?: HubFlashcard[] } }>(
    "/api/course-companion/my/flashcards",
  );
  return response.data?.data?.flashcards ?? [];
}

export async function createFlashcard(payload: CreateFlashcardPayload): Promise<HubFlashcard> {
  const response = await ApiClient.instance.post<{ data?: { flashcard: HubFlashcard } }>(
    "/api/course-companion/my/flashcards",
    payload,
  );
  if (!response.data?.data?.flashcard) {
    throw new Error("Brak danych utworzonej fiszki.");
  }
  return response.data.data.flashcard;
}

export async function updateFlashcard(
  id: string,
  payload: UpdateFlashcardPayload,
): Promise<HubFlashcard> {
  const response = await ApiClient.instance.patch<{ data?: { flashcard: HubFlashcard } }>(
    `/api/course-companion/my/flashcards/${id}`,
    payload,
  );
  if (!response.data?.data?.flashcard) {
    throw new Error("Brak danych zaktualizowanej fiszki.");
  }
  return response.data.data.flashcard;
}

export async function deleteFlashcard(id: string): Promise<void> {
  await ApiClient.instance.delete<{ data?: { deleted?: boolean } }>(
    `/api/course-companion/my/flashcards/${id}`,
  );
}

export async function fetchMyQuestions(): Promise<HubQuestion[]> {
  const response = await ApiClient.instance.get<{ data?: { questions?: HubQuestion[] } }>(
    "/api/course-companion/my/questions",
  );
  return response.data?.data?.questions ?? [];
}

export function formatPolishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getLessonLabel(lessonKey: string): string {
  if (lessonKey === GENERAL_LESSON_KEY) {
    return "Notatki ogólne do kursu";
  }
  return `Lekcja (${lessonKey.slice(0, 8)})`;
}

export function getMasteryMeta(level: number): {
  label: string;
  pillClass: string;
} {
  if (level >= 2) {
    return {
      label: "Opanowana",
      pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }
  if (level === 1) {
    return {
      label: "W trakcie",
      pillClass: "border-amber-200 bg-amber-50 text-amber-800",
    };
  }
  return {
    label: "Do nauki",
    pillClass: "border-[#E4DDF5] bg-[#F7F4FF] text-[#3C22A9]",
  };
}

export function getQuestionStatusMeta(status: string): {
  label: string;
  pillClass: string;
} {
  if (status === "answered" || status === "resolved") {
    return {
      label: "Odpowiedziano",
      pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }
  return {
    label: "Przekazano do zespołu",
    pillClass: "border-[#E4DDF5] bg-[#F7F4FF] text-[#3C22A9]",
  };
}
