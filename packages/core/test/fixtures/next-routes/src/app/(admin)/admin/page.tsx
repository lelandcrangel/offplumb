// Under the admin's layout, so the system's tokens are there to use: these stay errors.
import { Badge } from '../../_shared/Badge';

export default function Dashboard() {
  return (
    <section style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '14px' }}>Posts</h2>
      <Badge />
    </section>
  );
}
