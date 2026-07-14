import React from "react";

export function MovieCardSkeleton() {
  return (
    <div className="bg-slate-800/40 rounded-2xl overflow-hidden border border-slate-700/50 aspect-[2/3] relative animate-pulse flex flex-col justify-end p-4">
      <div className="absolute inset-0 bg-slate-700/30" />
      <div className="relative z-10 space-y-2">
        <div className="h-4 bg-slate-600/50 rounded w-3/4" />
        <div className="h-3 bg-slate-600/40 rounded w-1/2" />
        <div className="h-4 bg-slate-600/50 rounded-full w-12" />
      </div>
    </div>
  );
}

export function MovieDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Backdrop skeleton */}
      <div className="h-[300px] md:h-[450px] bg-slate-800/40 rounded-3xl overflow-hidden relative" />
      
      {/* Grid details skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 aspect-[2/3] bg-slate-800/40 rounded-2xl max-w-sm mx-auto w-full" />
        <div className="lg:col-span-2 space-y-4">
          <div className="h-10 bg-slate-800/50 rounded w-1/2" />
          <div className="h-5 bg-slate-800/40 rounded w-1/4" />
          <div className="h-40 bg-slate-800/30 rounded" />
          <div className="space-y-2">
            <div className="h-4 bg-slate-800/40 rounded w-1/3" />
            <div className="h-4 bg-slate-800/40 rounded w-1/4" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewSkeleton() {
  return (
    <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50 animate-pulse space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-slate-700/50" />
        <div className="space-y-1.5 flex-1">
          <div className="h-4 bg-slate-700/50 rounded w-1/4" />
          <div className="h-3 bg-slate-700/40 rounded w-1/6" />
        </div>
      </div>
      <div className="h-4 bg-slate-700/40 rounded w-full" />
      <div className="h-4 bg-slate-700/40 rounded w-5/6" />
    </div>
  );
}
