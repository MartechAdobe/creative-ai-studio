
import { Video, Image, Sparkles, WandSparkles } from "lucide-react";

const categories = [
  {
    icon: Video,
    title: "Short Videos",
    desc: "AI-selected highlights",
  },
  {
    icon: Image,
    title: "Thumbnails",
    desc: "Eye-catching visuals",
  },
  {
    icon: Sparkles,
    title: "Social Posts",
    desc: "Ready-to-publish copy",
  },
  {
    icon: WandSparkles,
    title: "Quote Cards",
    desc: "Key video insights",
  },
];

function OutputCategories() {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold mb-5">
        What you can create
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-[#141421] border border-white/5 rounded-2xl p-5 hover:bg-[#1B1B2B] transition"
            >
              <Icon
                className="text-violet-400 mb-4"
                size={25}
              />

              <h3 className="font-semibold text-sm">
                {item.title}
              </h3>

              <p className="text-xs text-gray-500 mt-2">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default OutputCategories;
