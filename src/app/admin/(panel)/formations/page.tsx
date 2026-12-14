import { createClient } from "@/lib/supabase/server";
import { EducationManager } from "@/components/admin/education-manager";
import type { Education } from "@/lib/types";

export default async function FormationsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("education")
    .select("*")
    .order("type", { ascending: true })
    .order("display_order", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Formations & certifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ajoutez, modifiez, réordonnez ou supprimez vos formations et certifications.
      </p>
      <div className="mt-6">
        <EducationManager initial={(data as Education[]) ?? []} />
      </div>
    </div>
  );
}
