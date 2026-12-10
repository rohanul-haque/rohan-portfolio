"use client";

import { type SettingsFormInput } from "@rohan/shared";
import { useFormContext, useWatch } from "react-hook-form";
import { StickerBadge } from "@/components/site/sticker-badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const SOCIALS = [
  { name: "facebook", label: "Facebook URL", placeholder: "https://facebook.com/…" },
  { name: "instagram", label: "Instagram URL", placeholder: "https://instagram.com/…" },
  { name: "linkedin", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/…" },
  { name: "github", label: "GitHub URL", placeholder: "https://github.com/…" },
  { name: "youtube", label: "YouTube Channel URL", placeholder: "https://youtube.com/@…" },
  { name: "x", label: "X / Twitter URL", placeholder: "https://x.com/…" },
] as const;

export function SocialsCard() {
  const form = useFormContext<SettingsFormInput>();
  const socials = useWatch({ control: form.control, name: "socials" });
  const count = Object.values(socials ?? {}).filter((v) => typeof v === "string" && v.trim() !== "").length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl font-heading">Social &amp; Profile Links</h2>
        </CardTitle>
        <CardAction>
          <StickerBadge color="yellow">
            {count} {count === 1 ? "Link" : "Links"}
          </StickerBadge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {SOCIALS.map(({ name, label, placeholder }) => (
          <FormField
            key={name}
            control={form.control}
            name={`socials.${name}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input type="url" placeholder={placeholder} {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </CardContent>
    </Card>
  );
}
