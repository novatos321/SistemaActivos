import { supabase } from "./supabase";

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export async function getUserProfile(id_usuario) {
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id_usuario", id_usuario)
    .single();

  if (error) {
    throw error;
  }

  return data;
}