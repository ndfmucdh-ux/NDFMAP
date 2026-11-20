import { Plus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const BTN = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9B972]/60 text-[#D9B972]";

/** Small admin-only "+" : runs the single action directly, or opens a short menu for several. actions: [{ label, onClick }] */
export default function AdminAddButton({ actions, label }) {
  if (actions.length === 1) {
    return <button type="button" aria-label={label || actions[0].label} onClick={actions[0].onClick} className={BTN}><Plus size={18} /></button>;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><button type="button" aria-label={label} className={BTN}><Plus size={18} /></button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map(a => <DropdownMenuItem key={a.label} onSelect={a.onClick}>{a.label}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}