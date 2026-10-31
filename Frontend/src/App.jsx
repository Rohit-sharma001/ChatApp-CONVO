import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "@clerk/react";
import { Toaster } from "react-hot-toast";

import { WallpaperProvider } from "./context/WallpaperContext";
import { ThemeProvider } from "./context/ThemeContext";
import PageLoader from "./components/PageLoader";
import { useAuthStore } from "./store/useAuthStore";

const ChatPage = lazy(() => import("./pages/ChatPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));

function App() {
  const { isSignedIn, isLoaded } = useAuth();

  const clearAuth = useAuthStore((state) => state.clearAuth);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn) checkAuth();
    else clearAuth();
  }, [checkAuth, clearAuth, isLoaded, isSignedIn]);

  const isBooting = !isLoaded || (isSignedIn && isCheckingAuth);

  return (
    <ThemeProvider>
      <WallpaperProvider>
        <div className="h-dvh w-full overflow-hidden">
          {isBooting ? (
            <PageLoader />
          ) : (
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route
                  path="/"
                  element={isSignedIn ? <ChatPage /> : <Navigate to="/auth" replace />}
                />
                <Route
                  path="/auth"
                  element={!isSignedIn ? <AuthPage /> : <Navigate to="/" replace />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          )}
        </div>

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: "var(--color-panel, #121933)",
              color: "#e6e9f5",
              border: "1px solid var(--color-line, #232c4d)",
              borderRadius: "14px",
              padding: "10px 14px",
              fontSize: "14px",
              boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
            },
            success: { iconTheme: { primary: "#22c55e", secondary: "#121933" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "#121933" } },
          }}
        />
      </WallpaperProvider>
    </ThemeProvider>
  );
}

export default App;
