import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** El usuario de la petición actual. Se consulta una sola vez aunque lo pidan la cabecera y la página. */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});