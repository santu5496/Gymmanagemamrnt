import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus, LogIn, CreditCard, LogOut } from "lucide-react";
import type { CheckInWithMember, PaymentWithMember } from "@shared/schema";

export default function RecentActivity() {
  const { data: checkIns, isLoading: checkInsLoading } = useQuery<CheckInWithMember[]>({
    queryKey: ["/api/check-ins"],
    select: (data) => data?.slice(0, 4) || [],
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery<PaymentWithMember[]>({
    queryKey: ["/api/payments"],
    select: (data) => data?.slice(0, 2) || [],
  });

  const isLoading = checkInsLoading || paymentsLoading;

  if (isLoading) {
    return (
      <Card data-testid="recent-activity-loading">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Combine and sort activities
  const activities: Array<{
    type: 'checkin' | 'checkout' | 'payment' | 'new_member';
    member: { firstName: string; lastName: string };
    time: Date;
    description: string;
  }> = [];

  // Add check-ins
  checkIns?.forEach((checkIn) => {
    activities.push({
      type: checkIn.checkOutTime ? 'checkout' : 'checkin',
      member: checkIn.member,
      time: new Date(checkIn.checkInTime!),
      description: checkIn.checkOutTime ? 'Checked out' : 'Checked in',
    });
  });

  // Add payments
  payments?.forEach((payment) => {
    activities.push({
      type: 'payment',
      member: payment.member,
      time: new Date(payment.paymentDate!),
      description: `Payment processed • $${payment.amount}`,
    });
  });

  // Sort by time (newest first)
  activities.sort((a, b) => b.time.getTime() - a.time.getTime());

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'checkin':
        return { icon: LogIn, color: 'bg-chart-2', textColor: 'text-white' };
      case 'checkout':
        return { icon: LogOut, color: 'bg-muted', textColor: 'text-muted-foreground' };
      case 'payment':
        return { icon: CreditCard, color: 'bg-chart-4', textColor: 'text-white' };
      case 'new_member':
        return { icon: UserPlus, color: 'bg-chart-1', textColor: 'text-white' };
      default:
        return { icon: UserPlus, color: 'bg-muted', textColor: 'text-muted-foreground' };
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  return (
    <Card data-testid="recent-activity">
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Recent Member Activity</h3>
          <Button variant="ghost" size="sm" data-testid="view-all-activity">
            View All
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {activities.slice(0, 4).map((activity, index) => {
            const { icon: Icon, color, textColor } = getActivityIcon(activity.type);
            return (
              <div key={index} className="flex items-center space-x-4" data-testid={`activity-${index}`}>
                <div className={`w-10 h-10 ${color} rounded-full flex items-center justify-center`}>
                  <Icon className={`${textColor} text-sm w-4 h-4`} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {activity.member.firstName} {activity.member.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatTimeAgo(activity.time)}
                </span>
              </div>
            );
          })}
          
          {activities.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No recent activity</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
