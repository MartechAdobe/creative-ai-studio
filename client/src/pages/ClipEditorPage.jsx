
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Scissors,
  Captions,
  Type,
  Smartphone,
  Monitor,
  Square,
  Download,
  Save,
  Sparkles,
  Volume2,
} from "lucide-react";

const API_BASE = "http://localhost:5000";

export default function ClipEditorPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clipId } = useParams();

  const getSavedClip = () => {
  if (location.state?.clip) {
    return location.state.clip;
  }

  try {
    const savedClips = JSON.parse(
      sessionStorage.getItem("creativeStudioClips") || "[]"
    );

    return savedClips.find(
      (item) =>
        item.generatedVideo?.filename === clipId ||
        item.verticalVideo?.filename === clipId ||
        item.subtitledVideo?.filename === clipId
    ) || null;
  } catch {
    return null;
  }
};

const [clip, setClip] = useState(getSavedClip);

  const [title, setTitle] = useState(clip?.title || "");
  const [hook, setHook] = useState(clip?.hook || "");
  const [startTime, setStartTime] = useState(clip?.startTime || 0);
  const [endTime, setEndTime] = useState(clip?.endTime || 30);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [subtitleText, setSubtitleText] = useState("Edit your subtitle here");
  const [subtitleColor, setSubtitleColor] = useState("#FFFFFF");


  const [saveMessage, setSaveMessage] = useState("");

