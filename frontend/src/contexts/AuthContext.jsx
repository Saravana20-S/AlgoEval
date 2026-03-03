


import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../api/firebase";
import { 
  onAuthStateChanged, 
  signOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "firebase/auth";
import { Loader2 } from "lucide-react";
import axios from "axios";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        try {
          const token = await currentUser.getIdToken();
          localStorage.setItem("fb-token", token);

          const response = await axios.get('http://localhost:8000/api/v1/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });

          
          setUser({
            ...currentUser,
            role: response.data.role, 
            db_id: response.data.id,
            name: response.data.name || currentUser.displayName
          });
        } catch (error) {
          console.error("Identity Sync Failed:", error);
      
          setUser(currentUser); 
        }
      } else {
        localStorage.removeItem("fb-token");
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signup = async (email, password) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    loading,
    signup,
    login,
    logout: () => {
        signOut(auth);
        setUser(null);
    },
    isAuthenticated: !!user
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-slate-900 mb-4" size={40} />
        <span className="text-[10px] font-black tracking-[0.4em] text-slate-400 uppercase">
          Verifying Identity Protocols...
        </span>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;


