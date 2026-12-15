import { useCallback, useRef, useState, type ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export interface ConfirmacaoOpcoes {
  titulo: string;
  descricao?: string;
  /** Rótulo do botão que confirma. Padrão: "Confirmar". */
  confirmarLabel?: string;
  cancelarLabel?: string;
  /** Ação destrutiva: botão de confirmar em vermelho. */
  destrutivo?: boolean;
}

/**
 * Confirmação com a cara do app, no lugar do `window.confirm` nativo.
 *
 * Uso:
 *   const { confirmar, confirmacaoNode } = useConfirmacaoApp();
 *   const excluir = async () => {
 *     if (!(await confirmar({ titulo: 'Excluir?', destrutivo: true }))) return;
 *     ...
 *   };
 *   return <div>{...}{confirmacaoNode}</div>;
 */
export function useConfirmacaoApp(): {
  confirmar: (opcoes: ConfirmacaoOpcoes) => Promise<boolean>;
  confirmacaoNode: ReactNode;
} {
  const [opcoes, setOpcoes] = useState<ConfirmacaoOpcoes | null>(null);
  const resolverRef = useRef<((v: boolean) => void) | null>(null);

  const confirmar = useCallback((opts: ConfirmacaoOpcoes) => {
    // Se já houver uma confirmação aberta, a anterior resolve como cancelada.
    resolverRef.current?.(false);
    setOpcoes(opts);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const fechar = useCallback((resultado: boolean) => {
    resolverRef.current?.(resultado);
    resolverRef.current = null;
    setOpcoes(null);
  }, []);

  const confirmacaoNode = (
    <AlertDialog open={!!opcoes} onOpenChange={(open) => { if (!open) fechar(false); }}>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl max-h-[90dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>{opcoes?.titulo}</AlertDialogTitle>
          {opcoes?.descricao && (
            <AlertDialogDescription>{opcoes.descricao}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xl min-h-11">
            {opcoes?.cancelarLabel ?? 'Cancelar'}
          </AlertDialogCancel>
          <AlertDialogAction
            className={`rounded-xl min-h-11 ${
              opcoes?.destrutivo
                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : ''
            }`}
            onClick={() => fechar(true)}
          >
            {opcoes?.confirmarLabel ?? 'Confirmar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { confirmar, confirmacaoNode };
}
