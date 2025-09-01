import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, DollarSign, CreditCard, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PaymentModal from "@/components/payments/payment-modal";
import type { PaymentWithMember, MemberWithPlan } from "@shared/schema";

export default function Payments() {
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const { data: payments, isLoading } = useQuery<PaymentWithMember[]>({
    queryKey: ["/api/payments", { memberId: selectedMemberId || undefined }],
  });

  const { data: membersData } = useQuery<{ members: MemberWithPlan[] }>({
    queryKey: ["/api/members", { search: searchQuery || undefined }],
    enabled: searchQuery.length > 2,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-chart-2 text-white">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-chart-4 text-white">Pending</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'cash':
        return <DollarSign className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const filteredPayments = payments?.filter(payment => {
    if (statusFilter === "all") return true;
    return payment.status === statusFilter;
  }) || [];

  const totalRevenue = payments?.reduce((sum, payment) => {
    return payment.status === 'completed' ? sum + parseFloat(payment.amount) : sum;
  }, 0) || 0;

  const pendingAmount = payments?.reduce((sum, payment) => {
    return payment.status === 'pending' ? sum + parseFloat(payment.amount) : sum;
  }, 0) || 0;

  if (isLoading) {
    return (
      <div className="p-6" data-testid="payments-loading">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 space-y-6" data-testid="payments-page">
        {/* Payment Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card data-testid="total-revenue-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                  <p className="text-3xl font-bold text-foreground">
                    ${totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-xs text-chart-2 mt-1">This month</p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="text-chart-2 w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="pending-payments-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Payments</p>
                  <p className="text-3xl font-bold text-foreground">
                    ${pendingAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-chart-4 mt-1">Awaiting processing</p>
                </div>
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="text-chart-4 w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="total-transactions-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Transactions</p>
                  <p className="text-3xl font-bold text-foreground">
                    {payments?.length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">All time</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="text-primary w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payments Table */}
        <Card data-testid="payments-table">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Payment History</h3>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Input
                    placeholder="Search member..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="search-payments"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payments</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={() => setShowAddPayment(true)} data-testid="add-payment-button">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Payment
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Member
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Amount
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Method
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Date
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="hover:bg-muted/25 transition-colors"
                      data-testid={`payment-row-${payment.id}`}
                    >
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-foreground">
                            {payment.member.firstName} {payment.member.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">{payment.member.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-foreground text-lg">
                          ${parseFloat(payment.amount).toFixed(2)}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          {getPaymentMethodIcon(payment.paymentMethod)}
                          <span className="capitalize">{payment.paymentMethod.replace('_', ' ')}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getStatusBadge(payment.status)}
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-foreground">
                          {formatDate(payment.paymentDate!)}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-muted-foreground">
                          {payment.description || 'Membership payment'}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredPayments.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No payments found</p>
                <Button onClick={() => setShowAddPayment(true)} data-testid="add-first-payment">
                  <Plus className="w-4 h-4 mr-2" />
                  Record Your First Payment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <PaymentModal
        open={showAddPayment}
        onOpenChange={setShowAddPayment}
      />
    </>
  );
}
