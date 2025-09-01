import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Mail, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Trainer } from "@shared/schema";

export default function Trainers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: trainers, isLoading } = useQuery<Trainer[]>({
    queryKey: ["/api/trainers"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-chart-2 text-white">Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="p-6" data-testid="trainers-loading">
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
    <div className="p-6 space-y-6" data-testid="trainers-page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Trainers</h2>
          <p className="text-muted-foreground">Manage your training staff</p>
        </div>
        <Button data-testid="add-trainer-button">
          <Plus className="w-4 h-4 mr-2" />
          Add Trainer
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers?.map((trainer) => (
          <Card key={trainer.id} data-testid={`trainer-card-${trainer.id}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-chart-1 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">
                      {getInitials(trainer.firstName, trainer.lastName)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {trainer.firstName} {trainer.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{trainer.specialization}</p>
                  </div>
                </div>
                {getStatusBadge(trainer.status)}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{trainer.email}</span>
                </div>
                {trainer.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{trainer.phone}</span>
                  </div>
                )}
                {trainer.hourlyRate && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Hourly Rate:</span>
                    <span className="text-sm font-medium">${trainer.hourlyRate}/hr</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  data-testid={`edit-trainer-${trainer.id}`}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid={`schedule-trainer-${trainer.id}`}
                >
                  Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {trainers?.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground mb-4">No trainers found</p>
            <Button data-testid="add-first-trainer">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Trainer
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
