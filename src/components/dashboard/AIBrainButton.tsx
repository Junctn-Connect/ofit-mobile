import { Button } from "@/components/ui/button";
import { Brain, MessageCircle } from "lucide-react";
import { useState } from "react";
import PhoneWidget from "./PhoneWidget";

const AIBrainButton = () => {
  const [showChat, setShowChat] = useState(false);

  return (
    <>
    <Button
      size="lg"
      className="gradient-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-105 group"
        onClick={() => setShowChat(true)}
    >
      <div className="flex items-center gap-2">
        <Brain className="w-5 h-5 group-hover:animate-pulse" />
        <span className="font-semibold">Chat with AI Brain</span>
        <MessageCircle className="w-4 h-4" />
      </div>
    </Button>

      {showChat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-md w-full max-h-[80vh]">
            <PhoneWidget onClose={() => setShowChat(false)} />
          </div>
        </div>
      )}
    </>
  );
};

export default AIBrainButton;

