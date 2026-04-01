
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useAuth } from "@/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/marcetex/AppSidebar";
import { DashboardSummary } from "@/components/marcetex/DashboardSummary";
import { OrderList } from "@/components/marcetex/OrderList";
import { OrderForm } from "@/components/marcetex/OrderForm";
import { ClientForm } from "@/components/marcetex/ClientForm";
import { ClientList } from "@/components/marcetex/ClientList";
import { TarefasList, TarefaForm } from "@/components/marcetex/TarefasList";
import { getOrders, getClients, getTarefas, MarcetexOrder, MarcetexClient, MarcetexTarefa } from "@/lib/marcetex-store";
import { 
  Card, 
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  RefreshCcw, 
  Receipt, 
  UserPlus, 
  ArrowLeft,
  PlusCircle,
  Loader2,
  AlertTriangle,
  UserCheck,
  Calendar as CalendarIcon,
  Clock,
  CheckSquare,
  LogOut,
  ChevronDown,
  User
} from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function MarcetexDashboard() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [orders, setOrders] = useState<MarcetexOrder[]>([]);
  const [clients, setClients] = useState<MarcetexClient[]>([]);
  const [tarefas, setTarefas] = useState<MarcetexTarefa[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProvisioning, setIsProvisioning] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAddingData, setIsAddingData] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.user-menu')) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(format(now, "eeee, dd 'de' MMMM 'de' yyyy - HH:mm:ss", { locale: ptBR }));
    };
    
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setPermissionError(false);
    try {
      const [ordersData, clientsData, tarefasData] = await Promise.all([
        getOrders(),
        getClients(),
        getTarefas()
      ]);
      setOrders(ordersData);
      setClients(clientsData);
      setTarefas(tarefasData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      if (error.code === 'permission-denied' || error.message?.includes('permissions')) {
        setPermissionError(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const ensureUserProfile = useCallback(async () => {
    if (!user) {
      setIsProvisioning(false);
      return;
    }

    try {
      const userDocRef = doc(db, "marcetex_users", user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        console.log("Provisioning user profile for:", user.email);
        await setDoc(userDocRef, {
          id: user.uid,
          nome: user.displayName || user.email?.split('@')[0] || "Usuário Marcetex",
          email: user.email,
          createdAt: new Date().toISOString()
        });
        
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    } catch (error) {
      console.error("Error ensuring user profile:", error);
    } finally {
      setIsProvisioning(false);
    }
  }, [user, db]);

  useEffect(() => {
    ensureUserProfile();
  }, [ensureUserProfile]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (user && !isProvisioning) {
      fetchData();
    }
  }, [user, isProvisioning, fetchData]);

  const handleNavigate = (view: string) => {
    setActiveTab(view);
    setIsAddingData(false);
  };

  const handleRetryPermission = async () => {
    setIsProvisioning(true);
    setPermissionError(false);
    await ensureUserProfile();
    fetchData();
  };

  const auth = useAuth();
  const logoutRouter = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      logoutRouter.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (isUserLoading || isProvisioning) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Autenticando e preparando seu acesso...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (permissionError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center p-4 text-center bg-background">
        <div className="bg-card p-8 rounded-xl shadow-lg border max-w-md w-full space-y-6">
          <div className="flex justify-center">
            <div className="p-3 bg-destructive/10 rounded-full">
              <AlertTriangle className="h-10 w-10 text-destructive" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-secondary">Acesso Negado</h2>
            <p className="text-muted-foreground text-sm">
              O sistema identificou seu usuário <strong>{user.email}</strong>, mas ainda não localizou suas permissões de funcionário.
            </p>
          </div>
          <div className="space-y-3">
            <Button onClick={handleRetryPermission} className="w-full bg-primary hover:bg-primary/90 text-[#00114b] font-bold">
              <UserCheck className="mr-2 h-4 w-4" /> Validar Meu Acesso
            </Button>
            <Button onClick={() => window.location.reload()} variant="outline" className="w-full">
              <RefreshCcw className="mr-2 h-4 w-4" /> Tentar Novamente
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground italic">
            Se o problema persistir, solicite ao administrador para verificar seu registro na coleção 'marcetex_users'.
          </p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (activeTab === "dashboard") {
      return (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-secondary">Painel Geral</h2>
            <p className="text-muted-foreground">Olá, {user.email?.split('@')[0]}. Resumo das atividades e métricas principais.</p>
          </div>
          <DashboardSummary orders={orders} />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary">
                <Receipt className="w-5 h-5 text-primary" />
                Pedidos Recentes
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setActiveTab("orders")} className="text-primary font-bold">
                Ver todos
              </Button>
            </div>
            <OrderList orders={orders.slice(0, 5)} onRefresh={fetchData} />
          </div>
        </div>
      );
    }

    if (activeTab === "clients") {
      return (
        <div className="space-y-6 animate-in fade-in duration-300">
          {isAddingData ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => setIsAddingData(false)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Novo Cliente</h2>
                  <p className="text-muted-foreground">Cadastre uma nova empresa ou contato.</p>
                </div>
              </div>
              <Card className="max-w-4xl mx-auto shadow-md">
                <CardContent className="pt-6">
                  <ClientForm onComplete={() => { fetchData(); setIsAddingData(false); }} />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Gestão de Clientes</h2>
                  <p className="text-muted-foreground">Gerencie sua base de clientes.</p>
                </div>
                <Button onClick={() => setIsAddingData(true)} className="bg-primary hover:bg-primary/90 text-[#00114b] font-bold">
                  <UserPlus className="mr-2 h-4 w-4" /> Novo Cliente
                </Button>
              </div>
              <ClientList clients={clients} onRefresh={fetchData} />
            </div>
          )}
        </div>
      );
    }

    if (activeTab === "orders") {
      return (
        <div className="space-y-6 animate-in fade-in duration-300">
          {isAddingData ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => setIsAddingData(false)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Novo Pedido</h2>
                  <p className="text-muted-foreground">Preencha os detalhes da venda e obra.</p>
                </div>
              </div>
              <Card className="max-w-5xl mx-auto shadow-md">
                <CardContent className="pt-6">
                  <OrderForm onComplete={() => { fetchData(); setIsAddingData(false); }} />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Pedidos</h2>
                  <p className="text-muted-foreground">Acompanhamento e registro de vendas.</p>
                </div>
                <Button onClick={() => setIsAddingData(true)} className="bg-primary hover:bg-primary/90 text-[#00114b] font-bold">
                  <PlusCircle className="mr-2 h-4 w-4" /> Novo Pedido
                </Button>
              </div>
              <OrderList orders={orders} onRefresh={fetchData} />
            </div>
          )}
        </div>
      );
    }

    if (activeTab === "tarefas") {
      return (
        <div className="space-y-6 animate-in fade-in duration-300">
          {isAddingData ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => setIsAddingData(false)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Nova Tarefa</h2>
                  <p className="text-muted-foreground">Crie uma nova tarefa para sua equipe.</p>
                </div>
              </div>
              <Card className="max-w-2xl mx-auto shadow-md">
                <CardContent className="pt-6">
                  <TarefaForm onComplete={() => { fetchData(); setIsAddingData(false); }} />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold tracking-tight text-secondary">Tarefas</h2>
                  <p className="text-muted-foreground">Gerencie as tarefas da equipe.</p>
                </div>
                <Button onClick={() => setIsAddingData(true)} className="bg-primary hover:bg-primary/90 text-[#00114b] font-bold">
                  <PlusCircle className="mr-2 h-4 w-4" /> Nova Tarefa
                </Button>
              </div>
              <TarefasList tarefas={tarefas} onRefresh={fetchData} />
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <SidebarProvider>
      <AppSidebar currentView={activeTab} onNavigate={handleNavigate} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4 sticky top-0 z-10 shadow-sm">
          <SidebarTrigger className="-ml-1" />
          <div className="flex flex-1 items-center justify-between">
            <h1 className="text-xl font-bold text-secondary shrink-0">Marcetex Faturamento</h1>
            
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 bg-muted/30 rounded-full border border-primary/10">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary uppercase tracking-tight">
                  <CalendarIcon className="h-3.5 w-3.5 text-primary" />
                  <span className="capitalize">{currentTime.split(' - ')[0]}</span>
                </div>
                <div className="w-px h-3 bg-primary/20" />
                <div className="flex items-center gap-1.5 text-xs font-bold text-primary font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{currentTime.split(' - ')[1]}</span>
                </div>
              </div>

              <div className="relative user-menu">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-secondary hidden md:block">
                    {user?.email?.split('@')[0]}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-background rounded-lg shadow-lg border py-1 z-50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-8 space-y-8 bg-background">
          {renderContent()}
        </main>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
}
