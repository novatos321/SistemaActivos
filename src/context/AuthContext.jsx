import { createContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function cargarSesion() {
    try {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data?.session?.user || null;

      setUser(sessionUser);

      if (sessionUser) {
        const { data: perfil, error } = await supabase
          .from("usuarios")
          .select("*")
          .eq("id_usuario", sessionUser.id)
          .maybeSingle();

        if (error) {
          console.error("Error perfil:", error.message);
        }

        setProfile(perfil || null);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error("Error sesión:", error.message);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarSesion();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, cargarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}