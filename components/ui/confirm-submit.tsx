"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "./button";

interface ConfirmSubmitProps extends ButtonProps {
  message: string;
  pendingText?: string;
}

export function ConfirmSubmit({ message, children, pendingText, onClick, ...props }: ConfirmSubmitProps) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      loading={pending}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}
