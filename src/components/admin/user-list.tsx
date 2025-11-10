'use client';

import { collection, onSnapshot, query } from 'firebase/firestore';
import { useEffect, useState, useTransition } from 'react';
import { db } from '@/lib/firebase';
import type { AppUser, UserRole } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { updateUserRole } from '@/lib/actions';
import { useToast } from '../ui/use-toast';
import { Loader2 } from 'lucide-react';

export function UserList() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const usersData = querySnapshot.docs.map((doc) => doc.data() as AppUser);
      setUsers(usersData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const RoleBadge = ({ role }: { role: UserRole }) => {
    const variant: 'default' | 'secondary' | 'destructive' =
      role === 'admin'
        ? 'destructive'
        : role === 'premium'
        ? 'default'
        : 'secondary';
    return <Badge variant={variant}>{role}</Badge>;
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) return `${names[0][0]}${names[1][0]}`;
    return name.substring(0, 2);
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>사용자 관리</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>사용자</TableHead>
              <TableHead>이메일</TableHead>
              <TableHead className="text-right">역할</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-6 w-20 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              users.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={user.photoURL ?? undefined} />
                            <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.displayName || 'Unnamed User'}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="text-right">
                    <RoleSelector user={user} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}


function RoleSelector({ user }: { user: AppUser }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const handleRoleChange = (newRole: UserRole) => {
        startTransition(async () => {
            const result = await updateUserRole(user.uid, newRole);
            if(result.success) {
                toast({ title: "✅ 역할이 업데이트되었습니다.", description: `${user.displayName || user.email}님의 역할이 ${newRole}(으)로 변경되었습니다.`});
            } else {
                toast({ variant: "destructive", title: "❌ 업데이트 실패", description: result.error});
            }
        });
    }

    const variant: 'default' | 'secondary' | 'destructive' =
      user.role === 'admin'
        ? 'destructive'
        : user.role === 'premium'
        ? 'default'
        : 'secondary';

    return (
        <div className="flex justify-end items-center gap-2">
            {isPending && <Loader2 className="h-4 w-4 animate-spin"/>}
            <Select
              defaultValue={user.role}
              onValueChange={(value: UserRole) => handleRoleChange(value)}
              disabled={isPending}
            >
              <SelectTrigger className={`w-[110px] [&>span]:capitalize ${
                variant === 'destructive' ? 'border-destructive text-destructive' : ''
              } ${
                variant === 'default' ? 'border-primary text-primary' : ''
              }`}>
                <SelectValue placeholder="Select role" className="capitalize" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
        </div>
    );
}
