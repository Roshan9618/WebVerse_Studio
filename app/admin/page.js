import { isAdmin, adminConfigured } from '@/lib/auth';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminApp from '@/components/admin/AdminApp';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  if (!adminConfigured()) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h1>⚠ Setup baaki hai</h1>
          <p className="muted-a">
            Vercel me <b>ADMIN_PASSWORD</b> environment variable set karo, phir redeploy karo. Details README me hain.
          </p>
        </div>
      </div>
    );
  }
  return isAdmin() ? <AdminApp /> : <AdminLogin />;
}
