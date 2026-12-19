import {
  LayoutDashboard, Sparkles, Briefcase, Users, Library, CalendarDays, MessageSquare, FileText,
  Bell, Settings, FolderOpen, Inbox, Search, Gavel, ScrollText, History as HistoryIcon,
  ClipboardList, Microscope, ArrowLeftRight, BadgeCheck, KeyRound, Cpu, BarChart3, Megaphone, FileCheck,
} from 'lucide-react'

// Each page appears in exactly one place.
// group:  the sidebar heading it sits under (none = top of the sidebar)
// mobile: shown in the phone's bottom bar (the rest are in the phone's Menu)
// hidden: reachable only from the bell (Notifications) or the profile menu (Settings), never in the sidebar
export const portals = {
  lawyer: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'requests', label: 'Client Requests', short: 'Requests', icon: Inbox, group: 'Work' },
    { path: 'clients', label: 'Clients', icon: Users, group: 'Work' },
    { path: 'cases', label: 'My Cases', short: 'Cases', icon: Briefcase, group: 'Work', mobile: true },
    { path: 'hearings', label: 'Hearings', icon: CalendarDays, group: 'Work', mobile: true },
    { path: 'research', label: 'AI Legal Research', short: 'Research', icon: Sparkles, group: 'Research', mobile: true },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, hidden: true },
  ],
  client: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'cases', label: 'Case Progress', short: 'My case', icon: Briefcase, group: 'My case', mobile: true },
    { path: 'lawyers', label: 'Find a Lawyer', short: 'Lawyers', icon: Search, group: 'My case', mobile: true },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, hidden: true },
  ],
  judge: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'assigned', label: 'My Cases', short: 'Cases', icon: Briefcase, group: 'Court', mobile: true },
    { path: 'calendar', label: 'Hearings & Cause List', short: 'Hearings', icon: CalendarDays, group: 'Court', mobile: true },
    { path: 'orders', label: 'Orders & Judgments', short: 'Orders', icon: Gavel, group: 'Court', mobile: true },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, hidden: true },
  ],
  police: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'cases', label: 'Assigned Cases', short: 'Cases', icon: Briefcase, group: 'Work', mobile: true },
    { path: 'statements', label: 'Witness Statements', short: 'Statements', icon: ClipboardList, group: 'Work', mobile: true },
    { path: 'reports', label: 'Investigation Reports', short: 'Reports', icon: FileText, group: 'Work', mobile: true },
    { path: 'history', label: 'Submission History', icon: HistoryIcon, group: 'Records' },
    { path: 'clarifications', label: 'Clarification Requests', icon: MessageSquare, group: 'Records' },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, hidden: true },
  ],
  forensic: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'requests', label: 'Assigned Requests', short: 'Requests', icon: Inbox, group: 'Work', mobile: true },
    { path: 'custody', label: 'Evidence & Custody', short: 'Custody', icon: ArrowLeftRight, group: 'Work', mobile: true },
    { path: 'findings', label: 'Findings', icon: Microscope, group: 'Work' },
    { path: 'reports', label: 'Forensic Reports', short: 'Reports', icon: FileText, group: 'Work', mobile: true },
    { path: 'history', label: 'Submission History', icon: HistoryIcon, group: 'Records' },
    { path: 'clarifications', label: 'Clarification Requests', icon: MessageSquare, group: 'Records' },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, hidden: true },
  ],
  admin: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'filing', label: 'Filing Queue', short: 'Filing', icon: FileCheck, group: 'Court registry', mobile: true },
    { path: 'case-linking', label: 'Case Linking', icon: Briefcase, group: 'Court registry' },
    { path: 'users', label: 'User Management', short: 'Users', icon: Users, group: 'People', mobile: true },
    { path: 'verification', label: 'Verification', short: 'Verify', icon: BadgeCheck, group: 'People', mobile: true },
    { path: 'roles', label: 'Roles & Permissions', icon: KeyRound, group: 'People' },
    { path: 'case-database', label: 'Case Law Database', icon: Library, group: 'Content' },
    { path: 'ai-dataset', label: 'AI & Dataset', icon: Cpu, group: 'Content' },
    { path: 'documents', label: 'Documents', icon: FolderOpen, group: 'Content' },
    { path: 'announcements', label: 'Announcements', icon: Megaphone, group: 'Content' },
    { path: 'audit', label: 'Audit Logs', icon: ScrollText, group: 'Monitoring' },
    { path: 'analytics', label: 'Reports & Analytics', icon: BarChart3, group: 'Monitoring' },
    { path: 'notifications', label: 'Notifications', icon: Bell, hidden: true },
    { path: 'settings', label: 'System Settings', icon: Settings, hidden: true },
  ],
}
