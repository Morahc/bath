"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  title: string;
  description: string;
  // Names the action, e.g. "Delete product", rather than a generic "Continue".
  confirmLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleConfirm: () => void;
  isLoading?: boolean;
}

// Used for deletions, which can't be undone.
export function Confirm(props: ConfirmDialogProps) {
  const {
    isLoading = false,
    handleConfirm,
    title,
    description,
    confirmLabel,
    ...actions
  } = props;

  return (
    <AlertDialog {...actions}>
      <AlertDialogContent>
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? "Deleting…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
