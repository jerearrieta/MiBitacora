import './globals.css';
import { Poppins, Inter, Caveat } from 'next/font/google';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
});
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
});
const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-caveat',
});

export const metadata = {
  title: 'Mi Bitacora',
  description: 'Anotaciones tipo pizarra: pegá texto e imágenes libremente, guardadas por nota.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${poppins.variable} ${inter.variable} ${caveat.variable}`}>
        {children}
      </body>
    </html>
  );
}
