"use client";
import { Loader } from "lucide-react";
import { useConvexAuth } from "convex/react";
import { useRouter } from "next/navigation";

import { Thread } from "@/features/messages/components/thread";
import { Profile } from "@/features/members/components/profile";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { usePanel } from "@/hooks/use-panel";
import { useEffect, useRef } from "react";

import { Sidebar } from "./sidebar";
import { Toolbar } from "./toolbar";
import { WorkspaceSidebar } from "./workspace-sidebar";

import { Id } from "../../../../convex/_generated/dataModel";

interface WorkspaceIdLayoutProps {
  children: React.ReactNode;
};

const WorkspaceIdLayout = ({ children }: WorkspaceIdLayoutProps) => {
  const router = useRouter();
  const { isAuthenticated, isLoading: isLoadingAuth } = useConvexAuth();
  const { parentMessageId, profileMemberId, onClose } = usePanel();
  const groupRef = useRef<any>(null);

  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      router.replace("/login-page");
    }
  }, [isLoadingAuth, isAuthenticated, router]);

  useEffect(() => {
    const saved = localStorage.getItem("ca-workspace-layout");
    if (saved && groupRef.current) {
      try {
        groupRef.current.setLayout(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const showPanel = !!parentMessageId || !!profileMemberId;

  return (
    <div className="h-full">
      <Toolbar />
      <div className="flex h-[calc(100vh-40px)]">
        <Sidebar />
        <ResizablePanelGroup
          orientation="horizontal"
          id="workspace-layout"
          groupRef={groupRef}
          onLayoutChanged={(layout) => {
            localStorage.setItem("ca-workspace-layout", JSON.stringify(layout));
          }}
        >
          <ResizablePanel
            defaultSize={20}
            minSize={11}
            className="bg-[#5E2C5F]"
            id="workspace-sidebar"
          >
            <WorkspaceSidebar />
          </ResizablePanel>
          <ResizableHandle withHandle id="workspace-handle-1" />
          <ResizablePanel minSize={20} id="workspace-content">
            {children}
          </ResizablePanel>
          {showPanel && (
            <>
              <ResizableHandle withHandle id="workspace-handle-2" />
              <ResizablePanel minSize={20} defaultSize={29} id="workspace-panel">
                {parentMessageId ? (
                  <Thread
                    messageId={parentMessageId as Id<"messages">}
                    onClose={onClose}
                  />
                ) : profileMemberId ? (
                  <Profile
                    memberId={profileMemberId as Id<"members">}
                    onClose={onClose}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Loader className="size-5 animate-spin text-muted-foreground" />
                  </div>
                )}
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default WorkspaceIdLayout;