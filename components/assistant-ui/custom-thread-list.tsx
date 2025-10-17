import type { FC } from "react";
import { ArchiveIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useThreads } from "@/lib/thread-context";
import { useToast } from "@/components/ui/toast-provider";

export const ThreadList: FC = () => {
  return (
    <div className="aui-root aui-thread-list-root flex flex-col items-stretch gap-1.5">
      <ThreadListNew />
      <ThreadListItems />
    </div>
  );
};

const ThreadListNew: FC = () => {
  const { createThread } = useThreads();
  const toast = useToast();

  const handleNewThread = () => {
    const threadId = createThread();
    toast.success('New thread created!', {
      description: 'A new conversation thread has been started.',
      duration: 2000,
    });
    // Set as active thread
    // Note: In a real implementation, you'd want to navigate to this thread
    console.log('Created new thread:', threadId);
  };

  return (
    <Button
      onClick={handleNewThread}
      className="aui-thread-list-new flex items-center justify-start gap-1 rounded-lg px-2.5 py-2 text-start hover:bg-muted"
      variant="ghost"
    >
      <PlusIcon />
      New Thread
    </Button>
  );
};

const ThreadListItems: FC = () => {
  const { threads, isLoading, activeThreadId, setActiveThread, archiveThread } = useThreads();

  if (isLoading) {
    return <ThreadListSkeleton />;
  }

  return (
    <div className="flex flex-col gap-1">
      {threads.map((thread) => (
        <ThreadListItem
          key={thread.id}
          thread={thread}
          isActive={thread.id === activeThreadId}
          onSelect={() => setActiveThread(thread.id)}
          onArchive={() => archiveThread(thread.id)}
        />
      ))}
    </div>
  );
};

const ThreadListSkeleton: FC = () => {
  return (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          role="status"
          aria-label="Loading threads"
          aria-live="polite"
          className="aui-thread-list-skeleton-wrapper flex items-center gap-2 rounded-md px-3 py-2"
        >
          <Skeleton className="aui-thread-list-skeleton h-[22px] flex-grow" />
        </div>
      ))}
    </>
  );
};

interface ThreadListItemProps {
  thread: { id: string; title: string; updatedAt: string };
  isActive: boolean;
  onSelect: () => void;
  onArchive: () => void;
}

const ThreadListItem: FC<ThreadListItemProps> = ({
  thread,
  isActive,
  onSelect,
  onArchive
}) => {
  const toast = useToast();

  const handleArchive = () => {
    onArchive();
    toast.warning('Thread archived', {
      description: `"${thread.title}" has been moved to archive.`,
      duration: 2000,
    });
  };

  return (
    <div
      className={`aui-thread-list-item flex items-center gap-2 rounded-lg transition-all hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
        isActive ? 'bg-muted' : ''
      }`}
    >
      <button
        onClick={onSelect}
        className="aui-thread-list-item-trigger flex-grow px-3 py-2 text-start"
      >
        <span className="aui-thread-list-item-title text-sm">
          {thread.title}
        </span>
      </button>
      <TooltipIconButton
        onClick={handleArchive}
        className="aui-thread-list-item-archive mr-3 ml-auto size-4 p-0 text-foreground hover:text-primary"
        variant="ghost"
        tooltip="Archive thread"
      >
        <ArchiveIcon />
      </TooltipIconButton>
    </div>
  );
};
