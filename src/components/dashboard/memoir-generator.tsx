'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Sparkles, Loader2, BookOpen } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { generateMemoirForUser } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';

export function MemoirGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [memoir, setMemoir] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    if (!user) return;
    setIsOpen(true);
    setMemoir('');
    startTransition(async () => {
      const result = await generateMemoirForUser(user.uid);
      if (result.memoir) {
        setMemoir(result.memoir);
      } else {
        toast({
          variant: 'destructive',
          title: '❌ 생성 실패',
          description: result.error,
        });
        setIsOpen(false);
      }
    });
  };

  return (
    <>
      <Button variant="outline" onClick={handleGenerate}>
        <Sparkles className="mr-2 h-4 w-4 text-accent" />
        AI 회고록 생성
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-serif text-2xl">
                <BookOpen className="h-6 w-6 text-primary"/>
                당신의 삶의 이야기
            </DialogTitle>
            <DialogDescription>
              AI가 당신의 기록을 바탕으로 작성한 회고록입니다.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] rounded-md border bg-muted/30 p-4">
            {isPending ? (
              <div className="flex h-64 flex-col items-center justify-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">당신의 추억을 엮는 중...</p>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-sans text-foreground">
                {memoir}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
