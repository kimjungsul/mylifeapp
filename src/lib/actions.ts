'use server';

import { revalidatePath } from 'next/cache';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { generateExampleRecord } from '@/ai/flows/generate-example-record';
import { generateLifeMemoir } from '@/ai/flows/generate-life-memoir';
import { LifeRecord, UserRole } from './types';
import { PlaceHolderImages } from './placeholder-images';

async function getUserId() {
    // In a real app, you'd get this from the session
    // For now, let's assume we can get the current user, or handle it being null.
    // This part will need to be properly implemented with actual auth state.
    // This is a placeholder since server actions don't have direct access to client-side auth context.
    // A library like `next-auth` or passing UID from client would be needed.
    // For this scaffold, we'll try to use the auth object if possible, but it may not be stateful here.
    // A more robust solution would involve server-side session management.
    // For now, actions that need a UID will have to receive it as an argument.
    return 'placeholder-user-id'; // This is a limitation of this environment
}


export async function createRecord(userId: string, data: FormData) {
  const title = data.get('title') as string;
  const content = data.get('content') as string;
  const category = data.get('category') as string;
  const subtopic = data.get('subtopic') as string;
  const imageFile = data.get('image') as File;
  const audioFile = data.get('audio') as File;

  if (!userId || !title || !content || !category || !subtopic) {
    return { error: 'Missing required fields' };
  }

  let imageUrl: string | undefined = undefined;
  if (imageFile && imageFile.size > 0) {
    const storageRef = ref(storage, `records/${userId}/${Date.now()}_${imageFile.name}`);
    await uploadBytes(storageRef, imageFile);
    imageUrl = await getDownloadURL(storageRef);
  }
  
  let audioUrl: string | undefined = undefined;
  if (audioFile && audioFile.size > 0) {
      const storageRef = ref(storage, `records/${userId}/${Date.now()}_audio.webm`);
      await uploadBytes(storageRef, audioFile);
      audioUrl = await getDownloadURL(storageRef);
  }

  const newRecord = {
    userId,
    title,
    content,
    category,
    subtopic,
    imageUrl,
    audioUrl,
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, 'records'), newRecord);
  revalidatePath(`/dashboard/${category}/${subtopic}`);
  return { success: true };
}

export async function deleteRecord(record: LifeRecord) {
  if (!record.id) return { error: 'Record ID is missing.' };
  
  try {
    // Delete files from storage if they exist
    if (record.imageUrl) {
      const imageRef = ref(storage, record.imageUrl);
      await deleteObject(imageRef).catch(err => console.warn("Could not delete image: ", err));
    }
    if (record.audioUrl) {
      const audioRef = ref(storage, record.audioUrl);
      await deleteObject(audioRef).catch(err => console.warn("Could not delete audio: ", err));
    }

    // Delete document from firestore
    await deleteDoc(doc(db, 'records', record.id));
    
    revalidatePath(`/dashboard/${record.category}/${record.subtopic}`);
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function generateAndAddExampleRecord(userId: string, category: string, subtopic: string) {
  try {
    const example = await generateExampleRecord({ category });
    
    // Select a random placeholder image for the category
    const categoryImages = PlaceHolderImages.filter(p => p.id.startsWith(category));
    const randomImage = categoryImages.length > 0 ? categoryImages[Math.floor(Math.random() * categoryImages.length)] : undefined;

    const newRecord = {
      userId,
      title: example.title,
      content: example.content,
      category,
      subtopic,
      imageUrl: randomImage?.imageUrl,
      createdAt: serverTimestamp(),
      isExample: true,
    };
    await addDoc(collection(db, 'records'), newRecord);
    revalidatePath(`/dashboard/${category}/${subtopic}`);
    return { success: true, title: newRecord.title };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function generateMemoirForUser(userId: string) {
    if (!userId) return { error: 'User not found' };

    const recordsQuery = query(collection(db, 'records'), where('userId', '==', userId));
    const querySnapshot = await getDocs(recordsQuery);
    
    if (querySnapshot.empty) {
        return { memoir: '기록이 없어 회고록을 생성할 수 없습니다. 당신의 이야기를 먼저 들려주세요.' };
    }

    const records = querySnapshot.docs.map(doc => doc.data() as LifeRecord);
    const recordsText = records
        .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
        .map(r => `제목: ${r.title}\n내용: ${r.content}`)
        .join('\n\n---\n\n');

    try {
        const result = await generateLifeMemoir({ records: recordsText });
        return { memoir: result.memoir };
    } catch (error: any) {
        return { error: `AI 회고록 생성에 실패했습니다: ${error.message}` };
    }
}


export async function updateUserRole(userId: string, newRole: UserRole) {
    // This action should be protected to be only callable by an admin.
    // Firestore security rules would be the primary enforcement mechanism.
    try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { role: newRole });
        revalidatePath('/dashboard/admin');
        return { success: true };
    } catch (error: any) {
        return { error: `역할 업데이트 실패: ${error.message}` };
    }
}
