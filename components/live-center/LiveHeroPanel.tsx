import { Cloud, MapPin } from "lucide-react";
import Image from "next/image";

import { liveCenterMatch, type LiveCenterTeam } from "@/lib/live-center/mockData";
import { LiveMomentumBar } from "./LiveMomentumBar";
import { LiveStatCard } from "./LiveStatCard";

type LiveCenterMatch = typeof liveCenterMatch;

function scoreDisplay(match: LiveCenterMatch) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

function TeamBlock({ team, align = "left" }: { team: LiveCenterTeam; align?: "left" | "right" }) {
  return (
    <div className={`flex flex-col items-center ${align === "right" ? "lg:items-end" : "lg:items-start"}`}>
      <div className="relative h-[76px] w-[76px] overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_16px_32px_rgba(0,0,0,0.32)]">
        <Image src={team.flag} alt={`${team.name} flag`} fill sizes="76px" className="object-cover object-center" />
      </div>
      <div className="mt-4 text-[36px] font-black leading-none tracking-[-0.04em] text-white">{team.code}</div>
      <div className="mt-1 text-[17px] font-medium text-white/78">{team.name}</div>
    </div>
  );
}

export function LiveHeroPanel({ match = liveCenterMatch }: { match?: LiveCenterMatch }) {
  return (
    <section className="overflow-hidden rounded-[11px] bg-[#061523] text-white shadow-[0_24px_70px_rgba(3,18,32,0.22)]">
      <div
        className="relative min-h-[500px] bg-cover bg-center px-4 py-5 sm:px-6 lg:px-7"
        style={{ backgroundImage: "linear-gradient(180deg,rgba(4,15,27,0.72),rgba(4,15,27,0.94)),url('/assets/live-center/backgrounds/live-center-hero-stadium.png')" }}
      >
        <div className="flex flex-col gap-3 text-[13px] font-semibold text-white/78 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="rounded-[5px] bg-green/18 px-3 py-1.5 font-bold text-green">{match.minute}</span>
            <span>{match.period}</span>
          </div>
          <div className="text-center">
            <div className="font-bold text-white">{match.group}</div>
            <div className="mt-2 inline-flex items-center gap-2 text-white/78">
              <MapPin className="h-4 w-4" />
              {match.venue}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:justify-end">
            <span>{match.weather}</span>
            <Cloud className="h-4 w-4 text-white" />
            <span className="font-bold text-white">{match.temperature}</span>
          </div>
        </div>

        <div className="mt-8 grid items-center gap-6 lg:grid-cols-[1fr_360px_1fr]">
          <TeamBlock team={match.home} />
          <div className="text-center">
            <div className="text-[64px] font-black leading-none tracking-[-0.055em] text-white drop-shadow-[0_12px_26px_rgba(0,0,0,0.26)] sm:text-[76px]">
              {scoreDisplay(match)}
            </div>
            <span className="mt-4 inline-flex items-center gap-2 rounded-[5px] bg-green/18 px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.04em] text-green">
              <span className="h-2 w-2 rounded-full bg-green" />
              Source Check
            </span>
          </div>
          <TeamBlock team={match.away} align="right" />
        </div>

        <LiveMomentumBar home={match.home} away={match.away} segments={match.momentum} />

        <div className="mt-7 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          {match.stats.map((stat) => (
            <LiveStatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  );
}
