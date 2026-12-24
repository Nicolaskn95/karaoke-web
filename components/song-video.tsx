"use client";

import { useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import type { Music } from "@/app/page";
import { translations } from "@/lib/i18n";

interface SongVideoOption {
  videoId: string;
  title: string;
  channel: string;
}

interface SongVideoProps {
  music: Music;
}

export default function SongVideo({ music }: SongVideoProps) {
  const [videos, setVideos] = useState<SongVideoOption[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const t = translations["pt"];

  useEffect(() => {
    const controller = new AbortController();
    setVideos([]);
    setCurrentIndex(0);
    setIsLoading(true);

    const fetchVideos = async () => {
      try {
        const response = await fetch(
          `/api/musics/${encodeURIComponent(music.id)}/video`,
          { signal: controller.signal }
        );
        if (response.ok) {
          const data = await response.json();
          setVideos(data.videos || []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.log("Erro ao buscar vídeo:", err);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    fetchVideos();
    return () => controller.abort();
  }, [music.id]);

  const video = videos[currentIndex];
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${music.artista} ${music.musica}`
  )}`;

  if (!isLoading && !video) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 md:px-6 py-3 bg-gray-50 border-b border-gray-200/50 flex-shrink-0">
        <p className="text-xs md:text-sm text-gray-600">{t.videoNotAvailable}</p>
        <a
          href={youtubeSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {t.searchOnYoutube}
        </a>
      </div>
    );
  }

  return (
    <div className="flex-shrink-0 bg-black">
      {/* Limita a altura a ~35% da tela para sobrar espaço para a letra */}
      <div className="w-full max-w-[calc(35vh*16/9)] min-h-[200px] aspect-video mx-auto flex items-center justify-center">
        {video ? (
          <iframe
            key={video.videoId}
            src={`https://www.youtube.com/embed/${video.videoId}?playsinline=1&rel=0`}
            title={video.title}
            className="w-full h-full min-h-[200px] border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="text-center">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin mx-auto mb-3"></div>
            <p className="text-white/80 text-sm">{t.loadingVideo}</p>
          </div>
        )}
      </div>

      {video && (
        <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-2 bg-gray-50 border-b border-gray-200/50">
          <p className="min-w-0 truncate text-xs text-gray-600" title={video.title}>
            {video.title} · {video.channel}
          </p>
          {videos.length > 1 && (
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % videos.length)}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.anotherVideo} ({currentIndex + 1}/{videos.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
