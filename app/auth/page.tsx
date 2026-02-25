"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, UserCircle2 } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BackgroundSurface } from "@/components/ui/background-surface";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { SaegLogo } from "@/components/ui/saeg-logo";
import { getDeviceId } from "@/lib/repositories";
import { useSessionStore } from "@/lib/stores/session-store";
import { useUiStore } from "@/lib/stores/ui-store";
import { AppRole } from "@/lib/types";

const authSchema = z.object({
  nom: z.string().min(2, "Nom requis"),
  role: z.enum(["ADMIN", "SUPERVISEUR", "QHSE", "LOGISTIQUE", "VENTES", "SECURITE", "STAFF"]),
  pin: z.string().min(4, "PIN min. 4 caractères")
});

type AuthForm = z.infer<typeof authSchema>;

export default function AuthPage() {
  const router = useRouter();
  const { user, login } = useSessionStore();
  const pushToast = useUiStore((s) => s.pushToast);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: { nom: "", role: "STAFF", pin: "" }
  });

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [router, user]);

  const onSubmit = async (values: AuthForm) => {
    const deviceId = await getDeviceId();
    login({
      id: `user-${values.nom.toLowerCase().replace(/\s+/g, "-") || "saeg"}`,
      ...values,
      connectedAt: new Date().toISOString(),
      deviceId
    });
    pushToast("Session locale démarrée", "success");
    router.replace("/dashboard");
  };

  const roleOptions: Array<{ value: AppRole; label: string }> = [
    { value: "ADMIN", label: "Admin" },
    { value: "SUPERVISEUR", label: "Superviseur" },
    { value: "QHSE", label: "QHSE" },
    { value: "LOGISTIQUE", label: "Logistique" },
    { value: "VENTES", label: "Ventes" },
    { value: "SECURITE", label: "Sécurité" },
    { value: "STAFF", label: "Staff" }
  ];

  return (
    <BackgroundSurface image="/images/stitch/guide-terrain-cover.png">
      <main className="flex min-h-dvh items-center px-4 py-8">
        <div className="mx-auto w-full max-w-md space-y-4">
          <div className="glass rounded-3xl p-4">
            <div className="mb-4 flex items-center gap-3">
              <SaegLogo />
            </div>
            <h1 className="text-2xl font-black text-white">Connexion</h1>
            <p className="text-sm text-white/70">Choisissez un rôle et démarrez une session mock locale.</p>
          </div>

          <Card>
            <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
              <Field label="Rôle" error={errors.role?.message}>
                <Select {...register("role")}>
                  {roleOptions.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Nom" error={errors.nom?.message}>
                <div className="relative">
                  <UserCircle2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input className="pl-10" placeholder="Ex: Jean Mbina" {...register("nom")} />
                </div>
              </Field>
              <Field label="PIN" hint="Mock" error={errors.pin?.message}>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input className="pl-10" type="password" inputMode="numeric" placeholder="••••" {...register("pin")} />
                </div>
              </Field>
              <Button fullWidth type="submit" disabled={isSubmitting}>
                Se connecter
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </BackgroundSurface>
  );
}
