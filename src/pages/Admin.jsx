
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Construction,
  Lightbulb,
  MessageSquare,
  Image,
  Settings,
  Menu,
  X,
  ArrowUpRight,
  Users,
  Clock,
  CheckCircle2,
  LogOut,
  CalendarDays,
  Download,
  Search,
  RefreshCw,
  UserRound,
  Phone,
  Cake,
  FileSpreadsheet,
} from "lucide-react";

import AdminDevelopment from "./AdminDevelopment";
import AdminComplaints from "./AdminComplaints";
import AdminNews from "./AdminNews";
import AdminWardTeam from "./AdminWardTeam";
import AdminEvents from "./AdminEvents";

const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://ward-portal-zu84.onrender.com"
).replace(/\/+$/, "");

// Family Registrations Section
function AdminFamilyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchRegistrations = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        throw new Error("Admin login token nahi mila. Please login again.");
      }

      const response = await fetch(
        `${BASE_URL}/api/family-registration/admin`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registrations load nahi ho sake.");
      }

      setRegistrations(data.registrations || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const filteredRegistrations = registrations.filter((item) => {
    const query = search.toLowerCase().trim();

    return (
      item.name?.toLowerCase().includes(query) ||
      item.mobile?.includes(query) ||
      item.gender?.toLowerCase().includes(query)
    );
  });

  const downloadCSV = () => {
    if (registrations.length === 0) {
      alert("Download karne ke liye koi registration available nahi hai.");
      return;
    }

    const headers = [
      "Name",
      "Mobile Number",
      "Gender",
      "Age",
      "Registration Date",
    ];

    const rows = registrations.map((item) => [
      item.name,
      item.mobile,
      item.gender,
      item.age,
      item.createdAt
        ? new Date(item.createdAt).toLocaleDateString("en-IN")
        : "",
    ]);

    const escapeCSV = (value) => {
      const safeValue = String(value ?? "").replace(/"/g, '""');
      return `"${safeValue}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    // UTF-8 BOM for proper Hindi/Excel support
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `family-registrations-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">
            Family Registrations
          </h1>
          <p className="text-sm text-white/55 mt-2">
            BJP Parivaar se judne ke liye aaye registration requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchRegistrations}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#211D20] px-4 py-3 text-sm font-bold hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={downloadCSV}
            disabled={registrations.length === 0 || loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#FF6D29] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e95c1c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Download CSV
          </button>
        </div>
      </div>

      {/* Total Count */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-2xl border border-white/10 bg-[#211D20] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/55">
                Total Registrations
              </p>
              <h2 className="mt-2 text-3xl font-extrabold">
                {registrations.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF6D29]/10 text-[#FF6D29]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#211D20] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/55">
                Displaying Results
              </p>
              <h2 className="mt-2 text-3xl font-extrabold">
                {filteredRegistrations.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-5 rounded-2xl border border-white/10 bg-[#211D20] p-4">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile number or gender..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-sm outline-none focus:border-[#FF6D29] focus:ring-2 focus:ring-[#FF6D29]/10"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#211D20] p-12 text-center">
          <RefreshCw size={25} className="mx-auto animate-spin text-[#FF6D29]" />
          <p className="mt-4 text-sm text-white/55">
            Loading registrations...
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#211D20]">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <h3 className="font-extrabold">Registration Records</h3>
              <p className="mt-1 text-xs text-white/40">
                Personal information is visible only to authorized admins.
              </p>
            </div>

            <FileSpreadsheet size={23} className="text-[#FF6D29]" />
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Users size={35} className="mx-auto text-white/25" />
              <h3 className="mt-4 font-bold text-white/80">
                No Registrations Found
              </h3>
              <p className="mt-2 text-sm text-white/40">
                {search
                  ? "Try another search term."
                  : "Abhi tak koi registration submit nahi hua hai."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-xs uppercase tracking-wide text-white/55">
                    <tr>
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Mobile</th>
                      <th className="px-6 py-4">Gender</th>
                      <th className="px-6 py-4">Age</th>
                      <th className="px-6 py-4">Registered On</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/10">
                    {filteredRegistrations.map((item) => (
                      <tr
                        key={item._id}
                        className="transition hover:bg-[#FF6D29]/5"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6D29]/10 text-[#FF6D29]">
                              <UserRound size={17} />
                            </div>
                            <span className="text-sm font-bold">
                              {item.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-white/65">
                          {item.mobile}
                        </td>

                        <td className="px-6 py-4 text-sm text-white/65">
                          {item.gender === "Male"
                            ? "पुरुष"
                            : item.gender === "Female"
                            ? "महिला"
                            : "अन्य"}
                        </td>

                        <td className="px-6 py-4 text-sm font-bold text-[#FF6D29]">
                          {item.age} वर्ष
                        </td>

                        <td className="px-6 py-4 text-sm text-white/55">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-3 p-4 md:hidden">
                {filteredRegistrations.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-white/10 bg-[#1B181B] p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF6D29]/10 text-[#FF6D29]">
                        <UserRound size={20} />
                      </div>

                      <div>
                        <h4 className="font-bold">{item.name}</h4>
                        <p className="mt-1 text-xs text-white/40">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-xs text-white/65">
                        <Phone size={15} className="text-[#FF6D29]" />
                        {item.mobile}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-white/65">
                        <Cake size={15} className="text-[#FF6D29]" />
                        {item.age} वर्ष
                      </div>

                      <div className="text-xs text-white/65">
                        Gender:{" "}
                        {item.gender === "Male"
                          ? "पुरुष"
                          : item.gender === "Female"
                          ? "महिला"
                          : "अन्य"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <p className="mt-5 text-xs leading-5 text-white/40">
        CSV file mein registrations ke naam, mobile number, gender, age
        aur registration date export honge. Is file ko securely store karein.
      </p>
    </div>
  );
}

export default function Admin({ onLogout }) {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Development", icon: Construction },
    { name: "Complaints", icon: MessageSquare },
    { name: "Ward Team", icon: Users },
    { name: "Family Registrations", icon: FileSpreadsheet },
    { name: "Media Gallery", icon: Image },
    { name: "Settings", icon: Settings },
    { name: "Events", icon: CalendarDays },
  ];

  const stats = [
    {
      title: "Total Projects",
      value: "12",
      icon: Construction,
      color: "#FF6D29",
    },
    {
      title: "Complaints",
      value: "24",
      icon: MessageSquare,
      color: "#E8A15B",
    },
    {
      title: "Completed Works",
      value: "08",
      icon: CheckCircle2,
      color: "#66C59A",
    },
    {
      title: "Ward Members",
      value: "—",
      icon: Users,
      color: "#A78BFA",
    },
  ];

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#161316] text-white">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[270px] flex-col bg-[#161316] text-white transition-transform duration-300 lg:sticky ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-[90px] items-center justify-between border-b border-white/10 px-7">
          <div>
            <h1 className="text-xl font-extrabold tracking-wide">
              WARD<span className="text-[#FF6D29]">.02</span>
            </h1>
            <p className="mt-1 text-[10px] tracking-[3px] text-white/45">
              ADMINISTRATION
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-white/70 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 pb-3 pt-8 text-[10px] tracking-[2px] text-white/35">
          MAIN MENU
        </div>

        <nav className="space-y-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm transition-all ${
                  isActive
                    ? "bg-[#FF6D29] text-white shadow-lg shadow-orange-900/20"
                    : "text-white/55 hover:bg-[#211D20]/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span className="font-semibold">{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-[#211D20]/5 p-4">
            <p className="text-xs font-bold text-white">Ward No. 02</p>
            <p className="mt-1 text-[11px] text-white/40">
              Bareilly, Uttar Pradesh
            </p>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Admin workspace
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="relative min-w-0 flex-1">
        <div className="pointer-events-none fixed right-[-140px] top-[-140px] h-[360px] w-[360px] rounded-full bg-[#FF6D29]/[0.06] blur-[100px]" />
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[80px] items-center justify-between border-b border-white/10 bg-[#1B181B]/95 backdrop-blur-xl px-5 md:px-9">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-white/40">
                Ward Portal / Admin
              </p>
              <h2 className="mt-1 text-lg font-extrabold md:text-xl">
                {activeTab}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold">Administrator</p>
              <p className="mt-1 text-[10px] text-white/40">
                Ward Management
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6D29]/15 text-sm font-extrabold text-white">
              A
            </div>

            <button
              onClick={onLogout}
              title="Logout"
              className="flex items-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-[1500px] p-5 md:p-9">
          {activeTab === "Ward Team" ? (
            <AdminWardTeam />
          ) : activeTab === "Development" ? (
            <AdminDevelopment />
          ) : activeTab === "Complaints" ? (
            <AdminComplaints />
          ) : activeTab === "Events" ? (
            <AdminEvents />
          ) : activeTab === "News & Updates" ? (
            <AdminNews />
          ) : activeTab === "Family Registrations" ? (
            <AdminFamilyRegistrations />
          ) : activeTab === "Dashboard" ? (
            <>
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-extrabold md:text-3xl">
                    Welcome to Admin Panel
                  </h1>
                  <p className="mt-2 text-sm text-white/55">
                    Manage ward development and public services.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#211D20] px-4 py-3 text-xs font-semibold text-white/55">
                  <Clock size={14} className="mr-2 inline" />
                  Management Dashboard
                </div>
              </div>

              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#272126] to-[#1D191D] p-5 shadow-[0_10px_35px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6D29]/40 hover:shadow-[0_12px_35px_rgba(255,109,41,0.08)] md:p-6"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${stat.color}15`,
                          }}
                        >
                          <Icon size={21} style={{ color: stat.color }} />
                        </div>
                        <ArrowUpRight size={17} className="text-white/25" />
                      </div>

                      <p className="mt-5 text-sm text-white/55">
                        {stat.title}
                      </p>
                      <h3 className="mt-1 text-3xl font-extrabold">
                        {stat.value}
                      </h3>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#242024] to-[#1C191C] p-5 shadow-[0_10px_35px_rgba(0,0,0,0.18)] md:p-7">
                <h3 className="text-lg font-extrabold">
                  Quick Management
                </h3>
                <p className="mt-1 text-sm text-white/55">
                  Select a section to manage website content.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {menuItems
                    .filter((item) => item.name !== "Dashboard")
                    .slice(0, 5)
                    .map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.name}
                          onClick={() => setActiveTab(item.name)}
                          className="group rounded-xl border border-white/10 bg-white/[0.02] p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6D29]/50 hover:bg-[#FF6D29]/[0.06] hover:shadow-[0_10px_30px_rgba(255,109,41,0.07)]"
                        >
                          <Icon size={22} className="text-[#FF6D29]" />
                          <h4 className="mt-4 font-bold">{item.name}</h4>
                          <p className="mt-2 text-xs text-white/40">
                            Open and manage {item.name.toLowerCase()}
                          </p>
                          <ArrowUpRight
                            size={17}
                            className="ml-auto mt-3 text-white/25 group-hover:text-[#FF6D29]"
                          />
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#242024] to-[#1C191C] p-5 shadow-[0_10px_35px_rgba(0,0,0,0.18)] md:p-7">
                <h3 className="text-lg font-extrabold">
                  Admin Workspace
                </h3>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-white/5 p-5">
                  <div className="rounded-lg bg-[#FF6D29]/10 p-2">
                    <LayoutDashboard
                      size={18}
                      className="text-[#FF6D29]"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-bold">
                      Workspace is ready
                    </p>
                    <p className="mt-1 text-xs leading-5 text-white/55">
                      Your ward website management dashboard is set up.
                      Manage your website sections from the sidebar.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#211D20] p-10 text-center md:p-16">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">
                <Lightbulb size={25} className="text-[#FF6D29]" />
              </div>

              <h2 className="mt-5 text-2xl font-extrabold">
                {activeTab}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
                This management section is ready for development.
                We'll add its features next.
              </p>

              <button
                onClick={() => setActiveTab("Dashboard")}
                className="mt-6 rounded-xl bg-[#FF6D29] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e95c1c]"
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
