import { Link } from "wouter";
import { Hospital, BarChart3, Star, Building, ClipboardList, Vote, Users } from "lucide-react";
import { SamarLogo } from "@/components/ui/samar-logo";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    {
      category: "Dashboard",
      items: [
        {
          id: "dashboard-geral",
          label: "Visão Geral",
          icon: BarChart3,
          href: "/",
        },
        {
          id: "dashboard-nps",
          label: "NPS",
          icon: Star,
          href: "/?tab=nps",
        },
        {
          id: "dashboard-unidades",
          label: "Unidades",
          icon: Building,
          href: "/?tab=unidades",
        },
      ],
    },
    {
      category: "Pesquisas",
      items: [
        {
          id: "survey-nps",
          label: "Pesquisa NPS",
          icon: ClipboardList,
          href: "/survey/nps",
        },
        {
          id: "survey-satisfaction",
          label: "Pesquisa de Satisfação",
          icon: Vote,
          href: "/survey/satisfaction",
        },
      ],
    },
    {
      category: "Administração",
      items: [
        {
          id: "user-management",
          label: "Usuários",
          icon: Users,
          href: "/users",
        },
      ],
    },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-samar-gray">
      <div className="p-6">
        <div className="flex flex-col items-center space-y-2">
          <SamarLogo size="lg" />
          <div className="text-center">
            <h1 className="text-lg font-semibold text-samar-navy">Sistema de Pesquisa</h1>
            <p className="text-sm text-samar-gray-dark">NPS & Satisfação</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6">
        {menuItems.map((section) => (
          <div key={section.category}>
            <div className="px-6 mb-4">
              <h2 className="text-xs font-semibold text-samar-gray-dark uppercase tracking-wide">
                {section.category}
              </h2>
            </div>
            <ul className="space-y-1 px-3 mb-6">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? "text-samar-cyan bg-samar-cyan/10 border-r-2 border-samar-cyan"
                          : "text-samar-gray-dark hover:text-samar-navy hover:bg-samar-gray-light"
                      }`}
                      onClick={() => onTabChange(item.id)}
                      data-testid={`nav-${item.id}`}
                    >
                      <Icon className="mr-3 h-5 w-5" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      
      {/* User Profile - Mock for now */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-xs font-medium text-gray-600">AD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">Admin</p>
            <p className="text-xs text-gray-500">Administrador</p>
          </div>
        </div>
      </div>
    </div>
  );
}
