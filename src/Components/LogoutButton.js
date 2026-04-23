import { supabase } from "../lib/supabase";

function LogoutButton () {
  async function handleLogout() {
    await supabase.auth.signOut();
  };

  return (
    <button onClick={handleLogout}>Logout</button>
  );
};

export default LogoutButton;