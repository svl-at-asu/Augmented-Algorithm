interface ButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  reverse?: boolean;
  active?: boolean;
  children?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
}

export default function Button({
  icon,
  onClick,
  disabled = false,
  primary = false,
  reverse = false,
  active = false,
  children,
  className = "",
  type = "button",
}: ButtonProps) {
  const baseClasses =
    "flex items-center justify-center px-2 py-2 xl:px-3 xl:py-2 rounded-lg font-semibold transition-all duration-200 min-h-[24px] xl:min-h-[44px] shadow-sm hover:shadow-md focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95";

  const variantClasses = primary
    ? "bg-blue-500 text-white hover:bg-blue-600 shadow-md"
    : "bg-white text-blue-700 border-2 border-blue-700 hover:bg-blue-50";

  const activeClasses = active ? "bg-blue-600" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses} ${activeClasses} ${className}`}
    >
      <span
        className={`flex items-center ${reverse ? "flex-row-reverse" : ""}`}
      >
        {icon}
        {children && (
          <span className={reverse ? "xl:mr-2" : "xl:ml-2"}>{children}</span>
        )}
      </span>
    </button>
  );
}
