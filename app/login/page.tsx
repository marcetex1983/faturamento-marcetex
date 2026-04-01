
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useUser } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Loader2, LogIn, AlertCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginStatus, setLoginStatus] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    setLoginStatus(null);
    const email = `${username.trim()}@marcetex.com.br`;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setLoginStatus({ message: "Acesso autorizado! Entrando...", type: "success" });
      router.push("/");
    } catch (error: any) {
      let errorMessage = "Usuário ou senha inválidos.";
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = "Usuário ou senha incorretos. Verifique as credenciais no Console.";
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = "O provedor de E-mail/Senha não está ativado no Firebase Console.";
      }

      setLoginStatus({ 
        message: errorMessage, 
        type: "error" 
      });
      
      toast({
        variant: "destructive",
        title: "Erro ao entrar",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 overflow-hidden bg-gradient-to-br from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      {/* Background com elementos financeiros */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Grid pattern sutil estilo planilha */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        
        {/* Gráfico de barras animado - esquerda */}
        <div className="absolute left-0 bottom-0 w-64 h-48 flex items-end gap-1 ml-8 opacity-20">
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '30%', animationDelay: '0s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '50%', animationDelay: '0.2s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '40%', animationDelay: '0.4s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '70%', animationDelay: '0.6s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '60%', animationDelay: '0.8s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '80%', animationDelay: '1s' }} />
          <div className="w-4 bg-green-400 animate-chart-bar" style={{ height: '90%', animationDelay: '1.2s' }} />
        </div>
        
        {/* Gráfico de barras animado - direita */}
        <div className="absolute right-0 bottom-0 w-64 h-48 flex items-end gap-1 mr-8 opacity-20">
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '60%', animationDelay: '0.3s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '40%', animationDelay: '0.5s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '70%', animationDelay: '0.7s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '50%', animationDelay: '0.9s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '85%', animationDelay: '1.1s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '65%', animationDelay: '1.3s' }} />
          <div className="w-4 bg-blue-400 animate-chart-bar" style={{ height: '95%', animationDelay: '1.5s' }} />
        </div>
        
        {/* Linha de tendência estilo gráfico */}
        <svg className="absolute top-1/3 left-1/4 w-[500px] h-[200px] opacity-15 animate-pulse-slow" viewBox="0 0 500 200">
          <path d="M0,150 C100,140 150,100 250,120 C350,140 400,80 500,40" fill="none" stroke="#22c55e" strokeWidth="3" />
        </svg>
        
        {/* Partículas decorativas */}
        <div className="absolute top-20 left-20 w-40 h-40 bg-green-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-32 right-32 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
        
        {/* linhas horizontais decorativas */}
        <div className="absolute inset-0 flex flex-col justify-between py-8 opacity-10">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-full h-px bg-gradient-to-r from-transparent via-green-400 to-transparent" />
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-12">
        <Image 
            src="/faturamento_marcetex.png" 
            alt="Marcetex" 
            width={118} 
            height={39} 
            priority
            className="object-contain"
          />

        <Card className="w-full shadow-2xl border-none bg-white/95 backdrop-blur-sm">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold text-secondary">Acesso ao Sistema</CardTitle>
            <CardDescription className="text-secondary/70">
              Entre com suas credenciais Marcetex
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-secondary font-semibold">Usuário</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="username"
                    placeholder="ex: admin"
                    required
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value.toLowerCase());
                      if (loginStatus) setLoginStatus(null);
                    }}
                    className="flex-1 bg-white/50 border-secondary/20 focus:border-primary"
                  />
                  <span className="text-sm font-bold text-secondary">@marcetex.com.br</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" title="Sua senha" className="text-secondary font-semibold">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginStatus) setLoginStatus(null);
                  }}
                  className="bg-white/50 border-secondary/20 focus:border-primary"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-[#00114b] font-bold py-6 shadow-lg transition-all active:scale-95" 
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                Entrar
              </Button>
              
              {loginStatus && (
                <div 
                  className={`flex items-center gap-2 text-sm font-bold p-3 rounded-md animate-in fade-in slide-in-from-top-2 ${
                    loginStatus.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-destructive"
                  }`}
                >
                  {loginStatus.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  )}
                  <span className="leading-tight">{loginStatus.message}</span>
                </div>
              )}
            </CardFooter>
          </form>
        </Card>
        
        <div className="flex items-center gap-3">
          <Image 
            src="/bilugates_ai_white.png" 
            alt="Bilugates" 
            width={96} 
            height={96} 
            className="object-contain drop-shadow-lg"
          />
          <p className="text-sm font-bold drop-shadow-lg"             style={{ color: '#ffffff' }}>
            Desenvolvido por Bilugates
          </p>
        </div>
      </div>
    </div>
  );
}
