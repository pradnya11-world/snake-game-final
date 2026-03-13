import React, { useEffect, useRef } from 'react';
import { createHandLandmarker, detectHands } from '../services/handTracking';
import { Point } from '../types';

interface CameraPreviewProps {
  onFingerMove: (point: Point) => void;
  isActive: boolean;
}

const CameraPreview: React.FC<CameraPreviewProps> = ({ onFingerMove, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);

  // Stop everything if not active (should be unmounted by parent anyway, but safe-guard)
  if (!isActive) return null;

  const predictWebcam = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Check if video is actually ready
    if (video.readyState < 2) {
       requestRef.current = requestAnimationFrame(predictWebcam);
       return;
    }

    if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        
        try {
            const results = detectHands(video, performance.now());
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                if (results?.landmarks && results.landmarks.length > 0) {
                    const landmarks = results.landmarks[0];
                    const indexTip = landmarks[8];
                    
                    // Coordinates need flipping because video is mirrored via CSS scale-x-[-1]
                    // MediaPipe gives x=0 (left) to x=1 (right) of the raw frame.
                    // Visual is mirrored. 
                    // To control the game naturally (moving hand right moves cursor right),
                    // we invert X.
                    const flippedX = 1 - indexTip.x;
                    const y = indexTip.y;

                    // Draw green tracking dot on preview
                    const drawX = flippedX * canvas.width;
                    const drawY = y * canvas.height;

                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 8, 0, 2 * Math.PI);
                    ctx.fillStyle = "#00ff00";
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = "#00ff00";
                    ctx.fill();

                    // Send normalized coordinates to game
                    onFingerMove({ x: flippedX, y: y });
                }
            }
        } catch (e) {
            // Suppress minor detection errors during frames
        }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let mounted = true;

    const initCamera = async () => {
      try {
        console.log("Starting camera...");
        // Model should be preloaded by App.tsx, but this ensures it exists
        await createHandLandmarker();
        
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 320 }, 
            height: { ideal: 240 },
            frameRate: { ideal: 30 }
          } 
        });
        
        if (mounted && videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadeddata = () => {
             if(mounted && videoRef.current) {
                 videoRef.current.play()
                  .then(() => {
                      predictWebcam();
                  })
                  .catch(console.error);
             }
          };
        }
      } catch (err) {
        console.error("Camera init failed:", err);
      }
    };

    initCamera();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute top-4 right-4 z-50 rounded-lg overflow-hidden border-2 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)] w-[160px] h-[120px] bg-black">
      <video 
        ref={videoRef}
        className="absolute w-full h-full object-cover transform scale-x-[-1]"
        playsInline
        muted
      />
      <canvas 
        ref={canvasRef}
        width={320}
        height={240}
        className="absolute w-full h-full object-cover"
      />
    </div>
  );
};

export default CameraPreview;