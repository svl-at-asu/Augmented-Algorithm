/* eslint-disable @typescript-eslint/no-explicit-any */

import { LanguageOption, ProgrammingLanguage } from "@/types/player";
import Select from "react-select";

const languageOptions: LanguageOption[] = [
  { value: "JavaScript", label: "JavaScript" },
  { value: "Python", label: "Python" },
  // Add in the future
  // { value: "Java", label: "Java" },
  // { value: "C++", label: "C++" },
];

interface LanguageSelectorProps {
  selectedLanguage: ProgrammingLanguage;
  onLanguageChange: (language: ProgrammingLanguage) => void;
}

const LanguageSelector = ({
  selectedLanguage,
  onLanguageChange,
}: LanguageSelectorProps) => {
  // react-selectのカスタムスタイル
  const customStyles = {
    control: (provided: any) => ({
      ...provided,
      minHeight: "26px",
      height: "26px",
      backgroundColor: "#f3f4f6",
      border: "1px solid #d1d5db",
      borderRadius: "8px 0 0 8px",
      boxShadow: "none",
      "&:hover": {
        border: "1px solid #9ca3af",
        backgroundColor: "#e5e7eb",
      },
      zIndex: 30,
    }),
    valueContainer: (provided: any) => ({
      ...provided,
      height: "26px",
      padding: "0 8px",
    }),
    input: (provided: any) => ({
      ...provided,
      margin: "0px",
      fontSize: "12px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    indicatorsContainer: (provided: any) => ({
      ...provided,
      height: "26px",
    }),
    dropdownIndicator: (provided: any) => ({
      ...provided,
      padding: "0 8px",
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      fontSize: "12px",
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
      fontSize: "12px",
      fontWeight: "500",
      color: "#374151",
    }),
  };

  return (
    <div className="w-24">
      <Select
        options={languageOptions}
        value={languageOptions.find(
          (option) => option.value === selectedLanguage
        )}
        onChange={(option) => {
          onLanguageChange(option?.value as ProgrammingLanguage);
        }}
        styles={customStyles}
        isSearchable={false}
        menuPlacement="top"
      />
    </div>
  );
};

export default LanguageSelector;
