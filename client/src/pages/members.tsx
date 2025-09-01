import MemberTable from "@/components/members/member-table";

export default function Members() {
  return (
    <div className="p-6" data-testid="members-page">
      <MemberTable showAddButton={true} title="All Members" />
    </div>
  );
}
