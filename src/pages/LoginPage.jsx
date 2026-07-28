import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Plane, Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { loginUser } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

const LoginPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginUser({ email: data.email, passwordHash: data.password });
      if (res.data.user.role !== "ADMIN") {
        toast.error("Access denied. Admin account required.");
        return;
      }
      setAuth(res.data.user, res.data.accessToken);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary text-primary-content rounded-2xl mb-4 shadow-lg">
            <Plane size={26} />
          </div>
          <h1 className="text-2xl font-bold text-base-content">BharatAero</h1>
          <p className="text-sm text-base-content/50 mt-1 flex items-center justify-center gap-1.5">
            <Shield size={13} /> Admin Portal
          </p>
        </div>

        {/* Card */}
        <div className="card bg-base-100 card-shadow border border-base-200">
          <div className="card-body p-7">
            <h2 className="text-base font-semibold text-base-content mb-5">Sign in to your account</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="form-control">
                <label className="label py-0 pb-1">
                  <span className="label-text text-xs font-semibold text-base-content/60 uppercase tracking-wide">Email</span>
                </label>
                <input
                  type="email"
                  placeholder="admin@bharataero.in"
                  className={`input input-bordered w-full input-sm h-10 ${errors.email ? "input-error" : ""}`}
                  {...register("email", { required: "Email is required" })}
                />
                {errors.email && <span className="text-error text-xs mt-1">{errors.email.message}</span>}
              </div>

              <div className="form-control">
                <label className="label py-0 pb-1">
                  <span className="label-text text-xs font-semibold text-base-content/60 uppercase tracking-wide">Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="••••••••"
                    className={`input input-bordered w-full input-sm h-10 pr-9 ${errors.password ? "input-error" : ""}`}
                    {...register("password", { required: "Password is required" })}
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content" onClick={() => setShowPwd(!showPwd)}>
                    {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && <span className="text-error text-xs mt-1">{errors.password.message}</span>}
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2" disabled={loading}>
                {loading ? <><Loader2 size={15} className="animate-spin" /> Signing in...</> : "Sign In"}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-base-content/30 mt-6">
          Admin access only · BharatAero © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
