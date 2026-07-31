"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellRing, LoaderCircle } from "lucide-react";
import { toggleWatchlist } from "@/actions/watchlist";
import { Button } from "@/components/ui/button";

interface WatchButtonProps {
  hospitalId: string;
  initialWatching: boolean;
  isLoggedIn: boolean;
}

export function WatchButton({ hospitalId, initialWatching, isLoggedIn }: WatchButtonProps) {
  const router = useRouter();
  const [watching, setWatching] = useState(initialWatching);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=/rs/${hospitalId}`);
      return;
    }

    startTransition(async () => {
      const result = await toggleWatchlist(hospitalId, null);
      if ("error" in result) return;
      setWatching(result.watching);
    });
  }

  return (
    <Button
      type="button"
      variant={watching ? "default" : "outline"}
      onClick={handleClick}
      disabled={isPending}
      className="gap-2"
    >
      {isPending ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : watching ? (
        <BellRing className="size-4" />
      ) : (
        <Bell className="size-4" />
      )}
      {watching ? "Dipantau" : "Pantau RS ini"}
    </Button>
  );
}