import { redirect } from "next/navigation";

// The main page is on hold: for now the app is only auth + profile.
// /login forwards signed-in users to /profile.
export default function Home() {
  redirect("/login");
}
