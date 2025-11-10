import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookHeart, MousePointerClick } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted bg-muted/20 p-8 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <BookHeart className="h-10 w-10 text-primary" />
      </div>
      <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground">
        My Life에 오신 것을 환영합니다
      </h2>
      <p className="mt-2 max-w-xl text-lg text-muted-foreground">
        왼쪽 사이드바에서 카테고리를 선택하여 당신의 소중한 삶의 순간들을 기록하고 탐색해보세요.
      </p>
      <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <MousePointerClick className="h-5 w-5" />
        <span>시작하려면 카테고리를 선택하세요.</span>
      </div>
    </div>
  );
}
