import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";

const pageTitles: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Dashboard",
    description: "Welcome back! Here's what's happening at your gym today.",
  },
  "/members": {
    title: "Members",
    description: "Manage gym members, memberships, and member information.",
  },
  "/membership-plans": {
    title: "Membership Plans",
    description: "Create and manage membership plans and pricing.",
  },
  "/check-in": {
    title: "Check-In/Out",
    description: "Monitor member check-ins and current gym occupancy.",
  },
  "/trainers": {
    title: "Trainers",
    description: "Manage training staff and their schedules.",
  },
  "/equipment": {
    title: "Equipment",
    description: "Track gym equipment status and maintenance.",
  },
  "/payments": {
    title: "Payments",
    description: "Monitor membership payments and financial transactions.",
  },
  "/reports": {
    title: "Reports",
    description: "View analytics and generate reports for your gym.",
  },
};

export default function Header() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  const currentPage = pageTitles[location] || {
    title: "GymPro",
    description: "Gym Management System",
  };

  return (
    <header className="bg-card border-b border-border p-6" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            {currentPage.title}
          </h2>
          <p className="text-muted-foreground" data-testid="page-description">
            {currentPage.description}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-80"
              data-testid="search-input"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          </div>
          
          <button 
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
            data-testid="notifications-button"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
