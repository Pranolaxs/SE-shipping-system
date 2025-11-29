import { Badge } from "@/components/ui/badge";

interface PriorityBadgeProps {
  priority: string;
  className?: string;
}

const getPriorityColor = (priority: string) => {
  switch (priority?.toLowerCase()) {
    case "urgent":
      return "bg-red-500/10 text-red-500 border-red-500/20";
    case "high":
      return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    case "medium":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "low":
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
};

const getPriorityLabel = (priority: string) => {
  const label = priority.charAt(0).toUpperCase() + priority.slice(1);
  return `${label} Priority`;
};

export function PriorityBadge({
  priority,
  className = "",
}: PriorityBadgeProps) {
  return (
    <Badge className={`${getPriorityColor(priority)} ${className}`}>
      {getPriorityLabel(priority)}
    </Badge>
  );
}
