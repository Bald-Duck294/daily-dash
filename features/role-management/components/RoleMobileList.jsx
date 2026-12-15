// src/components/RoleMobileList.jsx
import { Pencil, Trash2, Users } from "lucide-react";

export default function RoleMobileList({ roles, canUpdate, canDelete, onEdit, onDelete }) {
  return (
    <div className="md:hidden space-y-3">
      {roles.map((role, i) => (
        <div key={role.id} className="bg-card border border-border rounded-xl p-4">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold capitalize">{role.name}</h3>
              <div className="text-sm text-muted-foreground flex items-center gap-1">
                <Users size={14} /> {role._count?.users || 0}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {canUpdate && (
                <button
                  type="button"
                  aria-label={`Edit ${role.name}`}
                  onClick={() => onEdit(role.id)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <Pencil size={16} />
                </button>
              )}
              {canDelete && role.id > 4 && (
                <button
                  type="button"
                  aria-label={`Delete ${role.name}`}
                  onClick={() => onDelete(role)}
                  className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
