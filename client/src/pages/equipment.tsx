import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Settings, AlertTriangle } from "lucide-react";
import type { Equipment } from "@shared/schema";

export default function Equipment() {
  const { data: equipment, isLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-chart-2 text-white">Available</Badge>;
      case 'in_use':
        return <Badge className="bg-chart-4 text-white">In Use</Badge>;
      case 'maintenance':
        return <Badge variant="secondary">Maintenance</Badge>;
      case 'broken':
        return <Badge variant="destructive">Broken</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getUtilizationRate = (total: number, available: number) => {
    return ((total - available) / total) * 100;
  };

  const getUtilizationColor = (rate: number) => {
    if (rate >= 90) return 'text-destructive';
    if (rate >= 70) return 'text-chart-4';
    return 'text-chart-2';
  };

  // Group equipment by category
  const equipmentByCategory = equipment?.reduce((acc, item) => {
    const category = item.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, Equipment[]>) || {};

  if (isLoading) {
    return (
      <div className="p-6" data-testid="equipment-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="equipment-page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Equipment</h2>
          <p className="text-muted-foreground">Monitor and manage gym equipment</p>
        </div>
        <Button data-testid="add-equipment-button">
          <Plus className="w-4 h-4 mr-2" />
          Add Equipment
        </Button>
      </div>

      {Object.entries(equipmentByCategory).map(([category, items]) => (
        <div key={category} className="space-y-4">
          <h3 className="text-lg font-semibold capitalize">
            {category.replace('_', ' ')} ({items.length} items)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const utilizationRate = getUtilizationRate(item.totalUnits, item.availableUnits);
              const utilizationColor = getUtilizationColor(utilizationRate);
              
              return (
                <Card key={item.id} data-testid={`equipment-card-${item.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-foreground">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">{item.location}</p>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Availability:</span>
                        <span className={`text-sm font-medium ${utilizationColor}`}>
                          {item.availableUnits}/{item.totalUnits}
                        </span>
                      </div>
                      
                      <Progress 
                        value={100 - utilizationRate} 
                        className="h-2"
                      />
                      
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{utilizationRate.toFixed(0)}% in use</span>
                        <span>{(100 - utilizationRate).toFixed(0)}% available</span>
                      </div>

                      {item.maintenanceDate && (
                        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            Last maintenance: {new Date(item.maintenanceDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid={`edit-equipment-${item.id}`}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      {item.status === 'available' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`maintenance-equipment-${item.id}`}
                        >
                          Schedule Maintenance
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {equipment?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No equipment found</p>
          <Button data-testid="add-first-equipment">
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Equipment
          </Button>
        </div>
      )}
    </div>
  );
}
