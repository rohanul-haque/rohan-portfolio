"use client";

import { type SettingsFormInput } from "@rohan/shared";
import { useFormContext, useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { TagInput } from "@/components/dashboard/tag-input";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TITLE_MAX = 70;
const DESCRIPTION_MAX = 160;

function Counter({ length, max }: { length: number; max: number }) {
  return (
    <span className={length > max ? "text-sm text-red-500" : "text-sm text-muted-foreground"} aria-live="polite">
      {length}/{max}
    </span>
  );
}

export function IdentitySeoCard() {
  const form = useFormContext<SettingsFormInput>();
  const title = useWatch({ control: form.control, name: "siteTitle" }) ?? "";
  const description = useWatch({ control: form.control, name: "seo.metaDescription" }) ?? "";

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl font-heading">Site Identity &amp; SEO Metadata</h2>
        </CardTitle>
        <CardAction>
          <Badge variant="neutral">Global</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="siteTitle"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between gap-2">
                  <FormLabel>Site Title</FormLabel>
                  <Counter length={title.length} max={TITLE_MAX} />
                </div>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="brandLabel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Navbar Brand Label</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="brandLogo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Brand Logo</FormLabel>
              <ImageUploader value={field.value} onChange={field.onChange} folder="settings" hint="Navbar logo" />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="canonicalUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Canonical Domain URL</FormLabel>
              <FormControl>
                <Input type="url" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="seo.metaDescription"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between gap-2">
                <FormLabel>Default Meta Description</FormLabel>
                <Counter length={description.length} max={DESCRIPTION_MAX} />
              </div>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="seo.keywords"
          render={({ field }) => (
            <FormItem>
              <Label htmlFor="seo-keywords">Keywords</Label>
              <TagInput id="seo-keywords" value={field.value ?? []} onChange={field.onChange} placeholder="Add a keyword and press Enter" />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="seo.alternateNames"
          render={({ field }) => (
            <FormItem>
              <Label htmlFor="seo-alternate-names">Alternate Names (spelling variants)</Label>
              <TagInput id="seo-alternate-names" value={field.value ?? []} onChange={field.onChange} placeholder="e.g. Rohanul Haque" />
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="seo.googleVerification"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Google Verification</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="seo.bingVerification"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bing Verification</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
