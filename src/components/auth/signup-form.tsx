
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
import { Eye, EyeOff } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  identifier: z.string().min(3, { message: "Please enter a valid email or phone number." })
    .refine(value => {
      const isEmail = value.includes('@') && z.string().email().safeParse(value).success;
      const isPhone = /^\+?[1-9]\d{1,14}$/.test(value.replace(/[\s()-]/g, '')) || /^\d{7,15}$/.test(value.replace(/[\s()-]/g, '')); // Basic phone-like check
      return isEmail || isPhone;
    }, { message: "Must be a valid email or phone number (e.g., +11234567890 or 1234567890)." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

interface SignupFormProps {
  onSwitchToLogin: () => void;
  onSuccess: () => void;
}

export function SignupForm({ onSwitchToLogin, onSuccess }: SignupFormProps) {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      identifier: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Pass password to the login/signup function
    const signupAttempt = login(values.identifier, values.name, values.password); 

    if (signupAttempt === true) {
      onSuccess();
    } else if (signupAttempt === 'email-exists') { 
      form.setError("identifier", {
        type: "manual",
        message: "An account with this email or phone number already exists. Please log in.",
      });
    } else {
      form.setError("root", {
        message: "Signup failed. Please try again."
      });
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl border-0 rounded-none sm:rounded-lg animate-in fade-in zoom-in-95 duration-500 ease-out">
      <CardHeader className="text-center pt-8">
        <CardTitle className="text-3xl font-bold font-headline">Create an Account</CardTitle>
        <CardDescription>Join MeloPlayer today!</CardDescription>
      </CardHeader>
      <CardContent className="p-6 sm:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="Your Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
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
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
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
            {form.formState.errors.root && (
              <FormMessage>{form.formState.errors.root.message}</FormMessage>
            )}
            <Button
              type="submit"
              className="w-full !mt-8 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
              size="lg"
            >
              Sign Up
            </Button>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm">
          Already have an account?{" "}
          <Button variant="link" onClick={onSwitchToLogin} className="font-medium text-primary p-0 h-auto hover:underline">
            Log in
          </Button>
        </p>
      </CardContent>
    </Card>
  );
}
