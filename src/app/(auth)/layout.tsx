import Image from 'next/image';
import { BookHeart } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                <BookHeart className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">
              My Life App
            </h1>
            <p className="text-muted-foreground">당신의 삶의 모든 순간을 기록하세요</p>
        </div>
        {children}
      </div>
    </div>
  );
}
