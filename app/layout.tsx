import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/playfair-display/index.css";
import "./style.css";
export const metadata = {
  title: "VERBALÉ · The Art of Expression",
  description: "A 60-day practice in precision, writing and speech.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
