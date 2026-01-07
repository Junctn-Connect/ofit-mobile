'use client';

import { useState } from "react";
import { Camera } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FoodLogger from "@/components/nutrition/FoodLogger";

interface FoodLoggerModalProps {
  children?: React.ReactNode;
}

export function FoodLoggerModal({ children }: FoodLoggerModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center gap-1 transition-colors text-muted-foreground hover:text-foreground h-auto py-2"
          >
            <Camera className="w-5 h-5" />
            <span className="text-xs">Log Food</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            Log Food with Photo
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <FoodLogger />
        </div>
      </DialogContent>
    </Dialog>
  );
}
