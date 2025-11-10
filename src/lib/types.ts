import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'premium' | 'user';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  subtopics: Subtopic[];
}

export interface Subtopic {
  id: string;
  name: string;
}

export interface LifeRecord {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: string;
  subtopic: string;
  createdAt: Timestamp;
  imageUrl?: string;
  audioUrl?: string;
  isExample?: boolean;
}
