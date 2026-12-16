import { CATEGORIAS, type CategoriaId } from "@/lib/dicionarioCategorias";
import { cn } from "@/lib/utils";
import { Flame, Sparkles, Scroll } from "lucide-react";

interface Props {
  active: CategoriaId;
  onChange: (id: CategoriaId) => void;
  counts?: Partial<Record<CategoriaId, number>>;
  /** Na página, a fileira sangra até a margem da tela. Dentro de folha, não. */
  bleed?: boolean;
}

const ICONS: Partial<Record<CategoriaId, JSX.Element>> = {
  em_alta: <Flame className="h-3.5 w-3.5" />,
  latins: <Scroll className="h-3.5 w-3.5" />,
  todas: <Sparkles className="h-3.5 w-3.5" />,
};

/** Chips de categoria no padrão novo: grafite, ativo na cor azul da área do dicionário. */
export default function DicionarioCategoryChips({ active, onChange, counts, bleed = true }: Props) {
  return (
    <div
      className={cn(
        "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        bleed && "-mx-6 px-6 sm:-mx-8 sm:px-8 lg:-mx-14 lg:px-14",
      )}
    >
      <div className="flex gap-2 pb-1">
        {CATEGORIAS.map((c) => {
          const isActive = c.id === active;
          const count = counts?.[c.id];
          if (c.id === "em_alta" && typeof count === "number" && count === 0) return null;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(c.id)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors active:scale-95",
                isActive
                  ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                  : "border-white/12 bg-[#141416] text-white/75 hover:border-[#3B82F6]/50 hover:text-white",
              )}
            >
              {ICONS[c.id]}
              <span>{c.label}</span>
              {typeof count === "number" && count > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    isActive ? "bg-white/20 text-white" : "bg-white/10 text-white/55",
                  )}
                >
                  {count > 999 ? `${Math.round(count / 100) / 10}k` : count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
