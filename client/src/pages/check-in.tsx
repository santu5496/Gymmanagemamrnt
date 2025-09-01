import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Search, LogOut, Users } from "lucide-react";
import type { CheckInWithMember, MemberWithPlan } from "@shared/schema";

export default function CheckIn() {
  const [searchEmail, setSearchEmail] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activeCheckIns, isLoading: activeLoading } = useQuery<CheckInWithMember[]>({
    queryKey: ["/api/check-ins/active"],
  });

  const { data: recentCheckIns, isLoading: recentLoading } = useQuery<CheckInWithMember[]>({
    queryKey: ["/api/check-ins"],
    select: (data) => data?.slice(0, 10) || [],
  });

  const { data: membersData } = useQuery<{ members: MemberWithPlan[] }>({
    queryKey: ["/api/members", { search: searchEmail || undefined }],
    enabled: searchEmail.length > 2,
  });

  const checkInMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const response = await apiRequest("POST", "/api/check-ins", { memberId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Member checked in successfully",
      });
      setSearchEmail("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to check in member",
        variant: "destructive",
      });
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async (checkInId: string) => {
      const response = await apiRequest("PUT", `/api/check-ins/${checkInId}/checkout`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Member checked out successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to check out member",
        variant: "destructive",
      });
    },
  });

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const calculateDuration = (checkInTime: string, checkOutTime?: string | null) => {
    const start = new Date(checkInTime);
    const end = checkOutTime ? new Date(checkOutTime) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  const searchResults = membersData?.members || [];

  return (
    <div className="p-6 space-y-6" data-testid="checkin-page">
      {/* Quick Check-In */}
      <Card data-testid="quick-checkin">
        <CardHeader>
          <h3 className="text-lg font-semibold text-foreground">Quick Check-In</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Input
                placeholder="Search member by email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="pl-10"
                data-testid="search-member-input"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {searchResults.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                    data-testid={`search-result-${member.id}`}
                  >
                    <div>
                      <p className="font-medium">{member.firstName} {member.lastName}</p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                    <Button
                      onClick={() => checkInMutation.mutate(member.id)}
                      disabled={checkInMutation.isPending}
                      data-testid={`checkin-button-${member.id}`}
                    >
                      Check In
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currently In Gym */}
        <Card data-testid="currently-in-gym">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Currently In Gym</h3>
              <Badge variant="secondary" className="flex items-center">
                <Users className="w-4 h-4 mr-1" />
                {activeCheckIns?.length || 0}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {activeLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activeCheckIns?.map((checkIn) => (
                  <div
                    key={checkIn.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                    data-testid={`active-checkin-${checkIn.id}`}
                  >
                    <div>
                      <p className="font-medium">
                        {checkIn.member.firstName} {checkIn.member.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        In for {calculateDuration(checkIn.checkInTime!)} • Since {formatTime(checkIn.checkInTime!)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => checkOutMutation.mutate(checkIn.id)}
                      disabled={checkOutMutation.isPending}
                      data-testid={`checkout-button-${checkIn.id}`}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Check Out
                    </Button>
                  </div>
                ))}
                
                {activeCheckIns?.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No members currently in the gym</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card data-testid="recent-checkin-activity">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Recent Check-In Activity</h3>
          </CardHeader>
          <CardContent>
            {recentLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {recentCheckIns?.map((checkIn) => (
                  <div
                    key={checkIn.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                    data-testid={`recent-checkin-${checkIn.id}`}
                  >
                    <div>
                      <p className="font-medium">
                        {checkIn.member.firstName} {checkIn.member.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {checkIn.checkOutTime 
                          ? `${formatTime(checkIn.checkInTime!)} - ${formatTime(checkIn.checkOutTime)} (${calculateDuration(checkIn.checkInTime!, checkIn.checkOutTime)})`
                          : `Checked in at ${formatTime(checkIn.checkInTime!)}`
                        }
                      </p>
                    </div>
                    <Badge variant={checkIn.checkOutTime ? "secondary" : "default"}>
                      {checkIn.checkOutTime ? "Completed" : "Active"}
                    </Badge>
                  </div>
                ))}

                {recentCheckIns?.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No recent check-in activity</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
