import { QRCodeGenerator } from '@/components/qr-code-generator';
import { Toaster } from "@/components/ui/toaster"
import { ModeToggle } from "@/components/mode-toggle";
import { Check, ChevronLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="relative bg-background min-h-screen">
      <main className="w-full max-w-lg mx-auto">
        <header className="flex items-center justify-between p-4 border-b">
          <Button variant="ghost" size="icon">
            <ChevronLeft />
          </Button>
          <h1 className="font-semibold text-lg">
            QR code - Website
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Trash2 />
            </Button>
            <ModeToggle />
            <Button variant="ghost">
              <Check className="mr-2" />
              Done
            </Button>
          </div>
        </header>

        <div className="p-4">
          <QRCodeGenerator />
        </div>
        <Toaster />
      </main>
    </div>
  );
}
