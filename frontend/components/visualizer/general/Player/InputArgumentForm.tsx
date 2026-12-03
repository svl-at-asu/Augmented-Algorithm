/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect, useMemo } from "react";
import { RefreshCcw, Camera, X, Loader, AlertCircle } from "lucide-react";
import Select from "react-select";
import useCodeStore from "@/hooks/useCodeStore";
import usePlayStore from "@/hooks/usePlayStore";
import { getLanguageFromFileName } from "@/lib/utils";
import Button from "@/components/common/Button";

interface InputArgumentFormProps {
  className?: string;
}

interface InputVariable {
  name: string;
  value: string;
  line: string;
}

export default function InputArgumentForm({
  className = "",
}: InputArgumentFormProps) {
  const [error, setError] = useState<string>("");
  const [isValidating, setIsValidating] = useState(false);
  const [includeInput, setIncludeInput] = useState(false);
  const [inputVariables, setInputVariables] = useState<InputVariable[]>([]);
  const [selectedVariable, setSelectedVariable] = useState<string>("");
  const [internalArgInput, setInternalArgInput] = useState<string>("");

  const files = useCodeStore((state) => state.files);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const updateFileContent = useCodeStore((state) => state.updateFileContent);
  const selectMode = usePlayStore((state) => state.selectMode);
  const setSelectMode = usePlayStore((state) => state.setSelectMode);
  const argInput = usePlayStore((state) => state.argInput);
  const setArgInput = usePlayStore((state) => state.setArgInput);

  const editingFile = useMemo(
    () => files.find((file) => file.key === editingFileKey),
    [files, editingFileKey]
  );

  const detectLanguage = (): string => {
    if (!editingFile) return "javascript";
    return getLanguageFromFileName(editingFile.name);
  };

  const getCommentPattern = (language: string): RegExp => {
    const commentSymbol = language === "python" ? "#" : "//";
    return new RegExp(
      `${commentSymbol}\\s*input\\s*\\{([\\s\\S]*?)\\s*${commentSymbol}\\s*\\}`
    );
  };

  const generateCommentSection = (
    language: string,
    content: string
  ): string => {
    const commentSymbol = language === "python" ? "#" : "//";
    return `${commentSymbol} input {\n${content}\n${commentSymbol}  }`;
  };

  // コードからinputセクションの変数を抽出
  const extractInputVariables = (content: string): InputVariable[] => {
    const language = detectLanguage();
    const commentPattern = getCommentPattern(language);
    const inputMatch = content.match(commentPattern);

    if (!inputMatch) return [];

    const inputSection = inputMatch[1];
    const lines = inputSection.split("\n").filter((line) => line.trim() !== "");
    const variables: InputVariable[] = [];

    for (const line of lines) {
      // 変数代入文を解析
      const match = line.match(
        /^(\s*)(?:(?:const|let|var)\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+?)(?:\s*;?\s*|(?:\s*#.*)?)$/
      );

      if (match) {
        const [, , variableName, value] = match;
        variables.push({
          name: variableName,
          value: value.trim(),
          line: line.trim(),
        });
      }
    }

    return variables;
  };

  const validateInput = (value: string): boolean => {
    try {
      // Randomizeが含まれる場合はOKとする
      if (value.includes("Randomize")) {
        return true;
      }

      // 配列記号が含まれている場合は配列として処理
      if (value.includes("[") || value.includes("]")) {
        // 既存のJSON配列形式をチェック
        if (value.startsWith("[") && value.endsWith("]")) {
          try {
            const parsed = JSON.parse(value);
            if (!Array.isArray(parsed)) {
              setError("Input must be an array");
              return false;
            }

            // 2D配列かどうかをチェック
            const is2DArray = parsed.length > 0 && Array.isArray(parsed[0]);

            if (is2DArray) {
              // 2D配列の場合
              for (let i = 0; i < parsed.length; i++) {
                if (!Array.isArray(parsed[i])) {
                  setError("2D array must contain only arrays");
                  return false;
                }
                for (let j = 0; j < parsed[i].length; j++) {
                  if (
                    parsed[i][j] === null ||
                    typeof parsed[i][j] !== "number"
                  ) {
                    setError(
                      "2D array must contain only numbers (null values are not allowed)"
                    );
                    return false;
                  }
                }
              }
            } else {
              // 1D配列の場合
              const validNumbers = parsed.filter(
                (item) => item !== null && typeof item === "number"
              );
              if (validNumbers.length !== parsed.length) {
                setError(
                  "Array must contain only numbers (null values are not allowed)"
                );
                return false;
              }
            }
            return true;
          } catch {
            setError("Invalid JSON array format");
            return false;
          }
        } else {
          setError("Array brackets must be properly formatted");
          return false;
        }
      }

      // カンマが含まれている場合は配列として処理
      if (value.includes(",")) {
        const numbers = value.split(",").map((s) => s.trim());
        if (numbers.length === 0) {
          setError("Input must be an array of numbers");
          return false;
        }

        for (const num of numbers) {
          if (num === "") {
            setError("Not include empty value");
            return false;
          }
          if (isNaN(Number(num))) {
            setError("Not include non-number value");
            return false;
          }
        }
        return true;
      } else {
        // カンマが含まれていない場合は単一の数値として処理
        if (value.trim() === "") {
          setError("Input must be a number");
          return false;
        }
        if (isNaN(Number(value.trim()))) {
          setError("Input must be a number");
          return false;
        }
        return true;
      }
    } catch {
      setError("Invalid input format");
      return false;
    }
  };

  const updateContent = (newValue: string) => {
    if (!editingFile || !selectedVariable) return;

    const content = editingFile.content;
    const language = detectLanguage();
    const commentPattern = getCommentPattern(language);

    // inputセクションを探す
    const inputMatch = content.match(commentPattern);
    if (!inputMatch) return;

    const inputSection = inputMatch[1];
    const lines = inputSection.split("\n").filter((line) => line.trim() !== "");

    // 選択された変数の行を更新
    const updatedLines = lines.map((line) => {
      const match = line.match(
        /^(\s*)(?:(?:const|let|var)\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+?)(?:\s*;?\s*|(?:\s*#.*)?)$/
      );

      if (match && match[2] === selectedVariable) {
        const [, spaces, variableName, , trailing] = match;
        const semicolon = trailing && trailing.includes(";") ? ";" : "";
        return `${spaces}${variableName} = ${newValue}${semicolon}`;
      }
      return line;
    });

    const updatedInputSection = updatedLines.join("\n");
    const updatedCommentSection = generateCommentSection(
      language,
      updatedInputSection
    );
    const updatedContent = content.replace(
      inputMatch[0],
      updatedCommentSection
    );

    updateFileContent(editingFileKey, updatedContent);
  };

  // react-selectのカスタムスタイル
  const customStyles = {
    control: (provided: any) => ({
      ...provided,
      minHeight: "32px",
      height: "32px",
      backgroundColor: "white",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      boxShadow: "none",
      "&:hover": {
        border: "1px solid #9ca3af",
        backgroundColor: "#f9fafb",
      },
      "&:focus-within": {
        border: "1px solid #3b82f6",
        boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)",
      },
    }),
    valueContainer: (provided: any) => ({
      ...provided,
      height: "32px",
      padding: "0 8px",
    }),
    input: (provided: any) => ({
      ...provided,
      margin: "0px",
      fontSize: "14px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    indicatorsContainer: (provided: any) => ({
      ...provided,
      height: "32px",
    }),
    dropdownIndicator: (provided: any) => ({
      ...provided,
      padding: "0 8px",
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      fontSize: "14px",
      padding: "8px 12px",
      backgroundColor: state.isSelected ? "#dbeafe" : "white",
      color: state.isSelected ? "#1d4ed8" : "#374151",
      "&:hover": {
        backgroundColor: state.isSelected ? "#dbeafe" : "#f9fafb",
      },
    }),
    menu: (provided: any) => ({
      ...provided,
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      zIndex: 30,
    }),
    singleValue: (provided: any) => ({
      ...provided,
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151",
    }),
  };

  const handleVariableSelect = (variableName: string) => {
    if (selectedVariable && internalArgInput) {
      if (!validateInput(internalArgInput)) {
        return;
      }
      handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    }

    setSelectedVariable(variableName);
    const variable = inputVariables.find((v) => v.name === variableName);
    if (variable) {
      setInternalArgInput(variable.value);
    }
  };

  // フォーム送信処理
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    setError("");

    if (!validateInput(internalArgInput)) {
      setIsValidating(false);
      return;
    }

    // カンマが含まれている場合のみ配列形式に正規化
    let normalizedValue = internalArgInput;
    if (normalizedValue.includes(",") && !normalizedValue.includes("[")) {
      const numbers = internalArgInput.split(",").map((s) => Number(s.trim()));
      normalizedValue = JSON.stringify(numbers);
    }

    updateContent(normalizedValue);
    setIsValidating(false);
  };

  const handleCaptureButtonClick = () => {
    if (selectMode === "capture") {
      setSelectMode("standby");
    } else {
      setSelectMode("capture");
    }
  };

  // inputセクションの検出と変数の抽出
  useEffect(() => {
    const content = editingFile?.content;
    if (content) {
      const variables = extractInputVariables(content);
      setInputVariables(variables);

      if (variables.length > 0) {
        setIncludeInput(true);
        // 最初の変数を選択
        if (
          !selectedVariable ||
          !variables.find((v) => v.name === selectedVariable)
        ) {
          setSelectedVariable(variables[0].name);
          setInternalArgInput(variables[0].value);
        }
      } else {
        setIncludeInput(false);
        setSelectedVariable("");
      }
    } else {
      setIncludeInput(false);
      setSelectedVariable("");
    }
  }, [editingFile]);

  // argInputが変わった時に、internalArgInputをargInputと同期する
  useEffect(() => {
    console.log("argInput", argInput);
    if (argInput) {
      setInternalArgInput(argInput);
    }
    setArgInput("");
  }, [argInput]);

  if (!editingFile || !includeInput) {
    return null;
  }

  return (
    <div
      className={`xl:bg-white xl:rounded-2xl xl:shadow-sm xl:border xl:border-gray-300 xl:p-3 ${className}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center space-x-4 items-start">
          {/* Variable Selector */}
          {inputVariables.length > 1 ? (
            <div className="w-24">
              <Select
                options={inputVariables.map((variable) => ({
                  value: variable.name,
                  label: variable.name,
                }))}
                value={{
                  value: selectedVariable,
                  label: selectedVariable,
                }}
                onChange={(option) => {
                  if (option) {
                    handleVariableSelect(option.value);
                  }
                }}
                styles={{
                  ...customStyles,
                  control: (provided: any) => ({
                    ...customStyles.control(provided),
                    minHeight: "32px",
                    height: "32px",
                    "@media (min-width: 1280px)": {
                      minHeight: "40px",
                      height: "40px",
                    },
                  }),
                  valueContainer: (provided: any) => ({
                    ...customStyles.valueContainer(provided),
                    height: "32px",
                    "@media (min-width: 1280px)": {
                      height: "40px",
                    },
                  }),
                  indicatorsContainer: (provided: any) => ({
                    ...customStyles.indicatorsContainer(provided),
                    height: "32px",
                    "@media (min-width: 1280px)": {
                      height: "40px",
                    },
                  }),
                }}
                isSearchable={false}
                menuPlacement="bottom"
              />
            </div>
          ) : (
            <label
              htmlFor="input-d"
              className="block text-sm font-medium text-gray-700 h-8 xl:h-10 flex items-center"
            >
              {selectedVariable}
            </label>
          )}
          <div className="flex-1 w-full flex-col">
            <input
              id="input-d"
              type="text"
              value={internalArgInput}
              onChange={(e) => {
                setInternalArgInput(e.target.value);
                setError("");
              }}
              placeholder="Example: [10, 9, 8, 7, 6] or 10, 9, 8, 7, 6"
              className={`w-full px-3 py-2 h-8 xl:h-10 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 text-black ${
                error ? "border-red-300 bg-red-50" : "border-gray-300 bg-white"
              }`}
            />
            {error && (
              <div className="mt-1 flex items-center text-xs text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {error}
              </div>
            )}
          </div>
          <Button
            type="button"
            onClick={() => handleCaptureButtonClick()}
            icon={
              selectMode === "capture" ? (
                <X className="w-4 h-4" />
              ) : selectMode === "ocr" ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )
            }
            primary
          >
            <span className="hidden xl:inline">
              {selectMode === "capture"
                ? "Cancel"
                : selectMode === "ocr"
                ? "Detecting..."
                : "Capture"}
            </span>
          </Button>
          <Button
            type="submit"
            icon={<RefreshCcw className="w-4 h-4" />}
            onClick={() => {}}
            primary
            disabled={isValidating}
          >
            <span className="hidden xl:inline">
              {isValidating ? "Updating..." : "Update"}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}
