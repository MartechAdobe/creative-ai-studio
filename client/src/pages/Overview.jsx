
import StatsCards from "../components/dashboard/StatsCards";
import RecentProjects from "../components/dashboard/RecentProjects";
import OutputCategories from "../components/dashboard/OutputCategories";

import { Sparkles, Video, Image, WandSparkles } from "lucide-react";

const projects = [
  {
    title: "Marketing Webinar",
    type: "Webinar",
    duration: "24:35",
    assets: 12,
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=600",
  },
  {
    title: "Product Walkthrough",
    type: "Product Demo",
    duration: "12:18",
    assets: 0,
    status: "Processing",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
  },
  {
    title: "Brand Campaign",
    type: "Marketing",
    duration: "08:42",
    assets: 8,
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?w=600",
  },
];

export default function Overview() {
  return (
    <div className="space-y-9">

      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#252052] via-[#171735] to-[#111827] p-7 md:p-10">

        <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[100px]" />

        <div className="relative z-10 max-w-2xl">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-300">
            <Sparkles size={14} />
            AI-POWERED CREATIVE WORKSPACE
          </div>

          <h1 className="text-3xl font-bold leading-tight md:text-5xl">
            One video.
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              Endless possibilities.
            </span>
          </h1>

          <p className="mt-5 max-w-lg leading-relaxed text-gray-400">
            Transform your videos into short clips, social posts,
            thumbnails and complete creative campaigns with AI.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="/video-studio"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold shadow-lg shadow-violet-900/30 transition hover:bg-violet-500"
            >
              <Video size={18} />
              Open Video Studio
            </a>

            <a
              href="/creative-assets"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold transition hover:bg-white/10"
            >
              <Image size={18} />
              Explore Creative Assets
            </a>
          </div>
        </div>

        <div className="absolute right-12 top-1/2 hidden h-56 w-56 -translate-y-1/2 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl xl:flex">
          <div className="text-center">
            <WandSparkles
              size={65}
              className="mx-auto text-violet-300"
            />
            <p className="mt-4 font-semibold">
              AI Magic Starts Here
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Upload · Analyze · Create
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <StatsCards />

      {/* Recent Projects */}
      <RecentProjects projects={projects} />

      {/* Output Categories */}
      <OutputCategories />

    </div>
  );
}
