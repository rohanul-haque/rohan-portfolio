"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { ME_QUERY_KEY } from "@/hooks/use-me";
import { AdminApiError, authApi } from "@/lib/admin-api";
import { applyServerErrors } from "@/lib/form-errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@rohan/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

/** Only allow same-site dashboard paths after login (blocks open redirects). */
function safeNext(next: string | null): string {
  if (
    next &&
    next.startsWith("/dashboard") &&
    !next.startsWith("//") &&
    !next.startsWith("/dashboard/login")
  )
    return next;
  return "/dashboard";
}

function loginErrorMessage(err: unknown): string {
  if (err instanceof AdminApiError) {
    if (err.status === 401) return "Invalid email or password";
    if (err.status === 423)
      return "Too many attempts. Try again in 15 minutes.";
    if (err.status === 429)
      return "Too many login requests. Please wait a few minutes and try again.";
    if (err.code === "NETWORK_ERROR") return err.message;
  }
  return "Something went wrong. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      router.replace(safeNext(searchParams.get("next")));
    },
    onError: (err) => {
      if (
        err instanceof AdminApiError &&
        err.status === 400 &&
        applyServerErrors(form, err)
      ) {
        setFormError(null);
        return;
      }
      setFormError(loginErrorMessage(err));
    },
  });

  const onSubmit = (values: LoginInput) => {
    setFormError(null);
    login.mutate(values);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <Card className="w-full">
        <CardContent className="flex flex-col gap-6 p-2 sm:p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <Avatar className="size-12">
              <AvatarFallback className="bg-main font-heading text-main-foreground">
                RHR
              </AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-heading">Dashboard Login</h1>
            <p className="text-muted-foreground">
              Sign in to manage portfolio content and inbox.
            </p>
          </div>

          {formError ? (
            <Alert className="bg-accent-pink text-main-foreground">
              <CircleAlert aria-hidden="true" />
              <AlertDescription className="text-main-foreground">
                {formError}
              </AlertDescription>
            </Alert>
          ) : null}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
              noValidate
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="username"
                        placeholder="you@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <InputGroup>
                        <InputGroupInput
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          {...field}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            size="icon-xs"
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword((v) => !v)}
                          >
                            {showPassword ? (
                              <EyeOff aria-hidden="true" />
                            ) : (
                              <Eye aria-hidden="true" />
                            )}
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full"
                disabled={login.isPending}
              >
                {login.isPending ? (
                  <>
                    <Spinner aria-hidden="true" />
                    Logging in…
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        Private area — Rohanul Haque Rohan
      </p>
    </div>
  );
}
