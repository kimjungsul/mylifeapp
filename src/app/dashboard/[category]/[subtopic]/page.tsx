import { RecordListView } from '@/components/dashboard/record-list-view';

interface RecordPageProps {
  params: {
    category: string;
    subtopic: string;
  };
}

export default function RecordPage({ params }: RecordPageProps) {
  return <RecordListView category={params.category} subtopic={params.subtopic} />;
}
