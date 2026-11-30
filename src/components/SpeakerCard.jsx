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
          className="group h-full w-full flex flex-col text-left cursor-pointer rounded-xl"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-tedx-charcoal">
            {speaker.photo ? (
              <img
                src={speaker.photo}
                alt={`Portrait of ${speaker.name}`}
                loading="lazy"
                className="h-full w-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" aria-hidden="true" />
            <span className="absolute bottom-0 left-0 h-1 w-0 bg-tedx-red group-hover:w-full transition-all duration-500" aria-hidden="true" />
          </div>
          <div className="pt-4">
            <h3 className="text-white font-bold text-base sm:text-lg tracking-tight leading-snug group-hover:text-tedx-red transition-colors">
              {speaker.name}
            </h3>
            <p className="text-white/50 text-[11px] font-bold uppercase tracking-[0.12em] mt-1">{speaker.bio}</p>
            <p className="text-white/70 text-sm mt-2.5 leading-snug line-clamp-2">{speaker.talkTitle || "Talk to be announced"}</p>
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
          whatsapp: speaker.whatsapp,
          email: speaker.email,
          talkTitle: speaker.talkTitle,
          talkDescription: speaker.talkDescription,
        }}
      />
    </>
  );
}
