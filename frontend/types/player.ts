export interface Command {
  key: string | null;
  method: string;
  args: string[] | number[];
}

export interface Chunk {
  commands: Command[];
  lineNumber?: number;
}

export interface PlayerState {
  chunks: Chunk[];
  cursor: number;
}

export interface CurrentState {
  editingFile?: {
    name: string;
    content: string;
  };
  shouldBuild: boolean;
}

export type ProgrammingLanguage = "JavaScript" | "Python" | "Java" | "C++";

export type LanguageOption = {
  value: ProgrammingLanguage;
  label: string;
};

export type AceEditorInstance = {
  resize: () => void;
  editor: {
    getSession: () => {
      getLength: () => number;
      getLine: (row: number) => string;
      addFold: (
        placeholder: string,
        range: { start: { row: number }; end: { row: number } }
      ) => void;
      getFoldWidgetRange: (
        row: number
      ) => { start: { row: number }; end: { row: number } } | null;
    };
    resize: () => void;
  };
};

export type BuildRequest = {
  code: string;
  language: string;
};

export type BuildResponse = {
  commands?: Command[];
  error?: string;
};
