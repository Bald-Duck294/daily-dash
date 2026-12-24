import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export default function UserMappingLayout({ children }) {
  return (
    <div
      className={plusJakartaSans.variable}
      style={{
        fontFamily:
          "var(--font-plus-jakarta-sans), 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {children}
    </div>
  );
}
