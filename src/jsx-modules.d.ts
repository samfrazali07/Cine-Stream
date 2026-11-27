declare module "*.jsx" {
  import type { FC, ReactNode } from "react";

  const Component: FC<any>;
  export default Component;
  export const ThemeProvider: FC<{ children?: ReactNode }>;
  export const FavoritesProvider: FC<{ children?: ReactNode }>;
  export const ToastViewport: FC;
  export const BackToTop: FC;
}
