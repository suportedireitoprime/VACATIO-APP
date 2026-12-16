import * as SheetPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";
import { resolveZIndex, useOverlayRegistration, type OverlayLevel } from "@/lib/overlayStack";

/** Root na pilha central: voltar fecha só o topo; Escape fica com o Radix. */
const Sheet = ({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Root>) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false);
  const isOpen = open ?? uncontrolledOpen;
  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  useOverlayRegistration(isOpen, () => handleOpenChange(false), {
    lockScroll: false,
    manageFocus: false,
    handleEscape: false,
  });
  return <SheetPrimitive.Root open={isOpen} onOpenChange={handleOpenChange} {...props} />;
};

const SheetTrigger = SheetPrimitive.Trigger;

const SheetClose = SheetPrimitive.Close;

const SheetPortal = SheetPrimitive.Portal;

type OverlayLayerProps = {
  /** Camada nomeada (Z_LAYERS). Fundo neste valor, conteúdo em +1. */
  level?: OverlayLevel;
  /** z-index explícito do fundo; conteúdo fica em +1. Vence o level. */
  zIndex?: number;
};

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay> & OverlayLayerProps
>(({ className, level, zIndex, style, ...props }, ref) => (
  <SheetPrimitive.Overlay
    style={{ zIndex: resolveZIndex(level, zIndex), ...style }}
    className={cn(
      "fixed inset-0 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className,
    )}
    {...props}
    ref={ref}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

const sheetVariants = cva(
  "fixed gap-4 overflow-y-auto overscroll-contain bg-background p-6 shadow-lg will-change-transform [transform:translate3d(0,0,0)] [backface-visibility:hidden]",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 max-h-[92dvh] border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top data-[state=open]:animate-in data-[state=closed]:animate-out duration-300",
        bottom:
          "inset-x-0 bottom-0 max-h-[92dvh] border-t sheet-slide-bottom",
        left: "inset-y-0 left-0 h-full max-h-dvh w-[calc(100vw-3rem)] max-w-sm border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left data-[state=open]:animate-in data-[state=closed]:animate-out duration-300 sm:max-w-sm",
        right:
          "inset-y-0 right-0 h-full max-h-dvh w-[calc(100vw-3rem)] max-w-sm border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=open]:animate-in data-[state=closed]:animate-out duration-300 sm:max-w-sm",
        center:
          "inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg rounded-lg data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:fade-out data-[state=open]:fade-in data-[state=open]:animate-in data-[state=closed]:animate-out duration-200",
      },
    },
    defaultVariants: {
      side: "right",
    },
  },
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants>,
    OverlayLayerProps {
  /** true quando a própria folha já tem botão de fechar customizado, para não duplicar o X. */
  hideCloseButton?: boolean;
}

const SheetContent = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Content>, SheetContentProps>(
  ({ side = "right", className, children, level, zIndex, style, hideCloseButton, ...props }, ref) => (
    <SheetPortal>
      <SheetOverlay level={level} zIndex={zIndex} />
      <SheetPrimitive.Content
        ref={ref}
        style={{ zIndex: resolveZIndex(level, zIndex) + 1, ...style }}
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        {!hideCloseButton && (
        <SheetPrimitive.Close
          aria-label="Fechar"
          className="absolute right-[calc(0.75rem+var(--sai-right,0px))] top-[calc(0.75rem+var(--sai-top,0px))] flex h-11 w-11 items-center justify-center rounded-full bg-secondary/80 opacity-90 ring-offset-background transition-opacity hover:bg-secondary hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none sm:right-4 sm:top-4"
        >
          <X className="h-6 w-6" strokeWidth={2} />
          <span className="sr-only">Fechar</span>
        </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  ),
);
SheetContent.displayName = SheetPrimitive.Content.displayName;

const SheetHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-2 text-center sm:text-left", className)} {...props} />
);
SheetHeader.displayName = "SheetHeader";

const SheetFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)} {...props} />
);
SheetFooter.displayName = "SheetFooter";

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title ref={ref} className={cn("text-lg font-semibold text-foreground", className)} {...props} />
));
SheetTitle.displayName = SheetPrimitive.Title.displayName;

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
SheetDescription.displayName = SheetPrimitive.Description.displayName;

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
};
