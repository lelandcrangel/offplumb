// A public page: only the root layout wraps it, and that loads no design system, so these are set aside.
import { Badge } from '../../_shared/Badge';

export default async function CategoryPage() {
  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ fontSize: '14px' }}>Category</h1>
      <Badge />
    </div>
  );
}
