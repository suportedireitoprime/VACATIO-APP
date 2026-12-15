import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

import { cn } from "@/lib/utils";
import { resolveZIndex, useOverlayRegistration, type OverlayLevel } from "@/lib/overlayStack";

/**
 * Root na pilha central: voltar fecha só o topo (respeitando
 * dismissible={false}); Escape e arrastar continuam com o vaul.
 */
const Drawer = ({
  shouldScaleBackground = true,
  open,
  defaultOpen,
  onOpenChange,
  dismissible,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) => {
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
    dismissible: dismissible !== false,
  });
  return (
    <DrawerPrimitive.Root
      shouldScaleBackground={shouldScaleBackground}
      open={isOpen}
      onOpenChange={handleOpenChange}
      dismissible={dismissible}
      {...props}
    />
  );
};
Drawer.displayName = "Drawer";

const DrawerTrigger = DrawerPrimitive.Trigger;

const DrawerPortal = DrawerPrimitive.Portal;

const DrawerClose = DrawerPrimitive.Close;

type OverlayLayerProps = {
  /** Camada nomeada (Z_LAYERS). Fundo neste valor, conteúdo em +1. */
  level?: OverlayLevel;
  /** z-index explícito do fundo; conteúdo fica em +1. Vence o level. */
  zIndex?: number;
};

const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay> & OverlayLayerProps
>(({ className, level, zIndex, style, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    style={{ zIndex: resolveZIndex(level, zIndex), ...style }}
    className={cn("fixed inset-0 bg-black/80", className)}
    {...props}
  />
));
DrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName;

const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> &
    OverlayLayerProps & {
      /** Esconda a alça quando o drawer não arrasta (dismissible={false}). */
      hideHandle?: boolean;
    }
>(({ className, children, hideHandle, level, zIndex, style, ...props }, ref) => (
  <DrawerPortal>
    <DrawerOverlay level={level} zIndex={zIndex} />
    <DrawerPrimitive.Content
      ref={ref}
      style={{ zIndex: resolveZIndex(level, zIndex) + 1, ...style }}
      className={cn(
        "fixed inset-x-0 bottom-0 mt-24 flex h-auto max-h-[92dvh] flex-col rounded-t-[10px] border bg-background",
        className,
      )}
      {...props}
    >
      {!hideHandle && <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" />}
      {children}
    </DrawerPrimitive.Content>
  </DrawerPortal>
));
DrawerContent.displayName = "DrawerContent";

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)} {...props} />
);
DrawerHeader.displayName = "DrawerHeader";

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />
);
DrawerFooter.displayName = "DrawerFooter";

const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
DrawerTitle.displayName = DrawerPrimitive.Title.displayName;

const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
DrawerDescription.displayName = DrawerPrimitive.Description.displayName;

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
