import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, CheckCircle, XCircle, Loader2, User, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { mockFacialRecognitionAPI, mockAttendanceAPI, getCurrentUser } from '@/lib/mockData';
import { FacialRecognitionResult } from '@/types';

interface FacialRecognitionProps {
  onSuccess?: (result: FacialRecognitionResult) => void;
  onError?: (error: string) => void;
  sessionId?: string;
  mode?: 'checkin' | 'checkout' | 'verify';
}

export const FacialRecognition: React.FC<FacialRecognitionProps> = ({
  onSuccess,
  onError,
  sessionId = 'sess-001',
  mode = 'checkin'
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<FacialRecognitionResult | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [step, setStep] = useState<'camera' | 'capture' | 'processing' | 'result'>('camera');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
      setStep('capture');
    } catch (error) {
      const errorMsg = 'Camera access denied. Please enable camera permissions.';
      setCameraError(errorMsg);
      onError?.(errorMsg);
    }
  }, [onError]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageData);
    setStep('processing');
    processImage(imageData);
  }, []);

  const processImage = async (imageData: string) => {
    setIsProcessing(true);
    setResult(null);

    try {
      // First check liveness
      const livenessResult = await mockFacialRecognitionAPI.checkLiveness(imageData);
      
      if (!livenessResult) {
        throw new Error('Liveness check failed. Please ensure you are looking directly at the camera.');
      }

      // Then perform facial recognition
      const recognitionResult = await mockFacialRecognitionAPI.verifyIdentity(imageData);
      
      setResult(recognitionResult);
      setStep('result');

      if (recognitionResult.success && recognitionResult.studentId) {
        // Record attendance if this is a check-in
        if (mode === 'checkin') {
          await mockAttendanceAPI.recordAttendance(recognitionResult.studentId, sessionId);
        }
        onSuccess?.(recognitionResult);
      } else {
        onError?.(recognitionResult.error || 'Recognition failed');
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Recognition failed';
      setResult({
        success: false,
        confidence: 0,
        livenessCheck: false,
        processingTime: 0,
        timestamp: new Date(),
        error: errorMsg
      });
      setStep('result');
      onError?.(errorMsg);
    } finally {
      setIsProcessing(false);
      stopCamera();
    }
  };

  const retryCapture = () => {
    setResult(null);
    setCapturedImage(null);
    setStep('camera');
    startCamera();
  };

  const manualCheckIn = async () => {
    const user = getCurrentUser();
    try {
      await mockAttendanceAPI.recordAttendance(user.id, sessionId);
      onSuccess?.({
        success: true,
        confidence: 100,
        studentId: user.id,
        livenessCheck: true,
        processingTime: 0,
        timestamp: new Date()
      });
    } catch (error) {
      onError?.('Manual check-in failed');
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const renderCameraStep = () => (
    <div className="space-y-4">
      <div className="text-center">
        <Camera className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Identity Verification</h3>
        <p className="text-muted-foreground mb-4">
          Position your face in the camera frame for {mode} verification
        </p>
      </div>
      
      {cameraError ? (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{cameraError}</AlertDescription>
        </Alert>
      ) : (
        <Button onClick={startCamera} className="w-full" size="lg">
          <Camera className="mr-2 h-4 w-4" />
          Start Camera
        </Button>
      )}
      
      <div className="text-center">
        <Button variant="outline" onClick={manualCheckIn} className="w-full">
          <User className="mr-2 h-4 w-4" />
          Manual Check-in (Backup)
        </Button>
      </div>
    </div>
  );

  const renderCaptureStep = () => (
    <div className="space-y-4">
      <div className="relative">
        <video
          ref={videoRef}
          className="w-full h-64 bg-black rounded-lg object-cover"
          playsInline
          muted
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Face detection overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="border-2 border-green-500 rounded-full w-48 h-48 opacity-50" />
        </div>
        
        <div className="absolute bottom-2 left-2 right-2">
          <div className="bg-black/50 text-white text-sm p-2 rounded text-center">
            Position your face in the circle and look directly at the camera
          </div>
        </div>
      </div>
      
      <div className="flex gap-2">
        <Button onClick={capturePhoto} className="flex-1" size="lg">
          <CheckCircle className="mr-2 h-4 w-4" />
          Capture Photo
        </Button>
        <Button variant="outline" onClick={stopCamera}>
          Cancel
        </Button>
      </div>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="space-y-4 text-center">
      {capturedImage && (
        <img 
          src={capturedImage} 
          alt="Captured" 
          className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-blue-500"
        />
      )}
      
      <div className="space-y-2">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-500" />
        <h3 className="text-lg font-semibold">Processing Identity</h3>
        <p className="text-muted-foreground">
          Verifying your identity using facial recognition...
        </p>
        
        <div className="space-y-1 text-sm text-muted-foreground">
          <div>✓ Liveness detection</div>
          <div>⏳ Facial recognition analysis</div>
          <div>⏳ Identity verification</div>
        </div>
      </div>
    </div>
  );

  const renderResultStep = () => (
    <div className="space-y-4 text-center">
      {capturedImage && (
        <img 
          src={capturedImage} 
          alt="Captured" 
          className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-gray-200"
        />
      )}
      
      {result?.success ? (
        <div className="space-y-3">
          <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
          <div>
            <h3 className="text-lg font-semibold text-green-700">Verification Successful</h3>
            <p className="text-muted-foreground">Identity confirmed with {result.confidence}% confidence</p>
          </div>
          
          <div className="flex justify-center gap-2">
            <Badge variant="secondary">
              Confidence: {result.confidence}%
            </Badge>
            <Badge variant="secondary">
              Time: {result.processingTime}ms
            </Badge>
          </div>
          
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              {mode === 'checkin' ? 'Check-in recorded successfully' : 
               mode === 'checkout' ? 'Check-out recorded successfully' : 
               'Identity verified successfully'}
            </AlertDescription>
          </Alert>
        </div>
      ) : (
        <div className="space-y-3">
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
          <div>
            <h3 className="text-lg font-semibold text-red-700">Verification Failed</h3>
            <p className="text-muted-foreground">{result?.error || 'Unable to verify identity'}</p>
          </div>
          
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              Please try again or use manual check-in as backup
            </AlertDescription>
          </Alert>
          
          <div className="flex gap-2">
            <Button onClick={retryCapture} variant="outline" className="flex-1">
              Try Again
            </Button>
            <Button onClick={manualCheckIn} className="flex-1">
              Manual Check-in
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Camera className="h-5 w-5" />
          Facial Recognition {mode === 'checkin' ? 'Check-in' : mode === 'checkout' ? 'Check-out' : 'Verification'}
        </CardTitle>
        <CardDescription>
          Secure identity verification using AI-powered facial recognition
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {step === 'camera' && renderCameraStep()}
        {step === 'capture' && renderCaptureStep()}
        {step === 'processing' && renderProcessingStep()}
        {step === 'result' && renderResultStep()}
      </CardContent>
    </Card>
  );
};

export default FacialRecognition;