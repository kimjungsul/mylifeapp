'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Play, Trash2, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob | null) => void;
  disabled?: boolean;
}

export function AudioRecorder({ onRecordingComplete, disabled }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isClient, setIsClient] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const startRecording = async () => {
    if (!isClient || !navigator.mediaDevices) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        onRecordingComplete(blob);
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop()); // Stop the microphone access
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('마이크에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const resetRecording = () => {
    setAudioBlob(null);
    setAudioURL(null);
    onRecordingComplete(null);
  }

  if (!isClient) {
    return (
      <div className="flex items-center gap-2 rounded-lg border p-3 h-[52px]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <p className="text-sm text-muted-foreground">오디오 레코더 로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border p-3">
      {!audioBlob ? (
        <>
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'outline'}
            size="icon"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={disabled}
          >
            {isRecording ? <StopCircle className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              {isRecording ? '녹음 중...' : '버튼을 눌러 녹음 시작'}
            </p>
            {isRecording && <Badge variant="destructive" className="animate-pulse">REC</Badge>}
          </div>
        </>
      ) : (
        <>
          <audio src={audioURL ?? undefined} controls className="flex-1 h-8"/>
          <Button type="button" variant="ghost" size="icon" onClick={resetRecording} disabled={disabled}>
            <Trash2 className="h-5 w-5 text-destructive" />
          </Button>
        </>
      )}
    </div>
  );
}
