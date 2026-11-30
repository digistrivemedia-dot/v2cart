"use client";

import { useSession } from "@/lib/auth/client";
import { HiUser, HiOfficeBuilding, HiIdentification, HiBadgeCheck } from "react-icons/hi";

export default function VendorProfile() {
  const { data: session } = useSession();
  const user = session?.user as any;

  const fields = [
    {
      label: "Full Name",
      value: user?.name || "—",
      icon: HiUser,
    },
    {
      label: "Email Address",
      value: user?.email || "—",
      icon: HiIdentification,
    },
    {
      label: "Business Name",
      value: user?.vendorProfile?.businessName || "—",
      icon: HiOfficeBuilding,
    },
    {
      label: "GST Number",
      value: user?.vendorProfile?.gstNumber || "Not provided",
      icon: HiIdentification,
    },
    {
      label: "Account Status",
      value: user?.vendorProfile?.approvalStatus === "approved" ? "Approved" : "Pending Approval",
      icon: HiBadgeCheck,
      badge: user?.vendorProfile?.approvalStatus === "approved" ? "green" : "amber",
    },
  ];

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
    : "V";

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Profile</h1>
        <p className="text-slate-600 mt-1">Your vendor account details</p>
      </div>

      {/* Avatar + name banner */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 select-none">
          {user?.avatar?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar.url} alt={user.name} className="w-16 h-16 rounded-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div>
          <p className="text-xl font-bold text-slate-900">{user?.name || "Vendor"}</p>
          <p className="text-sm text-slate-500">{user?.vendorProfile?.businessName || "No business name set"}</p>
          {user?.vendorProfile?.approvalStatus === "approved" && (
            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
              <HiBadgeCheck className="w-3.5 h-3.5" /> Verified Vendor
            </span>
          )}
        </div>
      </div>

      {/* Info fields */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div key={field.label} className="flex items-center gap-4 px-6 py-4">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">{field.label}</p>
                {field.badge ? (
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-sm font-semibold ${
                      field.badge === "green"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {field.value}
                  </span>
                ) : (
                  <p className="text-slate-900 font-medium mt-0.5 truncate">{field.value}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-400 text-center">
        To update your profile details, contact the platform admin.
      </p>
    </div>
  );
}
