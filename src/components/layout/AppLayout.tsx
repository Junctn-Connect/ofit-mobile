import { Link } from "react-router-dom";
import { usePathname, useSearchParams } from "../../hooks/useRouter";
import { Home, Utensils, Dumbbell, User, CreditCard, Camera, Bell, Bookmark, Settings, Edit, ImageIcon, Lock, LogOut, Pencil, Share2, UserPlus, Users } from "lucide-react";
import { FoodLoggerModal } from "@/components/nutrition/FoodLoggerModal";
import { ReactNode } from "react";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator } from "@/components/ui/context-menu";
import { useAuth } from "../../hooks/useAuth";
import { useRouter } from "../../hooks/useRouter";
import { useToast } from "@/hooks/use-toast";

interface AppLayoutProps {
  children: ReactNode;
  activePage?: "dashboard" | "nutrition" | "workout" | "pricing" | "profile";
  showFooter?: boolean;
}

export function AppLayout({ children, activePage: propActivePage, showFooter = true }: AppLayoutProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  // Determine active page from URL if not provided
  const getActivePage = (): "dashboard" | "nutrition" | "workout" | "pricing" | "profile" | undefined => {
    if (propActivePage) return propActivePage;
    if (!pathname) return undefined;

    if (pathname.startsWith('/nutrition')) return 'nutrition';
    if (pathname.startsWith('/dashboard')) return 'dashboard';
    if (pathname.startsWith('/workout')) return 'workout';
    if (pathname.startsWith('/pricing')) return 'pricing';
    if (pathname.startsWith('/profile')) return 'profile';
    return undefined;
  };

  const activePage = getActivePage();

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return "U";
    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email || "";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0]?.toUpperCase() || "U";
  };

  const handleLogout = async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    await supabase.auth.signOut();
    router.push("/auth");
  };
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 pb-24">
        {children}
      </div>

      {showFooter && (
        <footer className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-around px-4">
            <Link
              to="/dashboard"
              className={`flex flex-col items-center gap-1 transition-colors ${
                activePage === "dashboard"
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-xs">Dashboard</span>
            </Link>
            <Link
              to="/nutrition"
              className={`flex flex-col items-center gap-1 transition-colors ${
                activePage === "nutrition"
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Utensils className="w-5 h-5" />
              <span className="text-xs">Nutrition</span>
            </Link>
            <FoodLoggerModal />
            <Link
              to="/workout"
              className={`flex flex-col items-center gap-1 transition-colors ${
                activePage === "workout"
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Dumbbell className="w-5 h-5" />
              <span className="text-xs">Workout</span>
            </Link>
            
            {/* 
            // UNCOMMENT THIS LATER
            <Link
              to="/pricing"
              className={`flex flex-col items-center gap-1 transition-colors ${
                activePage === "pricing"
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span className="text-xs">Pricing</span>
            </Link> */}
            <ContextMenu
              trigger={
                <Link
                  to="/profile"
                  className={`flex flex-col items-center gap-1 transition-colors ${
                    activePage === "profile"
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="text-xs">Profile</span>
                </Link>
              }
              align="right"
            >
              <div className="flex items-center gap-2 px-2 py-3 border-b border-border mb-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-medium">
                  {getUserInitials()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">
                    {user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "User"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </div>
                </div>
              </div>
              <ContextMenuItem onClick={() => router.push("/profile")}>
                <User className="mr-2 h-4 w-4" />
                View Profile
              </ContextMenuItem>
              <ContextMenuItem onClick={() => router.push("/profile?dialog=editProfile")}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
              </ContextMenuItem>
              <ContextMenuItem onClick={() => router.push("/profile?dialog=avatar")}>
                <ImageIcon className="mr-2 h-4 w-4" />
                Change Avatar
              </ContextMenuItem>
              <ContextMenuItem onClick={() => router.push("/profile?dialog=bio")}>
                <Pencil className="mr-2 h-4 w-4" />
                Update Bio
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={() => {
                router.push("/profile");
                toast({
                  title: "Bookmarks",
                  description: "Bookmarks feature coming soon!",
                });
              }}>
                <Bookmark className="mr-2 h-4 w-4" />
                View Bookmarks
              </ContextMenuItem>
              <ContextMenuItem onClick={() => {
                router.push("/profile");
                toast({
                  title: "Shared Bookmarks",
                  description: "Shared bookmarks feature coming soon!",
                });
              }}>
                <Share2 className="mr-2 h-4 w-4" />
                View Shared Bookmarks
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={() => {
                router.push("/profile");
                toast({
                  title: "Followers",
                  description: "Social features coming soon!",
                });
              }}>
                <UserPlus className="mr-2 h-4 w-4" />
                Manage Followers
              </ContextMenuItem>
              <ContextMenuItem onClick={() => {
                router.push("/profile");
                toast({
                  title: "Following",
                  description: "Social features coming soon!",
                });
              }}>
                <Users className="mr-2 h-4 w-4" />
                Manage Following
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={() => router.push("/profile?dialog=accountSettings")}>
                <Settings className="mr-2 h-4 w-4" />
                Account Settings
              </ContextMenuItem>
              <ContextMenuItem onClick={() => router.push("/profile?dialog=privacySettings")}>
                <Lock className="mr-2 h-4 w-4" />
                Privacy Settings
              </ContextMenuItem>
              <ContextMenuItem onClick={() => router.push("/profile?dialog=notificationSettings")}>
                <Bell className="mr-2 h-4 w-4" />
                Notification Settings
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </ContextMenuItem>
            </ContextMenu>
          </div>
        </footer>
      )}
    </div>
  );
}

