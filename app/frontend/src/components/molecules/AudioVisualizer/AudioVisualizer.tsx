import { useRef, useEffect, useState, useCallback } from 'react';
import { AudioVisualizerProps } from './AudioVisualizer.types';
import styles from './AudioVisualizer.module.scss';

function AudioVisualizer({
  audioUrl,
  stream,
  audioContext,
  isRecording = false,
  isPlaying = false,
  audioElement,
  width,
  height = 80,
  barCount = 32,
  color = '#6366f1'
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null>(null);
  const playbackAudioContextRef = useRef<AudioContext | null>(null);
  const connectedAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const [audioData, setAudioData] = useState<Float32Array | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: width || 300, height });

  useEffect(() => {
    const updateCanvasSize = () => {
      if (containerRef.current && canvasRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const newWidth = width || containerWidth;
        setCanvasSize({ width: newWidth, height });
        
        canvasRef.current.width = newWidth;
        canvasRef.current.height = height;
      }
    };

    updateCanvasSize();
    
    const resizeObserver = new ResizeObserver(updateCanvasSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [width, height]);

  const drawWaveform = useCallback((
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    waveformColor: string,
    currentCanvasWidth?: number,
    currentCanvasHeight?: number
  ) => {
    const actualWidth = currentCanvasWidth || canvasSize.width;
    const actualHeight = currentCanvasHeight || canvasSize.height;
    
    ctx.fillStyle = 'transparent';
    ctx.clearRect(0, 0, actualWidth, actualHeight);
    
    const centerY = actualHeight / 2;
    
    let effectiveDataArray = dataArray;
    if (waveformColor === '#22c55e') {
      let lastActiveIndex = 0;
      for (let i = dataArray.length - 1; i >= 0; i--) {
        if (dataArray[i] > 5) {
          lastActiveIndex = i;
          break;
        }
      }
      
      if (lastActiveIndex < dataArray.length * 0.5) {
        const activeRange = lastActiveIndex + 1;
        const expandedArray = new Uint8Array(barCount);
        
        for (let i = 0; i < barCount; i++) {
          const sourceIndex = Math.floor((i / barCount) * activeRange);
          expandedArray[i] = dataArray[sourceIndex];
        }
        effectiveDataArray = expandedArray;
      }
    }
    
    for (let i = 0; i < barCount; i++) {
      let amplitude;
      
      if (effectiveDataArray.length === barCount) {
        amplitude = (effectiveDataArray[i] / 255) * (actualHeight / 2) * 1.2;
      } else {
        const dataIndex = Math.floor((i / barCount) * effectiveDataArray.length);
        amplitude = (effectiveDataArray[dataIndex] / 255) * (actualHeight / 2) * 1.2;
      }
      
      const barWidth = actualWidth / barCount;
      const x = i * barWidth + barWidth / 2;
      const barTop = centerY - amplitude;
      const barBottom = centerY + amplitude;
      const totalBarHeight = barBottom - barTop;
      
      const gradient = ctx.createLinearGradient(0, barTop, 0, barBottom);
      gradient.addColorStop(0, waveformColor + '40');
      gradient.addColorStop(0.5, waveformColor);
      gradient.addColorStop(1, waveformColor + '40');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x - 0.5, barTop, Math.max(1, barWidth * 0.3), totalBarHeight);
    }
  }, [canvasSize, barCount]);
  
  useEffect(() => {
    if (isRecording && stream && audioContext && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.85;
      analyser.minDecibels = -90;
      analyser.maxDecibels = -10;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      analyserRef.current = analyser;
      sourceRef.current = source;
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
      const animate = () => {
        analyser.getByteFrequencyData(dataArray);
        drawWaveform(ctx, dataArray, color, canvas.width, canvas.height);
        
        if (isRecording) {
          animationFrameRef.current = requestAnimationFrame(animate);
        }
      };
      
      animate();
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect();
      }
    };
  }, [isRecording, stream, audioContext, canvasSize, barCount, color, drawWaveform]);

  useEffect(() => {
    if (isPlaying && audioElement && !isRecording && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (connectedAudioElementRef.current === audioElement) {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          
          const animate = () => {
            if (!isPlaying || !analyserRef.current) return;
            
            analyserRef.current.getByteFrequencyData(dataArray);
            drawWaveform(ctx, dataArray, '#22c55e', canvas.width, canvas.height);
            
            if (isPlaying) {
              animationFrameRef.current = requestAnimationFrame(animate);
            }
          };
          
          animate();
        }
        return;
      }

      try {
        // 기존 AudioContext가 있으면 정리
        if (playbackAudioContextRef.current) {
          playbackAudioContextRef.current.close().catch(console.error);
        }
        
        const playbackAudioContext = new AudioContext();
        playbackAudioContextRef.current = playbackAudioContext;

        const analyser = playbackAudioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.85;
        analyser.minDecibels = -90;
        analyser.maxDecibels = -10;
        
        const source = playbackAudioContext.createMediaElementSource(audioElement);
        source.connect(analyser);
        source.connect(playbackAudioContext.destination);
        
        analyserRef.current = analyser;
        sourceRef.current = source;
        connectedAudioElementRef.current = audioElement;
        
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        const animate = () => {
          if (!isPlaying) return;
          
          analyser.getByteFrequencyData(dataArray);
          // 실제 캔버스 크기를 직접 전달
          drawWaveform(ctx, dataArray, '#22c55e', canvas.width, canvas.height);
          
          if (isPlaying) {
            animationFrameRef.current = requestAnimationFrame(animate);
          }
        };
        
        animate();
      } catch (error) {
        console.error('Error creating audio source:', error);
        // createMediaElementSource가 실패한 경우, 정적 파형 표시
        if (audioData) {
          const actualWidth = canvas.width;
          const actualHeight = canvas.height;
          
          ctx.fillStyle = 'transparent';
          ctx.clearRect(0, 0, actualWidth, actualHeight);
          
          const centerY = actualHeight / 2;
          
          for (let i = 0; i < barCount; i++) {
            const dataIndex = Math.floor((i / barCount) * audioData.length);
            const amplitude = audioData[dataIndex] * (actualHeight / 2) * 1.2;
            
            // 전체 캔버스 너비를 barCount로 균등 분배
            const barWidth = actualWidth / barCount;
            const x = i * barWidth + barWidth / 2; // 중앙 정렬
            const barTop = centerY - amplitude;
            const barBottom = centerY + amplitude;
            const totalBarHeight = barBottom - barTop;
            
            const playColor = '#22c55e'; // green-500
            const gradient = ctx.createLinearGradient(0, barTop, 0, barBottom);
            gradient.addColorStop(0, playColor + '40');
            gradient.addColorStop(0.5, playColor);
            gradient.addColorStop(1, playColor + '40');
            
            ctx.fillStyle = gradient;
            // 얇은 막대 (1px 너비)
            ctx.fillRect(x - 0.5, barTop, Math.max(1, barWidth * 0.3), totalBarHeight);
          }
        }
      }
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, audioElement, isRecording, canvasSize, barCount, audioData, drawWaveform]);
  
  // 녹음된 오디오 파형 분석 및 표시 (재생 중이 아닐 때만)
  useEffect(() => {
    if (audioUrl && !isRecording && !isPlaying && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const audio = new Audio(audioUrl);
      let tempAudioContext: AudioContext | null = null;
      
      const handleLoadedMetadata = async () => {
        try {
          tempAudioContext = new AudioContext();
          const response = await fetch(audioUrl);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await tempAudioContext.decodeAudioData(arrayBuffer);
          
          // 파형 데이터 추출
          const channelData = audioBuffer.getChannelData(0);
          const samples = barCount; // 녹음 시와 동일한 바 개수 사용
          const blockSize = Math.floor(channelData.length / samples);
          const filteredData = [];
          
          for (let i = 0; i < samples; i++) {
            const blockStart = blockSize * i;
            let sum = 0;
            for (let j = 0; j < blockSize; j++) {
              sum += Math.abs(channelData[blockStart + j]);
            }
            filteredData.push(sum / blockSize);
          }
          
          setAudioData(new Float32Array(filteredData));
          
          // 정적 파형 그리기 (중앙 기준) - 실제 캔버스 크기 사용
          const actualWidth = canvas.width;
          const actualHeight = canvas.height;
          
          
          ctx.fillStyle = 'transparent';
          ctx.clearRect(0, 0, actualWidth, actualHeight);
          
          const centerY = actualHeight / 2;
          
          for (let i = 0; i < samples; i++) {
            const amplitude = filteredData[i] * (actualHeight / 2) * 1.2;
            
            // 전체 캔버스 너비를 samples로 균등 분배
            const barWidth = actualWidth / samples;
            const x = i * barWidth + barWidth / 2; // 중앙 정렬
            const barTop = centerY - amplitude;
            const barBottom = centerY + amplitude;
            const totalBarHeight = barBottom - barTop;
            
            const gradient = ctx.createLinearGradient(0, barTop, 0, barBottom);
            gradient.addColorStop(0, color + '40');
            gradient.addColorStop(0.5, color + '80');
            gradient.addColorStop(1, color + '40');
            
            ctx.fillStyle = gradient;
            // 얇은 막대 (1px 너비)
            ctx.fillRect(x - 0.5, barTop, Math.max(1, barWidth * 0.3), totalBarHeight);
          }
          
        } catch (error) {
          console.error('Error analyzing audio:', error);
        } finally {
          // AudioContext 정리
          if (tempAudioContext) {
            tempAudioContext.close().catch(console.error);
            tempAudioContext = null;
          }
        }
      };
      
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        if (tempAudioContext) {
          tempAudioContext.close().catch(console.error);
          tempAudioContext = null;
        }
      };
      
      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return cleanup;
    }
  }, [audioUrl, isRecording, isPlaying, canvasSize, barCount, color]);
  
  // 녹음 중이 아니고 오디오 URL도 없을 때 빈 상태 표시
  useEffect(() => {
    if (!isRecording && !audioUrl && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.fillStyle = 'transparent';
      ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
      
      // 빈 상태 라인 그리기 (중앙에 얇은 라인)
      const centerY = canvasSize.height / 2;
      
      ctx.fillStyle = color + '20';
      ctx.fillRect(0, centerY - 0.5, canvasSize.width, 1);
    }
  }, [isRecording, audioUrl, canvasSize, barCount, color]);
  
  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect();
      }
      if (playbackAudioContextRef.current) {
        playbackAudioContextRef.current.close().catch(console.error);
        playbackAudioContextRef.current = null;
      }
      connectedAudioElementRef.current = null;
    };
  }, []);
  
  return (
    <div ref={containerRef} className={styles.container}>
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className={styles.canvas}
      />
    </div>
  );
}

export default AudioVisualizer;