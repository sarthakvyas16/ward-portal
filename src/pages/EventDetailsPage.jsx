
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Image as ImageIcon,
  Video,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";

import { getPublicEvents } from "../utils/eventApi";

export default function EventDetailsPage() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewerIndex, setViewerIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadEvent() {
      try {
        setLoading(true);
        setError("");
        setEvent(null);

        const data = await getPublicEvents();
        const events = Array.isArray(data) ? data : [];

        const found = events.find(
          (item) => String(item._id || item.id) === String(id)
        );

        if (!cancelled) {
          setEvent(found?.isPublished ? found : null);
        }
      } catch (err) {
        console.error("Event details loading error:", err);

        if (!cancelled) {
          setError(err.message || "Event details load nahi ho paayi.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadEvent();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const getMediaUrl = (item) => {
    if (typeof item === "string") return item;
    return item?.url || "";
  };

  const cover = event ? getMediaUrl(event.cover) : "";

  const photos = event && Array.isArray(event.photos)
    ? event.photos.map(getMediaUrl).filter(Boolean)
    : [];

  const videos = event && Array.isArray(event.videos)
    ? event.videos.map(getMediaUrl).filter(Boolean)
    : [];

  const formatDate = (date) => {
    if (!date) return "Date not announced";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  useEffect(() => {
    function handleKeyDown(e) {
      if (viewerIndex === null || photos.length === 0) return;

      if (e.key === "Escape") setViewerIndex(null);

      if (e.key === "ArrowRight") {
        setViewerIndex((prev) => (prev + 1) % photos.length);
      }

      if (e.key === "ArrowLeft") {
        setViewerIndex(
          (prev) => (prev - 1 + photos.length) % photos.length
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewerIndex, photos.length]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#161316] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#FF6D29]/20 border-t-[#FF6D29] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#BABABA]">Loading event...</p>
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen bg-[#161316] text-white flex flex-col items-center justify-center px-5">
        <Calendar size={48} className="text-[#FF6D29] mb-5" />

        <h1 className="text-2xl md:text-3xl font-bold">
          {error ? "Unable to Load Event" : "Event Not Found"}
        </h1>

        <p className="text-[#BABABA] mt-3 text-center">
          {error || "Ye event nahi mila ya abhi publish nahi hua hai."}
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 px-6 py-3 bg-[#FF6D29] rounded-xl font-semibold"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#161316] text-white">
      <div className="max-w-7xl mx-auto px-5 md:px-10 lg:px-16 py-8 md:py-12">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#BABABA] hover:text-[#FF6D29] mb-8 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Events
        </Link>

        {/* Event Heading */}
        <div className="mb-9">
          <span className="text-[#FF6D29] text-xs font-bold uppercase tracking-[0.22em]">
            Ward No. 2 · Events
          </span>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold leading-tight mt-3">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-[#BABABA]">
              <CalendarDays size={16} className="text-[#FF6D29]" />
              {formatDate(event.date)}
            </span>

            {event.time && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-[#BABABA]">
                <Clock size={16} className="text-[#FF6D29]" />
                {event.time}
              </span>
            )}

            {event.location && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-[#BABABA]">
                <MapPin size={16} className="text-[#FF6D29]" />
                {event.location}
              </span>
            )}
          </div>
        </div>

        {/* Cover */}
        <div className="rounded-2xl md:rounded-3xl overflow-hidden bg-[#241d1b] border border-white/10 mb-10">
          {cover ? (
            <img
              src={cover}
              alt={event.title}
              className="w-full max-h-[520px] object-cover"
            />
          ) : (
            <div className="min-h-[260px] flex items-center justify-center">
              <Calendar size={50} className="text-[#FF6D29]/50" />
            </div>
          )}
        </div>

        {/* Description */}
        <section className="bg-[#211c20] border border-white/10 rounded-2xl md:rounded-3xl p-6 md:p-10 mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-[#FF6D29]/10 flex items-center justify-center">
              <Calendar className="text-[#FF6D29]" size={22} />
            </div>

            <h2 className="text-xl md:text-2xl font-bold">
              About This Event
            </h2>
          </div>

          <p className="text-[#BABABA] leading-8 whitespace-pre-wrap text-sm md:text-base">
            {event.description || "No event description available."}
          </p>
        </section>

        {/* Photos */}
        {photos.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <ImageIcon className="text-[#FF6D29]" size={22} />

              <h2 className="text-xl md:text-2xl font-bold">
                Event Gallery
              </h2>

              <span className="text-sm text-[#BABABA]">
                ({photos.length} photos)
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {photos.map((photo, index) => (
                <button
                  key={index}
                  onClick={() => setViewerIndex(index)}
                  className="group relative aspect-[4/3] rounded-xl md:rounded-2xl overflow-hidden bg-[#241d1b] border border-white/10"
                >
                  <img
                    src={photo}
                    alt={`Event photo ${index + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-black/60 text-white text-xs">
                    View Photo
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <Video className="text-[#FF6D29]" size={22} />

              <h2 className="text-xl md:text-2xl font-bold">
                Event Videos
              </h2>

              <span className="text-sm text-[#BABABA]">
                ({videos.length} videos)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {videos.map((video, index) => (
                <div
                  key={index}
                  className="rounded-2xl overflow-hidden bg-[#241d1b] border border-white/10"
                >
                  <video
                    src={video}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full aspect-video bg-black"
                  />

                  <p className="p-4 text-sm text-[#BABABA]">
                    Event Video {index + 1}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {photos.length === 0 && videos.length === 0 && (
          <div className="bg-[#211c20] border border-white/10 rounded-2xl p-6 text-center mb-10">
            <ImageIcon size={32} className="text-[#FF6D29] mx-auto mb-3" />
            <p className="text-[#BABABA]">
              Event photos and videos will appear here when available.
            </p>
          </div>
        )}

        <div className="border-t border-white/10 pt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-[#FF6D29] hover:border-[#FF6D29] text-white font-semibold transition-all"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>
      </div>

      {/* Fullscreen Photo Viewer */}
      {viewerIndex !== null && photos.length > 0 && (
        <div
          className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setViewerIndex(null)}
        >
          <button
            onClick={() => setViewerIndex(null)}
            className="absolute top-5 right-5 p-3 rounded-full bg-white/10 hover:bg-[#FF6D29] text-white"
            aria-label="Close photo viewer"
          >
            <X size={24} />
          </button>

          {photos.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setViewerIndex((prev) => (prev - 1 + photos.length) % photos.length);
              }}
              className="absolute left-3 md:left-6 p-3 rounded-full bg-white/10 hover:bg-[#FF6D29] text-white"
              aria-label="Previous photo"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          <img
            src={photos[viewerIndex]}
            alt={`Event photo ${viewerIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
          />

          {photos.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setViewerIndex((prev) => (prev + 1) % photos.length);
              }}
              className="absolute right-3 md:right-6 p-3 rounded-full bg-white/10 hover:bg-[#FF6D29] text-white"
              aria-label="Next photo"
            >
              <ChevronRight size={28} />
            </button>
          )}

          <div className="absolute bottom-5 px-4 py-2 rounded-full bg-white/10 text-white text-sm">
            {viewerIndex + 1} / {photos.length}
          </div>
        </div>
      )}
    </main>
  );
}
