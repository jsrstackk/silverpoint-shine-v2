import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface CustomerProfile {
  id: string;
  user_id?: string;
  full_name: string;
  email: string;
  phone?: string;
  reward_points: number;
  is_active: boolean;
  avatar_url?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  profile: CustomerProfile | null;
  loading: boolean;
  role?: string;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  mockAdminLogin: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [role, setRole] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setProfile(data as CustomerProfile);
        setRole((data as CustomerProfile).role);
      } else {
        // Try query by user_id if id doesn't match yet
        const { data: dataByUserId, error: errByUserId } = await supabase
          .from("customers")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle();
        
        if (errByUserId) throw errByUserId;
        if (dataByUserId) {
          setProfile(dataByUserId as CustomerProfile);
          setRole((dataByUserId as CustomerProfile).role);
        } else {
          setProfile(null);
          setRole(undefined);
        }
      }
    } catch (err) {
      console.error("Error fetching customer profile:", err);
      setProfile(null);
      setRole(undefined);
    }
  };

  useEffect(() => {
    if (localStorage.getItem("mock_admin") === "true") {
      setUser({ id: "mock-admin-id", email: "admin@silverpoint.in" } as User);
      setProfile({
        id: "mock-admin-id",
        full_name: "Mock Admin",
        email: "admin@silverpoint.in",
        role: "admin",
        is_active: true,
        reward_points: 0
      });
      setRole("admin");
      setLoading(false);
      return;
    }

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (localStorage.getItem("mock_admin") === "true") return;
      
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id).then(() => setLoading(false));
      } else {
        setProfile(null);
        setRole(undefined);
        setLoading(false);
      }
    });

    // 2. Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (localStorage.getItem("mock_admin") === "true") return;

        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          setLoading(true);
          await fetchProfile(currentUser.id);
          setLoading(false);
        } else {
          setProfile(null);
          setRole(undefined);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    setLoading(true);
    localStorage.removeItem("mock_admin");
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setRole(undefined);
    setLoading(false);
  };

  // Determine admin privileges based on role
  const isAdmin = role === "admin";

  const mockAdminLogin = () => {
    localStorage.setItem("mock_admin", "true");
    setLoading(true);
    setUser({ id: "mock-admin-id", email: "admin@silverpoint.in" } as User);
    setProfile({
      id: "mock-admin-id",
      full_name: "Mock Admin",
      email: "admin@silverpoint.in",
      role: "admin",
      is_active: true,
      reward_points: 0
    });
    setRole("admin");
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, role, isAdmin, signOut, mockAdminLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
