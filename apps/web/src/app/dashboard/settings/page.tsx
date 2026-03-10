"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Settings,
  User,
  Building2,
  Globe,
  Lock,
  Bell,
  Palette,
  Shield,
  Key,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

type SettingsTab = "profile" | "security" | "notifications" | "organization";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [language, setLanguage] = useState(user?.preferred_language || "en");

  const updateMutation = useMutation({
    mutationFn: () =>
      authApi.updateProfile({ name, preferred_language: language }),
    onSuccess: (res) => {
      setUser(res.data);
      toast.success("Profile updated");
    },
    onError: () => toast.error("Update failed"),
  });

  const tabs = [
    { key: "profile" as const, label: "Profile", icon: User },
    { key: "organization" as const, label: "Organization", icon: Building2 },
    { key: "security" as const, label: "Security", icon: Lock },
    { key: "notifications" as const, label: "Notifications", icon: Bell },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings size={24} className="text-brand-600" />
          Settings
        </h1>
        <p className="text-slate-500 mt-1">
          Manage your account, organization, and preferences.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all w-full text-left ${
                    isActive
                      ? "bg-brand-50 text-brand-700 shadow-sm"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {activeTab === "profile" && (
            <>
              {/* Profile Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <User size={16} className="text-brand-600" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal details and preferences.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* Avatar */}
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white text-xl font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {user?.name || "User"}
                      </p>
                      <p className="text-xs text-slate-500">{user?.email}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2 text-xs"
                      >
                        Change Avatar
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Full Name
                      </label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Email Address
                      </label>
                      <Input
                        value={user?.email || ""}
                        disabled
                        className="bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Role
                      </label>
                      <Input
                        value={user?.role || ""}
                        disabled
                        className="bg-slate-50 capitalize"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Preferred Language
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
                      >
                        <option value="en">English</option>
                        <option value="hi">हिंदी (Hindi)</option>
                        <option value="mr">मराठी (Marathi)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                        <option value="te">తెలుగు (Telugu)</option>
                        <option value="bn">বাংলা (Bengali)</option>
                        <option value="gu">ગુજરાતી (Gujarati)</option>
                        <option value="kn">ಕನ್ನಡ (Kannada)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      onClick={() => updateMutation.mutate()}
                      disabled={updateMutation.isPending}
                    >
                      {updateMutation.isPending && (
                        <Spinner size={14} className="mr-2" />
                      )}
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "organization" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Building2 size={16} className="text-brand-600" />
                    Organization Details
                  </CardTitle>
                  <CardDescription>
                    Manage your organization settings and data residency.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Organization Name
                      </label>
                      <Input
                        value={user?.organization_name || ""}
                        disabled
                        className="bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Data Residency
                      </label>
                      <div className="flex items-center gap-2 h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600">
                        <Globe size={14} className="text-green-500" />
                        India (DPDPA Compliant)
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 flex-shrink-0">
                        <Shield size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-blue-900">
                          DPDPA 2023 Compliance
                        </p>
                        <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                          All data is stored within India. Your organization has
                          consented to data processing under the Digital Personal
                          Data Protection Act, 2023. Data fiduciary obligations
                          are enforced.
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Badge variant="outline" className="text-[10px] bg-white">
                            <Check size={10} className="mr-1 text-green-500" />
                            Data Localization
                          </Badge>
                          <Badge variant="outline" className="text-[10px] bg-white">
                            <Check size={10} className="mr-1 text-green-500" />
                            Consent Management
                          </Badge>
                          <Badge variant="outline" className="text-[10px] bg-white">
                            <Check size={10} className="mr-1 text-green-500" />
                            Right to Erasure
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-base text-red-700 flex items-center gap-2">
                    <AlertTriangle size={16} />
                    Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg border border-red-100 p-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        Delete Organization
                      </p>
                      <p className="text-xs text-slate-500">
                        Permanently delete all data including contracts, analyses,
                        and team members.
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "security" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Key size={16} className="text-brand-600" />
                    Change Password
                  </CardTitle>
                  <CardDescription>
                    Update your password to keep your account secure.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                      Current Password
                    </label>
                    <Input type="password" placeholder="Enter current password" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        New Password
                      </label>
                      <Input type="password" placeholder="Enter new password" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                        Confirm Password
                      </label>
                      <Input
                        type="password"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button variant="outline">Update Password</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Smartphone size={16} className="text-brand-600" />
                    Two-Factor Authentication
                  </CardTitle>
                  <CardDescription>
                    Add an extra layer of security to your account.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                        <AlertTriangle
                          size={18}
                          className="text-amber-600"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          2FA is not enabled
                        </p>
                        <p className="text-xs text-slate-500">
                          Use an authenticator app for added security
                        </p>
                      </div>
                    </div>
                    <Button size="sm">Enable 2FA</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Key size={16} className="text-brand-600" />
                    API Keys
                  </CardTitle>
                  <CardDescription>
                    Manage API keys for programmatic access.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Key size={20} className="text-slate-400" />
                    </div>
                    <p className="text-sm text-slate-500 mb-3">
                      No API keys generated yet
                    </p>
                    <Button variant="outline" size="sm">
                      Generate API Key
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell size={16} className="text-brand-600" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Choose how you want to be notified.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: "Contract Analysis Complete",
                      desc: "Get notified when AI finishes analyzing a contract",
                      enabled: true,
                    },
                    {
                      title: "Compliance Alerts",
                      desc: "Receive alerts for compliance issues or regulation updates",
                      enabled: true,
                    },
                    {
                      title: "Team Activity",
                      desc: "Notifications when team members upload or modify contracts",
                      enabled: false,
                    },
                    {
                      title: "Billing & Usage",
                      desc: "Usage limit warnings and billing notifications",
                      enabled: true,
                    },
                    {
                      title: "Product Updates",
                      desc: "New features, improvements, and platform news",
                      enabled: false,
                    },
                  ].map((pref) => (
                    <div
                      key={pref.title}
                      className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {pref.title}
                        </p>
                        <p className="text-xs text-slate-500">{pref.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked={pref.enabled}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                      </label>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-6">
                  <Button>Save Preferences</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
