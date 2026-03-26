
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Users, 
  Receipt,
  LogOut,
  User as UserIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppSidebarProps {
  currentView?: string;
  onNavigate?: (view: string) => void;
}

export function AppSidebar({ currentView = "dashboard", onNavigate }: AppSidebarProps) {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const navigation = [
    { id: "dashboard", name: "Painel", icon: LayoutDashboard },
    { id: "clients", name: "Clientes", icon: Users },
    { id: "orders", name: "Pedidos", icon: Receipt },
  ];

  const handleNavigation = (id: string) => {
    if (onNavigate) {
      onNavigate(id);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-none" style={{ backgroundColor: '#181499' }}>
      <SidebarHeader className="py-10 px-4 flex items-center justify-center border-none" style={{ backgroundColor: '#181499' }}>
        <div className="flex flex-col items-center justify-center w-full gap-3">
          <Image 
            src="/faturamento_marcetex.png" 
            alt="Marcetex Faturamento" 
            width={270} 
            height={90} 
            className="h-auto w-full max-h-20 group-data-[collapsible=icon]:hidden object-contain"
            priority
          />
          <Image 
            src="/faturamento_marcetex.png" 
            alt="Logo reduzido" 
            width={32} 
            height={32} 
            className="hidden group-data-[collapsible=icon]:block h-8 w-auto object-contain"
          />
        </div>
      </SidebarHeader>
      <SidebarContent className="border-none" style={{ backgroundColor: '#181499' }}>
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 text-[10px] uppercase font-bold tracking-widest">Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton 
                    isActive={currentView === item.id} 
                    tooltip={item.name}
                    onClick={() => handleNavigation(item.id)}
                    className={`
                      transition-all duration-200
                      ${currentView === item.id 
                        ? "!bg-[#5ac0ea] !text-white font-bold shadow-sm hover:!bg-[#5ac0ea]/90" 
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                      }
                    `}
                  >
                    <item.icon className={currentView === item.id ? "text-white" : "text-white/60"} />
                    <span>{item.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter 
        className="border-t border-white/10 p-4 space-y-4" 
        style={{ backgroundColor: '#181499' }}
      >
        <div className="flex flex-col gap-2 group-data-[collapsible=icon]:items-center">
          <div className="flex items-center gap-2 text-white/80 group-data-[collapsible=icon]:hidden">
            <UserIcon className="h-4 w-4" />
            <span className="text-xs truncate">{user?.email?.split('@')[0]}</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLogout}
            className="w-full justify-start text-white/70 hover:bg-white/10 hover:text-white group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2"
          >
            <LogOut className="h-4 w-4 mr-2 group-data-[collapsible=icon]:mr-0" />
            <span className="group-data-[collapsible=icon]:hidden">Sair</span>
          </Button>
        </div>
        <div className="text-[10px] text-white/40 truncate group-data-[collapsible=icon]:hidden text-center">
          © 2024 Marcetex Faturamento
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