const saveDraft = () => {
  if (!clip) return;

  try {
    const updatedClip = {
      ...clip,
      title,
      hook,
      edited: true,
      updatedAt: new Date().toISOString(),
    };

    const savedClips = JSON.parse(
      sessionStorage.getItem("creativeStudioClips") || "[]"
    );

    const updatedClips = savedClips.map((item) => {
      const isSameClip =
        item.generatedVideo?.filename ===
        clip.generatedVideo?.filename;

      return isSameClip ? updatedClip : item;
    });

    sessionStorage.setItem(
      "creativeStudioClips",
      JSON.stringify(updatedClips)
    );

    sessionStorage.setItem(
      "creativeStudioClipsVideo",
      sessionStorage.getItem("creativeStudioVideo")
        ? JSON.parse(
            sessionStorage.getItem("creativeStudioVideo")
          ).filename
        : ""
    );

    setClip(updatedClip);
    setSaveMessage("Draft saved successfully!");
  } catch (error) {
    console.error("Draft save error:", error);
    setSaveMessage("Unable to save draft.");
  }
};

  const videoUrl = clip?.subtitledVideo?.url
    ? `${API_BASE}${clip.subtitledVideo.url}`
    : clip?.verticalVideo?.url
    ? `${API_BASE}${clip.verticalVideo.url}`
    : clip?.generatedVideo?.url
    ? `${API_BASE}${clip.generatedVideo.url}`
    : "";

  if (!clip) {
    return (
      <div className="min-h-screen bg-[#0B0B14] p-8 text-white">
        <button
          onClick={() => navigate("/video-studio")}
          className="mb-8 flex items-center gap-2 text-violet-300"
        >
          <ArrowLeft size={18} />
          Back to Video Studio
        </button>

        <h1 className="text-2xl font-bold">Clip not loaded</h1>
        <p className="mt-2 text-gray-400">
          Please return to Video Studio and open the editor from a generated clip.
        </p>
      </div>
    );
  }

  const duration = Math.max(0, endTime - startTime);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-white">

      {/* Editor Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/video-studio")}
            className="rounded-lg border border-white/10 p-2 text-gray-300 hover:bg-white/5"
            aria-label="Back to Video Studio"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="font-bold">Clip Editor</h1>
            <p className="text-xs text-gray-500">
              Creative AI Studio / Editing Workspace
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
  onClick={saveDraft}
  className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
>
  <Save size={16} />
  Save Draft
</button>

          <button
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500"
            onClick={() => alert("Video export will be connected in the next step.")}
          >
            <Download size={16} />
            Export
          </button>
          {saveMessage && (
  <p className="text-xs text-emerald-400">
    {saveMessage}
  </p>
)}
        </div>
      </header>

      {/* Editor Workspace */}
      <main className="grid min-h-[calc(100vh-73px)] grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)_300px]">

        {/* Left Panel */}
        <aside className="space-y-6 border-b border-white/10 p-5 xl:border-b-0 xl:border-r">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
              Clip Details
            </p>

            <label className="mb-2 block text-sm text-gray-400">
              Clip title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#171727] p-3 text-sm outline-none focus:border-violet-500"
            />

            <label className="mb-2 mt-5 block text-sm text-gray-400">
              Opening hook
            </label>
            <textarea
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              rows={4}
              className="w-full resize-none rounded-lg border border-white/10 bg-[#171727] p-3 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
              Aspect Ratio
            </p>

            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "9:16", label: "Vertical", icon: Smartphone },
                { value: "1:1", label: "Square", icon: Square },
                { value: "16:9", label: "Landscape", icon: Monitor },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.value}
                    onClick={() => setAspectRatio(item.value)}
                    className={`rounded-lg border p-3 text-center ${
                      aspectRatio === item.value
                        ? "border-violet-500 bg-violet-500/15 text-violet-300"
                        : "border-white/10 text-gray-400 hover:bg-white/5"
                    }`}
                  >
                    <Icon size={20} className="mx-auto mb-2" />
                    <span className="text-xs">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
              Editing Tools
            </p>

            {[
              [Scissors, "Trim Clip"],
              [Captions, "Subtitles"],
              [Type, "Text & Titles"],
              [Volume2, "Audio"],
              [Sparkles, "AI Enhancements"],
            ].map(([Icon, label]) => (
              <div
                key={label}
                className="mb-2 flex items-center gap-3 rounded-lg border border-white/5 p-3 text-sm text-gray-300"
              >
                <Icon size={17} className="text-violet-400" />
                {label}
              </div>
            ))}
          </div>
        </aside>

        {/* Center Preview and Timeline */}
        <section className="flex min-w-0 flex-col gap-6 p-5 md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Preview Canvas</h2>
              <p className="mt-1 text-xs text-gray-500">
                {clip.title}
              </p>
            </div>

            <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
              {aspectRatio}
            </span>
          </div>

          <div className="flex min-h-[420px] flex-1 items-center justify-center rounded-2xl border border-white/10 bg-[#080810] p-5">
            {videoUrl ? (
              <video
                src={videoUrl}
                controls
                className={`max-h-[520px] rounded-xl bg-black object-contain ${
                  aspectRatio === "9:16"
                    ? "aspect-[9/16] w-auto"
                    : aspectRatio === "1:1"
                    ? "aspect-square w-full max-w-[420px]"
                    : "aspect-video w-full max-w-[800px]"
                }`}
              />
            ) : (
              <div className="text-center text-gray-500">
                <Play size={40} className="mx-auto mb-3" />
                Preview unavailable
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-white/10 bg-[#151525] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-semibold">Timeline</h3>
              <span className="text-xs text-gray-400">
                Clip duration: {duration.toFixed(1)} sec
              </span>
            </div>

            <div className="mb-6 h-14 overflow-hidden rounded-lg border border-violet-500/30 bg-violet-500/10">
              <div className="flex h-full items-center justify-center gap-2 text-xs text-violet-300">
                <VideoIcon />
                Video Track
              </div>
            </div>

            <label className="mb-2 block text-xs text-gray-400">
              Start time: {Number(startTime).toFixed(2)} sec
            </label>
            <input
              type="range"
              min={clip.startTime}
              max={clip.endTime}
              step="0.1"
              value={startTime}
              onChange={(e) => {
                setStartTime(Math.min(Number(e.target.value), endTime));
              }}
              className="mb-5 w-full accent-violet-500"
            />

            <label className="mb-2 block text-xs text-gray-400">
              End time: {Number(endTime).toFixed(2)} sec
            </label>
            <input
              type="range"
              min={clip.startTime}
              max={clip.endTime}
              step="0.1"
              value={endTime}
              onChange={(e) => {
                setEndTime(Math.max(Number(e.target.value), startTime));
              }}
              className="w-full accent-violet-500"
            />
          </div>
        </section>

        {/* Right Properties Panel */}
        <aside className="space-y-6 border-t border-white/10 p-5 xl:border-l xl:border-t-0">
          <div>
            <h3 className="mb-4 font-semibold">Subtitle Settings</h3>

            <label className="mb-2 block text-sm text-gray-400">
              Subtitle preview text
            </label>
            <textarea
              value={subtitleText}
              onChange={(e) => setSubtitleText(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-[#171727] p-3 text-sm outline-none focus:border-violet-500"
            />

            <label className="mb-2 mt-4 block text-sm text-gray-400">
              Text color
            </label>
            <input
              type="color"
              value={subtitleColor}
              onChange={(e) => setSubtitleColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-[#171727] p-1"
            />

            <div className="mt-4 rounded-xl bg-black p-5 text-center">
              <span
                className="text-sm font-bold"
                style={{ color: subtitleColor }}
              >
                {subtitleText}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#171727] p-4">
            <p className="text-sm font-semibold">Selected Clip</p>
            <p className="mt-2 break-all text-xs text-gray-400">
              {clip.generatedVideo?.filename || clipId}
            </p>
            <p className="mt-3 text-xs text-gray-500">
              Original AI score: {clip.score}/10
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}

function VideoIcon() {
  return <Play size={15} />;
}
