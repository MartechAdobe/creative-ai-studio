
import { useState } from "react";
import {
  Download,
  Star,
  Video,
  Check,
  Film,
  Captions,
  Smartphone,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";

const API_BASE = "http://localhost:5000";

const formatOptions = [
  {
    value: "subtitled",
    label: "Subtitled",
    icon: Captions,
  },
  {
    value: "vertical",
    label: "Vertical",
    icon: Smartphone,
  },
  {
    value: "original",
    label: "Original",
    icon: Film,
  },
];

export default function GeneratedClips({ clips = [] }) {

  const [formats, setFormats] = useState({});
  const [downloading, setDownloading] = useState({});

  const navigate = useNavigate();
  const getFormatKey = (clip) =>
    clip.generatedVideo?.filename || clip.title;

  const getSelectedFormat = (clip) =>
    formats[getFormatKey(clip)] || "subtitled";

  const getSelectedAsset = (clip) => {
    const format = getSelectedFormat(clip);

    if (format === "original") return clip.generatedVideo;
    if (format === "vertical") return clip.verticalVideo;

    return clip.subtitledVideo;
  };

  const getVideoUrl = (clip) => {
    const asset = getSelectedAsset(clip);

    return asset?.url ? `${API_BASE}${asset.url}` : "";
  };

  const changeFormat = (clip, format) => {
    setFormats((prev) => ({
      ...prev,
      [getFormatKey(clip)]: format,
    }));
  };

  const downloadVideo = async (clip) => {
    const asset = getSelectedAsset(clip);
    const url = getVideoUrl(clip);
    const key = getFormatKey(clip);

    if (!url || downloading[key]) return;

    try {
      setDownloading((prev) => ({ ...prev, [key]: true }));

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Video download failed.");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download =
        asset?.filename ||
        `${clip.title.replace(/[^a-z0-9]/gi, "-")}.mp4`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error("Download error:", error);
      alert("Unable to download this video. Please try again.");
    } finally {
      setDownloading((prev) => ({ ...prev, [key]: false }));
    }
  };

  if (!clips.length) return null;

  return (
    <section className="mt-10">
      {/* Section Header */}
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Video size={19} />
            </div>

            <h2 className="text-2xl font-bold text-white">
              Generated Clips
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            AI-selected moments ready for creative review.
          </p>
        </div>

        <span className="w-fit rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300">
          {clips.length} Clips Generated
        </span>
      </div>

      {/* Clip Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {clips.map((clip, index) => {
          const videoUrl = getVideoUrl(clip);
          const format = getSelectedFormat(clip);
          const key = getFormatKey(clip);
          const isDownloading = downloading[key];

          return (
            <article
              key={key || index}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151525] transition duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:shadow-xl hover:shadow-violet-950/20"
            >
              {/* Video Preview */}
              <div className="relative flex h-[390px] w-full items-center justify-center overflow-hidden bg-black p-3">
                {videoUrl ? (
                  <video
  key={videoUrl}
  src={videoUrl}
  controls
  preload="metadata"
  playsInline
  className="h-full w-full rounded-xl object-contain"
/>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-gray-500">
                    <Video size={42} />
                    <span className="text-xs">
                      Video unavailable
                    </span>
                  </div>
                )}

                <div className="absolute left-5 top-5 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  Clip {String(index + 1).padStart(2, "0")}
                </div>

                <div className="absolute right-5 top-5 flex items-center gap-1 rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md">
                  <Star size={13} fill="currentColor" />
                  {clip.score}/10
                </div>
              </div>

              {/* Clip Details */}
              <div className="space-y-4 p-5">
                <div>
                  <h3 className="text-base font-semibold leading-snug text-white">
                    {clip.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-400">
                    {clip.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <Video size={14} />
                    Duration: {Math.round(clip.duration)} sec
                  </div>
                </div>

                {/* Format Selector */}
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Video Format
                  </p>

                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#0F0F1C] p-1">
                    {formatOptions.map((option) => {
                      const Icon = option.icon;
                      const selected = format === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            changeFormat(clip, option.value)
                          }
                          className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[11px] font-medium transition ${
                            selected
                              ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                              : "text-gray-400 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <Icon size={16} />
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Download */}
                <button
                  type="button"
                  onClick={() => downloadVideo(clip)}
                  disabled={!videoUrl || isDownloading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDownloading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Preparing Download...
                    </>
                  ) : (
                    <>
                      <Download size={17} />
                      Download {formatOptions.find(
                        (item) => item.value === format
                      )?.label}
                    </>
                  )}
                </button>

                <button
  onClick={() =>
    navigate(
      `/video-studio/editor/${encodeURIComponent(
        clip.generatedVideo?.filename || index
      )}`,
      { state: { clip } }
    )
  }
  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
>
  <Pencil size={14} />
  Edit Clip
</button>

                {/* Hook */}
                {clip.hook && (
                  <div className="border-t border-white/10 pt-4">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                      Opening Hook
                    </p>

                    <p className="text-xs leading-relaxed text-gray-400">
                      "{clip.hook}"
                    </p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
