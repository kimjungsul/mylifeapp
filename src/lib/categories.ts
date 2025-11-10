import type { Category } from './types';

export const lifeCategories: Category[] = [
  {
    id: 'childhood',
    name: '유년기',
    subtopics: [
      { id: 'birth', name: '출생과 성장' },
      { id: 'family', name: '가족과의 추억' },
      { id: 'play', name: '놀이와 친구들' },
    ],
  },
  {
    id: 'school',
    name: '학창시절',
    subtopics: [
      { id: 'elementary', name: '초등학교' },
      { id: 'middle-high', name: '중고등학교' },
      { id: 'university', name: '대학교' },
    ],
  },
  {
    id: 'youth',
    name: '청년기',
    subtopics: [
      { id: 'first-job', name: '첫 직장과 사회생활' },
      { id: 'love', name: '사랑과 연애' },
      { id: 'marriage', name: '결혼과 독립' },
    ],
  },
  {
    id: 'middle-age',
    name: '중장년기',
    subtopics: [
      { id: 'parenting', name: '자녀 양육' },
      { id: 'career', name: '경력과 성취' },
      { id: 'hobbies', name: '취미와 여가' },
    ],
  },
  {
    id: 'old-age',
    name: '노년기',
    subtopics: [
      { id: 'retirement', name: '은퇴 생활' },
      { id: 'grandchildren', name: '손주와의 시간' },
      { id: 'reflection', name: '삶의 회고' },
    ],
  },
];
