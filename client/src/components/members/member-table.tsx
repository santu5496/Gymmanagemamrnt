import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Eye, Edit, UserCheck } from "lucide-react";
import AddMemberModal from "./add-member-modal";
import type { MemberWithPlan } from "@shared/schema";

interface MemberTableProps {
  showAddButton?: boolean;
  limit?: number;
  title?: string;
}

export default function MemberTable({ showAddButton = false, limit = 50, title = "Members" }: MemberTableProps) {
  const [showAddMember, setShowAddMember] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);

  const { data: membersData, isLoading } = useQuery<{
    members: MemberWithPlan[];
    total: number;
  }>({
    queryKey: ["/api/members", { limit, offset: page * limit, search: search || undefined }],
  });

  const getStatusBadge = (memberStatus: string, membershipEndDate: string | null) => {
    if (membershipEndDate && new Date(membershipEndDate) < new Date()) {
      return <Badge variant="destructive">Expired</Badge>;
    }
    
    switch (memberStatus) {
      case 'active':
        return <Badge className="bg-chart-2 text-white">Active</Badge>;
      case 'suspended':
        return <Badge variant="secondary">Suspended</Badge>;
      default:
        return <Badge variant="outline">{memberStatus}</Badge>;
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <Card data-testid="member-table-loading">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const members = membersData?.members || [];
  const total = membersData?.total || 0;

  return (
    <>
      <Card data-testid="member-table">
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <div className="flex items-center space-x-3">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-40" data-testid="status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Members</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              {showAddButton && (
                <Button onClick={() => setShowAddMember(true)} data-testid="add-member-button">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Member
                </Button>
              )}
            </div>
          </div>
          {showAddButton && (
            <div className="mt-4">
              <Input
                placeholder="Search members..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
                data-testid="search-members"
              />
            </div>
          )}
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
                    Membership
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {members.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-muted/25 transition-colors"
                    data-testid={`member-row-${member.id}`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground font-medium text-sm">
                            {getInitials(member.firstName, member.lastName)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-medium text-foreground">
                          {member.membershipPlan?.name || 'No Plan'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Expires: {formatDate(member.membershipEndDate)}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {getStatusBadge(member.status, member.membershipEndDate)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`view-member-${member.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`edit-member-${member.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`checkin-member-${member.id}`}
                        >
                          <UserCheck className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {members.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No members found</p>
            </div>
          )}

          {showAddButton && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Showing {members.length} of {total} members
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  data-testid="previous-page"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={members.length < limit}
                  data-testid="next-page"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AddMemberModal
        open={showAddMember}
        onOpenChange={setShowAddMember}
      />
    </>
  );
}
