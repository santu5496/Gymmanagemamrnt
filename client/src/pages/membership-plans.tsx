import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2, Users, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AddMembershipPlanModal from "@/components/membership-plans/add-membership-plan-modal";
import type { MembershipPlan } from "@shared/schema";

export default function MembershipPlans() {
  const [showAddPlan, setShowAddPlan] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: plans, isLoading } = useQuery<MembershipPlan[]>({
    queryKey: ["/api/membership-plans"],
  });

  const formatDuration = (days: number) => {
    if (days < 30) return `${days} days`;
    if (days < 365) return `${Math.round(days / 30)} months`;
    return `${Math.round(days / 365)} years`;
  };

  if (isLoading) {
    return (
      <div className="p-6" data-testid="membership-plans-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 space-y-6" data-testid="membership-plans-page">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Membership Plans</h2>
            <p className="text-muted-foreground">Manage your gym membership plans and pricing</p>
          </div>
          <Button onClick={() => setShowAddPlan(true)} data-testid="add-plan-button">
            <Plus className="w-4 h-4 mr-2" />
            Add Plan
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans?.map((plan) => (
            <Card key={plan.id} data-testid={`plan-card-${plan.id}`} className="relative">
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                    {plan.description && (
                      <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-primary" />
                      <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                      <span className="text-muted-foreground ml-1">/{formatDuration(plan.duration)}</span>
                    </div>
                    
                    <Badge variant="secondary" className="text-xs">
                      {formatDuration(plan.duration)} plan
                    </Badge>
                  </div>

                  <div className="space-y-3 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{formatDuration(plan.duration)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Monthly rate:</span>
                      <span className="font-medium">
                        ${((parseFloat(plan.price) / plan.duration) * 30).toFixed(2)}/month
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Daily rate:</span>
                      <span className="font-medium">
                        ${(parseFloat(plan.price) / plan.duration).toFixed(2)}/day
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-border">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid={`edit-plan-${plan.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid={`delete-plan-${plan.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <Badge variant="outline" className="flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      0 members
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {plans?.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground mb-4">No membership plans found</p>
              <Button onClick={() => setShowAddPlan(true)} data-testid="add-first-plan">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Plan
              </Button>
            </div>
          )}
        </div>
      </div>

      <AddMembershipPlanModal
        open={showAddPlan}
        onOpenChange={setShowAddPlan}
      />
    </>
  );
}