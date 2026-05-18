import logo from "@/assets/logo.jpeg";

export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="Crepee Seven"
      className={`${className} rounded-full object-cover ring-2 ring-primary/40`}
    />
  );
}
