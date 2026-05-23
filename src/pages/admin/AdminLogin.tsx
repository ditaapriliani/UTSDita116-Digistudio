import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { sql } from "../../lib/neonClient";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = await sql`SELECT * FROM users WHERE email = ${email} AND password = ${password}`;
      if (!data || data.length === 0) {
        toast.error("Email atau password salah");
        return;
      }
    } catch (err) {
      console.error(err);
      toast.error("Email atau password salah");
      return;
    }

    localStorage.setItem("admin_auth", "true");
    toast.success("Login berhasil");
    navigate("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="glass rounded-2xl p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-4">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold">{isRegister ? "Register" : "Login"} Admin</h1>
          <p className="text-sm text-muted-foreground mt-1">Masuk ke dashboard admin</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <Input type="email" placeholder="Isi Email Anda" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Password</label>
            <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" variant="hero" className="w-full">{isRegister ? "Register" : "Login"}</Button>
        </form>

        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
          <p className="font-medium text-primary mb-2">Akun Uji Coba Admin</p>

          <div className="space-y-1 text-muted-foreground">
            <p>
              Email: <span className="text-foreground font-medium">admin@gmail.com</span>
            </p>
            <p>
              Password: <span className="text-foreground font-medium">123456</span>
            </p>
          </div>
        </div>

        {/* <p className="text-center text-sm text-muted-foreground mt-4">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button onClick={() => setIsRegister(!isRegister)} className="text-primary hover:underline">
            {isRegister ? "Login" : "Register"}
          </button>
        </p> */}
      </div>
    </div>
  );
}
