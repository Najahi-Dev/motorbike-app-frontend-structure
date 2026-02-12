// ============================================
// Login Screen - Mock Authentication with Animations
// ============================================

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Bike, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "@/components/ui/Toast";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .min(3, "Min 3 characters")
    .required("Password is required"),
});

type FormData = yup.InferType<typeof schema>;

export function LoginScreen() {
  const login = useStore((s) => s.login);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: FormData) => {
    setError("");
    setLoading(true);
    // Simulate network delay for realistic feel
    await new Promise((r) => setTimeout(r, 1200));
    const success = login(data.email, data.password);
    setLoading(false);
    if (!success) {
      setError("Invalid email or password.");
      toast("Login failed. Check credentials.", "error");
    } else {
      toast("Welcome back!", "success");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0f1f33] via-[#1e3a5f] to-[#2d5a8e] p-4">
      {/* Animated background dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-72 h-72 rounded-full bg-blue-500/10 -top-20 -left-20 animate-pulse" />
        <div
          className="absolute w-96 h-96 rounded-full bg-indigo-500/8 -bottom-32 -right-32 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute w-48 h-48 rounded-full bg-blue-400/6 top-1/3 right-1/4 animate-pulse"
          style={{ animationDelay: "0.5s" }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Branding */}
        <div className="mb-8 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm animate-bounce-in">
            <Bike size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white animate-fade-in stagger-2">
            MotoManager
          </h1>
          <p className="mt-1 text-blue-200 animate-fade-in stagger-3">
            Showroom Management System
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/10 bg-white p-8 shadow-2xl animate-slide-up stagger-4">
          <h2 className="mb-1 text-xl font-semibold text-slate-900">
            Welcome back
          </h2>
          <p className="mb-6 text-sm text-slate-500">Sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="relative">
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@motomanager.com"
                {...register("email")}
                error={errors.email?.message}
              />
              <Mail
                size={16}
                className="pointer-events-none absolute right-3 top-[38px] text-slate-400"
              />
            </div>

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                {...register("password")}
                error={errors.password?.message}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[36px] text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <Lock
                size={16}
                className="pointer-events-none absolute right-10 top-[38px] text-slate-400"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 animate-fade-in border border-red-200">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
