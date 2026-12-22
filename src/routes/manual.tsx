import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Home as HomeIcon, SearchX } from "lucide-react";
import { useMemo, useState } from "react";

import { Buscador, Cargando, Fallo } from "@/components/admin-ui";
import { AppShell } from "@/components/app-shell";
import { MANUAL, type EntradaManual } from "@/lib/manual-usuario";
import { useMenu, type ItemNav } from "@/lib/navegacion";
import { usePermisos } from "@/lib/permisos";
import { normalizar } from "@/lib/utils";

export const Route = createFileRoute("/manual")({
  head: () => ({
    meta: [
      { title: "Manual del usuario — Juventud con Valores" },
      { name: "description", content: "Cómo se usa cada pantalla del sistema." },
    ],
  }),
  component: ManualPage,
});

type Pantalla = { item: ItemNav; entrada: EntradaManual; texto: string };

function ManualPage() {
  const { cargando, error, reintentar } = usePermisos();
  const { menu } = useMenu();
  const [q, setQ] = useState("");
  const [abiertas, setAbiertas] = useState<ReadonlySet<string>>(new Set());

  // Solo las pantallas del menú del usuario que tienen contenido en el manual.
  const grupos = useMemo(() => {
    const buscado = normalizar(q.trim());
    return menu
      .map((g) => ({
        titulo: g.titulo ?? "Inicio",
        icon: g.icon ?? HomeIcon,
        pantallas: g.items
          .flatMap((item): Pantalla[] => {
            const entrada = MANUAL[item.to];
            if (!entrada) return [];
            const texto = normalizar(
              [
                item.label,
                entrada.titulo,
                entrada.paraQue,
                ...entrada.pasos,
                ...(entrada.consejos ?? []),
              ].join(" "),
            );
            return [{ item, entrada, texto }];
          })
          .filter((p) => !buscado || p.texto.includes(buscado)),
      }))
      .filter((g) => g.pantallas.length > 0);
  }, [menu, q]);

  const buscando = q.trim() !== "";
  const total = grupos.reduce((n, g) => n + g.pantallas.length, 0);

  const alternar = (ruta: string) =>
    setAbiertas((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(ruta)) nuevo.delete(ruta);
      else nuevo.add(ruta);
      return nuevo;
    });

  return (
    <AppShell>
      <div className="px-5 pt-5 pb-16 lg:pb-32">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Sistema</p>
        <h1 className="font-display mt-1 text-[2rem] leading-none font-bold">Manual del usuario</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cómo se usa cada pantalla a la que usted tiene acceso.
        </p>

        <div className="mt-5">
          <Buscador valor={q} onCambio={setQ} placeholder="Buscar una pantalla o una palabra…" />
        </div>

        {error ? (
          <div className="space-y-3">
            <Fallo error={error} texto="No se pudo cargar el menú." />
            <button
              onClick={() => reintentar()}
              className="h-11 rounded-xl border border-input bg-card px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Reintentar
            </button>
          </div>
        ) : cargando ? (
          <Cargando />
        ) : total === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center">
            <SearchX className="size-6 text-muted-foreground" />
            <p className="text-sm font-semibold">No encontramos nada para “{q.trim()}”</p>
            <p className="text-sm text-muted-foreground">
              Pruebe con otra palabra o borre la búsqueda para ver todas las pantallas.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo}>
                <h2 className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  <g.icon className="size-4" />
                  {g.titulo}
                </h2>
                <ul className="grid grid-cols-1 gap-3">
                  {g.pantallas.map(({ item, entrada }) => {
                    const abierta = buscando || abiertas.has(item.to);
                    const idPanel = `manual-${item.to.replace(/\W+/g, "-")}`;
                    return (
                      <li
                        key={item.to}
                        className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-soft"
                      >
                        <button
                          type="button"
                          onClick={() => alternar(item.to)}
                          aria-expanded={abierta}
                          aria-controls={idPanel}
                          className="flex min-h-14 w-full items-center gap-3 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                        >
                          <item.icon className="size-5 shrink-0 text-primary" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold">{item.label}</span>
                            <span className="block text-[13px] text-muted-foreground">
                              {entrada.paraQue}
                            </span>
                          </span>
                          <ChevronDown
                            className={`size-5 shrink-0 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`}
                          />
                        </button>

                        {abierta && (
                          <div id={idPanel} className="space-y-4 border-t border-border/60 p-4">
                            <div>
                              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Cómo se usa
                              </h3>
                              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
                                {entrada.pasos.map((p) => (
                                  <li key={p}>{p}</li>
                                ))}
                              </ol>
                            </div>
                            {entrada.consejos && entrada.consejos.length > 0 && (
                              <div className="rounded-xl bg-primary-soft p-3">
                                <h3 className="text-xs font-semibold tracking-wider text-primary uppercase">
                                  Consejos y avisos
                                </h3>
                                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
                                  {entrada.consejos.map((c) => (
                                    <li key={c}>{c}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {item.to !== "/manual" && (
                              <Link
                                to={item.to}
                                className="inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                Abrir pantalla
                              </Link>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
