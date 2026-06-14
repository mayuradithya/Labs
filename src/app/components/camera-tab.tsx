import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RefreshCw } from "lucide-react";

export function CameraTab() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>("");
  const [started, setStarted] = useState(false);

  const startCamera = async (deviceId?: string) => {
    try {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      const s = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
        audio: false,
      });
      setStream(s);
      setError(null);
      setStarted(true);
      if (videoRef.current) videoRef.current.srcObject = s;
      const all = await navigator.mediaDevices.enumerateDevices();
      const vids = all.filter((d) => d.kind === "videoinput");
      setDevices(vids);
      if (!deviceId && vids.length > 0) setSelectedDevice(vids[0].deviceId);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Camera access denied");
    }
  };

  useEffect(() => () => { stream?.getTracks().forEach((t) => t.stop()); }, [stream]);

  if (!started) {
    return (
      <div className="size-full flex flex-col items-center justify-center gap-4 bg-background">
        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center">
          <Camera className="w-5 h-5 text-zinc-500" />
        </div>
        <p className="text-xs text-zinc-500" style={{ fontFamily: "'Poppins', sans-serif" }}>
          No camera active
        </p>
        <button
          onClick={() => startCamera()}
          style={{ border: "none", fontFamily: "'Poppins', sans-serif", fontWeight: 400 }}
          className="px-4 py-2 rounded-md bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700 transition-colors"
        >
          Enable Camera
        </button>
      </div>
    );
  }

  return (
    <div className="relative size-full bg-zinc-950 overflow-hidden">
      {error ? (
        <div className="size-full flex flex-col items-center justify-center gap-3 bg-background">
          <CameraOff className="w-6 h-6 text-zinc-600" />
          <p className="text-xs text-zinc-500 text-center px-10" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {error}
          </p>
          <button
            onClick={() => startCamera()}
            style={{ border: "none", fontFamily: "'Poppins', sans-serif" }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </button>
        </div>
      ) : (
        <>
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          {devices.length > 1 && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2">
              <select
                value={selectedDevice}
                onChange={(e) => { setSelectedDevice(e.target.value); startCamera(e.target.value); }}
                style={{ border: "none", fontFamily: "'Poppins', sans-serif" }}
                className="text-xs bg-zinc-900/70 text-zinc-300 rounded-md px-2 py-1 backdrop-blur-sm"
              >
                {devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      )}
    </div>
  );
}
