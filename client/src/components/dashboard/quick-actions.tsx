import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { UserPlus, QrCode, CalendarPlus, CreditCard } from "lucide-react";
import AddMemberModal from "@/components/members/add-member-modal";
import type { Equipment } from "@shared/schema";

export default function QuickActions() {
  const [showAddMember, setShowAddMember] = useState(false);

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  // Calculate equipment availability
  const equipmentStatus = equipment?.reduce((acc, item) => {
    const category = item.category;
    if (!acc[category]) {
      acc[category] = { total: 0, available: 0 };
    }
    acc[category].total += item.totalUnits;
    acc[category].available += item.availableUnits;
    return acc;
  }, {} as Record<string, { total: number; available: number }>);

  const quickActions = [
    {
      label: "Add New Member",
      icon: UserPlus,
      variant: "default" as const,
      onClick: () => setShowAddMember(true),
      testId: "add-member-action",
    },
    {
      label: "Quick Check-In",
      icon: QrCode,
      variant: "secondary" as const,
      onClick: () => {}, // TODO: Implement quick check-in
      testId: "quick-checkin-action",
    },
    {
      label: "Schedule Training",
      icon: CalendarPlus,
      variant: "secondary" as const,
      onClick: () => {}, // TODO: Implement training schedule
      testId: "schedule-training-action",
    },
    {
      label: "Process Payment",
      icon: CreditCard,
      variant: "secondary" as const,
      onClick: () => {}, // TODO: Implement payment processing
      testId: "process-payment-action",
    },
  ];

  return (
    <>
      <Card data-testid="quick-actions">
        <CardHeader>
          <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
        </CardHeader>
        
        <CardContent className="space-y-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant={action.variant}
                className="w-full justify-start"
                onClick={action.onClick}
                data-testid={action.testId}
              >
                <Icon className="w-4 h-4 mr-2" />
                {action.label}
              </Button>
            );
          })}
        </CardContent>
        
        {equipmentStatus && (
          <div className="p-6 border-t border-border">
            <h4 className="text-sm font-semibold text-foreground mb-3">Equipment Status</h4>
            <div className="space-y-2">
              {Object.entries(equipmentStatus).slice(0, 3).map(([category, status]) => {
                const utilizationRate = ((status.total - status.available) / status.total) * 100;
                const statusColor = utilizationRate > 80 ? 'text-chart-1' : 'text-chart-2';
                
                return (
                  <div key={category} className="flex items-center justify-between" data-testid={`equipment-${category}`}>
                    <span className="text-sm text-muted-foreground capitalize">
                      {category.replace('_', ' ')}
                    </span>
                    <span className={`text-sm font-medium ${statusColor}`}>
                      {status.available}/{status.total} Available
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      <AddMemberModal
        open={showAddMember}
        onOpenChange={setShowAddMember}
      />
    </>
  );
}
