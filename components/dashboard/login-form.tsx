"use client";

import { Controller, useForm } from "react-hook-form";
import { useTransition } from "react";

import { login } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type LoginInput = {
  email: string;
  password: string;
};

const fieldClass = "h-11 bg-white md:text-sm";

export default function LoginForm() {
  const form = useForm<LoginInput>({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const [isPending, startTransition] = useTransition();

  function onSubmit(data: LoginInput) {
    startTransition(async () => {
      try {
        await login(data);
      } catch {
        // Deliberately the same message whether the email or the password is wrong.
        form.setError("root", {
          type: "manual",
          message: "Couldn't sign in. Check your email and password and try again.",
        });
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-8">
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          rules={{
            required: "Enter your email address",
            pattern: {
              value: /^\S+@\S+$/i,
              message: "Enter a valid email address",
            },
          }}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="username"
                aria-invalid={fieldState.invalid}
                className={fieldClass}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          rules={{ required: "Enter your password" }}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                {...field}
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
                className={fieldClass}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {form.formState.errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {form.formState.errors.root.message}
          </p>
        )}

        <Button type="submit" size="xl" disabled={isPending} className="w-full">
          {isPending ? "Signing in…" : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  );
}
