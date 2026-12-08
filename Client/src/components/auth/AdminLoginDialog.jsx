import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { AlertCircle, Eye, EyeOff, LoaderCircle, LogIn, LogOut, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import api from "@/services/api";
import { getUserFriendlyError } from "@/lib/user-friendly-errors";

export function AdminLoginDialog({ isAdmin = false, onLoginSuccess, onLogoutSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function handleOpenChange(open) {
    setIsOpen(open);
    setError("");
    setSuccessMessage("");
    if (!open) {
      setPassword("");
      setIsPasswordVisible(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/v1/users/login", {
        email: email.trim().toLowerCase(),
        password,
      });
      const user = response.data?.data?.user;

      if (user?.role !== "admin") {
        try {
          await api.get("/v1/users/logout");
        } catch {
          // The API still enforces the admin role on every write request.
        }
        setError("This account does not have admin access.");
        return;
      }

      setPassword("");
      setIsPasswordVisible(false);
      setSuccessMessage(`Signed in as ${user.name || user.email}.`);
      onLoginSuccess?.(user);
    } catch (loginError) {
      const serverMessage = loginError?.response?.data?.message;
      setError(serverMessage || getUserFriendlyError(loginError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      await api.get("/v1/users/logout");
      setPassword("");
      setIsPasswordVisible(false);
      onLogoutSuccess?.();
    } catch (logoutRequestError) {
      setLogoutError(getUserFriendlyError(logoutRequestError));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      {isAdmin ? (
        <div className="w-full">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            disabled={isLoggingOut}
            onClick={handleLogout}
          >
            {isLoggingOut ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </Button>
          {logoutError && (
            <p role="alert" className="px-3 pt-1 text-xs text-destructive">
              {logoutError}
            </p>
          )}
        </div>
      ) : (
        <Dialog.Trigger
          render={
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
            />
          }
        >
          <LogIn aria-hidden="true" />
          <span>Admin Login</span>
        </Dialog.Trigger>
      )}

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/35 backdrop-blur-[2px]" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-6 text-popover-foreground shadow-2xl outline-none">
          <header className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">Admin Login</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Sign in with an administrator account to manage products.
              </Dialog.Description>
            </div>
            <Dialog.Close
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close admin login"
                  disabled={isSubmitting}
                />
              }
            >
              <X aria-hidden="true" />
            </Dialog.Close>
          </header>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field>
              <FieldLabel htmlFor="admin-login-email">Email</FieldLabel>
              <Input
                id="admin-login-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting || Boolean(successMessage)}
                placeholder="admin@example.com"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="admin-login-password">Password</FieldLabel>
              <div className="relative">
                <Input
                  id="admin-login-password"
                  type={isPasswordVisible ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isSubmitting || Boolean(successMessage)}
                  placeholder="Enter your password"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                  aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  aria-pressed={isPasswordVisible}
                  title={isPasswordVisible ? "Hide password" : "Show password"}
                  disabled={isSubmitting || Boolean(successMessage)}
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                >
                  {isPasswordVisible ? (
                    <EyeOff aria-hidden="true" />
                  ) : (
                    <Eye aria-hidden="true" />
                  )}
                </Button>
              </div>
            </Field>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            {successMessage && (
              <p role="status" className="flex items-start gap-2 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {successMessage}
              </p>
            )}

            <footer className="flex justify-end gap-2 pt-2">
              <Dialog.Close
                render={<Button type="button" variant="outline" disabled={isSubmitting} />}
              >
                {successMessage ? "Done" : "Cancel"}
              </Dialog.Close>
              {!successMessage && (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                  {isSubmitting ? "Signing in..." : "Sign in"}
                </Button>
              )}
            </footer>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
