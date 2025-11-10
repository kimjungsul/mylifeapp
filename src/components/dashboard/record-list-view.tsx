'use client';

import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useEffect, useState, useTransition } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import type { LifeRecord } from '@/lib/types';
import { lifeCategories } from '@/lib/categories';
import { Button } from '@/components/ui/button';
import { FilePlus2, Sparkles, Loader2 } from 'lucide-react';
import { RecordCard } from './record-card';
import { RecordEditor } from './record-editor';
import { generateAndAddExampleRecord } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { MemoirGenerator } from './memoir-generator';

interface RecordListViewProps {
  category: string;
  subtopic: string;
}

export function RecordListView({ category, subtopic }: RecordListViewProps) {
  const { user } = useAuth();
  const [records, setRecords] = useState<LifeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const categoryInfo = lifeCategories.find((c) => c.id === category);
  const subtopicInfo = categoryInfo?.subtopics.find((s) => s.id === subtopic);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    const q = query(
      collection(db, 'records'),
      where('userId', '==', user.uid),
      where('category', '==', category),
      where('subtopic', '==', subtopic),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const recordsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as LifeRecord[];
      setRecords(recordsData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, category, subtopic]);
  
  const handleGenerateExample = () => {
    if (!user) return;
    startTransition(async () => {
      const result = await generateAndAddExampleRecord(user.uid, category, subtopic);
      if (result.success) {
        toast({
          title: '✅ 예시 기록 생성',
          description: `"${result.title}" 기록이 추가되었습니다.`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: '❌ 생성 실패',
          description: result.error,
        });
      }
    });
  };

  return (
    <div className="flex h-full flex-col">
      <RecordEditor 
        isOpen={isEditorOpen} 
        setIsOpen={setIsEditorOpen} 
        category={category}
        subtopic={subtopic}
      />

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">
            {subtopicInfo?.name || '기록'}
          </h1>
          <p className="mt-1 text-muted-foreground">{categoryInfo?.name}</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={() => setIsEditorOpen(true)}>
                <FilePlus2 className="mr-2 h-4 w-4" />새 기록 추가
            </Button>
            {user?.role === 'premium' || user?.role === 'admin' ? (
                <MemoirGenerator />
            ) : null}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[225px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      ) : records.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {records.map((record) => (
            <RecordCard key={record.id} record={record} />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center">
            <h3 className="text-xl font-semibold tracking-tight">아직 기록이 없습니다.</h3>
            <p className="mt-2 text-muted-foreground">
            이곳에 첫 번째 추억을 추가해보세요.
            </p>
            <Button className="mt-4" onClick={() => setIsEditorOpen(true)}>
                <FilePlus2 className="mr-2 h-4 w-4" />첫 기록 추가하기
            </Button>

            { (user?.role === 'admin' || user?.role === 'premium') && (
                <>
                    <p className="mt-6 text-sm text-muted-foreground">또는 AI로 예시를 만들어보세요.</p>
                     <Button variant="outline" size="sm" className="mt-2" onClick={handleGenerateExample} disabled={isPending}>
                        {isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="mr-2 h-4 w-4 text-accent" />
                        )}
                        예시 기록 생성
                    </Button>
                </>
            )}
        </div>
      )}
    </div>
  );
}
