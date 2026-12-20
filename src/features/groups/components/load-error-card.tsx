"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type LoadErrorCardProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

export function LoadErrorCard({
  message,
  isRetrying,
  onRetry,
}: LoadErrorCardProps) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <p role="alert" className="text-error">
        {message}
      </p>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
        Thử lại
      </Button>
    </Card>
  );
}
