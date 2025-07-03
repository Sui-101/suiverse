import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { clsx } from "clsx";

export function Modal({ title, children, trigger }: { title: string; children: React.ReactNode; trigger: React.ReactNode }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-6 shadow-xl focus:outline-none"
        >
          <Dialog.Title className="mb-4 text-xl font-semibold">{title}</Dialog.Title>
          {children}
          <Dialog.Close asChild>
            <button className="absolute p-1 rounded-full top-4 right-4 hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}