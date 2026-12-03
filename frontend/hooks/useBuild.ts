import { useCallback } from "react";
import useSWRMutation from "swr/mutation";
import { Command, Chunk } from "@/types/player";
import { getLanguageFromFileName } from "@/lib/utils";
import usePlayStore from "@/hooks/usePlayStore";

interface BuildRequest {
  code: string;
  language: string;
}

interface BuildResponse {
  commands?: Command[];
  error?: string;
}

export const useBuild = () => {
  const isBuilding = usePlayStore((state) => state.isBuilding);
  const setIsBuilding = usePlayStore((state) => state.setIsBuilding);
  const setChunks = usePlayStore((state) => state.setChunks);
  const setCursor = usePlayStore((state) => state.setCursor);
  const setLineNumber = usePlayStore((state) => state.setLineNumber);
  const setIsPlaying = usePlayStore((state) => state.setIsPlaying);
  const setBuildError = usePlayStore((state) => state.setBuildError);

  async function buildCommands(
    url: string,
    { arg }: { arg: BuildRequest }
  ): Promise<BuildResponse> {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(arg),
      cache: "no-store",
    });
    return res.json();
  }

  const { trigger } = useSWRMutation("/api/build", buildCommands);

  const reset = useCallback(
    (commands: Command[] = []) => {
      const chunks: Chunk[] = [
        {
          commands: [],
          lineNumber: undefined,
        },
      ];

      while (commands.length) {
        const command = commands.shift()!;
        const { key, method, args } = command;

        if (key === null && method === "delay") {
          const [lineNumber] = args;
          chunks.at(-1)!.lineNumber = lineNumber as number;
          chunks.push({
            commands: [],
            lineNumber: undefined,
          });
        } else {
          chunks.at(-1)!.commands.push(command);
        }
      }

      setChunks(chunks);
      setCursor(1);
      setLineNumber(undefined);
      setIsPlaying(false);
    },
    [setChunks, setCursor, setLineNumber, setIsPlaying]
  );

  const build = useCallback(
    async (file?: { name: string; content: string }) => {
      reset();
      if (!file || !file.content) return;

      setIsBuilding(true);
      setBuildError(undefined); // エラーをクリア

      try {
        const data = await trigger({
          code: file.content,
          language: getLanguageFromFileName(file.name),
        });
        if (data.commands) {
          reset(data.commands);
        } else {
          throw new Error(data.error || "Build failed");
        }
      } catch (error) {
        console.error("Build error: ", error);
        const errorMessage =
          error instanceof Error ? error.message : "Build failed";
        setBuildError(errorMessage);
      } finally {
        setIsBuilding(false);
      }
    },
    [reset, trigger, setIsBuilding, setBuildError]
  );

  return {
    build,
    isBuilding,
    reset,
  };
};
