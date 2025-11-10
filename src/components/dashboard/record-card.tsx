'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LifeRecord } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';
import { MoreHorizontal, Trash2, Edit, Music2 } from 'lucide-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { deleteRecord } from '@/lib/actions';
import { useToast } from '../ui/use-toast';
import { useState, useTransition } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
  } from "@/components/ui/alert-dialog"

interface RecordCardProps {
  record: LifeRecord;
}

export function RecordCard({ record }: RecordCardProps) {
  const { toast } = useToast();
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const formattedDate = record.createdAt
    ? formatDistanceToNow(record.createdAt.toDate(), { addSuffix: true, locale: ko })
    : '방금 전';
    
  const handleDelete = () => {
    startTransition(async () => {
        const result = await deleteRecord(record);
        if (result.success) {
            toast({ title: '🗑️ 기록이 삭제되었습니다.' });
        } else {
            toast({
                variant: 'destructive',
                title: '❌ 삭제 실패',
                description: result.error
            });
        }
        setDeleteAlertOpen(false);
    });
  };

  return (
    <>
      <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
        <CardHeader className="relative p-0">
          <div className="absolute right-2 top-2 z-10">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-background/70 hover:bg-background">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled>
                  <Edit className="mr-2 h-4 w-4" />
                  수정
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeleteAlertOpen(true)} className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  삭제
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="aspect-[4/3] w-full bg-muted">
            {record.imageUrl ? (
              <Image
                src={record.imageUrl}
                alt={record.title}
                width={400}
                height={300}
                className="h-full w-full object-cover"
                data-ai-hint="life memory"
              />
            ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary">
                    <p className="font-serif text-primary/50">{record.title.substring(0, 20)}</p>
                </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col p-4">
          <CardTitle className="mb-1 text-lg font-semibold">{record.title}</CardTitle>
          <p className="flex-1 text-sm text-muted-foreground line-clamp-2">{record.content}</p>
          <div className="mt-3 flex items-center justify-between">
            <time className="text-xs text-muted-foreground">{formattedDate}</time>
            {record.audioUrl && (
              <div className="flex items-center gap-2">
                <Music2 className="h-4 w-4 text-primary" />
                <audio src={record.audioUrl} controls className="max-w-[150px] h-7" />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 작업은 되돌릴 수 없습니다. 이 기록과 관련된 모든 데이터 (사진, 음성 포함)가 영구적으로 삭제됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
              {isPending ? '삭제 중...' : '삭제'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
