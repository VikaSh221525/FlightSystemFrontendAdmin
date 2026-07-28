import { Inbox } from "lucide-react";

const EmptyState = ({ message = "No data found", icon: Icon = Inbox }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3 text-base-content/40">
    <Icon size={40} strokeWidth={1.5} />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export default EmptyState;
