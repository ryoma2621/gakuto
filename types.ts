export interface University {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  universityId: string;
  name: string;
}

export interface Score {
  id: string;
  universityId: string;
  subjectId: string;
  year: number;
  studentScore: number; // Percentage 0-100
  cutoffScore: number; // Percentage 0-100
}

export interface AppData {
  universities: University[];
  subjects: Subject[];
  scores: Score[];
}