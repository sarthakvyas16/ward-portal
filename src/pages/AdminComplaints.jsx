
import { useEffect, useState } from "react";
import {
  Search,
  MessageSquare,
  Clock,
  CheckCircle2,
  Eye,
  X,
  MapPin,
  Phone,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Save,
  Image as ImageIcon,
  Video,
  Mic,
  FileText,
} from "lucide-react";

const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://ward-portal-zu84.onrender.com"
).replace(/\/+$/, "");

const API_URL = `${BASE_URL}/api/complaints`;

const statusStyles = {
  Pending: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "In Progress": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Resolved: "bg-green-500/10 text-green-400 border-green-500/20",
};

function getStatus(c) {
  const status = (c.status || "Pending").toLowerCase();

  if (status.includes("resolved") || status.includes("completed"))
    return "Resolved";

  if (status.includes("progress"))
    return "In Progress";

  return "Pending";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${
        statusStyles[status] || statusStyles.Pending
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "Pending"
            ? "bg-orange-400"
            : status === "In Progress"
            ? "bg-blue-400"
            : "bg-green-400"
        }`}
      />
      {status}
    </span>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="bg-[#211b1a] border border-[#382d28] rounded-2xl p-5 hover:border-[#FF6D29]/40 transition">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-[#BABABA]">{title}</p>
          <h2 className="text-3xl font-bold text-white mt-3">{value}</h2>
          <p className="text-xs text-[#88817c] mt-2">{subtitle}</p>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accent}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function getDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getMediaType(file) {
  const resource = (file.resourceType || file.resource_type || "").toLowerCase();
  const format = (file.format || "").toLowerCase();
  const url = (file.url || "").toLowerCase();

  if (resource === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/.test(url))
    return "video";

  if (
    resource === "audio" ||
    ["mp3", "wav", "ogg", "m4a", "aac", "webm"].includes(format) ||
    /\.(mp3|wav|ogg|m4a|aac)(\?|$)/.test(url)
  )
    return "audio";

  if (resource === "image" || /\.(jpg|jpeg|png|gif|webp)(\?|$)/.test(url))
    return "image";

  return "file";
}

function MediaItem({ file }) {
  const type = getMediaType(file);
  const url = file.url;
  const name = file.originalName || file.name || "Complaint attachment";

  if (!url) return null;

  return (
    <div className="bg-[#211b1a] border border-[#382d28] rounded-xl overflow-hidden">
      {type === "image" && (
        <a href={url} target="_blank" rel="noreferrer">
          <img
            src={url}
            alt={name}
            className="w-full max-h-72 object-contain bg-black"
          />
        </a>
      )}

      {type === "video" && (
        <video
          src={url}
          controls
          className="w-full max-h-80 bg-black"
        />
      )}

      {type === "audio" && (
        <div className="p-4">
          <div className="flex items-center gap-2 text-[#FF6D29] mb-3">
            <Mic size={18} />
            <span className="text-sm font-semibold">{name}</span>
          </div>
          <audio src={url} controls className="w-full" />
        </div>
      )}

      {type === "file" && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 p-4 text-[#FF6D29] hover:bg-white/5"
        >
          <FileText size={22} />
          <span className="text-sm break-all">{name}</span>
        </a>
      )}

      {type !== "audio" && (
        <div className="px-3 py-2 text-xs text-[#99918d] flex items-center gap-2">
          {type === "image" ? (
            <ImageIcon size={14} />
          ) : type === "video" ? (
            <Video size={14} />
          ) : (
            <FileText size={14} />
          )}
          <span className="truncate">{name}</span>
        </div>
      )}
    </div>
  );
}

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  const [editStatus, setEditStatus] = useState("Pending");
  const [editRemarks, setEditRemarks] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load complaints from MongoDB
  const loadComplaints = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        throw new Error("Admin login expired. Please login again.");
      }

      const response = await fetch(`${API_URL}/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("admin_token");
        throw new Error("Admin session expired. Please login again.");
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Complaints load nahi ho paayi.");
      }

      setComplaints(result.complaints || []);
    } catch (err) {
      setError(err.message || "Complaints load karne mein error.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // Open complaint details
  const openComplaint = (complaint) => {
    setSelected(complaint);
    setEditStatus(getStatus(complaint));
    setEditRemarks(complaint.adminRemarks || "");
    setError("");
    setSuccess("");
  };

  // Save status and admin remarks to database
  const saveComplaintUpdate = async () => {
    if (!selected) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        throw new Error("Admin login expired. Please login again.");
      }

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(selected.applicationNumber)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: editStatus,
            adminRemarks: editRemarks,
          }),
        }
      );

      const result = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("admin_token");
        throw new Error("Admin session expired. Please login again.");
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Complaint update nahi hui.");
      }

      const updatedComplaint = result.complaint;

      setComplaints((prev) =>
        prev.map((c) =>
          c.applicationNumber === selected.applicationNumber
            ? updatedComplaint
            : c
        )
      );

      setSelected(updatedComplaint);
      setEditStatus(getStatus(updatedComplaint));
      setEditRemarks(updatedComplaint.adminRemarks || "");

      setSuccess("Complaint successfully updated!");
    } catch (err) {
      setError(err.message || "Update karne mein error.");
    } finally {
      setSaving(false);
    }
  };

  const total = complaints.length;
  const pending = complaints.filter((c) => getStatus(c) === "Pending").length;
  const progress = complaints.filter(
    (c) => getStatus(c) === "In Progress"
  ).length;
  const resolved = complaints.filter(
    (c) => getStatus(c) === "Resolved"
  ).length;

  const filteredComplaints = complaints.filter((c) => {
    const text = [
      c.name,
      c.phone,
      c.applicationNumber,
      c.category,
      c.description,
      c.address,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "All" || getStatus(c) === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-full bg-[#161316] text-white p-4 md:p-7 lg:p-9">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <p className="text-[#FF6D29] text-xs font-bold uppercase tracking-[2px] mb-2">
            Ward Management System
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            Complaints Management
          </h1>

          <p className="text-[#99918d] text-sm mt-2">
            Manage, track and resolve citizen complaints.
          </p>
        </div>

        <button
          onClick={loadComplaints}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-[#382d28] bg-[#211b1a] text-[#d7d0cb] hover:border-[#FF6D29]/50 transition w-fit disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && !selected && (
        <div className="mb-5 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm flex items-start gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Complaints"
          value={total}
          subtitle="All submitted complaints"
          icon={MessageSquare}
          accent="bg-orange-500/10 text-[#FF6D29]"
        />

        <StatCard
          title="Pending"
          value={pending}
          subtitle="Awaiting action"
          icon={Clock}
          accent="bg-yellow-500/10 text-yellow-400"
        />

        <StatCard
          title="In Progress"
          value={progress}
          subtitle="Currently being handled"
          icon={AlertCircle}
          accent="bg-blue-500/10 text-blue-400"
        />

        <StatCard
          title="Resolved"
          value={resolved}
          subtitle="Successfully completed"
          icon={CheckCircle2}
          accent="bg-green-500/10 text-green-400"
        />
      </div>

      {/* Complaints Panel */}
      <div className="bg-[#211b1a] border border-[#382d28] rounded-2xl overflow-hidden">

        {/* Toolbar */}
        <div className="p-4 md:p-5 border-b border-[#382d28] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">All Complaints</h2>
            <p className="text-xs text-[#89817c] mt-1">
              {filteredComplaints.length} records found
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#827a75]"
              />

              <input
                type="text"
                placeholder="Search complaints..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 bg-[#161316] border border-[#382d28] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-[#756d68] outline-none focus:border-[#FF6D29]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#161316] border border-[#382d28] rounded-xl px-4 py-3 text-sm text-[#d7d0cb] outline-none focus:border-[#FF6D29]"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center text-[#99918d]">
            <RefreshCw size={25} className="animate-spin mx-auto mb-3 text-[#FF6D29]" />
            Loading complaints from database...
          </div>
        )}

        {/* Table */}
        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#191514]">
                <tr>
                  {["Application No.", "Citizen", "Category", "Date", "Status", "Action"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-5 py-4 text-[11px] uppercase tracking-wider text-[#89817c] font-bold"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#382d28]">
                {filteredComplaints.map((complaint, index) => (
                  <tr
                    key={complaint._id || index}
                    className="hover:bg-[#2a211e]/60 transition"
                  >
                    <td className="px-5 py-4">
                      <span className="text-xs text-[#FF6D29] font-semibold">
                        {complaint.applicationNumber || "N/A"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-semibold text-white text-sm">
                        {complaint.name || "Citizen"}
                      </div>
                      <div className="text-xs text-[#8c827c] mt-1">
                        {complaint.phone || "Not provided"}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-[#d2c8c2]">
                        {complaint.category || "General"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#99918d]">
                      {getDate(complaint.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={getStatus(complaint)} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openComplaint(complaint)}
                        className="p-2 rounded-lg bg-[#FF6D29]/10 text-[#FF6D29] hover:bg-[#FF6D29] hover:text-white transition"
                        title="View complaint"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredComplaints.length === 0 && (
              <div className="py-16 text-center">
                <MessageSquare size={28} className="text-[#FF6D29] mx-auto mb-4" />
                <h3 className="font-bold text-lg">No complaints found</h3>
                <p className="text-[#89817c] text-sm mt-2">
                  Complaints will appear here when citizens submit them.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        {!loading && (
          <div className="px-5 py-4 border-t border-[#382d28] flex items-center justify-between">
            <p className="text-xs text-[#89817c]">
              Showing {filteredComplaints.length} of {total} complaints
            </p>
            <span className="text-xs text-[#FF6D29] font-semibold">
              Ward No. 2
            </span>
          </div>
        )}
      </div>

      {/* Complaint Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#211b1a] border border-[#49362c] rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#211b1a] border-b border-[#382d28] p-5 flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[1.5px] text-[#FF6D29] font-bold">
                  Complaint Details
                </p>

                <h2 className="text-xl font-bold mt-2">
                  {selected.category || "General Complaint"}
                </h2>

                <p className="text-xs text-[#99918d] mt-2">
                  {selected.applicationNumber}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg bg-[#161316] border border-[#382d28] text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-5">

              {/* Citizen Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                  <p className="text-xs text-[#89817c] mb-2">Citizen Name</p>
                  <p className="text-white font-semibold">
                    {selected.name || "Not provided"}
                  </p>
                </div>

                <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                  <p className="text-xs text-[#89817c] mb-2">Phone Number</p>
                  <p className="text-white font-semibold flex items-center gap-2">
                    <Phone size={15} className="text-[#FF6D29]" />
                    {selected.phone || "Not provided"}
                  </p>
                </div>

                <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                  <p className="text-xs text-[#89817c] mb-2">Submitted Date</p>
                  <p className="text-white font-semibold flex items-center gap-2">
                    <CalendarDays size={15} className="text-[#FF6D29]" />
                    {getDate(selected.createdAt)}
                  </p>
                </div>

                <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                  <p className="text-xs text-[#89817c] mb-2">Location</p>
                  <p className="text-white font-semibold flex items-center gap-2">
                    <MapPin size={15} className="text-[#FF6D29]" />
                    {selected.address || "Not provided"}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                <p className="text-xs text-[#89817c] mb-3">
                  Complaint Description
                </p>
                <p className="text-sm text-[#d5ccc6] leading-7 whitespace-pre-wrap">
                  {selected.description || "No description provided."}
                </p>
              </div>

              {/* Media Attachments */}
              <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4">
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                  <ImageIcon size={17} className="text-[#FF6D29]" />
                  Attachments ({selected.attachments?.length || 0})
                </h3>

                {selected.attachments?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selected.attachments.map((file, index) => (
                      <MediaItem key={file.publicId || index} file={file} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#89817c]">
                    No photo, video or audio attached to this complaint.
                  </p>
                )}
              </div>

              {/* Status & Remarks */}
              <div className="bg-[#161316] border border-[#382d28] rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold">Update Complaint</h3>

                <div>
                  <label className="text-xs text-[#89817c] mb-2 block">
                    Complaint Status
                  </label>

                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-[#211b1a] border border-[#49362c] rounded-xl px-4 py-3 text-white outline-none focus:border-[#FF6D29]"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#89817c] mb-2 block">
                    Admin Remarks / Citizen Update
                  </label>

                  <textarea
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    placeholder="Write an update about this complaint..."
                    rows={4}
                    className="w-full resize-y bg-[#211b1a] border border-[#49362c] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#756d68] outline-none focus:border-[#FF6D29]"
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-400 flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                  </p>
                )}

                {success && (
                  <p className="text-sm text-green-400 flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    {success}
                  </p>
                )}

                <button
                  onClick={saveComplaintUpdate}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-[#FF6D29] hover:bg-[#e95c1c] disabled:opacity-50 text-white rounded-xl py-3 font-semibold transition"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Status & Remarks"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
