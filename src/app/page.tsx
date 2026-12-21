import { redirect } from "next/navigation";

// There is no landing page: the root always sends users to the report.
// Signed-out visitors are caught by the middleware first and sent to /login.
export default function Home() {
  redirect("/report");
}
