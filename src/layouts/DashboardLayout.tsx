import { Outlet, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  FileText,
  Send,
  Plus,
  Trash2,
  Shield
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { getCurrentUser, logoutUser } from "../lib/auth";
import { getNotifications, NotificationRecord, createNotification, deleteNotification } from "../lib/api";
import { motion, AnimatePresence } from "motion/react";

interface DashboardLayoutProps {
  role: "admin" | "teacher" | "student";
}

export default function DashboardLayout({ role }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const notifRef = useRef<HTMLDivElement>(null);

  const [showSendModal, setShowSendModal] = useState(false);
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationRole, setNotificationRole] = useState("student");
  const [isSending, setIsSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      getNotifications(user.role).then(setNotifications);
    }
  }, [user, showSendModal]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user || user.role !== role) {
    return <Navigate to="/login" replace />;
  }

  // Define navigation based on role to simulate the PHP ERP structure
  const getNavItems = () => {
    switch (role) {
      case "admin":
        return [
          { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
          { name: "Students", href: "/dashboard/admin/students", icon: Users },
          { name: "Teachers", href: "/dashboard/admin/teachers", icon: GraduationCap },
          { name: "Classes & Subjects", href: "/dashboard/admin/classes", icon: BookOpen },
          { name: "Timetable", href: "/dashboard/admin/timetable", icon: Calendar },
          { name: "Reports", href: "/dashboard/admin/reports", icon: FileText },
          { name: "Settings", href: "/dashboard/admin/settings", icon: Settings },
          { name: "Owner", href: "https://nfg-info.vercel.app/", icon: Shield, external: true },
        ];
      case "teacher":
        return [
          { name: "Dashboard", href: "/dashboard/teacher", icon: LayoutDashboard },
          { name: "Students", href: "/dashboard/teacher/students", icon: Users },
          { name: "Classes & Attendance", href: "/dashboard/teacher/classes", icon: Users },
          { name: "Assignments", href: "/dashboard/teacher/assignments", icon: BookOpen },
          { name: "Timetable", href: "/dashboard/teacher/timetable", icon: Calendar },
          { name: "Owner", href: "https://nfg-info.vercel.app/", icon: Shield, external: true },
        ];
      case "student":
        return [
          { name: "Dashboard", href: "/dashboard/student", icon: LayoutDashboard },
          { name: "My Grades", href: "/dashboard/student/grades", icon: FileText },
          { name: "Homework", href: "/dashboard/student/homework", icon: BookOpen },
          { name: "Timetable", href: "/dashboard/student/timetable", icon: Calendar },
          { name: "Owner", href: "https://nfg-info.vercel.app/", icon: Shield, external: true },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const handleLogout = () => {
    logoutUser();
    navigate("/");
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotification(id);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationTitle || !notificationMessage) return;
    
    setIsSending(true);
    try {
      await createNotification({
        title: notificationTitle,
        message: notificationMessage,
        targetRole: notificationRole,
        createdBy: user?.name || 'Admin'
      });
      setSuccessMsg("Notification sent successfully!");
      setNotificationTitle("");
      setNotificationMessage("");
      setTimeout(() => {
        setSuccessMsg("");
        setShowSendModal(false);
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 shadow-xl",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-20 items-center justify-between px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">EduCore ERP</span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="px-4 py-6">
          <div className="mb-6 px-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {role} Menu
            </p>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              const linkClasses = cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              );

              if (item.external) {
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClasses}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-400")} />
                    {item.name}
                  </a>
                );
              }

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={linkClasses}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-400")} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 w-full border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="h-5 w-5 text-slate-400" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-20 items-center justify-between border-b bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="mr-4 text-slate-500 hover:text-slate-700 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="hidden sm:flex items-center rounded-lg border bg-slate-50 px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
              <Search className="h-4 w-4 text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="bg-transparent border-none outline-none text-sm w-64 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://nfg-info.vercel.app/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-600 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border border-purple-200"
            >
              <Shield className="h-4 w-4" /> Owner
            </a>
            {role === 'admin' && (
              <button 
                onClick={() => setShowSendModal(true)}
                className="hidden md:flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border border-blue-200"
              >
                <Plus className="h-4 w-4" /> Send Notification
              </button>
            )}

            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 z-50 overflow-hidden"
                  >
                    <div className="p-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                      <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">{notifications.length}</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-slate-500 text-sm">No new notifications</div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors relative group">
                            <h4 className="text-sm font-semibold text-slate-900 mb-1 pr-6">{n.title}</h4>
                            <p className="text-sm text-slate-600 line-clamp-2 pr-6">{n.message}</p>
                            <span className="text-xs text-slate-400 mt-2 block">
                              {new Date(n.createdAt).toLocaleDateString()} • By {n.createdBy}
                            </span>
                            {role === 'admin' && (
                              <button
                                onClick={() => handleDeleteNotification(n.id)}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                                title="Delete Notification"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="h-8 w-px bg-slate-200 mx-1"></div>
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right">
                <p className="text-sm font-semibold text-slate-900 leading-none">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-slate-500 mt-1 capitalize">{user?.role || role}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200 uppercase">
                {user?.name?.substring(0, 2) || 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-auto bg-slate-50/50 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Send Notification Modal */}
      <AnimatePresence>
        {showSendModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
                  <Send className="h-5 w-5 text-blue-600" />
                  Send Notification
                </h3>
                <button
                  onClick={() => setShowSendModal(false)}
                  className="p-1.5 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <form onSubmit={handleSendNotification} className="p-6 space-y-5">
                {successMsg && (
                  <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                    {successMsg}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Target Audience</label>
                  <select
                    value={notificationRole}
                    onChange={(e) => setNotificationRole(e.target.value)}
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                  >
                    <option value="student">Students</option>
                    <option value="teacher">Teachers</option>
                    <option value="all">Everyone</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                  <input
                    type="text"
                    value={notificationTitle}
                    onChange={(e) => setNotificationTitle(e.target.value)}
                    placeholder="e.g. Important Announcement"
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
                  <textarea
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                    placeholder="Type your message here..."
                    required
                    rows={4}
                    className="w-full rounded-lg border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-sm resize-none"
                  ></textarea>
                </div>
                <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowSendModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSending}
                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {isSending ? 'Sending...' : <><Send className="h-4 w-4" /> Send</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
