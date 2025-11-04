
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { Eye, EyeOff, Mail, ArrowLeft, Loader2 } from "lucide-react";
import { sendPasswordResetEmail } from "@/ai/flows/send-password-reset-email";

const loginFormSchema = z.object({
  identifier: z.string().min(3, { message: "Please enter a valid email or phone number." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

const resetFormSchema = z.object({
  resetIdentifier: z.string()
    .refine(value => {
      const isEmail = value.includes('@') && z.string().email().safeParse(value).success;
      const isPhone = /^\+?[1-9]\d{6,14}$/.test(value.replace(/[\s()-]/g, ''));
      return isEmail || isPhone;
    }, {
      message: "Please enter a valid email address or phone number format for password reset.",
    }),
});


type AuthView = "login" | "forgotPassword" | "resetRequested";

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSuccess: () => void;
}

export function LoginForm({ onSwitchToSignup, onSuccess }: LoginFormProps) {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [resetIdentifierValue, setResetIdentifierValue] = useState("");
  const [isSendingReset, setIsSendingReset] = useState(false);

  const loginForm = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const resetForm = useForm<z.infer<typeof resetFormSchema>>({
    resolver: zodResolver(resetFormSchema),
    defaultValues: {
      resetIdentifier: "",
    },
    mode: "onBlur",
  });

  async function onLoginSubmit(values: z.infer<typeof loginFormSchema>) {
    const loginAttempt = login(values.identifier);

    if (loginAttempt === true) {
      onSuccess();
    } else {
      loginForm.setError("identifier", {
        type: "manual",
        message: "Account not found. Please sign up or try again.",
      });
      loginForm.setValue("password", "");
    }
  }

  async function onResetSubmit(values: z.infer<typeof resetFormSchema>) {
    setIsSendingReset(true);
    setResetIdentifierValue(values.resetIdentifier);
    try {
      await sendPasswordResetEmail({ email: values.resetIdentifier });
      // In a real app, you would handle the response. Here we assume success.
      setAuthView("resetRequested");
    } catch (error) {
      console.error("Failed to send password reset email:", error);
      // Optionally show a toast or error message to the user
    } finally {
      setIsSendingReset(false);
      resetForm.reset();
    }
  }

  const handleBackToLogin = () => {
    setAuthView("login");
    setResetIdentifierValue("");
    loginForm.reset();
    resetForm.reset();
  };

  const handleSwitchToForgotPassword = () => {
    resetForm.reset({ resetIdentifier: '' });
    setAuthView("forgotPassword");
  };

  if (authView === "forgotPassword") {
    return (
      <Card key="forgot-password-view" className="w-full max-w-md shadow-xl border-0 rounded-none sm:rounded-lg animate-in fade-in zoom-in-95 duration-500 ease-out">
        <CardHeader className="text-center pt-8">
          <CardTitle className="text-3xl font-bold font-headline">Reset Password</CardTitle>
          <CardDescription>Enter your email or phone. We'll simulate sending a reset link.</CardDescription>
        </CardHeader>
        <CardContent className="p-6 sm:p-8">
          <Form {...resetForm}>
            <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-6">
              <FormField
                control={resetForm.control}
                name="resetIdentifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email or Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="you@example.com or 1234567890"
                        {...field}
                        autoFocus
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full !mt-8 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
                size="lg"
                disabled={isSendingReset}
              >
                {isSendingReset ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </form>
          </Form>
          <Button variant="link" onClick={handleBackToLogin} className="font-medium text-primary p-0 h-auto hover:underline mt-6 w-full flex items-center justify-center">
            <ArrowLeft size={16} className="mr-1" /> Back to Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (authView === "resetRequested") {
    return (
      <Card key="reset-requested-view" className="w-full max-w-md shadow-xl border-0 rounded-none sm:rounded-lg animate-in fade-in zoom-in-95 duration-500 ease-out">
        <CardHeader className="text-center pt-8">
          <Mail size={48} className="mx-auto text-primary mb-4" />
          <CardTitle className="text-3xl font-bold font-headline">Check Your Inbox/Messages</CardTitle>
        </CardHeader>
        <CardContent className="p-6 sm:p-8 text-center">
          <p className="text-muted-foreground mb-6">
            If an account exists for <span className="font-semibold text-foreground">{resetIdentifierValue}</span>, a password reset link has been sent.
          </p>
          <p className="text-xs text-muted-foreground mb-8">
            Follow the instructions sent to your account to reset your password. If you don't see it, please check your spam folder.
          </p>
          <Button
            onClick={handleBackToLogin}
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
            size="lg"
          >
             <ArrowLeft size={16} className="mr-2" /> Back to Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Default: Login View
  return (
    <Card key="login-view" className="w-full max-w-md shadow-xl border-0 rounded-none sm:rounded-lg animate-in fade-in zoom-in-95 duration-500 ease-out">
      <CardHeader className="text-center pt-8">
        <CardTitle className="text-3xl font-bold font-headline">Welcome Back!</CardTitle>
        <CardDescription>Login to continue to MeloPlayer</CardDescription>
      </CardHeader>
      <CardContent className="p-6 sm:p-8">
        <Form {...loginForm}>
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
            <FormField
              control={loginForm.control}
              name="identifier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email or Phone Number</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="you@example.com or 1234567890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={loginForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center">
                    <FormLabel>Password</FormLabel>
                    <Button
                      type="button"
                      variant="link"
                      onClick={handleSwitchToForgotPassword}
                      className="text-xs text-primary p-0 h-auto hover:underline"
                    >
                      Forgot Password?
                    </Button>
                  </div>
                  <div className="relative">
                    <FormControl>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...field}
                        className="pr-10"
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full !mt-8 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
              size="lg"
            >
              Login
            </Button>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm">
          Don&apos;t have an account?{" "}
          <Button variant="link" onClick={onSwitchToSignup} className="font-medium text-primary p-0 h-auto hover:underline">
            Sign up
          </Button>
        </p>
      </CardContent>
    </Card>
  );
}
