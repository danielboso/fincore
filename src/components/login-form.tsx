import { Link, useNavigate } from "@tanstack/react-router"
import { useForm } from "@tanstack/react-form"
import { Button, FieldError, Input, Label, TextField } from "@heroui/react"
import type { ChangeEvent, FormEvent } from "react"
import type { LoginSchema } from "@/features/auth/schemas"
import { cn } from "@/lib/utils"
import { loginSchema } from "@/features/auth/schemas"
import { loginAction } from "@/core/auth-functions"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate()

  const defaultValues: LoginSchema = {
    username: "",
    password: "",
  }

  const form = useForm({
    validators: {
      onChange: loginSchema,
    },
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        await loginAction({ data: value })
        navigate({ to: "/" })
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Invalid username or password"
        form.setErrorMap({
          onSubmit: {
            form: message,
            fields: {},
          },
        })
      }
    },
  })

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    form.handleSubmit()
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-xl font-bold">Login to your account</h1>
        <p className="text-small text-default-500">
          Enter your username below to login to your account
        </p>
      </div>
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
        <form.Field
          name="username"
          children={(field) => {
            const handleUsernameChange = (
              event: ChangeEvent<HTMLInputElement>
            ) => {
              field.handleChange(event.target.value)
            }

            return (
              <TextField
                className="flex flex-col gap-1"
                isInvalid={!!field.state.meta.errors.length}
              >
                <Label className="text-sm font-medium">Username</Label>
                <Input
                  placeholder="Enter your username"
                  type="text"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={handleUsernameChange}
                />
                <FieldError className="text-xs text-danger">
                  {field.state.meta.errors[0]?.message}
                </FieldError>
              </TextField>
            )
          }}
        />

        <form.Field
          name="password"
          children={(field) => {
            const handlePasswordChange = (
              event: ChangeEvent<HTMLInputElement>
            ) => {
              field.handleChange(event.target.value)
            }

            return (
              <TextField
                className="flex flex-col gap-1"
                isInvalid={!!field.state.meta.errors.length}
              >
                <Label className="text-sm font-medium">Password</Label>
                <Input
                  placeholder="Enter your password"
                  type="password"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={handlePasswordChange}
                />
                <FieldError className="text-xs text-danger">
                  {field.state.meta.errors[0]?.message}
                </FieldError>
              </TextField>
            )
          }}
        />

        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              className="mt-2 w-full"
              isDisabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
          )}
        />

        <div className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="underline underline-offset-4">
            Sign up
          </Link>
        </div>
      </form>
    </div>
  )
}
