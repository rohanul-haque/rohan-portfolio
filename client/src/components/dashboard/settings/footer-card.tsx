"use client";

import { type SettingsFormInput } from "@rohan/shared";
import { useFormContext } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function FooterCard() {
  const form = useFormContext<SettingsFormInput>();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl font-heading">Footer &amp; Availability</h2>
        </CardTitle>
        <CardAction>
          <Badge variant="neutral">All Pages</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FormField
          control={form.control}
          name="footer.bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Footer Bio / Tagline</FormLabel>
              <FormControl>
                <Textarea rows={2} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="footer.copyright"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Footer Copyright Line</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="availableForWork"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between gap-4 rounded-base border-2 border-border p-4">
              <div className="grid gap-1">
                <FormLabel>Available for Work</FormLabel>
                <FormDescription>Displays the green availability badge on the public Home &amp; Contact pages.</FormDescription>
              </div>
              <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Available for work" />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
