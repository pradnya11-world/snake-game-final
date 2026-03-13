import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

let handLandmarker: HandLandmarker | null = null;
let initPromise: Promise<HandLandmarker> | null = null;

export const createHandLandmarker = async () => {
  if (handLandmarker) return handLandmarker;
  
  // Prevent multiple simultaneous initialization calls
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      
      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });
      
      console.log("HandLandmarker created successfully");
      return handLandmarker;
    } catch (error) {
      console.error("Error creating HandLandmarker:", error);
      throw error;
    }
  })();

  return initPromise;
};

export const getHandLandmarker = () => handLandmarker;

export const detectHands = (video: HTMLVideoElement, startTimeMs: number) => {
  if (!handLandmarker) return null;
  try {
    return handLandmarker.detectForVideo(video, startTimeMs);
  } catch (e) {
    return null;
  }
};