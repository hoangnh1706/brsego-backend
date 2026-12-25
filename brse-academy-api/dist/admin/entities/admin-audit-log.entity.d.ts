export declare class AdminAuditLog {
    id: string;
    actor_id: string;
    actor_email: string;
    action: string;
    target_type: string;
    target_label: string;
    details: string | null;
    created_at: Date;
}
