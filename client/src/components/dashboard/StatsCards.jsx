
import {
  FolderOpen,
  Image,
  Video,
  Clock3,
} from "lucide-react";

const stats = [
  {
    label: "Total Projects",
    value: "12",
    icon: FolderOpen,
    color: "text-blue-400",
  },
  {
    label: "Assets Generated",
    value: "48",
    icon: Image,
    color: "text-violet-400",
  },
  {
    label: "Videos Processed",
    value: "08",
    icon: Video,
    color: "text-cyan-400",
  },
  {
    label: "Time Saved",
    value: "16 hrs",
    icon: Clock3,
    color: "text-emerald-400",
  },
];

function StatsCards() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="bg-[#141421] border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 transition"
          >
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-400">
                {stat.label}
              </p>
              <Icon size={19} className={stat.color} />
            </div>

            <h3 className="text-3xl font-bold mt-4">
              {stat.value}
            </h3>
          </div>
        );
      })}
    </section>
  );
}

export default StatsCards;
