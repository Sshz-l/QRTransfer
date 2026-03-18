import { useState } from "react";
import { QrCode, ScanLine } from "lucide-react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { Card, GhostButton, Input } from "@/components/ui";

type ScanPanelProps = {
  onScan: (value: string) => void;
};

export function ScanPanel({ onScan }: ScanPanelProps) {
  const [manualValue, setManualValue] = useState("");
  const [scannerEnabled, setScannerEnabled] = useState(false);

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
            Scan Input
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            扫码或直接粘贴支付码
          </h2>
        </div>
        <div className="rounded-2xl bg-amber-100 p-3 text-[color:var(--color-accent)]">
          <QrCode size={22} />
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[color:var(--color-line)] bg-slate-950/92">
        {scannerEnabled ? (
          <Scanner
            onScan={(result) => {
              const first = result[0]?.rawValue;
              if (first) onScan(first);
            }}
            onError={(error) => {
              console.error(error);
            }}
            formats={["qr_code"]}
            components={{ audio: false, finder: true }}
            styles={{
              container: { width: "100%" },
              video: { width: "100%", minHeight: 300, objectFit: "cover" },
            }}
          />
        ) : (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center text-white">
            <ScanLine size={32} />
            <div>
              <p className="text-lg font-bold">摄像头待开启</p>
              <p className="mt-2 text-sm text-slate-300">
                打开后可直接扫描商户二维码，适合线下付款场景。
              </p>
            </div>
            <GhostButton
              className="border-white/15 bg-white/10 text-white hover:bg-white/15"
              onClick={() => setScannerEnabled(true)}
            >
              开启摄像头
            </GhostButton>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700">
          手动粘贴二维码内容
        </label>
        <Input
          value={manualValue}
          onChange={(event) => setManualValue(event.target.value)}
          placeholder="例如 ethereum:0xabc...@1?value=0.01&memo=Coffee"
        />
        <GhostButton
          className="w-full"
          onClick={() => onScan(manualValue)}
          disabled={!manualValue.trim()}
        >
          解析支付码
        </GhostButton>
      </div>
    </Card>
  );
}
