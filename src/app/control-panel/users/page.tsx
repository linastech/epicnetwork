import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";

export default async function Page() {
  await requireStaff();
  const users = await sql<{
    id: number;
    username: string;
    email: string;
    hidden: boolean;
    is_staff: boolean;
  }>("select id, username, email, hidden, is_staff from users order by id");
  return (
    <div>
      <AdminBar />
      <h3>Users</h3>
      <table className="table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Staff</th>
            <th>Hidden</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.is_staff ? "yes" : ""}</td>
              <td>{u.hidden ? "yes" : ""}</td>
              <td>
                <form action="/api/admin" method="post" style={{ display: "inline" }}>
                  <input type="hidden" name="action" value="hide-user" />
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn grey" type="submit">
                    Hide
                  </button>
                </form>{" "}
                <form action="/api/admin" method="post" style={{ display: "inline" }}>
                  <input type="hidden" name="action" value="staff" />
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn grey" type="submit">
                    Staff
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
