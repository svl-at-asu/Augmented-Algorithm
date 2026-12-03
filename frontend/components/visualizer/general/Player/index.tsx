"use client";

import { useEffect, useCallback, useMemo } from "react";
import { Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/common/Button";
import SpeedController from "./SpeedController";
import ProgressBar from "./ProgressBar";
import InputArgumentForm from "./InputArgumentForm";
import usePlayStore from "@/hooks/usePlayStore";
import useCodeStore from "@/hooks/useCodeStore";
import BuildButton from "./BuildButton";
import { useBuild } from "@/hooks/useBuild";

export default function Player({ className = "" }: { className?: string }) {
  const chunks = usePlayStore((state) => state.chunks);
  const cursor = usePlayStore((state) => state.cursor);
  const speed = usePlayStore((state) => state.speed);
  const isPlaying = usePlayStore((state) => state.isPlaying);
  const setCursor = usePlayStore((state) => state.setCursor);
  const setIsPlaying = usePlayStore((state) => state.setIsPlaying);
  const setSpeed = usePlayStore((state) => state.setSpeed);
  const incrementCursor = usePlayStore((state) => state.incrementCursor);
  const decrementCursor = usePlayStore((state) => state.decrementCursor);

  const files = useCodeStore((state) => state.files);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);

  const editingFile = useMemo(
    () => files.find((file) => file.key === editingFileKey),
    [files, editingFileKey]
  );

  const { build } = useBuild();

  const isValidCursor = useCallback(
    (newCursor: number) => {
      return 1 <= newCursor && newCursor <= chunks.length;
    },
    [chunks.length]
  );

  const prev = () => {
    setIsPlaying(false);
    if (!isValidCursor(cursor - 1)) return;
    decrementCursor();
  };

  const next = () => {
    setIsPlaying(false);
    if (!isValidCursor(cursor + 1)) return;
    incrementCursor();
  };

  const handleChangePlay = () => {
    // cursorが最後の状態でPlayボタンを押した場合、cursorを0に戻して再生開始
    if (!isPlaying && cursor >= chunks.length) {
      setCursor(1); // cursorは1から始まるため、1に設定
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleChangeSpeed = (newSpeed: number) => {
    setSpeed(newSpeed);
  };

  const handleChangeProgress = (progress: number) => {
    const cursor = Math.max(
      1,
      Math.min(chunks.length - 1, Math.round(progress * chunks.length))
    );
    setIsPlaying(false);
    setCursor(cursor);
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    const interval = 4000 / Math.pow(Math.E, speed);
    if (isPlaying) {
      intervalId = setInterval(() => {
        // 次のカーソル位置が有効範囲外の場合、再生を停止
        if (!isValidCursor(cursor + 1)) {
          setIsPlaying(false);
          return;
        }
        incrementCursor();
      }, interval);
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isPlaying, speed, incrementCursor, cursor, isValidCursor, setIsPlaying]);

  useEffect(() => {
    if (isPlaying && !isValidCursor(cursor)) {
      setIsPlaying(false);
    }
  }, [cursor, isPlaying, isValidCursor, setIsPlaying]);

  useEffect(() => {
    build(editingFile);
  }, [editingFile, build]);

  return (
    <div
      className={`space-y-2 h-full flex flex-col justify-around ${className}`}
    >
      {/* Input Argument Form */}
      <InputArgumentForm />

      {/* Player Controls */}
      <div className="flex items-center space-x-4 xl:p-3 xl:bg-white xl:rounded-2xl xl:shadow-sm xl:border xl:border-gray-300">
        <BuildButton />

        <Button
          icon={
            isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )
          }
          primary
          active
          onClick={handleChangePlay}
        >
          {/* <span className="hidden md:inline">{isPlaying ? "Pause" : "Play"}</span> */}
        </Button>

        <Button
          icon={<ChevronLeft className="w-4 h-4" />}
          primary
          disabled={!isValidCursor(cursor - 1)}
          onClick={prev}
        >
          {/* <span className="hidden md:inline">Prev</span> */}
        </Button>

        <div className="flex-1 w-full">
          <ProgressBar
            current={cursor}
            total={chunks.length}
            onChangeProgress={handleChangeProgress}
            className="w-full"
          />
        </div>

        <Button
          icon={<ChevronRight className="w-4 h-4" />}
          // reverse
          primary
          disabled={!isValidCursor(cursor + 1)}
          onClick={next}
        >
          {/* <span className="hidden md:inline">Next</span> */}
        </Button>

        <SpeedController speed={speed} onChangeSpeed={handleChangeSpeed} />
      </div>
    </div>
  );
}
