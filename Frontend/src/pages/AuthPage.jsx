import { AuthActionPanel } from "../components/auth/AuthActionPanel";
import AuthHeader from "../components/auth/AuthHeader";
import { AuthHeroPanel } from "../components/auth/AuthHeroPanel";
import { useWallpaper } from "../context/wallpaper";

function AuthPage() {
  const { frameStyle } = useWallpaper();

  return (
    <div className="box-border flex h-full flex-col overflow-y-auto p-3 sm:p-5 md:p-8" style={frameStyle}>
      <div className="mx-auto flex w-full max-w-368 grow shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground sm:rounded-3x">
        <AuthHeader />

        <main className="relative flex grow shrink-0 flex-col overflow-hidden md:flex-row">
          <AuthHeroPanel />
          <AuthActionPanel />
        </main>
      </div>
    </div>
  );
}
export default AuthPage;
