declare module "@yudiel/react-qr-scanner" {
  import type { CSSProperties, ReactNode } from "react";

  export type DetectedBarcode = {
    rawValue: string;
    format?: string;
  };

  export function Scanner(props: {
    onScan: (detectedCodes: DetectedBarcode[]) => void;
    onError?: (error: unknown) => void;
    formats?: string[];
    components?: {
      audio?: boolean;
      finder?: boolean;
      tracker?: boolean;
      torch?: boolean;
      zoom?: boolean;
    };
    styles?: {
      container?: CSSProperties;
      video?: CSSProperties;
    };
    children?: ReactNode;
  }): JSX.Element;
}
