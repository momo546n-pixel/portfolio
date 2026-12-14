"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  EDUCATION_TYPES,
  type Education,
  type EducationType,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { inputCls } from "@/components/admin/form";
import {
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  GraduationCap,
  Award,
} from "lucide-react";

export function EducationManager({ initial }: { initial: Education[] }) {
  const supabase = createClient();
  const [items, setItems] = useState<Education[]>(initial);
  const [title, setTitle] = useState("");
  const [institution, setInstitution] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState<EducationType>("certification");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    const order = items.filter((x) => x.type === type).length;
    const { data, error: dbError } = await supabase
      .from("education")
      .insert({
        title: title.trim(),
        institution: institution.trim() || null,
        year: year.trim() || null,
        type,
        mention: null,
        display_order: order,
      })
      .select()
      .single();
    if (dbError || !data) {
      setError("Ajout impossible. Vérifiez votre connexion.");
      setBusy(false);
      return;
    }
    setItems((p) => [...p, data as Education]);
    setTitle("");
    setInstitution("");
    setYear("");
    setBusy(false);
  }

  async function persist(id: string, patch: Partial<Education>) {
    setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    await supabase.from("education").update(patch).eq("id", id);
  }

  async function remove(id: string) {
    if (!confirm("Supprimer cette entrée ?")) return;
    setItems((p) => p.filter((x) => x.id !== id));
    await supabase.from("education").delete().eq("id", id);
  }

  async function move(id: string, dir: -1 | 1) {
    const current = items.find((x) => x.id === id);
    if (!current) return;
    const sameType = items
      .filter((x) => x.type === current.type)
      .sort((a, b) => a.display_order - b.display_order);
    const idx = sameType.findIndex((x) => x.id === id);
    const swap = sameType[idx + dir];
    if (!swap) return;
    await Promise.all([
      persist(id, { display_order: swap.display_order }),
      persist(swap.id, { display_order: current.display_order }),
    ]);
  }

  async function changeType(item: Education, next: EducationType) {
    if (next === item.type) return;
    const order = items.filter((x) => x.type === next).length;
    await persist(item.id, { type: next, display_order: order });
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={add}
        className="rounded-lg border border-border bg-card p-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">
              Intitulé <span className="text-muted-foreground">(obligatoire)</span>
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Oracle Cloud Infrastructure 2026 Certified AI Foundations Associate"
              className={inputCls}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Organisme</label>
            <input
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Ex. Oracle, ESMT · Cisco Networking Academy…"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Année</label>
            <input
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ex. 2026"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as EducationType)}
              className={inputCls}
            >
              {EDUCATION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={busy} className="w-full">
              <Plus className="h-4 w-4" /> Ajouter
            </Button>
          </div>
        </div>
      </form>

      {error && <p className="text-sm text-red-600 dark:text-red-500">{error}</p>}

      {EDUCATION_TYPES.map((t) => {
        const group = items
          .filter((x) => x.type === t.value)
          .sort((a, b) => a.display_order - b.display_order);
        if (!group.length) return null;
        const Icon = t.value === "certification" ? Award : GraduationCap;
        return (
          <div key={t.value}>
            <h2 className="mb-3 inline-flex items-center gap-2 font-semibold">
              <Icon className="h-5 w-5 text-accent" /> {t.label}
            </h2>
            <ul className="space-y-3">
              {group.map((x, i) => (
                <li key={x.id} className="rounded-md border border-border bg-card p-3">
                  <div className="flex items-start gap-2">
                    <div className="grid flex-1 gap-2 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Intitulé
                        </label>
                        <input
                          value={x.title}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((y) =>
                                y.id === x.id ? { ...y, title: e.target.value } : y,
                              ),
                            )
                          }
                          onBlur={(e) =>
                            persist(x.id, { title: e.target.value.trim() })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Organisme
                        </label>
                        <input
                          value={x.institution ?? ""}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((y) =>
                                y.id === x.id
                                  ? { ...y, institution: e.target.value }
                                  : y,
                              ),
                            )
                          }
                          onBlur={(e) =>
                            persist(x.id, {
                              institution: e.target.value.trim() || null,
                            })
                          }
                          placeholder="Ex. Oracle"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Année
                        </label>
                        <input
                          value={x.year ?? ""}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((y) =>
                                y.id === x.id ? { ...y, year: e.target.value } : y,
                              ),
                            )
                          }
                          onBlur={(e) =>
                            persist(x.id, { year: e.target.value.trim() || null })
                          }
                          placeholder="Ex. 2026"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Mention / précision
                        </label>
                        <input
                          value={x.mention ?? ""}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((y) =>
                                y.id === x.id
                                  ? { ...y, mention: e.target.value }
                                  : y,
                              ),
                            )
                          }
                          onBlur={(e) =>
                            persist(x.id, {
                              mention: e.target.value.trim() || null,
                            })
                          }
                          placeholder="Ex. Mention Assez Bien"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Type
                        </label>
                        <select
                          value={x.type}
                          onChange={(e) =>
                            changeType(x, e.target.value as EducationType)
                          }
                          className={inputCls}
                        >
                          {EDUCATION_TYPES.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => move(x.id, -1)}
                        disabled={i === 0}
                        aria-label="Monter"
                        className="rounded-md p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(x.id, 1)}
                        disabled={i === group.length - 1}
                        aria-label="Descendre"
                        className="rounded-md p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(x.id)}
                        aria-label="Supprimer"
                        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {!items.length && (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Aucune formation ni certification pour le moment.
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        Les modifications sont enregistrées automatiquement (à la sortie du champ).
      </p>
    </div>
  );
}
