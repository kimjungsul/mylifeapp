'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { BookHeart, ChevronDown } from 'lucide-react';
import { lifeCategories } from '@/lib/categories';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();

  const isActive = (path: string) => {
    return pathname === path;
  };
  
  const isParentActive = (categoryId: string) => {
    return pathname.startsWith(`/dashboard/${categoryId}`);
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-lg font-semibold text-primary outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BookHeart className="h-6 w-6" />
          <span className="min-w-0 group-data-[collapsible=icon]:-ml-8 group-data-[collapsible=icon]:opacity-0">
            My Life
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {lifeCategories.map((category) => (
            <Collapsible key={category.id} asChild defaultOpen={isParentActive(category.id)}>
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                   <SidebarMenuButton
                     isActive={isParentActive(category.id) && category.subtopics.every(sub => !pathname.includes(sub.id))}
                     className="justify-between"
                   >
                     <span>{category.name}</span>
                     <ChevronDown className="h-4 w-4 transition-transform duration-200 [&[data-state=open]]:-rotate-180" />
                   </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent asChild>
                  <SidebarMenuSub>
                    {category.subtopics.map((subtopic) => (
                      <SidebarMenuSubItem key={subtopic.id}>
                        <Link href={`/dashboard/${category.id}/${subtopic.id}`} legacyBehavior passHref>
                          <SidebarMenuSubButton
                            isActive={isActive(`/dashboard/${category.id}/${subtopic.id}`)}
                          >
                            {subtopic.name}
                          </SidebarMenuSubButton>
                        </Link>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
