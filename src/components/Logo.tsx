/**
 * Marca "Pontezinha": "PONTE" em caixa alta arredondada (Fredoka) + "zinha"
 * em script solto (Pacifico), reproduzindo a composição da logo original
 * (letreiro em duas linhas) com fontes reais — nítido em qualquer tamanho.
 */
export default function Logo({
  variant = "stacked",
  className = "",
}: {
  variant?: "stacked" | "inline";
  className?: string;
}) {
  if (variant === "inline") {
    return (
      <div className={`flex items-baseline gap-1.5 ${className}`}>
        <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
          Ponte
        </span>
        <span className="font-script text-xl text-sunny-200">zinha</span>
      </div>
    );
  }

  return (
    <div className={`text-center leading-none ${className}`}>
      <span className="block font-display text-4xl font-bold uppercase tracking-wide text-brand-800">
        Ponte
      </span>
      <span className="-mt-1 block font-script text-4xl text-sunny-500">
        zinha
      </span>
    </div>
  );
}
