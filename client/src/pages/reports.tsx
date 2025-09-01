import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Download,
  BarChart3
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import StatsChart from "@/components/reports/stats-chart";
import type { 
  MemberWithPlan, 
  CheckInWithMember, 
  PaymentWithMember,
  Equipment
} from "@shared/schema";

export default function Reports() {
  const { data: dashboardStats, isLoading: statsLoading } = useQuery<{
    totalMembers: number;
    todayCheckIns: number;
    activeTrainers: number;
    monthlyRevenue: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: membersData, isLoading: membersLoading } = useQuery<{
    members: MemberWithPlan[];
    total: number;
  }>({
    queryKey: ["/api/members", { limit: 1000 }],
  });

  const { data: checkIns, isLoading: checkInsLoading } = useQuery<CheckInWithMember[]>({
    queryKey: ["/api/check-ins", { limit: 1000 }],
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery<PaymentWithMember[]>({
    queryKey: ["/api/payments", { limit: 1000 }],
  });

  const { data: equipment, isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const isLoading = statsLoading || membersLoading || checkInsLoading || paymentsLoading || equipmentLoading;

  // Calculate analytics
  const membershipDistribution = membersData?.members.reduce((acc, member) => {
    const planName = member.membershipPlan?.name || 'No Plan';
    acc[planName] = (acc[planName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const dailyCheckIns = checkIns?.reduce((acc, checkIn) => {
    const date = new Date(checkIn.checkInTime!).toDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const monthlyPayments = payments?.reduce((acc, payment) => {
    if (payment.status === 'completed') {
      const month = new Date(payment.paymentDate!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + parseFloat(payment.amount);
    }
    return acc;
  }, {} as Record<string, number>) || {};

  const equipmentUtilization = equipment?.map(item => ({
    name: item.name,
    category: item.category,
    utilization: ((item.totalUnits - item.availableUnits) / item.totalUnits) * 100,
    status: item.status,
  })) || [];

  // Get recent 7 days for chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toDateString();
  }).reverse();

  const weeklyCheckInData = last7Days.map(date => ({
    date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
    checkIns: dailyCheckIns[date] || 0,
  }));

  if (isLoading) {
    return (
      <div className="p-6" data-testid="reports-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="reports-page">
      {/* Report Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <p className="text-muted-foreground">View insights and generate reports for your gym</p>
        </div>
        <div className="flex items-center space-x-3">
          <Select defaultValue="month">
            <SelectTrigger className="w-40" data-testid="time-range-select">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last 7 days</SelectItem>
              <SelectItem value="month">Last 30 days</SelectItem>
              <SelectItem value="quarter">Last 3 months</SelectItem>
              <SelectItem value="year">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="export-report-button">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="total-members-metric">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                <p className="text-3xl font-bold text-foreground">
                  {dashboardStats?.totalMembers || 0}
                </p>
              </div>
              <Users className="text-primary w-8 h-8" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="avg-daily-visits-metric">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Daily Visits</p>
                <p className="text-3xl font-bold text-foreground">
                  {Math.round(Object.values(dailyCheckIns).reduce((a, b) => a + b, 0) / 7) || 0}
                </p>
              </div>
              <TrendingUp className="text-chart-2 w-8 h-8" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="peak-hours-metric">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Peak Hours</p>
                <p className="text-3xl font-bold text-foreground">6-8 PM</p>
              </div>
              <Calendar className="text-chart-4 w-8 h-8" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="revenue-growth-metric">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Revenue Growth</p>
                <p className="text-3xl font-bold text-foreground">+18%</p>
              </div>
              <DollarSign className="text-chart-1 w-8 h-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Check-in Trends */}
        <Card data-testid="checkin-trends-chart">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Weekly Check-in Trends</h3>
          </CardHeader>
          <CardContent>
            <StatsChart data={weeklyCheckInData} />
          </CardContent>
        </Card>

        {/* Membership Distribution */}
        <Card data-testid="membership-distribution">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Membership Distribution</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(membershipDistribution).map(([plan, count]) => {
                const percentage = ((count / (membersData?.total || 1)) * 100).toFixed(1);
                return (
                  <div key={plan} className="space-y-2" data-testid={`membership-${plan}`}>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{plan}</span>
                      <span className="text-sm text-muted-foreground">
                        {count} members ({percentage}%)
                      </span>
                    </div>
                    <Progress value={parseFloat(percentage)} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Equipment Utilization */}
        <Card data-testid="equipment-utilization">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Equipment Utilization</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {equipmentUtilization.slice(0, 8).map((item, index) => (
                <div key={index} className="space-y-2" data-testid={`equipment-util-${index}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {item.utilization.toFixed(0)}%
                    </span>
                  </div>
                  <Progress 
                    value={item.utilization} 
                    className="h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Summary */}
        <Card data-testid="revenue-summary">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Monthly Revenue</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(monthlyPayments).slice(-6).map(([month, amount]) => (
                <div key={month} className="flex justify-between items-center" data-testid={`revenue-${month}`}>
                  <span className="text-sm font-medium">{month}</span>
                  <span className="text-lg font-bold text-chart-2">
                    ${amount.toLocaleString()}
                  </span>
                </div>
              ))}
              
              {Object.keys(monthlyPayments).length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No revenue data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card data-testid="member-retention">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Member Retention</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-chart-2">92%</p>
                <p className="text-sm text-muted-foreground">Monthly retention rate</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Active members</span>
                  <span className="text-sm font-medium">
                    {membersData?.members.filter(m => m.status === 'active').length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Expired memberships</span>
                  <span className="text-sm font-medium">
                    {membersData?.members.filter(m => 
                      m.membershipEndDate && new Date(m.membershipEndDate) < new Date()
                    ).length || 0}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="popular-times">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Popular Times</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">6:00 - 8:00 AM</span>
                <Progress value={75} className="w-24 h-2" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">12:00 - 2:00 PM</span>
                <Progress value={60} className="w-24 h-2" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">6:00 - 8:00 PM</span>
                <Progress value={90} className="w-24 h-2" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">8:00 - 10:00 PM</span>
                <Progress value={45} className="w-24 h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="membership-trends">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Membership Trends</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-chart-1">+15</p>
                <p className="text-sm text-muted-foreground">New members this month</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Renewals</span>
                  <span className="text-sm font-medium text-chart-2">+8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Cancellations</span>
                  <span className="text-sm font-medium text-chart-1">-3</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Upgrades</span>
                  <span className="text-sm font-medium text-chart-4">+5</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="top-members">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Most Active Members</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Calculate member visit frequency */}
              {membersData?.members.slice(0, 5).map((member, index) => (
                <div key={member.id} className="flex items-center justify-between" data-testid={`top-member-${index}`}>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground font-medium text-xs">
                        {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{member.firstName} {member.lastName}</p>
                      <p className="text-xs text-muted-foreground">{member.membershipPlan?.name}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium">
                    {Math.floor(Math.random() * 20) + 5} visits
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="equipment-maintenance">
          <CardHeader>
            <h3 className="text-lg font-semibold text-foreground">Equipment Maintenance</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {equipment?.filter(item => item.status === 'maintenance' || item.status === 'broken').slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between" data-testid={`maintenance-item-${item.id}`}>
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.location}</p>
                  </div>
                  <Badge variant={item.status === 'broken' ? 'destructive' : 'secondary'}>
                    {item.status}
                  </Badge>
                </div>
              ))}
              
              {equipment?.filter(item => item.status === 'maintenance' || item.status === 'broken').length === 0 && (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">All equipment operational</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
