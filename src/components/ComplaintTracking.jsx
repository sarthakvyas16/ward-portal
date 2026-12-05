
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  FileCheck,
  Clock3,
  Wrench,
  CheckCircle2,
  ArrowRight,
  MapPin,
} from "lucide-react";

const steps = [
  { title: "Complaint Received", icon: FileCheck },
  { title: "Pending / Under Review", icon: Clock3 },
  { title: "Work In Progress", icon: Wrench },
  { title: "Resolved", icon: CheckCircle2 },
];

export default function ComplaintTracking() {
  const [complaintId, setComplaintId] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    if (loading || !complaintId.trim()) return;

    setLoading(true);
    setSearched(false);
    setResult(null);
    setErrorMessage("");

    try {
      const BASE_URL = (
        import.meta.env.VITE_API_URL ||
        "https://ward-portal-zu84.onrender.com"
      ).replace(/\/+$/, "");

      const applicationNumber = complaintId.trim().toUpperCase();

      const response = await fetch(
        `${BASE_URL}/api/complaints/track/${encodeURIComponent(applicationNumber)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Complaint not found.");
      }

      const complaint = data.complaint || data.data || data;

      setResult(complaint);
      setSearched(true);
    } catch (err) {
      setErrorMessage(err.message || "Unable to fetch complaint.");
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const status = result?.status || "Pending";

  const currentStep =
    status === "Resolved"
      ? 3
      : status === "In Progress"
        ? 2
        : status === "Pending" || status === "Under Review"
          ? 1
          : 0;

  const attachments = result?.attachments || [];

  return (
    <section id="tracking" className="px-5 py-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-12 text-center">
          <div className="mb-4 flex items-center justify-center gap-2 text-[#FF6D29]">
            <Search size={18} />
            <span className="text-xs font-bold tracking-[3px]">
              COMPLAINT TRACKER
            </span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            Track Your <span className="text-[#FF6D29]">Complaint.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#BABABA] md:text-base">
            Apni complaint ka reference number enter karke uska
            current status check karein.
          </p>
        </div>

        {/* Search Card */}
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/[0.08] bg-[#201c20] p-6 md:p-10">
          <form onSubmit={handleSearch}>
            <label className="mb-3 block text-sm font-semibold">
              Complaint Reference ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777]"
                />

                <input
                  value={complaintId}
                  onChange={(e) => {
                    setComplaintId(e.target.value);
                    setSearched(false);
                    setResult(null);
                    setErrorMessage("");
                  }}
                  placeholder="e.g. WARD-2026-0001"
                  className="w-full rounded-2xl border border-white/10 bg-[#161316] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#777] focus:border-[#FF6D29]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#FF6D29] px-7 py-4 font-bold text-[#161316] transition hover:bg-[#F6D2BD] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Searching..." : "Track Status"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </div>
          </form>

          {/* Search Result */}
          {searched && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              {result ? (
                <div className="rounded-2xl border border-white/10 bg-[#161316] p-5 md:p-7">

                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#BABABA]">
                      Reference: {result.applicationNumber || complaintId.toUpperCase()}
                    </span>

                    <span className="rounded-full bg-[#FF6D29]/10 px-3 py-1.5 text-xs font-bold text-[#FF6D29]">
                      {status}
                    </span>
                  </div>

                  {/* Complaint Details */}
                  <h3 className="mt-5 text-xl font-bold">
                    {result.category || "Complaint"}
                  </h3>

                  <p className="mt-2 text-sm text-[#BABABA]">
                    Category: {result.category}
                  </p>

                  <div className="mt-2 flex items-start gap-2 text-sm text-[#BABABA]">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <span>{result.address}</span>
                  </div>

                  {result.description && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#BABABA]">
                      {result.description}
                    </p>
                  )}

                  {/* Timeline */}
                  <div className="mt-8 space-y-0">
                    {steps.map((step, index) => {
                      const Icon = step.icon;
                      const completed = index <= currentStep;
                      const active = index === currentStep;

                      return (
                        <div key={step.title} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                                completed
                                  ? "border-[#FF6D29] bg-[#FF6D29] text-[#161316]"
                                  : "border-white/10 bg-[#201c20] text-[#777]"
                              }`}
                            >
                              <Icon size={17} />
                            </div>

                            {index !== steps.length - 1 && (
                              <div
                                className={`h-12 w-0.5 ${
                                  index < currentStep
                                    ? "bg-[#FF6D29]"
                                    : "bg-white/10"
                                }`}
                              />
                            )}
                          </div>

                          <div className="pt-2">
                            <p
                              className={`text-sm font-bold ${
                                completed ? "text-white" : "text-[#777]"
                              }`}
                            >
                              {step.title}
                            </p>

                            {active && (
                              <p className="mt-1 text-xs text-[#FF6D29]">
                                Current status
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Admin Remarks */}
                  {result.adminRemarks && (
                    <div className="mt-8 rounded-2xl border border-[#FF6D29]/20 bg-[#FF6D29]/5 p-5">
                      <h4 className="text-sm font-bold text-[#FF6D29]">
                        Ward Team Remarks
                      </h4>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#BABABA]">
                        {result.adminRemarks}
                      </p>
                    </div>
                  )}

                  {/* Uploaded Attachments */}
                  {attachments.length > 0 && (
                    <div className="mt-8">
                      <h4 className="mb-4 text-sm font-bold text-white">
                        Submitted Photos / Videos / Audio
                      </h4>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {attachments.map((media, index) => {
                          const mediaType =
                            media.resourceType ||
                            (media.type?.startsWith("video")
                              ? "video"
                              : media.type?.startsWith("audio")
                                ? "audio"
                                : "image");

                          return (
                            <div
                              key={media.publicId || media.url || index}
                              className="overflow-hidden rounded-2xl border border-white/10 bg-[#201c20]"
                            >
                              {mediaType === "video" ? (
                                <video
                                  src={media.url}
                                  controls
                                  className="w-full"
                                />
                              ) : mediaType === "audio" ? (
                                <div className="p-4">
                                  <audio
                                    src={media.url}
                                    controls
                                    className="w-full"
                                  />
                                </div>
                              ) : (
                                <a
                                  href={media.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <img
                                    src={media.url}
                                    alt={`Complaint attachment ${index + 1}`}
                                    className="max-h-80 w-full object-contain"
                                    loading="lazy"
                                  />
                                </a>
                              )}

                              <p className="truncate px-3 py-3 text-xs text-[#BABABA]">
                                {media.originalName || `Attachment ${index + 1}`}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-[#BABABA]">
                  <p className="font-bold text-red-400">
                    Complaint not found
                  </p>

                  <p className="mt-2 leading-6">
                    Is application number ko verify karein aur dobara try karein.
                  </p>

                  {errorMessage && (
                    <p className="mt-2 text-xs text-red-300">
                      {errorMessage}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Developer Credit */}
        <div className="mt-12 flex justify-center px-4">
          <div className="group relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[#FF6D29]/30 bg-[#211d20] p-6 text-center shadow-[0_0_22px_rgba(255,109,41,0.10)] transition-all duration-500 active:scale-[0.98] hover:-translate-y-2 hover:border-[#FF6D29]/70 hover:shadow-[0_15px_50px_rgba(255,109,41,0.20)] md:p-8">

            {/* Background Glow */}
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#FF6D29]/10 blur-3xl transition-all duration-700 group-hover:bg-[#FF6D29]/25" />

            <p className="relative text-[10px] font-bold uppercase tracking-[0.35em] text-[#8F898D]">
              Website crafted with passion
            </p>

            <h3 className="relative mt-3 text-xl font-extrabold text-white md:text-2xl">
              Designed & Developed by
            </h3>

            <p className="relative mt-2 inline-block text-2xl font-black tracking-wide text-[#FF6D29] drop-shadow-[0_0_12px_rgba(255,109,41,0.35)] transition-all duration-500 group-hover:scale-105 group-hover:tracking-widest md:text-3xl">
              Sarthak Vyas
            </p>

            {/* Animated Underline */}
            <div className="mx-auto mt-4 h-[2px] w-12 rounded-full bg-[#FF6D29] transition-all duration-500 group-hover:w-32" />

            {/* Contact */}
            <a
              href="tel:+917060591804"
              className="relative mt-5 inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-[#D6D0D2] transition-all duration-300 hover:border-[#FF6D29]/50 hover:bg-[#FF6D29]/10 hover:text-[#FF6D29]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6D29]/10 text-[#FF6D29]">
                📞
              </span>

              <span>
                <span className="block text-[10px] text-[#8F898D]">
                  Get in touch
                </span>
                +91 70605 91804
              </span>
            </a>

            {/* Copyright */}
            <p className="relative mt-6 text-[10px] tracking-wider text-[#716B70]">
              © {new Date().getFullYear()} · All Rights Reserved
            </p>

          </div>
        </div>

      </div>
    </section>
  );
}
