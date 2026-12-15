"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordInput } from "@/shared";
import { useMutation } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { authApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";

const EMPTY: ChangePasswordInput = { currentPassword: "", newPassword: "", confirmPassword: "" };

export function PasswordCard() {
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });

  const change = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      form.reset(EMPTY);
      toast.add({ type: "success", title: "Password updated", description: "Use your new password the next time you sign in." });
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) {
        form.setError("root.server", { type: "server", message: "Something went wrong. Please try again." });
      }
    },
  });

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl font-heading">Change Password</h2>
        </CardTitle>
        <CardDescription>Change the password you use to sign in to this dashboard.</CardDescription>
        <CardAction>
          <Badge variant="neutral">Security</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit((values) => change.mutate(values))} className="flex flex-col gap-5">
            {rootError ? (
              <Alert variant="destructive">
                <AlertDescription className="text-white">{rootError}</AlertDescription>
              </Alert>
            ) : null}

            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormDescription>At least 12 characters.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <Button type="submit" disabled={change.isPending}>
                {change.isPending ? <Spinner aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                Save Password
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
