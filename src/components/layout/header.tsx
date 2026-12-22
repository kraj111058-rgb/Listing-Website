"use client";

import { Button } from "@/components/ui/button";
import { PopoverClose } from "@/components/ui/popover";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COMMON_COOKIES } from "@/lib/common-constants";
import { getCookie } from "cookies-next";
import { useEffect, useRef, useState } from "react";
import { AlertModal, Container, PopoverMenu, UserAvatar } from "../common";
import { CategorySortBy, SortOrder, UserRole } from "@/enums";
import { useActiveCategories } from "@/services/category";
import { useCurrentUser, useSignOut } from "@/services/auth";

export default function Header() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  const { data: authData } = useCurrentUser();
  const isAuthenticated = !!authData;
  const userProfile = authData?.profile;
  const displayName = userProfile?.name || authData?.email?.split("@")[0] || "User";
  const avatarUrl = userProfile?.avatar_url || undefined;
  const userRole = userProfile?.role === UserRole.ADMIN ? "Administrator" : "Business Owner";

  const { mutate: signOut, isPending: isSigningOut } = useSignOut();
  const hasTriggeredRecoverySignOut = useRef(false);

  useEffect(() => {
    if (hasTriggeredRecoverySignOut.current) return;
    const hasPendingRecovery = Boolean(
      getCookie(COMMON_COOKIES.IS_PASSWORD_RECOVERY_PENDING)
    );

    if (hasPendingRecovery) {
      hasTriggeredRecoverySignOut.current = true;
      signOut({ scope: "local", silent: true });
    }
  }, [signOut]);

  const handleSignOut = () => {
    signOut(undefined, {
      onSuccess: () => {
        setIsSignOutModalOpen(false);
        router.push("/");
        router.refresh();
      },
    });
  };

  const { data: activeCategories = [] } = useActiveCategories({
    sortBy: CategorySortBy.CREATED_AT,
    sortOrder: SortOrder.DESC,
  });
  const previewCategories = activeCategories.slice(0, 5);

  return (
    <>
      {/* Top Notification Announcement Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white text-xs sm:text-sm py-2.5 px-4 border-b border-indigo-900/40">
        <Container>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-bold text-xs border border-indigo-400/40">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> Free
              </span>
              <span className="text-slate-200 font-medium text-xs sm:text-sm">
                India&apos;s #1 Free Business Listing Directory
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-5 shrink-0 text-slate-200 text-xs sm:text-sm">
              <Link href="/dashboard/create-listing" className="hover:text-white font-semibold transition-colors flex items-center gap-1.5 text-indigo-300">
                List for Free <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-slate-600">|</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4.25 h-4.25" /> Verified Business Directory
              </span>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.06)]">
        <Container>
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Brand Logo: OneListy */}
            <Link href="/" className="flex items-center gap-1.75 shrink-0 group">
              <Image
                src="/images/brand-logo-header.svg"
                alt="OneListy"
                width={54}
                height={54}
                className="w-13.5 h-13.5 object-contain mix-blend-multiply"
                priority
              />
              <div className="hidden sm:flex flex-col">
                <div className="flex items-center gap-0.5">
                  <span className="text-2xl font-black tracking-tight text-slate-900">
                    One
                  </span>
                  <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-fuchsia-600">
                    Listy
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-400 tracking-wide">
                  India&apos;s Premier Directory
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-8 text-base font-bold text-slate-700">
              <Link
                href="/listings"
                className="hover:text-indigo-600 transition-colors py-2"
              >
                Listings
              </Link>

              {/* Categories Dropdown */}
              <div
                className="relative py-2"
                onMouseEnter={() => setCategoriesOpen(true)}
                onMouseLeave={() => setCategoriesOpen(false)}
              >
                <button
                  className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors focus:outline-none cursor-pointer"
                  aria-expanded={categoriesOpen}
                >
                  <span>Categories</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${categoriesOpen ? "rotate-180 text-indigo-600" : ""}`} />
                </button>

                {categoriesOpen && (
                  <div className="absolute left-0 top-full pt-2 w-80 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="bg-white rounded-xl shadow-2xl border border-slate-100 p-3 space-y-1.5">
                      <Link
                        href="/categories"
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center gap-3.5 px-4 py-3 rounded-xl hover:bg-indigo-50/80 text-slate-800 hover:text-indigo-600 transition-all font-bold text-sm group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Layers className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-base">All Categories</div>
                          <div className="text-xs text-slate-500 font-normal">
                            Explore {activeCategories.length > 0 ? `${activeCategories.length}+` : "all"} business categories
                          </div>
                        </div>
                      </Link>
                      {previewCategories.map((cat) => (
                        <Link
                          key={cat.id || cat.slug}
                          href={`/listings?category=${cat.slug}`}
                          onClick={() => setCategoriesOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-indigo-600 transition-all text-sm font-semibold"
                        >
                          <span className="truncate">{cat.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/featured"
                className="hover:text-indigo-600 transition-colors py-2 flex items-center gap-1"
              >
                <span>Featured</span>
              </Link>

              <Link
                href="/blog"
                className="hover:text-indigo-600 transition-colors py-2"
              >
                Blog
              </Link>
            </nav>

            {/* Right Side: Action Buttons + Mobile Menu Button */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Action Buttons */}
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Button
                  onClick={() => router.push("/dashboard/create-listing")}
                  className="hidden md:inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700 text-white px-5 py-2.5 rounded-[10px] text-sm font-bold tracking-wide shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 transition-all active:scale-95 cursor-pointer h-auto border-0"
                >
                  <Plus className="w-4 h-4 stroke-3" />
                  <span>Add Listing</span>
                </Button>

                {isAuthenticated ? (
                  <PopoverMenu
                    align="end"
                    side="bottom"
                    sideOffset={6}
                    contentClass="w-60 p-0 rounded-xl shadow-xl border border-slate-200 bg-white overflow-hidden z-50 select-none"
                    trigger={
                      <Button
                        size="icon"
                        className="rounded-[10px]! cursor-pointer! border-none! select-none focus:outline-hidden transition-opacity hover:opacity-90 shrink-0 bg-transparent hover:bg-transparent shadow-none"
                      >
                        <UserAvatar
                          name={displayName}
                          src={avatarUrl}
                          className="size-10! rounded-[10px]! shadow-xs border border-indigo-100"
                          fallbackClassName="text-sm rounded-[10px]! font-bold bg-primary text-primary-foreground"
                        />
                      </Button>
                    }
                  >
                    <div>
                      {/* User Header */}
                      <div className="p-3 bg-slate-50 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            name={displayName}
                            src={avatarUrl}
                            className="size-10! rounded-[10px]! shadow-xs border border-indigo-100"
                            fallbackClassName="text-sm rounded-[10px]! font-bold bg-primary text-primary-foreground"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate">{displayName}</h4>
                            <p className="text-xs text-indigo-600 font-semibold truncate">
                              {userRole}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Navigation Items */}
                      <div className="p-1.5 space-y-0.5">
                        {/* 1st: Dashboard */}
                        <PopoverClose asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.push("/dashboard")}
                            className="w-full justify-start gap-2.5 h-9 px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer rounded-lg transition-colors"
                          >
                            <LayoutDashboard className="size-4.5 text-slate-400" />
                            <span>Dashboard</span>
                          </Button>
                        </PopoverClose>

                        {/* 2nd: Profile */}
                        <PopoverClose asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.push("/dashboard/profile")}
                            className="w-full justify-start gap-2.5 h-9 px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer rounded-lg transition-colors"
                          >
                            <User className="size-4.5 text-slate-400" />
                            <span>Profile</span>
                          </Button>
                        </PopoverClose>

                        {/* 3rd: My Listings */}
                        <PopoverClose asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.push("/dashboard/my-listings")}
                            className="w-full justify-start gap-2.5 h-9 px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer rounded-lg transition-colors"
                          >
                            <Building2 className="size-4.5 text-slate-400" />
                            <span>My Listings</span>
                          </Button>
                        </PopoverClose>
                      </div>

                      <div className="p-1.5 border-t border-slate-100 bg-slate-50/50">
                        <PopoverClose asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setIsSignOutModalOpen(true)}
                            className="w-full justify-start gap-2.5 h-9 px-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer rounded-lg transition-colors"
                          >
                            <LogOut className="size-4.5 text-rose-500" />
                            <span>Sign Out</span>
                          </Button>
                        </PopoverClose>
                      </div>
                    </div>
                  </PopoverMenu>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => router.push("/login")}
                      className="hidden md:inline-flex px-3.5 py-2 text-base font-bold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors cursor-pointer rounded-[10px] h-auto"
                    >
                      <span>Login</span>
                    </Button>

                    <Button
                      onClick={() => router.push("/register")}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm rounded-[10px] shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer h-auto border-0"
                    >
                      <span>Register</span>
                    </Button>
                  </>
                )}
              </div>

              {/* Mobile Menu Button */}
              <div className="flex lg:hidden items-center">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2.5 rounded-[10px] text-slate-700 hover:bg-slate-100 focus:outline-none cursor-pointer"
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
                </button>
              </div>
            </div>
          </div>
        </Container>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white shadow-xl animate-in slide-in-from-top-4 duration-200">
            <Container className="py-4 sm:py-5 space-y-4">
              <nav className="flex flex-col space-y-1 text-sm sm:text-base font-semibold text-slate-800">
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-[10px] hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  About Us
                </Link>
                <Link
                  href="/listings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-[10px] hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  Browse Listings
                </Link>
                <Link
                  href="/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-[10px] hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  Categories
                </Link>
                <Link
                  href="/featured"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-[10px] hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  Featured Listings
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 rounded-[10px] hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  Blog &amp; Guides
                </Link>
              </nav>

              <div className="pt-3.5 border-t border-slate-100 flex flex-col gap-2.5">
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    router.push("/dashboard/create-listing");
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-fuchsia-600 text-white py-2.5 rounded-[10px] font-bold text-sm shadow-md shadow-indigo-500/25 h-auto cursor-pointer border-0"
                >
                  <Plus className="w-4 h-4 stroke-3" />
                  <span>Add Free Listing</span>
                </Button>
                {isAuthenticated ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <UserAvatar
                        name={displayName}
                        src={avatarUrl}
                        className="size-10 rounded-[10px]"
                        fallbackClassName="text-sm font-bold bg-primary text-primary-foreground"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                        <p className="text-xs text-indigo-600 font-semibold truncate">{userRole}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          router.push("/dashboard");
                        }}
                        className="w-full flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground py-2.25 rounded-[10px] font-bold text-sm shadow-sm h-auto cursor-pointer"
                      >
                        <LayoutDashboard className="size-4 stroke-2.5" />
                        <span>Dashboard</span>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setIsSignOutModalOpen(true);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 py-2.25 rounded-[10px] font-bold text-sm h-auto cursor-pointer"
                      >
                        <LogOut className="size-4 stroke-2.5" />
                        <span>Sign Out</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/login");
                      }}
                      className="w-full flex items-center justify-center py-2.5 rounded-[10px] border border-slate-200 text-slate-700 hover:text-indigo-600 font-bold hover:bg-slate-50 text-sm h-auto cursor-pointer"
                    >
                      Login
                    </Button>
                    <Button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/register");
                      }}
                      className="w-full flex items-center justify-center py-2.5 rounded-[10px] bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-sm h-auto cursor-pointer border-0"
                    >
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </Container>
          </div>
        )}
      </header>

      {/* Sign Out Confirmation Modal */}
      <AlertModal
        open={isSignOutModalOpen}
        onOpenChange={setIsSignOutModalOpen}
        isLoading={isSigningOut}
        title="Sign Out"
        description="Are you sure you want to sign out of your account?"
        confirmLabel={isSigningOut ? "Signing Out..." : "Sign Out"}
        cancelLabel="Cancel"
        confirmVariant="destructive"
        onConfirm={handleSignOut}
      />
    </>
  );
}
