// App Bridge's <s-app-nav> for React's JSX (the app-bridge types only declare it for HTML).
import "react";
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "s-app-nav": { children?: React.ReactNode };
    }
  }
}
