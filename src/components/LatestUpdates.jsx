import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Clock,
  ImagePlus,
  Video,
  Calendar,
} from "lucide-react";

import { getPublicEvents } from "../utils/eventApi";

export default function LatestUpdates() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPublicEvents();

        if (!cancelled) {
          const publishedEvents = (Array.isArray(data) ? data : [])
            .filter((event) => event.isPublished)
            .sort((a, b) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);

              const dateA = a.date
                ? new Date(`${a.date}T00:00:00`)
                : new Date(0);

              const dateB = b.date
                ? new Date(`${b.date}T00:00:00`)
                : new Date(0);

              const upcomingA = dateA >= today;
              const upcomingB = dateB >= today;

              if (upcomingA && !upcomingB) return -1;
              if (!upcomingA && upcomingB) return 1;

              return upcomingA
                ? dateA - dateB
                : dateB - dateA;
            });

          setEvents(publishedEvents.slice(0, 3));
        }
      } catch (err) {
        console.error("Events loading error:", err);

        if (!cancelled) {
          setError(err.message || "Events load nahi ho paaye.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, []);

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

  const isUpcoming = (date) => {
    if (!date) return false;

    const eventDate = new Date(`${date}T00:00:00`);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return eventDate >= today;
  };

  return (
    <section
      id="events"
      className="bg-[#161316] px-5 py-24 sm:px-8 lg:px-16"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <span className="mb-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#FF6D29]">
              <span className="h-2 w-2 rounded-full bg-[#FF6D29]" />
              WARD EVENTS
            </span>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Events & Activities
              <br />
              <span className="text-[#FF6D29]">
                from our ward.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-[#BABABA] sm:text-base">
            Stay connected with upcoming events, public activities
            and important programmes of Ward No. 2, Jatav Pura.
          </p>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#FF6D29]/20 border-t-[#FF6D29]" />
            <p className="mt-5 text-sm text-[#BABABA]">
              Loading events...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-[#211d20] px-6 py-12 text-center">
            <Calendar size={38} className="mx-auto text-[#FF6D29]" />
            <h3 className="mt-4 text-lg font-bold text-white">
              Events load nahi ho paaye
            </h3>
            <p className="mt-2 text-sm text-[#BABABA]">
              Please refresh the page and try again.
            </p>
          </div>
        )}

        {/* Events Cards */}
        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((item, index) => (
              <motion.article
                key={item._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                whileHover={{ y: -6 }}
                className="group h-full overflow-hidden rounded-2xl border border-white/[0.07] bg-[#211d20] transition-all duration-300 hover:border-[#FF6D29]/40"
              >
                {/* Cover */}
                <div className="relative h-56 overflow-hidden bg-[#2b2428]">

                  {item.cover?.url ? (
                    <img
                      src={item.cover.url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <CalendarDays
                        size={52}
                        className="text-[#FF6D29]/40"
                      />
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full border border-[#FF6D29]/30 bg-[#161316]/90 px-3 py-1.5 text-[10px] font-bold tracking-widest text-[#FF6D29]">
                    {isUpcoming(item.date) ? "UPCOMING EVENT" : "PAST EVENT"}
                  </span>

                  {(item.photos?.length > 0 || item.videos?.length > 0) && (
                    <div className="absolute bottom-4 right-4 flex flex-wrap gap-2">

                      {item.photos?.length > 0 && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1.5 text-xs text-white">
                          <ImagePlus size={13} />
                          {item.photos.length} Photos
                        </span>
                      )}

                      {item.videos?.length > 0 && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1.5 text-xs text-white">
                          <Video size={13} />
                          {item.videos.length} Videos
                        </span>
                      )}

                    </div>
                  )}
                </div>

                {/* Event Details */}
                <div className="p-6 sm:p-7">

                  <div className="flex items-center gap-2 text-xs text-[#BABABA]">
                    <CalendarDays
                      size={14}
                      className="text-[#FF6D29]"
                    />
                    {formatDate(item.date)}
                  </div>

                  <h3 className="mt-4 line-clamp-2 text-xl font-bold leading-snug text-white">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#BABABA]">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-5 space-y-3 text-sm text-[#BABABA]">

                    {item.time && (
                      <div className="flex items-center gap-2">
                        <Clock
                          size={15}
                          className="shrink-0 text-[#FF6D29]"
                        />
                        <span>{item.time}</span>
                      </div>
                    )}

                    {item.location && (
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-[#FF6D29]"
                        />
                        <span>{item.location}</span>
                      </div>
                    )}

                  </div>

<div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-5 text-sm font-semibold">
  <span className="text-[#BABABA]">
    Ward No. 2 Jatav Pura
  </span>

  <a
    href={`/events/${item._id || item.id}`}
    className="inline-flex items-center gap-1 text-[#FF6D29] hover:gap-2 transition-all"
  >
    Details
    <ArrowUpRight size={18} />
  </a>
</div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-white/[0.07] bg-[#211d20] px-6 py-16 text-center sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF6D29]/10">
              <CalendarDays
                size={30}
                className="text-[#FF6D29]"
              />
            </div>

            <h3 className="mt-5 text-xl font-bold text-white">
              No events available yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#BABABA]">
              Upcoming events and ward activities will appear here
              as soon as they are published.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
