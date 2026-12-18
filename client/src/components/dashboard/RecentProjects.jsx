
import {
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  Play,
  ArrowUpRight,
} from "lucide-react";

function RecentProjects({ projects, onViewAll }) {
  return (
    <section>
      <div className="flex justify-between items-center mb-5">
        <div>
          <h2 className="text-xl font-bold">
            Recent Projects
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Continue working on your creative projects.
          </p>
        </div>

        <button
          onClick={onViewAll}
          className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1"
        >
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((project) => (
          <div
            key={project.title}
            className="bg-[#141421] rounded-2xl overflow-hidden border border-white/5 hover:border-violet-500/30 transition group"
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition duration-500"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#141421] to-transparent" />

              <div className="absolute top-3 right-3">
                <button className="bg-black/50 p-2 rounded-lg">
                  <MoreHorizontal size={17} />
                </button>
              </div>

              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="bg-black/60 px-2 py-1 rounded text-xs">
                  {project.duration}
                </span>

                <span className="bg-black/60 px-2 py-1 rounded text-xs">
                  {project.type}
                </span>
              </div>

              <button className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-violet-600/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <Play size={19} fill="white" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex justify-between gap-2">
                <h3 className="font-semibold">
                  {project.title}
                </h3>

                {project.status === "Completed" ? (
                  <CheckCircle2
                    size={18}
                    className="text-emerald-400 shrink-0"
                  />
                ) : (
                  <Clock3
                    size={18}
                    className="text-amber-400 shrink-0"
                  />
                )}
              </div>

              <div className="flex justify-between mt-4 text-xs text-gray-400">
                <span>
                  {project.assets} assets generated
                </span>

                <span
                  className={
                    project.status === "Completed"
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }
                >
                  {project.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecentProjects;
