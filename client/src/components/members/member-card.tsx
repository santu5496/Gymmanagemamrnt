import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, UserCheck } from "lucide-react";
import type { MemberWithPlan } from "@shared/schema";

interface MemberCardProps {
  member: MemberWithPlan;
  onView?: (member: MemberWithPlan) => void;
  onEdit?: (member: MemberWithPlan) => void;
  onCheckIn?: (member: MemberWithPlan) => void;
}

export default function MemberCard({ member, onView, onEdit, onCheckIn }: MemberCardProps) {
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

  return (
    <Card data-testid={`member-card-${member.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-medium">
                {getInitials(member.firstName, member.lastName)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                {member.firstName} {member.lastName}
              </h3>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
          {getStatusBadge(member.status, member.membershipEndDate)}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Plan:</span>
            <span className="text-sm font-medium">
              {member.membershipPlan?.name || 'No Plan'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Expires:</span>
            <span className="text-sm font-medium">
              {formatDate(member.membershipEndDate)}
            </span>
          </div>
          {member.phone && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Phone:</span>
              <span className="text-sm font-medium">{member.phone}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView?.(member)}
              data-testid={`view-member-${member.id}`}
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(member)}
              data-testid={`edit-member-${member.id}`}
            >
              <Edit className="w-4 h-4" />
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCheckIn?.(member)}
            data-testid={`checkin-member-${member.id}`}
          >
            <UserCheck className="w-4 h-4 mr-2" />
            Check In
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
