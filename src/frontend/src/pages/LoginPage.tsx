import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const { login, register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");

  // Sign In state
  const [signIn, setSignIn] = useState({ username: "", password: "" });
  const [signInError, setSignInError] = useState("");

  // Register state
  const [reg, setReg] = useState({
    fullName: "",
    phone: "",
    username: "",
    password: "",
  });
  const [regError, setRegError] = useState("");

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn.username || !signIn.password) {
      setSignInError("Please enter your username and password.");
      return;
    }
    setIsLoading(true);
    setSignInError("");
    const result = await login(signIn.username, signIn.password);
    if (!result.ok) {
      setSignInError(result.err || "Invalid credentials. Please try again.");
    }
    setIsLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reg.fullName || !reg.phone || !reg.username || !reg.password) {
      setRegError("Please fill in all fields.");
      return;
    }
    setIsLoading(true);
    setRegError("");
    const result = await register(
      reg.fullName,
      reg.phone,
      reg.username,
      reg.password,
      "Employee",
    );
    if (result.ok) {
      toast.success("Account created successfully! Please sign in.");
      setActiveTab("signin");
      setSignIn({ username: reg.username, password: "" });
    } else {
      setRegError(result.err || "Registration failed. Please try again.");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-navy flex-col justify-between p-10 relative overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 39px, oklch(1 0 0 / 0.8) 39px, oklch(1 0 0 / 0.8) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, oklch(1 0 0 / 0.8) 39px, oklch(1 0 0 / 0.8) 40px)",
          }}
        />

        {/* Logo Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          <img
            src="/assets/screenshot_2026-03-13_121927-019d4293-3512-7607-bebe-1695343f1501.png"
            alt="Infinexy Solution"
            className="h-10 w-auto object-contain"
          />
        </motion.div>

        {/* Center Content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative z-10 space-y-5"
        >
          {/* Calendar icon accent */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: "oklch(0.549 0.22 264 / 0.2)" }}
          >
            <Calendar
              className="h-7 w-7"
              style={{ color: "oklch(0.7 0.18 264)" }}
            />
          </div>

          <h1 className="text-4xl font-bold leading-tight font-display">
            <span className="text-white">Streamline your</span>
            <br />
            <span style={{ color: "oklch(0.70 0.18 264)" }}>
              leave management
            </span>
          </h1>
          <p className="text-slate-400 text-[15px] leading-relaxed max-w-xs">
            Effortlessly manage employee leave requests, approvals, and
            real-time tracking in one unified platform built for modern teams.
          </p>

          {/* Feature pills — clean corporate style */}
          <div className="flex flex-wrap gap-2 pt-2">
            {["Instant Approvals", "Leave Tracking", "Team Calendar"].map(
              (f) => (
                <span
                  key={f}
                  className="text-xs px-3 py-1 rounded-full border font-medium bg-white/10 border-white/40 text-white/60"
                >
                  {f}
                </span>
              ),
            )}
          </div>
        </motion.div>

        {/* Bottom credit */}
        <p className="relative z-10 text-xs text-white/30 font-medium tracking-widest uppercase">
          Infinexy Solution
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center bg-white px-8 py-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-2">
            <img
              src="/assets/screenshot_2026-03-13_121927-019d4293-3512-7607-bebe-1695343f1501.png"
              alt="Infinexy Solution"
              className="h-10 w-auto object-contain"
            />
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-foreground font-display">
              Welcome to LeaveFlow
            </h2>
            <p className="text-muted-foreground text-sm">
              Sign in to your account or create a new employee account.
            </p>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 h-10 bg-muted/60 p-0.5">
              <TabsTrigger
                value="signin"
                data-ocid="login.tab"
                className="text-sm font-medium"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger
                value="register"
                data-ocid="register.tab"
                className="text-sm font-medium"
              >
                Create Account
              </TabsTrigger>
            </TabsList>

            {/* Sign In Form */}
            <TabsContent value="signin" className="mt-6">
              <form onSubmit={handleSignIn} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="si-username" className="text-sm font-medium">
                    Username
                  </Label>
                  <Input
                    id="si-username"
                    type="text"
                    placeholder="Enter your username"
                    autoComplete="username"
                    value={signIn.username}
                    onChange={(e) =>
                      setSignIn((p) => ({ ...p, username: e.target.value }))
                    }
                    data-ocid="signin.input"
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="si-password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Input
                    id="si-password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={signIn.password}
                    onChange={(e) =>
                      setSignIn((p) => ({ ...p, password: e.target.value }))
                    }
                    data-ocid="signin.password.input"
                    className="h-11"
                  />
                </div>

                {signInError && (
                  <p
                    className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md"
                    data-ocid="signin.error_state"
                  >
                    {signInError}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold"
                  disabled={isLoading}
                  data-ocid="signin.submit_button"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* Create Account Form - Employee only */}
            <TabsContent value="register" className="mt-6">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-name" className="text-sm font-medium">
                      Full Name
                    </Label>
                    <Input
                      id="reg-name"
                      placeholder="Jane Smith"
                      value={reg.fullName}
                      onChange={(e) =>
                        setReg((p) => ({ ...p, fullName: e.target.value }))
                      }
                      data-ocid="register.fullname.input"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-phone" className="text-sm font-medium">
                      Phone
                    </Label>
                    <Input
                      id="reg-phone"
                      placeholder="+1 555 0100"
                      value={reg.phone}
                      onChange={(e) =>
                        setReg((p) => ({ ...p, phone: e.target.value }))
                      }
                      data-ocid="register.phone.input"
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-username" className="text-sm font-medium">
                    Username
                  </Label>
                  <Input
                    id="reg-username"
                    placeholder="Choose a username"
                    autoComplete="username"
                    value={reg.username}
                    onChange={(e) =>
                      setReg((p) => ({ ...p, username: e.target.value }))
                    }
                    data-ocid="register.username.input"
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    value={reg.password}
                    onChange={(e) =>
                      setReg((p) => ({ ...p, password: e.target.value }))
                    }
                    data-ocid="register.password.input"
                    className="h-10"
                  />
                </div>

                {regError && (
                  <p
                    className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md"
                    data-ocid="register.error_state"
                  >
                    {regError}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold"
                  disabled={isLoading}
                  data-ocid="register.submit_button"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Employee Account"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Infinexy Solution. All rights reserved.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
