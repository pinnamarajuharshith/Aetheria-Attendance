export interface AppNotification {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
}
