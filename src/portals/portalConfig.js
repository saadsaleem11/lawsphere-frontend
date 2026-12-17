import {
  LayoutDashboard, Sparkles, Briefcase, Users, FileUp, Library, Bookmark,
  CalendarDays, MessageSquare, FileText, Bell, Settings, FolderOpen, FlaskConical,
  Inbox, Search,  Gavel, ScrollText, History as HistoryIcon,
} from 'lucide-react'

export const portals = {
  lawyer: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'research', label: 'AI Legal Research', short: 'Research', icon: Sparkles, mobile: true },
    { path: 'cases', label: 'My Cases', short: 'Cases', icon: Briefcase, mobile: true },
    { path: 'clients', label: 'Clients', icon: Users, mobile: true },
    { path: 'upload', label: 'Upload Documents', icon: FileUp },
    { path: 'library', label: 'Case Law Library', icon: Library },
    { path: 'hearings', label: 'Hearings & Calendar', icon: CalendarDays },
    { path: 'requests', label: 'Client Requests', icon: Inbox, more: true },
    { path: 'saved', label: 'Saved Judgments', icon: Bookmark, more: true },
    { path: 'messages', label: 'Messages', icon: MessageSquare, more: true },
    { path: 'reports', label: 'Reports', icon: FileText, more: true },
    { path: 'notifications', label: 'Notifications', icon: Bell, more: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, more: true },
  ],
  client: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'cases', label: 'My Cases', short: 'Cases', icon: Briefcase, mobile: true },
    { path: 'lawyers', label: 'Find a Lawyer', short: 'Lawyers', icon: Search, mobile: true },
    { path: 'messages', label: 'Messages', short: 'Messages', icon: MessageSquare, mobile: true },
    { path: 'hearings', label: 'Hearings', icon: CalendarDays, more: true },
    { path: 'documents', label: 'My Documents', icon: FolderOpen, more: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, more: true },
  ],
   judge: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'assigned', label: 'Assigned Cases', short: 'Cases', icon: Briefcase, mobile: true },
    { path: 'calendar', label: 'Court Calendar', short: 'Calendar', icon: CalendarDays, mobile: true },
    { path: 'case-documents', label: 'Case Documents', icon: FolderOpen },
    { path: 'legal-research', label: 'Legal Research', short: 'Research', icon: Search, mobile: true },
    { path: 'ai-assistant', label: 'AI Research Assistant', icon: Sparkles },
    { path: 'orders', label: 'Judgments & Orders', icon: Gavel, more: true },
    { path: 'history', label: 'Case History', icon: HistoryIcon, more: true },
    { path: 'notifications', label: 'Notifications', icon: Bell, more: true },
    { path: 'settings', label: 'Profile & Settings', icon: Settings, more: true },
  ],
  police: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'research', label: 'Legal research', short: 'Research', icon: Sparkles, mobile: true },
    { path: 'reports', label: 'Reports', icon: FileText, mobile: true },
  ],
  forensic: [
    { path: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, mobile: true },
    { path: 'research', label: 'Legal research', short: 'Research', icon: Sparkles, mobile: true },
    { path: 'evidence', label: 'Evidence reports', short: 'Evidence', icon: FlaskConical, mobile: true },
  ],
}