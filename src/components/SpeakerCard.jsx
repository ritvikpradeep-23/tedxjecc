import { useState } from "react";
import Reveal from "./Reveal";
import ProfileModal from "./ProfileModal";

export default function SpeakerCard({ speaker, delay = 0 }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Reveal delay={delay} className="h-full">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`View profile: ${speaker.name}`}
          className="group card-glass h-full w-full p-2.5 flex flex-col gap-3 text-left cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-tedx-red/50"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] bg-tedx-charcoal">
            {speaker.photo ? (
              <img
                src={speaker.photo}
                alt={`Portrait of ${speaker.name}`}
                loading="lazy"
                className="h-full w-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-white/30 text-4xl font-light" aria-hidden="true">
                {speaker.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/55 to-transparent" aria-hidden="true" />
          </div>
          <div className="px-1.5 pb-2">
            <h3 className="text-white font-bold text-base leading-snug">{speaker.name}</h3>
            <p className="text-tedx-red text-[11px] font-semibold uppercase tracking-[0.12em] mt-1">{speaker.bio}</p>
            {speaker.talkTitle && <p className="text-white/55 text-sm mt-2 leading-snug">{speaker.talkTitle}</p>}
          </div>
        </button>
      </Reveal>

      <ProfileModal
        isOpen={open}
        onClose={() => setOpen(false)}
        data={{
          name: speaker.name,
          photo: speaker.photo,
          roleLabel: speaker.bio,
          bio: speaker.longBio,
          linkedin: speaker.linkedin,
          instagram: speaker.instagram,
          whatsapp: speaker.whatsapp,
          email: speaker.email,
          talkTitle: speaker.talkTitle,
          talkDescription: speaker.talkDescription,
        }}
      />
    </>
  );
}
