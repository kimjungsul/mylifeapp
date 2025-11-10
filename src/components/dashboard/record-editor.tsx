'use client';

import { useState, useTransition, useRef } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createRecord } from '@/lib/actions';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { AudioRecorder } from './audio-recorder';

interface RecordEditorProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  category: string;
  subtopic: string;
}

export function RecordEditor({ isOpen, setIsOpen, category, subtopic }: RecordEditorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    
    const formData = new FormData(e.currentTarget);
    if(imageFile) formData.set('image', imageFile);
    if(audioBlob) formData.set('audio', audioBlob, 'audio.webm');

    startTransition(async () => {
      const result = await createRecord(user.uid, formData);
      if (result.success) {
        toast({
          title: '✅ 기록이 저장되었습니다.',
          description: '새로운 추억이 당신의 타임라인에 추가되었습니다.',
        });
        setIsOpen(false);
        resetForm();
      } else {
        toast({
          variant: 'destructive',
          title: '❌ 저장 실패',
          description: result.error,
        });
      }
    });
  };
  
  const resetForm = () => {
    formRef.current?.reset();
    setImageFile(null);
    setImagePreview(null);
    setAudioBlob(null);
  };
  
  const handleOpenChange = (open: boolean) => {
    if(!open) {
      resetForm();
    }
    setIsOpen(open);
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col">
        <SheetHeader>
          <SheetTitle>새 기록 작성</SheetTitle>
          <SheetDescription>
            당신의 소중한 순간을 기록하세요. 사진과 음성도 함께 추가할 수 있습니다.
          </SheetDescription>
        </SheetHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-4">
          <div className="grid gap-6 py-4">
            <input type="hidden" name="category" value={category} />
            <input type="hidden" name="subtopic" value={subtopic} />
            
            <div className="space-y-2">
              <Label htmlFor="title">제목</Label>
              <Input id="title" name="title" placeholder="기억에 남는 하루" required disabled={isPending} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">내용</Label>
              <Textarea id="content" name="content" placeholder="오늘 있었던 일을 자유롭게 적어보세요." rows={8} required disabled={isPending} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">사진</Label>
              <Input id="image" type="file" accept="image/*" onChange={handleImageChange} disabled={isPending} />
              {imagePreview && (
                <div className="mt-2 relative w-full aspect-video rounded-md overflow-hidden border">
                  <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="cover" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>음성 기록</Label>
              <AudioRecorder onRecordingComplete={setAudioBlob} disabled={isPending} />
            </div>
          </div>
        </form>
        <SheetFooter>
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isPending}>취소</Button>
          <Button type="submit" form="record-editor-form" disabled={isPending} onClick={() => formRef.current?.requestSubmit()}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            저장하기
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
