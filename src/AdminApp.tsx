import { AdminPage } from '@/pages/AdminPage';
import { AdminAuthProvider } from '@/state/AdminAuthContext';

/** The admin dashboard (admin.html): sign-in, then Calendar, Bookings, Inventory and Finances. */
export function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminPage />
    </AdminAuthProvider>
  );
}
