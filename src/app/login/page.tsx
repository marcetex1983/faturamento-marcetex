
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
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 overflow-hidden">
      {/* Imagem de Fundo sem Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/marcetex_wpp.jpg')" }}
      />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-4 bg-white/20 p-6 rounded-2xl backdrop-blur-md border border-white/30 shadow-2xl">
          <Image 
            src="/faturamento_marcetex.png" 
            alt="Marcetex" 
            width={118} 
            height={39} 
            priority
            className="object-contain"
          />
        </div>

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
            src="/logobiluai.png" 
            alt="Bilugates" 
            width={96} 
            height={96} 
            className="object-contain drop-shadow-lg"
          />
          <p className="text-sm font-bold drop-shadow-lg" style={{ color: '#000a3f' }}>
            Desenvolvido por Bilugates
          </p>
        </div>
      </div>
    </div>
  );
}
