import React, { useState, useRef, useEffect, useContext, useCallback } from 'react';
import SystemContext from '../contexts/SystemContext';

const ImageMagnifier = ({
  magnifierSize,
  zoomLevel,
  imageUrl = 'http://192.168.1.70:8000/video_feed',
  alt = "Magnifiable content",
  showMagnifier = false,
  removedHeight,
}) => {
  // Stream URL ko ek baar hi set karte hain
  const [streamUrl] = useState(imageUrl);

  const [magnifierVisible, setMagnifierVisible] = useState(false);
  const [magnifierPos, setMagnifierPos] = useState({
    x: 0,
    y: 0,
    actualImageWidth: 0,
    actualImageHeight: 0,
    offsetX: 0,
    offsetY: 0
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);
  const magnifierRef = useRef(null);

  const { referEditMode, referMarks, setReferMarks } = useContext(SystemContext);

  const showMagnifierAtCenter = useCallback(() => {
    if (!imageRef.current) return;

    const dimensions = getImageDimensions();
    if (!dimensions) return;

    const { actualImageWidth, actualImageHeight, offsetX, offsetY } = dimensions;

    const centerX = actualImageWidth / 2;
    const centerY = actualImageHeight / 2;

    setMagnifierPos({
      x: centerX + offsetX,
      y: centerY + offsetY,
      actualImageWidth,
      actualImageHeight,
      offsetX,
      offsetY
    });
    setMagnifierVisible(true);
  }, []);

 

  useEffect(() => {
    if (showMagnifier && !magnifierVisible) {
      showMagnifierAtCenter();
    } else if (!showMagnifier && magnifierVisible) {
      setMagnifierVisible(false);
    }
  }, [showMagnifier, magnifierVisible, showMagnifierAtCenter]);

  const getImageDimensions = () => {
    if (!imageRef.current) return null;

    const img = imageRef.current;
    const rect = img.getBoundingClientRect();

    const imageAspectRatio = img.naturalWidth / img.naturalHeight;
    const containerAspectRatio = rect.width / rect.height;

    let actualImageWidth, actualImageHeight, offsetX, offsetY;

    if (imageAspectRatio > containerAspectRatio) {
      actualImageWidth = rect.width;
      actualImageHeight = rect.width / imageAspectRatio;
      offsetX = 0;
      offsetY = (rect.height - actualImageHeight) / 2;
    } else {
      actualImageWidth = rect.height * imageAspectRatio;
      actualImageHeight = rect.height;
      offsetX = (rect.width - actualImageWidth) / 2;
      offsetY = 0;
    }

    return { actualImageWidth, actualImageHeight, offsetX, offsetY };
  };

  const handleImageClick = (e) => {
    if (!referEditMode) return;

    const rect = imageRef.current.getBoundingClientRect();
    const dimensions = getImageDimensions();
    if (!dimensions) return;

    const { actualImageWidth, actualImageHeight, offsetX, offsetY } = dimensions;

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (
      clickX >= offsetX &&
      clickX <= offsetX + actualImageWidth &&
      clickY >= offsetY &&
      clickY <= offsetY + actualImageHeight
    ) {
      const newMark = {
        id: Date.now(),
        x: clickX,
        y: clickY
      };

      setReferMarks(prev => [...prev, newMark]);
    }
  };

  const handleMagnifierMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);

    if (!magnifierRef.current) return;

    const rect = magnifierRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !imageRef.current) return;

    e.preventDefault();
    const imageRect = imageRef.current.getBoundingClientRect();
    const x =
      e.clientX -
      imageRect.left -
      dragOffset.x +
      magnifierSize / 2 -
      magnifierPos.offsetX;
    const y =
      e.clientY -
      imageRect.top -
      dragOffset.y +
      magnifierSize / 2 -
      magnifierPos.offsetY;

    const constrainedX = Math.max(
      0,
      Math.min(x, magnifierPos.actualImageWidth)
    );
    const constrainedY = Math.max(
      0,
      Math.min(y, magnifierPos.actualImageHeight)
    );

    setMagnifierPos((prev) => ({
      ...prev,
      x: constrainedX + prev.offsetX,
      y: constrainedY + prev.offsetY,
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e) => {
        if (!imageRef.current) return;

        const imageRect = imageRef.current.getBoundingClientRect();
        const x =
          e.clientX -
          imageRect.left -
          dragOffset.x +
          magnifierSize / 2 -
          magnifierPos.offsetX;
        const y =
          e.clientY -
          imageRect.top -
          dragOffset.y +
          magnifierSize / 2 -
          magnifierPos.offsetY;

        const constrainedX = Math.max(
          0,
          Math.min(x, magnifierPos.actualImageWidth)
        );
        const constrainedY = Math.max(
          0,
          Math.min(y, magnifierPos.actualImageHeight)
        );

        setMagnifierPos((prev) => ({
          ...prev,
          x: constrainedX + prev.offsetX,
          y: constrainedY + prev.offsetY,
        }));
      };

      const handleGlobalMouseUp = () => {
        setIsDragging(false);
      };

      document.addEventListener("mousemove", handleGlobalMouseMove);
      document.addEventListener("mouseup", handleGlobalMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleGlobalMouseMove);
        document.removeEventListener("mouseup", handleGlobalMouseUp);
      };
    }
  }, [
    isDragging,
    dragOffset,
    magnifierSize,
    magnifierPos.offsetX,
    magnifierPos.offsetY,
    magnifierPos.actualImageWidth,
    magnifierPos.actualImageHeight,
  ]);

  const handleTouchStart = (e) => {
    e.preventDefault();
    if (!imageRef.current) return;

    const dimensions = getImageDimensions();
    if (!dimensions) return;

    const { actualImageWidth, actualImageHeight, offsetX, offsetY } =
      dimensions;
    const rect = imageRef.current.getBoundingClientRect();
    const touch = e.touches[0];

    const x = touch.clientX - rect.left - offsetX;
    const y = touch.clientY - rect.top - offsetY;

    if (referEditMode) {
      if (x >= 0 && x <= actualImageWidth && y >= 0 && y <= actualImageHeight) {
        const newMark = {
          id: Date.now(),
          x: x + offsetX,
          y: y + offsetY
        };
        setReferMarks(prev => [...prev, newMark]);
        return;
      }
    }

    if (x < 0 || x > actualImageWidth || y < 0 || y > actualImageHeight) {
      return;
    }

    const constrainedX = Math.max(0, Math.min(x, actualImageWidth));
    const constrainedY = Math.max(0, Math.min(y, actualImageHeight));

    setMagnifierPos({
      x: constrainedX + offsetX,
      y: constrainedY + offsetY,
      actualImageWidth,
      actualImageHeight,
      offsetX,
      offsetY,
    });
    setMagnifierVisible(true);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    e.preventDefault();
    if (!imageRef.current || !isDragging) return;

    const rect = imageRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left - magnifierPos.offsetX;
    const y = touch.clientY - rect.top - magnifierPos.offsetY;

    const constrainedX = Math.max(
      0,
      Math.min(x, magnifierPos.actualImageWidth)
    );
    const constrainedY = Math.max(
      0,
      Math.min(y, magnifierPos.actualImageHeight)
    );

    setMagnifierPos((prev) => ({
      ...prev,
      x: constrainedX + prev.offsetX,
      y: constrainedY + prev.offsetY,
    }));
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const getMagnifierStyle = () => {
    if (!imageRef.current) return {};

    const imageWidth = magnifierPos.actualImageWidth;
    const imageHeight = magnifierPos.actualImageHeight;

    const relativeX = magnifierPos.x - magnifierPos.offsetX;
    const relativeY = magnifierPos.y - magnifierPos.offsetY;

    const left = Math.max(0, Math.min(relativeX - magnifierSize / 2, imageWidth - magnifierSize)) + magnifierPos.offsetX;
    const top = Math.max(0, Math.min(relativeY - magnifierSize / 2, imageHeight - magnifierSize)) + magnifierPos.offsetY;

    const scaledImageWidth = imageWidth * zoomLevel;
    const scaledImageHeight = imageHeight * zoomLevel;

    const maxBackgroundX = scaledImageWidth - magnifierSize;
    const maxBackgroundY = scaledImageHeight - magnifierSize;

    const backgroundX = Math.max(0, Math.min(relativeX * zoomLevel - magnifierSize / 2, maxBackgroundX));
    const backgroundY = Math.max(0, Math.min(relativeY * zoomLevel - magnifierSize / 2, maxBackgroundY));

    return {
      width: `${magnifierSize}px`,
      height: `${magnifierSize}px`,
      left: `${left}px`,
      top: `${top}px`,
      backgroundImage: `url(${streamUrl})`,
      backgroundSize: `${scaledImageWidth}px ${scaledImageHeight}px`,
      backgroundPosition: `-${backgroundX}px -${backgroundY}px`,
      backgroundRepeat: "no-repeat",
      border: "1px solid red",
      borderRadius: "50%",
      cursor: isDragging ? "grabbing" : "grab",
      position: "absolute",
      pointerEvents: "auto",
      boxShadow: "0 0 5px rgba(0,0,0,0.3)",
      zIndex: 10,
    };
  };

  return (
    <div
      className="relative inline-block overflow-hidden shadow-lg"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <img
        ref={imageRef}
        src={streamUrl}
        alt={alt}
        className={`block object-contain select-none`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleImageClick}
        draggable={false}
        style={{
          cursor: referEditMode ? 'crosshair' : 'default',
          height: `calc(100vh - ${removedHeight || 184}px)`,
          userSelect: "none",
          maxWidth: "100%",
          display: "block",
        }}
      />

      {referMarks && referMarks.map(mark => (
        <div
          key={mark.id}
          className="absolute w-8 h-8 rounded-full border border-red-700"
          style={{
            left: `${mark.x - 16}px`,
            top: `${mark.y - 16}px`,
            pointerEvents: 'none'
          }}
        />
      ))}

      {magnifierVisible && (
        <div
          ref={magnifierRef}
          onMouseDown={handleMagnifierMouseDown}
          style={getMagnifierStyle()}
        />
      )}
    </div>
  );
};

export default ImageMagnifier;